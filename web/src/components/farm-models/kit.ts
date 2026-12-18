// Building blocks of the farm models: isometric projection, colours and soft shapes.
// Every model is drawn in its own frame: tile (x, y) at height z maps to the screen point
// P(x, y, z); one tile is S units wide along each axis. FarmView scales a model by 1/S.
// Style: soft fills, an outline in a darker shade of the same colour, rounded joins, no black.

export const S = 32;

export type V3 = [number, number, number];

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Screen point of a tile point (x, y) at height z (in tiles). */
export function P(x: number, y: number, z = 0): [number, number] {
  return [r1((x - y) * S), r1(((x + y) * S) / 2 - z * S)];
}

const pts = (a: V3[]) => a.map(([x, y, z]) => P(x, y, z).join(",")).join(" ");

/** A colour mixed towards black (k < 0) or white (k > 0); k in -1..1. */
export function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k));
  return "#" + ch.map((v) => v.toString(16).padStart(2, "0")).join("");
}

/** The outline colour of a fill: the same hue, darker. */
export const edge = (hex: string) => shade(hex, -0.32);

export function poly(points: V3[], fill: string, stroke = edge(fill), width = 1.1): string {
  return `<polygon points="${pts(points)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
}

export function line(a: V3, b: V3, stroke: string, width = 1.2): string {
  const [x1, y1] = P(...a);
  const [x2, y2] = P(...b);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;
}

/** A soft ground shadow under a footprint. */
export function shadow(x: number, y: number, w: number, d: number): string {
  const o = 0.12;
  return `<polygon points="${pts([
    [x + o, y + o, 0],
    [x + w + 0.3, y + o, 0],
    [x + w + 0.3, y + d + 0.3, 0],
    [x + o, y + d + 0.3, 0],
  ])}" fill="#3c5028" fill-opacity="0.16"/>`;
}

/** A flat diamond on the ground (or at height z). */
export function ground(x: number, y: number, w: number, d: number, fill: string, z = 0, stroke = edge(fill)): string {
  return poly(
    [
      [x, y, z],
      [x + w, y, z],
      [x + w, y + d, z],
      [x, y + d, z],
    ],
    fill,
    stroke,
  );
}

/** A box: the two front walls and the top. Light comes from the upper left. */
export function box(x: number, y: number, w: number, d: number, h: number, color: string, z = 0, top = true): string {
  const X = x + w;
  const Y = y + d;
  const z1 = z + h;
  let s =
    poly(
      [
        [x, Y, z],
        [X, Y, z],
        [X, Y, z1],
        [x, Y, z1],
      ],
      shade(color, -0.04),
    ) +
    poly(
      [
        [X, y, z],
        [X, Y, z],
        [X, Y, z1],
        [X, y, z1],
      ],
      shade(color, -0.16),
    );
  if (top)
    s += poly(
      [
        [x, y, z1],
        [X, y, z1],
        [X, Y, z1],
        [x, Y, z1],
      ],
      shade(color, 0.12),
    );
  return s;
}

/**
 * A gable roof on a box top at height z. `ridge` "x": the ridge runs along x, the gable
 * triangle shows on the right wall (which the caller draws as a pentagon with `gableWall`).
 */
export function gableRoof(
  x: number,
  y: number,
  w: number,
  d: number,
  z: number,
  rise: number,
  color: string,
  ridge: "x" | "y" = "x",
  o = 0.16,
): string {
  const X = x + w;
  const Y = y + d;
  const back = shade(color, -0.14);
  const tiles = shade(color, 0.22);
  let s = "";
  if (ridge === "x") {
    const m = y + d / 2;
    s += poly(
      [
        [x - o, y - o, z - 0.08],
        [X + o, y - o, z - 0.08],
        [X + o, m, z + rise],
        [x - o, m, z + rise],
      ],
      back,
    );
    s += poly(
      [
        [x - o, Y + o, z - 0.08],
        [X + o, Y + o, z - 0.08],
        [X + o, m, z + rise],
        [x - o, m, z + rise],
      ],
      color,
    );
    for (let k = 1; k < 4; k++) {
      const t = k / 4;
      const yy = m + (d / 2 + o) * t;
      const zz = z + rise - (rise + 0.08) * t;
      s += line([x - o + 0.05, yy, zz], [X + o - 0.05, yy, zz], tiles, 1.4);
    }
    s += line([x - o, m, z + rise], [X + o, m, z + rise], shade(color, -0.25), 1.6);
  } else {
    const m = x + w / 2;
    s += poly(
      [
        [x - o, y - o, z - 0.08],
        [x - o, Y + o, z - 0.08],
        [m, Y + o, z + rise],
        [m, y - o, z + rise],
      ],
      back,
    );
    s += poly(
      [
        [X + o, y - o, z - 0.08],
        [X + o, Y + o, z - 0.08],
        [m, Y + o, z + rise],
        [m, y - o, z + rise],
      ],
      shade(color, -0.08),
    );
    for (let k = 1; k < 4; k++) {
      const t = k / 4;
      const xx = m + (w / 2 + o) * t;
      const zz = z + rise - (rise + 0.08) * t;
      s += line([xx, y - o + 0.05, zz], [xx, Y + o - 0.05, zz], tiles, 1.4);
    }
    s += line([m, y - o, z + rise], [m, Y + o, z + rise], shade(color, -0.25), 1.6);
  }
  return s;
}

