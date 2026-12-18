// The farm models: one soft isometric drawing per map item, in the frame of kit.ts. A model
// fills its footprint (w x d tiles, from (0, 0)); everything is drawn back to front, so a
// shelter stands inside its pen, between the back and the front fence.

import { EMBLEMS } from "./emblems.ts";
import * as F from "./figures.ts";
import {
  barrel,
  bathTub,
  bistro,
  blender,
  brickOven,
  campPot,
  candles,
  cauldron,
  churn,
  clothRolls,
  dressForm,
  dryingRack,
  extractor,
  flasks,
  flowerBed,
  fondueSet,
  fruitCrate,
  fryer,
  glassCase,
  goods,
  griddle,
  gumball,
  hatBoxes,
  hiveBox,
  jarShelf,
  kiln,
  loomFrame,
  potteryWheel,
  press,
  spit,
  still,
  table,
  vegBed,
  waffleIron,
  wokStove,
} from "./props.ts";
import {
  P,
  S,
  awning,
  blob,
  box,
  cone,
  cylinder,
  doorOn,
  dome,
  edge,
  fenceBack,
  fenceFront,
  gableRoof,
  gableWalls,
  ground,
  hangingSign,
  hipRoof,
  line,
  onWall,
  poly,
  shade,
  shadow,
  smoke,
  sprite,
  tufts,
  windowOn,
} from "./kit.ts";
import { FIXTURE_SIZE, FIXTURES } from "./fixtures.ts";
import { crown, ORCHARD, ORCHARD_SIZE, trunk } from "./orchard.ts";

export interface Model {
  svg: string;
  /** The highest point above the ground, in tiles (for the name tag). */
  h: number;
}

type Part = [depth: number, svg: string];

/** Joins parts in depth order (larger x + y is nearer to the viewer). */
const ordered = (parts: Part[]) =>
  parts
    .slice()
    .sort((a, b) => a[0] - b[0])
    .map((p) => p[1])
    .join("");

const em = (key: string) => EMBLEMS[key] ?? "";

/** A figure standing on a tile point with a contact shadow. */
const animal = (x: number, y: number, fig: string, scale = 1, flip = false, shadowW = 14): Part => [
  x + y,
  blob(x, y, shadowW * scale, shadowW * scale * 0.38) + sprite(x, y, 0, fig, scale, flip),
];

// ---------------------------------------------------------------- shared buildings parts

interface Body {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
}

/** A small house body with a gable roof; returns walls and roof (no details). */
function house(b: Body, wall: string, roof: string, rise = 0.55, ridge: "x" | "y" = "x"): string {
  return gableWalls(b.x, b.y, b.w, b.d, b.h, rise, wall, ridge) + gableRoof(b.x, b.y, b.w, b.d, b.h, rise, roof, ridge);
}

/** A brick chimney rising from z0 (draw it before the roof, so the roof hides its foot). */
const chimney = (x: number, y: number, z0: number, h: number, color = "#c9735a") =>
  box(x, y, 0.24, 0.24, h, color, z0) + box(x - 0.03, y - 0.03, 0.3, 0.3, 0.08, shade(color, -0.1), z0 + h);

/** A sign hanging from a bracket on the right corner of a body. */
function cornerSign(b: Body, emblem: string, rim = "#c9a46a"): string {
  const X = b.x + b.w;
  const yy = b.y + b.d - 0.12;
  const z = b.h * 0.92;
  const [ax, ay] = P(X, yy, z);
  const [bx, by] = P(X + 0.42, yy, z);
  return (
    `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#8a6a4a" stroke-width="1.8" stroke-linecap="round"/>` +
    hangingSign(bx, by + 14, emblem, rim)
  );
}

/** A big emblem standing on a roof or a counter (screen point), on a short post. */
function topper(x: number, y: number, z: number, emblem: string, scale = 1.5): string {
  const [sx, sy] = P(x, y, z);
  return (
    `<line x1="${sx}" y1="${sy}" x2="${sx}" y2="${sy - 6}" stroke="#a8875e" stroke-width="2.8" stroke-linecap="round"/>` +
    `<g transform="translate(${sx},${sy - 6 - 10 * scale}) scale(${scale})">${emblem}</g>`
  );
}

/** A screen-space prop (emblem) standing on the ground. */
const prop = (x: number, y: number, emblem: string, scale = 0.75): Part => [
  x + y,
  blob(x, y, 9 * scale, 3.5 * scale) +
    sprite(x, y, 0, `<g transform="translate(0,${-9 * scale})">${emblem}</g>`, scale),
];

/** A wooden crate with goods on top. */
function crate(x: number, y: number, goods: string): Part {
  return [
    x + y + 0.5,
    box(x, y, 0.42, 0.42, 0.26, "#d9b07a") +
      line([x + 0.03, y + 0.42, 0.13], [x + 0.39, y + 0.42, 0.13], "#b98b55", 1) +
      sprite(x + 0.21, y + 0.21, 0.26, `<g transform="translate(0,-5) scale(0.5)">${goods}</g>`),
  ];
}

/** A burlap sack. */
const sack = (x: number, y: number, color = "#e8d3a8"): Part => [
  x + y,
  blob(x, y, 8, 3) +
    sprite(
      x,
      y,
      0,
      `<path d="M-7 0 Q-9 -10 -4 -14 L-5 -17 Q0 -15 5 -17 L4 -14 Q9 -10 7 0 Z" fill="${color}" stroke="${edge(color)}" stroke-width="1" stroke-linejoin="round"/>` +
        `<path d="M-4 -14 Q0 -12 4 -14" fill="none" stroke="#a98a5a" stroke-width="1.2"/>`,
    ),
];

/** A cart: a box on two wheels with an optional striped umbrella. */
function cart(x: number, y: number, w: number, d: number, color: string, umbrella?: [string, string]): string {
  const h = 0.5;
  let s = box(x, y, w, d, h, color, 0.18);
  for (const [wx, wy] of [
    [x + 0.18, y + d],
    [x + w - 0.18, y + d],
  ]) {
    const [cx, cy] = P(wx, wy, 0.17);
    s += `<circle cx="${cx}" cy="${cy}" r="6" fill="#8a6a4a" stroke="#5e4630" stroke-width="1.1"/><circle cx="${cx}" cy="${cy}" r="1.8" fill="#d9b07a"/>`;
  }
  if (umbrella) {
    const [px, py] = P(x + w / 2, y + d / 2, 0.68);
    const [, ty] = P(x + w / 2, y + d / 2, 1.75);
    s += `<line x1="${px}" y1="${py}" x2="${px}" y2="${ty}" stroke="#9c8a74" stroke-width="1.6"/>`;
    s += `<g transform="translate(${px},${ty})">`;
    const R = 26;
    for (let i = 0; i < 6; i++) {
      const a0 = Math.PI + (Math.PI * i) / 6;
      const a1 = Math.PI + (Math.PI * (i + 1)) / 6;
      const p0 = [Math.cos(a0) * R, Math.sin(a0) * R * 0.32 + 9];
      const p1 = [Math.cos(a1) * R, Math.sin(a1) * R * 0.32 + 9];
      const c = umbrella[i % 2];
      s += `<path d="M0 -6 L${p0[0].toFixed(1)} ${p0[1].toFixed(1)} Q${((p0[0] + p1[0]) / 2).toFixed(1)} ${(Math.max(p0[1], p1[1]) + 5).toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} Z" fill="${c}" stroke="${edge(umbrella[0])}" stroke-width="0.9" stroke-linejoin="round"/>`;
    }
    s += `<circle cx="0" cy="-7" r="2" fill="${umbrella[0]}"/></g>`;
  }
  return s;
}

// ---------------------------------------------------------------- the generic shop

interface ShopSpec {
  wall: string;
  roof: string;
  sign: string;
  h?: number;
  rise?: number;
  roofKind?: "gable" | "hip";
  ridge?: "x" | "y";
  awning?: [string, string];
  topper?: string;
  topperScale?: number;
  chimney?: boolean;
  /** Window on the right wall (off when a machine part hangs there). */
  sideWindow?: boolean;
  /** Body inset from the back and the front edges (tiles). */
  back?: number;
  front?: number;
  behind?: (b: Body) => string;
  extra?: (b: Body) => Part[];
}

