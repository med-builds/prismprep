import { buildCodeBlock, tokenize } from './tokenizer';

describe('tokenize', () => {
  it('advances for dollar-sign identifiers and preserves their text', () => {
    const code = 'const $value = $helper(3);';
    const html = tokenize(code, 'typescript');
    const node = document.createElement('div');
    node.innerHTML = html;
    expect(node.textContent).toBe(code);
    expect(html).toContain('<span class="cf">$helper</span>');
  });

  it('handles multiline comments, escapes content and preserves Unicode', () => {
    const code = '/* début\n<script>alert(1)</script> */\nconst élève = 3;';
    const html = tokenize(code, 'typescript');
    const node = document.createElement('div');
    node.innerHTML = html;
    expect(node.textContent).toBe(code);
    expect(node.querySelector('script')).toBeNull();
    expect(node.querySelectorAll('.co')).toHaveLength(2);
  });

  it('treats unknown and inherited language names as plain text', () => {
    expect(tokenize('<x> & $VAR', 'constructor')).toBe('&lt;x&gt; &amp; $VAR');
    expect(tokenize('$HOME', 'bash')).toBe('$HOME');
    expect(tokenize('echo "ok"', 'toString')).toBe('echo &quot;ok&quot;');
  });

  it('rejects markup in a language label', () => {
    const content = buildCodeBlock('<img src=x onerror=alert(1)>', '"><img onerror=alert(1)>');
    const node = document.createElement('div');
    node.innerHTML = content;
    expect(node.querySelector('img')).toBeNull();
    expect(node.querySelector('code')?.textContent).toBe('<img src=x onerror=alert(1)>');
    expect(node.querySelector('code')?.className).toBe('language-text');
  });
});