/** A house body under a gable roof: front-left wall, right wall with the gable triangle. */
export function gableWalls(
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  rise: number,
  color: string,
  ridge: "x" | "y" = "x",
): string {
  const X = x + w;
  const Y = y + d;
  if (ridge === "x")
    return (
      poly(
        [
          [x, Y, 0],
          [X, Y, 0],
          [X, Y, h],
          [x, Y, h],
        ],
        shade(color, -0.04),
      ) +
      poly(
        [
          [X, y, 0],
          [X, Y, 0],
          [X, Y, h],
          [X, y + d / 2, h + rise],
          [X, y, h],
        ],
        shade(color, -0.16),
      )
    );
  return (
    poly(
      [
        [x, Y, 0],
        [X, Y, 0],
        [X, Y, h],
        [x + w / 2, Y, h + rise],
        [x, Y, h],
      ],
      shade(color, -0.04),
    ) +
    poly(
      [
        [X, y, 0],
        [X, Y, 0],
        [X, Y, h],
        [X, y, h],
      ],
      shade(color, -0.16),
    )
  );
}

/** A four-sided (hip) roof over a box top at height z. */
export function hipRoof(
  x: number,
  y: number,
  w: number,
  d: number,
  z: number,
  rise: number,
  color: string,
  o = 0.14,
): string {
  const X = x + w + o;
  const Y = y + d + o;
  const x0 = x - o;
  const y0 = y - o;
  const z0 = z - 0.06;
  const inset = Math.min(w, d) / 2;
  const a: V3 = [x + inset, y + inset, z + rise];
  const b: V3 = [x + w - inset, y + d - inset, z + rise];
  return (
    poly([[x0, y0, z0], [X, y0, z0], b, a], shade(color, -0.12)) +
    poly([[x0, y0, z0], [x0, Y, z0], b, a], shade(color, -0.12)) +
    poly([[x0, Y, z0], [X, Y, z0], b, a], color) +
    poly([[X, y0, z0], [X, Y, z0], b, a], shade(color, -0.1))
  );
}

/** A rectangle on a wall. Face "L": the front-left wall (y = at); "R": the right wall (x = at). */
export function onWall(
  face: "L" | "R",
  at: number,
  a0: number,
  a1: number,
  z0: number,
  z1: number,
  fill: string,
  stroke = edge(fill),
  width = 1.1,
): string {
  const q: V3[] =
    face === "L"
      ? [
          [a0, at, z0],
          [a1, at, z0],
          [a1, at, z1],
          [a0, at, z1],
        ]
      : [
          [at, a0, z0],
          [at, a1, z0],
          [at, a1, z1],
          [at, a0, z1],
        ];
  return poly(q, fill, stroke, width);
}

/** A window with a white frame and a cross bar. */
export function windowOn(face: "L" | "R", at: number, c: number, z: number, wdt = 0.42, hgt = 0.42): string {
  const a0 = c - wdt / 2;
  const a1 = c + wdt / 2;
  const mid = (z + z + hgt) / 2;
  const glass = onWall(face, at, a0, a1, z, z + hgt, "#bfe3f2", "#ffffff", 2.2);
  const bar =
    face === "L"
      ? line([c, at, z], [c, at, z + hgt], "#ffffff", 1.2) + line([a0, at, mid], [a1, at, mid], "#ffffff", 1.2)
      : line([at, c, z], [at, c, z + hgt], "#ffffff", 1.2) + line([at, a0, mid], [at, a1, mid], "#ffffff", 1.2);
  return glass + bar;
}

/** A door with a knob, standing on the ground. */
export function doorOn(face: "L" | "R", at: number, c: number, hgt = 0.62, wdt = 0.4, color = "#a8714a"): string {
  const a0 = c - wdt / 2;
  const a1 = c + wdt / 2;
  const knob = face === "L" ? P(a1 - 0.08, at, hgt * 0.48) : P(at, a1 - 0.08, hgt * 0.48);
  return onWall(face, at, a0, a1, 0, hgt, color) + `<circle cx="${knob[0]}" cy="${knob[1]}" r="1.6" fill="#f2d27a"/>`;
}

