// Generic models of the fixed farm objects (farmhouse, mailbox, boats, boards…).
// They are plain everyday objects in the house style, never characters or
// copies of game art.
import type { Model } from "./models.ts";
import {
  awning,
  blob,
  box,
  cylinder,
  doorOn,
  edge,
  gableRoof,
  gableWalls,
  ground,
  hipRoof,
  line,
  onWall,
  P,
  poly,
  shade,
  shadow,
  smoke,
  sprite,
  tufts,
  windowOn,
} from "./kit.ts";
import { barrel, fruitCrate, goods, table } from "./props.ts";

type Part = [depth: number, svg: string];
const ordered = (parts: Part[]) =>
  parts
    .slice()
    .sort((a, b) => a[0] - b[0])
    .map((p) => p[1])
    .join("");

const f1 = (n: number) => n.toFixed(1);
const WOOD = "#c49a62";
const PLANK = "#e2c08a";
const WATER = "#8fcfe8";

/** A thin post from the ground to height h. */
const post = (x: number, y: number, h: number, color = WOOD, t = 0.1) => box(x - t / 2, y - t / 2, t, t, h, color);

/** A board facing the viewer's left (along x at y), with a little thickness. */
const board = (x0: number, x1: number, y: number, z0: number, z1: number, color: string) =>
  box(x0, y - 0.08, x1 - x0, 0.08, z1 - z0, color, z0);

/** Paper notes pinned on the front of a board. */
function notes(x0: number, x1: number, y: number, z0: number, z1: number, colors: string[]) {
  let s = "";
  const n = colors.length;
  const cw = (x1 - x0) / n;
  colors.forEach((c, i) => {
    const a = x0 + cw * i + cw * 0.15;
    const zz = i % 2 ? z0 + (z1 - z0) * 0.12 : z0 + (z1 - z0) * 0.3;
    s += onWall("L", y, a, a + cw * 0.7, zz, zz + (z1 - z0) * 0.55, c, edge(c), 0.8);
    const [px, py] = P(a + cw * 0.35, y, zz + (z1 - z0) * 0.5);
    s += `<circle cx="${px}" cy="${py}" r="1.3" fill="#d9534f"/>`;
  });
  return s;
}

/** A round wheel on a vehicle's left side. */
const wheel = (x: number, y: number, r = 6.5) => {
  const [cx, cy] = P(x, y, r / 32);
  return `<ellipse cx="${cx}" cy="${cy}" rx="${r * 0.8}" ry="${r}" fill="#4a4540" stroke="#2f2b28" stroke-width="1"/><ellipse cx="${cx}" cy="${cy}" rx="${r * 0.35}" ry="${r * 0.45}" fill="#c9c2b8"/>`;
};

/** A pole with a small pennant flag at the top. */
const flag = (x: number, y: number, h: number, color: string) => {
  const [bx, by] = P(x, y, 0);
  const [, ty] = P(x, y, h);
  return (
    `<line x1="${bx}" y1="${by}" x2="${bx}" y2="${ty}" stroke="#8a7a66" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M${bx} ${ty} l14 4 l-14 4 Z" fill="${color}" stroke="${edge(color)}" stroke-width="0.8"/>`
  );
};

/** A five-pointed star in screen space at (x, y). */
const star = (x: number, y: number, r: number, color = "#f6c945") => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${f1(x + Math.cos(a) * rr)},${f1(y + Math.sin(a) * rr)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${color}" stroke="${edge(color)}" stroke-width="0.9" stroke-linejoin="round"/>`;
};

/** A house body with a gable roof, a door and windows on the front. */
function cottage(
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  wall: string,
  roof: string,
  opts: { rise?: number; ridge?: "x" | "y"; chimney?: boolean; door?: number; windows?: number[] } = {},
) {
  const rise = opts.rise ?? 0.65;
  const ridge = opts.ridge ?? (w >= d ? "x" : "y");
  const X = x + w;
  const Y = y + d;
  let s = shadow(x, y, w, d) + gableWalls(x, y, w, d, h, rise, wall, ridge);
  s += doorOn("L", Y, x + w * (opts.door ?? 0.5), Math.min(0.7, h * 0.55));
  for (const t of opts.windows ?? [0.2, 0.8]) s += windowOn("L", Y, x + w * t, h * 0.4, 0.38, 0.36);
  s += windowOn("R", X, y + d * 0.5, h * 0.4, 0.38, 0.36);
  if (opts.chimney) s += box(x + w * 0.7, y + d * 0.2, 0.26, 0.26, h + rise + 0.3, "#c9735a");
  s += gableRoof(x, y, w, d, h, rise, roof, ridge);
  if (opts.chimney) s += smoke(x + w * 0.7 + 0.13, y + d * 0.2 + 0.13, h + rise + 0.5);
  return s;
}

/** Grass ground with a few tufts. */
const lawn = (w: number, d: number, color = "#cfe3a0") =>
  ground(0.05, 0.05, w - 0.1, d - 0.1, color) + tufts(0.15, 0.15, w - 0.3, d - 0.3, "#a9cf80", 3);

