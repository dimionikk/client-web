export function openPage(url) {
    return new Promise((resolve) => {
        window.addEventListener('pagehide', () => resolve(), { once: true });
        window.location.assign(url);
    });
}
//# sourceMappingURL=navigation.js.map