// Field, fruit trees and bushes. Each one shows its own crop, so a tree is
// recognised by its fruit and not only by a label.
import type { Model } from "./models.ts";
import { blob, edge, ground, line, shade, sprite, tufts } from "./kit.ts";

/** A round leafy tree crown made of overlapping circles (screen space, centre at 0, 0). */
export const crown = (r: number, color: string) => {
  const c = [
    [-r * 0.55, r * 0.1, r * 0.62],
    [r * 0.55, r * 0.1, r * 0.62],
    [0, -r * 0.35, r * 0.7],
    [-r * 0.2, r * 0.35, r * 0.6],
    [r * 0.25, r * 0.3, r * 0.6],
  ];
  return (
    c
      .map(
        ([x, y, rr]) =>
          `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="${color}" stroke="${edge(color)}" stroke-width="1.1"/>`,
      )
      .join("") +
    c
      .map(
        ([x, y, rr]) =>
          `<circle cx="${(x - rr * 0.25).toFixed(1)}" cy="${(y - rr * 0.3).toFixed(1)}" r="${(rr * 0.4).toFixed(1)}" fill="${shade(color, 0.18)}"/>`,
      )
      .join("")
  );
};

/** A slightly curved trunk standing on (0, 0), h units tall. */
export const trunk = (h: number, color = "#9c6b43", wd = 4) =>
  `<path d="M${-wd} 0 Q${-wd + 1} ${-h / 2} ${-wd + 1} ${-h} H${wd - 1} Q${wd - 1} ${-h / 2} ${wd} 0 Q0 2 ${-wd} 0 Z" fill="${color}" stroke="${edge(color)}" stroke-width="1"/>`;

const f1 = (n: number) => n.toFixed(1);

// ---------------------------------------------------------------- fruit shapes (screen space, centre 0, 0)

type Fruit = (x: number, y: number) => string;

const round =
  (color: string, r = 3.2, leaf = true): Fruit =>
  (x, y) =>
    `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${color}" stroke="${edge(color)}" stroke-width="0.8"/>` +
    `<circle cx="${f1(x - r * 0.35)}" cy="${f1(y - r * 0.35)}" r="${f1(r * 0.35)}" fill="#ffffff" fill-opacity="0.55"/>` +
    (leaf ? `<path d="M${f1(x)} ${f1(y - r)} q2 -3 4 -2 q-2 2 -4 2 Z" fill="#5f9e3c"/>` : "");

const oval =
  (color: string, rx = 2.6, ry = 3.6): Fruit =>
  (x, y) =>
    `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${rx}" ry="${ry}" fill="${color}" stroke="${edge(color)}" stroke-width="0.8"/>` +
    `<ellipse cx="${f1(x - rx * 0.35)}" cy="${f1(y - ry * 0.35)}" rx="${f1(rx * 0.3)}" ry="${f1(ry * 0.3)}" fill="#ffffff" fill-opacity="0.5"/>`;

/** Two cherries on one stalk. */
const cherries: Fruit = (x, y) =>
  `<path d="M${f1(x - 2.5)} ${f1(y)} Q${f1(x)} ${f1(y - 7)} ${f1(x + 1)} ${f1(y - 7)} Q${f1(x + 1.5)} ${f1(y - 4)} ${f1(x + 2.5)} ${f1(y + 1)}" fill="none" stroke="#5f7a2c" stroke-width="0.9"/>` +
  round("#d0213f", 2.6, false)(x - 2.5, y + 1) +
  round("#d0213f", 2.6, false)(x + 2.5, y + 2);

/** A pomegranate: a round fruit with a small crown. */
const pomegranate: Fruit = (x, y) =>
  round("#c8323a", 3.6, false)(x, y) +
  `<path d="M${f1(x - 1.6)} ${f1(y - 3.2)} l0.6 -2 l1 1.2 l1 -1.2 l0.6 2 Z" fill="#a52832"/>`;

/** A mango: an oval with a red blush. */
const mango: Fruit = (x, y) =>
  `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="3.2" ry="4.2" transform="rotate(-20 ${f1(x)} ${f1(y)})" fill="#f6b23a" stroke="#c98a1f" stroke-width="0.8"/>` +
  `<ellipse cx="${f1(x - 1)}" cy="${f1(y - 1.2)}" rx="1.8" ry="2.2" fill="#ef6b4a" fill-opacity="0.7"/>`;

