// Workshop props: small objects that show what a production building makes (an oven, a
// cauldron, a press, a counter with goods). Each prop stands on a tile point (x, y) and is
// scaled by k (1 = the size used beside a 3x3 building).

import { EMBLEMS } from "./emblems.ts";
import { bee as F_BEE } from "./figures.ts";
import { P, S, blob, box, cylinder, dome, edge, ground, line, poly, shade, smoke, sprite } from "./kit.ts";

const r1 = (v: number) => Math.round(v * 10) / 10;

/** An emblem standing on a surface at height z. */
export const goods = (x: number, y: number, z: number, key: string, scale = 0.5) =>
  sprite(x, y, z, `<g transform="translate(0,-9)">${EMBLEMS[key] ?? ""}</g>`, scale);

/** A flat ellipse (a liquid surface or a lid) of radius r at height z. */
export function disc(cx: number, cy: number, r: number, z: number, fill: string, stroke = edge(fill)): string {
  const [x, y] = P(cx, cy, z);
  const rx = r1(r * S * Math.SQRT2);
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${r1(rx / 2)}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
}

/** The front half of a ring around a cylinder (a barrel hoop). */
export function band(cx: number, cy: number, r: number, z: number, color: string, w = 1.6): string {
  const [x, y] = P(cx, cy, z);
  const rx = r1(r * S * Math.SQRT2);
  return `<path d="M${x - rx} ${y} A${rx} ${r1(rx / 2)} 0 0 0 ${x + rx} ${y}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
}

/** Little flames under a pot. */
function flames(x: number, y: number, k: number): string {
  const [fx, fy] = P(x, y, 0.04);
  const s = k * 1.1;
  return (
    `<g transform="translate(${fx},${fy}) scale(${s})">` +
    `<path d="M-9 0 q2 -9 5 -12 q0 6 3 7 q1 -7 5 -10 q1 8 5 15 Z" fill="#f7a73b" stroke="#c4641e" stroke-width="0.9" stroke-linejoin="round"/>` +
    `<path d="M-4 0 q2 -5 4 -6 q1 4 4 6 Z" fill="#ffe08a"/></g>`
  );
}

/** A brick oven with a domed top, a glowing mouth and a chimney. */
export function brickOven(x: number, y: number, k = 1, wall = "#d58a6a", top = "#c9735a"): string {
  const r = 0.36 * k;
  const [mx, my] = P(x + r * 0.7, y + r * 0.7, 0);
  return (
    blob(x, y, 30 * k, 11 * k) +
    cylinder(x, y, r, 0, 0.35 * k, wall) +
    dome(x, y, r, 0.35 * k, top, 0.8) +
    `<path d="M${r1(mx - 6 * k)} ${r1(my - 2 * k)} q${r1(6 * k)} ${r1(-12 * k)} ${r1(12 * k)} 0 Z" fill="#f7a73b" stroke="#a24a2a" stroke-width="1"/>` +
    box(x - 0.08 * k, y - 0.2 * k, 0.18 * k, 0.18 * k, 0.8 * k, shade(top, -0.08), 0.4 * k) +
    smoke(x + 0.02 * k, y - 0.1 * k, 1.3 * k)
  );
}

/** A kiln: a squat grey dome with a fire door. */
export const kiln = (x: number, y: number, k = 1) => brickOven(x, y, k, "#bdb6ab", "#a39c90");

/** A pot on a stone ring over a fire, with a coloured content and steam. */
export function cauldron(x: number, y: number, k = 1, content = "#e8743b", pot = "#4f4a45", steam = true): string {
  const r = 0.3 * k;
  const z0 = 0.12 * k;
  const h = 0.32 * k;
  return (
    blob(x, y, 26 * k, 10 * k) +
    cylinder(x, y, r * 1.12, 0, z0, "#b9b4aa") +
    flames(x + r * 0.6, y + r * 0.6, k) +
    cylinder(x, y, r, z0, h, pot, false) +
    disc(x, y, r, z0 + h, shade(pot, -0.15)) +
    disc(x, y, r * 0.84, z0 + h, content) +
    (steam ? smoke(x - 0.04, y - 0.04, z0 + h + 0.1, "#ffffff") : "")
  );
}

/** A wooden barrel with two hoops; optionally open with a coloured content. */
export function barrel(x: number, y: number, k = 1, wood = "#c08a55", content?: string): string {
  const r = 0.2 * k;
  const h = 0.42 * k;
  let s = blob(x, y, 14 * k, 5 * k) + cylinder(x, y, r, 0, h, wood, !content);
  if (content) s += disc(x, y, r, h, shade(wood, 0.1)) + disc(x, y, r * 0.8, h, content);
  return s + band(x, y, r, h * 0.22, "#6e6a64") + band(x, y, r, h * 0.78, "#6e6a64");
}

/** A long wooden table along x with goods on top. */
export function table(x: number, y: number, len: number, dep: number, items: string[], color = "#d9b07a"): string {
  let s = box(x, y, len, dep, 0.32, color);
  items.forEach((key, i) => {
    s += goods(x + (len * (i + 0.5)) / items.length, y + dep / 2, 0.32, key, 0.5);
  });
  return s;
}

/** A small round table on one leg with one item. */
export function bistro(x: number, y: number, item: string, top = "#ffffff"): string {
  return (
    blob(x, y, 9, 3.5) +
    cylinder(x, y, 0.04, 0, 0.36, "#8a8a8a", false) +
    cylinder(x, y, 0.2, 0.36, 0.04, top) +
    goods(x, y, 0.4, item, 0.45)
  );
}

/** A jar sprite (screen space) with a coloured content. */
const jar = (fill: string) =>
  `<g><rect x="-3.4" y="-9" width="6.8" height="9" rx="2" fill="${fill}" stroke="${edge(fill)}" stroke-width="0.8"/>` +
  `<rect x="-3.8" y="-11" width="7.6" height="2.6" rx="0.8" fill="#e9e2d2" stroke="#a89f8c" stroke-width="0.7"/></g>`;

/** An open shelf along x with two rows of jars. */
export function jarShelf(x: number, y: number, len: number, colors: string[]): string {
  const dep = 0.2;
  const wood = "#c9a06a";
  let s = box(x, y, len, 0.05, 0.62, shade(wood, -0.1));
  s += box(x, y, len, dep, 0.04, wood, 0.02) + box(x, y, len, dep, 0.04, wood, 0.32);
  const n = Math.max(3, Math.round(len / 0.2));
  for (const z of [0.06, 0.36])
    for (let i = 0; i < n; i++)
      s += sprite(x + (len * (i + 0.5)) / n, y + dep * 0.6, z, jar(colors[(i + (z > 0.1 ? 1 : 0)) % colors.length]));
  return s;
}

/** A raised bed of flowers. */
export function flowerBed(x: number, y: number, w: number, d: number, colors: string[]): string {
  let s = box(x, y, w, d, 0.12, "#a8754e") + ground(x + 0.03, y + 0.03, w - 0.06, d - 0.06, "#6f9a3e", 0.12);
  let i = 0;
  for (let yy = y + 0.1; yy < y + d - 0.05; yy += 0.17)
    for (let xx = x + 0.1; xx < x + w - 0.05; xx += 0.17) {
      const [fx, fy] = P(xx, yy, 0.12);
      const c = colors[i++ % colors.length];
      s +=
        `<line x1="${fx}" y1="${fy}" x2="${fx}" y2="${fy - 4}" stroke="#4f7a2a" stroke-width="1"/>` +
        `<circle cx="${fx}" cy="${fy - 5}" r="2.6" fill="${c}" stroke="${edge(c)}" stroke-width="0.6"/>` +
        `<circle cx="${fx}" cy="${fy - 5}" r="0.9" fill="#ffe08a"/>`;
    }
  return s;
}

/** A crate full of round fruit or vegetables. */
export function fruitCrate(x: number, y: number, colors: string[], k = 1): string {
  const w = 0.42 * k;
  let s = box(x, y, w, w * 0.8, 0.2 * k, "#d9b07a");
  for (let i = 0; i < 5; i++) {
    const [fx, fy] = P(x + w * (0.2 + 0.15 * i), y + w * 0.4, 0.2 * k);
    const c = colors[i % colors.length];
    s += `<circle cx="${fx}" cy="${r1(fy - 2 - (i % 2) * 2)}" r="${r1(3.4 * k)}" fill="${c}" stroke="${edge(c)}" stroke-width="0.7"/>`;
  }
  return s + line([x + 0.02, y + w * 0.8, 0.1 * k], [x + w - 0.02, y + w * 0.8, 0.1 * k], "#b98b55", 1);
}

/** A weaving frame facing the viewer (along x) with a striped cloth. */
export function loomFrame(x: number, y: number, k = 1): string {
  const w = 0.6 * k;
  const wood = "#a8754e";
  let s = blob(x + w / 2, y, 22 * k, 6 * k);
  s += line([x, y, 0], [x, y, 0.75 * k], wood, 3) + line([x + w, y, 0], [x + w, y, 0.75 * k], wood, 3);
  const cols = ["#e86a5a", "#f2c94c", "#5aa0d8", "#f2c94c"];
  for (let i = 0; i < 4; i++) {
    const z0 = 0.2 * k + i * 0.11 * k;
    s += poly(
      [
        [x + 0.04, y, z0],
        [x + w - 0.04, y, z0],
        [x + w - 0.04, y, z0 + 0.11 * k],
        [x + 0.04, y, z0 + 0.11 * k],
      ],
      cols[i],
      edge(cols[i]),
      0.6,
    );
  }
  s += line([x - 0.04, y, 0.66 * k], [x + w + 0.04, y, 0.66 * k], shade(wood, -0.1), 3);
  s += line([x - 0.04, y, 0.18 * k], [x + w + 0.04, y, 0.18 * k], shade(wood, -0.1), 3);
  return s;
}

/** Bolts of cloth standing on end. */
export function clothRolls(x: number, y: number, k = 1): string {
  return (
    cylinder(x, y, 0.1 * k, 0, 0.5 * k, "#8fc6e8") +
    cylinder(x + 0.24 * k, y + 0.06 * k, 0.1 * k, 0, 0.42 * k, "#f4a6c0") +
    cylinder(x + 0.08 * k, y + 0.26 * k, 0.1 * k, 0, 0.36 * k, "#f2c94c")
  );
}

/** A dress form (tailor's dummy). */
export function dressForm(x: number, y: number, k = 1): string {
  const fig =
    `<line x1="0" y1="0" x2="0" y2="-12" stroke="#7a5a3a" stroke-width="2"/>` +
    `<path d="M-6 0 h12" stroke="#7a5a3a" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M-6 -12 Q-8 -20 -5 -26 Q-6 -31 0 -32 Q6 -31 5 -26 Q8 -20 6 -12 Z" fill="#c995d8" stroke="#8d5fa0" stroke-width="1"/>` +
    `<path d="M-5 -24 Q0 -21 5 -24" fill="none" stroke="#fff" stroke-width="1"/>` +
    `<circle cx="0" cy="-34" r="2" fill="#7a5a3a"/>`;
  return blob(x, y, 8 * k, 3 * k) + sprite(x, y, 0, fig, k);
}

