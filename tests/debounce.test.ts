import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { debounce } from '../src/debounce.js';

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('викликає функцію один раз з останніми аргументами', () => {
    const callback = vi.fn();
    const search = debounce(callback, 250);
    search('s');
    search('so');
    search('son');
    vi.advanceTimersByTime(250);
    expect(callback).toHaveBeenCalledExactlyOnceWith('son');
  });

  it('чекає повну паузу після останнього виклику', () => {
    const callback = vi.fn();
    const search = debounce(callback, 250);
    search();
    vi.advanceTimersByTime(200);
    search();
    vi.advanceTimersByTime(249);
    expect(callback).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledOnce();
  });
});
