import { describe, expect, it } from 'vitest';
import { AnatomyDatabase } from './AnatomyDatabase';
import { readCatalog } from './readCatalog';
import { filterAnatomicalParts } from '../utils/anatomySearch';

// Independent checklist for the conventional adult count. A group such as
// "ribs" or a landmark such as "manubrium" cannot substitute for a bone.
function numbered(prefix: string, count: number) {
  return Array.from({ length: count }, (_, i) => prefix + (i + 1));
}

function paired(...ids: string[]) {
  return ids.flatMap(id => ['left-' + id, 'right-' + id]);
}

function phalanges(first: string, ...others: string[]) {
  return [first, ...others].flatMap(digit => [
    'proximal-' + digit, 'distal-' + digit,
    ...(digit === first ? [] : ['middle-' + digit]),
  ]);
}

const axial = [
  'frontal-bone', 'occipital-bone', 'ethmoid-bone', 'sphenoid-bone', 'mandible', 'vomer-bone',
  ...paired('parietal-bone', 'temporal-bone', 'zygomatic-bone', 'maxilla-bone', 'nasal-bone',
    'lacrimal-bone', 'palatine', 'inferior-nasal-concha', 'malleus', 'incus', 'stapes'),
  'hyoid', ...numbered('c', 7), ...numbered('t', 12), ...numbered('l', 5), 'sacrum', 'coccyx',
  'sternum', ...paired(...numbered('rib-', 12)),
];

const appendicular = paired(
  'clavicle', 'scapula', 'humerus', 'radius', 'ulna',
  'hand-scaphoid', 'hand-lunate', 'hand-triquetrum', 'hand-pisiform',
  'hand-trapezium', 'hand-trapezoid', 'hand-capitate', 'hand-hamate',
  ...numbered('metacarpal-', 5),
  ...phalanges('thumb', 'index-finger', 'middle-finger', 'ring-finger', 'little-finger'),
  'hip-bone', 'femur', 'patella', 'tibia', 'fibula',
  'talus', 'calcaneus', 'navicular', 'cuboid', 'medial-cuneiform',
  'intermediate-cuneiform', 'lateral-cuneiform',
  ...numbered('metatarsal-', 5),
  ...phalanges('big-toe', 'second-toe', 'third-toe', 'fourth-toe', 'little-toe'),
);

describe('adult skeleton', () => {
  const database = new AnatomyDatabase(readCatalog());

  it('covers all 80 axial and 126 appendicular bones in the detailed views alone', () => {
    const detailed = database.diagrams.filter(d => d.file.includes('/atlas_'));
    const ids = new Set(detailed.flatMap(d => d.parts.map(p => p.id)));
    expect(new Set(axial).size).toBe(80);
    expect(new Set(appendicular).size).toBe(126);
    expect([...axial, ...appendicular].filter(id => !ids.has(id))).toEqual([]);
  });

  it('makes every individual bone selectable by its displayed name', () => {
    for (const id of [...axial, ...appendicular]) {
      const part = database.parts.find(p => p.id === id)!;
      expect(filterAnatomicalParts(database.parts, part.name)[0]).toBe(part);
    }
  });

  it('finds bones by side, digit and vertebra code', () => {
    const search = (text: string) => filterAnatomicalParts(database.parts, text).map(p => p.id);
    expect(search('femur')).toEqual(['femur', 'left-femur', 'right-femur']);
    expect(search('thumb left distal')).toEqual(['left-distal-thumb']);
    expect(search('t1')[0]).toBe('t1');
    expect(search('atlas')).toEqual(['c1']);
  });
});
