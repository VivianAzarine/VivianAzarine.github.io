// Supporting sections: teams, certificates and skills.

/* ---------- teams ---------- */
const ROLES = [
  ['Head of Entrepreneurship', 'HIMATIF Unpad, 2026 to now', '+26.9%', 'profit', 'Leads six people across three programs: the merchandise outlet, a website development service and identity kits for new students. Profit rose from Rp5.24 million to Rp6.65 million.'],
  ['Entrepreneurship staff', 'HIMATIF Unpad, 2025', '730', 'items sold', 'Ran sales for nine merchandise lines and analyzed the margin on each product.'],
  ['Academic and Career Development staff', 'BEM FMIPA Unpad, 2025', '36 + 36', 'mentors, mentees', 'Designed and ran the department’s first mentoring program, matching people by interest and field of study. Also managed a community group of more than 100 members.'],
  ['Sponsorship and Media Partner staff', 'Informatics Festival, 2025', '25+', 'media partners', 'Found and followed up media partners across universities, and tracked each one until the deal was agreed.'],
  ['Event staff', 'PRABU Unpad, 2025', '10,000+', 'participants', 'Helped coordinate the university’s orientation for new students.']
];
$('roles').innerHTML = ROLES.map(([t, o, n, u, d], i) => `<details class="role" name="role"${i ? '' : ' open'}><summary><span><h3>${t}</h3><small>${o}</small></span><b>${n.replace(/\+/g, '<i>+</i>')}<small>${u}</small></b></summary><p>${d}</p></details>`).join('');
/* ---------- certificates ---------- */
const CERTS = [
  ['coursera', 'Foundations: Data, Data, Everywhere', 'Google on Coursera', '17 July 2026', 'The first of eight courses in the Google Data Analytics certificate.', 'https://coursera.org/verify/DN6ALYKO1EQS'],
  ['dicoding', 'Belajar Dasar AI', 'Dicoding', '28 March 2026', 'AI fundamentals: data for AI, machine learning and deep learning. Ten hours, with a final exam. Valid until 28 March 2029.', 'https://www.dicoding.com/certificates/0LZ0YQED3X65'],
  ['revou', 'Intro to Data Analytics', 'RevoU', '30 January 2026', 'A one-week online mini course.'],
  ['python', 'Python', 'Kaggle', '30 May 2026', 'The Kaggle Learn course on Python.'],
  ['programming', 'Intro to Programming', 'Kaggle', '17 May 2026', 'The Kaggle Learn course on programming basics.'],
  ['efset', 'English, C1 Advanced', 'EF SET', '22 December 2026', 'Overall score 61 of 100. Reading 58, listening 64.', 'https://cert.efset.org/fb295C'],
  ['bizschool', 'UMKM Melek Finansial', 'Bizschool', '1 March 2026', 'A two-day workshop on writing financial reports for small businesses, batch 11.'],
  ['prabu', 'PKKMB-PRABU committee', 'Universitas Padjadjaran', '15 August 2025', 'For serving on the committee of the university’s orientation, 11 to 15 August 2025. The student number is covered here.'],
  ['pengembara', 'Pengembara, series 6', 'BP2D, West Java', '10 April 2025', 'Participant in a forum on evaluating how evenly secondary education quality is spread across West Java, held 19 March 2025.']
];
{
  const N = CERTS.length, STEP = 360 / N, ring = $('ring'), spin = $('spin'), BACK = ['#2b525a', '#3d656c', '#22464e'];
  spin.innerHTML = CERTS.map(([f, t, w], i) => `<button type="button" class="cert" style="--c:${BACK[i % 3]}" aria-label="View certificate: ${t}, ${w}"><span class="back"></span><span><img src="cert-${f}.webp" alt="" loading="lazy" draggable="false"></span></button>`).join('');
  const cards = [...spin.children]; let R = 500, a = 0, v = 0, goal = null, hold = null, seen = false, idle = 0, front = 0, last = 0, open = 0;
  const lay = () => { const w = cards[0].offsetWidth; R = (w / 2 / Math.tan(Math.PI / N)) * 1.1; cards.forEach((c, i) => { c.style.transform = `rotateY(${i * STEP}deg) translateZ(${R}px)`; }); };
  addEventListener('resize', lay); lay();
  const nameIt = (i) => { front = i; $('nt').textContent = CERTS[i][1]; $('nw').textContent = `${CERTS[i][2]}, ${CERTS[i][3]}`; };
  const near = (i) => { const want = -i * STEP; return want + Math.round((a - want) / 360) * 360; };
  const turn = (d) => { const base = goal ?? Math.round(a / STEP) * STEP; goal = base - d * STEP; v = 0; idle = 6; };
  const show = (i) => {
    open = (i + N) % N; const [f, t, w, when, d, url] = CERTS[open];
    $('li').src = `cert-${f}.webp`; $('li').alt = `Certificate: ${t}, ${w}`; $('lt').textContent = t; $('lw').textContent = `${w}, ${when}`; $('ld').textContent = d;
    const v2 = $('lv'); v2.textContent = ''; if (url) { const l = document.createElement('a'); l.href = url; l.textContent = `Verify with ${w.replace('Google on ', '')}`; l.style.fontWeight = 600; v2.append(l); } v2.hidden = !url;
    goal = near(open); idle = 6; if (!$('look').open) $('look').showModal();
  };
  $('cprev').addEventListener('click', () => turn(-1)); $('cnext').addEventListener('click', () => turn(1)); $('copen').addEventListener('click', () => show(front));
  $('lprev').addEventListener('click', () => show(open - 1)); $('lnext').addEventListener('click', () => show(open + 1)); $('lx').addEventListener('click', () => $('look').close());
  $('look').addEventListener('click', (e) => { if (e.target === $('look')) $('look').close(); });
  $('look').addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(open - 1); if (e.key === 'ArrowRight') show(open + 1); });
  $('certs').addEventListener('keydown', (e) => { if ($('look').open) return; if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); });
  cards.forEach((c, i) => { c.addEventListener('click', (e) => { if (hold?.moved > 8 || (ring.moved > 8 && e.detail)) return; show(i); }); c.addEventListener('focus', () => { if (c.matches(':focus-visible')) { goal = near(i); idle = 6; } }); });
  ring.addEventListener('pointerdown', (e) => { hold = { x: e.clientX }; ring.moved = 0; goal = null; v = 0; ring.classList.add('hold'); });
  addEventListener('pointermove', (e) => { if (!hold) return; const dx = e.clientX - hold.x; hold.x = e.clientX; ring.moved += Math.abs(dx); v = dx * 0.22; a += v; idle = 4; });
  const drop = () => { if (!hold) return; hold = null; ring.classList.remove('hold'); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = performance.now(); requestAnimationFrame(tick); } }); watch.observe(ring);
  const tick = (now) => {
    if (!seen) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; idle = Math.max(0, idle - dt);
    if (!hold) {
      if (goal !== null) { a = calm.matches ? goal : lerp(a, goal, 1 - Math.exp(-dt * 8)); if (Math.abs(a - goal) < 0.05) { a = goal; goal = null; } }
      else if (Math.abs(v) > 0.05) { a += v; v *= Math.exp(-dt * 3.2); if (Math.abs(v) <= 0.05 || Math.abs(v) < 0.6) { goal = Math.round((a + v * 4) / STEP) * STEP; v = 0; } }
      else if (!idle && !calm.matches && !$('look').open && !ring.matches(':hover')) a -= dt * 9;
    }
    spin.style.transform = `translateZ(${-R}px) rotateX(-7deg) rotateY(${a}deg)`;
    const f = ((Math.round(-a / STEP) % N) + N) % N; if (f !== front) nameIt(f);
    requestAnimationFrame(tick);
  };
  spin.style.transform = `translateZ(${-R}px) rotateX(-7deg)`;
}

