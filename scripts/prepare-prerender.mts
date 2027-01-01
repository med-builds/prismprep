import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { environment } from '../src/environments/environment';
import type { Database } from '../src/app/core/models/database.types';
import { localizeCategory, type QuestionContentPack } from '../src/app/core/models/interview.models';
import { buildCategoryTree, fetchCatalogPages, isCatalogRevision, type Catalog, type PrerenderCatalog } from '../src/app/features/interview/data/catalog';
import { questionUrlPath } from '../src/app/shared/utils/slug';

function readEnglishPack(categoryId: string): QuestionContentPack | undefined {
  const path = `public/content/en/${categoryId}.json`;
  if (!existsSync(path)) return undefined;
  return JSON.parse(readFileSync(path, 'utf8')) as QuestionContentPack;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// One public, unauthenticated catalogue snapshot per deployment.
// Never read learner records or embed sessions in the generated pages.
const client = createClient<Database>(environment.supabaseUrl, environment.supabaseAnonKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
async function readRevision(): Promise<string | undefined> {
  try {
    const { data, error } = await client.rpc('catalog_revision');
    return !error && isCatalogRevision(data) ? data : undefined;
  } catch { return undefined; }
}
const revisionBefore = await readRevision();
const [categories, sections, rawQuestions] = await Promise.all([
  fetchCatalogPages<Catalog['categories'][number]>((from, to) => client.from('categories').select('*', { count: 'exact' }).order('sort_order').order('id').range(from, to)),
  fetchCatalogPages<Catalog['sections'][number]>((from, to) => client.from('sections').select('*', { count: 'exact' }).order('sort_order').order('id').range(from, to)),
  fetchCatalogPages<Catalog['questions'][number]>((from, to) => client.from('questions').select('*', { count: 'exact' }).order('sort_order').order('id').range(from, to)),
]);
const revisionAfter = await readRevision();
// Do not attest a snapshot assembled across an observed catalogue edit.
if (revisionBefore && revisionAfter && revisionBefore !== revisionAfter) {
  throw new Error('Catalogue changed during prerender preparation; rebuild with a consistent snapshot');
}
const revision = revisionBefore && revisionBefore === revisionAfter ? revisionBefore : undefined;

// Merge static English content packs whenever DB i18n.en has not yet been backfilled.
const enPacks = new Map<string, QuestionContentPack | undefined>(
  categories.map(category => [category.id, readEnglishPack(category.id)]),
);
const questions: Catalog['questions'] = rawQuestions.map(question => {
  const fb = enPacks.get(question.category_id)?.[question.id];
  if (!fb) return question;
  const i18nObj = question.i18n && typeof question.i18n === 'object' && !Array.isArray(question.i18n)
    ? (question.i18n as Record<string, unknown>)
    : {};
  const enObj = i18nObj['en'] && typeof i18nObj['en'] === 'object' && !Array.isArray(i18nObj['en'])
    ? (i18nObj['en'] as Record<string, unknown>)
    : {};
  const mergedEn: Record<string, unknown> = {
    ...enObj,
    answer: typeof enObj['answer'] === 'string' && enObj['answer'].trim() ? enObj['answer'] : fb.answer,
    example: typeof enObj['example'] === 'string' && enObj['example'].trim() ? enObj['example'] : fb.example,
    deepDive: typeof enObj['deepDive'] === 'string' && enObj['deepDive'].trim() ? enObj['deepDive'] : fb.deepDive,
  };
  return {
    ...question,
    i18n: { ...i18nObj, en: mergedEn } as typeof question.i18n,
  };
});

const catalog: PrerenderCatalog = { categories, sections, questions, ...(revision ? { revision } : {}) };
const tree = buildCategoryTree(catalog);
const enTree = tree.map(category => localizeCategory(category, 'en', enPacks.get(category.id)));
if (!tree.length || !questions.length || tree.some(category => !category.sections.length)) {
  throw new Error('Refusing to prerender an empty or incomplete public catalogue');
}
for (const rows of [categories, sections, questions]) {
  if (new Set(rows.map(row => row.id)).size !== rows.length || rows.some(row => !/^[a-z0-9][a-z0-9-]*$/.test(row.id))) {
    throw new Error('Refusing to publish duplicate or invalid public catalogue IDs');
  }
}
const reserved = new Set(['admin', 'api', 'auth', 'callback', 'question', 'a-propos', 'en', 'about', '404', 'index']);
if (categories.some(category => reserved.has(category.id))) {
  throw new Error('Refusing to prerender a reserved application path');
}
const categoryBySection = new Map(sections.map(section => [section.id, section.category_id]));
if (questions.some(question => question.category_id !== categoryBySection.get(question.section_id) || !question.question.trim() || !question.answer.trim())) {
  throw new Error('Refusing to publish orphaned or incomplete questions');
}

interface BilingualRoutePair {
  fr: string;
  en: string;
}

const routePairs: BilingualRoutePair[] = [
  { fr: '/', en: '/en' },
  { fr: '/a-propos', en: '/en/about' },
  ...categories.map(category => ({ fr: '/' + category.id, en: '/en/' + category.id })),
  ...questions.map(question => {
    const i18nObj = question.i18n && typeof question.i18n === 'object' && !Array.isArray(question.i18n)
      ? (question.i18n as Record<string, unknown>)
      : null;
    const enObj = i18nObj?.['en'] && typeof i18nObj['en'] === 'object' && !Array.isArray(i18nObj['en'])
      ? (i18nObj['en'] as Record<string, unknown>)
      : null;
    const enTitle = typeof enObj?.['question'] === 'string' && enObj['question'].trim()
      ? enObj['question']
      : question.question;
    return {
      fr: questionUrlPath(question.id, question.question, 'fr'),
      en: questionUrlPath(question.id, enTitle, 'en'),
    };
  }),
];

const paths = [
  ...routePairs.map(pair => pair.fr),
  ...routePairs.map(pair => pair.en),
];

mkdirSync('.prism-prerender', { recursive: true });
const snapshotDirectory = '.prism-prerender/catalog-snapshots';
// Only generated assets are replaced; HTML and the public data always share a version.
rmSync(snapshotDirectory, { recursive: true, force: true });
mkdirSync(snapshotDirectory, { recursive: true });
// Keep the full content for static HTML, but only transfer article bodies when read.
writeFileSync('.prism-prerender/catalog.json', JSON.stringify(catalog));
const studyCatalog: PrerenderCatalog = {
  ...catalog,
  questions: questions.map(question => {
    let next: Catalog['questions'][number] & { deepDiveHref?: string } = question;
    if (question.deep_dive?.trim()) {
      const article = JSON.stringify(question.deep_dive);
      const hash = createHash('sha256').update(article).digest('hex');
      writeFileSync(`${snapshotDirectory}/${hash}.json`, article);
      next = { ...next, deep_dive: null, deepDiveHref: `/catalog-snapshots/${hash}.json` };
    }
    const i18nObj = next.i18n && typeof next.i18n === 'object' && !Array.isArray(next.i18n)
      ? (next.i18n as Record<string, unknown>)
      : null;
    const enObj = i18nObj?.['en'] && typeof i18nObj['en'] === 'object' && !Array.isArray(i18nObj['en'])
      ? (i18nObj['en'] as Record<string, unknown>)
      : null;
    if (typeof enObj?.['deepDive'] === 'string' && enObj['deepDive'].trim()) {
      const enArticle = JSON.stringify(enObj['deepDive']);
      const enHash = createHash('sha256').update(enArticle).digest('hex');
      writeFileSync(`${snapshotDirectory}/${enHash}.json`, enArticle);
      const restEn = Object.fromEntries(Object.entries(enObj).filter(([key]) => key !== 'deepDive'));
      next = {
        ...next,
        i18n: {
          ...i18nObj,
          en: { ...restEn, deepDiveHref: `/catalog-snapshots/${enHash}.json` },
        } as typeof next.i18n,
      };
    }
    return next;
  }),
};
const catalogJson = JSON.stringify(studyCatalog);
const fingerprint = createHash('sha256').update(catalogJson).digest('hex');
const snapshotFile = `${fingerprint}.json`;
writeFileSync(`${snapshotDirectory}/${snapshotFile}`, catalogJson);
writeFileSync('.prism-prerender/catalog-file.json', JSON.stringify({ href: `/catalog-snapshots/${snapshotFile}` }));
writeFileSync('.prism-prerender/routes.txt', paths.join('\n') + '\n');

const lastmod = new Date().toISOString().slice(0, 10);
const sitemapEntries = routePairs.flatMap(pair => {
  const frUrl = `https://prismprep.dev${escapeXml(pair.fr)}`;
  const enUrl = `https://prismprep.dev${escapeXml(pair.en)}`;
  const xhtmlLinks =
    `    <xhtml:link rel="alternate" hreflang="fr" href="${frUrl}"/>\n` +
    `    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/>\n` +
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${frUrl}"/>`;
  return [
    `  <url>\n    <loc>${frUrl}</loc>\n    <lastmod>${lastmod}</lastmod>\n${xhtmlLinks}\n  </url>`,
    `  <url>\n    <loc>${enUrl}</loc>\n    <lastmod>${lastmod}</lastmod>\n${xhtmlLinks}\n  </url>`,
  ];
});
const sitemapXml =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
  sitemapEntries.join('\n') +
  '\n</urlset>\n';
writeFileSync('.prism-prerender/sitemap.xml', sitemapXml);

const llmsLines = [
  '# Prism',
  '',
  `> Plateforme bilingue (FR/EN) de préparation aux entretiens techniques logiciels : ${questions.length} questions corrigées sur ${categories.length} domaines avec exemples de code, fiches Deep Dive et révision active.`,
  '',
  '## À propos',
  '- [Méthodologie & sources techniques](https://prismprep.dev/a-propos): Approche éditoriale, références officielles et organisation du catalogue.',
  '- [English edition](https://prismprep.dev/en): Full English catalog and methodology ([LLMs English Index](https://prismprep.dev/llms-en.txt)).',
  '- [Catalogue complet pour LLMs](https://prismprep.dev/llms-full.txt): Index exhaustif des 12 domaines, sections et questions avec réponses synthétiques.',
  '- [Confidentialité](https://prismprep.dev/legal/privacy.html)',
  '- [Conditions d’utilisation](https://prismprep.dev/legal/terms.html)',
  '',
  '## Domaines couverts',
  ...tree.map(category => {
    const count = category.sections.reduce((sum, section) => sum + section.questions.length, 0);
    return `- [${category.title}](https://prismprep.dev/${category.id}) (${count} questions): ${category.description}`;
  }),
  '',
  '## Exemples de fiches Deep Dive',
  ...tree.flatMap(category => {
    const first = category.sections[0]?.questions[0];
    return first
      ? [`- [${first.question}](https://prismprep.dev${questionUrlPath(first.id, first.question, 'fr')}) — ${category.title}`]
      : [];
  }),
  '',
];
const llmsTxt = llmsLines.join('\n');
writeFileSync('.prism-prerender/llms.txt', llmsTxt);

const cleanInline = (text: string) =>
  text.replace(/[*#`_\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
const llmsFullLines = [
  '# Prism — Catalogue complet',
  '',
  `> ${questions.length} questions d’entretien technique corrigées sur ${categories.length} domaines (${sections.length} sections) — https://prismprep.dev/`,
  '',
  ...tree.flatMap(category => [
    `## ${category.title} (https://prismprep.dev/${category.id})`,
    '',
    category.description,
    '',
    ...category.sections.flatMap(section => [
      `### ${section.title}`,
      ...section.questions.map(q => {
        const url = `https://prismprep.dev${questionUrlPath(q.id, q.question, 'fr')}`;
        const summary = cleanInline(q.answer).slice(0, 220);
        return `- [${q.question}](${url}): ${summary}`;
      }),
      '',
    ]),
  ]),
];
const llmsFullTxt = llmsFullLines.join('\n');
writeFileSync('.prism-prerender/llms-full.txt', llmsFullTxt);

const llmsEnLines = [
  '# Prism (English)',
  '',
  `> Bilingual technical interview preparation platform: ${questions.length} curated questions across ${categories.length} engineering domains with code examples, Deep Dive guides, and active recall.`,
  '',
  '## About',
  '- [Methodology & Technical Sources](https://prismprep.dev/en/about): Editorial standards, official documentation references, and catalog structure.',
  '- [Full English Catalog for LLMs](https://prismprep.dev/llms-full-en.txt): Complete index of all 12 domains, sections, and questions with concise English answers.',
  '- [Version française](https://prismprep.dev/): Édition francophone complète ([Index LLMs FR](https://prismprep.dev/llms.txt)).',
  '- [Privacy](https://prismprep.dev/legal/privacy.html)',
  '- [Terms of use](https://prismprep.dev/legal/terms.html)',
  '',
  '## Domains Covered',
  ...enTree.map(category => {
    const count = category.sections.reduce((sum, section) => sum + section.questions.length, 0);
    return `- [${category.title}](https://prismprep.dev/en/${category.id}) (${count} questions): ${category.description}`;
  }),
  '',
  '## Sample Deep Dive Guides',
  ...enTree.flatMap(category => {
    const first = category.sections[0]?.questions[0];
    return first
      ? [`- [${first.question}](https://prismprep.dev${questionUrlPath(first.id, first.question, 'en')}) — ${category.title}`]
      : [];
  }),
  '',
];
const llmsEnTxt = llmsEnLines.join('\n');
writeFileSync('.prism-prerender/llms-en.txt', llmsEnTxt);
writeFileSync('public/llms-en.txt', llmsEnTxt);

const llmsFullEnLines = [
  '# Prism — Full English Catalog',
  '',
  `> ${questions.length} curated technical interview questions across ${categories.length} domains (${sections.length} sections) — https://prismprep.dev/en`,
  '',
  ...enTree.flatMap(category => [
    `## ${category.title} (https://prismprep.dev/en/${category.id})`,
    '',
    category.description,
    '',
    ...category.sections.flatMap(section => [
      `### ${section.title}`,
      ...section.questions.map(q => {
        const url = `https://prismprep.dev${questionUrlPath(q.id, q.question, 'en')}`;
        const summary = cleanInline(q.answer).slice(0, 220);
        return `- [${q.question}](${url}): ${summary}`;
      }),
      '',
    ]),
  ]),
];
const llmsFullEnTxt = llmsFullEnLines.join('\n');
writeFileSync('.prism-prerender/llms-full-en.txt', llmsFullEnTxt);
writeFileSync('public/llms-full-en.txt', llmsFullEnTxt);

// Keep committed static SEO artifacts synchronized with the current catalog.
writeFileSync('public/sitemap.xml', sitemapXml);
writeFileSync('public/llms.txt', llmsTxt);

const ogDirectory = '.prism-prerender/og';
rmSync(ogDirectory, { recursive: true, force: true });
mkdirSync(ogDirectory, { recursive: true });
for (const category of categories) {
  const customCard = `public/og/${category.id}.png`;
  const source = existsSync(customCard) ? customCard : 'public/og-image.png';
  copyFileSync(source, `${ogDirectory}/${category.id}.png`);
}
console.log('Prepared ' + paths.length + ' public catalogue routes (' + routePairs.length + ' FR + ' + routePairs.length + ' EN).');