/** A flower box under a window (front wall). */
const flowerBox = (x0: number, x1: number, y: number, z: number) => {
  let s = box(x0, y, x1 - x0, 0.1, 0.1, "#9c6b43", z);
  const n = 4;
  for (let i = 0; i < n; i++) {
    const [px, py] = P(x0 + ((x1 - x0) * (i + 0.5)) / n, y + 0.05, z + 0.14);
    s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="2.3" fill="${i % 2 ? "#f29ac4" : "#ffd34a"}" stroke="#c46a8c" stroke-width="0.4"/>`;
  }
  return s;
};

// ---------------------------------------------------------------- buildings

function farmhouse(w: number, d: number): Model {
  const x = 0.3;
  const y = 0.25;
  const bw = w - 0.6;
  const bd = d - 0.85;
  const h = 1.45;
  let s = lawn(w, d);
  s += cottage(x, y, bw, bd, h, "#f4ead8", "#c9563f", { chimney: true, door: 0.5, windows: [0.18, 0.82] });
  // upper windows and flower boxes
  const Y = y + bd;
  s += windowOn("L", Y, x + bw * 0.3, h * 0.72, 0.34, 0.28) + windowOn("L", Y, x + bw * 0.7, h * 0.72, 0.34, 0.28);
  s += flowerBox(x + bw * 0.08, x + bw * 0.28, Y, h * 0.36) + flowerBox(x + bw * 0.72, x + bw * 0.92, Y, h * 0.36);
  // porch: a small roof on two posts in front of the door
  const px0 = x + bw * 0.34;
  const px1 = x + bw * 0.66;
  s += ground(px0, Y, px1 - px0, 0.4, PLANK, 0.06) + box(px0, Y, px1 - px0, 0.4, 0.06, PLANK);
  s += post(px0 + 0.05, Y + 0.35, 0.78) + post(px1 - 0.05, Y + 0.35, 0.78);
  s += awning("L", Y, px0 - 0.05, px1 + 0.05, 0.82, ["#c9563f", "#e8b8a0"], 0.42, 0.1);
  return { svg: s, h: h + 0.65 + 0.9 };
}

function helpersHouse(w: number, d: number): Model {
  let s = lawn(w, d, "#d4e6a6");
  // a path to the door
  s += ground(w * 0.36, d * 0.55, 0.7, d * 0.45 - 0.1, "#e6d6b0");
  s += cottage(1.0, 0.6, w * 0.55, d * 0.42, 1.5, "#f2e2c4", "#5f8fc4", { chimney: true, windows: [0.15, 0.35, 0.8] });
  s += cottage(w * 0.62, 0.9, w * 0.28, d * 0.34, 1.0, "#e9d6b4", "#5f8fc4", { windows: [0.75] });
  // garden: two vegetable beds, a bench and a tree-like bush
  const parts: Part[] = [];
  for (const bx of [0.7, 2.3]) {
    const by = d - 2.2;
    parts.push([
      bx + by,
      box(bx, by, 1.3, 0.8, 0.18, "#9c6b43") +
        ground(bx + 0.06, by + 0.06, 1.18, 0.68, "#8a5a32", 0.18) +
        [0.25, 0.65, 1.05]
          .map((t) =>
            sprite(bx + t, by + 0.4, 0.18, `<circle cx="0" cy="-3" r="4" fill="#7fc25c" stroke="#4f8a35"/>`, 1),
          )
          .join(""),
    ]);
  }
  parts.push([
    w - 2 + d - 1.6,
    box(w - 2.3, d - 1.6, 1.0, 0.3, 0.3, "#b07b47") + box(w - 2.3, d - 1.38, 1.0, 0.08, 0.6, "#b07b47"),
  ]);
  parts.push([w - 0.8 + 0.8, barrel(w - 0.8, 0.8, 1.1, "#a8763f", "#8fcfe8")]);
  s += ordered(parts);
  return { svg: s, h: 2.6 };
}

function neighborhoodHouse(w: number, d: number): Model {
  let s = lawn(w, d);
  s += cottage(0.35, 0.4, w - 0.85, d - 1.4, 1.35, "#efe0c8", "#7a6aa8", { ridge: "y", windows: [0.25, 0.75] });
  // the club flag and a bench in front
  s += flag(w - 0.35, 0.5, 2.6, "#7a6aa8");
  s += box(0.6, d - 0.7, 1.2, 0.26, 0.24, "#b07b47") + box(0.6, d - 0.52, 1.2, 0.08, 0.5, "#b07b47");
  s += sprite(w - 0.5, d - 0.5, 0, star(0, -14, 9, "#f6c945"), 1);
  s += line([w - 0.5, d - 0.5, 0], [w - 0.5, d - 0.5, 0.25], WOOD, 2);
  return { svg: s, h: 2.6 };
}

