import { requireElement } from './dom.js';

export async function loadHeader(): Promise<void> {
  const response = await fetch('site-header.html');
  requireElement('#header', HTMLDivElement).innerHTML = await response.text();
}