/** A screw press: an open barrel with a frame and a turning bar on top. */
export function press(x: number, y: number, k = 1, juice = "#f2a03b"): string {
  const r = 0.22 * k;
  const h = 0.36 * k;
  const [tx, ty] = P(x, y, h + 0.42 * k);
  return (
    barrel(x, y, k * 1.1, "#c08a55", juice) +
    line([x - r, y, h], [x - r, y, h + 0.4 * k], "#7a5a3a", 2.6) +
    line([x + r, y, h], [x + r, y, h + 0.4 * k], "#7a5a3a", 2.6) +
    line([x - r - 0.04, y, h + 0.4 * k], [x + r + 0.04, y, h + 0.4 * k], "#7a5a3a", 3) +
    line([x, y, h + 0.4 * k], [x, y, h + 0.08 * k], "#8c877d", 2) +
    `<path d="M${tx - 10 * k} ${ty + 6 * k} L${tx + 10 * k} ${ty - 2 * k}" stroke="#a8754e" stroke-width="2.2" stroke-linecap="round"/>`
  );
}

/** A glass display case on a wooden base, with goods inside. */
export function glassCase(x: number, y: number, len: number, dep: number, items: string[]): string {
  const z = 0.26;
  const g = 0.3;
  let s = box(x, y, len, dep, z, "#a8754e");
  items.forEach((key, i) => {
    s += goods(x + (len * (i + 0.5)) / items.length, y + dep / 2, z, key, 0.42);
  });
  const glass = (pts: [number, number, number][]) =>
    `<polygon points="${pts.map((p) => P(...p).join(",")).join(" ")}" fill="#cfeaf6" fill-opacity="0.35" stroke="#8fb8cc" stroke-width="1"/>`;
  s += glass([
    [x, y + dep, z],
    [x + len, y + dep, z],
    [x + len, y + dep, z + g],
    [x, y + dep, z + g],
  ]);
  s += glass([
    [x + len, y, z],
    [x + len, y + dep, z],
    [x + len, y + dep, z + g],
    [x + len, y, z + g],
  ]);
  s += glass([
    [x, y, z + g],
    [x + len, y, z + g],
    [x + len, y + dep, z + g],
    [x, y + dep, z + g],
  ]);
  return s;
}

