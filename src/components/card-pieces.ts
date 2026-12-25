// The Software Engineer badge comes apart for its agents (agent-swarm.ts): each one leaves with a piece of the card and
// brings it back, and light runs over the card when the last piece is in.

type P = [number, number];
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const layer = (className: string, parent: Element) => {
  const el = document.createElement("div");
  el.className = className;
  parent.append(el);
  return el;
};

/** `card` must be the last thing in what it hangs from. */
export function takeApart(card: HTMLElement, count: number) {
  const hang = card.parentElement!;
  const badge = card.closest<HTMLElement>("[data-badge]")!;
  const { zIndex } = badge.style;
  const [w, h] = [card.offsetWidth, card.offsetHeight];
  const arm = hang.offsetHeight - h / 2; // from the rail to the middle of the card
  const copy = card.cloneNode(true) as HTMLElement;
  copy.style.cssText = "position:absolute;inset:0;box-shadow:none";

  const slot = layer("visible absolute inset-0 rounded-[10px] bg-secondary inset-ring-2 inset-ring-primary", card);
  card.style.visibility = "hidden";
  badge.style.zIndex = "30"; // the pieces fly over the other badges

  // Rows of blocks with slanted cuts. A cut is where it starts and ends, as a share of the card.
  const cols = count < 9 ? 2 : 3;
  const rows = Math.ceil(count / cols);
  const cuts = (n: number) =>
    Array.from({ length: n + 1 }, (_, i) => [0, 1].map(() => (i + (i && i < n ? rnd(-0.2, 0.2) : 0)) / n));
  const across = cuts(rows);
  const pieces = across.slice(1).flatMap((_, row) => {
    const inRow = Math.min(cols, count - row * cols);
    const down = cuts(inRow);
    const corner = (r: number, x: number): P => [x * w, (across[r][0] + (across[r][1] - across[r][0]) * x) * h];
    return Array.from({ length: inRow }, (_, i) => {
      const shape = [corner(row, down[i][0]), corner(row, down[i + 1][0]), corner(row + 1, down[i + 1][1]), corner(row + 1, down[i][1])];
      const [x, y] = [0, 1].map((k) => shape.reduce((sum, p) => sum + p[k], 0) / 4);
      const el = copy.cloneNode(true) as HTMLElement;
      el.style.clipPath = `polygon(${shape.map((p) => `${p[0]}px ${p[1]}px`)})`;
      el.style.transformOrigin = `${x}px ${y}px`;
      slot.append(el);
      return { el, x: x - w / 2, y: y - h / 2, spin: rnd(-150, 150) };
    });
  });
  pieces.sort(() => Math.random() - 0.5);

  /** Pushes the hanging card, as hard as `deg`. */
  const nudge = (deg: number) =>
    hang.animate({ transform: ["none", `rotate(${-deg}deg)`, `rotate(${deg / 2}deg)`, "none"] }, { duration: 420, easing: "ease-out" });

  let missing = count;
  const restore = () => {
    slot.remove();
    card.style.visibility = "";
    badge.style.zIndex = zIndex;
  };
  return {
    /** Where each piece belongs, from the middle of the card. */
    places: pieces.map(({ x, y }): P => [x, y]),
    /** Half the height of a piece in flight. */
    half: (h / rows) * 0.33,
    /** Puts pieces at points on the screen, from the middle of the card. `loose` is 0 in the card and 1 in flight. */
    carry(moves: { piece: number; to: P; loose: number }[]) {
      // The card swings while they are out, and what is in it with it: that is taken off again.
      const { transform, rotate } = getComputedStyle(hang);
      const { a, b } = new DOMMatrix(transform);
      const angle = Math.atan2(b, a) + ((parseFloat(rotate) || 0) * Math.PI) / 180;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      for (const { piece, to, loose } of moves) {
        const { el, x, y, spin } = pieces[piece];
        const [dx, dy] = [to[0], to[1] + arm];
        const [px, py] = [dx * cos + dy * sin, dy * cos - dx * sin - arm];
        el.style.transform = `translate(${(px - x) * loose}px, ${(py - y) * loose}px) rotate(${spin * loose}deg) scale(${1 - 0.35 * loose})`;
        el.style.zIndex = loose ? "1" : "";
      }
    },
    /** The piece clicks in. */
    land(piece: number) {
      const { el } = pieces[piece];
      el.style.transform = el.style.zIndex = "";
      layer("absolute inset-0 bg-white opacity-0", el).animate({ opacity: [0.7, 0] }, 260);
      if (--missing) return nudge(0.8);
      restore();
      nudge(2);
      const shine = layer("absolute inset-0 overflow-hidden rounded-[10px]", card);
      layer("absolute -inset-y-1/4 left-0 w-2/5 bg-linear-to-r from-transparent via-white/60 to-transparent", shine).animate(
        { transform: ["translateX(-130%) skewX(-18deg)", "translateX(330%) skewX(-18deg)"] },
        { duration: 750, easing: "ease-in-out" }
      ).onfinish = () => shine.remove();
    },
    restore,
  };
}
