// @vitest-environment node
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildPolicy, hashInlineScripts, hashInlineStyles } from '../../csp-plugin.js';
import { readPartial } from '../../html-partials.js';

const PARTIALS = resolve(import.meta.dirname, '../../partials');
const SCRIPT = "alert('Hello, world.');";
const SCRIPT_HASH = "'sha256-qznLcsROx4GACP2dm0UCKCzCG+HiZ1guq6ZZDob/Tng='";
const STYLE_HASH = "'sha256-style'";
const API_ORIGIN = 'http://localhost:3000';

describe('hashInlineScripts', () => {
  it('обчислює хеш відомого рядка', () => {
    expect(hashInlineScripts(`<head><script>${SCRIPT}</script></head>`)).toEqual([SCRIPT_HASH]);
  });

  it('дає інший хеш, якщо в скрипті змінився один пробіл', () => {
    const [first, second] = hashInlineScripts(
      `<script>${SCRIPT}</script><script>${SCRIPT} </script>`,
    );
    expect(first).toBe(SCRIPT_HASH);
    expect(second).not.toBe(SCRIPT_HASH);
  });

  it('пропускає сторінку без вбудованих скриптів', () => {
    const html =
      '<script type="module" src="a.js"></script><script type="application/ld+json">{}</script>';
    expect(hashInlineScripts(html)).toEqual([]);
  });

  it('знаходить скрипт теми', () => {
    expect(hashInlineScripts(readPartial(PARTIALS, 'theme-script.html'))).toHaveLength(1);
  });
});

describe('hashInlineStyles', () => {
  it('знаходить лише вбудовані стилі', () => {
    const html = '<link rel="stylesheet" href="a.css"><script>a()</script>';
    expect(hashInlineStyles(html)).toEqual([]);
    expect(hashInlineStyles(readPartial(PARTIALS, 'page-transition.html'))).toHaveLength(1);
  });
});

describe('buildPolicy', () => {
  const directives = buildPolicy([SCRIPT_HASH], [STYLE_HASH], API_ORIGIN).split('; ');

  it.each([
    "default-src 'self'",
    `script-src 'self' ${SCRIPT_HASH}`,
    `style-src 'self' ${STYLE_HASH}`,
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self' ${API_ORIGIN}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ])('містить директиву %s', (directive) => {
    expect(directives).toContain(directive);
  });

  it('без вбудованого коду дозволяє лише власні файли', () => {
    const policy = buildPolicy([], [], API_ORIGIN).split('; ');
    expect(policy).toContain("script-src 'self'");
    expect(policy).toContain("style-src 'self'");
  });

  it('не дозволяє довільний вбудований код', () => {
    expect(directives.join()).not.toMatch(/unsafe-(inline|eval)/);
  });
});
