import detailsPage from '../details.html?raw';
import catalogPage from '../index.html?raw';
import header from '../partials/site-header.html?raw';
import type { CatalogView } from '../src/catalog-view.js';
import { requireElement } from '../src/dom.js';
import type { Selection } from '../src/types/selection.js';

export function showCatalogPage(): void {
  document.body.innerHTML = header + catalogPage;
}

export function showDetailsPage(): void {
  document.body.innerHTML = header + detailsPage;
}

export function getCardTemplate(): HTMLTemplateElement {
  return requireElement('#device-card-template', HTMLTemplateElement);
}

export function createCatalogView(selection: Selection): CatalogView {
  return {
    form: requireElement('#filter-form', HTMLFormElement),
    searchField: requireElement('#search', HTMLInputElement),
    title: requireElement('#catalog-title', HTMLHeadingElement),
    list: requireElement('#device-list', HTMLUListElement),
    pagination: requireElement('#pagination', HTMLElement),
    cardTemplate: getCardTemplate(),
    skeletonTemplate: requireElement('#skeleton-card-template', HTMLTemplateElement),
    status: requireElement('#catalog-status', HTMLParagraphElement),
    statsList: requireElement('#stats-list', HTMLDListElement),
    empty: requireElement('#catalog-empty', HTMLDivElement),
    emptyMessage: requireElement('#catalog-empty-message', HTMLParagraphElement),
    resetButton: requireElement('#catalog-reset', HTMLButtonElement),
    error: requireElement('#catalog-error', HTMLDivElement),
    errorMessage: requireElement('#catalog-error-message', HTMLParagraphElement),
    retryButton: requireElement('#catalog-retry', HTMLButtonElement),
    getSelection: () => selection,
  };
}
