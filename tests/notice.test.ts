import { beforeEach, describe, expect, it } from 'vitest';
import { addNotice, readNotice, showNotice } from '../src/notice.js';

describe('readNotice', () => {
  it.each([
    ['notice=created', 'created'],
    ['notice=<b>текст</b>', null],
    ['notice=toString', null],
    ['', null],
  ])('читає «%s» як %s', (search, expected) => {
    expect(readNotice(new URLSearchParams(search))).toBe(expected);
  });
});

describe('addNotice', () => {
  it('додає ключ повідомлення до адреси', () => {
    expect(addNotice('https://example.com/index.html?page=2', 'deleted')).toBe(
      'https://example.com/index.html?page=2&notice=deleted',
    );
  });
});

describe('showNotice', () => {
  beforeEach(() => {
    history.replaceState(null, '', '/');
  });

  it('показує повідомлення й прибирає його з адреси', () => {
    history.replaceState(null, '', '/?page=2&notice=created');
    const element = document.createElement('p');
    showNotice(element);
    expect(element.textContent).toBe('Позицію додано');
    expect(window.location.search).toBe('?page=2');
  });
});