function trainStation(w: number, d: number): Model {
  let s = ground(0.05, 0.05, w - 0.1, d - 0.1, "#d8d2c4");
  // rails along y on the left side
  for (const rx of [0.25, 0.75]) s += line([rx, 0.1, 0.02], [rx, d - 0.1, 0.02], "#7a7064", 2);
  for (let k = 0; k < d * 3; k++) {
    const yy = 0.2 + k / 3;
    s += line([0.12, yy, 0.01], [0.88, yy, 0.01], "#9c6b43", 2.4);
  }
  // platform and building
  s += box(1.05, 0.2, w - 1.2, d - 0.4, 0.18, "#c8beb0");
  const x = 1.4;
  const y = 0.5;
  const bw = w - 1.75;
  const bd = d - 1.6;
  s += cottage(x, y, bw, bd, 1.0, "#e8c99a", "#3f7a5a", { ridge: "y", windows: [0.3] });
  // clock on the gable
  const [cx, cy] = P(x + bw * 0.5, y + bd, 1.32);
  s += `<circle cx="${cx}" cy="${cy}" r="6" fill="#ffffff" stroke="#3f7a5a" stroke-width="1.4"/><path d="M${cx} ${cy} v-4 M${cx} ${cy} h3" stroke="#333" stroke-width="1"/>`;
  // a bench and a lamp on the platform
  s += box(x + 0.1, d - 0.85, 0.7, 0.2, 0.36, "#b07b47", 0.18);
  s +=
    post(w - 0.35, d - 0.45, 1.1, "#4f5a5a") +
    sprite(w - 0.35, d - 0.45, 1.15, `<circle r="3.5" fill="#ffe9a0" stroke="#4f5a5a"/>`);
  return { svg: s, h: 2.0 };
}

function roadsideShop(w: number, d: number): Model {
  let s = lawn(w, d, "#e3dca2");
  const x = 0.3;
  const y = 0.25;
  const bw = w - 0.7;
  const bd = d - 0.9;
  const h = 1.0;
  s += shadow(x, y, bw, bd) + box(x, y, bw, bd, h, "#f0d7a8", 0, false);
  s += hipRoof(x, y, bw, bd, h, 0.4, "#5a9a5a");
  s += awning("L", y + bd, x + 0.1, x + bw - 0.1, h * 0.9, ["#e85a4f", "#ffffff"], 0.42, 0.25);
  // a counter with crates of produce in front
  s += table(x + 0.2, y + bd + 0.08, bw - 0.4, 0.3, ["egg", "wheat", "bread", "milk", "jam"], "#d9b07a");
  s += fruitCrate(x + bw + 0.05, d - 0.45, ["#e0483a", "#f39a2b", "#7fc25c"], 0.8);
  return { svg: s, h: 1.7 };
}

function mine(w: number, d: number): Model {
  let s = ground(0.05, 0.05, w - 0.1, d - 0.1, "#cfc6b2");
  // the rocky hill: stacked rounded rock lumps in screen space
  const [hx, hy] = P(w * 0.45, d * 0.35);
  const rock = (x: number, y: number, rx: number, ry: number, c: string) =>
    `<ellipse cx="${f1(hx + x)}" cy="${f1(hy + y)}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${edge(c)}" stroke-width="1.1"/>`;
  s +=
    rock(-38, -18, 34, 26, "#a79e90") +
    rock(30, -16, 36, 26, "#9a9184") +
    rock(-4, -40, 38, 30, "#b3aa9c") +
    rock(-10, -6, 40, 22, "#a79e90");
  // timber entrance with a dark tunnel
  const [ex, ey] = P(w * 0.45, d * 0.62);
  s +=
    `<path d="M${ex - 16} ${ey} V${ey - 26} Q${ex} ${ey - 36} ${ex + 16} ${ey - 26} V${ey} Z" fill="#3a3430"/>` +
    `<path d="M${ex - 18} ${ey} V${ey - 30} H${ex + 18} V${ey}" fill="none" stroke="#9c6b43" stroke-width="4" stroke-linejoin="round"/>`;
  // rails out of the tunnel and a mine cart with gems
  s += line([w * 0.38, d * 0.62, 0], [w * 0.38, d - 0.1, 0], "#7a7064", 1.6);
  s += line([w * 0.52, d * 0.62, 0], [w * 0.52, d - 0.1, 0], "#7a7064", 1.6);
  const cx0 = w * 0.33;
  const cy0 = d - 0.95;
  s += box(cx0, cy0, 0.62, 0.5, 0.36, "#8a8580", 0.1);
  s += wheel(cx0 + 0.12, cy0 + 0.5, 4) + wheel(cx0 + 0.5, cy0 + 0.5, 4);
  s += goods(cx0 + 0.31, cy0 + 0.25, 0.46, "gem", 0.5) + goods(cx0 + 0.18, cy0 + 0.3, 0.42, "ingot", 0.4);
  // a pickaxe leaning on a rock
  const [ax, ay] = P(w - 0.6, d - 0.6);
  s += `<path d="M${ax} ${ay} L${ax + 8} ${ay - 22}" stroke="#9c6b43" stroke-width="2.4" stroke-linecap="round"/><path d="M${ax - 2} ${ay - 18} Q${ax + 8} ${ay - 28} ${ax + 18} ${ay - 20}" fill="none" stroke="#8a8f96" stroke-width="3" stroke-linecap="round"/>`;
  return { svg: s, h: 2.6 };
}

// ---------------------------------------------------------------- vehicles and boats

