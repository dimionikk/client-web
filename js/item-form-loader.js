import { NOT_FOUND_TITLE, renderNotFound } from './details.js';
import { NotFoundError } from './errors.js';
import { fillItemForm, runOperation } from './form-state.js';
import { buildCatalogPageUrl, buildDetailsUrl } from './format.js';
import { diffItem, isEmptyPatch } from './item-diff.js';
import { connectItemForm } from './item-form.js';
import { renderItemsTable } from './items-table.js';
import { describeError } from './load-state.js';
import { openPage } from './navigation.js';
import { addNotice } from './notice.js';
import { updatePageTitle } from './page-meta.js';
import { removeFromSelection } from './selection.js';
const LOADING_TEXT = 'Завантаження…';
const DELETING_TEXT = 'Видалення…';
const SAVED_TEXT = 'Зміни збережено';
const UNCHANGED_TEXT = 'Змін немає';
function showLoading({ form, loadStatus }) {
    form.inert = true;
    loadStatus.textContent = LOADING_TEXT;
}
function finishLoading({ form, loadStatus }) {
    form.inert = false;
    loadStatus.textContent = '';
}
function showLoadError({ loadStatus }, error) {
    loadStatus.textContent = describeError(error).message;
    console.error(error);
}
function showNotFound({ container, breadcrumb, notFoundTemplate }) {
    renderNotFound(container, notFoundTemplate);
    updatePageTitle(NOT_FOUND_TITLE, breadcrumb);
}
function showItem({ form, title, breadcrumb }, item) {
    const pageTitle = `Редагування: ${item.title}`;
    title.textContent = pageTitle;
    updatePageTitle(pageTitle, breadcrumb);
    fillItemForm(form, item);
}
async function createItem(service, { form }, item) {
    const created = await service.createGadget(item);
    await openPage(addNotice(buildDetailsUrl(created.id, document.baseURI), 'created'));
    form.reset();
    return '';
}
async function updateItem(service, page, session, item) {
    const patch = diffItem(session.device, item);
    if (isEmptyPatch(patch)) {
        return UNCHANGED_TEXT;
    }
    session.device = await service.updateGadget(session.device.id, patch);
    showItem(page, session.device);
    return SAVED_TEXT;
}
async function removeItem(service, store, id) {
    await service.deleteGadget(id);
    store.change(removeFromSelection(store.getSelection(), id));
    await openPage(addNotice(buildCatalogPageUrl(document.baseURI), 'deleted'));
    return '';
}
async function catchNotFound(page, operation) {
    try {
        return await operation;
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            showNotFound(page);
            page.container.focus();
            return '';
        }
        throw error;
    }
}
function connectDeleteDialog(service, page, session, store) {
    const { deleteButton, dialog, dialogName } = page;
    deleteButton.addEventListener('click', () => {
        dialogName.textContent = session.device.title;
        dialog.returnValue = '';
        dialog.showModal();
    });
    dialog.addEventListener('close', () => {
        if (dialog.returnValue === 'confirm') {
            void runOperation(page, DELETING_TEXT, () => catchNotFound(page, removeItem(service, store, session.device.id)));
        }
    });
}
export async function openCreatePage(service, page) {
    showLoading(page);
    try {
        const items = await service.getGadgets();
        renderItemsTable(page.tableBody, page.rowTemplate, items);
        connectItemForm(page, { items, device: null }, (item) => createItem(service, page, item));
        finishLoading(page);
    }
    catch (error) {
        showLoadError(page, error);
    }
    finally {
        page.tableBody.setAttribute('aria-busy', 'false');
    }
}
export async function openEditPage(service, id, page, store) {
    if (!id) {
        showNotFound(page);
        return;
    }
    showLoading(page);
    try {
        const [device, items] = await Promise.all([service.getGadget(id), service.getGadgets()]);
        const session = { items, device };
        showItem(page, device);
        connectItemForm(page, session, (item) => catchNotFound(page, updateItem(service, page, session, item)));
        connectDeleteDialog(service, page, session, store);
        finishLoading(page);
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            showNotFound(page);
            return;
        }
        showLoadError(page, error);
    }
}
//# sourceMappingURL=item-form-loader.js.map