/* ===== College English 2 – shared settings =====
   Paste your Apps Script Web app URL between the quotes (it ends with /exec). */
window.CE2_API = 'https://script.google.com/macros/s/AKfycby9CC-DRPaw8aaTStwR0Mmb06srYWFo3EXW8_Zpg0sBzWlo0p7M1WJa6swFk-a7HLdP/exec';

/* ---- do not edit below ---- */
window.ce2Snap = function () {
  const g = (k, d) => { try { const v = localStorage.getItem('ce2vd_' + k); return v ? JSON.parse(v) : d } catch (e) { return d } };
  const S = g('state', {}), W = g('w1', {}), L = g('l1', {}), R = g('r1', {});
  const done = S.done || {}, ks = Object.keys(done), sc = ks.map(k => done[k]).filter(v => v > 0);
  const bs = Object.values(S.boss || {});
  return { name: (S.name || '').trim(), xp: S.xp || 0, streak: S.streak || 0, best: S.best || 0, coins: S.coins || 0,
    days: ks.length, avg: sc.length ? Math.round(sc.reduce((a, b) => a + b, 0) / sc.length / 50 * 100) : 0,
    bossAvg: bs.length ? Math.round(bs.reduce((a, b) => a + b, 0) / bs.length / 20 * 100) : 0, bosses: bs.length,
    W: W.boss ? W.boss / 10 : 0, L: L.boss ? L.boss / 10 : 0, R: R.boss ? R.boss / 10 : 0,
    wq: W.q || {}, lq: L.q || {}, rq: R.q || {}, done, boss: S.boss || {}, badges: S.badges || [], mist: (g('mist', [])).length };
};
window.ce2Sync = function (force) {
  try {
    if (!window.CE2_API) return;
    const last = +(localStorage.getItem('ce2vd_lastsync') || 0);
    if (!force && Date.now() - last < 60000) return;
    const p = window.ce2Snap(); if (!p.name) return;
    localStorage.setItem('ce2vd_lastsync', Date.now());
    fetch(window.CE2_API, { method: 'POST', body: JSON.stringify({ a: 'progress', p }) }).catch(() => {});
  } catch (e) {}
};
/* Streak: class days are Mon, Tue, Wed. Missing Thu–Sun never breaks the streak (auto-freeze),
   but any activity on any day still counts (+1 per day). Missed class days use 🧊 freezes. */
window.ce2Streak = function (S) {
  const f = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const now = new Date(), t = f(now); let comeback = false, used = 0;
  if (S.last === t) return { comeback, used };
  if (!S.last) S.streak = 1;
  else {
    const d = new Date(S.last + 'T12:00:00'); d.setDate(d.getDate() + 1); let missed = 0;
    while (f(d) < t) { const w = d.getDay(); if (w >= 1 && w <= 3) missed++; d.setDate(d.getDate() + 1); }
    if (!missed) S.streak = (S.streak || 0) + 1;
    else if ((S.freezes || 0) >= missed) { S.freezes -= missed; used = missed; S.streak = (S.streak || 0) + 1; }
    else { S.streak = 1; comeback = true; }
  }
  S.last = t; S.best = Math.max(S.best || 0, S.streak);
  return { comeback, used };
};