function truck(w: number, d: number): Model {
  const x = 0.2;
  const y = w >= d ? d * 0.25 : 0.2;
  const L = w - 0.4;
  const D = Math.min(d - 0.5, 1.0);
  let s = blob(x + L / 2, y + D / 2, 40, 12);
  // cargo bed at the back, cab at the front (right)
  s += box(x, y, L * 0.58, D, 0.35, "#5f8fc4", 0.18);
  s += box(x + 0.04, y + 0.04, L * 0.58 - 0.08, D - 0.08, 0.2, "#4a76a8", 0.53, false);
  s += fruitCrate(x + 0.12, y + 0.18, ["#e0483a", "#f6d83a"], 0.55);
  s += box(x + L * 0.6, y, L * 0.4, D, 0.7, "#e05a4a", 0.18);
  s += onWall("L", y + D, x + L * 0.66, x + L * 0.94, 0.55, 0.8, "#bfe3f2", "#ffffff", 1.6);
  s += onWall("R", x + L, y + 0.1, y + D - 0.1, 0.55, 0.8, "#bfe3f2", "#ffffff", 1.6);
  s += wheel(x + L * 0.2, y + D) + wheel(x + L * 0.8, y + D);
  return { svg: lawn(w, d, "#d8d2c4") + s, h: 1.1 };
}

function fortuneTruck(w: number, d: number): Model {
  const x = 0.3;
  const y = 0.35;
  const L = w - 0.6;
  const D = d - 0.75;
  let s = lawn(w, d, "#d8d2c4") + blob(x + L / 2, y + D / 2, 110, 18);
  s += box(x, y, L * 0.78, D, 0.25, "#d9b07a", 0.18);
  s += box(x + L * 0.8, y, L * 0.2, D, 0.75, "#8a6ac4", 0.18);
  s += onWall("L", y + D, x + L * 0.84, x + L * 0.97, 0.6, 0.85, "#bfe3f2", "#ffffff", 1.6);
  for (const t of [0.12, 0.6, 0.9]) s += wheel(x + L * t, y + D);
  // a big striped prize wheel standing on the trailer
  const [cx, cy] = P(x + L * 0.38, y + D / 2, 1.25);
  const R = 30;
  const cols = ["#e85a4f", "#f6c945", "#5fa64e", "#5f8fc4", "#f29ac4", "#f39a2b"];
  s += line([x + L * 0.38, y + D / 2, 0.43], [x + L * 0.38, y + D / 2, 1.25], "#7a6a58", 3);
  for (let i = 0; i < 12; i++) {
    const a0 = (Math.PI * 2 * i) / 12;
    const a1 = (Math.PI * 2 * (i + 1)) / 12;
    s += `<path d="M${cx} ${cy} L${f1(cx + Math.cos(a0) * R)} ${f1(cy + Math.sin(a0) * R)} A${R} ${R} 0 0 1 ${f1(cx + Math.cos(a1) * R)} ${f1(cy + Math.sin(a1) * R)} Z" fill="${cols[i % 6]}" stroke="#ffffff" stroke-width="0.8"/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#c9a46a" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="4" fill="#fff4d6" stroke="#c9a46a"/>`;
  s += `<path d="M${cx - 4} ${cy - R - 6} h8 l-4 7 Z" fill="#e85a4f"/>`;
  // prize boxes on the trailer
  s +=
    box(x + L * 0.6, y + 0.15, 0.4, 0.4, 0.32, "#f29ac4", 0.43) +
    box(x + L * 0.66, y + 0.25, 0.08, 0.4, 0.33, "#ffffff", 0.43);
  return { svg: s, h: 2.6 };
}

/** A boat hull pointing along the long axis, on water. */
function hull(x: number, y: number, L: number, B: number, alongY: boolean, color: string, z = 0.05, hgt = 0.35) {
  // a box hull with a pointed bow (at the far end)
  const pts = alongY
    ? [
        [x, y + 0.3],
        [x + B / 2, y - 0.2],
        [x + B, y + 0.3],
        [x + B, y + L],
        [x, y + L],
      ]
    : [
        [x + L - 0.3, y],
        [x + L + 0.2, y + B / 2],
        [x + L - 0.3, y + B],
        [x, y + B],
        [x, y],
      ];
  const bottom = pts.map(([a, b]) => [a, b, z] as [number, number, number]);
  const top = pts.map(([a, b]) => [a, b, z + hgt] as [number, number, number]);
  let s = "";
  // the two visible sides: the near long side and the stern
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    s += poly([bottom[i], bottom[j], top[j], top[i]], shade(color, i % 2 ? -0.06 : -0.16));
  }
  s += poly(top, "#e9d2a6");
  return s;
}

