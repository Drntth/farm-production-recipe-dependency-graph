// Product emblems: small soft drawings centred on (0, 0), about 20 units across. A shop shows
// one on its hanging sign, a stand on its roof, scaled up.

const st = (c: string, w = 1) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

const bowl = (fill: string, food: string) =>
  `<path d="M-9 -1 Q-9 8 0 8 Q9 8 9 -1 Z" fill="${fill}" ${st("#a7886a")}/>` + food;
const cup = (fill: string, rim: string, top: string) =>
  `<path d="M-6 -6 L-4.5 8 H4.5 L6 -6 Z" fill="${fill}" ${st(rim)}/><ellipse cx="0" cy="-6" rx="6" ry="2" fill="${top}" ${st(rim)}/>`;

export const EMBLEMS: Record<string, string> = {
  bread:
    `<path d="M-10 3 Q-10 -7 0 -7 Q10 -7 10 3 Q10 6 6 6 H-6 Q-10 6 -10 3 Z" fill="#e9b065" ${st("#b07a35")}/>` +
    `<path d="M-5 -3 l2 3 M0 -4 l2 3 M5 -3 l2 3" ${st("#fbe0b0", 1.4)} fill="none"/>`,
  milk:
    `<path d="M-4 -9 H4 V-6 L6 -3 V8 H-6 V-3 L-4 -6 Z" fill="#ffffff" ${st("#8fb3cf")}/>` +
    `<rect x="-6" y="0" width="12" height="4" fill="#9cc8ec"/><rect x="-4.5" y="-10.5" width="9" height="2.5" rx="1" fill="#6fa3d8"/>`,
  sugar:
    `<path d="M-7 -2 L0 -6 L7 -2 L0 2 Z" fill="#ffffff" ${st("#b5b5c5")}/><path d="M-7 -2 V5 L0 9 V2 Z" fill="#eeeef6" ${st("#b5b5c5")}/>` +
    `<path d="M7 -2 V5 L0 9 V2 Z" fill="#dcdcea" ${st("#b5b5c5")}/>`,
  popcorn:
    `<path d="M-7 -2 L-5 9 H5 L7 -2 Z" fill="#ffffff" ${st("#c9483b")}/><path d="M-3 -2 L-2 9 M2 -2 L2 9" ${st("#ec6a5a", 2.2)}/>` +
    `<g fill="#fff3c4" ${st("#d9b04a", 0.8)}><circle cx="-5" cy="-4" r="3"/><circle cx="0" cy="-6" r="3.5"/><circle cx="5" cy="-4" r="3"/><circle cx="-2" cy="-9" r="2.6"/><circle cx="3" cy="-9" r="2.6"/></g>`,
  skewer:
    `<path d="M-10 6 L10 -6" ${st("#a07850", 1.4)}/><rect x="-7" y="-1" width="5" height="5" rx="1.5" fill="#b5653a" transform="rotate(-31 -4.5 1.5)" ${st("#7d3e1e", 0.8)}/>` +
    `<rect x="-1" y="-4" width="5" height="5" rx="2.5" fill="#ec6a5a" transform="rotate(-31 1.5 -1.5)"/><rect x="4" y="-7" width="5" height="5" rx="1.5" fill="#b5653a" transform="rotate(-31 6.5 -4.5)" ${st("#7d3e1e", 0.8)}/>`,
  pie:
    `<path d="M-10 0 Q0 -9 10 0 L8 5 H-8 Z" fill="#eab36a" ${st("#b07a35")}/><path d="M-6 -2 L6 -2 M-4 -5 L4 1" ${st("#c98b45", 1.2)}/>` +
    `<path d="M-10 0 H10 L8 5 H-8 Z" fill="#d79a52" ${st("#b07a35")}/>`,
  yarn:
    `<circle r="8" fill="#e98fb0" ${st("#b8577c")}/><path d="M-6 -5 Q0 0 -3 7 M-1 -8 Q5 -2 3 8 M-8 1 Q0 -3 8 2" fill="none" ${st("#f6c3d6", 1.1)}/>` +
    `<path d="M6 6 Q10 9 9 4" fill="none" ${st("#b8577c")}/>`,
  spool:
    `<rect x="-6" y="-8" width="12" height="3" rx="1" fill="#c49a62" ${st("#8f6a3e")}/><rect x="-6" y="5" width="12" height="3" rx="1" fill="#c49a62" ${st("#8f6a3e")}/>` +
    `<rect x="-4" y="-5" width="8" height="10" fill="#6fa3d8" ${st("#4a7fb5")}/><path d="M-4 -2 H4 M-4 1 H4" ${st("#9cc4ec", 0.8)}/>` +
    `<path d="M6 -2 L10 -9" ${st("#8f8f9c", 1.2)}/>`,
  cake:
    `<rect x="-9" y="-2" width="18" height="9" rx="2" fill="#f7d6e0" ${st("#c98aa0")}/><path d="M-9 -2 H9 V1 Q6 4 3 1 Q0 4 -3 1 Q-6 4 -9 1 Z" fill="#ffffff" ${st("#c98aa0", 0.8)}/>` +
    `<rect x="-1" y="-8" width="2" height="6" fill="#9cc8ec"/><path d="M0 -12 Q2 -9 0 -8 Q-2 -9 0 -12 Z" fill="#f7a73b"/>`,
  ingot: `<path d="M-9 4 L-6 -3 H6 L9 4 Z" fill="#f2c94c" ${st("#b8902a")}/><path d="M-6 -3 L-4 -7 H4 L6 -3 Z" fill="#f8de85" ${st("#b8902a")}/>`,
  juice:
    `<path d="M-6 -6 L-5 8 H5 L6 -6 Z" fill="#ffb347" ${st("#d07f1f")}/><path d="M-6 -6 H6" ${st("#ffffff", 1.4)}/>` +
    `<circle cx="6" cy="-7" r="4" fill="#ffd27a" ${st("#d9a23a")}/><path d="M2 -10 L-1 -13" ${st("#9ccf74", 1.6)}/>`,
  icecream:
    `<path d="M-5 0 L0 11 L5 0 Z" fill="#e8b46a" ${st("#b07a35")}/><path d="M-3 2 L2 4 M-2 5 L1 6" ${st("#c98b45", 0.8)}/>` +
    `<circle cx="0" cy="-3" r="5.5" fill="#f7b7c8" ${st("#c97f96")}/><circle cx="0" cy="-9" r="4.5" fill="#fff3c4" ${st("#d9b04a")}/><circle cx="0" cy="-14" r="1.6" fill="#e04a4a"/>`,
  kebab:
    `<path d="M-5 -9 H5 L6 7 H-6 Z" fill="#c4794a" ${st("#8a4f2a")}/><path d="M-5 -4 H5 M-5.5 1 H5.5" ${st("#e3a77a", 1.2)}/>` +
    `<path d="M0 -12 V10" ${st("#8f8f9c", 1.4)}/>`,
  jam:
    `<rect x="-6" y="-4" width="12" height="12" rx="3" fill="#d9465f" ${st("#9c2c40")}/><rect x="-7" y="-8" width="14" height="4" rx="1.5" fill="#f7e3c2" ${st("#c9a46a")}/>` +
    `<rect x="-4" y="0" width="8" height="5" rx="1" fill="#fff8e6"/>`,
  gem: `<path d="M-8 -3 L-4 -8 H4 L8 -3 L0 8 Z" fill="#9ad3f0" ${st("#4f95bf")}/><path d="M-8 -3 H8 M-4 -8 L-2 -3 L0 8 M4 -8 L2 -3" fill="none" ${st("#4f95bf", 0.8)}/>`,
  honey:
    `<path d="M-7 -3 Q-7 9 0 9 Q7 9 7 -3 Z" fill="#f7c948" ${st("#c48f1d")}/><rect x="-6" y="-7" width="12" height="4" rx="1.5" fill="#c49a62" ${st("#8f6a3e")}/>` +
    `<path d="M-2 1 l2 -1.2 l2 1.2 v2.4 l-2 1.2 l-2 -1.2 Z" fill="#fbe08a" ${st("#c48f1d", 0.7)}/>`,
  coffee:
    cup("#ffffff", "#a98a72", "#7b4a2a") +
    `<path d="M6 -2 Q10 -1 9 3 Q8 5 5 4" fill="none" ${st("#a98a72", 1.3)}/><path d="M-2 -10 q2 -2 0 -4 M2 -10 q2 -2 0 -4" fill="none" ${st("#c9c0b6", 1)}/>`,
  soup:
    bowl("#f3e3c9", `<ellipse cx="0" cy="-1" rx="9" ry="2.6" fill="#e9884a" ${st("#b45f2a", 0.8)}/>`) +
    `<path d="M-3 -4 q2 -2 0 -4 M2 -4 q2 -2 0 -4" fill="none" ${st("#c9c0b6", 1)}/>`,
  candle:
    `<rect x="-4" y="-4" width="8" height="12" rx="1.5" fill="#fff3d6" ${st("#d0b27a")}/><path d="M0 -4 V-6" ${st("#5a4a3c")}/>` +
    `<path d="M0 -12 Q3 -8 0 -6 Q-3 -8 0 -12 Z" fill="#f7a73b" ${st("#d9772a", 0.7)}/>`,
  flower:
    `<path d="M0 0 V10" ${st("#5fa548", 1.6)}/><g fill="#f49ac1" ${st("#c8628f", 0.8)}><circle cx="0" cy="-6" r="3.4"/><circle cx="5" cy="-2" r="3.4"/><circle cx="3" cy="4" r="3.4"/><circle cx="-3" cy="4" r="3.4"/><circle cx="-5" cy="-2" r="3.4"/></g>` +
    `<circle cx="0" cy="0" r="2.6" fill="#f7d25a"/>`,
  lollipop:
    `<path d="M0 0 V11" ${st("#d6d6d6", 1.8)}/><circle cx="0" cy="-3" r="7.5" fill="#f7b7c8" ${st("#c97f96")}/>` +
    `<path d="M0 -3 m-4 0 a4 4 0 1 1 4 4 a2.5 2.5 0 1 1 -2.5 -2.5" fill="none" ${st("#e0567a", 1.3)}/>`,
  sauce:
    `<path d="M-4 -6 H4 V-3 L6 0 V8 H-6 V0 L-4 -3 Z" fill="#e04a3a" ${st("#a42f22")}/><rect x="-3" y="-10" width="6" height="4" rx="1" fill="#f7e3c2" ${st("#c9a46a", 0.8)}/>` +
    `<circle cx="0" cy="3" r="2.6" fill="#fff8e6"/>`,
  sushi:
    `<rect x="-9" y="-3" width="9" height="8" rx="2" fill="#ffffff" ${st("#c9c0b6")}/><rect x="-9" y="-6" width="9" height="4" rx="2" fill="#f7956d" ${st("#d06a45", 0.8)}/>` +
    `<circle cx="5" cy="2" r="5" fill="#3d4a3a"/><circle cx="5" cy="2" r="3.4" fill="#ffffff"/><circle cx="5" cy="2" r="1.6" fill="#f7956d"/>`,
  salad: bowl(
    "#ffffff",
    `<g ${st("#5fa548", 0.8)}><circle cx="-5" cy="-2" r="3.5" fill="#8ccf6a"/><circle cx="1" cy="-4" r="3.8" fill="#a6dd80"/><circle cx="6" cy="-2" r="3" fill="#8ccf6a"/></g><circle cx="-1" cy="-1" r="2" fill="#e04a3a"/>`,
  ),
  sandwich:
    `<path d="M-10 -2 L0 -8 L10 -2 Z" fill="#f0c57e" ${st("#b8873f")}/><path d="M-10 -2 H10 L9 0 H-9 Z" fill="#8ccf6a"/>` +
    `<rect x="-9.5" y="0" width="19" height="2.4" fill="#e9846a"/><rect x="-9.5" y="2.4" width="19" height="2" fill="#f7d25a"/><path d="M-10 4.4 H10 L9 8 H-9 Z" fill="#f0c57e" ${st("#b8873f")}/>`,
  smoothie:
    `<path d="M-6 -5 L-4.5 9 H4.5 L6 -5 Z" fill="#f49ac1" ${st("#c8628f")}/><ellipse cx="0" cy="-5" rx="6" ry="2" fill="#fbd0e1" ${st("#c8628f")}/>` +
    `<path d="M2 -5 L5 -13" ${st("#6fa3d8", 1.8)}/><circle cx="-4" cy="-7" r="2.4" fill="#e04a5a"/>`,
  pasta:
    `<g fill="none" ${st("#e9b443", 1.6)}><path d="M-8 -6 V8"/><path d="M-4 -8 V8"/><path d="M0 -6 V8"/><path d="M4 -8 V8"/><path d="M8 -6 V8"/></g>` +
    `<rect x="-10" y="-1" width="20" height="3" rx="1.5" fill="#c49a62" ${st("#8f6a3e", 0.8)}/>`,
  oil:
    `<path d="M-2 -10 H2 V-6 Q7 -3 7 3 Q7 9 0 9 Q-7 9 -7 3 Q-7 -3 -2 -6 Z" fill="#c9b6f0" ${st("#8a72c4")}/>` +
    `<path d="M-6 3 Q0 1 6 3 Q6 8 0 8 Q-6 8 -6 3 Z" fill="#a98ae6"/><path d="M8 -9 Q11 -5 8 -3" fill="none" ${st("#9c7fd8", 1.4)}/>`,
  noodles:
    `<path d="M-7 -4 L-5 9 H5 L7 -4 Z" fill="#ffffff" ${st("#c9483b")}/><path d="M-6 0 H6" ${st("#ec6a5a", 2)}/>` +
    `<path d="M-4 -4 Q-3 -9 0 -6 Q3 -9 4 -4" fill="none" ${st("#e9b443", 1.4)}/><path d="M3 -4 L9 -12 M5 -4 L10 -11" ${st("#c49a62", 1.1)}/>`,
  hat:
    `<ellipse cx="0" cy="4" rx="11" ry="3.5" fill="#8a6a9c" ${st("#5e4570")}/><path d="M-6 4 V-5 Q0 -9 6 -5 V4 Z" fill="#9c7fb0" ${st("#5e4570")}/>` +
    `<rect x="-6" y="-1" width="12" height="2.6" fill="#f49ac1"/>`,
  spaghetti:
    `<ellipse cx="0" cy="3" rx="11" ry="4.5" fill="#ffffff" ${st("#b8b0a4")}/><ellipse cx="0" cy="0" rx="7" ry="4" fill="#f2cf6b" ${st("#c49a2a", 0.8)}/>` +
    `<circle cx="-2" cy="-1" r="2" fill="#a9553a"/><circle cx="3" cy="0" r="2" fill="#a9553a"/><path d="M-2 -3 Q0 -2 1 -4" fill="none" ${st("#e04a3a", 1.4)}/>`,
  hotdog:
    `<path d="M-10 0 Q-10 6 0 6 Q10 6 10 0 Z" fill="#f0c57e" ${st("#b8873f")}/><rect x="-11" y="-4" width="22" height="5" rx="2.5" fill="#c4583a" ${st("#8a3a22")}/>` +
    `<path d="M-7 -2 q2 2 4 0 q2 -2 4 0 q2 2 4 0" fill="none" ${st("#f7d25a", 1.3)}/>`,
  donut:
    `<circle r="9" fill="#e8b46a" ${st("#b07a35")}/><path d="M-8 -2 Q-8 -9 0 -9 Q8 -9 8 -2 Q4 1 0 -1 Q-4 1 -8 -2 Z" fill="#f7b7c8" ${st("#c97f96", 0.8)}/>` +
    `<circle r="3" fill="#fff8e6" ${st("#b07a35")}/><path d="M-5 -5 l1 1 M3 -6 l1 1 M5 -3 l1 1 M-2 -7 l1 1" ${st("#6fa3d8", 1.2)}/>`,
  egg: `<ellipse cx="0" cy="2" rx="10" ry="6" fill="#ffffff" ${st("#c9c0b6")}/><circle cx="1" cy="1" r="3.8" fill="#f7c948" ${st("#d9a23a", 0.8)}/>`,
  taco:
    `<path d="M-10 5 Q-10 -8 0 -8 Q10 -8 10 5 Z" fill="#f2c94c" ${st("#c49a2a")}/><path d="M-8 1 Q-6 -4 -3 -4 Q0 -6 3 -4 Q6 -4 8 1" fill="none" ${st("#8ccf6a", 2.2)}/>` +
    `<circle cx="-2" cy="-2" r="1.4" fill="#e04a3a"/><circle cx="3" cy="-2.5" r="1.4" fill="#e04a3a"/>`,
  teapot:
    `<path d="M-6 -3 Q-8 8 0 8 Q8 8 6 -3 Z" fill="#9ccf9a" ${st("#5f9a5d")}/><ellipse cx="0" cy="-3" rx="6" ry="2" fill="#b9e0b7" ${st("#5f9a5d")}/>` +
    `<circle cx="0" cy="-6" r="1.6" fill="#5f9a5d"/><path d="M6 0 L11 -4" ${st("#5f9a5d", 2)}/><path d="M-6 -1 Q-11 1 -6 5" fill="none" ${st("#5f9a5d", 1.5)}/>`,
  fondue:
    `<path d="M-8 -3 Q-8 7 0 7 Q8 7 8 -3 Z" fill="#e0603a" ${st("#a43f22")}/><ellipse cx="0" cy="-3" rx="8" ry="2.4" fill="#f7d25a" ${st("#c49a2a", 0.8)}/>` +
    `<path d="M-3 -4 L-6 -12 M3 -4 L5 -12" ${st("#8f8f9c", 1.1)}/><rect x="-6" y="7" width="12" height="2" rx="1" fill="#8f8f9c"/>`,
  duck:
    `<ellipse cx="0" cy="3" rx="8" ry="5" fill="#f7d25a" ${st("#c49a2a")}/><circle cx="3" cy="-4" r="4.5" fill="#f7d25a" ${st("#c49a2a")}/>` +
    `<path d="M7 -4 L11 -3 L7 -1.5 Z" fill="#f2893b"/><circle cx="4" cy="-5" r="0.9" fill="#2f2620"/>` +
    `<g fill="#dff2ff" ${st("#9cc4dc", 0.7)}><circle cx="-7" cy="-6" r="2.4"/><circle cx="-4" cy="-10" r="1.6"/></g>`,
  fries:
    `<g fill="#f7d25a" ${st("#c49a2a", 0.7)}><rect x="-5" y="-10" width="2.4" height="10"/><rect x="-1.5" y="-12" width="2.4" height="12"/><rect x="2" y="-9" width="2.4" height="10"/></g>` +
    `<path d="M-7 -3 L-5 9 H5 L7 -3 Q0 0 -7 -3 Z" fill="#e04a3a" ${st("#a42f22")}/>`,
  preserves:
    `<rect x="-7" y="-4" width="14" height="12" rx="3" fill="#bfe3f2" ${st("#6fa3c2")}/><rect x="-8" y="-8" width="16" height="4" rx="1.5" fill="#c49a62" ${st("#8f6a3e")}/>` +
    `<g fill="#9ccf74" ${st("#5fa548", 0.7)}><circle cx="-3" cy="2" r="2.4"/><circle cx="2" cy="4" r="2.4"/><circle cx="3" cy="-1" r="2"/></g>`,
  vase:
    `<path d="M-3 -9 H3 V-6 Q8 -3 7 3 Q6 9 0 9 Q-6 9 -7 3 Q-8 -3 -3 -6 Z" fill="#e0956a" ${st("#a65e38")}/>` +
    `<path d="M-6 1 Q0 3 6 1" fill="none" ${st("#fbe0c8", 1.3)}/>`,
  fudge:
    `<path d="M-9 -3 L0 -7 L9 -3 L0 1 Z" fill="#a46a43" ${st("#6e4429")}/><path d="M-9 -3 V3 L0 7 V1 Z" fill="#8a5636" ${st("#6e4429")}/><path d="M9 -3 V3 L0 7 V1 Z" fill="#744629" ${st("#6e4429")}/>` +
    `<path d="M-5 -4 q2 -2 4 0 q2 2 4 0" fill="none" ${st("#e9c49a", 1)}/>`,
  yogurt:
    `<path d="M-7 -3 L-5 8 H5 L7 -3 Z" fill="#ffffff" ${st("#9cb8d0")}/><ellipse cx="0" cy="-3" rx="7" ry="2.2" fill="#f7d6e0" ${st("#9cb8d0")}/>` +
    `<circle cx="-2" cy="-5" r="1.8" fill="#e04a5a"/><circle cx="2" cy="-5.5" r="1.6" fill="#6f6fd0"/><path d="M-5 2 H5" ${st("#f49ac1", 1.6)}/>`,
  stew:
    `<path d="M-9 -3 Q-9 8 0 8 Q9 8 9 -3 Z" fill="#7d7d8a" ${st("#4f4f5a")}/><ellipse cx="0" cy="-3" rx="9" ry="2.6" fill="#b5653a" ${st("#7d3e1e", 0.8)}/>` +
    `<path d="M-11 -2 H-9 M9 -2 H11" ${st("#4f4f5a", 1.8)}/><circle cx="-3" cy="-3.5" r="1.4" fill="#f2893b"/><circle cx="3" cy="-3" r="1.4" fill="#9ccf74"/>`,
  cupcake:
    `<path d="M-7 0 L-5 9 H5 L7 0 Z" fill="#9ccff0" ${st("#5f9ac2")}/><path d="M-3 0 L-2 9 M1 0 L1 9 M4 0 L3.5 9" ${st("#c3e3f7", 1)}/>` +
    `<path d="M-8 0 Q-9 -6 -3 -6 Q-2 -11 2 -9 Q8 -9 8 0 Z" fill="#f7b7c8" ${st("#c97f96")}/><circle cx="1" cy="-11" r="2" fill="#e04a4a"/>`,
  perfume:
    `<rect x="-6" y="-3" width="12" height="11" rx="3" fill="#f7c6e0" ${st("#c87aa6")}/><rect x="-2" y="-7" width="4" height="4" fill="#e6b45a" ${st("#b08530", 0.8)}/>` +
    `<circle cx="0" cy="-9" r="2.4" fill="#e6b45a" ${st("#b08530", 0.8)}/><path d="M-3 1 Q0 4 3 1" fill="none" ${st("#ffffff", 1.2)}/>`,
  waffle:
    `<rect x="-9" y="-7" width="18" height="14" rx="3" fill="#e9b065" ${st("#b07a35")}/>` +
    `<path d="M-9 -2.5 H9 M-9 2.5 H9 M-3 -7 V7 M3 -7 V7" ${st("#c98b45", 1.2)}/><path d="M-3 -9 Q0 -11 3 -9 Q1 -6 -3 -9 Z" fill="#f7c948"/>`,
  porridge:
    bowl("#e3eef8", `<ellipse cx="0" cy="-1" rx="9" ry="2.6" fill="#f3e3c4" ${st("#c9b08a", 0.8)}/>`) +
    `<circle cx="-3" cy="-2" r="1.6" fill="#6f6fd0"/><circle cx="1" cy="-2.5" r="1.6" fill="#e04a5a"/><circle cx="4" cy="-1.6" r="1.4" fill="#6f6fd0"/>`,
  milkshake:
    `<path d="M-6 -4 L-4 9 H4 L6 -4 Z" fill="#f7d6e0" ${st("#c98aa0")}/><path d="M-7 -4 Q-7 -10 0 -10 Q7 -10 7 -4 Z" fill="#ffffff" ${st("#c9c0b6")}/>` +
    `<circle cx="0" cy="-12" r="2" fill="#e04a4a"/><path d="M3 -8 L6 -15" ${st("#6fa3d8", 1.8)}/>`,
  feed:
    `<path d="M-7 -6 Q-8 8 -6 9 H6 Q8 8 7 -6 Q0 -9 -7 -6 Z" fill="#e8d3a8" ${st("#a98a5a")}/><path d="M-7 -6 Q0 -3 7 -6" fill="none" ${st("#a98a5a")}/>` +
    `<path d="M0 -1 V7 M0 1 l-2.5 -2 M0 1 l2.5 -2 M0 4 l-2.5 -2 M0 4 l2.5 -2" fill="none" ${st("#d9a23a", 1.2)}/>`,
  wheat:
    `<path d="M0 10 V-2" ${st("#c49a2a", 1.4)}/><g fill="#f2c94c" ${st("#c49a2a", 0.7)}><ellipse cx="-2" cy="-4" rx="1.6" ry="3" transform="rotate(-25 -2 -4)"/><ellipse cx="2" cy="-4" rx="1.6" ry="3" transform="rotate(25 2 -4)"/>` +
    `<ellipse cx="-2" cy="1" rx="1.6" ry="3" transform="rotate(-25 -2 1)"/><ellipse cx="2" cy="1" rx="1.6" ry="3" transform="rotate(25 2 1)"/><ellipse cx="0" cy="-8" rx="1.6" ry="3"/></g>`,
};
