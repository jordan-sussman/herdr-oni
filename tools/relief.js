// The Breathe plate : says which dots of a 236 x 72 plate are ink. y can be a half dot.
const PW = 236, PH = 72, TAU = Math.PI * 2;
// Seconds in each loop and pictures a second. Slow states need fewer pictures.
const REEL = { idle: [6, 10], working: [6, 24], blocked: [1, 24], done: [1, 1] };
const rnd = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const ease = (v) => { const c = Math.min(1, Math.max(0, v)); return c * c * (3 - 2 * c); };
const round = (x, y, cx, cy, rx, ry) => 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2;
const bump = (...a) => Math.sqrt(Math.max(0, round(...a)));
// Height fades out past the outline of the body, so the plates bend round it. A lower FADE spreads further.
const FADE = 9;
const hill = (...a) => Math.sqrt(Math.log(1 + Math.exp(FADE * round(...a))) / FADE);
const join = (a, b, c) => (a ** 5 + b ** 5 + c ** 5) ** 0.2;
const body = (x, y, up, gx, gy, open) => {
  const a = hill(x, y, 92, 44, 56 * up, 36 * up), b = 0.8 * hill(x, y, 154, 52, 48 * up, 28 * up), c = 0.5 * hill(x, y, 34, 64, 40, 18 * up);
  const eyes = open * (0.62 * bump(x, y, 104 + gx, 33 + gy, 17, 10 * open) + 0.42 * bump(x, y, 160 + gx, 45 + gy, 12, 8 * open));
  return join(a, b, c) - eyes;
};
// Lines are 4 dots apart and `duty` of that is ink.
const line = (v, duty) => ((v / 4) % 1 + 1) % 1 < duty;
// The ground is 12 equal columns of 18 plates, one dot thick, 16 wide, 4 apart. Height moves a plate up by whole
// dots, so the columns bend round the body and none can drop out between two dot rows.
const ground = (x, y, rise) => x % 20 < 16 && (Math.floor(y) + 3 + Math.round(rise)) % 4 === 0;
const wave = (x, h) => Math.sin(x / 19) * 1.2 * ease((h - 0.16) / 0.5);
// Height fades to nothing at the top edge, so the first row of plates never moves.
const relief = (x, y, height, k, duty) => {
  const h = height * ease((y - 1.5) / 14);
  return h < 0.16 ? ground(x, y, h * k) : line(y + 3 + h * k + wave(x, h), 0.24 + (duty - 0.24) * ease((h - 0.16) / 0.3));
};
const slope = (x) => Math.min(0.72, Math.max(0.24, 0.44 + ((x - 92) / 54) * 0.22));
// The eyes rest on a point, then glide to the next one. The sixth glide ends where the first began.
const gaze = (t, seed, size) => { const i = Math.floor(t), at = (n) => (rnd((n % 6) + seed) - 0.5) * size; return at(i) + (at(i + 1) - at(i)) * ease((t - i - 0.45) / 0.55); };
function plate(state, t, layer) {
  if (state === 'idle') { const up = 0.74 + 0.05 * Math.sin(t * TAU / 6); return (x, y) => relief(x, y, body(x, y, up, 0, 0, 0), 15, slope(x)); }
  if (state === 'done') return (x, y) => relief(x, y, body(x, y, 0.96, 0, 0, 0), 17, 0.68);
  if (state === 'blocked') {
    const beat = Math.sin(t * TAU), up = 1.08 + 0.035 * beat, open = 1.3 + 0.12 * beat;
    return (x, y) => {
      const wide = layer === 'eyes' ? 1 + 0.07 * beat : 1, eye = Math.max(round(x, y, 104, 33, 21 * wide, 13 * wide), round(x, y, 160, 45, 15 * wide, 10 * wide));
      if (layer === 'eyes') return eye > 0;
      const h = body(x, y, up, 0, 0, open);
      return layer === 'eyeLines' ? eye > 0 && line(y + h * 17, 0.5) : eye <= 0 && relief(x, y, h, 18, slope(x));
    };
  }
  const gx = gaze(t, 0, 26), gy = gaze(t, 40, 8), blink = 1 - 0.85 * Math.exp(-((((t % 3) - 1.5) / 0.09) ** 2)), up = 1 + 0.03 * Math.sin(t * TAU / 2);
  return (x, y) => {
    const h = body(x, y, up, gx, gy, blink), d = Math.hypot(x - 104 - gx, (y - 33 - gy) * 1.6);
    return relief(x, y, h + 0.09 * Math.max(ease(h / 0.24), 0.75 * Math.exp(-((d / 80) ** 2))) * Math.sin(d * 0.2 - t * TAU * 7 / 6), 17, slope(x));
  };
}
