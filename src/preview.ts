import { handleCatalogClick } from './actions.js';
import type { CardActionContext } from './actions.js';
import { createCard } from './card.js';
import type { CardView } from './card.js';
import { requireElement } from './dom.js';
import type { Gadget, NewGadget } from './types/gadget.js';

export type PreviewItem = NewGadget & { id: string | null };

const NEW_ITEM_ID = 'new';

const PREVIEW_CONTEXT: CardActionContext = {
  favorites: new Set(),
  compared: new Set(),
  favoritesCounter: null,
  compareStatus: null,
};

const PREVIEW_VIEW: CardView = {
  favorites: PREVIEW_CONTEXT.favorites,
  compared: PREVIEW_CONTEXT.compared,
  query: '',
};

let imageUrl: string | null = null;

function getCardImage(item: PreviewItem, imageFile: File | null): string | null {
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

export function renderPreview(preview: HTMLElement, item: PreviewItem, imageFile: File | null): void {
  const template = requireElement('#device-card-template', HTMLTemplateElement, preview);
  const cardItem: Gadget = {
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

export function handlePreviewClick(event: MouseEvent, preview: HTMLElement): void {
  handleCatalogClick(event, preview, PREVIEW_CONTEXT);
}