function shop(w: number, d: number, sp: ShopSpec): Model {
  const back = sp.back ?? 0.2;
  const front = sp.front ?? 0.5;
  const b: Body = { x: back, y: back, w: w - back - front, d: d - back - front, h: sp.h ?? 0.95 };
  const rise = sp.rise ?? 0.6;
  const ridge = sp.ridge ?? (b.w >= b.d ? "x" : "y");
  let s = shadow(b.x, b.y, b.w, b.d);
  if (sp.behind) s += sp.behind(b);
  if (sp.roofKind === "hip") {
    s += box(b.x, b.y, b.w, b.d, b.h, sp.wall, 0, false);
  } else {
    s += gableWalls(b.x, b.y, b.w, b.d, b.h, rise, sp.wall, ridge);
  }
  const Y = b.y + b.d;
  const X = b.x + b.w;
  // door and windows: the door faces the left front, a window on each side
  s += doorOn("L", Y, b.x + b.w * 0.62, Math.min(0.62, b.h * 0.66));
  if (b.w > 1.1) s += windowOn("L", Y, b.x + b.w * 0.24, b.h * 0.38, 0.36, 0.34);
  if (sp.sideWindow !== false) s += windowOn("R", X, b.y + b.d * 0.42, b.h * 0.38, 0.38, 0.34);
  if (sp.awning) s += awning("L", Y, b.x + b.w * 0.08, b.x + b.w * 0.92, b.h * 0.86, sp.awning, 0.34, 0.22);
  if (sp.chimney) s += chimney(b.x + b.w * 0.25, b.y + 0.18, b.h, rise + 0.45);
  s +=
    sp.roofKind === "hip"
      ? hipRoof(b.x, b.y, b.w, b.d, b.h, rise, sp.roof)
      : gableRoof(b.x, b.y, b.w, b.d, b.h, rise, sp.roof, ridge);
  if (sp.chimney) s += smoke(b.x + b.w * 0.25 + 0.12, b.y + 0.3, b.h + rise + 0.6);
  if (sp.topper) s += topper(b.x + b.w / 2, b.y + b.d / 2, b.h + rise * 0.9, em(sp.topper), sp.topperScale ?? 1.4);
  // the sign is the nearest thing at the front corner: it goes after the props behind it
  const parts: Part[] = [[b.x + b.w + b.y + b.d + 0.3, cornerSign(b, em(sp.sign))], ...(sp.extra ? sp.extra(b) : [])];
  return { svg: s + ordered(parts), h: b.h + rise + (sp.topper ? 1.1 : 0.2) };
}

// ---------------------------------------------------------------- animals

/** A pen: grass, the back fence, a shelter in the back corner, animals, the front fence. */
function pen(w: number, d: number, grass: string, shelter: string, parts: Part[], extraGround = ""): Model {
  return {
    svg:
      ground(0.04, 0.04, w - 0.08, d - 0.08, grass) +
      extraGround +
      tufts(0.3, 0.3, w - 0.6, d - 0.6, shade(grass, -0.12), 7) +
      fenceBack(0, 0, w, d) +
      shelter +
      ordered(parts) +
      fenceFront(0, 0, w, d),
    h: 1.6,
  };
}

/** A small barn-red shelter house standing on the ground in the back corner. */
function shelterHouse(b: Body, wall: string, roof: string, doorColor = "#7a4b32", rise = 0.5): string {
  return (
    shadow(b.x, b.y, b.w, b.d) +
    house(b, wall, roof, rise, "x") +
    onWall("L", b.y + b.d, b.x + b.w * 0.45, b.x + b.w * 0.8, 0, b.h * 0.72, doorColor)
  );
}

function chickenCoop(w: number, d: number): Model {
  const b: Body = { x: 0.3, y: 0.3, w: Math.min(1.5, w - 1.1), d: Math.min(1.1, d - 1.5), h: 0.72 };
  const X = b.x + b.w;
  const coop =
    shadow(b.x, b.y, b.w, b.d) +
    // the coop stands on the ground on a stone footing
    box(b.x - 0.04, b.y - 0.04, b.w + 0.08, b.d + 0.08, 0.1, "#c7bfae") +
    gableWalls(b.x, b.y, b.w, b.d, b.h, 0.45, "#e3735e", "x") +
    onWall("R", X, b.y + b.d * 0.35, b.y + b.d * 0.7, 0.1, 0.5, "#6e3b2c") +
    windowOn("L", b.y + b.d, b.x + b.w * 0.32, 0.32, 0.3, 0.26) +
    gableRoof(b.x, b.y, b.w, b.d, b.h, 0.45, "#f2c46d", "x") +
    // ramp from the hatch down to the ground
    poly(
      [
        [X, b.y + b.d * 0.38, 0.1],
        [X, b.y + b.d * 0.68, 0.1],
        [X + 0.55, b.y + b.d * 0.68, 0],
        [X + 0.55, b.y + b.d * 0.38, 0],
      ],
      "#d9b07a",
    ) +
    line([X + 0.18, b.y + b.d * 0.38, 0.07], [X + 0.18, b.y + b.d * 0.68, 0.07], "#b98b55", 1) +
    line([X + 0.36, b.y + b.d * 0.38, 0.04], [X + 0.36, b.y + b.d * 0.68, 0.04], "#b98b55", 1);
  const feeder: Part = [
    3.2,
    box(1.0, 2.1, 0.5, 0.22, 0.12, "#a8c6d9") +
      sprite(
        1.25,
        2.2,
        0.12,
        `<g fill="#f2c94c"><circle cx="-4" cy="-1" r="1.2"/><circle cx="0" cy="-1.5" r="1.2"/><circle cx="4" cy="-1" r="1.2"/></g>`,
      ),
  ];
  return pen(w, d, "#cfe3a0", coop, [
    feeder,
    animal(w - 0.75, 1.15, F.hen, 1, false, 8),
    animal(0.75, d - 0.55, F.hen, 1, true, 8),
    animal(w - 0.9, d - 0.7, F.hen, 1, true, 8),
    animal(1.75, 1.95, F.hen, 1, false, 8),
  ]);
}

/** An open shed: four posts and a roof, with hay inside. */
function openShed(b: Body, roof: string, inside = ""): string {
  const posts = (xs: number[][]) =>
    xs
      .map(([x, y]) => line([x, y, 0], [x, y, b.h], "#8a6a4a", 4) + line([x, y, 0], [x, y, b.h], "#b98b55", 2.4))
      .join("");
  const X = b.x + b.w;
  const Y = b.y + b.d;
  return (
    shadow(b.x, b.y, b.w, b.d) +
    ground(b.x, b.y, b.w, b.d, "#e9d9a8") +
    // back wall boards
    poly(
      [
        [b.x, b.y, 0],
        [X, b.y, 0],
        [X, b.y, b.h],
        [b.x, b.y, b.h],
      ],
      "#c99a66",
    ) +
    poly(
      [
        [b.x, b.y, 0],
        [b.x, Y, 0],
        [b.x, Y, b.h],
        [b.x, b.y, b.h],
      ],
      "#b88a58",
    ) +
    inside +
    posts([
      [X, b.y],
      [b.x, Y],
      [X, Y],
    ]) +
    gableRoof(b.x, b.y, b.w, b.d, b.h, 0.4, roof, "x", 0.12)
  );
}

const hayBale = (x: number, y: number) =>
  box(x, y, 0.55, 0.35, 0.3, "#f2cf6b") +
  line([x + 0.18, y + 0.35, 0], [x + 0.18, y + 0.35, 0.3], "#c9a43a", 1.1) +
  line([x + 0.38, y + 0.35, 0], [x + 0.38, y + 0.35, 0.3], "#c9a43a", 1.1);

const trough = (x: number, y: number, w: number, d: number, fill: string) =>
  box(x, y, w, d, 0.2, "#b98b55") + ground(x + 0.05, y + 0.05, w - 0.1, d - 0.1, fill, 0.17);

function cowPasture(w: number, d: number): Model {
  const shed = openShed({ x: 0.3, y: 0.3, w: 1.7, d: 1.1, h: 0.9 }, "#d9705a", hayBale(0.55, 0.5));
  return pen(w, d, "#bfe08e", shed, [
    [w - 0.6 + 1.4, trough(w - 1.35, 0.45, 0.9, 0.35, "#9cc8ec")],
    animal(w - 1.25, 1.75, F.cow, 1.05, false),
    animal(1.4, d - 1.0, F.cow, 1.05, true),
  ]);
}

