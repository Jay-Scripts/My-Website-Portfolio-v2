import { smooth } from "@/components/theme-wave";

// A framed certificate opens (certificate-wall.tsx): its glass cracks where it was hit and bursts, and the scan comes
// through while the pieces hang in the air. Closing is the same film run backwards, until the glass is whole again.

type P = [number, number];
const OPEN = 1500;
const CLOSE = 1050;
const CRACKS = 13;
const SHARP = 3; // the pieces are drawn this much larger than the glass, so they stay sharp near the eye

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
/** Eases out a little past the end and back. */
const spring = (t: number) => 1 + 1.9 * (t - 1) ** 3 + 0.9 * (t - 1) ** 2;

/** Cuts a convex polygon: keeps the side where x * nx + y * ny >= d. */
const cut = (shape: P[], nx: number, ny: number, d: number) =>
  shape.flatMap((p, i): P[] => {
    const q = shape[(i + 1) % shape.length];
    const [a, b] = [p[0] * nx + p[1] * ny - d, q[0] * nx + q[1] * ny - d];
    const kept: P[] = a >= 0 ? [p] : [];
    if (a * b < 0) kept.push([mix(p[0], q[0], a / (a - b)), mix(p[1], q[1], a / (a - b))]);
    return kept;
  });

/** Where an element is without its own transform. */
function place(el: HTMLElement) {
  const { transform, transition } = el.style;
  el.style.transition = el.style.transform = "none";
  const r = el.getBoundingClientRect();
  Object.assign(el.style, { transform, transition });
  return r;
}

/** The glass as pieces, seen from its middle: cracks run out from `hit`, crossed by rings, cut off at the frame. */
function shatter(w: number, h: number, hit: P, rnd: (i: number) => number) {
  const rings = [0, 0.13, 0.34, 0.68, 3].map((r) => r * Math.max(w, h));
  const corner = (crack: number, ring: number): P => {
    const i = crack % CRACKS;
    const outer = ring === 4;
    const reach = rings[ring] * (outer ? 1 : 0.8 + rnd(i * 7 + ring) * 0.45);
    const angle = ((i + rnd(i + 3) * 0.62) * 2 * Math.PI) / CRACKS + (outer ? 0 : (rnd(i * 3 + ring) - 0.5) * 0.12);
    return [hit[0] + Math.cos(angle) * reach, hit[1] + Math.sin(angle) * reach];
  };
  const pieces: P[][] = [];
  for (let i = 0; i < CRACKS; i++)
    for (let r = 0; r < 4; r++) {
      let piece = [r ? corner(i, r) : hit, corner(i, r + 1), corner(i + 1, r + 1), ...(r ? [corner(i + 1, r)] : [])];
      for (const [nx, ny, d] of [[1, 0, -w / 2], [-1, 0, -w / 2], [0, 1, -h / 2], [0, -1, -h / 2]]) piece = cut(piece, nx, ny, d);
      if (piece.length > 2) pieces.push(piece);
    }
  return pieces;
}