/** A cacao pod hanging on the trunk. */
const cacaoPod: Fruit = (x, y) =>
  `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="2.8" ry="4.6" fill="#d98a32" stroke="#9c5a1c" stroke-width="0.8"/>` +
  `<path d="M${f1(x)} ${f1(y - 4)} V${f1(y + 4)} M${f1(x - 1.6)} ${f1(y - 3)} Q${f1(x - 2.2)} ${f1(y)} ${f1(x - 1.6)} ${f1(y + 3)}" fill="none" stroke="#a8641f" stroke-width="0.6"/>`;

// ---------------------------------------------------------------- trees

interface TreeSpec {
  leaves: string;
  fruit: Fruit;
  /** Fruit spots as fractions of the crown radius. */
  spots?: [number, number][];
  r?: number;
  bark?: string;
  /** A narrower, taller crown (olive, lemon) or a wide one. */
  squash?: number;
}

const SPOTS: [number, number][] = [
  [-0.6, 0.15],
  [0.55, 0.25],
  [-0.1, -0.55],
  [0.3, -0.2],
  [-0.35, 0.55],
  [0.65, -0.3],
  [0.05, 0.4],
];

function fruitTree(sp: TreeSpec) {
  return (w: number, d: number): Model => {
    const r = sp.r ?? 17;
    const cx = w / 2;
    const cy = d / 2;
    const sq = sp.squash ?? 1;
    const fruits = (sp.spots ?? SPOTS).map(([u, v]) => sp.fruit(u * r, v * r * sq)).join("");
    const top = `<g transform="translate(0,${-r - 14})"><g transform="scale(1,${sq})">${crown(r, sp.leaves)}</g>${fruits}</g>`;
    return {
      svg:
        ground(0.06, 0.06, w - 0.12, d - 0.12, "#cfe3a0") +
        tufts(0.15, 0.15, w - 0.3, d - 0.3, "#a9cf80", 2) +
        blob(cx, cy, r * 1.35, r * 0.5) +
        sprite(cx, cy, 0, trunk(18, sp.bark) + top, 1.3),
      h: (1.3 * (r * (1 + sq) + 16)) / 32,
    };
  };
}

/** A palm with a curved ringed trunk; fruit hangs under the leaves. */
function palm(fruit: (x: number, y: number) => string) {
  return (w: number, d: number): Model => {
    const cx = w / 2;
    const cy = d / 2;
    const H = 40;
    const stem =
      `<path d="M-4 0 Q-6 ${-H / 2} 2 ${-H} H6 Q0 ${-H / 2} 3 0 Q0 2 -4 0 Z" fill="#b38552" stroke="#7d5a33" stroke-width="1"/>` +
      [0.2, 0.4, 0.6, 0.8]
        .map((t) => {
          const y = -H * t;
          const x = -1 - 2.2 * Math.sin(Math.PI * t) + 4 * t;
          return `<path d="M${f1(x - 4)} ${f1(y)} q4 2 8 0" fill="none" stroke="#8d6538" stroke-width="0.9"/>`;
        })
        .join("");
    const frond = (a: number, len: number, c: string) => {
      const rad = (a * Math.PI) / 180;
      const ex = Math.cos(rad) * len;
      const ey = Math.sin(rad) * len * 0.55 + 4;
      const mx = ex / 2;
      const my = Math.sin(rad) * len * 0.2 - 6;
      return (
        `<path d="M0 0 Q${f1(mx - 3)} ${f1(my - 4)} ${f1(ex)} ${f1(ey)} Q${f1(mx + 3)} ${f1(my + 3)} 0 0 Z" fill="${c}" stroke="${edge(c)}" stroke-width="0.9"/>` +
        `<path d="M0 0 Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}" fill="none" stroke="${edge(c)}" stroke-width="0.6"/>`
      );
    };
    const back = [200, 250, 290, 340].map((a) => frond(a, 22, "#5aa548")).join("");
    const front = [160, 20, 120, 60].map((a) => frond(a, 22, "#6fbd56")).join("");
    const head = `<g transform="translate(4,${-H})">${back}${fruit(0, 4)}${front}</g>`;
    return {
      svg:
        ground(0.06, 0.06, w - 0.12, d - 0.12, "#e3dca2") +
        tufts(0.15, 0.15, w - 0.3, d - 0.3, "#a9cf80", 2) +
        blob(cx, cy, 16, 6) +
        sprite(cx, cy, 0, stem + head, 1.2),
      h: 2.4,
    };
  };
}