function pigPen(w: number, d: number): Model {
  const b: Body = { x: 0.3, y: 0.3, w: 1.4, d: 1.0, h: 0.6 };
  const hut = shelterHouse(b, "#e6c08f", "#a5795a", "#7a4b32", 0.45);
  const mud = `<ellipse cx="${P(2.6, 2.4)[0]}" cy="${P(2.6, 2.4)[1]}" rx="34" ry="13" fill="#a77b56" stroke="#86603f" stroke-width="1.1"/>`;
  return pen(
    w,
    d,
    "#cfe0a0",
    hut,
    [
      [2.3, trough(w - 1.3, 0.5, 0.8, 0.32, "#e8b66a")],
      animal(w - 1.2, 1.6, F.pig, 1.1, false),
      animal(2.6, 2.45, F.pig, 1.1, true),
      animal(1.0, d - 0.9, F.pig, 1.0, false),
    ],
    mud,
  );
}

function sheepPasture(w: number, d: number, young = false): Model {
  const shed = openShed({ x: 0.3, y: 0.3, w: 1.6, d: 1.0, h: 0.85 }, young ? "#e89ab0" : "#7aa6d6", hayBale(0.5, 0.45));
  const fig = young ? F.lamb : F.sheep;
  const sc = young ? 1.05 : 1.15;
  const parts: Part[] = [
    animal(w - 1.2, 1.6, fig, sc, false),
    animal(1.3, d - 0.9, fig, sc, true),
    animal(w - 0.9, d - 0.9, fig, sc, false),
  ];
  if (young)
    for (const [fx, fy] of [
      [2.2, 1.4],
      [0.8, 2.2],
      [2.9, 3.1],
    ])
      parts.push(prop(fx, fy, em("flower"), 0.4));
  return pen(w, d, young ? "#d3eaa4" : "#c4e294", shed, parts);
}

function goatYard(w: number, d: number): Model {
  const b: Body = { x: 0.25, y: 0.25, w: 1.1, d: 0.8, h: 0.6 };
  const hut = shelterHouse(b, "#d9c3a0", "#8fa86a", "#6e553a", 0.4);
  const rocks: Part = [
    3.0,
    box(1.65, 1.35, 0.85, 0.65, 0.24, "#b9b4aa") + box(1.8, 1.48, 0.52, 0.4, 0.2, "#cdc8be", 0.24),
  ];
  return pen(w, d, "#d4e3a2", hut, [
    rocks,
    // one goat stands on the rocks, one on the ground
    [3.4, sprite(2.06, 1.68, 0.44, F.goat, 0.82)],
    animal(1.1, d - 0.7, F.goat, 0.85, true),
  ]);
}

function beehiveTree(w: number, d: number): Model {
  const cx = w / 2;
  const cy = d / 2;
  const hive =
    `<g transform="translate(14,-34)"><line x1="0" y1="-10" x2="0" y2="-6" stroke="#7a5a3a" stroke-width="1.4"/>` +
    `<path d="M-8 2 Q-9 -6 0 -7 Q9 -6 8 2 Q8 9 0 9 Q-8 9 -8 2 Z" fill="#f7c948" stroke="#c48f1d" stroke-width="1.1"/>` +
    `<path d="M-8 -1 H8 M-8 4 H8" stroke="#e0a92a" stroke-width="1.2"/><ellipse cx="0" cy="5" rx="2.2" ry="1.8" fill="#6e4a1e"/></g>`;
  const tree =
    blob(cx, cy, 30, 11) +
    sprite(cx, cy, 0, trunk(30) + `<g transform="translate(0,-52)">${crown(28, "#86c46a")}</g>` + hive, 1.1) +
    sprite(cx + 0.55, cy - 0.3, 1.4, F.bee, 1.1) +
    sprite(cx - 0.5, cy + 0.2, 1.9, F.bee, 1, true) +
    sprite(cx + 0.2, cy + 0.6, 1.1, F.bee, 0.9);
  return {
    svg: ground(0.08, 0.08, w - 0.16, d - 0.16, "#cfe3a0") + tufts(0.2, 0.2, w - 0.4, d - 0.4, "#a9cf80", 4) + tree,
    h: 3,
  };
}

function squirrelHouse(w: number, d: number): Model {
  const cx = w / 2 - 0.1;
  const cy = d / 2 - 0.1;
  const stump =
    cylinder(cx, cy, 0.48, 0, 0.75, "#b07b47") +
    `<ellipse cx="${P(cx, cy, 0.75)[0]}" cy="${P(cx, cy, 0.75)[1]}" rx="12" ry="5" fill="none" stroke="#8a5a2e" stroke-width="1"/>` +
    cone(cx, cy, 0.62, 0.75, 0.6, "#d9705a");
  const [dx, dy] = P(cx + 0.33, cy + 0.33, 0.25);
  const door = `<path d="M${dx - 5} ${dy + 6} V${dy - 2} Q${dx} ${dy - 9} ${dx + 5} ${dy - 2} V${dy + 6} Z" fill="#5e3a22" stroke="#4a2c18" stroke-width="1"/>`;
  return {
    svg:
      ground(0.08, 0.08, w - 0.16, d - 0.16, "#cfe3a0") +
      tufts(0.2, 0.2, w - 0.4, d - 0.4, "#a9cf80", 4) +
      shadow(cx - 0.5, cy - 0.5, 1, 1) +
      stump +
      door +
      ordered([animal(w - 0.3, d - 0.75, F.squirrel, 0.72, false, 6), prop(0.5, d - 0.4, acorn, 0.55)]),
    h: 1.8,
  };
}

const acorn =
  `<ellipse cx="0" cy="2" rx="6" ry="7" fill="#b07b47" stroke="#7d5530" stroke-width="1"/>` +
  `<path d="M-7 -2 Q0 -9 7 -2 Q0 0 -7 -2 Z" fill="#7d5530"/><path d="M0 -6 V-9" stroke="#7d5530" stroke-width="1.4"/>`;

// ---------------------------------------------------------------- function buildings

function feedMill(w: number, d: number): Model {
  const cx = w * 0.42;
  const cy = d * 0.42;
  const r = Math.min(w, d) * 0.24;
  const top = 1.75;
  let s = shadow(cx - r, cy - r, r * 2, r * 2);
  s += cylinder(cx, cy, r + 0.08, 0, 0.25, "#c7bfae");
  s += cylinder(cx, cy, r, 0.25, top - 0.25, "#f3e6cc");
  // door and a small window on the front of the tower
  const [fx, fy] = P(cx + r * 0.71, cy + r * 0.71, 0.25);
  s += `<path d="M${fx - 6} ${fy} V${fy - 14} Q${fx} ${fy - 21} ${fx + 6} ${fy - 14} V${fy} Z" fill="#a8714a" stroke="#7a4f30" stroke-width="1.1"/>`;
  s += `<rect x="${fx - 4}" y="${fy - 36}" width="8" height="8" rx="2" fill="#bfe3f2" stroke="#ffffff" stroke-width="1.6"/>`;
  s += cone(cx, cy, r + 0.12, top, 0.75, "#d9705a");
  // sails turning in front of the cap
  const [hx, hy] = P(cx + r * 0.75, cy + r * 0.75, top + 0.12);
  let sails = "";
  for (const a of [20, 110, 200, 290]) {
    sails +=
      `<g transform="rotate(${a})"><line x1="0" y1="0" x2="44" y2="0" stroke="#8a6a4a" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="12" y="-1" width="32" height="10" fill="#fffaf0" stroke="#c4a27a" stroke-width="1"/>` +
      `<path d="M20 -1 V9 M28 -1 V9 M36 -1 V9" stroke="#c4a27a" stroke-width="0.8"/></g>`;
  }
  s += `<g transform="translate(${hx},${hy}) scale(1,0.92)">${sails}<circle r="4.5" fill="#c9735a" stroke="#8a4a35" stroke-width="1.1"/></g>`;
  const parts: Part[] = [
    sack(w - 0.55, d - 1.1),
    sack(w - 0.85, d - 0.55),
    sack(w - 0.4, d - 0.4, "#f2deb4"),
    crate(0.35, d - 0.75, em("wheat")),
  ];
  s += hangingSign(...P(cx - r * 0.7, cy + r * 0.7, 1.05), em("feed"));
  return { svg: s + ordered(parts), h: top + 1.5 };
}

