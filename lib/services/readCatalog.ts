import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOMParser } from '@xmldom/xmldom';
import { BodyRegion, BodySystem } from '../models/AnatomicalPart';
import type { Catalog } from './AnatomyDatabase';

function member<T extends string>(values: T[], value: string | null, context: string): T {
  const match = values.find(item => item === value);
  if (!match) throw new Error(`${context} is missing or invalid (${value})`);
  return match;
}

// Server only. Export plain data so the browser never needs the XML parser or filesystem.
export function readCatalog(directory = join(process.cwd(), 'public/anatomical-images')): Catalog {
  const parts = new Map<string, Catalog['parts'][number]>();
  const sided = new Map<string, { base: string; side: string; file: string }>();
  const diagrams: Catalog['diagrams'] = [];
  const files = readdirSync(directory).filter(f => f.endsWith('.svg')).sort();
  for (const file of files) {
    const source = readFileSync(join(directory, file), 'utf8');
    const root = new DOMParser({ onError: (_, message) => {
      throw new Error(`${file}: ${message}`);
    }}).parseFromString(source, 'image/svg+xml').documentElement;
    const label = root?.getAttribute('data-diagram')?.trim();
    if (!root || root.localName !== 'svg' || !label) throw new Error(`${file}: missing data-diagram`);

    const ids = new Set<string>();
    for (const element of Array.from(root.getElementsByTagName('*'))) {
      if (!element.hasAttribute('data-part')) continue;
      const id = element.getAttribute('data-part')!;
      if (!/^[\w-]+$/.test(id)) throw new Error(`${file}: invalid data-part "${id}"`);
      ids.add(id);
      if (element.hasAttribute('data-base')) {
        const base = element.getAttribute('data-base')!;
        const side = member(['left', 'right'], element.getAttribute('data-side'), `${file} ${id} side`);
        if (parts.has(id) || sided.has(id) || element.hasAttribute('data-label')) {
          throw new Error(`${file}: duplicate definition for ${id}`);
        }
        sided.set(id, { base, side, file });
        continue;
      }
      if (!element.hasAttribute('data-label')) continue; // Reference to a definition in any view.
      const name = element.getAttribute('data-label')!.trim();
      if (!name || parts.has(id) || sided.has(id)) throw new Error(`${file}: empty or duplicate definition for ${id}`);
      const attr = (key: string) => element.getAttribute(key) ?? root.getAttribute(key);
      parts.set(id, {
        id, name,
        commonName: element.getAttribute('data-common')?.trim() || name,
        aliases: (element.getAttribute('data-aliases') || '').split('|').map(a => a.trim()).filter(Boolean),
        system: member(Object.values(BodySystem), attr('data-system'), `${file} ${id} system`),
        region: member(Object.values(BodyRegion), attr('data-region'), `${file} ${id} region`),
      });
    }
    if (!ids.size) throw new Error(`${file}: no annotated regions`);
    diagrams.push({ file: '/anatomical-images/' + encodeURIComponent(file), label, partIds: [...ids] });
  }
  if (!diagrams.length) throw new Error('No diagrams found');
  // Resolve side-specific views after every file has contributed its definitions.
  for (const [id, { base, side, file }] of sided) {
    const part = parts.get(base);
    if (!part || sided.has(base)) throw new Error(`${file}: invalid base part ${base}`);
    const prefix = side === 'left' ? 'Left' : 'Right';
    parts.set(id, { ...part, id, name: `${prefix} ${part.name}` });
  }
  for (const diagram of diagrams) {
    for (const id of diagram.partIds) {
      if (!parts.has(id)) throw new Error(`${diagram.file}: undefined part ${id}`);
    }
  }
  return { parts: [...parts.values()], diagrams };
}
