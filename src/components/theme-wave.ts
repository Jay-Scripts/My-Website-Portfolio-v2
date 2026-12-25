// The donor app's "Squeeze and release" theme switch: the page is pulled into the button, then let go in one wave that
// bends it and leaves the new theme behind. View Transitions photograph the page; SVG displacement filters bend it.

const END = 1500;
/** When the squeeze lets go and the wave leaves, in ms. */
export const RELEASE = 310;
const MAP = 512;
// The wave map is this many times wider than the wave's radius, so it holds the whole wave and its rebounds.
const WAVE_SPAN = 3.1;
const SQUEEZE_SIZE = 1200;

export const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const bell = (v: number, w: number) => Math.exp(-((v / w) ** 2));

/** How far the pixel at (x, y) moves right and down, all from -1 to 1. */
type Bend = (x: number, y: number) => [number, number];
/** Away from (+) or towards (-) the middle, by the distance to it. */
const radial = (pull: (d: number) => number): Bend => (x, y) => {
  const d = Math.hypot(x, y);
  const k = pull(d) / d;
  return [x * k, y * k];
};

// A picture whose red and green say how far each pixel moves.
function drawMap(bend: Bend) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = MAP;
  const g = canvas.getContext("2d")!;
  const image = g.createImageData(MAP, MAP);
  const half = MAP / 2;
  for (let i = 0; i < MAP * MAP; i++) {
    const [x, y] = bend(((i % MAP) + 0.5) / half - 1, (Math.floor(i / MAP) + 0.5) / half - 1);
    image.data.set([128 + 127 * x, 128 + 127 * y, 128, 255], i * 4);
  }
  g.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

const filter = (id: string, map: string) =>
  `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" color-interpolation-filters="sRGB">
    <feFlood flood-color="rgb(128 128 128)" result="still"/><feImage href="${map}" preserveAspectRatio="none" result="map"/>
    <feMerge result="bend"><feMergeNode in="still"/><feMergeNode in="map"/></feMerge>
    <feDisplacementMap in="SourceGraphic" in2="bend" scale="0" xChannelSelector="R" yChannelSelector="G"/>
    <feGaussianBlur stdDeviation="0"/>
  </filter>`;

/** Draws a bend filter for each id, once. */
function addBends(bends: Record<string, Bend>) {
  // Only Chromium takes SVG filters in backdrop-filter; other browsers get the effects without the bend.
  if (!("userAgentData" in navigator) || document.getElementById(Object.keys(bends)[0])) return;
  const filters = Object.entries(bends).map(([id, bend]) => filter(id, drawMap(bend)));
  document.body.insertAdjacentHTML(
    "beforeend",
    `<svg aria-hidden="true" width="0" height="0" style="position:fixed">${filters.join("")}</svg>`
  );
}

/** Draws the two bend filters once. Call before the switch (hover, focus) so their pictures are loaded in time. */
export const prepareThemeWave = () =>
  addBends({
    "theme-squeeze": radial((r) => {
      const d = (r * SQUEEZE_SIZE) / 2 / 90;
      return d * Math.exp(1 - d);
    }),
    "theme-bend": radial((r) => {
      const x = (r * WAVE_SPAN) / 2 - 1;
      return -bell(x, 0.22) + bell(x + 0.38, 0.19) * 0.35 - bell(x + 0.72, 0.17) * 0.12;
    }),
  });

const around = (x: number, y: number, size: number) => ({ x: x - size / 2, y: y - size / 2, width: size, height: size });

/** Lays a bend over `box` on the screen; it moves pixels by up to `push`. */
function bendTo(id: string, box: ReturnType<typeof around>, push: number) {
  const el = document.getElementById(id);
  if (!el) return;
  el.setAttribute("width", `${innerWidth}`);
  el.setAttribute("height", `${innerHeight}`);
  Object.entries(box).forEach(([name, value]) => el.querySelector("feImage")!.setAttribute(name, `${value}`));
  el.querySelector("feDisplacementMap")!.setAttribute("scale", `${push * 2}`);
  // The bend moves whole pixels: a touch of blur, only while it moves them, hides the steps.
  el.querySelector("feGaussianBlur")!.setAttribute("stdDeviation", `${Math.min(0.6, push / 15)}`);
}

function at(ms: number, x: number, y: number) {
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const t = Math.min(1, Math.max(0, (ms - RELEASE) / 1750));
  const front = 1.3 * reach * (1 - (1 - t) ** 2);
  return {
    squeeze: smooth(0, 300, ms) * (1 - smooth(300, 390, ms)),
    front,
    size: smooth(0, 60, front) / (1 + front / 1100),
  };
}

function bend(ms: number, x: number, y: number, strength = 1) {
  const { squeeze, front } = at(ms, x, y);
  // Any harder and the screen edge next to the button shows a mirrored copy of the header.
  bendTo("theme-squeeze", around(x, y, SQUEEZE_SIZE), 36 * squeeze * strength);
  // Held well under the wave's own width (0.22 of its radius), or the page would fold over itself.
  const push = Math.min(90 / (1 + front / 2500), front * 0.17) * (1 - smooth(1100, END, ms));
  bendTo("theme-bend", around(x, y, Math.max(1, front * WAVE_SPAN)), push * strength);
}

