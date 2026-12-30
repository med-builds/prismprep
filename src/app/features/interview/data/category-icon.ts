/** Presentation only: IDs are stable across translations and catalogue revisions. */
const categoryIcons = new Map<string, string>([
  ['java', 'coffee'],
  ['git', 'account_tree'],
  ['databases', 'database'],
  ['rest-api', 'api'],
  ['security', 'shield_lock'],
  ['spring', 'eco'],
  ['angular', 'code'],
  ['architecture', 'architecture'],
  ['system-design', 'hub'],
  ['devops', 'terminal'],
  ['ai', 'psychology'],
  ['behavioral', 'forum'],
]);

export function categoryIcon(id: string): string {
  return categoryIcons.get(id) ?? 'menu_book';
}
