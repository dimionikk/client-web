import { requireElement } from './dom.js';
const PREVIOUS_TEXT = 'Попередня';
const NEXT_TEXT = 'Наступна';
function createLink(text, label, href) {
    const link = document.createElement('a');
    link.className = 'pagination__link';
    link.href = href;
    link.textContent = text;
    link.setAttribute('aria-label', label);
    return link;
}
function createCurrent(page) {
    const current = document.createElement('span');
    current.className = 'pagination__link pagination__link--current';
    current.setAttribute('aria-current', 'page');
    current.textContent = String(page);
    return current;
}
function createItem(content) {
    const item = document.createElement('li');
    item.className = 'pagination__item';
    item.append(content);
    return item;
}
export function renderPagination(nav, { page, pages }, buildHref) {
    const parts = Array.from({ length: pages }, (_, index) => index + 1).map((number) => (number === page
        ? createCurrent(number)
        : createLink(String(number), `Сторінка ${number}`, buildHref(number))));
    if (page > 1) {
        parts.unshift(createLink(PREVIOUS_TEXT, `${PREVIOUS_TEXT} сторінка`, buildHref(page - 1)));
    }
    if (page < pages) {
        parts.push(createLink(NEXT_TEXT, `${NEXT_TEXT} сторінка`, buildHref(page + 1)));
    }
    requireElement('.pagination__list', HTMLUListElement, nav).replaceChildren(...parts.map(createItem));
    nav.hidden = pages <= 1;
}
export function readLinkTarget(event) {
    const hasModifier = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
    if (event.button !== 0 || hasModifier || !(event.target instanceof Element)) {
        return null;
    }
    const link = event.target.closest('a');
    return link === null ? null : new URL(link.href);
}
//# sourceMappingURL=pagination-view.js.map