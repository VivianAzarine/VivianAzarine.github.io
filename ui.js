// Page behaviour that works without 3D: lists, controls, stretchy letters, scene rail.
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// Shared state read by world.js
const app = { p: 0, pin: 0, kwh: 250, people: 3, shake: 0, mouse: { x: -9999, y: -9999, seen: false } };

/* ---------- rows that open on hover, tap or focus ---------- */
const RED = ['#12343b', '#fff'], BLUE = RED, GREEN = RED, SUN = RED;
const shot = (f, alt, url) => `<button type="button" class="shot${url ? ' win' : ''}" aria-label="Enlarge: ${alt}">${url ? `<span class="bar">${url}</span>` : ''}<img src="${f}" alt="${alt}"></button>`;
const rows = (id, list) => {
  const box = $(id);
  box.innerHTML = list.map(([t, d, [c, ink], big, text, extra = ''], i) => `<div class="item${i ? '' : ' on'}" style="--c:${c};--t:${ink}"><button type="button" aria-expanded="${!i}" aria-controls="${id}${i}"><h3>${t}</h3><span>${d}</span></button><div class="more" id="${id}${i}">${big ? `<strong class="got">${big}</strong>` : ''}${extra.startsWith('<button') ? extra + text : text + extra}</div></div>`).join('');
  const items = [...box.children], heads = items.map((r) => r.firstElementChild), wide = matchMedia('(min-width:901px)');
  const open = (k, shut) => { items.forEach((r, i) => { const on = i === k && !shut; r.classList.toggle('on', on); heads[i].setAttribute('aria-expanded', on); }); follow(); };
  heads.forEach((h, i) => {
    h.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch' && wide.matches) open(i); });
    h.addEventListener('focus', () => { if (wide.matches && h.matches(':focus-visible')) open(i); });
    h.addEventListener('click', () => {
      const y = h.getBoundingClientRect().top; open(i, !wide.matches && items[i].classList.contains('on'));
      if (!wide.matches) scrollBy({ top: h.getBoundingClientRect().top - y, behavior: 'instant' });   // the row stays under the finger
    });
  });
  // The side panel needs room for its tallest entry, so nothing below it jumps.
  // It also follows the scroll, so the text stays in view beside the row being read.
  const follow = () => { const n = box.querySelector('.on .more'); if (n && wide.matches) box.style.setProperty('--y', `${clamp(96 - box.getBoundingClientRect().top, 0, Math.max(0, box.offsetHeight - n.offsetHeight))}px`); };
  addEventListener('scroll', follow, { passive: true });
  const size = () => box.style.setProperty('--h', wide.matches ? `${Math.max(...items.map((r) => r.lastElementChild.offsetHeight))}px` : '0');
  addEventListener('resize', size); box.querySelectorAll('img').forEach((m) => m.addEventListener('load', size)); document.fonts?.ready.then(size); size();
};
rows('built', [
  ['Color Picker AI', 'Built on my own', SUN, '', '<p>Upload a picture and it finds the main colors, with the hex code and share of each. It’s for anyone who wants a palette from a photo they like. K-Means groups the pixels.</p>', shot('shot-color.webp', 'Color Picker AI showing five colors taken from a picture', 'color-picker240014.streamlit.app')],
  ['Bird Sound Classifier', 'Team of three, Schematics NPC 2026', GREEN, '0.636 to 0.769', '<p>Listens to a short recording and names the bird: Bondol Jawa, Kutilang or Cendrawasih. If the model has never met that bird, it says so. We trained on 1,826 clips, and the numbers are our first and best Macro F1.</p>', shot('shot-bird.webp', 'Spectrograms of three bird species and one test clip')],
  ['VerSiB LMS', 'Team of three, web app', RED, '', '<p>A course website where students enroll, take quizzes and see how far they’ve come. I designed the screens in Figma and the database schema.</p>', shot('shot-versib2.webp', 'VerSiB course page with enrolled and available courses')]
]);
$('built0').insertAdjacentHTML('beforeend', '<a href="https://color-picker240014.streamlit.app/">Open the live app</a>');
rows('comps', [
  ['IBCC', 'Semifinalist, Ganesha Business Festival ITB, 2025 and 2026', RED, 'AI that still feels human', '<p>Companies bring a real problem and student teams pitch an answer. In 2026, Zurich Indonesia asked how to use AI in health insurance without losing the human side.</p><p>Our team of four proposed one app in place of several, claim updates that explain a rejection, and a quick handover from chatbot to person. The 2025 case was SeaBank.</p>'],
  ['Young Entrepreneur Days', 'Semifinalist, Universitas Indonesia, 2025', SUN, 'Which battery should a forklift run on?', '<p>The case came from PT Bina Pertiwi, which distributes Komatsu forklifts. The choices were lead acid, lithium and hydrogen.</p><p>We scored them on emissions, running cost, safety and readiness, and lithium came out on top. Then we planned for its weak spots, such as battery recycling.</p>'],
  ['Gemastik XIX, data mining', 'Passed university selection, 2026', GREEN, 'A model is only as good as its data', '<p>That’s my lesson from this one. Our entry looked for regions whose waste could become fuel, and a third of the national rows held only rounded figures.</p><a href="#rdf">See RDF Screening</a>'],
  ['Datascape', 'Participant, 2026', BLUE, 'Safe, damaged or something else?', '<p>The task was to sort parcel photos into three groups, as a team of three. What I learned is that combining different kinds of model helped more than tuning a single one.</p>'],
  ['Schematics NPC', 'Participant, ITS, 2026', GREEN, 'Knowing when to say “unknown”', '<p>The task was to name the bird in a sound clip, or admit it’s a species the model never trained on. All three of us worked on everything together.</p><p>Our score rose from 0.636 to 0.769.</p>'],
  ['Arkavidia, Datavidia 11.0', 'Participant, ITB, 2026', RED, '3,180 image pairs, zero labels', '<p>Satellite photos from before and after a disaster, and six possible causes, from earthquake to volcano. No example came with an answer.</p><p>So we grouped the pairs that looked alike first, then named each group.</p>'],
  ['Hology 9.0', 'Participant, Universitas Brawijaya, 2026', BLUE, 'Two rounds, two new datasets', '<p>HoloMine is the data mining track. Each online round on Kaggle brings a dataset nobody has seen, and judges read the notebook as well as the score.</p>']
]);

