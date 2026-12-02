const heure = document.getElementById('heure');
const tic = () => heure.textContent = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
tic();
setInterval(tic, 10000);

//lecteur audiooo
const $ = id => document.getElementById(id);
const audio = $('audio'), panel = $('lecteur'), wrap = panel.parentElement;
const PISTES = [
  { titre: 'Last Sip',        artiste: 'Malia B - Topic', fichier: 'musik/last_sip.mp3' },
  { titre: 'Lovely Elevator', artiste: 'Sakuracloud',     fichier: 'musik/lovely_elevator.mp3' },
  { titre: 'Coffee Time',     artiste: 'shushubobo',      fichier: 'musik/coffee_time.mp3', lien: 'https://www.youtube.com/channel/UC7u-C1jUU9oaFjEQmWD0nSQ' },
];
let piste = 0;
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
const charger = (i, lire) => {
  piste = (i + PISTES.length) % PISTES.length;
  const p = PISTES[piste];
  audio.src = p.fichier;
  $('titre').textContent = p.titre;
  $('artiste').textContent = p.artiste;
  const credit = $('credit-musique');
  credit.textContent = p.titre + ' – ';
  if (p.lien) {
    const a = document.createElement('a');
    a.href = p.lien; a.target = '_blank'; a.rel = 'noopener'; a.textContent = p.artiste;
    credit.appendChild(a);
  } else credit.append(p.artiste);
  $('num-piste').textContent = String(piste + 1).padStart(2, '0') + '/' + String(PISTES.length).padStart(2, '0');
  prog.value = 0; fill(prog); $('t-cur').textContent = '00:00'; $('t-tot').textContent = '00:00';
  if (lire) audio.play().catch(() => {});
};
$('num-piste').textContent = '01/' + String(PISTES.length).padStart(2, '0');
$('btn-prec').onclick = () => audio.currentTime > 3 ? (audio.currentTime = 0) : charger(piste - 1, !audio.paused);
$('btn-suiv').onclick = () => charger(piste + 1, !audio.paused);
audio.addEventListener('ended', () => charger(piste + 1, true));
prog.oninput = () => { if (audio.duration) audio.currentTime = prog.value / 100 * audio.duration; fill(prog); };
vol.oninput = () => { audio.volume = vol.value; fill(vol); };

//bouton fenetreee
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
