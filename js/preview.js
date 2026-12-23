import { toggleDescription, toggleFavorite } from './actions.js';
import { createCard } from './card.js';
import { requireElement } from './dom.js';
const PREVIEW_VIEW = { favorites: new Set(), query: '' };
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
    const cardItem = { ...item, image: getCardImage(item, imageFile) };
    requireElement('.preview__card', HTMLUListElement, preview).replaceChildren(createCard(cardItem, template, PREVIEW_VIEW));
    requireElement('.preview__json', HTMLPreElement, preview).textContent = JSON.stringify(item, null, 2);
    preview.hidden = false;
}
export function handlePreviewClick(event) {
    const button = event.target.closest('[data-action]');
    if (button === null) {
        return;
    }
    const card = button.closest('.device-card');
    if (button.dataset.action === 'favorite') {
        toggleFavorite(button, PREVIEW_VIEW.favorites, Number(card.dataset.id));
    }
    else if (button.dataset.action === 'toggle-description') {
        toggleDescription(button, card);
    }
}
//# sourceMappingURL=preview.js.map