/* ---------- screenshots open large ---------- */
document.addEventListener('click', (e) => {
  const b = e.target.closest('.shot'); if (!b) return;
  const m = b.querySelector('img'); $('zi').src = m.getAttribute('src'); $('zi').alt = m.alt; $('zoom').style.width = innerWidth > 900 ? `${Math.min(1300, innerWidth - 120, (innerHeight - 28) * m.naturalWidth / m.naturalHeight)}px` : ''; $('zoom').showModal(); $('zoom').scrollTop = 0;
});
$('zx').addEventListener('click', () => $('zoom').close());
$('zoom').addEventListener('click', (e) => { if (e.target === $('zoom')) $('zoom').close(); });

/* ---------- hotspot card ---------- */
const PINS = RIAU.pins;
const LANDS = { Wetland: 'wetland, where fire is hard to put out', 'Tree cover': 'tree cover', 'Built-up area': 'a built-up area' };
const showPin = (i) => {
  app.pin = (i + PINS.length) % PINS.length;
  const q = PINS[app.pin];
  $('cn').textContent = `Priority ${q.n} of 20`;
  $('cp').textContent = `Near ${q.place}`;
  $('ct').textContent = `${q.p}% chance of growing, in ${LANDS[q.land]}, ${q.km} km from the nearest settlement.${q.wind ? ' The wind was blowing toward it.' : ''}`;
};
$('prev').addEventListener('click', () => showPin(app.pin - 1));
$('next').addEventListener('click', () => showPin(app.pin + 1));
showPin(0);

/* ---------- EcoWatt ---------- */
const readHome = () => {
  app.kwh = +$('kwh').value; app.people = +$('ppl').value;
  const each = app.kwh / app.people;
  $('kv').textContent = `${app.kwh} kWh`; $('pv').textContent = app.people;
  $('verdict').textContent = each < 40 ? 'Low use' : each > 60 ? 'High use' : 'Normal use';
  $('each').textContent = `${Math.round(each)} kWh per person`;
};
$('kwh').addEventListener('input', readHome);
$('ppl').addEventListener('input', readHome);
readHome();

$('shake').addEventListener('click', () => { app.shake = 1; });
$('copy').addEventListener('click', async (e) => {
  try { await navigator.clipboard.writeText('vivian090706@gmail.com'); e.target.textContent = 'Copied'; }
  catch { e.target.textContent = 'Select the address to copy'; }
  setTimeout(() => { e.target.textContent = 'Copy email'; }, 1800);
});

