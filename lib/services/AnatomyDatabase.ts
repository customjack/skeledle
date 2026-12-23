import { Diagram } from '../models/Diagram';
import { AnatomicalPart, BodyRegion, BodySystem } from '../models/AnatomicalPart';

export interface Catalog {
  parts: {
    id: string;
    name: string;
    commonName: string;
    system: BodySystem;
    region: BodyRegion;
    aliases: string[];
  }[];
  diagrams: { file: string; label: string; partIds: string[] }[];
}

/** Every view of a bone shares the same answer object. */
export class AnatomyDatabase {
  readonly parts: AnatomicalPart[];
  readonly diagrams: Diagram[];

  constructor(catalog: Catalog) {
    this.parts = catalog.parts.map(p =>
      new AnatomicalPart(p.id, p.name, p.commonName, p.system, p.region, p.aliases)
    );
    const byId = new Map(this.parts.map(part => [part.id, part]));
    this.diagrams = catalog.diagrams.map(d =>
      new Diagram(d.file, d.label, d.partIds.map(id => byId.get(id)!))
    );
  }
}
