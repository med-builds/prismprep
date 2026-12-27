import { describe, expect, it } from 'vitest';
import { normalizeEditorLanguage } from './monaco-loader';

describe('normalizeEditorLanguage', () => {
  it('supports persisted legacy language aliases', () => {
    expect(normalizeEditorLanguage(' TS ')).toBe('typescript');
    expect(normalizeEditorLanguage('bash')).toBe('shell');
    expect(normalizeEditorLanguage('C')).toBe('c');
  });

  it('preserves supported languages, handles missing or invalid values', () => {
    expect(normalizeEditorLanguage('java')).toBe('java');
    expect(normalizeEditorLanguage('')).toBe('typescript');
    expect(normalizeEditorLanguage('unsupported')).toBe('plaintext');
    expect(normalizeEditorLanguage('constructor')).toBe('plaintext');
  });
});
