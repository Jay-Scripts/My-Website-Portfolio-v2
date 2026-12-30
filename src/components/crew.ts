import { coverSrc, projects } from "@/content";

// The page's opening: a crew of agents storms in with the hero in pieces, circles once and builds it: the letters of the
// name and the first project's picture. It runs on the projector's own clock (projector.tsx), so nothing can drift apart.
// Made for phones first: everything is drawn once beforehand and only moved after that, no shadows, no filters.
// Raw colours are allowed here (scene exception).

type P = [x: number, y: number];
/** The lamp is off, the lamp is on, the opening is over. */
export type Stage = "dark" | "lit" | "show";
type Piece = {
  /** Where its middle belongs, and its size there. */
  to: P;
  w: number;
  h: number;
  /** How many times larger it is as it flies in. */
  near: number;
  start: number;
  draw: (g: CanvasRenderingContext2D, home: number) => void;
  agent: HTMLCanvasElement;
};

const CLEAR = 1.45; // seconds until the page behind starts to show
const RISE = 1.35; // the projector comes up
const LAMP = 2.35;
const HANDOVER = 2.82; // the real name and picture are in place under the drawn ones, which fade
const END = 3;
const FLIGHT = 1.42; // how long a piece takes to its place
const PATIENCE = 1200; // how long it waits for the font and the pictures, in ms
const KEYS = ["Tab", "Enter", " ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]; // keys that would move the page
const NAMES = ["Review", "Build", "Plan", "API", "Docs", "Mobile", "Deploy", "Backend", "Security", "Monitor", "Search", "Ship", "Test", "Design", "Debug"];
const [SIGNAL, BONE] = ["#ff5b1f", "#f3f1ec"];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** How far `t` is from `a` to `b`, 0 to 1. */
const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const inOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const out = (x: number) => 1 - (1 - x) ** 3;
/** The same "random" number for the same `n`, so every visit looks alike. */
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

export function loadCover(slug: string, small = false) {
  const img = new Image();
  img.src = coverSrc(slug, small);
  return img;
}

/** A canvas `w` by `h` that `paint` fills once, `res` pixels to a unit. */
function sprite(w: number, h: number, res: number, paint: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * res);
  canvas.height = Math.ceil(h * res);
  const g = canvas.getContext("2d")!;
  g.scale(res, res);
  paint(g);
  return canvas;
}