/** A hive box with a little roof and bees around. */
export function hiveBox(x: number, y: number, k = 1): string {
  const w = 0.32 * k;
  return (
    blob(x + w / 2, y + w / 2, 12 * k, 4 * k) +
    box(x, y, w, w, 0.18 * k, "#f2c94c") +
    box(x, y, w, w, 0.16 * k, "#e8b93a", 0.18 * k) +
    box(x - 0.03, y - 0.03, w + 0.06, w + 0.06, 0.05 * k, "#c9a06a", 0.34 * k) +
    sprite(x + w * 1.1, y + w * 0.3, 0.55 * k, F_BEE, 0.55 * k) +
    sprite(x - w * 0.1, y + w * 0.9, 0.62 * k, F_BEE, 0.5 * k, true)
  );
}

/** A steel drum with a crank (honey extractor). */
export function extractor(x: number, y: number, k = 1): string {
  const r = 0.22 * k;
  const h = 0.48 * k;
  const [cx, cy] = P(x, y, h + 0.04 * k);
  return (
    blob(x, y, 16 * k, 6 * k) +
    cylinder(x, y, r, 0, h, "#c9ccd0") +
    band(x, y, r, h * 0.5, "#9aa0a6") +
    `<path d="M${cx} ${cy} v-8 h8" fill="none" stroke="#6e6a64" stroke-width="2" stroke-linecap="round"/>` +
    `<circle cx="${cx + 8}" cy="${cy - 8}" r="2.2" fill="#a8754e"/>` +
    `<path d="M${r1(cx - 10 * k)} ${r1(cy + 14 * k)} q-4 4 -2 9" fill="none" stroke="#f2b33b" stroke-width="2.6" stroke-linecap="round"/>`
  );
}

