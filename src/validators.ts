import { normalize } from './collection.js';
import { formatCharCount } from './format.js';
import type { NewGadget } from './types/gadget.js';
import type { DependentMap, RuleMap, ValidationContext, Validator } from './types/validation.js';

type ItemRules = Partial<Record<keyof NewGadget, readonly Validator[]>>;

type ItemDependents = Partial<Record<keyof NewGadget, readonly (keyof NewGadget)[]>>;

export interface ItemRuleOptions {
  titleMinLength: number;
}

export interface FeedbackRuleOptions {
  commentMinLength: number;
}

export function minLengthAfterTrim(min: number): Validator {
  return (value) =>
    value !== '' && value.trim().length < min
      ? `Введіть щонайменше ${formatCharCount(min)} без урахування пробілів на краях`
      : '';
}

export function validateTitleUnique(value: string, context: ValidationContext): string {
  const needle = normalize(value);
  const duplicate = context.items.some(
    (item) => item.id !== context.currentId && normalize(item.title) === needle,
  );
  return duplicate ? 'Пристрій з такою назвою вже є в каталозі' : '';
}

export function validateYearNotInFuture(value: string, context: ValidationContext): string {
  const currentYear = Number(context.today.slice(0, 4));
  return value !== '' && Number(value) > currentYear
    ? `Вкажіть рік не пізніше поточного (${String(currentYear)})`
    : '';
}

export function validateNotInFuture(value: string, context: ValidationContext): string {
  return value !== '' && value > context.today
    ? 'Дата додавання не може бути пізніше сьогоднішньої'
    : '';
}

export function validateImageAlt(value: string, context: ValidationContext): string {
  const hasImage = context.image !== '' || context.currentImage !== null;
  return hasImage && value.trim() === ''
    ? 'Опишіть, що зображено на фото: цей текст прочитають програми екранного доступу'
    : '';
}

export function createItemRules({ titleMinLength }: ItemRuleOptions): RuleMap {
  const rules = {
    title: [minLengthAfterTrim(titleMinLength), validateTitleUnique],
    releaseYear: [validateYearNotInFuture],
    addedAt: [validateNotInFuture],
    imageAlt: [validateImageAlt],
  } satisfies ItemRules;
  return new Map(Object.entries(rules));
}

export function createFeedbackRules({ commentMinLength }: FeedbackRuleOptions): RuleMap {
  return new Map([['comment', [minLengthAfterTrim(commentMinLength)]]]);
}

const itemDependents = {
  image: ['imageAlt'],
} satisfies ItemDependents;

export const ITEM_DEPENDENTS: DependentMap = new Map(Object.entries(itemDependents));
