// The stories of the 1,351 places (data/places.json) are fetched when the first of them is opened, not before.
// one entry: [description, [[kind, name, line, first year?, last year?], …], [[year, text], …], [[nation key, remark, 1 if homeland], …]]
let book = null, job = null, failed = 0;
export const placeBook = () => book;
export function loadPlaces(then) {
  if (book) return Promise.resolve(book); if (job) return job; if (failed && performance.now() - failed < 15000) return Promise.resolve(null);
  return job = fetch('v/c94ecf2ceb/data/places.json').then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(b => { book = b; job = null; then?.(); return b; }, e => { console.warn('places', e); job = null; failed = performance.now(); return null; });
}
// what is written about province p; null while it is still on its way
export function placeOf(app, p) { if (book) return book[app.DB.P[p]?.k] || ['', [], [], []]; loadPlaces(() => { if (app.cur?.name === 'province') app.draw(); }); return null; }
