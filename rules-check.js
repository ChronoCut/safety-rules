// Checks a rules list before anyone relies on it. Used by the app, the editor and the automatic check on GitHub.
// Returns a list of problems in plain words. An empty list means it is safe to use.
globalThis.checkRules = d => {
  const bad = [], say = (w, t) => { if (bad.length < 20) bad.push(`${w}: ${t}`); }, text = (v, w, max = 400) => { if (typeof v !== 'string' || !v.trim() || v.length > max || /[<>]/.test(v)) say(w, 'needs plain text, up to ' + max + ' letters, without < or >'); };
  const day = v => /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v)), KEY = /^[a-z][a-z0-9]{0,14}$/, obj = v => v && typeof v === 'object' && !Array.isArray(v), list = v => Array.isArray(v);
  if (!obj(d) || d.format !== 1) return ['This is not a rules list this app can read'];
  if (!Number.isInteger(d.version) || d.version < 2026010100 || d.version > 2099123199) say('Version', 'must be a number such as 2027041501');
  if (!day(d.date)) say('Date', 'must look like 2027-04-15'); text(d.note, 'What changed', 600);
  if (!list(d.history) || !d.history.every(h => obj(h) && day(h.date) && typeof h.note === 'string' && !/[<>]/.test(h.note))) say('History', 'has a broken entry');
  if (!obj(d.levels) || !obj(d.round) || !obj(d.own) || !list(d.own.plan) || !list(d.own.public)) return [...bad, 'A main section is missing'];
  Object.entries(d.levels).forEach(([k, v]) => text(v, 'Label ' + k, 30)); ['m4', 'month', 'w2', 'w1'].forEach(k => text(d.round[k], 'Schedule note ' + k));
  if (!obj(d.types) || Object.keys(d.types).length < 1) return [...bad, 'There is no equipment in the list'];
  for (const [k, t] of Object.entries(d.types)) {
    const w = t?.name || k; if (!KEY.test(k) || !obj(t)) { say(k, 'has a broken name'); continue; }
    text(t.name, w, 40); text(t.short, w, 24); if (t.kindHint !== undefined) text(t.kindHint, w); if (!Number.isInteger(t.limit) || t.limit < 1 || t.limit > 400) say(w, 'the longest gap between checks must be 1 to 400 days');
    const kinds = obj(t.kinds) ? Object.keys(t.kinds) : [], checks = (c, p) => list(c) && c.length && c.length < 15 ? c.forEach((x, n) => text(x, `${w}, ${p} ${n + 1}`, 140)) : say(w, 'needs a checklist'); checks(t.checks, 'checklist line');
    kinds.forEach(x => { if (!KEY.test(x)) say(w, 'has a broken kind'); text(t.kinds[x], w, 70); });
    Object.values(t.by || {}).forEach(b => { if (b.checks) checks(b.checks, 'checklist line'); if (b.days !== undefined && !(b.days >= 1 && b.days <= 31)) say(w, 'has a broken schedule'); });
    const scope = (x, n) => { for (const p of ['starts', 'ends']) if (x[p] !== undefined && !day(x[p])) say(w, `${n}: the ${p} date must look like 2027-04-15`); if (x.kinds && !(list(x.kinds) && x.kinds.every(q => q === '' || kinds.includes(q)))) say(w, `${n}: names a kind that doesn't exist`); if (x.states && !(list(x.states) && x.states.every(q => /^[A-Z]{2}$/.test(q)))) say(w, `${n}: states need two capital letters`); };
    const keys = new Set(); if (!list(t.fields) || !list(t.jobs) || !list(t.rules) || !t.rules.length) { say(w, 'is missing its dates, due dates or rules'); continue; }
    for (const f of t.fields) { if (!KEY.test(f.key)) say(w, 'has a broken date'); keys.add(f.key); text(f.label, w, 60); if (f.hint !== undefined) text(f.hint, w, 140); scope(f, f.label); }
    for (const j of t.jobs) { text(j.due, w, 50); scope(j, j.due); if (!KEY.test(j.key) || !obj(j.from) || !Object.keys(j.from).length || !Object.entries(j.from).every(([f, m]) => keys.has(f) && Number.isInteger(m) && m >= 0 && m <= 600)) say(w, `${j.due}: must count 0 to 600 months from a date on the form`); }
    t.rules.forEach((r, n) => { const p = `${w}, rule ${n + 1}`; text(r.t, p); text(r.s, p, 140); if (!d.levels[r.l]) say(p, 'needs to say who makes it'); if (r.u !== undefined && !/^https:\/\/[\w.-]+(\/[^\s"'<>]*)?$/.test(r.u)) say(p, 'the link must start with https://'); scope(r, 'rule ' + (n + 1)); });
  }
  return bad;
};
