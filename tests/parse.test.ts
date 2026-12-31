import { describe, expect, it } from 'vitest';
import { ParseError } from '../src/errors.js';
import { isGadget, isReview, parseList, parseOne, parsePageResponse } from '../src/parse.js';
import { createGadget } from './helpers.js';

const gadget = createGadget();

const review = {
  id: 'r1',
  gadgetId: 'g1',
  author: 'Олена',
  rating: 5,
  text: 'Чудовий звук',
  createdAt: '2026-01-10',
};

describe('isGadget', () => {
  it('приймає коректний пристрій', () => {
    expect(isGadget(gadget)).toBe(true);
    expect(
      isGadget({
        ...gadget,
        image: null,
        imageAlt: null,
        description: null,
        manufacturerUrl: null,
      }),
    ).toBe(true);
  });

  it.each([
    ['не об’єкт', 'g1'],
    ['null', null],
    ['масив', [gadget]],
    ['ціна рядком', { ...gadget, price: '13000' }],
    ['невідомий тип', { ...gadget, category: 'fridge' }],
    ['некоректна дата', { ...gadget, addedAt: 'вчора' }],
    ['сайт виробника числом', { ...gadget, manufacturerUrl: 1 }],
    ['модифікація без ціни', { ...gadget, variants: [{ name: 'A', keySpec: 'B' }] }],
  ])('відхиляє дані: %s', (_label, value) => {
    expect(isGadget(value)).toBe(false);
  });
});

describe('isReview', () => {
  it('перевіряє оцінку від 1 до 5', () => {
    expect(isReview(review)).toBe(true);
    expect(isReview({ ...review, rating: 6 })).toBe(false);
  });
});

describe('parseList', () => {
  it('пропускає пошкоджені записи й залишає коректні', () => {
    expect(parseList(JSON.stringify([gadget, { id: 'g2' }]), isGadget)).toEqual([gadget]);
  });

  it.each([
    ['некоректний JSON', '{broken'],
    ['не масив', '{"a":1}'],
  ])('кидає ParseError: %s', (_label, json) => {
    expect(() => parseList(json, isGadget)).toThrow(ParseError);
  });
});

describe('parseOne', () => {
  it('повертає перевірений пристрій', () => {
    expect(parseOne(JSON.stringify(gadget), isGadget)).toEqual(gadget);
  });

  it('кидає ParseError, якщо поля не збігаються з типом', () => {
    expect(() => parseOne('{"id":"g1"}', isGadget)).toThrow(ParseError);
  });
});

describe('parsePageResponse', () => {
  it.each([
    ['першої', null, 1],
    ['третьої', 2, 3],
  ])('визначає номер %s сторінки', (_label, prev, page) => {
    const json = JSON.stringify({ first: 1, prev, pages: 3, items: 14, data: [gadget] });
    expect(parsePageResponse(json, isGadget)).toEqual({
      data: [gadget],
      page,
      pages: 3,
      total: 14,
    });
  });

  it('повертає null, якщо відповідь не схожа на сторінку', () => {
    expect(parsePageResponse('[]', isGadget)).toBeNull();
  });
});
