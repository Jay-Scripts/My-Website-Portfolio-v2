import { siGithub } from "simple-icons";
import { logoStroke } from "@/components/logo";

// The way out (link-flight.tsx): the mark of where the visitor is going pops out of the tapped link, lifts to the middle and
// swells into a tunnel, falls away into it, and is flown at: a hard stop in front of it, then through it. Made for phones first: the tunnel has the screen's own shape, what flies by is drawn once
// beforehand and only moved after that. Raw colours are allowed here (scene exception).

type G = CanvasRenderingContext2D;
export type Stop = "email" | "github" | "linkedin" | "view" | "download";

export const [SIGNAL, INK, PAPER] = ["#ff5b1f", "#15161a", "#fbf6ec"];
const GREENS = ["#0e4429", "#006d32", "#26a641", "#39d353"];
const FACES = ["#f0a04b", "#d8553a", "#3b8c7c", "#0b3d75"];
/** The colour of the tunnel, and the one that fills the screen at its end. */
const COLOURS: Record<Stop, [ground: string, end: string]> = {
  email: ["#d93025", PAPER],
  github: ["#0d1117", "#ffffff"],
  linkedin: ["#0a66c2", "#ffffff"],
  view: [SIGNAL, PAPER],
  download: [SIGNAL, INK],
};

const OPEN = 0.72; // seconds until the mark is in the middle and the screen is covered
const HIT = 2.15; // it stands still in front of the mark
const THROUGH = 2.5;
const END = 3;
const CLOSE = 0.45; // the cover shrinks back into the link
// simple-icons no longer carries LinkedIn.
const LINKEDIN =
  "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** How far `t` is from `a` to `b`, 0 to 1. */
const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const inOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
/** Overshoots a little before it settles. */
const pop = (x: number) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