/* ---------- letters that stretch toward the pointer ---------- */
const split = (el) => { el.innerHTML = [...el.textContent].map((c) => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join(''); return [...el.children]; };
const LETTERS = [{ el: $('hello'), s: split($('hello')) }, { el: $('hi'), s: split($('hi')) }];
LETTERS.forEach((l) => { l.v = l.s.map(() => 0); });
const stretch = (time) => {
  for (const { el, s, v } of LETTERS) {
    const box = el.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight || +el.style.opacity === 0 && el.style.opacity !== '') continue;
    const mid = s.map((c) => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    s.forEach((c, i) => {
      let want;
      if (app.mouse.seen) { const d = Math.hypot(app.mouse.x - mid[i][0], (app.mouse.y - mid[i][1]) * 0.7) / innerWidth; want = Math.exp(-(d * d) / 0.022); }
      else want = calm.matches ? 0.4 : 0.3 + 0.3 * Math.sin(time * 0.8 - i * 0.5);
      v[i] = calm.matches ? 0.4 : lerp(v[i], want, 0.07);
      c.style.fontVariationSettings = `"wdth" ${(100 - v[i] * 14).toFixed(1)}, "wght" ${(430 + v[i] * 230).toFixed(0)}`;
    });
  }
};

/* ---------- buttons that lean toward the pointer ---------- */
document.querySelectorAll('[data-pull]').forEach((b) => {
  b.addEventListener('pointermove', (e) => {
    if (calm.matches || e.pointerType === 'touch') return;
    const r = b.getBoundingClientRect();
    b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.1}px ${(e.clientY - r.top - r.height / 2) * 0.14}px`;
  });
  b.addEventListener('pointerleave', () => { b.animate([{ translate: b.style.translate || '0 0' }, { translate: '0 0' }], { duration: calm.matches ? 0 : 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); b.style.translate = ''; });
});
addEventListener('pointermove', (e) => { app.mouse.x = e.clientX; app.mouse.y = e.clientY; app.mouse.seen = e.pointerType !== 'touch'; }, { passive: true });

/* ---------- where are we on the journey ---------- */
// Three scenes are 3D; EcoWatt and everything after it are ordinary sections.
const STOPS = ['top', 'karhutla', 'rdf', 'ecowatt', 'more'].map($), LAST = 3;
const NAMES = ['About', 'Karhutla', 'RDF', 'EcoWatt', 'More projects'];
const EXTRA = [['teams', 'Teams'], ['certs', 'Certificates'], ['skills', 'Skills'], ['contact', 'Contact']];
// How far each scene has played at each scroll position. Every scene ends with a stretch where
// nothing moves, so the result can be read before the page goes on.
const track = (i) => {
  const s = STOPS[i], a = s.offsetTop, z = a + s.offsetHeight, vh = innerHeight;
  if (!i) { const m = $('me').offsetHeight; return [[0, 0], [m, 0.1], [m + vh * 0.7, 0.3], [z, 1]]; }
  const o = s.querySelector('.out'), e = o.offsetTop - vh * 0.6, c = o.offsetTop + o.offsetHeight - vh * 0.7;
  return [[a, 0], [a + (e - a) * (i === 2 ? 0.4 : 0.52), 0.42], [e, 0.5], [c, 0.5], [z, 1]];
};
const between = (pts, from, to, v) => { for (let k = 1; k < pts.length; k++) { const p = pts[k - 1], q = pts[k]; if (v <= q[from] || k === pts.length - 1) return lerp(p[to], q[to], q[from] === p[from] ? 1 : clamp((v - p[from]) / (q[from] - p[from]))); } };
const progress = () => {
  const y = scrollY;
  for (let i = 0; i < LAST; i++) if (y < STOPS[i].offsetTop + STOPS[i].offsetHeight) return i + Math.min(0.99999, between(track(i), 0, 1, y));
  return LAST + clamp((y - STOPS[LAST].offsetTop) / innerHeight);
};
const yAt = (i, f) => (i >= LAST ? STOPS[i].offsetTop : between(track(i), 1, 0, f));
const dot = (n, c = '') => `<button type="button"${c} aria-label="${n}"><b>${n}</b><i></i></button>`;
$('rail').innerHTML = NAMES.map((n) => dot(n)).join('') + EXTRA.map(([, n]) => dot(n, ' class="minor"')).join('');
const RAIL = [...$('rail').children];
const goTo = (i) => scrollTo({ top: yAt(i, i ? 0.05 : 0), behavior: calm.matches ? 'auto' : 'smooth' });
RAIL.forEach((b, i) => b.addEventListener('click', () => (i < 5 ? goTo(i) : $(EXTRA[i - 5][0]).scrollIntoView())));
// Links to a scene land where its animation starts.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const i = STOPS.findIndex((s) => '#' + s.id === a.getAttribute('href'));
  $('menu').classList.remove('open'); $('more-links').setAttribute('aria-expanded', 'false');
  if (i >= 0) { e.preventDefault(); goTo(i); }
});
$('more-links').addEventListener('click', () => { const on = $('menu').classList.toggle('open'); $('more-links').setAttribute('aria-expanded', on); });

/* ---------- colours travel with the scene ---------- */
const PETROL = { bg: '#12343b', ink: '#ffffff', acc: '#cfdad6', on: '#12343b' }, STONE = { bg: '#e6e8e3', ink: '#172124', acc: '#12343b', on: '#ffffff' }, WHITE = { ...STONE, bg: '#ffffff' };
const MOOD = [STONE, STONE, PETROL];
// Solid blocks set the header and rail colours at once.
const GROUND = [['ecowatt', STONE], ['more', WHITE], ['teams', STONE], ['certs', PETROL], ['skills', WHITE], ['contact', PETROL]];
const OUTS = [['me', PETROL], ['o1', WHITE], ['o2', WHITE]].map(([id, c]) => [$(id), c]);
const VIEWS = STOPS.slice(0, LAST).map((s) => s.querySelector('.say'));
const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const mix = (a, b, t) => `rgb(${rgb(a).map((v, k) => Math.round(lerp(v, rgb(b)[k], t))).join(',')})`;
// Which scene pair we are between, and how far the flight has gone.
const leg = (p) => { const n = LAST - 1, i = Math.min(n, Math.floor(p)), f = p - i, t = i === n ? 0 : calm.matches ? (f > 0.72 ? 1 : 0) : smooth(i ? 0.5 : 0.3, 1, f); return { i, j: Math.min(n, i + 1), t, f }; };
const paint = (p) => {
  const { i, j, t } = leg(p), a = MOOD[i], b = MOOD[j], st = document.documentElement.style;
  // Measure first, then set each colour once: setting it twice in a frame would restart every transition.
  let at = -1; GROUND.forEach(([id], k) => { if ($(id).getBoundingClientRect().top < innerHeight * 0.34) at = k; });
  if (innerHeight + scrollY > document.documentElement.scrollHeight - 4) at = GROUND.length - 1;
  const line = innerHeight * 0.34, out = OUTS.find(([el]) => { const r = el.getBoundingClientRect(); return r.top < line && r.bottom > line; });
  const over = at >= 0 ? GROUND[at][1] : out ? out[1] : null, covered = STOPS[LAST].getBoundingClientRect().top < 0;
  for (const k of ['bg', 'ink', 'acc', 'on']) st.setProperty(`--${k}`, over && (k !== 'bg' || covered) ? over[k] : k === 'bg' ? mix(a.bg, b.bg, t) : mix(a[k], b[k], smooth(0.35, 0.65, t)));
  st.setProperty('--pap', over ? over.bg : mix(a.bg, b.bg, smooth(0.35, 0.65, t)));
  // The menu sits at the very top, so it takes the colours of whatever is behind it there.
  let top = -1; GROUND.forEach(([id], k) => { if ($(id).getBoundingClientRect().top < 44) top = k; });
  const head = top >= 0 ? GROUND[top][1] : OUTS.find(([el]) => { const r = el.getBoundingClientRect(); return r.top < 44 && r.bottom > 44; })?.[1], bar = document.querySelector('header').style;
  for (const [k, v] of [['ink', 'ink'], ['pap', 'bg']]) bar.setProperty(`--${k}`, head ? head[v] : mix(a[v], b[v], smooth(0.35, 0.65, t)));
  bar.setProperty('--acc', '#cfdad6'); bar.setProperty('--on', '#12343b');
  for (let k = 1; k < LAST; k++) {
    const w = $(`w${k}`), on = (k === i ? 1 - smooth(0, 0.45, t) : 0) + (k === j && j !== i ? smooth(0.55, 1, t) : 0);
    w.style.opacity = on.toFixed(3);
    w.style.transform = `translateY(${((1 - on) * (k === i && j !== i ? -34 : 34)).toFixed(1)}vh) scale(${(0.8 + on * 0.2).toFixed(3)})`;
  }
  document.querySelector('header').classList.toggle('quiet', !!over || OUTS.some(([el]) => { const r = el.getBoundingClientRect(); return r.top < innerHeight * 0.9 && r.bottom > 0; }));
  // Words leave before the camera does, and the next ones arrive as it lands.
  const now = progress(), n = Math.min(LAST - 1, Math.floor(now)), g = now - n, gone = 1 - smooth(n ? 0.56 : 0.36, n ? 0.72 : 0.6, g);
  VIEWS.forEach((v, k) => { v.style.opacity = k === n ? gone : k === n + 1 ? smooth(0.78, 0.96, g) : 0; });
  const here = at >= 0 ? LAST + at : t > 0.5 ? j : i;
  [...$('links').children].forEach((l, k) => { if (k === (here < 1 ? -1 : here < 5 ? 0 : here - 4)) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
  RAIL.forEach((r, k) => { if (k === here) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); });
};
