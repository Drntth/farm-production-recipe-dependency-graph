// Animal figures for the pens: screen-space drawings, origin on the ground between the feet,
// facing right in a three-quarter view. Every animal has its full anatomy: four legs (the
// far pair a shade darker), two ears, two eyes, a nose or beak and a tail.

const st = (c: string, w = 1.1) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// A far leg stands a little higher (lift), as it is further back on the ground.
const leg = (x: number, top: number, w: number, fill: string, line: string, hoof: string, lift = 0) =>
  `<rect x="${x}" y="${top - lift}" width="${w}" height="${-top}" rx="${w / 2}" fill="${fill}" ${st(line, 1)}/>` +
  `<rect x="${x}" y="${-2.6 - lift}" width="${w}" height="2.6" rx="1" fill="${hoof}"/>`;

const eye = (x: number, y: number, r = 1.5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#2f2620"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.35}" fill="#ffffff"/>`;

export const cow = (() => {
  const W = "#fffdf8";
  const L = "#8f7f70";
  const S = "#6e4f3a";
  return (
    // far legs
    leg(-7, -13.5, 4.2, "#ebe6dc", L, "#5a4a3c", 1.4) +
    leg(9.5, -13.5, 4.2, "#ebe6dc", L, "#5a4a3c", 1.4) +
    // tail with a tuft
    `<path d="M-15 -22 Q-20 -18 -19 -9" fill="none" ${st(L, 1.4)}/><ellipse cx="-19" cy="-8" rx="2.2" ry="3" fill="${S}"/>` +
    // body, spots, udder
    `<rect x="-16" y="-27" width="31" height="16" rx="8" fill="${W}" ${st(L)}/>` +
    `<path d="M-9 -27 Q-11 -21 -6 -19 Q-1 -18 -2 -24 Q-3 -27 -5 -27 Z" fill="${S}"/>` +
    `<ellipse cx="5" cy="-15.5" rx="4" ry="2.6" fill="${S}"/>` +
    `<ellipse cx="0" cy="-10.5" rx="4" ry="2.4" fill="#f5b7b9" ${st("#d98f93", 0.8)}/>` +
    // near legs
    leg(-13.5, -13, 4.6, W, L, "#5a4a3c") +
    leg(3.5, -13, 4.6, W, L, "#5a4a3c") +
    // head: horns, ears, face, snout, eyes
    `<path d="M13 -35 Q12 -39 15 -39" fill="none" ${st("#d9b56a", 2.2)}/><path d="M23 -35 Q24 -39 21 -39" fill="none" ${st("#d9b56a", 2.2)}/>` +
    `<ellipse cx="9.5" cy="-31" rx="4" ry="2.2" fill="${W}" ${st(L)} transform="rotate(-20 9.5 -31)"/>` +
    `<ellipse cx="26.5" cy="-31" rx="4" ry="2.2" fill="${W}" ${st(L)} transform="rotate(20 26.5 -31)"/>` +
    `<ellipse cx="18" cy="-28" rx="7.5" ry="8.2" fill="${W}" ${st(L)}/>` +
    `<path d="M14 -34 Q18 -37 22 -34 Q19 -31 14 -34 Z" fill="${S}"/>` +
    `<ellipse cx="18" cy="-22.5" rx="6.2" ry="4.2" fill="#f6b9bb" ${st("#d98f93", 0.9)}/>` +
    `<ellipse cx="16" cy="-22.5" rx="0.9" ry="1.2" fill="#a2585e"/><ellipse cx="20" cy="-22.5" rx="0.9" ry="1.2" fill="#a2585e"/>` +
    eye(15, -29.5) +
    eye(21, -29.5)
  );
})();

export const pig = (() => {
  const B = "#f9c6cb";
  const L = "#d58b96";
  const D = "#eaa9b2";
  return (
    leg(-6.5, -8.5, 4, "#dc98a3", L, "#a5606c", 2) +
    leg(8.5, -8.5, 4, "#dc98a3", L, "#a5606c", 2) +
    `<path d="M-15 -17 q-5 -1 -4 -5 q1 -3 3 0 q1 3 -2 3" fill="none" ${st(L, 1.3)}/>` +
    `<ellipse cx="-1" cy="-15" rx="15" ry="9.5" fill="${B}" ${st(L)}/>` +
    leg(-12, -8, 4.4, B, L, "#b9707c") +
    leg(3, -8, 4.4, B, L, "#b9707c") +
    // head with both ears, raised with the body
    `<g transform="translate(0,-2)">` +
    `<path d="M7 -21 Q7 -28 9.5 -27.5 Q12 -26 12.5 -23 Z" fill="${D}" ${st(L)}/><path d="M16 -23 Q17 -26.5 19.5 -27.5 Q21 -27 20.5 -21 Z" fill="${D}" ${st(L)}/>` +
    `<circle cx="14" cy="-15.5" r="8.2" fill="${B}" ${st(L)}/>` +
    `<ellipse cx="16.5" cy="-12.5" rx="4.6" ry="3.4" fill="${D}" ${st(L, 1)}/>` +
    `<ellipse cx="15" cy="-12.5" rx="0.9" ry="1.3" fill="#a75a66"/><ellipse cx="18" cy="-12.5" rx="0.9" ry="1.3" fill="#a75a66"/>` +
    `<circle cx="9.5" cy="-13" r="1.6" fill="#f59aa8" fill-opacity="0.7"/>` +
    eye(11.5, -18) +
    eye(17.5, -18) +
    `</g>`
  );
})();

const woolBody = (fill: string, line: string) =>
  `<g fill="${fill}" ${st(line, 1)}>` +
  `<circle cx="-11" cy="-15" r="5.5"/><circle cx="-5" cy="-20" r="6.5"/><circle cx="3" cy="-20" r="6.5"/>` +
  `<circle cx="8" cy="-14" r="5.5"/><circle cx="-8" cy="-10" r="5.5"/><circle cx="1" cy="-10" r="6"/></g>` +
  `<ellipse cx="-2" cy="-15" rx="11" ry="6.5" fill="${fill}"/>`;

export const sheep = (() => {
  const F = "#5e5049";
  const W = "#fbfaf6";
  const L = "#c7beb1";
  return (
    leg(-5, -8.5, 3, "#7a6c64", F, "#2f2723", 2) +
    leg(8.5, -8.5, 3, "#7a6c64", F, "#2f2723", 2) +
    `<ellipse cx="-16.5" cy="-18" rx="2.4" ry="4" fill="${W}" ${st(L, 1)} transform="rotate(-35 -16.5 -18)"/>` +
    woolBody(W, L) +
    leg(-11, -8, 3.2, F, F, "#2f2723") +
    leg(2, -8, 3.2, F, F, "#2f2723") +
    `<ellipse cx="7.5" cy="-22" rx="4" ry="2" fill="${F}" transform="rotate(-25 7.5 -22)"/>` +
    `<ellipse cx="21.5" cy="-22" rx="4" ry="2" fill="${F}" transform="rotate(25 21.5 -22)"/>` +
    `<ellipse cx="14.5" cy="-18" rx="5.5" ry="6.8" fill="${F}"/>` +
    `<g fill="${W}" ${st(L, 0.9)}><circle cx="12" cy="-24.5" r="2.6"/><circle cx="16" cy="-25" r="2.8"/></g>` +
    `<circle cx="12.3" cy="-18.5" r="2" fill="#f3ede6"/><circle cx="16.7" cy="-18.5" r="2" fill="#f3ede6"/>` +
    eye(12.4, -18.4, 1.5) +
    eye(16.8, -18.4, 1.5) +
    `<ellipse cx="14.5" cy="-13.6" rx="1.6" ry="1" fill="#3b302b"/>`
  );
})();

export const lamb = (() => {
  const W = "#fff6e8";
  const L = "#d8c4a8";
  const F = "#f3dccb";
  const FL = "#c9a48c";
  return (
    `<g transform="scale(0.78)">` +
    leg(-5, -9.5, 3, "#d4b59e", FL, "#7a5c4a", 2) +
    leg(8.5, -9.5, 3, "#d4b59e", FL, "#7a5c4a", 2) +
    `<ellipse cx="-16.5" cy="-18" rx="2.4" ry="4" fill="${W}" ${st(L, 1)} transform="rotate(-35 -16.5 -18)"/>` +
    woolBody(W, L) +
    leg(-11, -9, 3.2, F, FL, "#8e6f5c") +
    leg(2, -9, 3.2, F, FL, "#8e6f5c") +
    `<ellipse cx="7.5" cy="-23" rx="4" ry="2.1" fill="#f4b7b5" ${st(FL, 0.9)} transform="rotate(-25 7.5 -23)"/>` +
    `<ellipse cx="21.5" cy="-23" rx="4" ry="2.1" fill="#f4b7b5" ${st(FL, 0.9)} transform="rotate(25 21.5 -23)"/>` +
    `<ellipse cx="14.5" cy="-19" rx="6" ry="6.8" fill="${F}" ${st(FL, 1)}/>` +
    `<g fill="${W}" ${st(L, 0.9)}><circle cx="12" cy="-25.5" r="2.6"/><circle cx="16.5" cy="-26" r="2.8"/></g>` +
    eye(12, -19.5, 1.7) +
    eye(17, -19.5, 1.7) +
    `<ellipse cx="14.5" cy="-14.6" rx="1.5" ry="1" fill="#c07f7a"/>` +
    `</g>`
  );
})();

export const goat = (() => {
  const B = "#d6ad7f";
  const L = "#9c7350";
  const W = "#f7f0e4";
  return (
    leg(-6.5, -13.5, 3.2, "#c39a6c", L, "#5c4330", 1.4) +
    leg(8.5, -13.5, 3.2, "#c39a6c", L, "#5c4330", 1.4) +
    `<ellipse cx="-14" cy="-27" rx="1.5" ry="2.8" fill="${B}" ${st(L, 0.9)} transform="rotate(-40 -14 -27)"/>` +
    `<rect x="-15" y="-27" width="27" height="15" rx="7" fill="${B}" ${st(L)}/>` +
    `<path d="M-11 -13 Q0 -10 9 -13" fill="none" ${st(W, 2.4)}/>` +
    leg(-12, -13, 3.6, B, L, "#5c4330") +
    leg(3, -13, 3.6, B, L, "#5c4330") +
    // horns sweeping back, both ears, face, beard
    `<path d="M12 -36 Q10 -42 4 -41" fill="none" ${st("#8d8173", 2.6)}/><path d="M18 -36 Q17 -43 11 -43" fill="none" ${st("#8d8173", 2.6)}/>` +
    `<ellipse cx="7.5" cy="-31" rx="4.4" ry="2" fill="${B}" ${st(L)} transform="rotate(15 7.5 -31)"/>` +
    `<ellipse cx="23.5" cy="-31" rx="4.4" ry="2" fill="${B}" ${st(L)} transform="rotate(-15 23.5 -31)"/>` +
    `<ellipse cx="15.5" cy="-28" rx="6.2" ry="8" fill="${B}" ${st(L)}/>` +
    `<path d="M13.5 -36 L15.5 -22 L17.5 -36 Z" fill="${W}"/>` +
    `<path d="M13 -21.5 Q15.5 -14 18 -21.5 Z" fill="${W}" ${st("#cfc4b4", 0.9)}/>` +
    eye(12.5, -29) +
    eye(18.5, -29) +
    `<ellipse cx="14.4" cy="-23.6" rx="0.8" ry="1" fill="#5c4330"/><ellipse cx="16.6" cy="-23.6" rx="0.8" ry="1" fill="#5c4330"/>`
  );
})();

export const hen = (() => {
  const W = "#ffffff";
  const L = "#bcae98";
  const O = "#f2a93b";
  return (
    // legs with three toes each
    `<path d="M-2 -4 V0 M-4 0 H0 M-2 0 L-0.5 0.8" ${st(O, 1.3)} fill="none"/>` +
    `<path d="M2.5 -4 V0 M0.5 0 H4.5 M2.5 0 L4 0.8" ${st(O, 1.3)} fill="none"/>` +
    // tail feathers
    `<path d="M-6 -9 Q-12 -14 -10 -19 Q-7 -16 -5 -13 Z" fill="${W}" ${st(L, 1)}/>` +
    `<ellipse cx="0" cy="-9" rx="8" ry="6.5" fill="${W}" ${st(L, 1)}/>` +
    `<path d="M-4 -10 Q0 -6 4 -10 Q1 -12 -4 -10 Z" fill="#f2ece2" ${st(L, 0.8)}/>` +
    // head: comb, beak, wattle, both eyes
    `<circle cx="6" cy="-16" r="5" fill="${W}" ${st(L, 1)}/>` +
    `<path d="M3 -20 q0 -3.5 2.2 -2 q1.2 -3 2.6 -0.2 q2 -2 2 1.2 Z" fill="#ec6a5a" ${st("#c9483b", 0.8)}/>` +
    `<path d="M10.5 -16.5 L14 -15.2 L10.5 -14 Z" fill="${O}" ${st("#d18a24", 0.7)}/>` +
    `<ellipse cx="10.2" cy="-12.6" rx="1.3" ry="1.8" fill="#ec6a5a"/>` +
    `<circle cx="5" cy="-16.5" r="1" fill="#2f2620"/><circle cx="8.8" cy="-16.5" r="1" fill="#2f2620"/>`
  );
})();

export const bee = (() =>
  `<ellipse cx="-1.5" cy="-6.5" rx="3" ry="2.2" fill="#e9f6ff" stroke="#9cc4dc" stroke-width="0.6"/>` +
  `<ellipse cx="1.5" cy="-6.8" rx="2.6" ry="2" fill="#e9f6ff" stroke="#9cc4dc" stroke-width="0.6"/>` +
  `<ellipse cx="0" cy="-3" rx="4.2" ry="3" fill="#f7cd46" stroke="#b98d1b" stroke-width="0.7"/>` +
  `<path d="M-1.2 -5.8 V-0.2 M1.4 -5.8 V-0.2" stroke="#4a3a2a" stroke-width="1.1"/>` +
  `<circle cx="3.2" cy="-3.4" r="0.7" fill="#2f2620"/>`)();

export const squirrel = (() => {
  const B = "#d98a4a";
  const L = "#9c5a2a";
  const C = "#f6d9b4";
  return (
    // bushy tail behind
    `<path d="M-4 -4 Q-16 -6 -15 -20 Q-14 -30 -5 -29 Q-10 -24 -8 -17 Q-6 -10 -4 -4 Z" fill="${B}" ${st(L)}/>` +
    `<path d="M-12 -21 Q-11 -26 -7 -27" fill="none" ${st(C, 1.4)}/>` +
    // body, belly, feet
    `<ellipse cx="1" cy="-9" rx="6" ry="8" fill="${B}" ${st(L)}/>` +
    `<ellipse cx="2.5" cy="-8" rx="3.2" ry="5.5" fill="${C}"/>` +
    `<ellipse cx="-1" cy="-0.8" rx="3" ry="1.4" fill="${B}" ${st(L, 0.9)}/><ellipse cx="4.5" cy="-0.8" rx="3" ry="1.4" fill="${B}" ${st(L, 0.9)}/>` +
    // acorn in the paws
    `<ellipse cx="6" cy="-10" rx="2.2" ry="2.6" fill="#b07b47" ${st("#7d5530", 0.8)}/><path d="M3.6 -11.5 Q6 -14 8.4 -11.5 Z" fill="#7d5530"/>` +
    `<path d="M3 -11 Q5 -9 7 -11" fill="none" ${st(L, 1.2)}/>` +
    // head with two tufted ears
    `<path d="M-1.5 -21 L-1 -27 L2 -22 Z" fill="${B}" ${st(L)}/><path d="M5 -22 L8 -27 L8.5 -21 Z" fill="${B}" ${st(L)}/>` +
    `<circle cx="3.5" cy="-18" r="5.5" fill="${B}" ${st(L)}/>` +
    `<ellipse cx="6.5" cy="-16.5" rx="2.8" ry="2.2" fill="${C}"/>` +
    `<circle cx="8.3" cy="-17" r="0.9" fill="#5a3220"/>` +
    eye(2, -19, 1.3) +
    eye(6, -19.5, 1.3)
  );
})();
