// Runs on GitHub before anything goes live:  node check.mjs [address of the list that is live now]
// It checks the signature with a different tool than the app uses, so a mistake in one can't hide in the other.
import {readFileSync, readdirSync} from 'node:fs'; import {createPublicKey, verify} from 'node:crypto'; import './rules-check.js';
const stop = t => { console.error('Not sent out: ' + t); process.exit(1); };
const key = readFileSync('public-key.txt', 'utf8').trim(); if (!/^[A-Za-z0-9+/]{43}=$/.test(key)) stop('public-key.txt has no key yet. Create your login on your App Updates page first.');
const pub = createPublicKey({key: {kty: 'OKP', crv: 'Ed25519', x: key.replaceAll('+', '-').replaceAll('/', '_').replace('=', '')}, format: 'jwk'});
const open = e => { try { return typeof e.list === 'string' && verify(null, Buffer.from('safety-round-rules-v1\n' + e.list), pub, Buffer.from(e.sig, 'base64')) ? JSON.parse(e.list) : null; } catch { return null; } };
const lost = readdirSync('.').find(f => /^cases?[-.].*json$/.test(f)); if (lost) stop(`${lost} belongs to The Whole Town Was Listening. Delete it here and upload it to your whole-town-cases page. Safety Round has not changed.`);
let file; try { file = JSON.parse(readFileSync('rules.json', 'utf8')); } catch { stop('rules.json is damaged.'); }
if (file.for && file.for !== 'Safety Round') stop(`this list was signed for ${file.for}, not Safety Round. Upload it to that app's page.`);
if (!file.signed) stop('rules.json is not signed. Sign it on your App Updates page.'); const d = open(file); if (!d) stop('the signature is wrong. This file was changed after signing, or signed with another key.');
const bad = checkRules(d); if (bad.length) stop('\n- ' + bad.join('\n- '));
if (process.argv[2]) { let live; try { const r = await fetch(process.argv[2], {cache: 'no-store'}); if (r.ok) live = open(await r.json()); } catch {}
  if (live?.version > d.version) stop(`the live list is number ${live.version}, newer than this one (${d.version}).`);
  if (live?.version === d.version && JSON.stringify(live) !== JSON.stringify(d)) stop('this list is different but has the same number, so nobody would get it.'); }
console.log(`Good: signed, number ${d.version}, ${Object.keys(d.types).length} kinds of equipment, ${Object.values(d.types).reduce((a, t) => a + t.rules.length, 0)} rules.`);