/** `at` is where on the screen the glass was hit; from the keyboard there is no such point. */
export function breakGlass(button: HTMLElement, popup: HTMLElement, at: P | null) {
  const find = (part: string) => popup.querySelector<HTMLElement>(`[data-glass="${part}"]`)!;
  const [ground, scan, layer, words] = ["ground", "scan", "shards", "words"].map(find);
  const wall = button.closest<HTMLElement>(".wall")!;
  const glass = button.querySelector<HTMLElement>(".mat")!;
  const small = button.querySelector("img")!;
  const [W, H] = [innerWidth, innerHeight];

  // The frame hangs straight while it is empty, as it does under the pointer (globals.css).
  const measure = () => {
    const frame = place(button.querySelector<HTMLElement>(".frame")!);
    return { x: frame.x + frame.width / 2, y: frame.y + frame.height / 2, to: place(scan) };
  };
  let spot = measure();
  const [w, h] = [glass.offsetWidth, glass.offsetHeight];
  button.setAttribute("data-empty", "");
  // Shown until the large scan has loaded.
  scan.style.background = `url("${small.currentSrc}") 0 0 / 100% 100%`;

  const seed = Math.random() * 100; // no two breaks are the same
  const rnd = (i: number) => {
    const v = Math.sin((i + seed) * 127.1) * 43758.5453;
    return v - Math.floor(v);
  };
  const near = (v: number, size: number) => Math.min(0.36, Math.max(-0.36, v / size)) * size;
  const hit: P = at ? [near(at[0] - spot.x, w), near(at[1] - spot.y, h)] : [w * 0.12, -h * 0.1];

  const { to } = spot;
  const [cx, cy] = [to.x + to.width / 2, to.y + to.height / 2];
  const shards = shatter(w, h, hit, rnd).map((piece, id) => {
    const x = piece.reduce((sum, p) => sum + p[0], 0) / piece.length;
    const y = piece.reduce((sum, p) => sum + p[1], 0) / piece.length;
    const points = piece.map((p) => `${(p[0] - x) * SHARP},${(p[1] - y) * SHARP}`).join(" ");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "shard");
    // The dark line under the white edge shows the crack on white paper.
    svg.innerHTML = `<linearGradient id="shard-${id}" gradientTransform="rotate(${rnd(id + 9) * 90})"><stop stop-color="#fff" stop-opacity=".62"/><stop offset=".42" stop-color="#cfe0e6" stop-opacity=".13"/><stop offset=".6" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#a9c4cc" stop-opacity=".16"/></linearGradient><polygon points="${points}" fill="none" stroke="#10191d" stroke-width="6"/><polygon points="${points}" fill="url(#shard-${id})" stroke="#fff" stroke-opacity=".85" stroke-width="2.4"/>`;
    layer.append(svg);

    // It comes to rest between the scan and the edge of the screen, clear of the words below.
    const angle = Math.atan2(y - hit[1], x - hit[0]) + (rnd(id + 40) - 0.5) * 0.5;
    const [ux, uy] = [Math.cos(angle), Math.sin(angle)];
    const reach = (rw: number, rh: number) => Math.min(rw / Math.abs(ux || 1e-3), rh / Math.abs(uy || 1e-3));
    const inner = reach(to.width / 2 + 34, to.height / 2 + 26);
    const far = mix(inner, Math.max(inner + 30, reach(W / 2 - 10, H / 2 + 30)), rnd(id + 70));
    const rest: P = [cx + ux * far, cy + uy * far];
    if (rest[1] > to.bottom - 10 && Math.abs(rest[0] - cx) < 400) {
      if (W < 900) rest[1] = H + 90;
      else rest[0] = cx + (ux < 0 ? -1 : 1) * (410 + rnd(id + 5) * (W / 2 - 410));
    }
    return {
      svg,
      dark: svg.querySelector("polygon")!,
      id,
      x,
      y,
      rest,
      cracksAt: 0.004 + (Math.hypot(x - hit[0], y - hit[1]) / Math.max(w, h)) * 0.09,
      z: rnd(id + 90) * 260 - 60,
      turn: [440, 440, 260].map((most, axis) => (rnd(id + 11 + axis * 10) - 0.5) * most),
      size: (0.5 + rnd(id + 51) * 0.75) * Math.min(1, W / 1100),
    };
  });

  /** One moment of the film: 0 is the whole glass, 1 the open certificate. */
  const paint = (t: number, now: number) => {
    const { x, y, to } = spot;
    const come = spring(seg(t, 0.17, 0.72));
    const fly = 1 - (1 - seg(t, 0.17, 0.95)) ** 4;
    const float = seg(t, 0.85, 1);
    const kick = seg(t, 0, 0.2);
    ground.style.opacity = `${smooth(0.12, 0.4, t)}`;
    words.style.opacity = `${seg(t, 0.86, 1)}`;
    scan.style.transform =
      t === 1
        ? ""
        : `translate(${(x - to.x - to.width / 2) * (1 - come)}px, ${(y - to.y - to.height / 2) * (1 - come)}px) scale(${mix(small.offsetWidth / to.width, 1, come)}, ${mix(small.offsetHeight / to.height, 1, come)})`;
    wall.style.transform =
      t && kick < 1 ? `translate(${Math.sin(kick * 40) * 6 * (1 - kick)}px, ${Math.cos(kick * 33) * 4 * (1 - kick)}px)` : "";
    for (const s of shards) {
      const wave = now * 0.0005 + s.id;
      const [rx, ry, rz] = s.turn;
      s.svg.style.opacity = t > s.cracksAt ? "1" : "0";
      s.dark.style.opacity = `${1 - seg(t, 0.17, 0.3)}`;
      s.svg.style.transform =
        `translate3d(${mix(x + s.x, s.rest[0], fly) + Math.sin(wave) * 9 * float}px, ${mix(y + s.y, s.rest[1], fly) + Math.cos(wave * 1.3) * 9 * float}px, ${s.z * fly + Math.sin(Math.PI * fly) * 420}px)` +
        ` rotateX(${rx * fly + Math.sin(wave * 0.8) * 14 * float}deg) rotateY(${ry * fly + Math.cos(wave * 0.7) * 14 * float}deg) rotateZ(${rz * fly}deg)` +
        ` scale(${mix(1 / SHARP, s.size, Math.min(1, fly * 1.4))})`;
    }
  };

  let raf = 0;
  let t = 0;
  let before = 0;
  let mended: (() => void) | undefined;
  let back = false;
  const tick = (now: number) => {
    const ms = before && Math.min(now - before, 40);
    before = now;
    // Closed while it still opens: it hurries to the end first.
    t = back ? Math.max(0, t - ms / CLOSE) : Math.min(1, t + (ms / OPEN) * (mended ? 4 : 1));
    paint(back ? t ** 1.6 : t, now); // the way back sets off at once and lingers on the healing glass
    if (back && !t) return mended!();
    if (mended && t === 1) {
      back = true;
      spot = measure(); // the window may have changed
    }
    raf = requestAnimationFrame(tick);
  };
  paint(0, 0);
  raf = requestAnimationFrame(tick);

  return {
    /** Runs the film back and calls `done` when the glass is whole. */
    mend(done: () => void) {
      mended ??= done;
    },
    stop() {
      cancelAnimationFrame(raf);
      layer.replaceChildren();
      wall.style.transform = "";
      button.removeAttribute("data-empty");
    },
  };
}
