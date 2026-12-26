import { NOT_FOUND_TITLE, renderNotFound, updatePageMeta } from './details.js';
import { NotFoundError } from './errors.js';
import { connectItemForm } from './item-form.js';
import { describeError } from './load-state.js';
const LOADING_TEXT = 'Завантаження…';
function showLoading({ form, status }) {
    form.inert = true;
    status.textContent = LOADING_TEXT;
}
function finishLoading({ form, status }) {
    form.inert = false;
    status.textContent = '';
}
function showNotFound({ container, breadcrumb, notFoundTemplate }) {
    renderNotFound(container, notFoundTemplate);
    updatePageMeta(NOT_FOUND_TITLE, breadcrumb);
}
export async function openNewItemForm(service, page) {
    showLoading(page);
    try {
        connectItemForm(page, await service.getGadgets(), null);
        finishLoading(page);
    }
    catch (error) {
        page.status.textContent = describeError(error).message;
        console.error(error);
    }
}
export async function openEditItemForm(service, id, page) {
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
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            showNotFound(page);
            return;
        }
        page.status.textContent = describeError(error).message;
        console.error(error);
    }
}
//# sourceMappingURL=item-form-loader.js.map