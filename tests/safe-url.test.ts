import { describe, expect, it } from 'vitest';
import { toSafeUrl } from '../src/safe-url.js';

const BASE = 'https://example.com/lab20/details.html?id=g1';

describe('toSafeUrl', () => {
  it.each([
    ['абсолютну https', 'https://www.sony.ua/', 'https://www.sony.ua/'],
    ['абсолютну http', 'http://example.org/a', 'http://example.org/a'],
    ['відносну', 'images/g1-640.webp', 'https://example.com/lab20/images/g1-640.webp'],
  ])('приймає адресу: %s', (_label, value, expected) => {
    expect(toSafeUrl(value, BASE)).toBe(expected);
  });

  it.each([
    ['javascript:', 'javascript:alert(1)'],
    ['javascript: у різному регістрі', 'JavaScript:alert(1)'],
    ['javascript: з пробілом на початку', ' javascript:alert(1)'],
    ['javascript: з табуляцією всередині', 'java\tscript:alert(1)'],
    ['data:', 'data:text/html,<script>alert(1)</script>'],
    ['некоректну', 'http://'],
  ])('відхиляє адресу: %s', (_label, value) => {
    expect(toSafeUrl(value, BASE)).toBeNull();
  });
});
