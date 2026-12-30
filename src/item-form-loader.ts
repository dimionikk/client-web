import { NOT_FOUND_TITLE, renderNotFound } from './details.js';
import { NotFoundError } from './errors.js';
import { fillItemForm, runOperation } from './form-state.js';
import { buildCatalogPageUrl, buildDetailsUrl } from './format.js';
import type { GadgetService } from './gadget-service.js';
import { diffItem, isEmptyPatch } from './item-diff.js';
import { connectItemForm } from './item-form.js';
import type { ItemFormElements, ItemFormSession } from './item-form.js';
import { renderItemsTable } from './items-table.js';
import { describeError } from './load-state.js';
import { openPage } from './navigation.js';
import { addNotice } from './notice.js';
import { updatePageTitle } from './page-meta.js';
import type { SelectionStore } from './selection-store.js';
import { removeFromSelection } from './selection.js';
import type { Gadget, NewGadget } from './types/gadget.js';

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
  deleteButton: HTMLButtonElement;
  dialog: HTMLDialogElement;
  dialogName: HTMLElement;
  notFoundTemplate: HTMLTemplateElement;
}

interface EditItemSession extends ItemFormSession {
  device: Gadget;
}

const LOADING_TEXT = 'Завантаження…';
const DELETING_TEXT = 'Видалення…';
const SAVED_TEXT = 'Зміни збережено';
const UNCHANGED_TEXT = 'Змін немає';

function showLoading({ form, loadStatus }: ItemPage): void {
  form.inert = true;
  loadStatus.textContent = LOADING_TEXT;
}

function finishLoading({ form, loadStatus }: ItemPage): void {
  form.inert = false;
  loadStatus.textContent = '';
}

function showLoadError({ loadStatus }: ItemPage, error: unknown): void {
  loadStatus.textContent = describeError(error).message;
  console.error(error);
}

function showNotFound({ container, breadcrumb, notFoundTemplate }: EditItemPage): void {
  renderNotFound(container, notFoundTemplate);
  updatePageTitle(NOT_FOUND_TITLE, breadcrumb);
}

function showItem({ form, title, breadcrumb }: EditItemPage, item: Gadget): void {
  const pageTitle = `Редагування: ${item.title}`;
  title.textContent = pageTitle;
  updatePageTitle(pageTitle, breadcrumb);
  fillItemForm(form, item);
}

async function createItem(
  service: GadgetService,
  { form }: CreateItemPage,
  item: NewGadget,
): Promise<string> {
  const created = await service.createGadget(item);
  await openPage(addNotice(buildDetailsUrl(created.id, document.baseURI), 'created'));
  form.reset();
  return '';
}

async function updateItem(
  service: GadgetService,
  page: EditItemPage,
  session: EditItemSession,
  item: NewGadget,
): Promise<string> {
  const patch = diffItem(session.device, item);
  if (isEmptyPatch(patch)) {
    return UNCHANGED_TEXT;
  }
  session.device = await service.updateGadget(session.device.id, patch);
  showItem(page, session.device);
  return SAVED_TEXT;
}

async function removeItem(service: GadgetService, store: SelectionStore, id: string): Promise<string> {
  await service.deleteGadget(id);
  store.change(removeFromSelection(store.getSelection(), id));
  await openPage(addNotice(buildCatalogPageUrl(document.baseURI), 'deleted'));
  return '';
}

async function catchNotFound(page: EditItemPage, operation: Promise<string>): Promise<string> {
  try {
    return await operation;
  } catch (error) {
    if (error instanceof NotFoundError) {
      showNotFound(page);
      page.container.focus();
      return '';
    }
    throw error;
  }
}

function connectDeleteDialog(
  service: GadgetService,
  page: EditItemPage,
  session: EditItemSession,
  store: SelectionStore,
): void {
  const { deleteButton, dialog, dialogName } = page;
  deleteButton.addEventListener('click', () => {
    dialogName.textContent = session.device.title;
    dialog.returnValue = '';
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'confirm') {
      void runOperation(
        page,
        DELETING_TEXT,
        () => catchNotFound(page, removeItem(service, store, session.device.id)),
      );
    }
  });
}

export async function openCreatePage(service: GadgetService, page: CreateItemPage): Promise<void> {
  showLoading(page);
  try {
    const items = await service.getGadgets();
    renderItemsTable(page.tableBody, page.rowTemplate, items);
    connectItemForm(page, { items, device: null }, (item) => createItem(service, page, item));
    finishLoading(page);
  } catch (error) {
    showLoadError(page, error);
  } finally {
    page.tableBody.setAttribute('aria-busy', 'false');
  }
}

export async function openEditPage(
  service: GadgetService,
  id: string | null,
  page: EditItemPage,
  store: SelectionStore,
): Promise<void> {
  if (!id) {
    showNotFound(page);
    return;
  }
  showLoading(page);
  try {
    const [device, items] = await Promise.all([service.getGadget(id), service.getGadgets()]);
    const session = { items, device };
    showItem(page, device);
    connectItemForm(
      page,
      session,
      (item) => catchNotFound(page, updateItem(service, page, session, item)),
    );
    connectDeleteDialog(service, page, session, store);
    finishLoading(page);
  } catch (error) {
    if (error instanceof NotFoundError) {
      showNotFound(page);
      return;
    }
    showLoadError(page, error);
  }
}
