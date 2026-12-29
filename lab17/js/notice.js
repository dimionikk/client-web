export const NOTICES = {
    created: 'Позицію додано',
    deleted: 'Позицію видалено',
};
const NOTICE_PARAM = 'notice';
function isNotice(value) {
    return Object.hasOwn(NOTICES, value);
}
export function readNotice(params) {
    const value = params.get(NOTICE_PARAM) ?? '';
    return isNotice(value) ? value : null;
}
export function addNotice(href, notice) {
    const url = new URL(href);
    url.searchParams.set(NOTICE_PARAM, notice);
    return url.href;
}
export function showNotice(element) {
    const url = new URL(window.location.href);
    if (!url.searchParams.has(NOTICE_PARAM)) {
        return;
    }
    const notice = readNotice(url.searchParams);
    element.textContent = notice === null ? '' : NOTICES[notice];
    url.searchParams.delete(NOTICE_PARAM);
    history.replaceState(null, '', url);
}
//# sourceMappingURL=notice.js.map