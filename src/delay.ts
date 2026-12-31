import { toAbortError } from './errors.js';

export function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(toAbortError(signal));
      return;
    }
    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', handleAbort);
      resolve();
    }, ms);
    function handleAbort(): void {
      clearTimeout(timerId);
      reject(toAbortError(signal));
    }
    signal?.addEventListener('abort', handleAbort, { once: true });
  });
}
