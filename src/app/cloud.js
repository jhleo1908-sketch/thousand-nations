// A second home for the records: the private corner of the person's own account that the host of this page may offer.
// Nothing here is needed to play. Without it every record stays in this browser, and every failure is quiet.
// One record = a small head {k:'m', id, meta, slot, n} and its body cut into pieces {k:'p', d}. The body is always written to the slot
// that is not in use before the head points to it, so a broken connection never leaves half a record.
const PIECE = 230000, SLOTS = ['a', 'b'];
let root = null, heads = new Map(), told = false, fns = [];
export const cloudOn = () => !!root;
export const onCloud = f => { fns.push(f); if (root) f(); };
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error('slow'), { code: 'slow' })), ms))]);
const safe = id => id.replace(/[^A-Za-z0-9_-]/g, '_');
// calls are made one after the other; a hiccup is tried once more, a refusal closes the door for this visit
let tail = Promise.resolve(); const line = f => { const p = tail.then(f, f); tail = p.catch(() => { }); return p; };
const wait = ms => new Promise(r => setTimeout(r, ms));
async function call(f, ms = 20000) { try { return await within(f(), ms); } catch (e) { if (e?.code === 'unavailable' || e?.code === 'resource_exhausted' || e?.code === 'slow') { await wait(1500 + Math.random() * 1500); return within(f(), ms); } if (['revoked', 'not_granted', 'capability_disabled', 'capability_removed', 'invalid_argument'].includes(e?.code)) root = null; throw e; } }

export async function openCloud() {
  try {
    const use = window.claude?.use; if (!use) return false; const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return false; const id = await user.id?.(); if (!id) return false;
    root = db.collection('data/users/' + id); await refreshCloud(); for (const f of fns) f(); return true;
  } catch { root = null; return false; }
}
export const refreshCloud = () => line(async () => { if (!root) return; const s = await call(() => root.where('k', '==', 'm').get()); const m = new Map(); for (const d of s.docs) { const v = d.data(); if (v?.id && v.meta) m.set(v.id, v); } heads = m; });
export const cloudList = () => [...heads.values()].map(v => ({ id: v.id, meta: { ...v.meta }, cloud: true }));
export const cloudAt = id => heads.get(id)?.meta.at || 0;

const drop = async (id, slot, n) => { for (let i = 0; i < n; i++) await call(() => root.doc(`p-${safe(id)}-${slot}-${i}`).delete()).catch(() => { }); };
// text: the packed record as base64
export const cloudPut = (id, meta, text) => line(async () => {
  if (!root) return false; const old = heads.get(id); if (old && old.meta.at >= meta.at) return true; const slot = old ? SLOTS[1 - SLOTS.indexOf(old.slot)] || 'a' : 'a', n = Math.ceil(text.length / PIECE);
  try { for (let i = 0; i < n; i++) await call(() => root.doc(`p-${safe(id)}-${slot}-${i}`).set({ k: 'p', d: text.slice(i * PIECE, (i + 1) * PIECE) })); const head = { k: 'm', id, meta: JSON.parse(JSON.stringify(meta)), slot, n }; await call(() => root.doc('m-' + safe(id)).set(head)); heads.set(id, head); if (old) drop(id, old.slot, old.n); return true; } catch (e) { if (e?.code === 'quota_exceeded' && !told) { told = true; throw new Error('계정의 보관함이 가득 찼습니다. 오래된 기록을 지워 주세요.'); } return false; }
});
export const cloudGet = id => line(async () => { const h = heads.get(id); if (!root || !h) return null; const P = []; for (let i = 0; i < h.n; i++) { const s = await call(() => root.doc(`p-${safe(id)}-${h.slot}-${i}`).get(), 30000); const d = s.exists && s.data()?.d; if (typeof d !== 'string') return null; P.push(d); } return { id, meta: { ...h.meta }, text: P.join('') }; });
// the book of deeds: one small page beside the records
export const bookGet = () => line(async () => { if (!root) return ''; const s = await call(() => root.doc('d-book').get()); const t = s.exists && s.data()?.t; return typeof t === 'string' ? t : ''; });
export const bookPut = t => line(async () => { if (!root || t.length > PIECE) return false; await call(() => root.doc('d-book').set({ k: 'd', t })); return true; });
export const cloudDrop = id => line(async () => { const h = heads.get(id); if (!root || !h) return; heads.delete(id); await call(() => root.doc('m-' + safe(id)).delete()).catch(() => { }); await drop(id, h.slot, h.n); });
