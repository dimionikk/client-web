import { NOT_FOUND_TITLE, renderNotFound, updatePageMeta } from './details.js';
import { NotFoundError, getLoadErrorText } from './errors.js';
import type { GadgetService } from './gadget-service.js';
import { connectItemForm } from './item-form.js';
import type { ItemFormElements } from './item-form.js';

export interface NewItemPage extends ItemFormElements {
  status: HTMLElement;
}

export interface EditItemPage extends NewItemPage {
  container: HTMLElement;
  title: HTMLElement;
  breadcrumb: HTMLElement;
  notFoundTemplate: HTMLTemplateElement;
}

const LOADING_TEXT = 'Завантаження…';

function showLoading({ form, status }: NewItemPage): void {
  form.inert = true;
  status.textContent = LOADING_TEXT;
}

function finishLoading({ form, status }: NewItemPage): void {
  form.inert = false;
  status.textContent = '';
}

function showNotFound({ container, breadcrumb, notFoundTemplate }: EditItemPage): void {
  renderNotFound(container, notFoundTemplate);
  updatePageMeta(NOT_FOUND_TITLE, breadcrumb);
}

export async function openNewItemForm(service: GadgetService, page: NewItemPage): Promise<void> {
  showLoading(page);
  try {
    connectItemForm(page, await service.getGadgets(), null);
    finishLoading(page);
  } catch (error) {
    page.status.textContent = getLoadErrorText(error);
    console.error(error);
  }
}

export async function openEditItemForm(
  service: GadgetService,
  id: string | null,
  page: EditItemPage,
): Promise<void> {
  if (!id) {
    showNotFound(page);
    return;
  }
  showLoading(page);
  try {
    const [device, items] = await Promise.all([service.getGadget(id), service.getGadgets()]);
    const pageTitle = `Редагування: ${device.title}`;
    page.title.textContent = pageTitle;
    updatePageMeta(pageTitle, page.breadcrumb);
    connectItemForm(page, items, device);
    finishLoading(page);
  } catch (error) {
    if (error instanceof NotFoundError) {
      showNotFound(page);
      return;
    }
    page.status.textContent = getLoadErrorText(error);
    console.error(error);
  }
}
