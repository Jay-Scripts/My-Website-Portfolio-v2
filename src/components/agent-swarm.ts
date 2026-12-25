import { addBends, bendTo, smooth } from "@/components/theme-wave";

// The Software Engineer badge lands (badge-rail.tsx): the page is whipped like a cloth, and on that wave the badge sends out
// a swarm of agents. Each checks one thing on the screen, ticks it off and reports back. Drawn on a canvas that is gone
// when they are home; the page under it still scrolls and clicks.

type P = [number, number];
const ALL_HOME = 5030; // the agents are out for 5 seconds
const END = 5700;
const NAMES = [
  "Ship", "Review", "Test", "Build", "Design", "Plan", "Debug", "API", "Schema", "Docs", "Auth", "Mobile",
  "Lint", "Deploy", "Frontend", "Backend", "Research", "Security", "Refactor", "Monitor", "Types", "Search",
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const mid = (r: DOMRect): P => [r.left + r.width / 2, r.top + r.height / 2];
/** Up from `a` to `b`, down again from `c` to `d`. */
const between = (a: number, b: number, c: number, d: number, v: number) => smooth(a, b, v) * (1 - smooth(c, d, v));

/** Draws the bend once. Call ahead of the landing, so its picture is loaded in time. */
export const prepareAgents = () =>
  // Lifts and drops the page along x; still at the top and bottom of the screen, so nothing from outside it shows.
  addBends({ "agent-bend": (x, y) => [0, Math.sin(x * Math.PI * 2.2) * Math.exp(-((x / 0.42) ** 2)) * Math.cos((y * Math.PI) / 2)] });

// Text is measured by its words, not by the column it stands in.
function boxOf(el: Element) {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect();
}

/** The point at `t` of the bowed path between two points. */
function fly(from: P, to: P, bow: number, t: number): P {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const lift = (Math.sin(Math.PI * t) * bow) / (Math.hypot(dx, dy) || 1);
  return [from[0] + dx * t + dy * lift, from[1] + dy * t - dx * lift];
}

/** `cards` are the earlier badges and `texts` what else there is to check; `onCheck` gets the index of a card as its agent arrives. */
export function sendAgents(home: Element, cards: Element[], texts: Element[], onCheck: (card: number) => void) {
  let card = home.getBoundingClientRect();
  const [x, y] = mid(card);
  const [W, H] = [innerWidth, innerHeight];
  const seen = ([px, py]: P) => px > 0 && px < W && py > 0 && py < H;
  // The reader has scrolled on.
  if (!card.width || !seen([x, y])) return;

  const canvas = document.createElement("canvas");
  const lens = document.createElement("div");
  // The lens is last, so it bends the agents along with the page.
  for (const layer of [canvas, lens]) {
    layer.ariaHidden = "true";
    layer.className = "theme-layer z-40 size-full";
  }
  document.body.append(canvas, lens);
  const dpr = Math.min(1.5, devicePixelRatio);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const g = canvas.getContext("2d")!;
  const css = getComputedStyle(document.documentElement);
  const [ink, signal, paper] = ["--foreground", "--signal", "--background"].map((name) => css.getPropertyValue(name));
  const { fontFamily } = getComputedStyle(document.body);
  const small = W < 640;
  const scrolled = scrollY;

  const targets = [
    ...cards.map((el, i) => ({ box: el.getBoundingClientRect(), badge: i })),
    ...texts.map((el) => ({ box: boxOf(el), badge: -1 })),
  ].filter(({ box }) => seen(mid(box)));
  const far = Math.max(1, ...targets.map(({ box }) => Math.hypot(mid(box)[0] - x, mid(box)[1] - y)));
  const team = targets
    .map((target) => ({ ...target, to: mid(target.box), away: Math.hypot(mid(target.box)[0] - x, mid(target.box)[1] - y) / far }))
    .sort((a, b) => a.away - b.away)
    .map((agent, i, { length }) => {
      const arrive = 600 + agent.away * 1600;
      const back = arrive + 1200 + rnd(0, 300);
      return {
        ...agent,
        name: NAMES[i % NAMES.length],
        bow: (i % 2 ? 1 : -1) * Math.min(230, agent.away * far * rnd(0.2, 0.42)),
        leave: 30 + (i / length) * 500,
        arrive,
        back,
        home: Math.min(ALL_HOME, back + 600 + agent.away * 1000),
        checked: false,
        crew: Array.from({ length: small ? 7 : 11 }, () => ({ late: rnd(20, 200), off: rnd(-55, 55), phase: rnd(0, 7), r: rnd(2, 4.5) })),
      };
    });

  const line = (points: P[]) => {
    g.beginPath();
    points.forEach(([px, py]) => g.lineTo(px, py));
    g.stroke();
  };
  /** Corners closing in on a box as `k` goes to 1, like the cursor's (cursor.tsx). */
  const corners = (r: DOMRect, k: number, alpha: number, arm: number) => {
    const m = arm * (0.45 + (1 - k) * 2.3);
    g.globalAlpha = alpha;
    g.strokeStyle = signal;
    g.lineWidth = arm / 5;
    g.lineCap = "butt";
    g.lineJoin = "miter";
    for (const [cx, cy, dx, dy] of [
      [r.left - m, r.top - m, arm, arm],
      [r.right + m, r.top - m, -arm, arm],
      [r.left - m, r.bottom + m, arm, -arm],
      [r.right + m, r.bottom + m, -arm, -arm],
    ])
      line([[cx + dx, cy], [cx, cy], [cx, cy + dy]]);
  };
  const tag = (text: string, cx: number, cy: number, size: number, ticked: boolean, alpha: number) => {
    g.globalAlpha = alpha;
    g.font = `600 ${size}px ${fontFamily}`;
    const w = g.measureText(text).width + size * (ticked ? 2.9 : 1.6);
    g.beginPath();
    g.roundRect(cx - w / 2, cy - size, w, size * 2, size);
    g.fillStyle = signal;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = g.fillStyle = paper;
    g.stroke();
    g.textBaseline = "middle";
    g.fillText(text, cx - w / 2 + size * 0.8, cy + 1);
    if (!ticked) return;
    const tx = cx + w / 2 - size * 1.65;
    g.lineWidth = size / 5;
    g.lineCap = g.lineJoin = "round";
    line([[tx, cy + 1], [tx + size * 0.3, cy + size * 0.36], [tx + size * 0.85, cy - size * 0.32]]);
  };

  // The badge is still flying its last pixels when they leave: it is measured again before the first is back, and once it hangs still.
  let back: P = [x, y];
  const again = [1700, ALL_HOME - 40];

  const draw = (ms: number) => {
    if (ms > again[0]) {
      again.shift();
      card = home.getBoundingClientRect();
      card.y += scrollY - scrolled;
      back = mid(card);
    }
    for (const a of team) {
      const at = (now: number, off = 0) =>
        now < a.back ? fly([x, y], a.to, a.bow + off, smooth(a.leave, a.arrive, now)) : fly(a.to, back, a.bow + off, smooth(a.back, a.home, now));
      const out = between(a.leave, a.leave + 110, a.home - 80, a.home, ms);
      if (ms > a.arrive && !a.checked) {
        a.checked = true;
        if (a.badge >= 0) onCheck(a.badge);
      }
      // The way it came, fading behind it.
      g.lineCap = "round";
      g.lineWidth = 2;
      g.strokeStyle = signal;
      for (let k = 0; k < 9; k++) {
        g.globalAlpha = out * 0.6 * (1 - k / 9);
        line([at(ms - k * 30), at(ms - (k + 1) * 30)]);
      }
      if (ms > a.arrive) corners(a.box, smooth(a.arrive, a.arrive + 160, ms), 1 - smooth(a.home - 100, a.home + 120, ms), a.badge < 0 ? 11 : 20);
      a.crew.forEach((c, k) => {
        const now = ms - c.late;
        // At work they circle what they check.
        const work = between(a.arrive, a.arrive + 110, a.back, a.back + 110, now);
        const [px, py] = at(now, c.off);
        g.globalAlpha = between(a.leave, a.leave + 90, a.home - 60, a.home, now);
        g.fillStyle = k % 3 ? ink : signal;
        g.beginPath();
        g.arc(px + Math.cos(c.phase + ms / 190) * (a.box.width / 2 + 18) * work, py + Math.sin(c.phase + ms / 190) * (a.box.height / 2 + 18) * work, c.r, 0, 7);
        g.fill();
      });
    }
    // Over every crew, and off what they check so it can still be read.
    for (const a of team) {
      const [px, py] = ms < a.back ? fly([x, y], a.to, a.bow, smooth(a.leave, a.arrive, ms)) : fly(a.to, back, a.bow, smooth(a.back, a.home, ms));
      const work = between(a.arrive - 60, a.arrive + 60, a.back, a.back + 160, ms);
      const out = between(a.leave, a.leave + 110, a.home - 80, a.home, ms);
      const size = a.badge < 0 ? 12 : 15;
      if (out) tag(a.name, mix(px, a.badge < 0 ? Math.min(W - 40, a.box.right) : px, work), mix(py, a.box.top - size - 4, work), size, ms > a.arrive + 200, out);
    }
    const done = between(ALL_HOME - 40, ALL_HOME + 130, END - 150, END, ms);
    if (done) {
      corners(card, smooth(ALL_HOME - 40, ALL_HOME + 130, ms), done, 26);
      tag("Shipped", back[0], card.top - 6, 19, true, done);
    }
  };

  const start = performance.now();
  const frame = () => {
    const ms = performance.now() - start;
    if (ms >= END) return [canvas, lens].forEach((layer) => layer.remove());
    const drift = scrolled - scrollY;
    canvas.style.translate = `0 ${drift}px`;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    draw(ms);
    // Out to the first badge with the agents, and back, softer, as they come home.
    const homeward = ms > 3300;
    const front = homeward ? x - far + (ms - 3300) * (far / 1600) : x - ms * 0.85;
    const push = homeward ? 22 * between(3300, 3600, 4700, ALL_HOME, ms) : 64 * between(0, 160, 1600, 2300, ms);
    bendTo("agent-bend", { x: front - 800, y: drift, width: 1600, height: H }, push);
    lens.style.backdropFilter = push > 0.3 && document.getElementById("agent-bend") ? "url(#agent-bend)" : "";
    requestAnimationFrame(frame);
  };
  frame();
}
