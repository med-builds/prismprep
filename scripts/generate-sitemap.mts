/**
 * Refresh the committed bilingual sitemap (FR + EN with xhtml:link hreflang) from the public Supabase catalog.
 * SUPABASE_URL and SUPABASE_ANON_KEY (public/publishable, never service-role) are required.
 * Run: npx --yes tsx scripts/generate-sitemap.mts
 */
import { createClient } from '@supabase/supabase-js';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { questionUrlPath } from '../src/app/shared/utils/slug';

interface CategoryRow {
  id: string;
}

interface QuestionRow {
  id: string;
  question: string;
  i18n: Record<string, unknown> | null;
}

async function main(): Promise<void> {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_ANON_KEY'];
  if (!url || !key) throw new Error('Set SUPABASE_URL and SUPABASE_ANON_KEY.');
  if (!key.startsWith('sb_publishable_')) {
    try {
      const payload = JSON.parse(Buffer.from(key.split('.')[1] ?? '', 'base64url').toString());
      if (payload.role !== 'anon') throw new Error('Not anon');
    } catch {
      throw new Error('Only an anonymous or publishable key is allowed.');
    }
  }
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  async function fetchAll<T>(table: 'categories' | 'questions', columns: string): Promise<T[]> {
    const result: T[] = [];
    for (;;) {
      const { data, error, count } = await client.from(table).select(columns, { count: 'exact' })
        .order('id').range(result.length, result.length + 99);
      if (error) throw new Error(error.message);
      if (!data?.length) {
        if (count !== null && count > result.length) throw new Error('Catalog changed during generation; retry.');
        return result;
      }
      result.push(...(data as T[]));
      if (count !== null && result.length >= count) return result;
    }
  }
  const [categories, questions] = await Promise.all([
    fetchAll<CategoryRow>('categories', 'id'),
    fetchAll<QuestionRow>('questions', 'id,question,i18n'),
  ]);
  if (!categories.length || !questions.length) throw new Error('Catalog is empty; sitemap left untouched.');
  const escapeXml = (value: string) =>
    value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const lastmod = new Date().toISOString().slice(0, 10);
  const pairs: Array<{ fr: string; en: string }> = [
    { fr: '/', en: '/en' },
    { fr: '/a-propos', en: '/en/about' },
    ...categories.map(c => ({ fr: '/' + encodeURIComponent(c.id), en: '/en/' + encodeURIComponent(c.id) })),
    ...questions.map(q => {
      const enObj = q.i18n && typeof q.i18n['en'] === 'object' && q.i18n['en'] !== null
        ? (q.i18n['en'] as Record<string, unknown>)
        : null;
      const enTitle = typeof enObj?.['question'] === 'string' && enObj['question'].trim()
        ? enObj['question']
        : q.question;
      return {
        fr: questionUrlPath(q.id, q.question, 'fr'),
        en: questionUrlPath(q.id, enTitle, 'en'),
      };
    }),
  ];
  const entries = pairs.flatMap(pair => {
    const frUrl = `https://prismprep.dev${escapeXml(pair.fr)}`;
    const enUrl = `https://prismprep.dev${escapeXml(pair.en)}`;
    const xhtml =
      `    <xhtml:link rel="alternate" hreflang="fr" href="${frUrl}"/>\n` +
      `    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/>\n` +
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${frUrl}"/>`;
    return [
      `  <url>\n    <loc>${frUrl}</loc>\n    <lastmod>${lastmod}</lastmod>\n${xhtml}\n  </url>`,
      `  <url>\n    <loc>${enUrl}</loc>\n    <lastmod>${lastmod}</lastmod>\n${xhtml}\n  </url>`,
    ];
  });
  const sitemap =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    entries.join('\n') +
    '\n</urlset>\n';
  await writeFile(resolve('public/sitemap.xml'), sitemap);
  console.log('Sitemap generated with %d public URLs (%d FR + %d EN).', entries.length, pairs.length, pairs.length);
}

void main().catch(error => {
  console.error(error instanceof Error ? error.message : 'Unable to generate sitemap');
  process.exitCode = 1;
});
