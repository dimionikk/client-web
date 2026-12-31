import { requireElement } from './dom.js';
import {
  buildDetailsUrl,
  buildEditUrl,
  formatCategory,
  formatNumber,
  formatStock,
} from './format.js';
import type { Gadget } from './types/gadget.js';

function fillLink(
  row: ParentNode,
  selector: string,
  action: string,
  title: string,
  href: string,
): void {
  const link = requireElement(selector, HTMLAnchorElement, row);
  link.href = href;
  link.textContent = `${action} ${title}`;
}

function createRow(item: Gadget, template: HTMLTemplateElement): DocumentFragment {
  const row = document.importNode(template.content, true);
  requireElement('.items__title', HTMLTableCellElement, row).textContent = item.title;
  requireElement('.items__category', HTMLTableCellElement, row).textContent = formatCategory(
    item.category,
  );
  const price = requireElement('.items__price', HTMLDataElement, row);
  price.value = String(item.price);
  price.textContent = formatNumber(item.price);
  requireElement('.items__stock', HTMLTableCellElement, row).textContent = formatStock(
    item.inStock,
  );
  fillLink(
    row,
    '.items__view',
    'Переглянути',
    item.title,
    buildDetailsUrl(item.id, document.baseURI),
  );
  fillLink(row, '.items__edit', 'Редагувати', item.title, buildEditUrl(item.id, document.baseURI));
  return row;
}

export function renderItemsTable(
  body: HTMLTableSectionElement,
  template: HTMLTemplateElement,
  items: readonly Gadget[],
): void {
  body.replaceChildren(...items.map((item) => createRow(item, template)));
}