const coconuts = (x: number, y: number) =>
  [
    [-3.5, 1],
    [3, 2],
    [0, 4.5],
  ]
    .map(
      ([dx, dy]) =>
        `<circle cx="${f1(x + dx)}" cy="${f1(y + dy)}" r="3.4" fill="#8a5a30" stroke="#5e3b1c" stroke-width="0.8"/><circle cx="${f1(x + dx - 1)}" cy="${f1(y + dy - 1)}" r="1" fill="#b07b47"/>`,
    )
    .join("");

const bananas = (x: number, y: number) =>
  `<path d="M${f1(x)} ${f1(y - 2)} V${f1(y + 10)}" stroke="#7d6a2e" stroke-width="1.4"/>` +
  [0, 3, 6]
    .map(
      (dy) =>
        `<path d="M${f1(x - 6)} ${f1(y + dy)} Q${f1(x - 5)} ${f1(y + dy + 5)} ${f1(x)} ${f1(y + dy + 3)} Q${f1(x + 5)} ${f1(y + dy + 5)} ${f1(x + 6)} ${f1(y + dy)} Q${f1(x)} ${f1(y + dy + 2)} ${f1(x - 6)} ${f1(y + dy)} Z" fill="#f4d23c" stroke="#c4a11e" stroke-width="0.7"/>`,
    )
    .join("");

/** A cacao tree: pods grow straight on the trunk and the thick branches. */
function cacaoTree(w: number, d: number): Model {
  const cx = w / 2;
  const cy = d / 2;
  const r = 16;
  const top = `<g transform="translate(0,-34)">${crown(r, "#4f9a4a")}</g>`;
  const pods = cacaoPod(-5, -10) + cacaoPod(5, -15) + cacaoPod(-3, -22);
  return {
    svg:
      ground(0.06, 0.06, w - 0.12, d - 0.12, "#cfe3a0") +
      blob(cx, cy, 17, 6.5) +
      sprite(cx, cy, 0, trunk(26, "#8a6040", 5) + top + pods, 1.25),
    h: 2.2,
  };
}

const TREES: Record<string, TreeSpec> = {
  apple_tree: { leaves: "#7fc25c", fruit: round("#e0483a") },
  cherry_tree: { leaves: "#86c46a", fruit: cherries, spots: SPOTS.slice(0, 5) },
  olive_tree: {
    leaves: "#9db37a",
    fruit: oval("#59613a", 1.8, 2.4),
    spots: [...SPOTS, [-0.7, -0.3], [0.2, 0.7]],
    bark: "#8f8471",
    squash: 0.85,
  },
  lemon_tree: { leaves: "#6fb35a", fruit: oval("#f6d83a", 2.8, 3.6) },
  orange_tree: { leaves: "#5fa64e", fruit: round("#f39a2b", 3.4) },
  peach_tree: {
    leaves: "#8cc768",
    fruit: (x, y) =>
      round("#f8b08a", 3.4)(x, y) +
      `<circle cx="${f1(x + 1)}" cy="${f1(y + 0.8)}" r="1.6" fill="#ef7a6a" fill-opacity="0.6"/>`,
  },
  plum_tree: { leaves: "#72b25a", fruit: oval("#7a3e8e", 2.8, 3.4) },
  mango_tree: { leaves: "#3f8f4a", fruit: mango, spots: SPOTS.slice(0, 5), r: 18 },
  guava_tree: { leaves: "#7cbc5a", fruit: round("#c7dd62", 3.4) },
  pomegranate_tree: { leaves: "#7aa84e", fruit: pomegranate, spots: SPOTS.slice(0, 5) },
};

// ---------------------------------------------------------------- bushes

