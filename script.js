
const heure = document.getElementById('heure');
const tic = () => heure.textContent = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
tic();
setInterval(tic, 10000);