function riverboat(w: number, d: number): Model {
  let s = ground(0.05, 0.05, w - 0.1, d - 0.1, WATER, 0, "#6fb3d0");
  const alongY = d >= w;
  const x = 0.45;
  const y = 0.6;
  const B = (alongY ? w : d) - 0.9;
  const L = (alongY ? d : w) - 1.0;
  s += hull(x, y, L, B, alongY, "#ffffff");
  // deck cabin with windows, a chimney and a paddle wheel at the stern
  const cx = alongY ? x + 0.25 : x + L * 0.3;
  const cy = alongY ? y + L * 0.3 : y + 0.25;
  const cw = alongY ? B - 0.5 : L * 0.45;
  const cd = alongY ? L * 0.45 : B - 0.5;
  s += box(cx, cy, cw, cd, 0.7, "#f4ead8", 0.4);
  for (const t of [0.2, 0.5, 0.8]) s += windowOn("R", cx + cw, cy + cd * t, 0.62, 0.3, 0.26);
  s += hipRoof(cx, cy, cw, cd, 1.1, 0.25, "#c9563f");
  s += cylinder(cx + cw / 2, cy + cd * 0.2, 0.16, 1.2, 0.8, "#3f3a36");
  s += smoke(cx + cw / 2, cy + cd * 0.2, 2.1);
  const [px, py] = P(alongY ? x + B / 2 : x - 0.1, alongY ? y + L + 0.1 : y + B / 2, 0.5);
  s += `<circle cx="${px}" cy="${py}" r="15" fill="#c9563f" stroke="#8e3a2a" stroke-width="1.4"/>`;
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * i) / 6;
    s += `<line x1="${f1(px - Math.cos(a) * 15)}" y1="${f1(py - Math.sin(a) * 15)}" x2="${f1(px + Math.cos(a) * 15)}" y2="${f1(py + Math.sin(a) * 15)}" stroke="#8e3a2a" stroke-width="1.2"/>`;
  }
  s += flag(alongY ? x + B / 2 : x + L, alongY ? y + 0.1 : y + B / 2, 2.0, "#5f8fc4");
  return { svg: s, h: 2.4 };
}

function fishingBoat(w: number, d: number): Model {
  let s = ground(0.05, 0.05, w - 0.1, d - 0.1, WATER, 0, "#6fb3d0");
  // a little jetty on the left and a rowboat
  s += box(0.1, 0.15, w * 0.35, d - 0.3, 0.12, PLANK);
  for (let k = 1; k < 5; k++)
    s += line([0.1 + (w * 0.35 * k) / 5, 0.15, 0.12], [0.1 + (w * 0.35 * k) / 5, d - 0.15, 0.12], "#c49a62", 1);
  const x = w * 0.42;
  const y = 0.4;
  const L = w * 0.5;
  const B = d - 0.85;
  s += hull(x, y, L, B, false, "#5f8fc4", 0.02, 0.28);
  s += box(x + L * 0.45, y + 0.05, 0.12, B - 0.1, 0.08, "#b07b47", 0.22);
  // a fishing rod with a line and a float
  const [rx, ry] = P(x + L * 0.25, y + B / 2, 0.35);
  s += `<path d="M${rx} ${ry} L${rx + 34} ${ry - 30}" stroke="#7a5a3a" stroke-width="1.6" stroke-linecap="round"/><path d="M${rx + 34} ${ry - 30} Q${rx + 44} ${ry - 8} ${rx + 42} ${ry + 14}" fill="none" stroke="#666" stroke-width="0.6"/><circle cx="${rx + 42}" cy="${ry + 15}" r="2.2" fill="#e85a4f" stroke="#fff" stroke-width="0.6"/>`;
  s += barrel(0.45, d / 2, 0.8, "#a8763f");
  return { svg: s, h: 1.3 };
}

// ---------------------------------------------------------------- small things

function mailbox(w: number, d: number): Model {
  const cx = w / 2;
  const cy = d / 2;
  let s = lawn(w, d) + blob(cx, cy, 14, 5);
  s += post(cx, cy, 0.75, "#9c6b43", 0.14);
  // the box: a block with a rounded top, and a raised red flag
  s += box(cx - 0.35, cy - 0.15, 0.7, 0.3, 0.3, "#5f8fc4", 0.75);
  const [tx, ty] = P(cx, cy + 0.15, 1.05);
  s += `<ellipse cx="${tx}" cy="${ty - 2}" rx="13" ry="5" fill="#6f9fd4" stroke="${edge("#5f8fc4")}"/>`;
  s += onWall("L", cy + 0.15, cx - 0.25, cx + 0.05, 0.82, 0.98, "#ffffff", "#c9c2b8", 0.8);
  s += line([cx + 0.37, cy, 0.85], [cx + 0.37, cy, 1.3], "#7a6a58", 1.4);
  s += onWall("R", cx + 0.37, cy - 0.02, cy + 0.2, 1.1, 1.3, "#e85a4f");
  return { svg: s, h: 1.5 };
}

function newspaperBox(w: number, d: number): Model {
  const cx = w / 2;
  const cy = d / 2;
  let s = lawn(w, d) + blob(cx, cy, 14, 5);
  s += post(cx, cy, 0.6, "#9c6b43", 0.14);
  // a red box on the post, a paper tube under it with a newspaper in it
  s += box(cx - 0.32, cy - 0.2, 0.64, 0.4, 0.42, "#e85a4f", 0.6);
  s += onWall("L", cy + 0.2, cx - 0.22, cx + 0.22, 0.68, 0.94, "#ffffff", "#c9c2b8", 0.8);
  s += line([cx - 0.16, cy + 0.2, 0.81], [cx + 0.16, cy + 0.2, 0.81], "#9aa3ad", 1);
  s += box(cx - 0.3, cy - 0.1, 0.6, 0.2, 0.14, "#5f8fc4", 0.42);
  const [nx, ny] = P(cx + 0.34, cy + 0.05, 0.49);
  s += `<rect x="${nx - 2}" y="${ny - 3}" width="10" height="6" rx="3" fill="#f4f0e6" stroke="#b5ada0"/>`;
  return { svg: s, h: 1.25 };
}

