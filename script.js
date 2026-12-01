const heure = document.getElementById('heure');
const tic = () => heure.textContent = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
tic();
setInterval(tic, 10000);

/* ---------- lecteur audio ---------- */
const $ = id => document.getElementById(id);
const audio = $('audio'), panel = $('lecteur'), wrap = panel.parentElement;
const prog = $('progression'), vol = $('volume'), spectre = $('spectre');
const fmt = s => isFinite(s) ? String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '00:00';
const fill = el => el.style.setProperty('--p', (el.value - el.min) / (el.max - el.min) * 100 + '%');

audio.volume = vol.value; fill(vol); fill(prog);

for (let i = 0; i < 24; i++) spectre.appendChild(document.createElement('i'));
const barres = [...spectre.children];
let raf = 0;
const animer = t => {
  barres.forEach((b, i) => {
    const v = .5 + .5 * Math.sin(t / 220 + i * .7) * Math.sin(t / 530 + i * 1.3);
    b.style.height = (12 + 88 * v * v) + '%';
  });
  raf = requestAnimationFrame(animer);
};

const setPlaying = on => {
  panel.classList.toggle('is-playing', on);
  $('btn-play').setAttribute('aria-label', on ? 'Pause' : 'Lecture');
  cancelAnimationFrame(raf);
  if (on) raf = requestAnimationFrame(animer);
  else barres.forEach(b => b.style.height = '12%');
};
audio.addEventListener('play', () => setPlaying(true));
audio.addEventListener('pause', () => setPlaying(false));
audio.addEventListener('loadedmetadata', () => $('t-tot').textContent = fmt(audio.duration));
audio.addEventListener('timeupdate', () => {
  if (audio.duration) { prog.value = audio.currentTime / audio.duration * 100; fill(prog); }
  $('t-cur').textContent = fmt(audio.currentTime);
});

$('btn-play').onclick = () => audio.paused ? audio.play().catch(() => {}) : audio.pause();
const restart = () => { audio.currentTime = 0; };
$('btn-prec').onclick = restart;
$('btn-suiv').onclick = restart;   // un seul morceau : on relance
prog.oninput = () => { if (audio.duration) audio.currentTime = prog.value / 100 * audio.duration; fill(prog); };
vol.oninput = () => { audio.volume = vol.value; fill(vol); };

/* ---------- boutons de fenêtre ---------- */
const reouvrir = $('reouvrir');
$('btn-reduire').onclick = e => {
  const r = panel.classList.toggle('reduit');
  e.currentTarget.setAttribute('aria-pressed', r);
};
const agrandir = on => {
  panel.classList.toggle('agrandi', on);
  wrap.classList.toggle('max-actif', on);
  $('btn-agrandir').setAttribute('aria-pressed', on);
  if (on) panel.classList.remove('reduit');
};
$('btn-agrandir').onclick = () => agrandir(!panel.classList.contains('agrandi'));
$('btn-fermer').onclick = () => {
  audio.pause();
  agrandir(false);
  wrap.classList.add('ferme');
  reouvrir.hidden = false;
};
reouvrir.onclick = () => { panel.classList.remove('reduit'); $('btn-reduire').setAttribute('aria-pressed', false); wrap.classList.remove('ferme'); reouvrir.hidden = true; };
document.addEventListener('keydown', e => { if (e.key === 'Escape') agrandir(false); });