const box = (g: G, colour: string, x: number, y: number, w: number, h: number, r = 0) => {
  g.fillStyle = colour;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const shape = (g: G, colour: string, ...points: [number, number][]) => {
  g.fillStyle = colour;
  g.beginPath();
  points.forEach(([x, y]) => g.lineTo(x, y));
  g.fill();
};

// Everything is drawn around 0,0 in a square one unit wide.
function envelope(g: G) {
  box(g, "#e6b878", -0.5, -0.34, 1, 0.68, 0.02);
  shape(g, "#f0c78c", [-0.49, 0.34], [0, -0.04], [0.49, 0.34]);
  shape(g, "#f5d29c", [-0.49, -0.34], [0.49, -0.34], [0.04, 0.1], [-0.04, 0.1]);
  // The wax seal, with the site's own mark in it.
  g.fillStyle = "#ad3a0a";
  g.beginPath();
  for (let i = 0; i < 40; i++) {
    const a = (i / 20) * Math.PI;
    const r = 0.105 + 0.006 * Math.sin(a * 7);
    g.lineTo(Math.cos(a) * r, 0.08 + Math.sin(a) * r);
  }
  g.fill();
  g.save();
  g.translate(-0.065, 0.015);
  g.scale(0.0021, 0.0021);
  g.fillStyle = PAPER;
  g.fill(new Path2D(logoStroke));
  g.restore();
}

function resume(g: G) {
  box(g, PAPER, -0.37, -0.5, 0.74, 1);
  box(g, INK, -0.31, -0.43, 0.46, 0.05);
  box(g, "#c9430f", -0.31, -0.36, 0.3, 0.022);
  [0.3, 0, 0.95, 0.88, 0.6, 0, 0.92, 0.8, 0.95, 0.4, 0, 0.9, 0.7].forEach((w, i) => {
    const title = w < 0.5;
    if (w) box(g, title ? INK : "#a9a59b", -0.31, -0.29 + i * 0.056, w * 0.62, title ? 0.024 : 0.014);
  });
}

function drawMark(g: G, stop: Stop) {
  if (stop === "email") return envelope(g);
  if (stop === "github" || stop === "linkedin") {
    g.scale(1 / 24, 1 / 24);
    g.translate(-12, -12);
    g.fillStyle = "#ffffff";
    return g.fill(new Path2D(stop === "github" ? siGithub.path : LINKEDIN));
  }
  resume(g);
  if (stop === "view") return;
  box(g, INK, -0.24, -0.1, 0.48, 0.48);
  shape(g, PAPER, [-0.05, -0.02], [0.05, -0.02], [0.05, 0.16], [0.14, 0.16], [0, 0.31], [-0.14, 0.16], [-0.05, 0.16]);
}

/** One of the things flying by. */
function drawThing(g: G, stop: Stop, i: number) {
  if (stop === "email") return envelope(g);
  if (stop === "github") return box(g, GREENS[i], -0.24, -0.24, 0.48, 0.48, 0.08);
  if (stop !== "linkedin") return resume(g);
  box(g, "#ffffff", -0.5, -0.32, 1, 0.64, 0.05);
  box(g, FACES[i], -0.42, -0.22, 0.3, 0.3, 0.15);
  box(g, INK, -0.04, -0.17, 0.44, 0.07);
  box(g, "#a9b4c0", -0.04, -0.03, 0.34, 0.05);
  box(g, "#0a66c2", -0.42, 0.14, 0.36, 0.11, 0.055);
}

/**
 * Takes 3 seconds from the tapped point `x`, `y`, then calls `onEnd` with the screen full of the end colour, and holds there.
 * `leave` closes the cover back into that point, from wherever it is; `stop` drops everything at once.
 */
export function flyThrough(canvas: HTMLCanvasElement, stop: Stop, x: number, y: number, onEnd: () => void) {
  const g = canvas.getContext("2d")!;
  const [ground, end] = COLOURS[stop];
  let [W, H, dpr, unit] = [0, 0, 1, 0];
  let sprites: HTMLCanvasElement[] = [];
  let t = 0;

  const measure = () => {
    ({ width: W, height: H } = canvas.getBoundingClientRect());
    dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    unit = Math.min(W, H * 0.8, 720);
    sprites = Array.from({ length: stop === "github" || stop === "linkedin" ? 4 : 1 }, (_, i) => {
      const sprite = document.createElement("canvas");
      sprite.width = sprite.height = Math.ceil(unit * 0.5 * dpr);
      const s = sprite.getContext("2d")!;
      s.scale(sprite.width, sprite.height);
      s.translate(0.5, 0.5);
      drawThing(s, stop, i);
      return sprite;
    });
  };
  measure();

  const count = (stop === "github" ? 2 : 1) * (W < 768 ? 64 : 80);
  let start = 0;
  let last = 0;
  let pace = 1 / 60; // seconds a frame takes here, lately

  const clear = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
  };
  const disc = (cx: number, cy: number, radius: number) => {
    g.beginPath();
    g.arc(cx, cy, Math.max(0, radius), 0, Math.PI * 2);
  };
  /** From a point to the corner farthest from it. */
  const reach = (cx: number, cy: number) => Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));

  const draw = () => {
    clear();
    // The mark on a disc of its colour: out of the link, to the middle, and the disc grows into the ground of the tunnel.
    const lift = inOut(part(t, 0.16, OPEN));
    const [cx, cy] = [mix(x, W / 2, lift), mix(y, H / 2, lift) - Math.sin(lift * Math.PI) * unit * 0.06];
    const badge = pop(part(t, 0, 0.24));
    g.save();
    if (t < OPEN + 0.06) {
      disc(cx, cy, mix(unit * 0.12 * badge, reach(cx, cy), inOut(part(t, 0.26, OPEN + 0.06))));
      g.clip();
    }
    g.fillStyle = ground;
    g.fillRect(0, 0, W, H);

    const still = t >= HIT;
    const jolt = still ? Math.exp((HIT - t) * 11) * unit * 0.05 : 0;
    const roll = Math.sin(t * 1.5) * 0.12;
    g.translate(W / 2 + Math.sin(t * 95) * jolt, H / 2 + Math.cos(t * 80) * jolt);

    // It gathers speed from a standstill.
    const travelled = 1.3 * Math.max(0, Math.min(t, HIT) - 0.6) ** 2.2 + 0.06 * t + 3 * part(t, THROUGH, END) ** 3;
    const speed = part(t, 0.8, 1.7);
    const rich = pace < 0.022; // a slow phone flies through half as much, without the tails
    const things = Array.from({ length: rich ? count : count / 2 }, (_, i) => ({ i, depth: 1 - ((rand(i) + travelled) % 1) })).sort(
      (a, b) => b.depth - a.depth,
    );

    const swell = mix(0.13 * badge, 0.42, inOut(part(t, 0.2, OPEN)));
    const away = mix(swell, 0.07, inOut(part(t, OPEN, 1.2)));
    // A breath in, then through it.
    const breath = 1 - 0.14 * Math.sin((part(t, 2.35, 2.6) * Math.PI) / 2) * (1 - part(t, 2.6, 2.7));
    const size = mix(away, 0.8, part(t, 1.1, HIT) ** 2.2) * (1 + 0.18 * Math.sin(part(t, HIT, HIT + 0.2) * Math.PI));
    const mark = () => {
      const k = unit * size * breath * (1 + 26 * part(t, 2.58, END) ** 3);
      if (k <= 0) return;
      g.save();
      g.globalAlpha = 1;
      g.translate(cx - W / 2, cy - H / 2);
      g.scale(k, k);
      drawMark(g, stop);
      g.restore();
    };

    // What is nearer than this passes over the mark.
    const inFront = t < 1.1 ? 0.42 * part(t, 0.8, 1.1) : mix(0.42, 0.03, part(t, 1.1, 1.8));
    let marked = false;
    const seen = part(t, 0.55, 1) * (1 - part(t, THROUGH, 2.7));
    for (const { i, depth } of seen ? things : []) {
      if (!marked && depth < inFront) {
        mark();
        marked = true;
      }
      const near = 0.16 / (depth + 0.02);
      if (near > 5) continue;
      const a = i * 2.399 + roll;
      const r = (0.75 + 0.5 * rand(i + 3)) * near;
      const [px, py] = [Math.cos(a) * W * r, Math.sin(a) * H * r];
      g.globalAlpha = part(depth, 1, 0.8) * seen;
      if (rich && !still && speed > 0) {
        const tail = 1 - 0.38 * speed;
        g.strokeStyle = stop === "github" ? GREENS[i % 4] : "rgb(255 255 255 / 35%)";
        g.lineWidth = unit * 0.03 * near;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px * tail, py * tail);
        g.stroke();
      }
      const s = unit * (W < 768 ? 0.4 : 0.32) * near;
      g.save();
      g.translate(px, py);
      g.rotate(rand(i + 7) * 6.28 + t * (rand(i) - 0.5) * 3);
      g.drawImage(sprites[i % sprites.length], -s / 2, -s / 2, s, s);
      g.restore();
    }
    if (!marked) mark();
    g.restore();

    g.globalAlpha = part(t, 2.86, 2.97);
    g.fillStyle = end;
    g.fillRect(0, 0, W, H);
  };

  const frame = (now: number) => {
    start ||= last = now;
    if (now > last) pace = mix(pace, Math.min(0.1, (now - last) / 1000), 0.1);
    last = now;
    t = Math.min(END, (now - start) / 1000);
    draw();
    if (t < END) raf = requestAnimationFrame(frame);
    else onEnd();
  };
  let raf = requestAnimationFrame(frame);
  const resized = () => {
    measure();
    draw(); // a canvas that changes size is empty, and at the end no next frame comes
  };
  addEventListener("resize", resized);

  return {
    leave(done: () => void) {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resized);
      let from = 0;
      const shrink = (now: number) => {
        from ||= now;
        const p = part(now - from, 0, CLOSE * 1000);
        clear();
        g.fillStyle = t < END ? ground : end;
        disc(x, y, reach(x, y) * (1 - inOut(p)));
        g.fill();
        if (p < 1) raf = requestAnimationFrame(shrink);
        else done();
      };
      raf = requestAnimationFrame(shrink);
    },
    stop() {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resized);
      sprites = [];
      canvas.width = canvas.height = 0; // a phone wants its memory back
    },
  };
}
