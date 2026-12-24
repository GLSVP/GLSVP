document.addEventListener('DOMContentLoaded', () => {
    const stage = document.getElementById('planisphere-stage');
    const svg = document.getElementById('planisphere-svg');
    const yearEl = document.getElementById('planisphere-year');
    const labelEl = document.getElementById('planisphere-current-label');
    const tooltip = document.getElementById('planisphere-tooltip');
    const toggleBtn = document.getElementById('planisphere-toggle');
    const scrubber = document.getElementById('planisphere-scrubber');

    if (!stage || !svg) return;

    // Coordonnées sur viewBox 1000x540
    const places = {
        nantes:      { x: 474, y: 183, name: 'Nantes', dx: -8, dy: -8, anchor: 'end' },
        vannes:      { x: 470, y: 180, name: 'Vannes', dx: -8, dy: 4, anchor: 'end' },
        ugine:       { x: 494, y: 188, name: 'Ugine (Savoie)', dx: 8, dy: 2, anchor: 'start' },
        kortrijk:    { x: 486, y: 170, name: 'Belgique (Kortrijk)', dx: 6, dy: -8, anchor: 'start' },
        werlte:      { x: 500, y: 164, name: 'Allemagne (Werlte)', dx: 8, dy: -4, anchor: 'start' },
        goiania:     { x: 348, y: 382, name: 'Brésil (Goiânia)', dx: -8, dy: 4, anchor: 'end' },
        curitiba:    { x: 345, y: 414, name: 'Curitiba', dx: -8, dy: 6, anchor: 'end' },
        livorno:     { x: 505, y: 196, name: 'Italie (Livorno)', dx: 8, dy: 6, anchor: 'start' },
        suisse:      { x: 497, y: 184, name: 'Suisse', dx: 8, dy: -2, anchor: 'start' },
        nigeria:     { x: 504, y: 306, name: 'Nigeria', dx: 8, dy: 4, anchor: 'start' },
        istanbul:    { x: 562, y: 204, name: 'Istanbul (Transit)', dx: 8, dy: -4, anchor: 'start' },
        bangladesh:  { x: 730, y: 258, name: 'Bangladesh', dx: 8, dy: 4, anchor: 'start' },
        doha:        { x: 626, y: 254, name: 'Doha (Transit)', dx: 6, dy: 10, anchor: 'start' },
        ghana:       { x: 475, y: 312, name: 'Ghana', dx: -8, dy: 4, anchor: 'end' },
        congo:       { x: 532, y: 350, name: 'Congo', dx: 8, dy: 4, anchor: 'start' },
        lemans:      { x: 478, y: 181, name: 'Le Mans', dx: -8, dy: -2, anchor: 'end' },
        martigues:   { x: 492, y: 197, name: 'Martigues / PACA', dx: 8, dy: 8, anchor: 'start' },
        compiegne:   { x: 484, y: 175, name: 'Compiègne', dx: 8, dy: -4, anchor: 'start' },
        panama:      { x: 256, y: 306, name: 'Panama (Transit)', dx: -8, dy: 4, anchor: 'end' },
        stdomingue:  { x: 286, y: 274, name: 'Saint-Domingue', dx: -8, dy: -4, anchor: 'end' },
        guadeloupe:  { x: 312, y: 282, name: 'Guadeloupe', dx: 8, dy: -2, anchor: 'start' },
        arlanc:      { x: 486, y: 191, name: 'Arlanc', dx: -8, dy: 6, anchor: 'end' },
        angleterre:  { x: 472, y: 162, name: 'Angleterre', dx: -8, dy: -6, anchor: 'end' },
        guyane:      { x: 338, y: 316, name: 'Guyane (Kourou)', dx: 8, dy: 2, anchor: 'start' },
        cadarache:   { x: 494, y: 195, name: 'CEA Cadarache', dx: 8, dy: 4, anchor: 'start' },
        maroc:       { x: 458, y: 232, name: 'Maroc', dx: -8, dy: 4, anchor: 'end' },
        franceEst:   { x: 493, y: 179, name: 'Nevers / Alsace', dx: 8, dy: -2, anchor: 'start' }
    };

    // Étapes chronologiques (weight = durée relative dans l'animation : accéléré de 1986 à 2013)
    const steps = [
        { year: 1986, place: 'nantes', weight: 1.2, info: '1986–1999 : Naissance à Nantes, école René Descartes & collège La Coutancière.' },
        { year: 1999, place: 'vannes', weight: 1.0, info: '1999–2003 : Vannes (Collège Cousteau & Lycée Alain-René Lesage).' },
        { year: 2003, place: 'nantes', weight: 1.2, info: '2003–2013 : Nantes (Lycée Monge & Université des Sciences). Passages en Allemagne et Suisse.' },
        { year: 2013, place: 'ugine', weight: 1.0, info: '03/2013–08/2013 : Stage de fin d’études chez WEISS France à Ugine (chaudières bois).' },
        { year: 2013, place: 'kortrijk', weight: 1.0, info: '11/2013 : Début chez Vyncke (Kortrijk, Belgique) — International Field Supervisor.' },
        { year: 2014, place: 'werlte', weight: 0.9, info: '2014 : Visite de l’installation industrielle de méthanisation Audi à Werlte (Allemagne).' },
        { year: 2015, place: 'goiania', weight: 1.0, info: '09/2015 : 1er séjour au Brésil (Goiânia, 3 sem.) & route vers Curitiba.' },
        { year: 2015, place: 'curitiba', weight: 0.9, info: '09/2015 : Curitiba — Traduction juridique et visite de deux installations Vyncke.' },
        { year: 2015, place: 'goiania', weight: 0.9, info: '11/2015 & 02/2016 : 2e et 3e séjours à Goiânia (Brésil).' },
        { year: 2016, place: 'livorno', weight: 0.9, info: '06/2016 : Déplacement en Italie jusqu’à Livorno.' },
        { year: 2016, place: 'suisse', weight: 0.6, transit: true, info: '06/2016 : Retour par la Suisse vers la Belgique.' },
        { year: 2016, place: 'nigeria', weight: 1.0, info: '06/2016 : Mission d’une semaine au Nigeria (Vyncke).' },
        { year: 2016, place: 'istanbul', weight: 0.6, transit: true, info: '07/2016 : Escale internationale à Istanbul en route vers l’Asie.' },
        { year: 2016, place: 'bangladesh', weight: 1.1, info: '07/2016 : Mission de 3 semaines au Bangladesh.' },
        { year: 2016, place: 'doha', weight: 0.7, transit: true, info: '07/2016 : Retour via Doha (Qatar) après l’accident.' },
        { year: 2016, place: 'ghana', weight: 1.1, info: '09/2016–12/2016 : Mission de 4 mois au Ghana avec Vyncke.' },
        { year: 2017, place: 'goiania', weight: 0.9, info: '01/2017 : 4e séjour à Goiânia (1 sem.) avant départ pour l’Afrique centrale.' },
        { year: 2017, place: 'congo', weight: 1.1, info: '01/2017–04/2017 : Mission de 4 mois au Congo.' },
        { year: 2017, place: 'istanbul', weight: 0.6, transit: true, info: '04/2017 : Escale retour à Istanbul.' },
        { year: 2017, place: 'goiania', weight: 0.9, info: '05/2017–06/2017 : 5e séjour à Goiânia (2 mois).' },
        { year: 2017, place: 'lemans', weight: 1.0, info: '07/2017–09/2017 : Leroux et Lotz au Mans (traitement catalytique NOx).' },
        { year: 2017, place: 'goiania', weight: 0.9, info: '10/2017–12/2017 & 04–05/2018 : 6e et 7e séjours à Goiânia.' },
        { year: 2018, place: 'martigues', weight: 1.0, info: '06/2018–09/2018 : John Cockerill — Centrale EDF cycle combiné à Martigues.' },
        { year: 2019, place: 'goiania', weight: 0.8, info: '04/2019 : 8e séjour à Goiânia (1 mois).' },
        { year: 2019, place: 'compiegne', weight: 1.0, info: '05/2019–09/2019 : Tereos à Compiègne (chaudières gaz 2x11 MWth).' },
        { year: 2019, place: 'goiania', weight: 0.9, info: '10/2019–12/2019 : 9e séjour à Goiânia (3 mois).' },
        { year: 2020, place: 'panama', weight: 0.6, transit: true, info: '01/01/2020 : Transit aéroport au Panama.' },
        { year: 2020, place: 'stdomingue', weight: 0.6, transit: true, info: '01/01/2020 : Escale à Saint-Domingue.' },
        { year: 2020, place: 'guadeloupe', weight: 1.1, info: '01/2020–03/2020 : CNIM en Guadeloupe (désulfuration 2x30 MWth).' },
        { year: 2020, place: 'arlanc', weight: 0.9, info: '08/2020–12/2020 : Compte-R à Arlanc (chaudières biomasse).' },
        { year: 2020, place: 'angleterre', weight: 1.0, info: '09/2020–11/2020 : Mission en Angleterre pour Compte-R.' },
        { year: 2021, place: 'guyane', weight: 1.2, info: '2021 : Guyane — Enseignement à St-Laurent puis projet Ariane 6 (ELA 4) avec Cegelec à Kourou.' },
        { year: 2021, place: 'goiania', weight: 1.0, info: '10/2021–03/2022 : 10e séjour à Goiânia (6 mois).' },
        { year: 2022, place: 'cadarache', weight: 1.1, info: '04/2022–09/2022 : Ingénieur recherche au CEA Cadarache.' },
        { year: 2023, place: 'maroc', weight: 1.0, info: '2023 : Début missions Consultant SEELEX — Intervention au Maroc.' },
        { year: 2023, place: 'goiania', weight: 0.9, info: '10/2023 : 11e séjour à Goiânia (Goiás).' },
        { year: 2024, place: 'guyane', weight: 0.9, info: '2024 : Nouvelle mission industrielle en Guyane (SEELEX).' },
        { year: 2025, place: 'franceEst', weight: 1.0, info: '2025 : Missions SEELEX à Nevers puis en Alsace.' },
        { year: 2026, place: 'martigues', weight: 1.2, info: '2026 : Mission SEELEX à Salon-de-Provence.' }
    ];

    const NS = svg.namespaceURI;
    const DEPLOY_DURATION = 22000; // 22 secondes de déploiement
    const PAUSE_END = 4000;        // 4 secondes de pause finale
    const FADE_DURATION = 800;     // 0,8 seconde de fondu avant boucle

    // Calcul des poids cumulés
    const totalWeight = steps.reduce((sum, s) => sum + s.weight, 0);
    let acc = 0;
    steps.forEach(s => {
        s.startRatio = acc / totalWeight;
        acc += s.weight;
        s.endRatio = acc / totalWeight;
    });

    const routeElements = [];
    const nodeElements = new Map();

    // Création des tracés courbes
    for (let i = 1; i < steps.length; i++) {
        const prev = places[steps[i - 1].place];
        const curr = places[steps[i].place];
        const mx = (prev.x + curr.x) / 2;
        const my = (prev.y + curr.y) / 2 - Math.hypot(curr.x - prev.x, curr.y - prev.y) * 0.16;

        const path = document.createElementNS(NS, 'path');
        path.setAttribute('d', `M ${prev.x} ${prev.y} Q ${mx} ${my} ${curr.x} ${curr.y}`);
        path.setAttribute('class', `map-route${steps[i].transit ? ' is-transit' : ''}`);
        svg.appendChild(path);

        const length = path.getTotalLength();
        path.style.strokeDasharray = length;
        path.style.strokeDashoffset = length;
        routeElements.push({ path, length, stepIndex: i });
    }

    // Création des points et libellés uniques
    Object.entries(places).forEach(([key, p]) => {
        const g = document.createElementNS(NS, 'g');
        g.setAttribute('class', 'map-node');
        g.setAttribute('transform', `translate(${p.x}, ${p.y})`);
        g.style.display = 'none';

        const pulse = document.createElementNS(NS, 'circle');
        pulse.setAttribute('class', 'node-pulse');
pulse.setAttribute('r', '4');
const dot = document.createElementNS(NS, 'circle');
dot.setAttribute('class', 'node-dot');
dot.setAttribute('r', '3.8');
const text = document.createElementNS(NS, 'text');
text.setAttribute('class', 'map-label');
text.setAttribute('x', p.dx);
text.setAttribute('y', p.dy);
text.setAttribute('text-anchor', p.anchor);
text.textContent = p.name;
g.append(pulse, dot, text);
svg.appendChild(g);
const placeHistory = steps.filter(s => s.place === key).map(s => s.info).join('\n• ');
const showTip = () => {
isHoverPaused = true;
            tooltip.textContent = '• ' + placeHistory;
            tooltip.style.whiteSpace = 'pre-line';
            tooltip.style.left = ((p.x / 1000) * 100) + '%';
            tooltip.style.top = ((p.y / 540) * 100) + '%';
tooltip.hidden = false;
};
const hideTip = () => {
isHoverPaused = false;
tooltip.hidden = true;
};
g.addEventListener('pointerenter', showTip);
g.addEventListener('pointerleave', hideTip);
g.addEventListener('click', showTip);
nodeElements.set(key, g);
});
let progress = 0; // 0 à 1
let isManuallyPaused = false;
let isHoverPaused = false;
let phase = 'deploy'; // 'deploy' | 'pause' | 'fade'
let phaseTimer = 0;
let lastTimestamp = null;
function renderAtProgress(p) {
const clamped = Math.max(0, Math.min(1, p));
scrubber.value = Math.round(clamped * 1000);
let activeIndex = 0;
for (let i = 0; i < steps.length; i++) {
if (clamped >= steps[i].startRatio) activeIndex = i;
}
const currentStep = steps[activeIndex];
yearEl.textContent = currentStep.year;
labelEl.textContent = places[currentStep.place].name;
// Affichage des points atteints
const visiblePlaces = new Set();
for (let i = 0; i <= activeIndex; i++) visiblePlaces.add(steps[i].place);
nodeElements.forEach((el, key) => {
el.style.display = visiblePlaces.has(key) ? 'block' : 'none';
el.classList.toggle('is-active', key === currentStep.place);
});
// Progression des tracés
routeElements.forEach(({ path, length, stepIndex }) => {
const step = steps[stepIndex];
if (clamped < step.startRatio) {
path.style.strokeDashoffset = length;
} else if (clamped >= step.endRatio) {
path.style.strokeDashoffset = 0;
} else {
const localRatio = (clamped - step.startRatio) / (step.endRatio - step.startRatio);
path.style.strokeDashoffset = length * (1 - localRatio);
}
});
}
function tick(timestamp) {
if (lastTimestamp === null) lastTimestamp = timestamp;
const dt = timestamp - lastTimestamp;
lastTimestamp = timestamp;
if (!isManuallyPaused && !isHoverPaused) {
if (phase === 'deploy') {
progress += dt / DEPLOY_DURATION;
if (progress >= 1) {
progress = 1;
phase = 'pause';
phaseTimer = 0;
}
renderAtProgress(progress);
} else if (phase === 'pause') {
phaseTimer += dt;
if (phaseTimer >= PAUSE_END) {
phase = 'fade';
phaseTimer = 0;
stage.classList.add('is-fading');
}
} else if (phase === 'fade') {
phaseTimer += dt;
if (phaseTimer >= FADE_DURATION) {
progress = 0;
phase = 'deploy';
renderAtProgress(0);
stage.classList.remove('is-fading');
}
}
}
requestAnimationFrame(tick);
}
toggleBtn.addEventListener('click', () => {
isManuallyPaused = !isManuallyPaused;
toggleBtn.textContent = isManuallyPaused ? '▶ Lecture' : '⏸ Pause';
toggleBtn.setAttribute('aria-label', isManuallyPaused ? "Relancer l'animation" : "Mettre en pause l'animation");
});
scrubber.addEventListener('input', () => {
phase = 'deploy';
stage.classList.remove('is-fading');
progress = Number(scrubber.value) / 1000;
renderAtProgress(progress);
});
renderAtProgress(0);
requestAnimationFrame(tick);
});