/** A copper still: a round pot, a dome and a pipe running to a small flask. */
export function still(x: number, y: number, k = 1): string {
  const r = 0.22 * k;
  const [ax, ay] = P(x, y, 0.62 * k);
  const [fx, fy] = P(x + 0.42 * k, y + 0.1 * k, 0);
  return (
    blob(x + 0.15, y, 22 * k, 7 * k) +
    cylinder(x, y, r, 0, 0.3 * k, "#d08a4e") +
    dome(x, y, r, 0.3 * k, "#e09a5e", 0.75) +
    `<path d="M${ax} ${ay} Q${ax + 14 * k} ${ay - 6 * k} ${fx} ${fy - 14 * k}" fill="none" stroke="#b8743e" stroke-width="2.2" stroke-linecap="round"/>` +
    `<path d="M${fx - 4 * k} ${fy - 12 * k} h${8 * k} l${3 * k} ${11 * k} q0 ${2 * k} ${-2 * k} ${2 * k} h${-10 * k} q${-2 * k} 0 ${-2 * k} ${-2 * k} Z" fill="#c9e7f2" stroke="#7fa9bd" stroke-width="0.9"/>` +
    `<path d="M${fx - 5 * k} ${fy - 3 * k} h${10 * k}" stroke="#b77bd8" stroke-width="${2.6 * k}"/>`
  );
}

