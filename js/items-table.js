import { requireElement } from './dom.js';
import { buildDetailsUrl, buildEditUrl, formatCategory, formatNumber, formatStock, } from './format.js';
function fillLink(row, selector, action, title, href) {
    const link = requireElement(selector, HTMLAnchorElement, row);
    link.href = href;
    link.textContent = `${action} ${title}`;
}
function createRow(item, template) {
    const row = document.importNode(template.content, true);
    requireElement('.items__title', HTMLTableCellElement, row).textContent = item.title;
    requireElement('.items__category', HTMLTableCellElement, row)
        .textContent = formatCategory(item.category);
    const price = requireElement('.items__price', HTMLDataElement, row);
    price.value = String(item.price);
    price.textContent = formatNumber(item.price);
    requireElement('.items__stock', HTMLTableCellElement, row).textContent = formatStock(item.inStock);
    fillLink(row, '.items__view', 'Переглянути', item.title, buildDetailsUrl(item.id, document.baseURI));
    fillLink(row, '.items__edit', 'Редагувати', item.title, buildEditUrl(item.id, document.baseURI));
    return row;
}
export function renderItemsTable(body, template, items) {
    body.replaceChildren(...items.map((item) => createRow(item, template)));
}
//# sourceMappingURL=items-table.js.map