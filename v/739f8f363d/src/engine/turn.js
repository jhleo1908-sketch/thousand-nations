// One turn of the world. The order matters and is part of the rules (docs/ENGINE.md).
import { leagueTurn, held } from './conquest.js';
import { coinNews } from './money.js';
import { nextYear, eraAt, stepAt } from './db.js';
import { rebuild, refreshNation, sync, news, chron, index } from './core.js';
import { updateSight } from './geo.js'; import { migrate, countForces } from './migrate.js';
import * as econ from './economy.js'; import * as pol from './politics.js'; import * as dip from './diplomacy.js'; import * as mil from './military.js';
import * as ppl from './people.js'; import * as ev from './events.js'; import * as ai from './ai.js'; import * as his from './history.js'; import * as res from './research.js'; import * as nk from './strategic.js'; import * as fnd from './finds.js';
import { armsTurn, armsFill } from './arms.js'; import { airTurn, gather } from './air.js'; import { missileTurn, store } from './missile.js'; import { ERAS } from '../data/rules.js'; import { missionsTurn } from './missions.js'; import { natureTurn } from './nature.js';

// nothing remembered from the past turn may influence the next one: a loaded game continues exactly like an uninterrupted one
export function freshCaches(G) { const C = G.C; C.opin.clear(); C.sup = []; C.contactTurn = -99; C.col = null; for (const c of C.N) { c.con = null; c.conT = -99; c.homeT = -1; } }
// a saved state becomes a running game again
// aircraft stand on airfields and missiles in bases: once at the beginning of a game, or when a game from before is opened
export function forcesApart(G) { const { S } = G; if (S.af) return false; S.af = 1; let k = 0; for (const n of G.C.order.slice()) if (S.N[n].alive) k += gather(G, n) + store(G, n); index(G); return k > 0; }
export function resume(DB, S) { const g = resumeSteps(DB, S); for (;;) { const r = g.next(); if (r.done) return r.value; } }
export function* resumeSteps(DB, S) { migrate(DB, S); yield; const G = { DB, S, C: {}, fx: [] }; rebuild(G); freshCaches(G); yield; yield* econ.statSteps(G); if (countForces(G)) yield* econ.statSteps(G); if (armsFill(G)) yield* econ.statSteps(G); if (forcesApart(G)) yield* econ.statSteps(G); yield; updateSight(G); return G; }
// opt.auto: the player's nation is also led by the computer (used by tests and by "지켜보기")
export function endTurn(G, opt = {}) {
  const { S } = G; if (S.over && !S.cont && !opt.force) return; G.fx.length = 0; S.news = []; S.took = [];
  index(G); freshCaches(G); for (let i = 0; i < S.N.length; i++) if (S.N[i].alive) refreshNation(G, i); econ.statNations(G); updateSight(G);
  // 1. the computer's nations (and everything the player delegated) act with the movement they have
  ai.aiTurn(G, opt); sync(G);
  // 2. the calendar moves on
  const e0 = eraAt(S.year), y0 = S.year; S.turn++; S.year = nextYear(S.year); const dt = S.year - y0; mil.enlarge(G, y0); coinNews(G, y0);
  // 3. the consequences of the years that passed
  econ.econTurn(G, dt); sync(G);
  res.researchTurn(G, dt); armsTurn(G, opt.auto);
  airTurn(G, dt); missileTurn(G, opt); sync(G); mil.warTurn(G, dt); sync(G);
  pol.politicsTurn(G, dt); sync(G);
  dip.diploTurn(G, dt); sync(G); leagueTurn(G, dt); sync(G);
  ppl.peopleTurn(G, dt);
  ev.eventsTurn(G, dt); sync(G); missionsTurn(G); sync(G); fnd.findsTurn(G); sync(G);
  nk.strategicTurn(G, dt); sync(G); natureTurn(G, y0);
  his.checkNations(G); sync(G); dip.tidy(G); ppl.farewell(G);
  /* who has gone over to another flag no longer takes part in our operations */ for (let i = 0; i < S.N.length; i++) for (const o of S.N[i].ops || []) if (o.cs.some(k => S.K[k]?.o !== i)) o.cs = o.cs.filter(k => S.K[k]?.o === i);
  // 4. a new turn begins
  for (let i = 0; i < S.N.length; i++) if (S.N[i].alive) refreshNation(G, i); armsFill(G);
  freshCaches(G); econ.statNations(G); mil.startTurn(G); updateSight(G);
  if (eraAt(S.year) !== e0) { news(G, 'era', `${ERAS[eraAt(S.year)].ko} 시대가 열렸습니다.`, 2, { era: eraAt(S.year) }); chron(G, 'era', -1, `${ERAS[eraAt(S.year)].ko} 시대가 열렸다.`, { big: 1 }); }
  else if (stepAt(S.year) !== stepAt(y0)) news(G, 'era', `이제 한 턴에 ${stepAt(S.year)}년이 흐릅니다.`, 1, { ic: 'clock' });
  held(G); his.historyTurn(G);
}
