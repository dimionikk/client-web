import { NOT_FOUND_TITLE, renderNotFound, updatePageMeta } from './details.js';
import { NotFoundError } from './errors.js';
import { buildDetailsUrl } from './format.js';
import type { GadgetService } from './gadget-service.js';
import { connectItemForm } from './item-form.js';
import type { ItemFormElements } from './item-form.js';
import { renderItemsTable } from './items-table.js';
import { describeError } from './load-state.js';
import { openPage } from './navigation.js';
import { handlePreviewClick, renderPreview } from './preview.js';
import type { NewGadget } from './types/gadget.js';

interface ItemPage extends ItemFormElements {
  loadStatus: HTMLElement;
}

export interface CreateItemPage extends ItemPage {
  tableBody: HTMLTableSectionElement;
  rowTemplate: HTMLTemplateElement;
}

export interface EditItemPage extends ItemPage {
  container: HTMLElement;
  title: HTMLElement;
  breadcrumb: HTMLElement;
  preview: HTMLElement;
  notFoundTemplate: HTMLTemplateElement;
}

const LOADING_TEXT = 'Завантаження…';

function showLoading({ form, loadStatus }: ItemPage): void {
  form.inert = true;
  loadStatus.textContent = LOADING_TEXT;
}

function finishLoading({ form, loadStatus }: ItemPage): void {
  form.inert = false;
  loadStatus.textContent = '';
}

function showNotFound({ container, breadcrumb, notFoundTemplate }: EditItemPage): void {
  renderNotFound(container, notFoundTemplate);
  updatePageMeta(NOT_FOUND_TITLE, breadcrumb);
}

async function createItem(
  service: GadgetService,
  { form }: CreateItemPage,
  item: NewGadget,
): Promise<string> {
  const created = await service.createGadget(item);
  await openPage(buildDetailsUrl(created.id, document.baseURI));
  form.reset();
  return '';
}

export async function openCreatePage(service: GadgetService, page: CreateItemPage): Promise<void> {
  showLoading(page);
  try {
    const items = await service.getGadgets();
    renderItemsTable(page.tableBody, page.rowTemplate, items);
    connectItemForm(page, items, null, (item) => createItem(service, page, item));
    finishLoading(page);
  } catch (error) {
    page.loadStatus.textContent = describeError(error).message;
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
    const { form, preview } = page;
    page.title.textContent = pageTitle;
    updatePageMeta(pageTitle, page.breadcrumb);
    for (const type of ['submit', 'reset']) {
      form.addEventListener(type, () => {
        preview.hidden = true;
      });
    }
    preview.addEventListener('click', (event) => handlePreviewClick(event, preview));
    connectItemForm(page, items, device, async (item) => {
      renderPreview(preview, { id: device.id, ...item }, null);
      return '';
    });
    finishLoading(page);
  } catch (error) {
    if (error instanceof NotFoundError) {
      showNotFound(page);
      return;
    }
    page.loadStatus.textContent = describeError(error).message;
    console.error(error);
  }
}
