import { requireElement } from './dom.js';
import { IMAGE_WIDTHS, buildSquareSrcset, buildSrcset, isPhotoId } from './images.js';
function preloadPhoto(media, srcset, sizes) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.type = 'image/webp';
    link.media = media;
    link.imageSrcset = srcset;
    link.imageSizes = sizes;
    link.fetchPriority = 'high';
    document.head.append(link);
}
const id = new URLSearchParams(window.location.search).get('id');
if (isPhotoId(id)) {
    const { content } = requireElement('#details-template', HTMLTemplateElement);
    const wide = requireElement('.details__source-wide', HTMLSourceElement, content);
    const square = requireElement('.details__source-square', HTMLSourceElement, content);
    preloadPhoto(wide.media, buildSrcset(id, IMAGE_WIDTHS), wide.sizes);
    preloadPhoto(`not ${wide.media}`, buildSquareSrcset(id), square.sizes);
}
//# sourceMappingURL=preload-photo.js.map