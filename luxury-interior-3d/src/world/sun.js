// Time of day. Hours run 12:00 to 21:00; the bay side of the plan (-z) faces the afternoon sun.
const rad = Math.PI / 180, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const NOON = 12, NIGHT = 21, SUNSET = 18.9, BAKED_SUN = 15.5;
export function sunAt(h) {
  const k = (h - NOON) / (SUNSET - NOON), el = 62 * Math.cos(k * 90 * rad), az = (10 + 70 * k) * rad, e = el * rad;
  return { dir: [-Math.sin(az) * Math.cos(e), Math.sin(e), -Math.cos(az) * Math.cos(e)], elevation: el,
    day: ss(-3, 24, el), gold: ss(16.6, 18.5, h) * (1 - ss(19.1, 20.6, h)), warm: 1 - ss(2, 32, el), lamps: 0.22 + 0.78 * ss(16.2, 18.8, h) };
}
export const clock = (h) => { const m = Math.round((h * 60) / 5) * 5, H = Math.floor(m / 60); return `${((H + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${H >= 12 ? 'PM' : 'AM'}`; };
