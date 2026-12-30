import { describe, expect, it } from 'vitest';
import { categoryIcon } from './category-icon';

describe('category icons', () => {
  it('gives each current category a distinct Material Symbol', () => {
    const ids = ['java', 'git', 'databases', 'rest-api', 'security', 'spring', 'angular', 'architecture', 'system-design', 'devops', 'ai', 'behavioral'];
    const icons = ids.map(categoryIcon);
    expect(new Set(icons).size).toBe(ids.length);
    expect(icons).not.toContain('menu_book');
  });

  it('uses the existing book symbol for future or unknown categories', () => {
    expect(categoryIcon('future')).toBe('menu_book');
    expect(categoryIcon('constructor')).toBe('menu_book');
  });
});