/** Glass flasks on a little tray. */
export function flasks(x: number, y: number, colors: string[], k = 1): string {
  let s = box(x, y, 0.5 * k, 0.24 * k, 0.06 * k, "#c9a06a");
  colors.forEach((c, i) => {
    const [fx, fy] = P(x + (0.5 * k * (i + 0.5)) / colors.length, y + 0.12 * k, 0.06 * k);
    s +=
      `<path d="M${fx - 1.4} ${fy - 13} v4 l-4 7 q-1 2 1 2 h8.8 q2 0 1 -2 l-4 -7 v-4 Z" fill="#e8f4fb" stroke="#7fa9bd" stroke-width="0.8"/>` +
      `<path d="M${fx - 4.6} ${fy - 3} l1.4 -3 h6.4 l1.4 3 q0.6 1 -0.4 1 h-8.4 q-1 0 -0.4 -1 Z" fill="${c}"/>`;
  });
  return s;
}

/** A steel fryer with hot oil and a basket handle. */
export function fryer(x: number, y: number, k = 1): string {
  const w = 0.5 * k;
  const d = 0.36 * k;
  const h = 0.36 * k;
  let s = box(x, y, w, d, h, "#c9ccd0") + ground(x + 0.04, y + 0.04, w - 0.08, d - 0.08, "#f2c14b", h);
  for (const [i, j] of [
    [0.3, 0.4],
    [0.6, 0.6],
    [0.45, 0.3],
  ]) {
    const [bx, by] = P(x + w * i, y + d * j, h);
    s += `<circle cx="${bx}" cy="${by}" r="1.6" fill="#fff3c4"/>`;
  }
  s += line([x + w * 0.7, y + d * 0.5, h + 0.04], [x + w + 0.1, y + d * 0.5, h + 0.3 * k], "#4f4a45", 2.2);
  return s;
}

/** A hot plate with fried eggs. */
export function griddle(x: number, y: number, w: number, d: number): string {
  let s = box(x, y, w, d, 0.34, "#c9ccd0") + ground(x + 0.03, y + 0.03, w - 0.06, d - 0.06, "#4f4a45", 0.34);
  for (let i = 0; i < 3; i++) {
    const [ex, ey] = P(x + w * (0.22 + 0.28 * i), y + d * (i % 2 ? 0.35 : 0.62), 0.34);
    s += `<ellipse cx="${ex}" cy="${ey}" rx="5" ry="2.6" fill="#ffffff" stroke="#ddd" stroke-width="0.6"/><circle cx="${ex + 0.6}" cy="${ey - 0.6}" r="1.7" fill="#f7b733"/>`;
  }
  return s;
}

/** A wok on a small brick stove with fire. */
export function wokStove(x: number, y: number, k = 1): string {
  const w = 0.5 * k;
  const h = 0.36 * k;
  const [cx, cy] = P(x + w / 2, y + w / 2, h);
  const rx = 13 * k;
  return (
    box(x, y, w, w, h, "#c9735a") +
    `<path d="M${cx - rx} ${cy - 3 * k} Q${cx} ${cy + 10 * k} ${cx + rx} ${cy - 3 * k} Z" fill="#3e3a36" stroke="#2a2724" stroke-width="1"/>` +
    `<ellipse cx="${cx}" cy="${cy - 3 * k}" rx="${rx - 1}" ry="${4 * k}" fill="#f2d16b" stroke="#2a2724" stroke-width="0.8"/>` +
    `<path d="M${cx - 6 * k} ${cy - 4 * k} q3 -2 6 0 q3 2 6 0" fill="none" stroke="#e0a23b" stroke-width="1.4"/>` +
    `<path d="M${cx + rx} ${cy - 3 * k} l${9 * k} ${-4 * k}" stroke="#7a5a3a" stroke-width="2.4" stroke-linecap="round"/>` +
    smoke(x + w / 2, y + w / 2, h + 0.2)
  );
}

