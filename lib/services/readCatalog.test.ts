import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { GameMode, GameStatus } from '../models/GameState';
import { AnatomyDatabase } from './AnatomyDatabase';
import { GameEngine } from './GameEngine';
import { readCatalog } from './readCatalog';

describe('SVG catalog', () => {
  const directory = mkdtempSync(join(tmpdir(), 'skeledle-'));
  const diagram = (body: string) => {
    writeFileSync(join(directory, 'view.svg'), `<svg xmlns="http://www.w3.org/2000/svg"
      data-diagram="Side" data-system="skeletal" data-region="head">${body}</svg>`);
    return readCatalog(directory);
  };

  afterAll(() => rmSync(directory, { recursive: true, force: true }));

  it('resolves repeated regions once and decodes XML and aliases', () => {
    const catalog = diagram(`<path data-part="jaw"/>
      <g data-part="jaw" data-label="Mandible" data-common="A &amp; B" data-aliases="jaw|lower jaw"/>`);
    expect(catalog.diagrams[0].partIds).toEqual(['jaw']);
    expect(catalog.parts[0]).toMatchObject({
      commonName: 'A & B', aliases: ['jaw', 'lower jaw'], region: 'head', system: 'skeletal',
    });
  });

  it('rejects broken references, duplicate definitions and unknown regions', () => {
    const part = '<g data-part="jaw" data-label="Mandible"/>';
    expect(() => diagram('<g data-part="jaw"/>')).toThrow('undefined part jaw');
    expect(() => diagram(part + part)).toThrow('duplicate definition');
    expect(() => diagram('<path data-part="jaw" data-label="Jaw" data-region="wrong"/>')).toThrow('region');
  });
});

describe('shipped diagrams', () => {
  const database = new AnatomyDatabase(readCatalog());
  const engine = new GameEngine(database);

  it('shares a single answer across different views', () => {
    const mandibles = database.diagrams.flatMap(d => d.parts.filter(p => p.id === 'mandible'));
    expect(mandibles.length).toBeGreaterThan(1);
    expect(new Set(mandibles).size).toBe(1);
    expect(database.parts.filter(p => p.name === 'Mandible')).toHaveLength(1);
  });

  it('keeps the daily view stable and preserves it through guesses', () => {
    const game = engine.createGame(GameMode.DAILY, new Date(2026, 6, 1, 0));
    const later = engine.createGame(GameMode.DAILY, new Date(2026, 6, 1, 23));
    expect(game.diagram).toBe(later.diagram);
    expect(game.targetPart).toBe(later.targetPart);
    expect(game.diagram.parts).toContain(game.targetPart);
    const won = game.makeGuess(game.targetPart);
    expect(won.diagram).toBe(game.diagram);
    expect(won.status).toBe(GameStatus.WON);
  });

  it('ends an endless round after six wrong guesses', () => {
    let game = engine.createGame(GameMode.ENDLESS);
    for (const part of database.parts.filter(p => p !== game.targetPart).slice(0, 6)) {
      game = game.makeGuess(part);
    }
    expect(game.status).toBe(GameStatus.LOST);
    expect(game.makeGuess(game.targetPart)).toBe(game);
  });
});