/** A low round bush made of a few lumps (screen space, base at 0, 0). */
const lumps = (color: string, rx = 14) =>
  [
    [-rx * 0.45, -6, rx * 0.55],
    [rx * 0.45, -6, rx * 0.55],
    [0, -11, rx * 0.6],
    [0, -4, rx * 0.55],
  ]
    .map(
      ([x, y, r]) =>
        `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${color}" stroke="${edge(color)}" stroke-width="1"/>` +
        `<circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.35)}" r="${f1(r * 0.35)}" fill="${shade(color, 0.16)}"/>`,
    )
    .join("");

const BUSH_SPOTS: [number, number][] = [
  [-8, -8],
  [7, -9],
  [-1, -15],
  [2, -4],
  [-6, -2],
  [9, -3],
];

function bush(leaves: string, fruit: Fruit, spots = BUSH_SPOTS, soil = "#cfe3a0") {
  return (w: number, d: number): Model => {
    const cx = w / 2;
    const cy = d / 2;
    return {
      svg:
        ground(0.06, 0.06, w - 0.12, d - 0.12, soil) +
        blob(cx, cy, 22, 8) +
        sprite(cx, cy, 0, lumps(leaves) + spots.map(([x, y]) => fruit(x, y)).join(""), 1.45),
      h: 1.2,
    };
  };
}

/** A berry cluster (raspberry, blackberry, blueberry). */
const berry =
  (color: string, r = 1.3): Fruit =>
  (x, y) =>
    [
      [0, 0],
      [-r * 1.4, r],
      [r * 1.4, r],
      [0, r * 2],
    ]
      .map(
        ([dx, dy]) =>
          `<circle cx="${f1(x + dx)}" cy="${f1(y + dy)}" r="${r}" fill="${color}" stroke="${edge(color)}" stroke-width="0.5"/>`,
      )
      .join("") + `<circle cx="${f1(x - 0.4)}" cy="${f1(y - 0.4)}" r="0.5" fill="#ffffff" fill-opacity="0.7"/>`;

/** Berry canes on a small wooden trellis along the longer side (raspberry, blackberry). */
function canes(leaves: string, fruit: Fruit) {
  return (w: number, d: number): Model => {
    const long = d >= w;
    const len = long ? d : w;
    const at = (t: number): [number, number] => (long ? [w / 2, t] : [t, d / 2]);
    let s = ground(0.06, 0.06, w - 0.12, d - 0.12, "#d8c79a");
    // soil ridge and trellis wire
    const [ax, ay] = at(0.25);
    const [bx, by] = at(len - 0.25);
    // the back post stands behind the bushes, the front one in front of them
    s += line([ax, ay, 0], [ax, ay, 0.72], "#a47a4c", 2);
    s += line([ax, ay, 0.42], [bx, by, 0.42], "#8a6a45", 1);
    s += line([ax, ay, 0.64], [bx, by, 0.64], "#8a6a45", 1);
    const n = Math.max(2, Math.round(len * 1.5));
    for (let k = 0; k < n; k++) {
      const [x, y] = at(0.3 + ((len - 0.6) * k) / (n - 1));
      s += blob(x, y, 11, 4);
      s += sprite(x, y, 0, lumps(leaves, 11) + fruit(-5, -9) + fruit(4, -12) + fruit(1, -3), 0.95);
    }
    s += line([bx, by, 0], [bx, by, 0.72], "#a47a4c", 2);
    return { svg: s, h: 1.0 };
  };
}

/** Nectar bush: a bush full of bright flowers. */
const blossom: Fruit = (x, y) =>
  [0, 72, 144, 216, 288]
    .map((a) => {
      const r = (a * Math.PI) / 180;
      return `<circle cx="${f1(x + Math.cos(r) * 2.1)}" cy="${f1(y + Math.sin(r) * 2.1)}" r="1.7" fill="#f29ac4" stroke="#d06a9c" stroke-width="0.4"/>`;
    })
    .join("") + `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.3" fill="#ffd34a"/>`;

