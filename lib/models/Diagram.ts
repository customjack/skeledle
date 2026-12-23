import type { AnatomicalPart } from './AnatomicalPart';

export class Diagram {
  constructor(
    readonly file: string,
    readonly label: string,
    readonly parts: AnatomicalPart[],
  ) {}

  partAt(element: Element | null) {
    const id = element?.closest('[data-part]')?.getAttribute('data-part');
    return this.parts.find(part => part.id === id);
  }
}
