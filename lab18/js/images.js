export const IMAGE_WIDTHS = [320, 480, 640, 800];
export const SQUARE_WIDTHS = [320, 480, 600];
export const CARD_SIZES = '(width >= 73rem) 13.5rem, (width >= 64rem) 30vw, (width >= 54rem) 26vw, (width >= 36rem) 41vw, 87vw';
export const DEFAULT_WIDTH = 640;
const PHOTO_ID = /^g\d+$/;
export function buildImagePath(id, width) {
    return `images/${encodeURIComponent(id)}-${width}.webp`;
}
export function buildSrcset(id, widths) {
    return widths
        .map((width) => `${buildImagePath(id, width)} ${width}w`)
        .join(', ');
}
export function buildSquareSrcset(id) {
    return buildSrcset(`${id}-square`, SQUARE_WIDTHS);
}
export function isPhotoId(id) {
    return id !== null && PHOTO_ID.test(id);
}
export function hasImageSet({ id, image }) {
    return image === buildImagePath(id, DEFAULT_WIDTH);
}
//# sourceMappingURL=images.js.map