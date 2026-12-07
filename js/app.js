(async () => {
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const getJSON = u => fetch(u).then(r => { if (!r.ok) throw Error(u); return r.json(); });
const TYPES = { notes:'Lecture Notes', presentations:'Presentations', assignments:'Assignments', 'question-papers':'Question Papers', programs:'Sample Programs', references:'Reference Materials' };
const page = document.body.dataset.page, app = $('#app'), q = new URLSearchParams(location.search);
const img = (src, alt, cls) => `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" onerror="this.onerror=null;this.replaceWith(Object.assign(document.createElement('div'),{className:'ph ${cls}',textContent:'${esc(alt).trim().charAt(0)}'}))">`;

let cfg, idx;
try { [cfg, idx] = await Promise.all([getJSON('data/faculty-config.json'), getJSON('data/academic-index.json')]); }
catch (e) { app.innerHTML = `<div class="empty"><h2>Data could not be loaded</h2><p>Serve this folder through an HTTP server (for example <code>python -m http.server</code>) or deploy it to a static host. Pages opened with file:// cannot read the JSON files.</p></div>`; return; }

const subs = [];
for (const y of idx.years) for (const b of y.branches) for (const s of b.semesters) for (const f of s.subjects)
  subs.push({ file: f, year: y.year, branch: b.code, branchName: b.name || b.code, sem: s.code });
await Promise.all(subs.map(async s => {
  try { Object.assign(s, await getJSON(s.file)); } catch (e) { s.name = s.file; s.modules = []; }
  s.id = s.file.split('/').pop().replace(/\.json$/, '');
  s.modules = s.modules || [];
}));
const F = cfg.faculty, C = cfg.college, S = cfg.site, cur = idx.currentYear;
const nMods = s => s.modules.length;
const nRes = s => s.modules.reduce((n, m) => n + (m.materials || []).length, 0);
const link = (s, t) => `subject.html?id=${encodeURIComponent(s.id)}${t ? '&type=' + encodeURIComponent(t) : ''}`;
const card = (s, t) => `<article class="card"><h3>${esc(s.name)}</h3>
  <div class="tags"><span class="tag">${esc(s.code)}</span><span class="tag">${esc(s.branch)}</span><span class="tag">${esc(s.sem)}</span>${s.scheme ? `<span class="tag">${esc(s.scheme)}</span>` : ''}</div>
  ${s.description ? `<p class="muted">${esc(s.description)}</p>` : ''}
  <p>${nMods(s)} module${nMods(s) === 1 ? '' : 's'} · ${esc(s.year)}</p><a class="btn" href="${link(s, t)}">View Subject</a></article>`;

// Shell
const nav = [['index.html','Home'],['subjects.html','Subjects'],['archive.html','Academic Archive'],['profile.html','Faculty Profile']];
$('#header').outerHTML = `<header class="top"><div class="in">
  <a class="brand" href="index.html">${img(C.logo, C.short, 'logo')}<span>${esc(S.title)}</span></a>
  <button id="menu" aria-label="Toggle menu">Menu</button>
  <nav id="nav">${nav.map(([h, t]) => `<a href="${h}" class="${h.startsWith(page) || (page === 'subject' && h === 'subjects.html') ? 'on' : ''}">${t}</a>`).join('')}</nav>
  <button id="theme" aria-label="Toggle light or dark theme">Dark mode</button></div></header>`;
$('#footer').outerHTML = `<footer><p><b>${esc(C.name)}</b></p><p>${esc(F.name)} · ${esc(F.department)}</p>
  <p>${F.email ? `<a href="mailto:${esc(F.email)}">${esc(F.email)}</a> · ` : ''}<a href="${esc(C.website)}" target="_blank" rel="noopener">${esc(C.website)}</a></p>
  <p>© ${new Date().getFullYear()} ${esc(S.copyrightHolder || C.short)}. All rights reserved.</p></footer>`;
$('#menu').onclick = () => $('#nav').classList.toggle('open');
const th = $('#theme'), setT = t => { document.documentElement.dataset.theme = t; th.textContent = t === 'dark' ? 'Light mode' : 'Dark mode'; try { localStorage.setItem('theme', t); } catch (e) {} };
th.onclick = () => setT(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
setT(document.documentElement.dataset.theme || 'light');
document.title = document.title.replace('VJCET-CSE LECTURES', S.title);

const list = (title, arr) => arr && arr.length ? `<section><h2>${title}</h2><div class="chips">${arr.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div></section>` : '';
const intro = F.intro || `${F.name} is an ${F.designation} in the Department of ${F.department} at ${C.name}${F.qualification ? `, with a qualification of ${F.qualification}` : ''}${F.experience ? ` and ${F.experience} of teaching experience` : ''}.`;

const pages = {
index() {
  const cs = subs.filter(s => s.year === cur);
  const stats = [['Current Academic Year', cur], ['Academic Years', idx.years.length], ['Subjects', subs.length], ['Branches', new Set(subs.map(s => s.branch)).size], ['Modules', subs.reduce((n, s) => n + nMods(s), 0)], ['Learning Resources', subs.reduce((n, s) => n + nRes(s), 0)]];
  return `<div class="hero">${img(F.photo, F.name, 'pic')}<div>
    <p class="welcome">${esc(S.welcome)}</p><h1>${esc(F.name)}</h1>
    <p><b>${esc(F.designation)}</b><br>${esc(F.department)}<br>${esc(C.name)}</p><p>${esc(intro)}</p>
    <div class="actions"><a class="btn" href="subjects.html">Explore Subjects</a><a class="btn alt" href="profile.html">View Faculty Profile</a><a class="btn alt" href="archive.html">Academic Archive</a></div></div></div>
  <section><h2>Academic Overview</h2><div class="stats">${stats.map(([l, v]) => `<div class="stat"><b>${esc(v)}</b>${l}</div>`).join('')}</div></section>
  <section><h2>Currently Handled Subjects</h2>${cs.length ? `<div class="grid">${cs.map(s => card(s)).join('')}</div>` : '<div class="empty">No subjects are listed for the current academic year.</div>'}</section>
  ${list('Areas of Expertise', F.expertise)}
  <section><h2>Quick Access</h2><div class="chips">${Object.entries(TYPES).map(([k, v]) => `<a class="chip" href="subjects.html?type=${k}">${v}</a>`).join('')}</div></section>`;
},
subjects() {
  const t = q.get('type');
  const st = { y: q.get('year') || cur, b: '', s: '' };
  if (!idx.years.some(y => y.year === st.y)) st.y = '';
  const html = `<h1>Subjects</h1>${t && TYPES[t] ? `<p class="muted">Showing ${TYPES[t]} when you open a subject. <a href="subjects.html">Clear</a></p>` : ''}
   <div class="filters"><label>Academic Year<select id="fy"></select></label><label>Branch<select id="fb"></select></label><label>Semester<select id="fs"></select></label></div><div id="out"></div>`;
  setTimeout(() => {
    const opts = (el, vals, v) => { el.innerHTML = '<option value="">All</option>' + vals.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join(''); };
    const uniq = a => [...new Set(a)];
    const draw = () => {
      const inY = subs.filter(s => !st.y || s.year === st.y);
      const bs = uniq(inY.map(s => s.branch)); if (!bs.includes(st.b)) st.b = '';
      const inB = inY.filter(s => !st.b || s.branch === st.b);
      const ss = uniq(inB.map(s => s.sem)).sort(); if (!ss.includes(st.s)) st.s = '';
      opts($('#fy'), idx.years.map(y => y.year), st.y); opts($('#fb'), bs, st.b); opts($('#fs'), ss, st.s);
      const r = inB.filter(s => !st.s || s.sem === st.s);
      $('#out').innerHTML = r.length ? `<div class="grid">${r.map(s => card(s, t)).join('')}</div>` : '<div class="empty">No subjects match these filters.</div>';
    };
    $('#fy').onchange = e => { st.y = e.target.value; draw(); };
    $('#fb').onchange = e => { st.b = e.target.value; draw(); };
    $('#fs').onchange = e => { st.s = e.target.value; draw(); };
    draw();
  });
  return html;
},
subject() {
  const s = subs.find(x => x.id === q.get('id'));
  if (!s) return '<div class="empty"><h2>Subject not found</h2><a class="btn" href="subjects.html">Browse subjects</a></div>';
  const t = q.get('type');
  document.title = `${s.name} | ${S.title}`;
  const chips = `<div class="chips"><a class="chip ${t ? '' : 'on'}" href="${link(s)}">All</a>${Object.entries(TYPES).map(([k, v]) => `<a class="chip ${t === k ? 'on' : ''}" href="${link(s, k)}">${v}</a>`).join('')}</div>`;
  const mods = s.modules.map(m => {
    const ms = (m.materials || []).filter(x => !t || x.type === t);
    const groups = Object.entries(TYPES).map(([k, v]) => { const g = ms.filter(x => x.type === k); return g.length ? `<h4>${v}</h4><ul class="res">${g.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>${x.description ? `<br><span class="muted">${esc(x.description)}</span>` : ''}</li>`).join('')}</ul>` : ''; }).join('');
    return `<details ${t || s.modules.length < 6 ? 'open' : ''}><summary>Module ${esc(m.number)}: ${esc(m.title)}</summary><div>${groups || '<div class="empty">No materials available here yet.</div>'}</div></details>`;
  }).join('');
  return `<p><a href="subjects.html">← All subjects</a></p><h1>${esc(s.name)}</h1>
   <div class="tags"><span class="tag">${esc(s.code)}</span><span class="tag">${esc(s.year)}</span><span class="tag">${esc(s.branchName)}</span><span class="tag">${esc(s.sem)}</span>${s.scheme ? `<span class="tag">${esc(s.scheme)}</span>` : ''}</div>
   ${s.description ? `<p>${esc(s.description)}</p>` : ''}<p class="muted">${nMods(s)} modules · ${nRes(s)} resources · Faculty: ${esc(F.name)}</p>
   <h2>Filter by resource type</h2>${chips}<section><h2>Modules</h2>${mods || '<div class="empty">No modules added yet.</div>'}</section>`;
},
archive() {
  const body = [...idx.years].reverse().map(y => `<details ${y.year === cur ? 'open' : ''}><summary>${esc(y.year)}${y.year === cur ? '<span class="cur">Current</span>' : ''}</summary><div>
    ${y.branches.map(b => `<details open><summary>${esc(b.name || b.code)}</summary><div>${b.semesters.map(se => `<h4>${esc(se.code)}</h4><div class="grid">${subs.filter(s => s.year === y.year && s.branch === b.code && s.sem === se.code).map(s => card(s)).join('')}</div>`).join('')}</div></details>`).join('')}</div></details>`).join('');
  return `<h1>Academic Archive</h1><p class="muted">Content from current and previous academic years.</p>${body}`;
},
profile() {
  const row = (l, v) => v ? `<p><b>${l}:</b> ${esc(v)}</p>` : '';
  return `<h1>Faculty Profile</h1><div class="cols"><div>${img(F.photo, F.name, 'pic')}</div><div>
   <h2>${esc(F.name)}</h2>${row('Designation', F.designation)}${row('Department', F.department)}${row('Qualification', F.qualification)}${row('Teaching Experience', F.experience)}${row('College', C.name)}
   ${F.email ? `<p><b>Email:</b> <a href="mailto:${esc(F.email)}">${esc(F.email)}</a></p>` : ''}<p>${esc(intro)}</p></div></div>
   ${list('Areas of Expertise', F.expertise)}${list('Research Interests', F.researchInterests)}${list('Achievements', F.achievements)}${list('Publications', F.publications)}
   <section><h2>Subjects Taught</h2><div class="chips">${[...new Set(subs.map(s => s.name))].map(n => `<span class="chip">${esc(n)}</span>`).join('')}</div></section>`;
}};
app.innerHTML = pages[page]();
})();
