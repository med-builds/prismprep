/**
 * Refresh the committed sitemap from the public Supabase catalog after content updates.
 * SUPABASE_URL and SUPABASE_ANON_KEY (public/publishable, never service-role) are required.
 * Run: node --experimental-strip-types scripts/generate-sitemap.mts
 */
import { createClient } from '@supabase/supabase-js';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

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
  async function ids(table: 'categories' | 'questions'): Promise<string[]> {
    const result: string[] = [];
    for (;;) {
      const { data, error, count } = await client.from(table).select('id', { count: 'exact' })
        .order('id').range(result.length, result.length + 99);
      if (error) throw new Error(error.message);
      if (!data?.length) {
        if (count !== null && count > result.length) throw new Error('Catalog changed during generation; retry.');
        return result;
      }
      result.push(...data.map(row => String(row.id)));
      if (count !== null && result.length >= count) return result;
    }
  }
  const [categories, questions] = await Promise.all([ids('categories'), ids('questions')]);
  if (!categories.length || !questions.length) throw new Error('Catalog is empty; sitemap left untouched.');
  const paths = ['', ...categories.map(encodeURIComponent), ...questions.map(id => 'question/' + encodeURIComponent(id))];
  const escapeXml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map(path => '  <url><loc>https://prismprep.dev/' + escapeXml(path) + '</loc></url>').join('\n') +
    '\n</urlset>\n';
  await writeFile(resolve('public/sitemap.xml'), sitemap);
  console.log('Sitemap generated with %d public URLs.', paths.length);
}

void main().catch(error => {
  console.error(error instanceof Error ? error.message : 'Unable to generate sitemap');
  process.exitCode = 1;
});