/** A notice board on two posts; `extra` draws things in front of it. */
function noticeBoard(w: number, d: number, color: string, paper: string[], top?: string, extra = ""): Model {
  const y = d * 0.45;
  const x0 = 0.25;
  const x1 = w - 0.25;
  let s = lawn(w, d) + shadow(x0, y - 0.1, x1 - x0, 0.2);
  s += post(x0 + 0.1, y, 1.3) + post(x1 - 0.1, y, 1.3);
  s += board(x0, x1, y, 0.45, 1.25, color);
  s += onWall("L", y, x0 + 0.08, x1 - 0.08, 0.52, 1.18, shade(color, 0.25), edge(color), 0.8);
  s += notes(x0 + 0.1, x1 - 0.1, y, 0.55, 1.15, paper);
  s += box(x0 - 0.05, y - 0.12, x1 - x0 + 0.1, 0.16, 0.08, shade(color, -0.1), 1.3);
  if (top) s += sprite((x0 + x1) / 2, y, 1.4, top, 1);
  return { svg: s + extra, h: 2.0 };
}

function leaderboard(w: number, d: number): Model {
  const y = d * 0.55;
  const x0 = 0.15;
  const x1 = w - 0.15;
  let s = lawn(w, d) + post(x0 + 0.1, y, 1.2) + post(x1 - 0.1, y, 1.2);
  s += board(x0, x1, y, 0.35, 1.2, "#4f6a8a");
  // three bars of different height with a star on the tallest
  const bars = [0.5, 0.75, 0.35];
  bars.forEach((hgt, i) => {
    const a = x0 + 0.2 + i * ((x1 - x0 - 0.4) / 3);
    s += onWall(
      "L",
      y,
      a + 0.05,
      a + (x1 - x0 - 0.4) / 3 - 0.05,
      0.45,
      0.45 + hgt,
      ["#c0c6cc", "#f6c945", "#d99a5a"][i],
    );
  });
  const [sx, sy] = P((x0 + x1) / 2, y, 1.45);
  s += star(sx, sy, 8);
  return { svg: s, h: 1.9 };
}

function derbyStand(w: number, d: number): Model {
  const cx = w / 2;
  const cy = d / 2;
  let s = lawn(w, d) + shadow(cx - 0.6, cy - 0.5, 1.2, 1.0);
  // a two-step podium with a trophy cup and ribbon pennants
  s += box(cx - 0.6, cy - 0.5, 1.2, 1.0, 0.3, "#e9e2d4") + box(cx - 0.35, cy - 0.3, 0.7, 0.6, 0.25, "#f4efe4", 0.3);
  const [tx, ty] = P(cx, cy, 0.55);
  s += `<g transform="translate(${tx},${ty})"><rect x="-5" y="-4" width="10" height="4" fill="#c9973a"/><path d="M-2 -4 V-9 H2 V-4 Z" fill="#e0b048"/><path d="M-9 -24 H9 Q9 -10 0 -9 Q-9 -10 -9 -24 Z" fill="#f6c945" stroke="#c9973a" stroke-width="1"/><path d="M-9 -21 Q-15 -20 -9 -14 M9 -21 Q15 -20 9 -14" fill="none" stroke="#c9973a" stroke-width="1.6"/></g>`;
  s += flag(cx - 0.75, cy + 0.6, 1.4, "#5f8fc4") + flag(cx + 0.75, cy - 0.6, 1.4, "#e85a4f");
  return { svg: s, h: 1.6 };
}

function workbench(w: number, d: number): Model {
  let s = lawn(w, d, "#e3dca2");
  const x = 0.4;
  const y = d * 0.35;
  const L = w - 0.9;
  // a sturdy bench with tools hanging on a back board
  s += post(x + 0.1, y - 0.25, 1.5) + post(x + L - 0.1, y - 0.25, 1.5);
  s += board(x, x + L, y - 0.2, 0.75, 1.45, "#b07b47");
  const [hx, hy] = P(x + L * 0.3, y - 0.2, 1.25);
  s += `<path d="M${hx} ${hy} v14 M${hx - 4} ${hy} h8" stroke="#6a6f76" stroke-width="2.2" stroke-linecap="round"/>`;
  const [sx, sy] = P(x + L * 0.65, y - 0.2, 1.3);
  s += `<path d="M${sx} ${sy} l14 6 v4 l-14 -6 Z" fill="#c0c6cc" stroke="#6a6f76" stroke-width="0.8"/>`;
  s += table(x, y, L, 0.55, ["ingot", "spool"], "#c49a62");
  // a sawhorse with a plank and a toolbox in front
  s += box(x + 0.2, d - 0.75, 0.9, 0.12, 0.42, "#d9b07a") + box(x + 0.25, d - 0.85, 0.08, 0.3, 0.38, "#9c6b43");
  s +=
    box(w - 1.1, d - 0.8, 0.5, 0.3, 0.25, "#e85a4f") +
    line([w - 0.95, d - 0.65, 0.3], [w - 0.75, d - 0.65, 0.3], "#6a6f76", 2);
  return { svg: s, h: 1.8 };
}

