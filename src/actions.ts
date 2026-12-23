import { requireElement } from './dom.js';
import { parseOptionalNumber } from './form-values.js';
import { formatCompareCount, formatCompareLimit, formatFavoritesCount } from './format.js';

export const CARD_ACTIONS = ['favorite', 'toggle-description', 'compare'] as const;

export type CardAction = (typeof CARD_ACTIONS)[number];

export const COMPARE_LIMIT = 3;

export interface CardActionContext {
  favorites: Set<number>;
  compared: Set<number>;
  favoritesCounter: HTMLElement | null;
  compareStatus: HTMLElement | null;
}

interface CardTarget {
  button: HTMLButtonElement;
  card: HTMLElement;
  id: number;
}

export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}

export function canCompare(compared: ReadonlySet<number>, id: number): boolean {
  return compared.has(id) || compared.size < COMPARE_LIMIT;
}

function toggleSelection(button: HTMLButtonElement, selected: Set<number>, id: number): void {
  if (selected.has(id)) {
    selected.delete(id);
  } else {
    selected.add(id);
  }
  button.setAttribute('aria-pressed', String(selected.has(id)));
}

function toggleCompare(button: HTMLButtonElement, compared: Set<number>, id: number): string {
  if (!canCompare(compared, id)) {
    return formatCompareLimit(COMPARE_LIMIT);
  }
  toggleSelection(button, compared, id);
  return formatCompareCount(compared.size, COMPARE_LIMIT);
}

function toggleDescription(button: HTMLButtonElement, card: HTMLElement): void {
  const description = requireElement('.device-card__description', HTMLParagraphElement, card);
  const expanded = button.getAttribute('aria-expanded') === 'true';

  button.setAttribute('aria-expanded', String(!expanded));
  button.textContent = expanded ? 'Показати опис' : 'Сховати опис';
  description.hidden = expanded;
}

function showText(element: HTMLElement | null, text: string): void {
  if (element !== null) {
    element.textContent = text;
  }
}

function runAction(action: CardAction, { button, card, id }: CardTarget, context: CardActionContext): void {
  switch (action) {
    case 'favorite':
      toggleSelection(button, context.favorites, id);
      showText(context.favoritesCounter, formatFavoritesCount(context.favorites.size));
      break;
    case 'toggle-description':
      toggleDescription(button, card);
      break;
    case 'compare':
      showText(context.compareStatus, toggleCompare(button, context.compared, id));
      break;
    default: {
      const unreachable: never = action;
      throw new Error(`Невідома дія ${String(unreachable)}`);
    }
  }
}

export function handleCatalogClick(event: MouseEvent, list: HTMLElement, context: CardActionContext): void {
  if (!(event.target instanceof Element)) {
    return;
  }
  const button = event.target.closest('[data-action]');
  if (!(button instanceof HTMLButtonElement) || !list.contains(button)) {
    return;
  }

  const card = button.closest('.device-card');
  const action = button.dataset.action;
  if (!(card instanceof HTMLElement) || !isCardAction(action)) {
    return;
  }

  const id = parseOptionalNumber(card.dataset.id ?? '');
  if (id === null) {
    return;
  }
  runAction(action, { button, card, id }, context);
}
