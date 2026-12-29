export function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
export function canUseViewTransitions() {
    return typeof document.startViewTransition === 'function' && !prefersReducedMotion();
}
export async function updateWithTransition(update) {
    if (!canUseViewTransitions()) {
        update();
        return;
    }
    const transition = document.startViewTransition(update);
    transition.ready.catch(() => undefined);
    await transition.finished;
}
//# sourceMappingURL=motion.js.map