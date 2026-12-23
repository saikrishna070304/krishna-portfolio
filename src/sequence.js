export const WIDTH = 1920;
export const HEIGHT = 1080;
export const COUNT = 240;
export const GROUP = 24;
export const assetRoot = globalThis.document?.documentElement.hasAttribute('data-portable') ? './public/' : './';
export const compact = globalThis.document?.documentElement.hasAttribute('data-optimized');
export const photo = i => assetRoot + 'frames/ezgif-frame-' + String(i + 1).padStart(3, '0') + (compact&&i>0&&i<COUNT-1?'.webp':'.jpg');
// The first file covers the start and regular intervals along the entire scroll.
// All the pictures in all batches have the same native dimensions.
export const batch = i => i <= 4 || i%12===0 ? 0 : Math.floor(i/GROUP)+1;
export const bundle = n => assetRoot+'motion/wink-'+n+'.bin';
