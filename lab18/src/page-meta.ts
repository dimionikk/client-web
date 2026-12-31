import { SITE_URL } from './config.js';
import { requireElement } from './dom.js';
import { buildDetailsUrl, formatPageDescription, formatPageTitle } from './format.js';
import type { Gadget } from './types/gadget.js';

function addCanonical(href: string): void {
  const link = document.createElement('link');
  link.rel = 'canonical';
  link.href = href;
  document.head.append(link);
}

export function updatePageTitle(title: string, breadcrumb: HTMLElement): void {
  document.title = formatPageTitle(title);
  breadcrumb.textContent = title;
}

export function updatePageMeta(item: Gadget): void {
  requireElement('meta[name="description"]', HTMLMetaElement).content = formatPageDescription(item);
  addCanonical(buildDetailsUrl(item.id, SITE_URL));
}