function bakery(w: number, d: number): Model {
  return shop(w, d, {
    wall: "#f6e3c4",
    roof: "#d9705a",
    sign: "bread",
    awning: ["#f2a65a", "#fff3e0"],
    front: 1.05,
    h: 1.05,
    behind: () => "",
    extra: (b) => {
      // a brick bread oven with a domed top and chimney on the right of the house
      const ox = b.x + b.w + 0.5;
      const oy = b.y + 0.55;
      const oven =
        cylinder(ox, oy, 0.36, 0, 0.35, "#d58a6a") +
        dome(ox, oy, 0.36, 0.35, "#c9735a", 0.8) +
        `<path d="M${P(ox + 0.25, oy + 0.25, 0)[0] - 6} ${P(ox + 0.25, oy + 0.25, 0)[1] - 2} q6 -12 12 0 Z" fill="#f7a73b" stroke="#a24a2a" stroke-width="1"/>` +
        box(ox - 0.08, oy - 0.2, 0.18, 0.18, 0.8, "#b9644c", 0.4) +
        smoke(ox + 0.02, oy - 0.1, 1.3);
      const table =
        box(b.x + 0.2, b.y + b.d + 0.45, 0.9, 0.36, 0.32, "#d9b07a") +
        sprite(b.x + 0.45, b.y + b.d + 0.63, 0.32, `<g transform="translate(0,-4) scale(0.55)">${em("bread")}</g>`) +
        sprite(b.x + 0.85, b.y + b.d + 0.63, 0.32, `<g transform="translate(0,-4) scale(0.5)">${em("pie")}</g>`);
      return [
        [ox + oy, oven],
        [b.x + b.y + b.d + 1, table],
      ];
    },
  });
}

function dairy(w: number, d: number): Model {
  const b: Body = { x: 0.25, y: 0.25, w: w - 1.6, d: d - 1.2, h: 1.1 };
  const X = b.x + b.w;
  const Y = b.y + b.d;
  let s = shadow(b.x, b.y, b.w, b.d);
  s += gableWalls(b.x, b.y, b.w, b.d, b.h, 0.7, "#ffffff", "y");
  // cow spots band and a big sliding door on the front
  for (const [a, z] of [
    [0.25, 0.75],
    [0.55, 0.85],
    [0.8, 0.72],
  ])
    s += `<ellipse cx="${P(b.x + b.w * a, Y, z)[0]}" cy="${P(b.x + b.w * a, Y, z)[1]}" rx="7" ry="4.5" fill="#5a4a3c" opacity="0.85" transform="rotate(-27 ${P(b.x + b.w * a, Y, z).join(" ")})"/>`;
  s += onWall("L", Y, b.x + b.w * 0.35, b.x + b.w * 0.68, 0, 0.62, "#7aa6d6");
  s += line([b.x + b.w * 0.35, Y, 0], [b.x + b.w * 0.68, Y, 0.62], "#ffffff", 1.4);
  s += line([b.x + b.w * 0.68, Y, 0], [b.x + b.w * 0.35, Y, 0.62], "#ffffff", 1.4);
  s += windowOn("R", X, b.y + b.d * 0.3, 0.45, 0.4, 0.34) + windowOn("R", X, b.y + b.d * 0.72, 0.45, 0.4, 0.34);
  s += gableRoof(b.x, b.y, b.w, b.d, b.h, 0.7, "#6fa3d8", "y");
  s += topper(b.x + b.w / 2, b.y + b.d / 2, b.h + 0.65, em("milk"), 1.5);
  // the steel milk tank with a ladder, and a pipe into the house
  const tx = X + 0.75;
  const ty = b.y + 0.7;
  const tank =
    cylinder(tx, ty, 0.5, 0, 1.55, "#dfe6ec") +
    dome(tx, ty, 0.5, 1.55, "#eef2f5", 0.35) +
    line([tx + 0.2, ty + 0.42, 0.05], [tx + 0.2, ty + 0.42, 1.45], "#9aa7b2", 1.4) +
    line([tx + 0.38, ty + 0.25, 0.05], [tx + 0.38, ty + 0.25, 1.45], "#9aa7b2", 1.4) +
    Array.from({ length: 6 }, (_, i) =>
      line([tx + 0.2, ty + 0.42, 0.2 + i * 0.24], [tx + 0.38, ty + 0.25, 0.2 + i * 0.24], "#9aa7b2", 1.2),
    ).join("") +
    `<g transform="translate(${P(tx + 0.35, ty + 0.35, 0.95).join(",")}) scale(0.7)"><circle r="9" fill="#ffffff" stroke="#6fa3d8" stroke-width="1.6"/>${em("milk")}</g>`;
  const can = (x: number, y: number): Part => [
    x + y,
    cylinder(x, y, 0.13, 0, 0.32, "#dfe6ec") +
      cylinder(x, y, 0.08, 0.32, 0.08, "#c9d2da") +
      cylinder(x, y, 0.1, 0.4, 0.04, "#9aa7b2"),
  ];
  const parts: Part[] = [
    [tx + ty, tank],
    can(X + 0.35, Y + 0.45),
    can(X + 0.65, Y + 0.3),
    can(X + 0.55, Y + 0.7),
    [b.x + Y + 0.6, ""],
  ];
  s += cornerSign({ ...b, h: b.h }, em("milk"));
  return { svg: s + ordered(parts), h: b.h + 1.9 };
}

function sugarMill(w: number, d: number): Model {
  return shop(w, d, {
    wall: "#f3ead8",
    roof: "#9ccf9a",
    sign: "sugar",
    topper: "sugar",
    front: 0.55,
    sideWindow: false,
    extra: (b) => {
      // a big crushing wheel on the right wall and a bundle of cane in front
      const [gx, gy] = P(b.x + b.w + 0.02, b.y + b.d * 0.3, b.h * 0.58);
      let gear = `<g transform="translate(${gx},${gy}) skewY(-27) scale(0.8)">`;
      for (let i = 0; i < 8; i++)
        gear += `<rect x="-2.5" y="-15" width="5" height="6" rx="1" fill="#a8a8b4" transform="rotate(${i * 45})"/>`;
      gear += `<circle r="11" fill="#c9c9d2" stroke="#8f8f9c" stroke-width="1.2"/><circle r="3" fill="#8f8f9c"/></g>`;
      const cane = (x: number, y: number) =>
        sprite(
          x,
          y,
          0,
          `<g stroke-linecap="round">` +
            [-5, -1.5, 2, 5]
              .map(
                (o, i) =>
                  `<line x1="${o}" y1="0" x2="${o + (i - 1.5) * 1.5}" y2="-24" stroke="#9ccf74" stroke-width="3"/><line x1="${o - 1.2}" y1="-8" x2="${o + 1.2}" y2="-8" stroke="#5f9a4a" stroke-width="1"/><line x1="${o - 1}" y1="-16" x2="${o + 1.4}" y2="-16" stroke="#5f9a4a" stroke-width="1"/>`,
              )
              .join("") +
            `</g><path d="M-6 -12 H6" stroke="#c49a62" stroke-width="2"/>`,
        );
      return [
        [b.x + b.w + b.y + b.d, gear],
        [0.35 + d - 0.25, blob(0.35, d - 0.25, 9, 3) + cane(0.35, d - 0.25)],
      ];
    },
  });
}

function popcornPot(w: number, d: number): Model {
  const cx = w * 0.3;
  const cy = d * 0.68;
  const kiosk: Body = { x: w * 0.45, y: 0.2, w: w * 0.48, d: d * 0.38, h: 0.85 };
  let s = shadow(kiosk.x, kiosk.y, kiosk.w, kiosk.d) + house(kiosk, "#fff3e0", "#e05a4a", 0.45, "x");
  s += cornerSign(kiosk, em("popcorn"), "#e05a4a");
  // the big striped pot on a small cart with popcorn spilling over
  const r = Math.min(w, d) * 0.19;
  let pot = shadow(cx - r, cy - r, r * 2, r * 2) + cylinder(cx, cy, r, 0.15, 0.85, "#ffffff");
  const [bx, by] = P(cx, cy, 0.15);
  const [, ty] = P(cx, cy, 1.0);
  const rx = r * S * Math.SQRT2;
  for (const t of [-0.66, -0.2, 0.26, 0.72]) {
    const x = bx + rx * t;
    const yb = by + (rx / 2) * Math.sqrt(1 - t * t);
    const yt = ty + (rx / 2) * Math.sqrt(1 - t * t);
    pot += `<path d="M${(x - 4).toFixed(1)} ${yt.toFixed(1)} L${(x + 4).toFixed(1)} ${yt.toFixed(1)} L${(x + 4).toFixed(1)} ${yb.toFixed(1)} L${(x - 4).toFixed(1)} ${yb.toFixed(1)} Z" fill="#ec6a5a"/>`;
  }
  pot += `<ellipse cx="${bx}" cy="${ty}" rx="${rx}" ry="${rx / 2}" fill="#fff3c4" stroke="#d9b04a" stroke-width="1.1"/>`;
  let corn = "";
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4;
    const rr = (i % 5) * 0.18 * rx;
    corn += `<circle cx="${(bx + Math.cos(a) * rr).toFixed(1)}" cy="${(ty - 6 + Math.sin(a) * rr * 0.4 - (i % 3) * 3).toFixed(1)}" r="${4 + (i % 3)}" fill="#fff3c4" stroke="#d9b04a" stroke-width="0.8"/>`;
  }
  pot += corn;
  for (const [x, y] of [
    [cx - r * 0.7, cy + r],
    [cx + r, cy - r * 0.7],
  ]) {
    const [wx, wy] = P(x, y, 0.15);
    pot += `<circle cx="${wx}" cy="${wy}" r="6" fill="#8a6a4a" stroke="#5e4630" stroke-width="1.1"/><circle cx="${wx}" cy="${wy}" r="1.8" fill="#d9b07a"/>`;
  }
  const parts: Part[] = [
    [cx + cy, pot],
    prop(w - 0.4, d - 0.45, em("popcorn"), 0.6),
    prop(w - 0.9, d - 0.3, em("popcorn"), 0.5),
  ];
  return { svg: s + ordered(parts), h: 2.1 };
}

