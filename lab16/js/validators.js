import { normalize } from './collection.js';
import { formatCharCount } from './format.js';
export function minLengthAfterTrim(min) {
    return (value) => value !== '' && value.trim().length < min
        ? `Введіть щонайменше ${formatCharCount(min)} без урахування пробілів на краях`
        : '';
}
export function validateTitleUnique(value, context) {
    const needle = normalize(value);
    const duplicate = context.items.some((item) => item.id !== context.currentId && normalize(item.title) === needle);
    return duplicate ? 'Пристрій з такою назвою вже є в каталозі' : '';
}
export function validateYearNotInFuture(value, context) {
    const currentYear = Number(context.today.slice(0, 4));
    return value !== '' && Number(value) > currentYear
        ? `Вкажіть рік не пізніше поточного (${currentYear})`
        : '';
}
export function validateNotInFuture(value, context) {
    return value !== '' && value > context.today
        ? 'Дата додавання не може бути пізніше сьогоднішньої'
        : '';
}
export function validateImageAlt(value, context) {
    const hasImage = context.image !== '' || context.currentImage !== null;
    return hasImage && value.trim() === ''
        ? 'Опишіть, що зображено на фото: цей текст прочитають програми екранного доступу'
        : '';
}
export function createItemRules({ titleMinLength }) {
    const rules = {
        title: [minLengthAfterTrim(titleMinLength), validateTitleUnique],
        releaseYear: [validateYearNotInFuture],
        addedAt: [validateNotInFuture],
        imageAlt: [validateImageAlt],
    };
    return new Map(Object.entries(rules));
}
export function createFeedbackRules({ commentMinLength }) {
    return new Map([['comment', [minLengthAfterTrim(commentMinLength)]]]);
}
const itemDependents = {
    image: ['imageAlt'],
};
export const ITEM_DEPENDENTS = new Map(Object.entries(itemDependents));
//# sourceMappingURL=validators.js.map