export const NOTICES = {
  created: 'Позицію додано',
  deleted: 'Позицію видалено',
} as const;

export type Notice = keyof typeof NOTICES;

const NOTICE_PARAM = 'notice';

function isNotice(value: string): value is Notice {
  return Object.hasOwn(NOTICES, value);
}

export function readNotice(params: URLSearchParams): Notice | null {
  const value = params.get(NOTICE_PARAM) ?? '';
  return isNotice(value) ? value : null;
}

export function addNotice(href: string, notice: Notice): string {
  const url = new URL(href);
  url.searchParams.set(NOTICE_PARAM, notice);
  return url.href;
}

export function showNotice(element: HTMLElement): void {
  const url = new URL(window.location.href);
  if (!url.searchParams.has(NOTICE_PARAM)) {
    return;
  }
  const notice = readNotice(url.searchParams);
  element.textContent = notice === null ? '' : NOTICES[notice];
  url.searchParams.delete(NOTICE_PARAM);
  history.replaceState(null, '', url);
}
