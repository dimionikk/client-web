import { SITE_URL } from './config.js';
import { requireElement } from './dom.js';
import { buildDetailsUrl, formatPageDescription, formatPageTitle } from './format.js';
function addCanonical(href) {
    const link = document.createElement('link');
    link.rel = 'canonical';
    link.href = href;
    document.head.append(link);
}
export function updatePageTitle(title, breadcrumb) {
    document.title = formatPageTitle(title);
    breadcrumb.textContent = title;
}
export function updatePageMeta(item) {
    requireElement('meta[name="description"]', HTMLMetaElement).content = formatPageDescription(item);
    addCanonical(buildDetailsUrl(item.id, SITE_URL));
}
//# sourceMappingURL=page-meta.js.map