/** A meat spit on a cart counter: a turning cone of meat on a rod. */
export function spit(x: number, y: number, z: number, k = 1): string {
  const [bx, by] = P(x, y, z);
  const hh = 26 * k;
  return (
    `<line x1="${bx}" y1="${by}" x2="${bx}" y2="${by - hh - 6}" stroke="#8c877d" stroke-width="1.6"/>` +
    `<path d="M${bx - 6 * k} ${by - 3} Q${bx - 9 * k} ${by - hh * 0.6} ${bx - 7 * k} ${by - hh} H${bx + 7 * k} Q${bx + 9 * k} ${by - hh * 0.6} ${bx + 6 * k} ${by - 3} Z" fill="#b8743e" stroke="#7f4a24" stroke-width="1"/>` +
    `<path d="M${bx - 7 * k} ${by - hh * 0.35} h${14 * k} M${bx - 8 * k} ${by - hh * 0.7} h${16 * k}" stroke="#d99a5e" stroke-width="1.2"/>`
  );
}

/** A bath tub with water, bubbles and a rubber duck. */
export function bathTub(x: number, y: number, k = 1): string {
  const w = 0.62 * k;
  const d = 0.34 * k;
  const h = 0.28 * k;
  let s = blob(x + w / 2, y + d / 2, 22 * k, 7 * k) + box(x, y, w, d, h, "#ffffff");
  s += ground(x + 0.04, y + 0.04, w - 0.08, d - 0.08, "#9fd6ef", h);
  for (const [i, j, r] of [
    [0.2, 0.3, 3],
    [0.35, 0.6, 3.6],
    [0.8, 0.4, 3],
  ]) {
    const [bx, by] = P(x + w * i, y + d * j, h);
    s += `<circle cx="${bx}" cy="${by - 2}" r="${r * k}" fill="#ffffff" stroke="#cde3ee" stroke-width="0.7"/>`;
  }
  return s + goods(x + w * 0.6, y + d * 0.5, h, "duck", 0.42 * k);
}

/** Round hat boxes stacked, with a hat on top. */
export function hatBoxes(x: number, y: number, k = 1): string {
  return (
    blob(x, y, 14 * k, 5 * k) +
    cylinder(x, y, 0.2 * k, 0, 0.2 * k, "#f4a6c0") +
    band(x, y, 0.2 * k, 0.1 * k, "#ffffff", 2) +
    cylinder(x, y, 0.15 * k, 0.2 * k, 0.16 * k, "#8fc6e8") +
    goods(x, y, 0.36 * k, "hat", 0.48 * k)
  );
}

/** A potter's wheel with a vase on it. */
export function potteryWheel(x: number, y: number, k = 1): string {
  return (
    blob(x, y, 14 * k, 5 * k) +
    cylinder(x, y, 0.18 * k, 0, 0.24 * k, "#8c877d") +
    cylinder(x, y, 0.15 * k, 0.24 * k, 0.04 * k, "#a8754e") +
    goods(x, y, 0.28 * k, "vase", 0.45 * k)
  );
}