function glow(ms: number, x: number, y: number) {
  const { squeeze, front, size } = at(ms, x, y);
  return { "--x": `${x}px`, "--y": `${y}px`, "--wave": `${front}px`, "--squeeze": `${squeeze}`, "--glow": `${size}` };
}

// The two effects share one pair of filters, so only the latest may move them.
let turn = 0;
let switching = false;

/** The same squeeze and wave out of the middle of `el`, over the live page: it still scrolls and clicks. `strength` 1 bends as hard as the switch; without `ring` the page only warps, no glow. */
export function playShockwave(el: HTMLElement, strength = 0.1, ring = true) {
  if (switching) return;
  prepareThemeWave();
  const mine = ++turn;
  const layers = ["shock-glow", "shock-lens"].map((name) => {
    const layer = document.createElement("div");
    layer.ariaHidden = "true";
    layer.className = `theme-layer z-30 ${name}`;
    return layer;
  });
  const [light, lens] = layers;
  document.body.append(...(ring ? layers : [lens]));
  const start = performance.now();
  const frame = () => {
    const ms = performance.now() - start;
    if (ms >= END || mine !== turn) return layers.forEach((layer) => layer.remove());
    // Read every frame: the page may be scrolling.
    const b = el.getBoundingClientRect();
    const [x, y] = [b.left + b.width / 2, b.top + b.height / 2];
    Object.entries(glow(ms, x, y)).forEach(([name, value]) => light.style.setProperty(name, value));
    light.style.opacity = `${1 - smooth(1100, END, ms)}`;
    bend(ms, x, y, strength);
    if (document.getElementById("theme-bend"))
      lens.style.backdropFilter = `${ms < 390 ? "url(#theme-squeeze)" : ""} ${ms > RELEASE ? "url(#theme-bend)" : ""}`;
    requestAnimationFrame(frame);
  };
  frame();
}

/** Opens `el` as a circle from its middle, its edge on the shockwave's. Call together with playShockwave; unseen until the wave leaves. */
export function openWithWave(el: HTMLElement) {
  const b = el.getBoundingClientRect();
  const [x, y] = [b.left + b.width / 2, b.top + b.height / 2];
  const radii = Array.from({ length: 21 }, (_, i) => at(RELEASE + i * 40, x, y).front);
  const opening = el.animate({ clipPath: radii.map((r) => `circle(${r}px)`) }, { duration: 800, delay: RELEASE, fill: "backwards" });
  // The wave's own clock: left alone, the browser starts it a few frames late.
  opening.startTime = performance.now();
}

/** Plays the switch from (x, y); `flip` must have changed the theme by the time it returns. Resolves when it is over. */
export async function playThemeWave(x: number, y: number, flip: () => void) {
  prepareThemeWave();
  turn++;
  switching = true;
  const root = document.documentElement;
  bend(0, x, y);

  // The lens comes last, so it bends the glow along with the page.
  const layers = ["theme-glow", "theme-lens"].map((name) => {
    const layer = document.createElement("div");
    layer.className = "theme-layer";
    layer.style.setProperty("view-transition-name", name);
    return layer;
  });
  const vt = document.startViewTransition(() => {
    flip();
    document.body.append(...layers);
  });
  try {
    await vt.ready;
    // Animated on the transition's own layers: a variable on <html> would restyle every element on every frame.
    const play = (layer: string, frames: Keyframe[]) =>
      root.animate(frames, { duration: END, fill: "both", pseudoElement: `::view-transition-${layer}` });
    const moments = Array.from({ length: 61 }, (_, i) => i / 60);
    play("new(root)", moments.map((offset) => ({ offset, clipPath: `circle(${at(offset * END, x, y).front}px at ${x}px ${y}px)` })));
    const clock = play("group(theme-glow)", moments.map((offset) => ({ offset, ...glow(offset * END, x, y) })));
    if (document.getElementById("theme-bend")) {
      const [squeeze, wave] = ["url(#theme-squeeze)", "url(#theme-bend)"];
      const steps: [string, number, number][] = [[squeeze, 0, RELEASE], [`${squeeze} ${wave}`, RELEASE, 390], [wave, 390, END]];
      play("group(theme-lens)", steps.flatMap(([backdropFilter, from, to]) => [
        { backdropFilter, offset: from / END },
        { backdropFilter, offset: to / END },
      ]));
    }
    const frame = () => {
      if (clock.playState !== "running") return;
      bend(Number(clock.currentTime), x, y);
      requestAnimationFrame(frame);
    };
    frame();
  } catch {
    // Skipped by the browser (a hidden tab, say): the theme has changed all the same.
  }
  try {
    await vt.finished;
  } finally {
    switching = false;
    layers.forEach((layer) => layer.remove());
  }
}
