import { AnatomicalPart } from '@/lib/models/AnatomicalPart';

// Match word prefixes in medical names, including side, digit and vertebra codes.
// Common names and aliases stay hidden until the round ends.
export function filterAnatomicalParts(parts: AnatomicalPart[], query: string): AnatomicalPart[] {
  const text = query.trim().toLowerCase();
  if (text.length < 2) return [];

  const terms = text.split(/[\s·]+/).filter(Boolean);
  if (!terms.length) return [];
  const matches = parts.filter(part => {
    const words = part.name.toLowerCase().split(/\s+/);
    return terms.every(term => words.some(word => word.startsWith(term)));
  });
  // Keep exact names ahead of longer options such as T10 when entering T1.
  const rank = (part: AnatomicalPart) => {
    const name = part.name.toLowerCase();
    if (name === text || name.startsWith(text + ' ·')) return 0;
    return name.startsWith(text) ? 1 : 2;
  };
  return matches.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, 'en', { numeric: true }));
}