/** A gumball machine: a glass globe of sweets on a red stand. */
export function gumball(x: number, y: number, k = 1): string {
  let dots = "";
  const cols = ["#e05a4a", "#f2c94c", "#5aa0d8", "#7cc46a", "#f49ac1"];
  for (let i = 0; i < 12; i++) {
    const a = i * 2.1;
    const rr = 3 + (i % 3) * 2.5;
    dots += `<circle cx="${r1(Math.cos(a) * rr)}" cy="${r1(-28 + Math.sin(a) * rr)}" r="2.2" fill="${cols[i % 5]}"/>`;
  }
  const fig =
    `<path d="M-6 0 L-4 -14 H4 L6 0 Z" fill="#e05a4a" stroke="#a8392e" stroke-width="1"/>` +
    `<rect x="-2" y="-9" width="4" height="3" fill="#c9ccd0"/>` +
    `<circle cx="0" cy="-27" r="11" fill="#e8f4fb" stroke="#8fb8cc" stroke-width="1"/>` +
    dots +
    `<path d="M-6 -32 a7 7 0 0 1 5 -4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>` +
    `<rect x="-3" y="-40" width="6" height="3" rx="1" fill="#e05a4a"/>`;
  return blob(x, y, 9 * k, 3.5 * k) + sprite(x, y, 0, fig, k);
}

/** A big blender jug with a coloured drink. */
export function blender(x: number, y: number, k = 1, drink = "#f49ac1"): string {
  const fig =
    `<rect x="-8" y="-8" width="16" height="8" rx="2" fill="#5aa0d8" stroke="#3d78a8" stroke-width="1"/>` +
    `<path d="M-6 -8 L-7 -30 H7 L6 -8 Z" fill="#e8f4fb" fill-opacity="0.8" stroke="#8fb8cc" stroke-width="1"/>` +
    `<path d="M-6.2 -10 L-6.8 -24 H6.8 L6.2 -10 Z" fill="${drink}"/>` +
    `<rect x="-8" y="-33" width="16" height="3.5" rx="1" fill="#3d78a8"/>` +
    `<path d="M7 -26 h4 v12 h-4" fill="none" stroke="#8fb8cc" stroke-width="1.6"/>`;
  return blob(x, y, 10 * k, 4 * k) + sprite(x, y, 0, fig, k);
}

/** A milk churn. */
export function churn(x: number, y: number, k = 1): string {
  return (
    blob(x, y, 9 * k, 3.5 * k) +
    cylinder(x, y, 0.13 * k, 0, 0.28 * k, "#c9ccd0") +
    cylinder(x, y, 0.08 * k, 0.28 * k, 0.1 * k, "#b8bcc1") +
    cylinder(x, y, 0.1 * k, 0.38 * k, 0.04 * k, "#9aa0a6")
  );
}

/** A drying rack with pasta strands hanging from it. */
export function dryingRack(x: number, y: number, k = 1): string {
  const w = 0.6 * k;
  const z = 0.62 * k;
  let s = blob(x + w / 2, y, 20 * k, 5 * k);
  s += line([x, y, 0], [x, y, z], "#a8754e", 2.6) + line([x + w, y, 0], [x + w, y, z], "#a8754e", 2.6);
  for (let i = 1; i < 9; i++) {
    const xx = x + (w * i) / 9;
    s += line([xx, y, z - 0.03], [xx, y, z - 0.3 * k - (i % 3) * 0.04 * k], "#f2d16b", 1.6);
  }
  return s + line([x - 0.04, y, z], [x + w + 0.04, y, z], "#8a6a4a", 2.6);
}

/** Candles of different heights on a tray, with flames. */
export function candles(x: number, y: number, k = 1): string {
  let s = box(x, y, 0.5 * k, 0.24 * k, 0.06 * k, "#c9a06a");
  [0.3, 0.46, 0.22, 0.38].forEach((hh, i) => {
    const [cx, cy] = P(x + 0.5 * k * (0.15 + 0.23 * i), y + 0.12 * k, 0.06 * k);
    const ht = hh * S;
    const c = ["#fff3e0", "#f4a6c0", "#fff3e0", "#f2d16b"][i];
    s +=
      `<rect x="${cx - 2.6}" y="${r1(cy - ht)}" width="5.2" height="${r1(ht)}" rx="1.2" fill="${c}" stroke="${edge(c)}" stroke-width="0.7"/>` +
      `<path d="M${cx} ${r1(cy - ht - 1)} q-2.4 -3 0 -6 q2.4 3 0 6 Z" fill="#f7a73b"/>`;
  });
  return s;
}

