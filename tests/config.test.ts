import { describe, expect, it } from 'vitest';
import { readDataSource } from '../src/config.js';

describe('readDataSource', () => {
  it.each([
    ['API на локальному сервері', 'http://localhost:5173/index.html', 'api'],
    ['імітацію на GitHub Pages', 'https://dimionikk.github.io/client-web/lab20/', 'mock'],
    ['імітацію за параметром адреси', 'http://localhost:5173/?source=mock', 'mock'],
    ['API за параметром адреси', 'https://dimionikk.github.io/?source=api', 'api'],
    ['імітацію для невідомого параметра', 'https://dimionikk.github.io/?source=file', 'mock'],
  ])('обирає %s', (_label, url, expected) => {
    expect(readDataSource(new URL(url))).toBe(expected);
  });
});