function bbqGrill(w: number, d: number): Model {
  const b: Body = { x: 0.25, y: 0.25, w: w - 0.55, d: d - 0.6, h: 1.0 };
  const X = b.x + b.w;
  const Y = b.y + b.d;
  const post = (x: number, y: number) =>
    line([x, y, 0], [x, y, b.h], "#7a5a3a", 4) + line([x, y, 0], [x, y, b.h], "#b98b55", 2.4);
  let s = shadow(b.x, b.y, b.w, b.d) + ground(b.x, b.y, b.w, b.d, "#e2d5bd") + post(b.x, b.y);
  // the grill: a brick base with a grate, coals and skewers, smoke going up
  const gx = b.x + 0.35;
  const gy = Y - 0.62;
  s += box(gx, gy, 0.85, 0.5, 0.38, "#c9735a");
  s += ground(gx + 0.05, gy + 0.05, 0.75, 0.4, "#5a4a3c", 0.38);
  for (let i = 1; i < 6; i++)
    s += line([gx + 0.05 + i * 0.125, gy + 0.05, 0.4], [gx + 0.05 + i * 0.125, gy + 0.45, 0.4], "#f7a73b", 1.2);
  s += sprite(gx + 0.42, gy + 0.25, 0.4, `<g transform="translate(0,-4) scale(0.7)">${em("skewer")}</g>`);
  s += post(X, b.y) + post(b.x, Y) + post(X, Y);
  // canvas canopy with red and white stripes
  s += hipRoof(b.x, b.y, b.w, b.d, b.h, 0.35, "#e05a4a", 0.12);
  s += awning("L", Y + 0.1, b.x, X, b.h - 0.02, ["#e05a4a", "#ffffff"], 0.15, 0.16);
  s += smoke(gx + 0.45, gy + 0.25, b.h + 0.45, "#f1f1f1");
  s += cornerSign({ ...b, h: b.h }, em("skewer"));
  return { svg: s + ordered([prop(w - 0.25, d - 0.3, em("sauce"), 0.5)]), h: 1.5 };
}

function smelter(w: number, d: number): Model {
  const b: Body = { x: 0.2, y: 0.2, w: w - 0.65, d: d - 0.7, h: 0.8 };
  const X = b.x + b.w;
  const Y = b.y + b.d;
  let s = shadow(b.x, b.y, b.w, b.d);
  // the tall chimney behind the furnace
  s += box(b.x + 0.12, b.y + 0.12, 0.34, 0.34, 2.0, "#b9644c");
  s += box(b.x + 0.08, b.y + 0.08, 0.42, 0.42, 0.12, "#9c5240", 2.0);
  s += smoke(b.x + 0.3, b.y + 0.3, 2.15, "#e6e6e6");
  // stone furnace with stone rows and a glowing arch mouth
  s += box(b.x, b.y, b.w, b.d, b.h, "#cf8f6e", 0, false);
  for (const z of [0.27, 0.54]) {
    s += line([b.x, Y, z], [X, Y, z], "#b0705a", 1) + line([X, b.y, z], [X, Y, z], "#9c624e", 1);
  }
  const [mx, my] = P(b.x + b.w * 0.5, Y, 0);
  s += `<path d="M${mx - 9} ${my} V${my - 10} Q${mx} ${my - 22} ${mx + 9} ${my - 10} V${my} Z" fill="#f7a73b" stroke="#8a4a35" stroke-width="1.4"/>`;
  s += `<path d="M${mx - 5} ${my - 2} q5 -12 10 0 Z" fill="#ffe08a"/>`;
  s += box(b.x - 0.04, b.y - 0.04, b.w + 0.08, b.d + 0.08, 0.1, "#b9b4aa", b.h);
  // a crucible on top with glowing molten metal
  const cr = Math.min(b.w, b.d) * 0.26;
  const [kx, ky] = [b.x + b.w * 0.58, b.y + b.d * 0.58];
  s += cylinder(kx, ky, cr, b.h + 0.1, 0.32, "#7d7a76");
  const [mx2, my2] = P(kx, ky, b.h + 0.42);
  const mr = cr * S * Math.SQRT2 * 0.78;
  s += `<ellipse cx="${mx2}" cy="${my2}" rx="${mr}" ry="${mr / 2}" fill="#f7a73b" stroke="#c4641e" stroke-width="1"/><ellipse cx="${mx2 - 2}" cy="${my2 - 1}" rx="${mr * 0.5}" ry="${mr * 0.22}" fill="#ffe08a"/>`;
  s += cornerSign(b, em("ingot"), "#8c877d");
  const bars: Part = [
    X + Y + 0.6,
    sprite(
      X + 0.25,
      Y + 0.35,
      0,
      `<g transform="translate(0,-4) scale(0.6)">${em("ingot")}</g><g transform="translate(5,-9) scale(0.6)">${em("ingot")}</g>`,
    ),
  ];
  return { svg: s + ordered([bars, sack(w - 0.25, 0.55, "#9c978d")]), h: 2.6 };
}

function iceCreamMaker(w: number, d: number): Model {
  return shop(w, d, {
    wall: "#fde6ee",
    roof: "#f49ac1",
    sign: "icecream",
    awning: ["#f49ac1", "#ffffff"],
    topper: "icecream",
    topperScale: 1.9,
    roofKind: "hip",
    rise: 0.35,
    front: 0.6,
    extra: (b) => [
      // a freezer counter with tubs in front
      [
        b.x + b.y + b.d + 1,
        box(b.x + 0.3, b.y + b.d + 0.2, 0.8, 0.3, 0.3, "#9cc8ec") +
          ground(b.x + 0.35, b.y + b.d + 0.24, 0.7, 0.22, "#e8f4fb", 0.3) +
          sprite(
            b.x + 0.55,
            b.y + b.d + 0.35,
            0.3,
            `<g><circle cx="-6" cy="-2" r="3" fill="#f7b7c8"/><circle cx="0" cy="-2" r="3" fill="#fff3c4"/><circle cx="6" cy="-2" r="3" fill="#a46a43"/></g>`,
          ),
      ],
    ],
  });
}

function hotDogStand(w: number, d: number): Model {
  const cw = w - 0.9;
  const cd = d - 1.1;
  // hot dog and ketchup stand on the counter, in front of the umbrella pole
  const counter =
    sprite(0.35 + cw * 0.3, 0.45 + cd * 0.75, 0.68, `<g transform="translate(0,-5)">${em("hotdog")}</g>`, 0.6) +
    sprite(0.35 + cw * 0.75, 0.45 + cd * 0.7, 0.68, `<g transform="translate(0,-8)">${em("sauce")}</g>`, 0.45);
  const parts: Part[] = [[w / 2 + d / 2, cart(0.35, 0.45, cw, cd, "#f2c94c", ["#e05a4a", "#ffffff"]) + counter]];
  return { svg: shadow(0.3, 0.4, w - 0.8, d - 1.0) + ordered(parts), h: 1.9 };
}