function passBooth(w: number, d: number): Model {
  let s = lawn(w, d);
  const x = 0.4;
  const y = 0.35;
  const bw = w - 1.0;
  const bd = d - 1.0;
  s += shadow(x, y, bw, bd) + box(x, y, bw, bd, 1.0, "#f6e7c8", 0, false);
  s += onWall("L", y + bd, x + 0.2, x + bw - 0.2, 0.5, 0.85, "#bfe3f2", "#ffffff", 1.6);
  s += box(x + 0.1, y + bd, bw - 0.2, 0.15, 0.06, "#d9b07a", 0.48);
  s += awning("L", y + bd, x, x + bw, 0.95, ["#5fa64e", "#ffffff"], 0.36, 0.2);
  s += hipRoof(x, y, bw, bd, 1.0, 0.45, "#5fa64e");
  const [sx, sy] = P(x + bw / 2, y + bd / 2, 1.55);
  s +=
    `<line x1="${sx}" y1="${sy + 10}" x2="${sx}" y2="${sy}" stroke="#a8875e" stroke-width="2.4"/>` +
    star(sx, sy - 10, 13);
  // ribbons on a post
  s += flag(w - 0.4, d - 0.4, 1.4, "#f29ac4");
  return { svg: s, h: 2.3 };
}

function decorationCollection(w: number, d: number): Model {
  let s = lawn(w, d, "#d4e6a6");
  // a low display platform with a few decorations on it
  s += shadow(0.3, 0.3, w - 0.6, d - 0.6) + box(0.3, 0.3, w - 0.6, d - 0.6, 0.15, "#e9e2d4");
  const parts: Part[] = [];
  // a little fountain
  const fx = w * 0.32;
  const fy = d * 0.4;
  parts.push([
    fx + fy,
    cylinder(fx, fy, 0.42, 0.15, 0.2, "#c8c2b6") +
      cylinder(fx, fy, 0.34, 0.35, 0.02, WATER, true) +
      cylinder(fx, fy, 0.07, 0.35, 0.4, "#c8c2b6") +
      sprite(
        fx,
        fy,
        0.8,
        `<path d="M0 0 Q-8 -8 -12 4 M0 0 Q8 -8 12 4" fill="none" stroke="#8fcfe8" stroke-width="2"/>`,
      ),
  ]);
  // a flower arch
  const ax = w * 0.7;
  const ay = d * 0.35;
  const [p0x, p0y] = P(ax - 0.4, ay, 0.15);
  const [p1x, p1y] = P(ax + 0.4, ay, 0.15);
  parts.push([
    ax + ay,
    `<path d="M${p0x} ${p0y} V${p0y - 34} Q${(p0x + p1x) / 2} ${p0y - 62} ${p1x} ${p1y - 34} V${p1y}" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>` +
      [0.1, 0.3, 0.5, 0.7, 0.9]
        .map(
          (t) =>
            `<circle cx="${f1(p0x + (p1x - p0x) * t)}" cy="${f1(p0y - 40 - Math.sin(Math.PI * t) * 14 + (p1y - p0y) * t)}" r="3" fill="${t === 0.5 ? "#ffd34a" : "#f29ac4"}"/>`,
        )
        .join(""),
  ]);
  // potted flowers and a lamp along the front
  for (const t of [0.25, 0.5, 0.75]) {
    const px = 0.3 + (w - 0.6) * t;
    const py = d - 0.6;
    parts.push([
      px + py,
      cylinder(px, py, 0.16, 0.15, 0.22, "#c9735a") +
        sprite(
          px,
          py,
          0.4,
          `<circle cx="-3" cy="-3" r="3.4" fill="#f29ac4"/><circle cx="3" cy="-4" r="3.4" fill="#ffd34a"/><circle cx="0" cy="-8" r="3.4" fill="#f29ac4"/>`,
        ),
    ]);
  }
  s += ordered(parts);
  return { svg: s, h: 2.0 };
}

function easelEvent(w: number, d: number): Model {
  let s = lawn(w, d);
  const cx = w / 2;
  const cy = d * 0.4;
  // a painter's easel with a canvas, and a paint palette on a stool
  const [bx, by] = P(cx, cy, 0);
  s += blob(cx, cy, 16, 5);
  s += `<path d="M${bx - 12} ${by} L${bx} ${by - 60} L${bx + 12} ${by} M${bx} ${by - 60} L${bx + 4} ${by + 2}" fill="none" stroke="#9c6b43" stroke-width="2.2" stroke-linecap="round"/>`;
  s += `<rect x="${bx - 16}" y="${by - 54}" width="32" height="26" fill="#ffffff" stroke="#c9c2b8" stroke-width="1"/>`;
  s += `<path d="M${bx - 14} ${by - 32} L${bx - 4} ${by - 44} L${bx + 3} ${by - 36} L${bx + 8} ${by - 40} L${bx + 14} ${by - 32} Z" fill="#7fc25c"/><circle cx="${bx + 8}" cy="${by - 48}" r="3.2" fill="#f6c945"/>`;
  s += `<line x1="${bx - 18}" y1="${by - 27}" x2="${bx + 18}" y2="${by - 27}" stroke="#9c6b43" stroke-width="2.4"/>`;
  const sx = cx;
  const sy = d - 0.8;
  s += cylinder(sx, sy, 0.22, 0, 0.35, "#b07b47");
  const [qx, qy] = P(sx, sy, 0.37);
  s += `<ellipse cx="${qx}" cy="${qy - 1}" rx="10" ry="5" fill="#e9d2a6" stroke="#b5965e"/>`;
  ["#e85a4f", "#5f8fc4", "#f6c945", "#5fa64e"].forEach(
    (c, i) => (s += `<circle cx="${qx - 6 + i * 4}" cy="${qy - 2 + (i % 2)}" r="1.6" fill="${c}"/>`),
  );
  return { svg: s, h: 2.2 };
}

