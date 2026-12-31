export function openPage(url: string): Promise<void> {
  return new Promise((resolve) => {
    window.addEventListener(
      'pagehide',
      () => {
        resolve();
      },
      { once: true },
    );
    window.location.assign(url);
  });
}
