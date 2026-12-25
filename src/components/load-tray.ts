import { coverSrc, projects } from "@/content";

// The page's opening: nine covers light up as a wall the size of the screen, then each shrinks to a slide and flies into
// the projector's tray. It runs on the projector's own clock (projector.tsx). Raw colours are allowed here (scene exception).

const CELL = [4, 0, 8, 2, 6, 1, 7, 3, 5]; // each project's place on the 3 x 3 wall, the first in the middle
const LIGHTS = [4, 1, 6, 0, 8, 3, 5, 2, 7]; // when each place lights up
const LEAVES = [8, 0, 4, 2, 6, 1, 7, 3, 5]; // when each project leaves, the first last: its picture is next on the wall
const LAMP = 2.4; // seconds until the lamp comes on
const END = 2.5;
const KEYS = ["Tab", "Enter", " ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]; // keys that would move the page
const PATIENCE = 1200; // how long the wall waits for its pictures, in ms; a late one is a plain colour until it comes

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** How far `t` is from `a` to `b`, 0 to 1. */
const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const out = (x: number) => 1 - (1 - x) ** 3;
const pop = (x: number) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; // a little past its size, then back

/** A cover through Next's image optimizer, for a canvas. */
export function loadCover(slug: string, width: 256 | 640) {
  const img = new Image();
  img.src = `/_next/image?url=${encodeURIComponent(coverSrc(slug))}&w=${width}&q=75`;
  return img;
}

/** Takes over the dark cover the page came with (.opening in globals.css). Null when it should not play. */
export function loadTray(wall: HTMLCanvasElement, tray: HTMLCanvasElement, onLamp: (on: boolean) => void) {
  const css = getComputedStyle(wall);
  const g = wall.getContext("2d");
  // Not under reduced motion, on a link to a section, on a reload past the hero, or when the script came too late.
  if (!g || css.display === "none" || css.opacity !== "1" || scrollY > innerHeight) return null;

  const gap = 4;
  let [W, H, cw, ch, dpr] = [0, 0, 0, 0, 1];
  const fit = () => {
    ({ width: W, height: H } = wall.getBoundingClientRect());
    [cw, ch] = [(W - gap * 2) / 3, (H - gap * 2) / 3];
    dpr = Math.min(devicePixelRatio, 2);
    wall.width = Math.round(W * dpr);
    wall.height = Math.round(H * dpr);
  };
  fit();
  wall.style.animation = "none";
  const tiles = projects
    .slice(0, CELL.length)
    .map(({ slug, cover }, i) => ({
      img: loadCover(slug, 640),
      glow: cover.glow,
      col: CELL[i] % 3,
      row: Math.floor(CELL[i] / 3),
      on: 0.06 + LIGHTS[CELL[i]] * 0.075,
      go: 1.08 + LEAVES[i] * 0.085,
      side: i % 2 ? 1 : -1,
      slot: 0.4 + (i % 4) * 0.5,
    }))
    .sort((a, b) => b.go - a.go);
  let ready = false;
  let t = 0;
  const begin = () => (ready = true);
  const patience = setTimeout(begin, PATIENCE);
  Promise.allSettled(tiles.map(({ img }) => img.decode())).then(begin);

  // The owner wants the opening seen to its end: until then the page neither scrolls nor takes a click (the wall is over
  // it). Heard before anyone else, so the smooth scroll never learns of it.
  const block = (e: Event) => {
    if (e instanceof KeyboardEvent && (!KEYS.includes(e.key) || e.ctrlKey || e.metaKey || e.altKey)) return;
    if (e.cancelable) e.preventDefault();
    e.stopImmediatePropagation();
  };
  const top = () => scrollY && scrollTo({ top: 0, behavior: "instant" }); // the scrollbar, or a scroll before the script
  const held = { capture: true, passive: false };
  const moves = ["wheel", "touchmove", "keydown"];
  moves.forEach((type) => addEventListener(type, block, held));
  addEventListener("scroll", top);
  addEventListener("resize", fit);
  top();
  const leave = () => {
    clearTimeout(patience);
    moves.forEach((type) => removeEventListener(type, block, held));
    removeEventListener("scroll", top);
    removeEventListener("resize", fit);
    tray.style.transform = "";
    opening.spin = 0;
    opening.done = true;
  };
  const end = () => {
    if (opening.done) return;
    leave();
    onLamp(true);
    wall.style.display = "none";
  };

  const opening = {
    done: false,
    /** How far the tray is still from its place, in radians. */
    spin: 0,
    end,
    /** Lets go of the page without a trace, for an unmount. */
    leave,
    /** The next moment. `slot` is where slides enter the tray, `M` a mount's side. */
    frame(dt: number, [sx, sy]: [number, number], M: number) {
      if (ready) t += dt;
      const rise = out(part(t, 0.8, 1.35));
      const below = (1 - rise) * H * 0.45;
      tray.style.transform = `translateY(${below}px)`;
      opening.spin = -9 * (1 - out(part(t, 0.8, END)));
      if (t >= LAMP) onLamp(true);
      if (t >= END) return end();

      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      wall.style.background = t < 1 ? "" : "none"; // the whole wall is lit by then, and the page waits behind it
      for (const { img, glow, col, row, on, go, side, slot } of tiles) {
        const p = part(t, on, on + 0.24);
        const f = part(t, go, go + 0.62);
        if (!p || f === 1) continue;
        const [x0, y0] = [col * (cw + gap) + cw / 2, row * (ch + gap) + ch / 2];
        // Up and over, then down into the tray, turning over once on the way.
        const e = f * f * (3 - 2 * f);
        const [x2, y2] = [sx + side * M * slot, sy + below];
        const [x1, y1] = [mix(x0, x2, 0.45), Math.min(y0, y2) - H * 0.22];
        const size = (M / ch) ** e;
        const w = mix(cw, ch * 1.12, Math.min(1, f * 3)) * size;
        const h = ch * size;
        const flip = Math.cos(e * Math.PI * 2);
        const grow = 0.84 + 0.16 * pop(p);
        g.save();
        g.translate(mix(mix(x0, x1, e), mix(x1, x2, e), e), mix(mix(y0, y1, e), mix(y1, y2, e), e));
        g.rotate(side * 0.5 * Math.sin(e * Math.PI));
        g.scale(grow * (Math.abs(flip) < 0.04 ? 0.04 : flip), grow);
        if (f) {
          const m = h * 0.09 * Math.min(1, f * 5); // the card mount closes round it
          g.shadowColor = "rgba(0,0,0,.5)";
          g.shadowBlur = 24 * dpr;
          g.fillStyle = "#e9e5dc";
          g.fillRect(-w / 2 - m, -h / 2 - m, w + 2 * m, h + 2 * m);
          g.shadowBlur = 0;
        }
        g.fillStyle = glow;
        g.fillRect(-w / 2, -h / 2, w, h);
        if (img.naturalWidth) {
          // Like object-fit: cover, keeping the title: from the top, and from the left where the tile is narrow.
          const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
          const [iw, ih] = [w / k, h / k];
          const left = (img.naturalWidth - iw) * (w < h ? 0.06 : 0.5);
          g.drawImage(img, left, (img.naturalHeight - ih) * 0.12, iw, ih, -w / 2, -h / 2, w, h);
        }
        g.fillStyle = `rgba(255,246,228,${0.95 * (1 - out(p))})`; // the lamp behind it, warming up
        g.fillRect(-w / 2, -h / 2, w, h);
        if (flip < 0) {
          g.fillStyle = "rgba(0,0,0,.45)"; // its back
          g.fillRect(-w / 2, -h / 2, w, h);
        }
        g.restore();
      }
    },
  };
  onLamp(false);
  return opening;
}
