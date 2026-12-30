// A state as text and packed small: for the records (save.js) and for the background worker, who packs the state he has just worked out so that the page need not do it.
const flow = async (data, S) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(S)).arrayBuffer());
export async function pack(j) { if (typeof CompressionStream === 'undefined') return j; try { return await flow(j, new CompressionStream('gzip')); } catch { return j; } }
export async function unpack(d) { if (typeof d === 'string') return JSON.parse(d); return JSON.parse(new TextDecoder().decode(await flow(d, new DecompressionStream('gzip')))); }
// JSON.stringify(S) of two million letters holds a phone up for a tenth of a second: here the same text is put together in pieces of a few milliseconds. ok() says whether S is still as it was; if not, the answer is null
export async function calmText(S, ok = () => true, ms = 5) {
  const out = []; let t = performance.now(), n = 0; const rest = async () => { if (performance.now() - t < ms) return true; await new Promise(r => setTimeout(r, 4)); t = performance.now(); return ok(); };
  for (const k of Object.keys(S)) { const v = S[k]; if (v === undefined || typeof v === 'function') continue; out.push((n++ ? ',' : '{') + JSON.stringify(k) + ':');
    if (Array.isArray(v) && v.length > 40) { for (let i = 0; i < v.length; i += 20) { const s = JSON.stringify(v.slice(i, i + 20)); out.push((i ? ',' : '[') + s.slice(1, -1)); if (!await rest()) return null; } out.push(']'); }
    else if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 40) { let m = 0, i = 0; for (const q of Object.keys(v)) { const s = JSON.stringify(v[q]); if (s !== undefined) out.push((m++ ? ',' : '{') + JSON.stringify(q) + ':' + s); if (++i % 20 === 0 && !await rest()) return null; } out.push(m ? '}' : '{}'); }
    else { out.push(JSON.stringify(v)); if (!await rest()) return null; } }
  return n ? out.join('') + '}' : '{}'; }