function deliveryBox(w: number, d: number): Model {
  const cx = w / 2;
  const cy = d / 2;
  let s = lawn(w, d) + shadow(cx - 0.5, cy - 0.45, 1.0, 0.9);
  // a wooden chest with metal bands and a parcel tag
  s += box(cx - 0.5, cy - 0.45, 1.0, 0.9, 0.55, "#b07b47");
  s += box(cx - 0.52, cy - 0.47, 1.04, 0.94, 0.14, "#9c6b43", 0.55);
  for (const t of [0.2, 0.8]) {
    s += onWall("L", cy + 0.45, cx - 0.5 + t - 0.04, cx - 0.5 + t + 0.04, 0, 0.69, "#8a8f96");
    s += onWall("R", cx + 0.5, cy - 0.45 + t * 0.9 - 0.04, cy - 0.45 + t * 0.9 + 0.04, 0, 0.69, "#8a8f96");
  }
  const [lx, ly] = P(cx, cy + 0.45, 0.45);
  s += `<rect x="${lx - 3}" y="${ly - 3}" width="6" height="7" rx="1" fill="#f6c945" stroke="#c9973a"/>`;
  s += goods(cx + 0.75, cy + 0.55, 0, "bread", 0.45);
  return { svg: s, h: 1.1 };
}

function requestsBoard(w: number, d: number): Model {
  const extra =
    fruitCrate(w - 0.6, d - 0.45, ["#e0483a", "#f6d83a", "#7fc25c"], 0.7) + goods(0.5, d - 0.35, 0, "milk", 0.45);
  return noticeBoard(w, d, "#a8763f", ["#fff4d6", "#d6ecff", "#ffe0e8"], undefined, extra);
}

function valleyBoard(w: number, d: number): Model {
  // a board with a little mountain-and-sun picture
  const y = d * 0.45;
  const a = 0.45;
  const b1 = w - 0.45;
  const m = (a + b1) / 2;
  const [sx, sy] = P(b1 - 0.35, y, 1.02);
  const pic =
    poly(
      [
        [a, y, 0.58],
        [m - 0.45, y, 0.95],
        [m - 0.1, y, 0.8],
        [m + 0.3, y, 1.08],
        [b1, y, 0.62],
        [b1, y, 0.56],
        [a, y, 0.56],
      ],
      "#7fb07a",
      "#4f8a35",
      0.8,
    ) + `<circle cx="${sx}" cy="${sy}" r="3.6" fill="#f6c945"/>`;
  const b = noticeBoard(w, d, "#5f8f6a", [], undefined, "");
  return { svg: b.svg + pic, h: b.h };
}

// ---------------------------------------------------------------- registry

type Builder = (w: number, d: number) => Model;

export const FIXTURES: Record<string, Builder> = {
  farmhouse,
  mailbox,
  newspaper_mailbox: newspaperBox,
  roadside_shop: roadsideShop,
  truck,
  riverboat,
  wheel_of_fortune_truck: fortuneTruck,
  mine,
  maggies_workbench: workbench,
  helpers_house: helpersHouse,
  event_board: (w, d) => noticeBoard(w, d, "#b07b47", ["#fff4d6", "#ffe0e8"]),
  neighborhood_house: neighborhoodHouse,
  derby_stand: derbyStand,
  leaderboard,
  fishing_boat: fishingBoat,
  train_station: trainStation,
  valley_board: valleyBoard,
  neighborhood_requests: requestsBoard,
  farm_pass: passBooth,
  decoration_collection: decorationCollection,
  decorate_event: easelEvent,
  toms_box: deliveryBox,
};

export const FIXTURE_SIZE: Record<string, [number, number]> = {
  farmhouse: [4, 3],
  mailbox: [2, 2],
  newspaper_mailbox: [2, 2],
  roadside_shop: [5, 2],
  truck: [2, 2],
  riverboat: [3, 8],
  wheel_of_fortune_truck: [7, 2],
  mine: [4, 3],
  maggies_workbench: [3, 3],
  helpers_house: [10, 7],
  event_board: [2, 2],
  neighborhood_house: [3, 6],
  derby_stand: [2, 2],
  leaderboard: [2, 1],
  fishing_boat: [4, 2],
  train_station: [3, 4],
  valley_board: [3, 2],
  neighborhood_requests: [2, 2],
  farm_pass: [3, 3],
  decoration_collection: [4, 3],
  decorate_event: [2, 4],
  toms_box: [2, 2],
};
