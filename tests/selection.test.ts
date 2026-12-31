import { describe, expect, it } from 'vitest';
import {
  canCompare,
  clearCompared,
  removeFromSelection,
  toggleCompared,
  toggleFavorite,
} from '../src/selection.js';
import type { Selection } from '../src/types/selection.js';

function createSelection(favorites: string[], compared: string[]): Selection {
  return { favorites: new Set(favorites), compared: new Set(compared) };
}

describe('toggleFavorite', () => {
  it('додає пристрій, а повторно прибирає його', () => {
    const added = toggleFavorite(createSelection([], []), 'g1');
    expect(added.favorites).toEqual(new Set(['g1']));
    expect(toggleFavorite(added, 'g1').favorites).toEqual(new Set());
  });

  it('повертає нову множину й не змінює попередню', () => {
    const selection = createSelection(['g1'], []);
    const next = toggleFavorite(selection, 'g2');
    expect(selection.favorites).toEqual(new Set(['g1']));
    expect(next.favorites).not.toBe(selection.favorites);
    expect(next.compared).toBe(selection.compared);
  });
});

describe('toggleCompared', () => {
  it('додає пристрої в порядку вибору', () => {
    const selection = toggleCompared(createSelection([], ['g3']), 'g1');
    expect([...selection.compared]).toEqual(['g3', 'g1']);
  });

  it('не додає четвертий пристрій', () => {
    const selection = createSelection([], ['g1', 'g2', 'g3']);
    expect(toggleCompared(selection, 'g4')).toBe(selection);
  });

  it('дозволяє прибрати пристрій із заповненого списку', () => {
    const selection = createSelection([], ['g1', 'g2', 'g3']);
    expect(canCompare(selection.compared, 'g2')).toBe(true);
    expect([...toggleCompared(selection, 'g2').compared]).toEqual(['g1', 'g3']);
  });
});

describe('очищення', () => {
  it('спорожнює порівняння й залишає вибране', () => {
    expect(clearCompared(createSelection(['g1'], ['g1', 'g2']))).toEqual(
      createSelection(['g1'], []),
    );
  });

  it('прибирає видалений пристрій з обох списків', () => {
    expect(removeFromSelection(createSelection(['g1', 'g2'], ['g1']), 'g1')).toEqual(
      createSelection(['g2'], []),
    );
  });
});
