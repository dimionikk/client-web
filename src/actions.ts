import { COMPARE_LIMIT } from './config.js';
import { requireElement } from './dom.js';
import { formatCompareCount, formatCompareLimit, formatFavoritesCount } from './format.js';

export const CARD_ACTIONS = ['favorite', 'toggle-description', 'compare'] as const;

export type CardAction = (typeof CARD_ACTIONS)[number];

export interface CardActionContext {
  favorites: Set<string>;
  compared: Set<string>;
  favoritesCounter: HTMLElement | null;
  compareStatus: HTMLElement | null;
}

interface CardTarget {
  list: HTMLElement;
  button: HTMLButtonElement;
  card: HTMLElement;
  id: string;
}

export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}

export function canCompare(compared: ReadonlySet<string>, id: string): boolean {
  return compared.has(id) || compared.size < COMPARE_LIMIT;
}

function toggleSelection(button: HTMLButtonElement, selected: Set<string>, id: string): void {
  if (selected.has(id)) {
    selected.delete(id);
  } else {
    selected.add(id);
  }
  button.setAttribute('aria-pressed', String(selected.has(id)));
}

function toggleCompare(button: HTMLButtonElement, compared: Set<string>, id: string): string {
  if (!canCompare(compared, id)) {
    return formatCompareLimit(COMPARE_LIMIT);
  }
  toggleSelection(button, compared, id);
  return formatCompareCount(compared.size, COMPARE_LIMIT);
}

function updateCompareButtons(list: HTMLElement, compared: ReadonlySet<string>): void {
  for (const button of list.querySelectorAll('.device-card__compare')) {
    const id = button.closest<HTMLElement>('.device-card')?.dataset.id ?? '';
    button.setAttribute('aria-disabled', String(!canCompare(compared, id)));
  }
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

function runAction(action: CardAction, { list, button, card, id }: CardTarget, context: CardActionContext): void {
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
      updateCompareButtons(list, context.compared);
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

  const id = card.dataset.id;
  if (!id) {
    return;
  }
  runAction(action, { list, button, card, id }, context);
}