function barn(w: number, d: number): Model {
  const b: Body = { x: 0.2, y: 0.2, w: w - 0.6, d: d - 0.6, h: 1.25 };
  const X = b.x + b.w;
  const Y = b.y + b.d;
  const red = "#d9624e";
  let s = shadow(b.x, b.y, b.w, b.d);
  s += gableWalls(b.x, b.y, b.w, b.d, b.h, 0.85, red, "y");
  // big double door with the white cross, a hay loft opening above
  const c = b.x + b.w / 2;
  s += onWall("L", Y, c - 0.45, c + 0.45, 0, 0.85, "#c24d3c", "#ffffff", 2);
  s +=
    line([c - 0.45, Y, 0], [c + 0.45, Y, 0.85], "#ffffff", 2) +
    line([c + 0.45, Y, 0], [c - 0.45, Y, 0.85], "#ffffff", 2);
  s += line([c, Y, 0], [c, Y, 0.85], "#ffffff", 2);
  s += onWall("L", Y, c - 0.22, c + 0.22, 1.12, 1.5, "#f2cf6b", "#ffffff", 2);
  s += line([b.x, Y, 0], [b.x, Y, b.h], "#ffffff", 2.4) + line([X, Y, 0], [X, Y, b.h], "#ffffff", 2.4);
  s += windowOn("R", X, b.y + b.d * 0.5, 0.55, 0.42, 0.4);
  s += gableRoof(b.x, b.y, b.w, b.d, b.h, 0.85, "#8a7a6a", "y");
  const parts: Part[] = [[X + Y + 0.3, hayBale(X - 0.1, Y + 0.05)], crate(X + 0.05, b.y + 0.6, em("wheat"))];
  return { svg: s + ordered(parts), h: 2.4 };
}

function silo(w: number, d: number): Model {
  const cx = w / 2 - 0.05;
  const cy = d / 2 - 0.05;
  const r = Math.min(w, d) * 0.32;
  let s = shadow(cx - r, cy - r, r * 2, r * 2) + cylinder(cx, cy, r, 0, 2.1, "#e8eef2");
  for (const z of [0.5, 1.0, 1.5]) {
    const [bx, by] = P(cx, cy, z);
    const rx = r * S * Math.SQRT2;
    s += `<path d="M${(bx - rx).toFixed(1)} ${by} A${rx.toFixed(1)} ${(rx / 2).toFixed(1)} 0 0 0 ${(bx + rx).toFixed(1)} ${by}" fill="none" stroke="#b9c6cf" stroke-width="1.4"/>`;
  }
  s += dome(cx, cy, r, 2.1, "#d9624e", 0.6);
  // ladder on the front and a grain spout
  s += line([cx + r * 0.5, cy + r * 0.85, 0], [cx + r * 0.5, cy + r * 0.85, 2.05], "#8f9ba4", 1.4);
  s += line([cx + r * 0.85, cy + r * 0.5, 0], [cx + r * 0.85, cy + r * 0.5, 2.05], "#8f9ba4", 1.4);
  for (let i = 0; i < 8; i++)
    s += line(
      [cx + r * 0.5, cy + r * 0.85, 0.2 + i * 0.24],
      [cx + r * 0.85, cy + r * 0.5, 0.2 + i * 0.24],
      "#8f9ba4",
      1.1,
    );
  s += `<g transform="translate(${P(cx + r * 0.17, cy + r * 0.98, 1.3).join(",")}) scale(0.7)"><circle r="10" fill="#fff8e6" stroke="#c9a46a" stroke-width="1.6"/>${em("wheat")}</g>`;
  return { svg: s + ordered([sack(cx - 0.2, d - 0.12)]), h: 2.8 };
}

// ---------------------------------------------------------------- workshops

type SideProp = (x: number, y: number, k: number) => string;
type YardProp = (x: number, y: number, len: number, k: number) => string;

interface WorkSpec extends ShopSpec {
  /** A prop beside the right wall (a machine or a stove). */
  side?: SideProp;
  /** A prop in front of the door side (a counter, a bed, a shelf). */
  yard?: YardProp;
}

/** A shop with a side prop and a yard prop that show what it makes. */
function workshop(w: number, d: number, sp: WorkSpec): Model {
  const big = Math.min(w, d) >= 3;
  const k = big ? 1 : 0.72;
  const front = sp.front ?? (big ? 1.05 : 0.8);
  return shop(w, d, {
    ...sp,
    front,
    extra: (b) => {
      const parts: Part[] = sp.extra ? sp.extra(b) : [];
      const X = b.x + b.w;
      const Y = b.y + b.d;
      if (sp.side) {
        const sx = X + front * 0.5;
        // on a small house, keep it at the back so the corner sign does not hide it
        const sy = b.y + (big ? 0.45 : 0.1);
        parts.push([sx + sy, sp.side(sx, sy, k)]);
      }
      if (sp.yard) {
        const len = b.w * 0.72;
        const yx = b.x + 0.12;
        const yy = Y + 0.14;
        parts.push([yx + len / 2 + yy + 0.2, sp.yard(yx, yy, len, k)]);
      }
      return parts;
    },
  });
}

/** Yard: a table with goods. */
const onTable =
  (items: string[], color?: string): YardProp =>
  (x, y, len, k) =>
    table(x, y, len, 0.32 * k + 0.04, items, color);

/** Yard: two bistro tables. */
const cafe =
  (item: string, top?: string): YardProp =>
  (x, y, len, k) =>
    k < 1
      ? bistro(x + len * 0.35, y + 0.4, item, top)
      : bistro(x + len * 0.2, y + 0.35, item, top) + bistro(x + len * 0.85, y + 0.45, item, top);

/** An open stall: four posts, a striped canopy and something to cook under it. */
function stall(
  w: number,
  d: number,
  sp: { roof: string; stripe: [string, string]; sign: string; inside: (gx: number, gy: number) => string; h?: number },
  more: Part[] = [],
): Model {
  const b: Body = { x: 0.25, y: 0.25, w: w - 0.55, d: d - 0.6, h: sp.h ?? 1.15 };
  const X = b.x + b.w;
  const Y = b.y + b.d;
  const post = (x: number, y: number) =>
    line([x, y, 0], [x, y, b.h], "#7a5a3a", 4) + line([x, y, 0], [x, y, b.h], "#b98b55", 2.4);
  let s = shadow(b.x, b.y, b.w, b.d) + ground(b.x, b.y, b.w, b.d, "#e2d5bd") + post(b.x, b.y);
  s += sp.inside(b.x + 0.3, Y - 0.55);
  s += post(X, b.y) + post(b.x, Y) + post(X, Y);
  s += hipRoof(b.x, b.y, b.w, b.d, b.h, 0.35, sp.roof, 0.12);
  s += awning("L", Y + 0.1, b.x, X, b.h - 0.02, sp.stripe, 0.08, 0.06);
  s += cornerSign(b, em(sp.sign));
  return { svg: s + ordered(more), h: 1.6 };
}

const pieOven = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#f6e3c4",
    roof: "#c98a4a",
    sign: "pie",
    awning: ["#c98a4a", "#fff3e0"],
    h: 1.05,
    side: (x, y, k) => brickOven(x, y, k),
    yard: onTable(["pie", "pie"]),
  });

const loom = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#e3eef8",
    roof: "#5a8fc8",
    sign: "yarn",
    side: (x, y, k) => loomFrame(x - 0.3 * k, y + 0.1, k),
    yard: (x, y, len, k) =>
      fruitCrate(x, y, ["#e86a5a", "#f2c94c", "#5aa0d8"], k) + goods(x + len, y + 0.2, 0, "yarn", 0.5),
  });

const sewingMachine = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#f1e6f6",
    roof: "#9b6bb8",
    sign: "spool",
    awning: ["#9b6bb8", "#ffffff"],
    side: (x, y, k) => clothRolls(x - 0.12, y - 0.1, k),
    yard: (x, y, len, k) => dressForm(x + 0.15, y + 0.2, k * 1.1) + goods(x + len, y + 0.25, 0, "spool", 0.5),
  });

const cakeOven = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#fde6ee",
    roof: "#8a5a3c",
    sign: "cake",
    topper: "cake",
    awning: ["#f49ac1", "#ffffff"],
    h: 1.05,
    side: (x, y, k) => brickOven(x, y, k, "#f2b7c8", "#e58aa8"),
    yard: onTable(["cake", "cupcake"]),
  });

const juicePress = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#fff4cc",
    roof: "#6fae4a",
    sign: "juice",
    side: (x, y, k) => press(x, y, k),
    yard: (x, y, len, k) =>
      fruitCrate(x, y, ["#e05a4a", "#f2a03b"], k) + goods(x + len * 0.95, y + 0.25, 0, "juice", 0.5),
  });

