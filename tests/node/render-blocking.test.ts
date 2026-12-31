// @vitest-environment node
import { expect, it } from 'vitest';
import { blockRendering } from '../../render-blocking.js';

it('додає blocking="render" до скрипта сторінки й не чіпає решту', () => {
  const html = '<script type="module" src="a.js"></script><link rel="stylesheet" href="a.css">';
  expect(blockRendering(html)).toBe(
    '<script type="module" blocking="render" src="a.js"></script><link rel="stylesheet" href="a.css">',
  );
});
