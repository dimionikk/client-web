export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function canUseViewTransitions(): boolean {
  return typeof document.startViewTransition === 'function' && !prefersReducedMotion();
}

export async function updateWithTransition(update: () => void): Promise<void> {
  if (!canUseViewTransitions()) {
    update();
    return;
  }
  const transition = document.startViewTransition(update);
  transition.ready.catch(() => undefined);
  await transition.finished;
}
