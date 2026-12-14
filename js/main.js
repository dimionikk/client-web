import { devices } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';

const list = requireElement('#device-list');
const template = requireElement('#device-card-template');

renderCatalog(list, devices, template);