/** Takes over the cover the page came with (.opening in globals.css). Null when it should not play. `slides` are the tray's. */
export function sendCrew(
  wall: HTMLCanvasElement,
  tray: HTMLCanvasElement,
  picture: HTMLElement,
  slides: HTMLImageElement[],
  onStage: (stage: Stage) => void,
) {
  const css = getComputedStyle(wall);
  const g = wall.getContext("2d");
  const title = document.getElementById("hero-title");
  // Not under reduced motion, on a link to a section, on a reload past the hero, or when the script came too late.
  if (!g || !title || css.display === "none" || css.opacity !== "1" || scrollY > innerHeight) return null;

  const room = css.backgroundColor;
  const text = [title.nextElementSibling, document.querySelector("header")] as HTMLElement[]; // comes in once the pieces are down
  const cover = loadCover(projects[0].slug);
  let [W, H, dpr, far, small] = [0, 0, 1, 0, false];
  let pieces: Piece[] = [];

  /** Measures the hero as it stands and cuts it into pieces. */
  const cut = () => {
    ({ width: W, height: H } = wall.getBoundingClientRect());
    dpr = Math.min(devicePixelRatio, 2);
    far = Math.hypot(W, H);
    small = W < 768;
    wall.width = Math.round(W * dpr);
    wall.height = Math.round(H * dpr);

    // The picture leans off the wall as .show-slide does: rotateX(-7deg) in a perspective of 1500px.
    const box = picture.getBoundingClientRect();
    const lean = (7 * Math.PI) / 180;
    const onWall = (u: number, v: number): P => {
      const up = (1 - v) * box.height;
      const s = 1500 / (1500 - up * Math.sin(lean));
      return [box.left + box.width * (0.5 + (u - 0.5) * s), box.top + box.height / 2 + (box.height / 2 - up * Math.cos(lean)) * s];
    };
    const [nx, ny] = small ? [3, 3] : [4, 3];
    const tiles = Array.from({ length: nx * ny }, (_, i) => {
      const [c, r] = [i % nx, Math.floor(i / nx)];
      const to = onWall((c + 0.5) / nx, (r + 0.5) / ny);
      const corner = (u: number, v: number): P => {
        const p = onWall((c + u) / nx, (r + v) / ny);
        return [p[0] - to[0], p[1] - to[1]];
      };
      const [w, h] = [box.width / nx, box.height / ny];
      const tile = sprite(w, h, dpr * 1.4, (t) => {
        t.fillStyle = projects[0].cover.glow;
        t.fillRect(0, 0, w, h);
        if (cover.naturalWidth) t.drawImage(cover, -c * w, -r * h, box.width, box.height);
      });
      const [o, a, b] = [corner(-0.004, -0.004), corner(1.008, -0.004), corner(-0.004, 1.008)];
      const draw = (t: CanvasRenderingContext2D) => {
        t.transform((a[0] - o[0]) / w, (a[1] - o[1]) / w, (b[0] - o[0]) / h, (b[1] - o[1]) / h, o[0], o[1]);
        t.drawImage(tile, 0, 0, w, h);
      };
      return { to, w, h, near: 1.9, draw };
    });

    // Every letter where the browser put it, in a project's colour and in the headline's.
    const type = getComputedStyle(title);
    const font = `${type.fontWeight} ${type.fontSize} ${type.fontFamily}`;
    g.font = font;
    const letters = [...title.children].flatMap((line) => {
      const node = line.firstChild as Text;
      return [...node.data].flatMap((ch, i) => {
        if (!ch.trim()) return [];
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const at = range.getBoundingClientRect();
        const m = g.measureText(ch);
        const [left, up] = [m.actualBoundingBoxLeft + 2, m.actualBoundingBoxAscent + 2];
        const [w, h] = [left + m.actualBoundingBoxRight + 2, up + m.actualBoundingBoxDescent + 2];
        return [{ ch, left, up, w, h, to: [at.left - left + w / 2, at.top + m.fontBoundingBoxAscent - up + h / 2] as P }];
      });
    }).map(({ ch, left, up, w, h, to }, i) => {
      const [bright, ink] = [projects[(i + tiles.length) % projects.length].cover.glow, type.color].map((color) =>
        sprite(w, h, dpr * 2, (t) => {
          t.font = font;
          t.fillStyle = color;
          t.fillText(ch, left, up);
        }),
      );
      const draw = (t: CanvasRenderingContext2D, home: number) => {
        const inked = part(home, 0.3, 0.8);
        if (inked < 1) t.drawImage(bright, -w / 2, -h / 2, w, h);
        if (!inked) return;
        t.globalAlpha *= inked;
        t.drawImage(ink, -w / 2, -h / 2, w, h);
      };
      return { to, w, h, near: 4.2, draw };
    });

    const all = [...tiles, ...letters];
    const size = small ? 22 : 30;
    pieces = all.map((piece, i) => ({
      ...piece,
      start: 0.02 + (((i * 7) % all.length) / all.length) * 0.5,
      agent: sprite(size * 5, size * 2, dpr, (t) => {
        t.save();
        t.translate(3, 3);
        t.scale(size / 420, size / 420);
        t.translate(-78, -50);
        const arrow = new Path2D("M78 50L447 399L233 402L77 545Z");
        t.lineJoin = "round";
        t.strokeStyle = BONE;
        t.lineWidth = 80;
        t.stroke(arrow);
        t.fillStyle = SIGNAL;
        t.fill(arrow);
        t.restore();
        if (i % (small ? 3 : 2) !== 1) return; // a name on each would hide what they build
        const name = NAMES[i % NAMES.length];
        t.font = `600 ${size * 0.46}px ${getComputedStyle(document.body).fontFamily}`;
        t.fillStyle = "#c9430f";
        t.beginPath();
        t.roundRect(size * 0.8, size * 1.1, t.measureText(name).width + size * 0.55, size * 0.8, size);
        t.fill();
        t.fillStyle = "#fff";
        t.fillText(name, size * 1.075, size * 1.66);
      }),
    }));
  };

  /** Where a piece is at the moment `s`: round the middle of the screen, then home. */
  const fly = ({ to, near, start }: Piece, i: number, s: number) => {
    const p = part(s, start - 0.25, start + FLIGHT);
    const home = inOut(part(p, 0.42, 1));
    const a = i * 2.399 + p * 3.6;
    const r = far * mix(0.78, 0.2, out(Math.min(1, p * 1.5))) * (0.75 + 0.5 * rand(i));
    return {
      p,
      home,
      x: mix(W / 2 + Math.cos(a) * r, to[0], home),
      y: mix(H / 2 + Math.sin(a) * r * 0.72, to[1], home),
      k: mix(near, 1, inOut(part(p, 0.12, 0.95))) * (1 + (rand(i + 40) - 0.4) * 0.8 * (1 - home)),
      turn: (1 - home) * Math.sin(a * 1.3 + i) * 0.9,
    };
  };
  /** Its agent holds it by the corner, lets go once it is in place, and is off. */
  const hold = (piece: Piece, i: number, s: number) => {
    const at = fly(piece, i, s);
    const go = part(s, piece.start + FLIGHT + 0.1, piece.start + FLIGHT + 0.65) ** 2;
    const a = i * 2.399 + 0.6;
    return { p: at.p, go, x: at.x + piece.w * 0.3 * at.k + Math.cos(a) * far * go, y: at.y + piece.h * 0.3 * at.k + Math.sin(a) * far * go };
  };

  let ready = false;
  let t = 0;
  let pace = 1 / 60; // seconds a frame takes here, lately
  const begin = () => {
    if (opening.done) return;
    cut();
    ready = true;
  };
  const patience = setTimeout(begin, PATIENCE);
  Promise.allSettled([document.fonts.ready, ...[cover, ...slides].map((img) => img.decode())]).then(() => {
    clearTimeout(patience);
    begin();
  });

  // The owner wants the opening seen to its end: until then the page neither scrolls nor takes a click (the wall is over
  // it). Heard before anyone else, so the smooth scroll never learns of it.
  const block = (e: Event) => {
    if (e instanceof KeyboardEvent && (!KEYS.includes(e.key) || e.ctrlKey || e.metaKey || e.altKey)) return;
    if (e.cancelable) e.preventDefault();
    e.stopImmediatePropagation();
  };
  const top = () => scrollY && scrollTo({ top: 0, behavior: "instant" }); // the scrollbar, or a scroll before the script
  const resized = () => ready && cut();
  const held = { capture: true, passive: false };
  const moves = ["wheel", "touchmove", "keydown"];
  moves.forEach((type) => addEventListener(type, block, held));
  addEventListener("scroll", top);
  addEventListener("resize", resized);
  top();
  wall.style.animation = "none";
  title.style.opacity = "0";
  text.forEach((el) => (el.style.opacity = "0"));

  /** Lets go of the page without a trace, for an unmount. */
  const leave = () => {
    clearTimeout(patience);
    moves.forEach((type) => removeEventListener(type, block, held));
    removeEventListener("scroll", top);
    removeEventListener("resize", resized);
    [tray, title, ...text].forEach((el) => el.style.removeProperty(el === tray ? "transform" : "opacity"));
    pieces = [];
    wall.width = wall.height = 0; // a phone wants its memory back
    opening.spin = 0;
    opening.done = true;
  };
  const end = () => {
    if (opening.done) return;
    leave();
    onStage("show");
    wall.style.display = "none";
  };

  const opening = {
    done: false,
    /** How far the tray is still from its place, in radians. */
    spin: 0,
    end,
    leave,
    /** The next moment. True while it hides the whole screen, so the projector need not be drawn. */
    frame(dt: number) {
      if (!ready) return false;
      t += dt;
      pace = mix(pace, dt, 0.1);
      if (t >= END) {
        end();
        return false;
      }
      if (t >= LAMP) onStage("lit");
      tray.style.transform = `translateY(${(1 - out(part(t, RISE, RISE + 0.75))) * H * 0.45}px)`;
      opening.spin = -7 * (1 - out(part(t, RISE, END)));
      const seen = `${part(t, 1.75, 2.15)}`;
      text.forEach((el) => (el.style.opacity = seen));
      if (t >= HANDOVER - 0.1) title.style.opacity = "";

      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      wall.style.background = "none";
      g.fillStyle = room;
      g.globalAlpha = 1 - part(t, CLEAR, CLEAR + 0.4);
      g.fillRect(0, 0, W, H);

      const rich = pace < 0.022; // a slow phone goes without the blur and the tails
      const fade = 1 - part(t, HANDOVER, END - 0.02);
      const team = pieces.map((piece, i) => ({ piece, i, at: fly(piece, i, t) })).sort((a, b) => a.at.k - b.at.k);
      for (const { piece, i, at } of team) {
        if (!at.p) continue;
        for (let ghost = rich && at.p < 0.75 ? 2 : 0; ghost >= 0; ghost--) {
          const { x, y, k, turn, home, p } = ghost ? fly(piece, i, t - ghost * 0.022) : at;
          const snap = 1 + 0.14 * Math.sin(part(p, 0.95, 1) * Math.PI);
          g.save();
          g.globalAlpha = (ghost ? 0.16 : 1) * fade;
          g.translate(x, y);
          g.rotate(turn);
          g.scale(k * snap, k * snap);
          piece.draw(g, home);
          g.restore();
        }
      }
      g.lineCap = "round";
      g.strokeStyle = SIGNAL;
      for (const { piece, i } of team) {
        const me = hold(piece, i, t);
        if (!me.p || me.go === 1) continue;
        let last = me;
        for (let n = 1; rich && n < 6; n++) {
          const then = hold(piece, i, t - n * 0.018);
          g.globalAlpha = 0.5 * (1 - n / 6);
          g.lineWidth = 7 * (1 - n / 7);
          g.beginPath();
          g.moveTo(last.x, last.y);
          g.lineTo(then.x, then.y);
          g.stroke();
          last = then;
        }
        const size = 1 + 0.5 * (1 - part(me.p, 0.2, 0.9));
        g.globalAlpha = 1;
        g.drawImage(piece.agent, me.x, me.y, (piece.agent.width / dpr) * size, (piece.agent.height / dpr) * size);
      }
      g.globalAlpha = 1;
      return t < CLEAR;
    },
  };
  onStage("dark");
  return opening;
}