/** A striped awning sloping out of a wall. */
export function awning(
  face: "L" | "R",
  at: number,
  a0: number,
  a1: number,
  z: number,
  colors: [string, string],
  out = 0.42,
  drop = 0.28,
): string {
  const n = Math.max(3, Math.round((a1 - a0) / 0.22));
  let s = "";
  for (let i = 0; i < n; i++) {
    const p = a0 + ((a1 - a0) * i) / n;
    const q = a0 + ((a1 - a0) * (i + 1)) / n;
    const col = colors[i % 2];
    const quad: V3[] =
      face === "L"
        ? [
            [p, at, z],
            [q, at, z],
            [q, at + out, z - drop],
            [p, at + out, z - drop],
          ]
        : [
            [at, p, z],
            [at, q, z],
            [at + out, q, z - drop],
            [at + out, p, z - drop],
          ];
    s += poly(quad, col, edge(colors[0]), 0.9);
    // scalloped edge
    const c = face === "L" ? P((p + q) / 2, at + out, z - drop) : P(at + out, (p + q) / 2, z - drop);
    s += `<circle cx="${c[0]}" cy="${c[1] + 1}" r="${r1((((q - p) * S) / 2) * 0.9)}" fill="${col}" stroke="${edge(colors[0])}" stroke-width="0.9"/>`;
  }
  return s;
}

/** An upright cylinder (tank, silo, barrel) standing at height z. */
export function cylinder(cx: number, cy: number, r: number, z: number, h: number, color: string, cap = true): string {
  const [bx, by] = P(cx, cy, z);
  const [, ty] = P(cx, cy, z + h);
  const rx = r1(r * S * Math.SQRT2);
  const ry = r1(rx / 2);
  const side = shade(color, -0.1);
  const lit = shade(color, 0.25);
  let s = `<path d="M${bx - rx} ${ty} V${by} A${rx} ${ry} 0 0 0 ${bx + rx} ${by} V${ty} Z" fill="${side}" stroke="${edge(color)}" stroke-width="1.1"/>`;
  // Keep the highlight inside the wall: its round caps must not cross the lid or the base.
  const hw = r1(rx * 0.22);
  const y0 = r1(ty + ry * 0.85 + hw);
  const y1 = r1(by + ry * 0.83 - hw);
  if (y1 > y0)
    s += `<path d="M${r1(bx - rx * 0.55)} ${y0} V${y1}" stroke="${lit}" stroke-width="${hw}" stroke-linecap="round" opacity="0.7"/>`;
  if (cap)
    s += `<ellipse cx="${bx}" cy="${ty}" rx="${rx}" ry="${ry}" fill="${shade(color, 0.12)}" stroke="${edge(color)}" stroke-width="1.1"/>`;
  return s;
}

/** A dome (half sphere) on top of a cylinder at height z. */
export function dome(cx: number, cy: number, r: number, z: number, color: string, k = 1): string {
  const [bx, by] = P(cx, cy, z);
  const rx = r1(r * S * Math.SQRT2);
  const ry = r1(rx / 2);
  const hgt = r1(rx * k);
  return `<path d="M${bx - rx} ${by} A${rx} ${ry} 0 0 0 ${bx + rx} ${by} C${bx + rx} ${by - hgt * 1.25} ${bx - rx} ${by - hgt * 1.25} ${bx - rx} ${by} Z" fill="${color}" stroke="${edge(color)}" stroke-width="1.1"/>`;
}

/** A cone (tree top, tower roof) whose base sits at height z. */
export function cone(cx: number, cy: number, r: number, z: number, h: number, color: string): string {
  const [bx, by] = P(cx, cy, z);
  const [, ty] = P(cx, cy, z + h);
  const rx = r1(r * S * Math.SQRT2);
  const ry = r1(rx / 2);
  return `<path d="M${bx - rx} ${by} A${rx} ${ry} 0 0 0 ${bx + rx} ${by} L${bx} ${ty} Z" fill="${color}" stroke="${edge(color)}" stroke-width="1.1" stroke-linejoin="round"/>`;
}

/** A screen-space drawing (figure, sign, prop) placed with its origin on a tile point. */
export function sprite(x: number, y: number, z: number, svg: string, scale = 1, flip = false): string {
  const [sx, sy] = P(x, y, z);
  const sc = flip ? `${-scale},${scale}` : `${scale}`;
  return `<g transform="translate(${sx},${sy}) scale(${sc})">${svg}</g>`;
}

