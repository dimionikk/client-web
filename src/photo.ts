import { requireElement } from './dom.js';
import {
  DEFAULT_WIDTH,
  IMAGE_WIDTHS,
  buildImagePath,
  buildSquareSrcset,
  buildSrcset,
} from './images.js';
import { setTransitionName } from './motion.js';

export function fillPhoto(root: ParentNode, id: string): void {
  requireElement('.details__source-wide', HTMLSourceElement, root).srcset = buildSrcset(
    id,
    IMAGE_WIDTHS,
  );
  requireElement('.details__source-square', HTMLSourceElement, root).srcset = buildSquareSrcset(id);
  const image = requireElement('.details__image', HTMLImageElement, root);
  image.src = buildImagePath(id, DEFAULT_WIDTH);
  setTransitionName(image, id);
}
