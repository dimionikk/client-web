import { expect, it } from 'vitest';
import { createHighlightedText } from '../src/highlight.js';

function renderHighlight(text: string, query: string): string {
  const title = document.createElement('p');
  title.append(...createHighlightedText(text, query));
  return title.innerHTML;
}

it.each([
  ['збіг без урахування регістру', 'Sony WH', 'sony', '<mark>Sony</mark> WH'],
  ['збіг усередині назви', 'Apple iPad Air', 'ipad', 'Apple <mark>iPad</mark> Air'],
  ['немає збігу', 'Sony WH', 'apple', 'Sony WH'],
  ['порожній запит', 'Sony WH', ' ', 'Sony WH'],
  ['розмітка в назві', '<b>Sony</b>', 'sony', '&lt;b&gt;<mark>Sony</mark>&lt;/b&gt;'],
])('позначає знайдений текст: %s', (_label, text, query, expected) => {
  expect(renderHighlight(text, query)).toBe(expected);
});
