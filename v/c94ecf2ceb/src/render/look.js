// The common look of the game: colours, light and sizes shared by the planet, the models, the 2D art and the interface.
export const R = 100;                       // planet radius in scene units (Earth: 1 unit = 63.7 km)
export const RELIEF = 1.0;                  // height in units of a 9,000 m mountain
export const SEA_LEVEL = 0;
// elevation in metres -> height above the sphere in scene units (compressed, so hills are visible and the Himalaya does not explode)
export const heightOf = m => m <= 0 ? 0 : RELIEF * Math.pow(m / 9000, .8);
// latitude/longitude in degrees -> scene position. y is up (north pole), longitude 0 points to +x, 90 degrees east to -z
export function place(lat, lon, r = R, out = [0, 0, 0]) { const a = lat * Math.PI / 180, b = lon * Math.PI / 180, c = Math.cos(a) * r; out[0] = c * Math.cos(b); out[1] = Math.sin(a) * r; out[2] = -c * Math.sin(b); return out; }
export function unplace(x, y, z) { const r = Math.hypot(x, y, z); return [Math.asin(y / r) * 180 / Math.PI, Math.atan2(-z, x) * 180 / Math.PI]; }

// interface palette: porcelain panels, deep ink-green, one vermilion seal colour
export const UI = { ink: '#14241f', ink2: '#2b4038', soft: '#5c6f66', line: '#b9cabf', celadon: '#cfe0d4', jade: '#7fa893', porcelain: '#f2f5ee', paper: '#e7ede3', seal: '#bf3f2a', gold: '#a8843f', good: '#2f7d57', bad: '#b23a2e', warn: '#b9791c' };
// accent of each era, used for ornaments, banners and the sky
export const ERA_ACCENT = ['#a5673a', '#8a7434', '#5d6f8f', '#8e4a52', '#6d5a4a', '#4f5b4a', '#2f6f86', '#4a7f8c'];
// light. The sun moves with the camera so that the visible side is always lit from the upper left
export const LIGHT = { sun: '#fff3df', sunPower: 1.75, sky: '#e4eff8', ground: '#c2b59d', ambient: .86, rim: '#cfe4ff', night: '#22304e', lamp: '#ffc777' };
// typical sizes of models on the planet, in scene units (kit models have radius 1 and are multiplied by this)
export const SIZE = { city: [.20, .27, .35, .45], unit: .24, ship: .22, wonder: .24, tree: .05, fort: .3 };
