// @vitest-environment node
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { includePartials, markCurrentPage, readPartial } from '../../html-partials.js';

const PARTIALS: Record<string, string> = {
  'site-header.html':
    '<nav><a class="link" href="%BASE_URL%index.html">Каталог</a><a class="link" href="%BASE_URL%about.html">Про проєкт</a></nav>',
};

function load(name: string): string {
  const partial = PARTIALS[name];
  if (partial === undefined) {
    throw new Error(`Немає фрагмента ${name}`);
  }
  return partial;
}

describe('markCurrentPage', () => {
  it('позначає лише посилання на поточну сторінку', () => {
    expect(markCurrentPage(load('site-header.html'), 'about.html')).toBe(
      '<nav><a class="link" href="%BASE_URL%index.html">Каталог</a><a class="link" href="%BASE_URL%about.html" aria-current="page">Про проєкт</a></nav>',
    );
  });

  it('нічого не позначає, якщо сторінки немає в меню', () => {
    expect(markCurrentPage(load('site-header.html'), 'details.html')).not.toContain('aria-current');
  });
});

describe('includePartials', () => {
  it('підставляє фрагмент і позначає поточну сторінку', () => {
    const html = '<body><!-- include: site-header.html --></body>';
    expect(includePartials(html, 'index.html', load)).toBe(
      '<body><nav><a class="link" href="%BASE_URL%index.html" aria-current="page">Каталог</a><a class="link" href="%BASE_URL%about.html">Про проєкт</a></nav></body>',
    );
  });

  it('не змінює сторінку без директив', () => {
    const html = '<body><!-- звичайний коментар --><a href="index.html">Каталог</a></body>';
    expect(includePartials(html, 'index.html', load)).toBe(html);
  });

  it('кидає помилку для відсутнього фрагмента', () => {
    expect(() => includePartials('<!-- include: nope.html -->', 'index.html', load)).toThrow(
      'Немає фрагмента nope.html',
    );
  });

  it('не приймає шлях у директиві', () => {
    const html = '<!-- include: ../secret.html -->';
    expect(includePartials(html, 'index.html', load)).toBe(html);
  });
});

describe('readPartial', () => {
  const directory = resolve(import.meta.dirname, '../../partials');

  it('читає справжній фрагмент проєкту', () => {
    expect(readPartial(directory, 'site-footer.html')).toMatch(/^<footer/);
  });

  it.each(['site-header.html', 'site-footer.html'])(
    'посилання й форми в %s починаються з базової адреси',
    (name) => {
      const addresses = [...readPartial(directory, name).matchAll(/ (?:href|action)="([^"]*)"/g)];
      expect(addresses.length).toBeGreaterThan(0);
      expect(addresses.filter(([, address]) => !address?.startsWith('%BASE_URL%'))).toEqual([]);
    },
  );

  it('повідомляє шлях до відсутнього файлу', () => {
    expect(() => readPartial(directory, 'nope.html')).toThrow(/ENOENT.*nope\.html/);
  });
});
