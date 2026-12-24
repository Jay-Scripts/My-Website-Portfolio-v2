// Shared by the two full-screen canvas intros: the hero reel (cover-reel.tsx) and the work section (work-intro.tsx).

export const ez = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - (1 - x) ** 3);
export const io = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

/** Theme colours as "r,g,b", so the canvas can add its own alpha. */
export const inkFor = (dark: boolean) =>
  dark
    ? { bg: "14,14,12", fg: "236,232,223", sig: "255,91,31" }
    : { bg: "244,241,234", fg: "20,20,18", sig: "173,58,10" };

// A point at u (0..1) around a rectangle's edge, clockwise from the top-left corner.
export const edge = (x: number, y: number, w: number, h: number, u: number) => {
  let s = u * 2 * (w + h);
  if (s < w) return [x + s, y];
  if ((s -= w) < h) return [x + w, y + s];
  if ((s -= h) < w) return [x + w - s, y + h];
  return [x, y + h - (s - w)];
};

// A screen: its bitmap once fetched and decoded.
export type Pic = { bmp?: ImageBitmap };

// Screens go through the Next image optimizer, so the canvas loads ~800 px WebP, not the 1600 px originals.
// createImageBitmap decodes off the main thread; drawing a plain <img> the first time decodes it in a long task.
export const load = (src: string, w = 828, onReady?: () => void) => {
  const pic: Pic = {};
  fetch(`/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`)
    .then((r) => r.blob())
    .then((b) => createImageBitmap(b))
    .then(
      (bmp) => ((pic.bmp = bmp), onReady?.()),
      () => {} // a screen that fails to load keeps its cover's ground colour
    );
  return pic;
};
