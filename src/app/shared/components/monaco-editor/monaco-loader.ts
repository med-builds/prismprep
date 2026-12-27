import type { editor } from 'monaco-editor';

type Monaco = typeof import('monaco-editor');

let loadPromise: Promise<Monaco> | undefined;
let stylesPromise: Promise<void> | undefined;

export function loadMonaco(): Promise<Monaco> {
  // Angular's application builder bundles these modules as same-origin workers.
  // The editor and its workers stay outside the public application entry bundle.
  if (!loadPromise) {
    globalThis.MonacoEnvironment = {
      getWorker: (_workerId, language) => {
        switch (language) {
          case 'json':
            return new Worker(new URL('./json.worker', import.meta.url), { type: 'module' });
          case 'css':
          case 'scss':
          case 'less':
            return new Worker(new URL('./css.worker', import.meta.url), { type: 'module' });
          case 'html':
          case 'handlebars':
          case 'razor':
            return new Worker(new URL('./html.worker', import.meta.url), { type: 'module' });
          case 'javascript':
          case 'typescript':
            return new Worker(new URL('./typescript.worker', import.meta.url), { type: 'module' });
          default:
            return new Worker(new URL('./editor.worker', import.meta.url), { type: 'module' });
        }
      },
    };
    loadPromise = Promise.all([
      import('monaco-editor'),
      loadEditorStyles(),
    ]).then(([monaco]) => {
      defineThemes(monaco);
      return monaco;
    }).catch((error: unknown) => {
      loadPromise = undefined;
      throw error;
    });
  }
  return loadPromise;
}

// Angular emits CSS imported from lazy JavaScript as a separate asset; load the
// version-matched full stylesheet explicitly so production and dev builds agree.
function loadEditorStyles(): Promise<void> {
  return stylesPromise ??= new Promise<void>((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL('monaco/editor.main.css', document.baseURI).href;
    link.onload = () => resolve();
    link.onerror = () => {
      link.remove();
      stylesPromise = undefined;
      reject(new Error('Monaco stylesheet failed to load'));
    };
    document.head.append(link);
  });
}

const aliases: Readonly<Record<string, string>> = {
  text: 'plaintext', ts: 'typescript', js: 'javascript',
  'c++': 'cpp', 'c#': 'csharp', py: 'python', bash: 'shell', sh: 'shell',
  yml: 'yaml', md: 'markdown',
};

export const SUPPORTED_LANGUAGES = [
  { value: 'plaintext', label: 'Plain text' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'java', label: 'Java' },
  { value: 'python', label: 'Python' },
  { value: 'sql', label: 'SQL' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
  { value: 'csharp', label: 'C#' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'swift', label: 'Swift' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'scala', label: 'Scala' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'scss', label: 'SCSS' },
  { value: 'json', label: 'JSON' },
  { value: 'yaml', label: 'YAML' },
  { value: 'xml', label: 'XML' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'shell', label: 'Shell' },
  { value: 'dockerfile', label: 'Dockerfile' },
];

const supportedLanguages = new Set(SUPPORTED_LANGUAGES.map(language => language.value));

export function normalizeEditorLanguage(value: string): string {
  const key = value.trim().toLowerCase();
  if (!key) return 'typescript';
  const language = Object.hasOwn(aliases, key) ? aliases[key]! : key;
  return supportedLanguages.has(language) ? language : 'plaintext';
}

function defineThemes(monaco: Monaco): void {
  const rules: editor.ITokenThemeRule[] = [
    { token: 'keyword', foreground: '7C3AED' },
    { token: 'string', foreground: '15803D' },
    { token: 'comment', foreground: '9A9890' },
    { token: 'number', foreground: 'B45309' },
    { token: 'type', foreground: 'B45309' },
  ];
  monaco.editor.defineTheme('prism-dark', {
    base: 'vs-dark', inherit: true, rules,
    colors: {
      'editor.background': '#1E1D1A', 'editor.foreground': '#F4F3EF',
      'editorLineNumber.foreground': '#5C5A54', 'editor.lineHighlightBackground': '#2A2926',
      'editorCursor.foreground': '#4444D0', 'editor.selectionBackground': '#4444D030',
    },
  });
  monaco.editor.defineTheme('prism-light', {
    base: 'vs', inherit: true, rules,
    colors: {
      'editor.background': '#FFFFFF', 'editor.foreground': '#1E1D1A',
      'editorLineNumber.foreground': '#B5B2A8', 'editor.lineHighlightBackground': '#F4F3EF',
      'editorCursor.foreground': '#4444D0', 'editor.selectionBackground': '#4444D020',
    },
  });
}
