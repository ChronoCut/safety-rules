const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), nice = d => new Date(d + 'T12:00').toLocaleDateString('en-US', {year: 'numeric', month: 'long', day: 'numeric'});
fetch('rules.json', {cache: 'no-cache'}).then(r => r.json()).then(x => {
  const d = x.signed ? JSON.parse(x.list) : x;
  document.getElementById('top').textContent = `Updated ${nice(d.date)}. ${d.note}`;
  document.getElementById('list').innerHTML = Object.values(d.types).map(t => `<h2>${esc(t.name)}</h2><ul class="rules">${t.rules.map(r => `<li><span class="lv ${esc(r.l)}">${esc(d.levels[r.l])}${r.states ? ' ' + esc(r.states.join(', ')) : ''}</span> ${r.starts ? `<b>From ${nice(r.starts)}:</b> ` : ''}${r.kinds && t.kinds ? `<b>${esc(r.kinds.filter(Boolean).map(k => t.kinds[k]).join('; '))}:</b> ` : ''}${esc(r.t)} <span class="dim">${r.u ? `<a href="${esc(r.u)}" rel="noopener">${esc(r.s)}</a>` : esc(r.s)}</span></li>`).join('')}</ul>`).join('');
  document.getElementById('hist').innerHTML = d.history.map(h => `<li><b>${nice(h.date)}</b><br>${esc(h.note)}</li>`).join('');
}).catch(() => { document.getElementById('list').innerHTML = '<p class="bad">The rules could not be loaded. Reload the page to try again.</p>'; });