/* ---------- skills, each tied to where it was used ---------- */
const K = ['Karhutla', '#karhutla'], F = ['RDF Screening', '#rdf'], P = ['Datascape', '#comps'], W = ['EcoWatt AI', '#ecowatt'], BIRD = ['Bird Sound Classifier', '#more'], PICK = ['Color Picker AI', '#more'], LMS = ['VerSiB LMS', '#more'];
const TECH = {
  Python: [[K, 'Ranking model and map'], [F, 'Data audit and optimization'], [P, 'Image models'], [W, 'Web app'], [BIRD, 'Audio models']],
  pandas: [[K, 'Joined satellite, weather and land data'], [F, 'Cleaned 1,847 rows down to 851']],
  'scikit-learn': [[F, 'K-Means, Ridge and Random Forest'], [P, 'Logistic regression on image features'], [W, 'K-Means and Decision Tree'], [PICK, 'K-Means on pixels']],
  'LightGBM and SHAP': [[K, 'Predicts which hotspots grow, and explains why']],
  PyTorch: [[P, 'Trained ConvNeXt and CLIP models']],
  'Maps with GeoPandas': [[K, 'Interactive map of the top 20 hotspots']],
  Streamlit: [[W, 'Four-step app, live online'], [PICK, 'Live online']],
  'SQL and databases': [[LMS, 'Designed the database schema']],
  Figma: [[LMS, 'Designed the interface']],
  'Excel and Google Sheets': [[['Spreadsheets'], 'PivotTables, formulas, conditional formatting and charts']]
};
const SOFT = {
  'Data auditing': [[F, 'A third of the national rows looked like rounded estimates']],
  'Margin and profit analysis': [[['HIMATIF', '#teams'], 'Department profit rose 26.9%'], [['Bizschool', '#certs'], 'Workshop on financial reports']],
  'Team leadership': [[['HIMATIF', '#teams'], 'Six people, three programs']],
  Coordination: [[['Informatics Festival', '#teams'], '25+ media partners'], [['PRABU', '#teams'], 'Orientation for 10,000+ participants']],
  Presenting: [[['IBCC', '#more'], 'Pitched a business case to industry judges as a semifinalist']],
  'English, C1': [[['EF SET', '#certs'], 'Score 61 of 100']]
};
{
  const all = { ...TECH, ...SOFT };
  const pick = (name) => {
    document.querySelectorAll('.bag button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === name));
    $('pt').textContent = name;
    $('pl').innerHTML = all[name].map(([[t, h], d], i) => `<li style="animation-delay:${i * 45}ms">${h ? `<a href="${h}">` : '<div>'}<b>${t}</b><span>${d}</span>${h ? '</a>' : '</div>'}</li>`).join('');
  };
  for (const [id, set] of [['tech', TECH], ['soft', SOFT]]) {
    $(id).innerHTML = Object.keys(set).map((n) => `<button type="button" aria-pressed="false">${n}</button>`).join('');
    $(id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; pick(b.textContent); if (innerWidth <= 900) $('proof').scrollIntoView({ block: 'nearest' }); });
  }
  pick('Python');
}
