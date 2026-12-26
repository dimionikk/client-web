import { handleCatalogClick } from './actions.js';
import { createCard } from './card.js';
import { requireElement } from './dom.js';
const NEW_ITEM_ID = 'new';
const PREVIEW_CONTEXT = {
    favorites: new Set(),
    compared: new Set(),
    favoritesCounter: null,
    compareStatus: null,
};
const PREVIEW_VIEW = {
    favorites: PREVIEW_CONTEXT.favorites,
    compared: PREVIEW_CONTEXT.compared,
    query: '',
};
let imageUrl = null;
function getCardImage(item, imageFile) {
    if (imageUrl !== null) {
        URL.revokeObjectURL(imageUrl);
        imageUrl = null;
    }
    if (imageFile === null) {
        return item.image;
    }
    imageUrl = URL.createObjectURL(imageFile);
    return imageUrl;
}
export function renderPreview(preview, item, imageFile) {
    const template = requireElement('#device-card-template', HTMLTemplateElement, preview);
    const cardItem = {
        ...item,
        id: item.id ?? NEW_ITEM_ID,
        image: getCardImage(item, imageFile),
    };
    requireElement('.preview__card', HTMLUListElement, preview)
        .replaceChildren(createCard(cardItem, template, PREVIEW_VIEW));
    requireElement('.preview__json', HTMLPreElement, preview)
        .textContent = JSON.stringify(item, null, 2);
    preview.hidden = false;
}
export function handlePreviewClick(event, preview) {
    handleCatalogClick(event, preview, PREVIEW_CONTEXT);
}
//# sourceMappingURL=preview.js.map