import { requireElement } from './dom.js';
import { isPhotoId } from './images.js';
import { fillPhoto } from './photo.js';
const id = new URLSearchParams(window.location.search).get('id');
if (isPhotoId(id)) {
    const { content } = requireElement('#details-template', HTMLTemplateElement);
    const fragment = document.importNode(content, true);
    for (const section of fragment.querySelectorAll('section')) {
        section.replaceChildren();
    }
    fillPhoto(fragment, id);
    requireElement('#details', HTMLDivElement).replaceChildren(fragment);
}
//# sourceMappingURL=early-photo.js.map