function donerStand(w: number, d: number): Model {
  const cw = w - 0.9;
  const cd = d - 1.1;
  const top =
    spit(0.35 + cw * 0.3, 0.45 + cd * 0.3, 0.68, 0.8) + goods(0.35 + cw * 0.7, 0.45 + cd * 0.7, 0.68, "kebab", 0.55);
  const parts: Part[] = [[w / 2 + d / 2, cart(0.35, 0.45, cw, cd, "#e8743b") + top]];
  return { svg: shadow(0.3, 0.4, w - 0.8, d - 1.0) + ordered(parts), h: 1.9 };
}

const jamMaker = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#fde3d6",
    roof: "#c8463c",
    sign: "jam",
    chimney: true,
    side: (x, y, k) => cauldron(x, y, k, "#c8304a"),
    yard: (x, y, len) => jarShelf(x, y, len, ["#c8304a", "#7a3b8c", "#f2a03b"]),
  });

const jeweler = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#eef0f6",
    roof: "#3c8f9a",
    sign: "gem",
    topper: "gem",
    roofKind: "hip",
    rise: 0.4,
    yard: (x, y, len) => glassCase(x, y, len, 0.3, ["gem", "gem"]),
  });

const honeyExtractor = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#fff1c2",
    roof: "#d9962e",
    sign: "honey",
    side: (x, y, k) => extractor(x, y, k),
    yard: (x, y, len, k) => hiveBox(x, y, k) + goods(x + len * 0.95, y + 0.25, 0, "honey", 0.5),
  });

const coffeeKiosk = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#f3e2cc",
    roof: "#7a4b32",
    sign: "coffee",
    topper: "coffee",
    roofKind: "hip",
    rise: 0.35,
    awning: ["#7a4b32", "#f3e2cc"],
    yard: cafe("coffee"),
  });

const soupKitchen = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#f6efd8",
    roof: "#5f9a4a",
    sign: "soup",
    chimney: true,
    side: (x, y, k) => cauldron(x, y, k, "#e8a03b"),
    yard: onTable(["soup", "soup"]),
  });

const candleMaker = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#fbf4e4",
    roof: "#8c5a9a",
    sign: "candle",
    side: (x, y, k) => cauldron(x, y, k, "#fff3d0", "#4f4a45", false),
    yard: (x, y, len, k) => candles(x + len * 0.1, y, k * 1.2),
  });

const flowerShop = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#ffffff",
    roof: "#f08aa8",
    sign: "flower",
    awning: ["#6fae4a", "#ffffff"],
    side: (x, y, k) => flowerBed(x - 0.2 * k, y - 0.25 * k, 0.4 * k, 0.6 * k, ["#f49ac1", "#f2c94c", "#ffffff"]),
    yard: (x, y, len, k) => flowerBed(x, y, len, 0.3 * k + 0.05, ["#e05a4a", "#f49ac1", "#b77bd8", "#f2c94c"]),
  });

const candyMachine = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#e2f6ee",
    roof: "#f08aa8",
    sign: "lollipop",
    topper: "lollipop",
    side: (x, y, k) => gumball(x, y + 0.1, k),
    yard: onTable(["lollipop", "lollipop"], "#f4c6d6"),
  });

const sauceMaker = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#f8e2d4",
    roof: "#c8463c",
    sign: "sauce",
    chimney: true,
    h: 1.05,
    side: (x, y, k) => cauldron(x, y, k, "#d9382e"),
    yard: (x, y, len, k) =>
      fruitCrate(x, y, ["#e0402e", "#e86a4a"], k) + table(x + 0.55, y, len - 0.55, 0.36, ["sauce", "sauce"]),
  });

const sushiBar = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#f4e7cf",
    roof: "#3e4a5a",
    sign: "sushi",
    roofKind: "hip",
    rise: 0.45,
    awning: ["#c8463c", "#ffffff"],
    side: (x, y, k) => barrel(x, y, k, "#a8754e", "#9fd6ef"),
    yard: onTable(["sushi", "sushi"], "#c9a06a"),
  });

const saladBar = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#eaf6dc",
    roof: "#6fae4a",
    sign: "salad",
    awning: ["#6fae4a", "#ffffff"],
    h: 1.05,
    side: (x, y, k) => vegBed(x - 0.3 * k, y - 0.25 * k, 0.6 * k, 0.75 * k),
    yard: onTable(["salad", "salad"]),
  });

const sandwichBar = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#fff1c2",
    roof: "#e8853b",
    sign: "sandwich",
    awning: ["#e8853b", "#ffffff"],
    h: 1.05,
    side: (x, y, k) => fruitCrate(x - 0.2 * k, y - 0.1, ["#e9c27a", "#d9a65a"], k),
    yard: cafe("sandwich"),
  });

const smoothieMixer = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#e2f6ee",
    roof: "#f49ac1",
    sign: "smoothie",
    topper: "smoothie",
    roofKind: "hip",
    rise: 0.35,
    side: (x, y, k) => blender(x, y + 0.1, k * 1.1),
    yard: (x, y, len, k) =>
      fruitCrate(x, y, ["#f2c94c", "#e05a4a", "#7cc46a"], k) + goods(x + len * 0.95, y + 0.25, 0, "smoothie", 0.5),
  });

const pastaMaker = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#fbf0dc",
    roof: "#c8603c",
    sign: "pasta",
    side: (x, y, k) => dryingRack(x - 0.3 * k, y + 0.1, k),
    yard: (x, y, len, k) => {
      const [, s1] = sack(x + 0.15, y + 0.25);
      return s1 + table(x + 0.35, y, len - 0.35, 0.3 * k + 0.04, ["pasta"]);
    },
  });

const essentialOilsLab = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#eef6f8",
    roof: "#3c9a8f",
    sign: "oil",
    side: (x, y, k) => still(x - 0.12, y, k),
    yard: (x, y, len, k) =>
      flowerBed(x, y, len * 0.5, 0.3 * k + 0.05, ["#b77bd8", "#9b6bb8"]) +
      flasks(x + len * 0.55, y, ["#b77bd8", "#7cc46a", "#f2c94c"], k),
  });

function wokKitchen(w: number, d: number): Model {
  return stall(w, d, {
    roof: "#c8463c",
    stripe: ["#c8463c", "#f2c94c"],
    sign: "noodles",
    inside: (gx, gy) => wokStove(gx, gy, 0.9) + goods(gx + 0.75, gy + 0.3, 0, "noodles", 0.45),
  });
}

const hatMaker = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#fde6ee",
    roof: "#3e4a7a",
    sign: "hat",
    topper: "hat",
    awning: ["#3e4a7a", "#ffffff"],
    side: (x, y, k) => hatBoxes(x, y + 0.1, k),
    yard: onTable(["hat", "hat"]),
  });

const pastaKitchen = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#f8e2d4",
    roof: "#5f9a4a",
    sign: "spaghetti",
    chimney: true,
    side: (x, y, k) => cauldron(x, y, k, "#f2d16b"),
    yard: cafe("spaghetti", "#e86a5a"),
  });

const donutMaker = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#fde6ee",
    roof: "#8a5a3c",
    sign: "donut",
    topper: "donut",
    topperScale: 1.7,
    side: (x, y, k) => fryer(x - 0.2 * k, y - 0.15 * k, k),
    yard: onTable(["donut", "donut"]),
  });

function omeletStation(w: number, d: number): Model {
  return stall(
    w,
    d,
    {
      roof: "#f2c94c",
      stripe: ["#f2c94c", "#ffffff"],
      sign: "egg",
      inside: (gx, gy) => griddle(gx, gy, 0.85, 0.5),
    },
    [prop(w - 0.25, d - 0.3, em("egg"), 0.45)],
  );
}

const tacoKitchen = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#fde9b8",
    roof: "#2f9a8f",
    sign: "taco",
    awning: ["#e8743b", "#f2c94c"],
    side: (x, y, k) => griddle(x - 0.25 * k, y - 0.2 * k, 0.5 * k, 0.4 * k),
    yard: onTable(["taco", "taco"]),
  });

const teaStand = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#eaf6dc",
    roof: "#4f8a5a",
    sign: "teapot",
    topper: "teapot",
    roofKind: "hip",
    rise: 0.4,
    awning: ["#4f8a5a", "#ffffff"],
    yard: cafe("teapot"),
  });