/** Coffee berries: small red and green beads in pairs. */
const coffeeBerries: Fruit = (x, y) =>
  `<circle cx="${f1(x - 1.4)}" cy="${f1(y)}" r="1.6" fill="#c8302c" stroke="#8e1f1c" stroke-width="0.5"/>` +
  `<circle cx="${f1(x + 1.4)}" cy="${f1(y + 0.4)}" r="1.6" fill="#e0573a" stroke="#8e1f1c" stroke-width="0.5"/>` +
  `<circle cx="${f1(x)}" cy="${f1(y + 2)}" r="1.4" fill="#8fb34a" stroke="#5f7a2c" stroke-width="0.5"/>`;

/** Peanut plant: low clover-like leaves with pods lying on the soil. */
function peanutBush(w: number, d: number): Model {
  const cx = w / 2;
  const cy = d / 2;
  const leaf = (x: number, y: number) =>
    [-1, 1]
      .map(
        (sx) =>
          `<ellipse cx="${f1(x + sx * 2.6)}" cy="${f1(y)}" rx="3" ry="2" fill="#7cbf5a" stroke="#4f8a35" stroke-width="0.6"/>`,
      )
      .join("");
  const pod = (x: number, y: number) =>
    `<path d="M${f1(x - 4)} ${f1(y)} q0 -3 3 -2.4 q1 0.6 2 0 q3 -0.6 3 2.4 q0 3 -3 2.4 q-1 -0.6 -2 0 q-3 0.6 -3 -2.4 Z" fill="#e2c28a" stroke="#a8844c" stroke-width="0.7"/>`;
  const plant =
    `<path d="M-10 -2 Q-4 -12 0 -14 M10 -2 Q4 -12 0 -14 M0 0 V-14" fill="none" stroke="#5f9e3c" stroke-width="1.2"/>` +
    leaf(-9, -6) +
    leaf(9, -6) +
    leaf(0, -15) +
    leaf(-5, -11) +
    leaf(5, -11);
  return {
    svg:
      ground(0.06, 0.06, w - 0.12, d - 0.12, "#d8c79a") +
      line([0.2, 0.5, 0], [0.8, 0.5, 0], "#b9a372", 1.2) +
      blob(cx, cy, 14, 5) +
      sprite(cx, cy, 0, plant + pod(-8, 3) + pod(7, 4), 1.4),
    h: 0.7,
  };
}

// ---------------------------------------------------------------- field

/** A tilled field with furrows and young sprouts. */
export function field(w: number, d: number): Model {
  let s = ground(0.05, 0.05, w - 0.1, d - 0.1, "#b98a5a");
  for (let k = 1; k < 4; k++) {
    const t = 0.05 + ((w - 0.1) * k) / 4;
    s += line([t, 0.12, 0], [t, d - 0.12, 0], "#9c6f43", 1.6);
  }
  const sprout = `<path d="M0 0 V-5 M0 -4 q-4 -3 -5 0 q3 1 5 0 M0 -5 q4 -4 5 -1 q-3 2 -5 1" fill="#7fc25c" stroke="#4f8a35" stroke-width="0.8"/>`;
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const x = 0.05 + ((w - 0.1) * (i + 0.5)) / 4;
      const y = 0.2 + ((d - 0.4) * (j + 0.5)) / 3;
      s += sprite(x, y, 0, sprout, 0.75);
    }
  return { svg: s, h: 0.3 };
}

// ---------------------------------------------------------------- registry

type Builder = (w: number, d: number) => Model;

export const ORCHARD: Record<string, Builder> = {
  field,
  ...Object.fromEntries(Object.entries(TREES).map(([id, sp]) => [id, fruitTree(sp)])),
  cacao_tree: cacaoTree,
  banana_tree: palm(bananas),
  coconut_tree: palm(coconuts),
  raspberry_bush: canes("#6fae4f", berry("#e8456b")),
  blackberry_bush: canes("#5d9a48", berry("#3b2a4a")),
  blueberry_bush: bush("#5f9e56", berry("#4a6fd1", 1.4)),
  nectar_bush: bush("#6aad55", blossom),
  coffee_bush: bush("#3f8048", coffeeBerries),
  peanut_bush: peanutBush,
};

export const ORCHARD_SIZE: Record<string, [number, number]> = {
  field: [1, 1],
  raspberry_bush: [1, 2],
  blackberry_bush: [1, 2],
};
