import { devices } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick } from './actions.js';
import { calculateStats, countByCategory } from './collection.js';
import { renderStats } from './stats.js';

const list = requireElement('#device-list');
const template = requireElement('#device-card-template');
const favoritesCounter = requireElement('#favorites-counter');
const statsList = requireElement('#stats-list');

renderCatalog(list, devices, template);
renderStats(statsList, calculateStats(devices), countByCategory(devices));

list.addEventListener('click', (event) => handleCatalogClick(event, favoritesCounter));