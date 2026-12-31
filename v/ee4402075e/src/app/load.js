// Reads the books of the world (all our own files).
export const BOOKS = ['world', 'ages', 'people', 'events', 'wonders', 'names', 'nations', 'scens', 'feats'];
import { get } from './get.js';
export async function loadRaw(base, tick = () => { }) { const raw = {}; await Promise.all(BOOKS.map(async f => { raw[f] = await get(base + f + '.json', 'json'); tick(f); })); return raw; }