const fonduePot = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#c99a6a",
    roof: "#6e4a32",
    sign: "fondue",
    rise: 0.75,
    chimney: true,
    side: (x, y, k) => fondueSet(x, y + 0.1, k * 1.3),
    yard: onTable(["fondue"], "#e86a5a"),
  });

const bathKiosk = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#e3f2fa",
    roof: "#5aa0d8",
    sign: "duck",
    roofKind: "hip",
    rise: 0.35,
    awning: ["#5aa0d8", "#ffffff"],
    yard: (x, y, _len, k) => bathTub(x, y, k * 1.25),
  });

const deepFryer = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#fff4e0",
    roof: "#d9382e",
    sign: "fries",
    awning: ["#d9382e", "#ffffff"],
    side: (x, y, k) => fryer(x - 0.2 * k, y - 0.15 * k, k),
    yard: onTable(["fries", "fries"]),
  });

const preservationStation = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#eef0d8",
    roof: "#7a8a3a",
    sign: "preserves",
    side: (x, y, k) => cauldron(x, y, k, "#9cbf4a"),
    yard: (x, y, len) => jarShelf(x, y, len, ["#9cbf4a", "#e0402e", "#f2a03b"]),
  });

const potteryStudio = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#f4d8c4",
    roof: "#a8603c",
    sign: "vase",
    side: (x, y, k) => kiln(x, y, k),
    yard: (x, y, len, k) => potteryWheel(x + 0.2, y + 0.2, k * 1.2) + goods(x + len, y + 0.25, 0, "vase", 0.5),
  });

const fudgeShop = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#f6e3c4",
    roof: "#6e4a32",
    sign: "fudge",
    awning: ["#8a5a3c", "#f4c6d6"],
    side: (x, y, k) => cauldron(x, y, k, "#7a4b32"),
    yard: onTable(["fudge", "fudge"]),
  });

const yogurtMaker = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#ffffff",
    roof: "#8fc6e8",
    sign: "yogurt",
    side: (x, y, k) => churn(x - 0.1, y, k * 1.2) + churn(x + 0.15, y + 0.15, k * 1.2),
    yard: onTable(["yogurt", "yogurt"]),
  });

const stewPot = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#e9d3b0",
    roof: "#8a6a3a",
    sign: "stew",
    front: 1.0,
    side: (x, y, k) => barrel(x, y, k),
    yard: (x, y, len, k) => campPot(x + len * 0.3, y + 0.45, k * 1.1),
  });

const cupcakeMaker = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#fde6ee",
    roof: "#7cc4a6",
    sign: "cupcake",
    topper: "cupcake",
    side: (x, y, k) => brickOven(x, y, k * 0.9, "#f2b7c8", "#e58aa8"),
    yard: onTable(["cupcake", "cupcake"]),
  });

const perfumerie = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#f1e6f6",
    roof: "#8c5a9a",
    sign: "perfume",
    topper: "perfume",
    roofKind: "hip",
    rise: 0.4,
    side: (x, y, k) => flowerBed(x - 0.2 * k, y - 0.25 * k, 0.4 * k, 0.6 * k, ["#b77bd8", "#f49ac1"]),
    yard: (x, y, _len, k) => flasks(x, y, ["#f49ac1", "#b77bd8", "#f2c94c"], k * 1.3),
  });

const waffleMaker = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#fff1c2",
    roof: "#a8703c",
    sign: "waffle",
    awning: ["#a8703c", "#fff1c2"],
    side: (x, y, k) => waffleIron(x - 0.2 * k, y - 0.15 * k, k * 1.1),
    yard: onTable(["waffle", "waffle"]),
  });

const porridgeBar = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#f4ead8",
    roof: "#c98a4a",
    sign: "porridge",
    chimney: true,
    side: (x, y, k) => cauldron(x, y, k, "#efe0bf"),
    yard: onTable(["porridge", "porridge"]),
  });

const milkshakeBar = (w: number, d: number) =>
  workshop(w, d, {
    wall: "#e2f4f6",
    roof: "#f08aa8",
    sign: "milkshake",
    topper: "milkshake",
    roofKind: "hip",
    rise: 0.35,
    awning: ["#f08aa8", "#ffffff"],
    yard: cafe("milkshake", "#f4c6d6"),
  });

// ---------------------------------------------------------------- lookup

type Builder = (w: number, d: number) => Model;

const BUILDERS: Record<string, Builder> = {
  chicken_coop: chickenCoop,
  cow_pasture: cowPasture,
  pig_pen: pigPen,
  sheep_pasture: (w, d) => sheepPasture(w, d),
  lamb_pasture: (w, d) => sheepPasture(w, d, true),
  goat_yard: goatYard,
  beehive_tree: beehiveTree,
  squirrel_house: squirrelHouse,
  feed_mill: feedMill,
  bakery,
  dairy,
  sugar_mill: sugarMill,
  popcorn_pot: popcornPot,
  bbq_grill: bbqGrill,
  smelter,
  ice_cream_maker: iceCreamMaker,
  hot_dog_stand: hotDogStand,
  pie_oven: pieOven,
  loom,
  sewing_machine: sewingMachine,
  cake_oven: cakeOven,
  juice_press: juicePress,
  doner_kebab_stand: donerStand,
  jam_maker: jamMaker,
  jeweler,
  honey_extractor: honeyExtractor,
  coffee_kiosk: coffeeKiosk,
  soup_kitchen: soupKitchen,
  candle_maker: candleMaker,
  flower_shop: flowerShop,
  candy_machine: candyMachine,
  sauce_maker: sauceMaker,
  sushi_bar: sushiBar,
  salad_bar: saladBar,
  sandwich_bar: sandwichBar,
  smoothie_mixer: smoothieMixer,
  pasta_maker: pastaMaker,
  essential_oils_lab: essentialOilsLab,
  wok_kitchen: wokKitchen,
  hat_maker: hatMaker,
  pasta_kitchen: pastaKitchen,
  donut_maker: donutMaker,
  omelet_station: omeletStation,
  taco_kitchen: tacoKitchen,
  tea_stand: teaStand,
  fondue_pot: fonduePot,
  bath_kiosk: bathKiosk,
  deep_fryer: deepFryer,
  preservation_station: preservationStation,
  pottery_studio: potteryStudio,
  fudge_shop: fudgeShop,
  yogurt_maker: yogurtMaker,
  stew_pot: stewPot,
  cupcake_maker: cupcakeMaker,
  perfumerie,
  waffle_maker: waffleMaker,
  porridge_bar: porridgeBar,
  milkshake_bar: milkshakeBar,
  barn,
  silo,
  ...ORCHARD,
  ...FIXTURES,
};

/** The default footprint of a model, for a standalone render (Farmjaim). */
export const DEFAULT_SIZE: Record<string, [number, number]> = {
  chicken_coop: [3, 3],
  cow_pasture: [4, 4],
  pig_pen: [4, 4],
  sheep_pasture: [4, 4],
  lamb_pasture: [4, 4],
  goat_yard: [3, 3],
  beehive_tree: [2, 2],
  squirrel_house: [2, 2],
  feed_mill: [3, 3],
  bakery: [3, 3],
  dairy: [4, 4],
  ice_cream_maker: [3, 2],
  pie_oven: [3, 3],
  cake_oven: [3, 3],
  sauce_maker: [3, 3],
  salad_bar: [3, 3],
  sandwich_bar: [3, 3],
  barn: [3, 3],
  silo: [2, 2],
  ...ORCHARD_SIZE,
  ...FIXTURE_SIZE,
};

export const modelIds = () => Object.keys(BUILDERS);

/** The model of an item on a w x d footprint, or null if there is none. */
export function modelFor(id: string, w: number, d: number): Model | null {
  const b = BUILDERS[id];
  return b ? b(w, d) : null;
}

/** A whole SVG document of one model (for a standalone picture). */
export function modelSvg(id: string, w?: number, d?: number, px = 160): string | null {
  const [dw, dd] = DEFAULT_SIZE[id] ?? [2, 2];
  const W = w ?? dw;
  const D = d ?? dd;
  const m = modelFor(id, W, D);
  if (!m) return null;
  const x0 = -D * S - 8;
  const x1 = W * S + 8;
  // room above the model for smoke and steam
  const y0 = -m.h * S - 26;
  const y1 = ((W + D) * S) / 2 + 8;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" width="${px}" height="${Math.round((px * (y1 - y0)) / (x1 - x0))}">${m.svg}</svg>`;
}
