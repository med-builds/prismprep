import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { environment } from '../src/environments/environment';
import type { Database } from '../src/app/core/models/database.types';
import { buildCategoryTree, fetchCatalogPages, isCatalogRevision, type Catalog, type PrerenderCatalog } from '../src/app/features/interview/data/catalog';
import { questionUrlPath } from '../src/app/shared/utils/slug';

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
const [categories, sections, questions] = await Promise.all([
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
const catalog: PrerenderCatalog = { categories, sections, questions, ...(revision ? { revision } : {}) };
const tree = buildCategoryTree(catalog);
if (!tree.length || !questions.length || tree.some(category => !category.sections.length)) {
  throw new Error('Refusing to prerender an empty or incomplete public catalogue');
}
for (const rows of [categories, sections, questions]) {
  if (new Set(rows.map(row => row.id)).size !== rows.length || rows.some(row => !/^[a-z0-9][a-z0-9-]*$/.test(row.id))) {
    throw new Error('Refusing to publish duplicate or invalid public catalogue IDs');
  }
}
const reserved = new Set(['admin', 'api', 'auth', 'callback', 'question', 'a-propos', '404', 'index']);
if (categories.some(category => reserved.has(category.id))) {
  throw new Error('Refusing to prerender a reserved application path');
}
const categoryBySection = new Map(sections.map(section => [section.id, section.category_id]));
if (questions.some(question => question.category_id !== categoryBySection.get(question.section_id) || !question.question.trim() || !question.answer.trim())) {
  throw new Error('Refusing to publish orphaned or incomplete questions');
}
const paths = [
  '/',
  '/a-propos',
  ...categories.map(category => '/' + category.id),
  ...questions.map(question => questionUrlPath(question.id, question.question)),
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
writeFileSync('.prism-prerender/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  paths.map(path => `  <url><loc>https://prismprep.dev${path}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n') + '\n</urlset>\n');

const llmsLines = [
  '# Prism',
  '',
  `> Plateforme francophone de préparation aux entretiens techniques logiciels : ${questions.length} questions corrigées sur ${categories.length} domaines avec exemples de code, fiches Deep Dive et révision active.`,
  '',
  '## À propos',
  '- [Méthodologie & sources techniques](https://prismprep.dev/a-propos): Approche éditoriale, références officielles et organisation du catalogue.',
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
      ? [`- [${first.question}](https://prismprep.dev${questionUrlPath(first.id, first.question)}) — ${category.title}`]
      : [];
  }),
  '',
];
writeFileSync('.prism-prerender/llms.txt', llmsLines.join('\n'));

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
        const url = `https://prismprep.dev${questionUrlPath(q.id, q.question)}`;
        const summary = cleanInline(q.answer).slice(0, 220);
        return `- [${q.question}](${url}): ${summary}`;
      }),
      '',
    ]),
  ]),
];
writeFileSync('.prism-prerender/llms-full.txt', llmsFullLines.join('\n'));

const ogDirectory = '.prism-prerender/og';
rmSync(ogDirectory, { recursive: true, force: true });
mkdirSync(ogDirectory, { recursive: true });
for (const category of categories) {
  const customCard = `public/og/${category.id}.png`;
  const source = existsSync(customCard) ? customCard : 'public/og-image.png';
  copyFileSync(source, `${ogDirectory}/${category.id}.png`);
}
console.log('Prepared ' + paths.length + ' public catalogue routes.');
