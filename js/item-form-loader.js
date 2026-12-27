import { NOT_FOUND_TITLE, renderNotFound, updatePageMeta } from './details.js';
import { NotFoundError } from './errors.js';
import { fillItemForm } from './form-state.js';
import { buildDetailsUrl } from './format.js';
import { diffItem, isEmptyPatch } from './item-diff.js';
import { connectItemForm } from './item-form.js';
import { renderItemsTable } from './items-table.js';
import { describeError } from './load-state.js';
import { openPage } from './navigation.js';
const LOADING_TEXT = 'Завантаження…';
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
    updatePageMeta(NOT_FOUND_TITLE, breadcrumb);
}
function showItem({ form, title, breadcrumb }, item) {
    const pageTitle = `Редагування: ${item.title}`;
    title.textContent = pageTitle;
    updatePageMeta(pageTitle, breadcrumb);
    fillItemForm(form, item);
}
async function createItem(service, { form }, item) {
    const created = await service.createGadget(item);
    await openPage(buildDetailsUrl(created.id, document.baseURI));
    form.reset();
    return '';
}
async function updateItem(service, page, session, item) {
    const patch = diffItem(session.device, item);
    if (isEmptyPatch(patch)) {
        return UNCHANGED_TEXT;
    }
    try {
        session.device = await service.updateGadget(session.device.id, patch);
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            showNotFound(page);
            page.container.focus();
            return '';
        }
        throw error;
    }
    showItem(page, session.device);
    return SAVED_TEXT;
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
}
export async function openEditPage(service, id, page) {
    if (!id) {
        showNotFound(page);
        return;
    }
    showLoading(page);
    try {
        const [device, items] = await Promise.all([service.getGadget(id), service.getGadgets()]);
        const session = { items, device };
        showItem(page, device);
        connectItemForm(page, session, (item) => updateItem(service, page, session, item));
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