/** A soft round contact shadow under a figure. */
export function blob(x: number, y: number, rx = 14, ry = 5.5): string {
  const [sx, sy] = P(x, y);
  return `<ellipse cx="${sx}" cy="${sy}" rx="${rx}" ry="${ry}" fill="#3c5028" fill-opacity="0.2"/>`;
}

const RAIL = "#ecd6ab";
const POST = "#c49a62";

/** One fence side from a to b (ground points), posts and two rails. */
export function fenceSide(a: [number, number], b: [number, number], hgt = 0.6): string {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(2, Math.round(len * 1.5));
  let s = "";
  for (const z of [hgt * 0.42, hgt * 0.8])
    s +=
      line([a[0], a[1], z], [b[0], b[1], z], shade(RAIL, -0.18), 3.6) +
      line([a[0], a[1], z], [b[0], b[1], z], RAIL, 2.2);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    const [tx, ty] = P(x, y, hgt);
    s += line([x, y, 0], [x, y, hgt], shade(POST, -0.25), 4.6) + line([x, y, 0], [x, y, hgt], POST, 3);
    s += `<circle cx="${tx}" cy="${ty}" r="1.9" fill="${RAIL}"/>`;
  }
  return s;
}

/** The back two fence sides of a pen (drawn before what stands inside). */
export function fenceBack(x: number, y: number, w: number, d: number, i = 0.12): string {
  return fenceSide([x + i, y + i], [x + w - i, y + i]) + fenceSide([x + i, y + i], [x + i, y + d - i]);
}

/** The front two fence sides of a pen, with a gate gap on the left side. */
export function fenceFront(x: number, y: number, w: number, d: number, i = 0.12): string {
  const g0 = x + w * 0.38;
  const g1 = x + w * 0.62;
  const Y = y + d - i;
  // the gate: two tall posts and a white panel swung open into the pen
  const gp = (gx: number) =>
    line([gx, Y, 0], [gx, Y, 0.78], shade(POST, -0.3), 5.6) + line([gx, Y, 0], [gx, Y, 0.78], POST, 3.8);
  const hx = g1 - 0.04;
  const ex = g1 - 0.14;
  const ey = Y - (g1 - g0) * 0.85;
  let gate = "";
  for (const z of [0.18, 0.5])
    gate += line([hx, Y, z], [ex, ey, z], "#c9c2b4", 3.4) + line([hx, Y, z], [ex, ey, z], "#fbf8f1", 2);
  gate += line([hx, Y, 0.18], [ex, ey, 0.5], "#fbf8f1", 1.8) + line([ex, ey, 0.1], [ex, ey, 0.58], "#c9c2b4", 2.6);
  return (
    gate +
    fenceSide([x + i, Y], [g0, Y]) +
    fenceSide([g1, Y], [x + w - i, Y]) +
    fenceSide([x + w - i, y + i], [x + w - i, Y]) +
    gp(g0) +
    gp(g1)
  );
}

/** Small round tufts of grass, spread with a fixed pattern. */
export function tufts(x: number, y: number, w: number, d: number, color = "#9ccf74", n = 6): string {
  let s = "";
  for (let k = 0; k < n; k++) {
    const u = ((k * 0.618) % 1) * 0.8 + 0.1;
    const v = ((k * 0.382 + 0.27) % 1) * 0.8 + 0.1;
    const [sx, sy] = P(x + u * w, y + v * d);
    s += `<path d="M${sx - 4} ${sy} q1 -5 2 -1 q1 -6 2 0 q1 -5 2 1 Z" fill="${color}" stroke="${edge(color)}" stroke-width="0.7"/>`;
  }
  return s;
}

/** A round hanging sign with an emblem (a screen-space drawing of about 20 units). */
export function hangingSign(px: number, py: number, emblem: string, rim = "#c9a46a"): string {
  return (
    `<g transform="translate(${px},${py})">` +
    `<line x1="0" y1="-14" x2="0" y2="-9" stroke="${shade(rim, -0.3)}" stroke-width="1.2"/>` +
    `<circle r="11" fill="#fff8e6" stroke="${rim}" stroke-width="1.8"/>` +
    `<g transform="scale(0.8)">${emblem}</g></g>`
  );
}

/** A rising puff of smoke or steam above a point. */
export function smoke(x: number, y: number, z: number, color = "#ffffff"): string {
  const [sx, sy] = P(x, y, z);
  return (
    `<g fill="${color}" fill-opacity="0.85" stroke="#d6d6d6" stroke-width="0.8">` +
    `<circle cx="${sx + 2}" cy="${sy - 6}" r="4"/><circle cx="${sx + 6}" cy="${sy - 13}" r="5"/><circle cx="${sx + 3}" cy="${sy - 21}" r="5.5"/></g>`
  );
}
