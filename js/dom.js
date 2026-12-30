export function requireElement(selector, type, root = document) {
    const element = root.querySelector(selector);
    if (!(element instanceof type)) {
        throw new Error(`Не знайдено елемент ${selector} потрібного типу`);
    }
    return element;
}
export function updateText(element, text) {
    if (element.textContent !== text) {
        element.textContent = text;
    }
}
//# sourceMappingURL=dom.js.map