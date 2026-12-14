import { devices } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick } from './actions.js';

const list = requireElement('#device-list');
const template = requireElement('#device-card-template');
const favoritesCounter = requireElement('#favorites-counter');

renderCatalog(list, devices, template);

list.addEventListener('click', (event) => handleCatalogClick(event, favoritesCounter));