/** A tripod over an open fire with a hanging pot. */
export function campPot(x: number, y: number, k = 1, content = "#b8743e"): string {
  const [tx, ty] = P(x, y, 0.95 * k);
  const legs = [
    [x - 0.34 * k, y],
    [x + 0.3 * k, y - 0.14 * k],
    [x + 0.06 * k, y + 0.36 * k],
  ];
  let s = blob(x, y, 28 * k, 10 * k);
  for (const [lx, ly] of legs.slice(0, 2)) s += line([lx, ly, 0], [x, y, 0.95 * k], "#7a5a3a", 2.8);
  // logs and fire under the pot
  s += line([x - 0.2 * k, y + 0.1 * k, 0.04], [x + 0.2 * k, y - 0.06 * k, 0.04], "#8a5a3a", 4.5);
  s += line([x - 0.12 * k, y - 0.14 * k, 0.04], [x + 0.1 * k, y + 0.18 * k, 0.04], "#9c6b43", 4.5);
  s += flames(x + 0.05 * k, y + 0.05 * k, k * 1.1);
  const r = 0.26 * k;
  s +=
    `<line x1="${tx}" y1="${ty}" x2="${tx}" y2="${P(x, y, 0.62 * k)[1]}" stroke="#4f4a45" stroke-width="1.2"/>` +
    cylinder(x, y, r, 0.24 * k, 0.36 * k, "#4f4a45", false) +
    disc(x, y, r, 0.6 * k, "#3a3632") +
    disc(x, y, r * 0.84, 0.6 * k, content) +
    smoke(x - 0.04, y - 0.04, 0.72 * k, "#ffffff");
  const [lx, ly] = legs[2];
  return s + line([lx, ly, 0], [x, y, 0.95 * k], "#7a5a3a", 2.8);
}

/** A waffle iron on its stand. */
export function waffleIron(x: number, y: number, k = 1): string {
  const w = 0.42 * k;
  return (
    box(x, y, w, w * 0.8, 0.3 * k, "#c9ccd0") +
    box(x + 0.04, y + 0.03, w - 0.08, w * 0.8 - 0.06, 0.06 * k, "#4f4a45", 0.3 * k) +
    goods(x + w / 2, y + w * 0.4, 0.36 * k, "waffle", 0.42 * k) +
    line([x + w, y + w * 0.4, 0.33 * k], [x + w + 0.16 * k, y + w * 0.4, 0.33 * k], "#3e3a36", 2.4)
  );
}

/** A garden bed with rows of leafy greens. */
export function vegBed(x: number, y: number, w: number, d: number): string {
  let s = box(x, y, w, d, 0.1, "#a8754e") + ground(x + 0.03, y + 0.03, w - 0.06, d - 0.06, "#8a6a4a", 0.1);
  for (let yy = y + 0.12; yy < y + d - 0.05; yy += 0.18)
    for (let xx = x + 0.1; xx < x + w - 0.05; xx += 0.16) {
      const [fx, fy] = P(xx, yy, 0.1);
      s += `<path d="M${fx - 4} ${fy} q0 -6 4 -6 q4 0 4 6 Z" fill="#7cc46a" stroke="#4f8a3a" stroke-width="0.7"/>`;
    }
  return s;
}

/** A fondue pot on a small stand with a flame. */
export function fondueSet(x: number, y: number, k = 1): string {
  return (
    blob(x, y, 12 * k, 4 * k) +
    line([x - 0.1 * k, y, 0], [x - 0.1 * k, y, 0.18 * k], "#4f4a45", 1.6) +
    line([x + 0.1 * k, y, 0], [x + 0.1 * k, y, 0.18 * k], "#4f4a45", 1.6) +
    flames(x, y + 0.04, k * 0.6) +
    cylinder(x, y, 0.16 * k, 0.18 * k, 0.16 * k, "#d9473a", false) +
    disc(x, y, 0.16 * k, 0.34 * k, "#b8392e") +
    disc(x, y, 0.13 * k, 0.34 * k, "#f7d46b")
  );
}
