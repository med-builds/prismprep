/**
 * Submit every sitemap URL to IndexNow (Bing, Yandex, Naver, Seznam).
 * The key file must already be live at https://prismprep.dev/<key>.txt,
 * so run this after deploying, not before.
 * Run: npx --yes tsx scripts/submit-indexnow.mts
 */
import { readdirSync, readFileSync } from 'node:fs';

const HOST = 'prismprep.dev';
const ENDPOINT = 'https://api.indexnow.org/indexnow';

function findKey(): string {
  const fromEnv = process.env['INDEXNOW_KEY']?.trim();
  if (fromEnv) return fromEnv;
  const keyFile = readdirSync('public').find(name => /^[a-f0-9]{32}\.txt$/.test(name));
  if (!keyFile) throw new Error('No IndexNow key file (public/<32-hex>.txt) found; set INDEXNOW_KEY.');
  return keyFile.replace(/\.txt$/, '');
}

async function main(): Promise<void> {
  const key = findKey();
  const sitemap = readFileSync('public/sitemap.xml', 'utf8');
  const urlList = [...sitemap.matchAll(/<loc>(https:\/\/prismprep\.dev[^<]+)<\/loc>/g)]
    .map(match => match[1]!);
  if (!urlList.length) throw new Error('No URLs found in public/sitemap.xml.');
  if (new Set(urlList).size !== urlList.length) throw new Error('Duplicate URLs in sitemap.');

  // IndexNow accepts up to 10,000 URLs per request.
  for (let start = 0; start < urlList.length; start += 10_000) {
    const batch = urlList.slice(start, start + 10_000);
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: HOST,
        key,
        keyLocation: `https://${HOST}/${key}.txt`,
        urlList: batch,
      }),
    });
    const body = (await response.text()).trim();
    console.log(
      'IndexNow: %d URLs, HTTP %d%s',
      batch.length,
      response.status,
      body ? ' — ' + body.slice(0, 200) : '',
    );
    // 200 = received, 202 = accepted, key validation pending.
    if (response.status !== 200 && response.status !== 202) {
      throw new Error(`IndexNow submission failed with HTTP ${response.status}.`);
    }
  }
}

void main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
