/* ===== College English 2 – shared settings =====
   Paste your Apps Script Web app URL between the quotes (it ends with /exec). */
window.CE2_API = 'https://script.google.com/macros/s/AKfycbyStXa1CSq5_qBebQtnzZTYTPpTrRrAKBGBS7dOMnLHn92UsOSSwVafxae7e2QbGjUL/exec';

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
    if (window.ce2Backup) window.ce2Backup(force);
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

/* Accounts: name + 4-digit PIN; all progress is backed up to the Sheet and restored on any device. */
(function () {
  const LS = localStorage, SKIP = /^ce2vd_(acct|lastsync|bkh|bkt)$/;
  const acct = () => { try { return JSON.parse(LS.getItem('ce2vd_acct') || 'null') } catch (e) { return null } };
  const blob = () => { const o = {}; for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k.startsWith('ce2vd_') && !SKIP.test(k)) o[k] = LS.getItem(k) } return JSON.stringify(o) };
  const hh = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) } return (x >>> 0).toString(36) };
  const post = o => fetch(window.CE2_API, { method: 'POST', body: JSON.stringify(o) }).then(r => r.json());
  const wipe = () => { Object.keys(LS).filter(k => k.startsWith('ce2vd_')).forEach(k => LS.removeItem(k)) };
  window.ce2Backup = function (force) {
    try {
      const a = acct(); if (!window.CE2_API || !a) return Promise.resolve();
      const b = blob(), h = hh(b); if (h === LS.getItem('ce2vd_bkh')) return Promise.resolve();
      if (!force && Date.now() - +(LS.getItem('ce2vd_bkt') || 0) < 30000) return Promise.resolve();
      LS.setItem('ce2vd_bkt', Date.now());
      return post({ a: 'save', name: a.name, pin: a.pin, data: b, create: 1 }).then(d => { if (d.ok) LS.setItem('ce2vd_bkh', h) }).catch(() => {});
    } catch (e) { return Promise.resolve() }
  };
  window.ce2Logout = function () { Promise.race([window.ce2Backup(true), new Promise(r => setTimeout(r, 4000))]).then(() => { wipe(); location.reload() }) };
  async function login(name, pin, msg) {
    name = name.replace(/\s+/g, ' ').trim();
    if (name.split(' ').length < 2 || name.length < 5) return msg('Please type your FULL name (first and last).');
    if (!/^\d{4}$/.test(pin)) return msg('PIN must be 4 numbers.');
    msg('Checking…');
    let d; try { d = await post({ a: 'login', name, pin }) } catch (e) { return msg('No connection. Try again.') }
    if (d.err === 'pin') return msg('Wrong PIN for this name. Forgot it? Ask your lecturer to reset it.');
    if (d.err === 'wait') return msg('Too many tries. Wait 10 minutes.');
    if (!d.ok) return msg('Something went wrong. Try again.');
    let st = {}; try { st = JSON.parse(LS.getItem('ce2vd_state') || '{}') } catch (e) {}
    const mine = (st.name || '').trim().toLowerCase() === d.name.toLowerCase(), unsaved = hh(blob()) !== LS.getItem('ce2vd_bkh');
    if (d.data && !(mine && unsaved)) {
      let o = {}; try { o = JSON.parse(d.data) } catch (e) {}
      wipe(); Object.keys(o).forEach(k => LS.setItem(k, o[k]));
      LS.setItem('ce2vd_acct', JSON.stringify({ name: d.name, pin })); LS.setItem('ce2vd_bkh', hh(blob()));
    } else {
      if (!mine) { wipe(); st = {} }
      st = Object.assign({ xp: 0, done: {}, boss: {}, streak: 0, last: '', freezes: 0, perfect: 0, badges: [], best: 0, coins: 0 }, st, { name: d.name }); LS.setItem('ce2vd_state', JSON.stringify(st));
      LS.setItem('ce2vd_acct', JSON.stringify({ name: d.name, pin })); LS.removeItem('ce2vd_bkh');
      await window.ce2Backup(true);
    }
    location.reload();
  }
  function gate() {
    if (!window.CE2_API || acct() || /\/(teacher|quest)\//.test(location.pathname)) return;
    let st = {}; try { st = JSON.parse(LS.getItem('ce2vd_state') || '{}') } catch (e) {}
    const w = document.createElement('div');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(8,6,18,.97);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;color:#ece8ff';
    w.innerHTML = '<div style="max-width:380px;width:100%;background:#17142a;border:1px solid #4a3f7a;border-radius:18px;padding:20px;line-height:1.5">' +
      '<div style="font-size:22px;font-weight:800;margin-bottom:4px">👋 College English 2</div>' +
      '<div style="color:#a59fc4;font-size:14px;margin-bottom:12px">First time? Type your name and choose a 4-number PIN.<br>Used it before? Type the SAME name and PIN to get your progress back on any phone or laptop.</div>' +
      '<input id="ce2n" placeholder="Full name, e.g. Ani Lestari" maxlength="60" style="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #4a3f7a;background:#0f0d1c;color:#ece8ff;font-size:16px;margin-bottom:8px">' +
      '<input id="ce2p" placeholder="4-number PIN" inputmode="numeric" maxlength="4" style="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #4a3f7a;background:#0f0d1c;color:#ece8ff;font-size:16px;letter-spacing:6px">' +
      '<button id="ce2g" style="width:100%;margin-top:12px;padding:12px;border:0;border-radius:12px;background:#9b7bff;color:#fff;font-weight:800;font-size:16px;cursor:pointer">Continue ▸</button>' +
      '<div id="ce2m" style="margin-top:10px;color:#ffc857;font-size:14px;min-height:20px"></div>' +
      '<div style="color:#a59fc4;font-size:12px">Remember your PIN. Don\'t share it.</div></div>';
    document.body.appendChild(w);
    ['keydown', 'keyup', 'keypress'].forEach(t => w.addEventListener(t, e => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Enter') go() }));
    const $ = id => w.querySelector('#' + id), go = () => login($('ce2n').value, $('ce2p').value.trim(), t => $('ce2m').textContent = t);
    if (st.name) $('ce2n').value = st.name; $('ce2g').onclick = go;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', gate); else gate();
  setInterval(() => window.ce2Backup(), 30000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') window.ce2Backup(true) });
  addEventListener('pagehide', () => window.ce2Backup(true));
})();
