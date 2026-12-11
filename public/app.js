'use strict';

/* ============================================================
   Start Strong – 12 Wochen Calisthenics für Einsteiger
   Keine Abhängigkeiten, Daten liegen lokal im Browser (localStorage).
   ============================================================ */

const KEY = 'start-strong-v1';

/* ---------- Übungen: je Bewegungsmuster eine Stufenleiter ---------- */
const LADDERS = {
  push: { label: 'Drücken', icon: '💪', goal: 'Brust, Schultern, Trizeps', levels: [
    { name: 'Wand-Liegestütze', unit: 'reps', equip: 'Wand',
      how: ['Stell dich eine Armlänge von der Wand entfernt hin, Hände auf Schulterhöhe an die Wand.', 'Beuge die Ellbogen und bring die Brust Richtung Wand – Körper bleibt eine gerade Linie.', 'Drück dich kraftvoll zurück in die Ausgangsposition.'],
      tip: 'Ellbogen leicht zum Körper hin (ca. 45°), nicht seitlich abspreizen.' },
    { name: 'Liegestütze an der Arbeitsplatte', unit: 'reps', equip: 'Stabile Arbeitsplatte / Tisch',
      how: ['Hände schulterbreit auf die Kante, Füße weit zurück, Körper gerade.', 'Brust langsam zur Kante senken (2 Sekunden).', 'Kraftvoll hochdrücken, ohne den Rücken durchhängen zu lassen.'],
      tip: 'Po anspannen und Bauchnabel leicht einziehen – dann bleibt der Rücken stabil.' },
    { name: 'Liegestütze am Sofa', unit: 'reps', equip: 'Sofa oder stabiler Stuhl',
      how: ['Hände auf die Sitzkante, Körper bildet eine gerade Linie von Kopf bis Ferse.', 'Senke die Brust kontrolliert zur Sitzfläche.', 'Drück dich wieder hoch.'],
      tip: 'Je tiefer deine Hände, desto schwerer wird es. Stell sicher, dass das Möbel nicht wegrutscht.' },
    { name: 'Knie-Liegestütze', unit: 'reps', equip: 'Matte',
      how: ['Knie auf der Matte, Hände schulterbreit, Körper von Knien bis Kopf gerade.', 'Brust bis knapp über den Boden senken.', 'Hochdrücken, ohne das Becken nach hinten rauszuschieben.'],
      tip: 'Nicht in der Hüfte abknicken – die Linie von Knie bis Schulter bleibt gerade.' },
    { name: 'Liegestütze', unit: 'reps', equip: 'Matte',
      how: ['Hände unter den Schultern, Füße zusammen oder hüftbreit, Körper gerade wie ein Brett.', 'Brust bis knapp über den Boden senken.', 'Kraftvoll hochdrücken, Arme dabei vollständig strecken.'],
      tip: 'Qualität vor Menge: lieber 5 saubere als 12 wackelige Wiederholungen.' }
  ]},
  pull: { label: 'Ziehen', icon: '🧗', goal: 'Rücken, Bizeps, Haltung', levels: [
    { name: 'Superman-Hold', unit: 'hold', equip: 'Matte',
      how: ['Leg dich auf den Bauch, Arme nach vorn gestreckt.', 'Hebe gleichzeitig Arme, Brust und Beine wenige Zentimeter an.', 'Halte die Spannung, Blick bleibt zum Boden gerichtet.'],
      tip: 'Nicht in den Nacken fallen lassen – du machst dich lang, nicht hoch.' },
    { name: 'Tisch-Rudern (Knie gebeugt)', unit: 'reps', equip: 'Sehr stabiler Tisch',
      how: ['Leg dich unter einen stabilen Tisch und greif die Kante mit beiden Händen.', 'Füße aufgestellt, Hüfte oben, Körper gerade.', 'Zieh die Brust zur Tischkante, Schulterblätter zusammen, dann langsam ablassen.'],
      tip: 'Der Tisch muss dein Gewicht sicher halten (schwere Esstische, nicht klappbar!).' },
    { name: 'Tisch-Rudern (Beine gestreckt)', unit: 'reps', equip: 'Sehr stabiler Tisch',
      how: ['Wie zuvor, aber die Beine sind gestreckt und nur die Fersen berühren den Boden.', 'Körper bleibt in einer geraden Linie.', 'Brust zur Kante ziehen und kontrolliert absenken.'],
      tip: 'Je waagrechter dein Körper, desto schwerer wird die Übung.' },
    { name: 'Negative Klimmzüge', unit: 'reps', equip: 'Klimmzugstange / Türreck',
      how: ['Stell dich auf einen Stuhl und spring/steig in die obere Position (Kinn über der Stange).', 'Senke dich in ca. 4 Sekunden langsam ab.', 'Steig wieder hoch und wiederhole.'],
      tip: 'Alternative ohne Stange: Tisch-Rudern mit Beinen gestreckt und Füßen auf einem Stuhl.' },
    { name: 'Klimmzüge', unit: 'reps', equip: 'Klimmzugstange / Türreck',
      how: ['Greif die Stange etwas breiter als schulterbreit, hänge gestreckt.', 'Zieh dich hoch, bis das Kinn über der Stange ist.', 'Kontrolliert ablassen, bis die Arme wieder gestreckt sind.'],
      tip: 'Zieh die Ellbogen nach unten zu den Hüften, nicht nur mit den Armen kurbeln.' }
  ]},
  squat: { label: 'Beine', icon: '🦵', goal: 'Oberschenkel, Po, Gleichgewicht', levels: [
    { name: 'Aufstehen vom Stuhl', unit: 'reps', equip: 'Stuhl',
      how: ['Setz dich auf die vordere Hälfte des Stuhls, Füße hüftbreit.', 'Arme vor der Brust, steh ohne Schwung auf.', 'Setz dich langsam (3 Sekunden) wieder hin.'],
      tip: 'Knie zeigen in Richtung der Zehen und kippen nicht nach innen.' },
    { name: 'Kniebeuge', unit: 'reps', equip: 'Keine',
      how: ['Füße schulterbreit, Zehen leicht nach außen.', 'Schiebe die Hüfte nach hinten unten, als würdest du dich setzen.', 'Brust bleibt aufrecht, Fersen am Boden – dann kraftvoll hochdrücken.'],
      tip: 'Schaffst du es nicht tief, geh nur so weit, wie die Technik sauber bleibt.' },
    { name: 'Ausfallschritt rückwärts', unit: 'side', equip: 'Keine',
      how: ['Steh aufrecht, mach einen großen Schritt nach hinten.', 'Senke das hintere Knie kontrolliert Richtung Boden.', 'Drück dich über das vordere Bein zurück nach oben.'],
      tip: 'Halt dich am Anfang an einer Stuhllehne fest, wenn du wackelst.' },
    { name: 'Bulgarian Split Squat', unit: 'side', equip: 'Stuhl',
      how: ['Stell den hinteren Fuß (Spann) auf einen Stuhl, vorderer Fuß ca. einen großen Schritt davor.', 'Senke dich gerade nach unten.', 'Aus dem vorderen Bein hochdrücken.'],
      tip: 'Der Großteil des Gewichts liegt auf dem vorderen Bein.' },
    { name: 'Assistierte Pistol Squat', unit: 'side', equip: 'Türrahmen zum Festhalten',
      how: ['Halte dich an einem Türrahmen fest, ein Bein vor dir ausgestreckt.', 'Senke dich auf dem Standbein so tief wie möglich.', 'Mit möglichst wenig Hilfe der Arme wieder hoch.'],
      tip: 'Das ist die Königsdisziplin – Geduld! Hier anzukommen ist schon ein riesiger Erfolg.' }
  ]},
  hinge: { label: 'Po & Hüfte', icon: '🍑', goal: 'Gesäß, hinterer Oberschenkel, unterer Rücken', levels: [
    { name: 'Glute Bridge', unit: 'reps', equip: 'Matte',
      how: ['Auf den Rücken legen, Füße aufgestellt, Arme neben dem Körper.', 'Drück die Hüfte nach oben, bis Schultern, Hüfte und Knie eine Linie bilden.', 'Oben kurz den Po anspannen, dann langsam absenken.'],
      tip: 'Die Kraft kommt aus dem Po, nicht aus dem unteren Rücken.' },
    { name: 'Glute Bridge mit Marschieren', unit: 'side', equip: 'Matte',
      how: ['Bridge-Position halten, Hüfte oben.', 'Hebe abwechselnd ein Knie Richtung Brust.', 'Die Hüfte bleibt dabei ruhig und auf gleicher Höhe.'],
      tip: 'Stell dir ein Glas Wasser auf deinem Becken vor – nichts darf überschwappen.' },
    { name: 'Einbeinige Glute Bridge', unit: 'side', equip: 'Matte',
      how: ['Bridge-Position, ein Bein ausgestreckt in der Luft.', 'Drück dich mit dem Standbein nach oben.', 'Kontrolliert absenken, Hüfte bleibt gerade.'],
      tip: 'Wackelt das Becken zur Seite, geh eine Stufe zurück.' },
    { name: 'Einbeiniger Hip Thrust (Schultern am Sofa)', unit: 'side', equip: 'Sofa',
      how: ['Lehn den oberen Rücken (Schulterblätter) gegen die Sofakante, Füße aufgestellt.', 'Ein Bein anheben, mit dem anderen die Hüfte hochdrücken.', 'Oben kurz halten, langsam absenken.'],
      tip: 'Kinn leicht zur Brust, Blick nach vorn – das schont den Nacken.' }
  ]},
  core: { label: 'Rumpf', icon: '🎯', goal: 'Bauch, Rücken, Stabilität', levels: [
    { name: 'Dead Bug', unit: 'side', equip: 'Matte',
      how: ['Auf den Rücken, Arme senkrecht nach oben, Knie in 90° über der Hüfte.', 'Senke gegengleich einen Arm und das andere Bein Richtung Boden.', 'Unterer Rücken bleibt am Boden – dann zurück und Seite wechseln.'],
      tip: 'Langsam atmen: beim Senken ausatmen.' },
    { name: 'Knie-Plank', unit: 'hold', equip: 'Matte',
      how: ['Auf Unterarme und Knie, Ellbogen unter den Schultern.', 'Körper bildet eine gerade Linie von Knie bis Kopf.', 'Bauch und Po anspannen, ruhig weiteratmen.'],
      tip: 'Nicht die Luft anhalten und nicht ins Hohlkreuz fallen.' },
    { name: 'Plank', unit: 'hold', equip: 'Matte',
      how: ['Unterarme am Boden, Ellbogen unter den Schultern, Beine gestreckt.', 'Körper gerade wie ein Brett, Po nicht hochstrecken.', 'Spannung halten und ruhig atmen.'],
      tip: 'Zieh die Ellbogen gedanklich Richtung Füße – das aktiviert den Bauch.' },
    { name: 'Hollow Body Hold', unit: 'hold', equip: 'Matte',
      how: ['Auf den Rücken, Arme über den Kopf gestreckt.', 'Hebe Schultern und gestreckte Beine leicht vom Boden ab.', 'Unterer Rücken bleibt fest am Boden.'],
      tip: 'Zu schwer? Beine anwinkeln (Tuck) und nach und nach strecken.' }
  ]}
};

const SESSIONS = {
  A: ['push', 'squat', 'pull', 'core'],
  B: ['push', 'hinge', 'pull', 'core']
};

/* ---------- 12-Wochen-Plan ---------- */
const PHASES = [
  { name: 'Fundament', weeks: 'Woche 1–4', desc: 'Technik lernen, Gewohnheit aufbauen. Es darf sich leicht anfühlen!' },
  { name: 'Aufbau', weeks: 'Woche 5–8', desc: 'Mehr Wiederholungen, erste schwerere Varianten.' },
  { name: 'Stärke', weeks: 'Woche 9–12', desc: 'Mehr Sätze, längere Haltezeiten – jetzt wirst du richtig stark.' }
];
const SETS = [2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4];
const REPS = [6, 8, 8, 10, 8, 10, 10, 12, 8, 8, 10, 12];
const HOLD = [15, 20, 20, 25, 25, 30, 30, 35, 30, 35, 40, 45];
const REST = [60, 60, 60, 60, 75, 75, 75, 75, 90, 90, 90, 90];
const PER_WEEK = 3;
const TOTAL = 12 * PER_WEEK;

const TIPS = [
  'Ruhetage sind Trainingstage: Muskeln wachsen in der Pause, nicht beim Training.',
  'Muskelkater ist normal. Stechender Schmerz in Gelenken ist es nicht – dann stopp und eine Stufe leichter.',
  'Trink vor und nach dem Training ein Glas Wasser.',
  'Qualität schlägt Quantität: Eine saubere Wiederholung zählt mehr als drei wacklige.',
  'Plane feste Termine, z. B. Mo / Mi / Fr. Gewohnheit schlägt Motivation.',
  'Eiweiß hilft der Erholung: Eier, Quark, Linsen, Fisch, Tofu oder Joghurt.',
  'Atmen nicht vergessen: Bei Anstrengung ausatmen, beim Absenken einatmen.',
  'Fortschritt ist nicht linear. Schlechte Tage gehören dazu – zeig trotzdem auf.',
  'Mach Fotos oder Notizen: Nach vier Wochen siehst du, wie weit du schon bist.'
];

const WARMUP = [
  ['Arm- und Schulterkreisen', '10× vorwärts, 10× rückwärts'],
  ['Katze-Kuh', '8 langsame Wiederholungen auf allen Vieren'],
  ['Hüftkreisen', '8× pro Richtung'],
  ['Langsame Kniebeugen', '8 Stück, ohne Eile'],
  ['Hampelmann oder Marschieren', '30–60 Sekunden, bis dir warm wird']
];
const COOLDOWN = [
  ['Kindhaltung', '30 Sekunden – tief in den Rücken atmen'],
  ['Brust dehnen im Türrahmen', '20 Sekunden pro Seite'],
  ['Oberschenkel dehnen (stehend)', '20 Sekunden pro Seite'],
  ['Hüftbeuger-Dehnung (Ausfallschritt)', '20 Sekunden pro Seite']
];

/* ---------- State ---------- */
const defaultState = () => ({ started: false, levels: { push: 0, pull: 0, squat: 0, hinge: 0, core: 0 }, history: [] });
let state = load();
function load() {
  try { return Object.assign(defaultState(), JSON.parse(localStorage.getItem(KEY)) || {}); }
  catch (e) { return defaultState(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }

/* ---------- Hilfsfunktionen ---------- */
const $app = document.getElementById('app');
let tab = 'home';
let run = null;           // laufendes Training
let onboardChoice = 'new';

function sessionInfo(n) {
  const week = Math.min(12, Math.floor(n / PER_WEEK) + 1);
  return { n, week, inWeek: n % PER_WEEK, type: n % 2 === 0 ? 'A' : 'B', sets: SETS[week - 1], reps: REPS[week - 1], hold: HOLD[week - 1], rest: REST[week - 1], phase: Math.floor((week - 1) / 4) };
}
function levelOf(key) {
  return Math.max(0, Math.min(LADDERS[key].levels.length - 1, state.levels[key] || 0));
}
function exInfo(key) { return LADDERS[key].levels[levelOf(key)]; }
function targetText(ex, info) {
  if (ex.unit === 'hold') return `${info.hold} Sek. halten`;
  if (ex.unit === 'side') return `${info.reps} pro Seite`;
  return `${info.reps} Wiederholungen`;
}
function shortTarget(ex, info) {
  if (ex.unit === 'hold') return `${info.sets} × ${info.hold} Sek.`;
  if (ex.unit === 'side') return `${info.sets} × ${info.reps} je Seite`;
  return `${info.sets} × ${info.reps}`;
}
function estMinutes(info) { return Math.round(5 + 4 * (info.sets * 0.8 + (info.sets - 1) * info.rest / 60) + 3); }
function fmtDate(ts) { return new Date(ts).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }); }
function el(html) { const d = document.createElement('div'); d.innerHTML = html; return d; }
function tipOfTheDay() { return TIPS[Math.floor(Date.now() / 86400000) % TIPS.length]; }

/* ---------- Render ---------- */
function render() {
  if (!state.started) return renderWelcome();
  if (run) return renderRun();
  const views = { home: viewHome, plan: viewPlan, ex: viewExercises, prog: viewProgress };
  $app.innerHTML = `<main>${views[tab]()}</main>${tabbar()}`;
}

function tabbar() {
  const t = [['home', '🏠', 'Heute'], ['plan', '🗓️', 'Plan'], ['ex', '🤸', 'Übungen'], ['prog', '📈', 'Fortschritt']];
  return `<nav class="tabs"><div class="in">${t.map(([k, i, l]) =>
    `<button data-act="tab" data-v="${k}" class="${tab === k ? 'on' : ''}"><span class="ic">${i}</span>${l}</button>`).join('')}</div></nav>`;
}

function renderWelcome() {
  $app.innerHTML = `
  <div class="welcome">
    <img class="logo" src="icon.svg" alt="">
    <div class="eyebrow">Start Strong</div>
    <h1>Von 0 auf 100 –<br>in 12 Wochen.</h1>
    <p class="muted">Calisthenics heißt: Training mit dem eigenen Körpergewicht. Du brauchst keine Geräte, nur einen Stuhl, eine Wand und eine Matte. Dreimal pro Woche, jeweils etwa 20–30 Minuten.</p>
    <div class="feat">✅ <span>Jede Übung hat leichtere und schwerere Stufen – du wirst nie überfordert.</span></div>
    <div class="feat">✅ <span>Schritt-für-Schritt-Anleitung, Timer und Pausen sind eingebaut.</span></div>
    <div class="feat">✅ <span>Die App merkt sich deinen Fortschritt.</span></div>
    <h2>Wo startest du?</h2>
    <button class="opt ${onboardChoice === 'new' ? 'on' : ''}" data-act="choose" data-v="new"><b>Ich fange ganz neu an</b><span class="muted small">Wenig oder kein Sport in letzter Zeit</span></button>
    <button class="opt ${onboardChoice === 'some' ? 'on' : ''}" data-act="choose" data-v="some"><b>Ich habe etwas Grundfitness</b><span class="muted small">Ich schaffe z. B. ein paar Kniebeugen und Liegestütze am Tisch</span></button>
    <p class="muted small" style="margin-top:12px">Hinweis: Bei Vorerkrankungen oder Beschwerden sprich bitte vorher mit einer Ärztin oder einem Arzt. Höre immer auf deinen Körper.</p>
    <button class="btn warm" data-act="begin" style="margin-top:8px">Los geht's</button>
  </div>`;
}

function viewHome() {
  const n = state.history.length;
  const info = sessionInfo(n);
  const finished = n >= TOTAL;
  const keys = SESSIONS[info.type];
  const rows = keys.map(k => {
    const ex = exInfo(k);
    return `<li><div class="ico">${LADDERS[k].icon}</div><div><b>${ex.name}</b><span>${shortTarget(ex, info)}</span></div></li>`;
  }).join('');
  const dots = [0, 1, 2].map(i => {
    const idx = (info.week - 1) * PER_WEEK + i;
    const cls = idx < n ? 'done' : idx === n ? 'cur' : '';
    return `<div class="dot ${cls}">${idx < n ? '✓' : i + 1}</div>`;
  }).join('');
  const phase = PHASES[info.phase];
  return `
  <div class="hero">
    <div class="eyebrow">${phase.name} · Woche ${info.week} von 12</div>
    <h1>${n === 0 ? 'Willkommen! Bereit für deine erste Einheit?' : finished ? 'Du hast es geschafft! 🎉' : 'Schön, dass du da bist 👋'}</h1>
    ${finished ? '<p class="muted">Alle 36 Einheiten sind erledigt. Du kannst jetzt mit Woche 12 weitertrainieren oder in den „Übungen" auf schwerere Stufen wechseln.</p>' : `<p class="muted">${phase.desc}</p>`}
  </div>

  <div class="card accent">
    <div class="pill" style="background:rgba(255,255,255,.22);color:#fff">Einheit ${info.type} · ca. ${estMinutes(info)} Min.</div>
    <h2 style="margin:10px 0 0;color:#fff">${finished ? 'Weiter trainieren' : `Nächstes Training: Einheit ${n + 1}`}</h2>
    <ul class="exlist">${rows}</ul>
    <button class="btn light" data-act="start" style="margin-top:14px">Training starten</button>
  </div>

  <div class="card">
    <h3>Diese Woche</h3>
    <div class="dots">${dots}</div>
    <p class="muted small" style="margin:6px 0 0">Ziel: ${PER_WEEK} Einheiten pro Woche mit mindestens einem Ruhetag dazwischen, z. B. Mo / Mi / Fr.</p>
  </div>

  <div class="card warm"><b>💡 Tipp des Tages</b><p style="margin:6px 0 0">${tipOfTheDay()}</p></div>`;
}

function viewPlan() {
  const n = state.history.length;
  const cur = sessionInfo(n);
  let out = `<div class="hero"><div class="eyebrow">Dein Weg</div><h1>12-Wochen-Plan</h1><p class="muted">Drei Phasen, jede Woche ein bisschen mehr. Die Übungsstufen passen sich an dich an.</p></div>`;
  PHASES.forEach((p, pi) => {
    out += `<div class="phase"><h2>${p.name}</h2><div class="muted small">${p.weeks} · ${p.desc}</div></div>`;
    for (let w = pi * 4 + 1; w <= pi * 4 + 4; w++) {
      const base = (w - 1) * PER_WEEK;
      const done = Math.max(0, Math.min(PER_WEEK, n - base));
      const chips = [0, 1, 2].map(i => `<span class="chip ${base + i < n ? 'done' : base + i === n ? 'cur' : ''}"></span>`).join('');
      out += `<div class="week ${done === PER_WEEK ? 'done' : ''} ${w === cur.week && n < TOTAL ? 'cur' : ''}">
        <div class="wn">${done === PER_WEEK ? '✓' : w}</div>
        <div class="info"><b>Woche ${w}</b><span class="muted small">${SETS[w - 1]} Sätze · ${REPS[w - 1]} Wdh. · ${HOLD[w - 1]} Sek. Halten · ${REST[w - 1]} Sek. Pause</span></div>
        <div class="chips">${chips}</div></div>`;
    }
  });
  return out;
}

function viewExercises() {
  let out = `<div class="hero"><div class="eyebrow">Bibliothek</div><h1>Übungen & Stufen</h1><p class="muted">Jede Übung hat mehrere Stufen. Tippe auf eine Stufe für die Anleitung. Mit „Hier starten" wechselst du jederzeit die Stufe.</p></div>`;
  Object.keys(LADDERS).forEach(k => {
    const L = LADDERS[k];
    const lv = levelOf(k);
    out += `<div class="ladder"><div class="ladder-h"><span class="ico">${L.icon}</span><div><h3>${L.label}</h3><span class="muted small">${L.goal}</span></div></div>`;
    L.levels.forEach((ex, i) => {
      const cls = i === lv ? 'here' : i < lv ? 'past' : '';
      out += `<details class="step ${cls}"><summary><span class="lv">${i < lv ? '✓' : i + 1}</span><div style="flex:1"><b>${ex.name}</b>${i === lv ? '<br><span class="pill">Du bist hier</span>' : ''}</div></summary>
        <div class="body">${Fig.html(k + ':' + i)}<div class="muted small">Du brauchst: ${ex.equip}</div><ol>${ex.how.map(h => `<li>${h}</li>`).join('')}</ol>
        <div class="tip">💡 ${ex.tip}</div>
        ${i !== lv ? `<button class="btn small ghost" data-act="setlevel" data-k="${k}" data-v="${i}">Hier starten</button>` : ''}</div></details>`;
    });
    out += `</div>`;
  });
  return out;
}

function viewProgress() {
  const h = state.history;
  const mins = h.reduce((a, x) => a + (x.minutes || 0), 0);
  const weeks = Math.min(12, Math.floor(h.length / PER_WEEK));
  const bars = Object.keys(LADDERS).map(k => {
    const L = LADDERS[k]; const lv = levelOf(k);
    return `<div><div style="display:flex;justify-content:space-between"><b>${L.icon} ${L.label}</b><span class="muted small">Stufe ${lv + 1} von ${L.levels.length}</span></div>
      <div class="bar"><i style="width:${((lv + 1) / L.levels.length) * 100}%"></i></div></div>`;
  }).join('');
  const list = h.slice().reverse().slice(0, 15).map(x =>
    `<div class="hist"><span><b>Einheit ${x.n + 1}</b> · Woche ${x.week}${x.type ? ' (' + x.type + ')' : ''}</span><span class="muted">${fmtDate(x.date)} · ${x.minutes} Min.</span></div>`).join('');
  return `
  <div class="hero"><div class="eyebrow">Statistik</div><h1>Dein Fortschritt</h1></div>
  <div class="stats">
    <div class="stat"><b>${h.length}<span class="muted small"> / ${TOTAL}</span></b><span class="muted small">Einheiten</span></div>
    <div class="stat"><b>${weeks}<span class="muted small"> / 12</span></b><span class="muted small">Wochen geschafft</span></div>
    <div class="stat"><b>${mins}</b><span class="muted small">Minuten trainiert</span></div>
    <div class="stat"><b>${Math.round(Math.min(h.length, TOTAL) / TOTAL * 100)}%</b><span class="muted small">des Plans</span></div>
  </div>
  <div class="card"><h3 style="margin-bottom:10px">Deine Stufen</h3>${bars}</div>
  <div class="card"><h3>Verlauf</h3>${list || '<p class="muted small" style="margin-top:6px">Noch keine Einheit abgeschlossen. Dein Weg beginnt heute!</p>'}</div>
  <button class="btn danger" data-act="reset">Alles zurücksetzen</button>`;
}

/* ---------- Training ---------- */
function startWorkout() {
  const info = sessionInfo(state.history.length);
  const steps = [{ t: 'warm' }, ...SESSIONS[info.type].map(k => ({ t: 'ex', key: k })), { t: 'cool' }];
  run = { info, steps, i: 0, set: 1, ph: 'intro', end: 0, total: 0, t0: Date.now(), summary: false };
  requestWake();
  render();
  window.scrollTo(0, 0);
}
let wakeLock = null;
async function requestWake() { try { if (navigator.wakeLock) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) { /* ignore */ } }
function releaseWake() { try { if (wakeLock) wakeLock.release(); } catch (e) { /* ignore */ } wakeLock = null; }

function topbar() {
  const pct = Math.round((run.i / run.steps.length) * 100);
  return `<div class="run-top"><button class="x" data-act="quit" aria-label="Beenden">✕</button><div class="progress"><i style="width:${pct}%"></i></div></div>`;
}

function renderRun() {
  const info = run.info;
  if (run.summary) return renderSummary();
  const step = run.steps[run.i];
  let body = '';
  if (step.t === 'warm' || step.t === 'cool') {
    const warm = step.t === 'warm';
    const list = (warm ? WARMUP : COOLDOWN).map(([a, b], i) => `<li><span class="n">${i + 1}</span><div><b>${a}</b><br><span class="muted small">${b}</span></div></li>`).join('');
    body = `<div class="eyebrow">${warm ? 'Schritt 1' : 'Letzter Schritt'}</div>
      <h1>${warm ? 'Aufwärmen (ca. 5 Min.)' : 'Dehnen & Runterkommen'}</h1>
      <p class="muted">${warm ? 'Das macht deine Gelenke geschmeidig und senkt das Verletzungsrisiko. Überspringe es nie.' : 'Nimm dir 3 Minuten. Das hilft gegen Muskelkater und beruhigt den Kreislauf.'}</p>
      <ul class="check">${list}</ul><div class="spacer"></div>
      <button class="btn ${warm ? '' : 'warm'}" data-act="next">${warm ? 'Aufgewärmt – weiter' : 'Training abschließen'}</button>`;
  } else {
    const L = LADDERS[step.key]; const ex = exInfo(step.key); const lv = levelOf(step.key);
    const dots = Array.from({ length: info.sets }, (_, s) => `<span class="${s + 1 < run.set || (run.ph === 'fb') ? 'done' : s + 1 === run.set ? 'cur' : ''}"></span>`).join('');
    const head = `<div class="eyebrow">${L.icon} ${L.label} · Stufe ${lv + 1}/${L.levels.length}</div><h1>${ex.name}</h1>`;
    if (run.ph === 'work') {
      const isHold = ex.unit === 'hold';
      body = `${head}${Fig.html(step.key + ':' + lv)}<div class="big">${targetText(ex, info)}</div>
        <div class="muted">Satz ${run.set} von ${info.sets}</div><div class="setdots">${dots}</div>
        <div class="card"><b>So geht's</b><ol style="padding-left:18px;margin:8px 0 0">${ex.how.map(h => `<li style="margin-bottom:5px">${h}</li>`).join('')}</ol><div class="tip">💡 ${ex.tip}</div><span class="muted small">Du brauchst: ${ex.equip}</span></div>
        <div class="spacer"></div>
        <button class="btn warm" data-act="${isHold ? 'holdstart' : 'setdone'}">${isHold ? '⏱ Halten starten' : 'Satz geschafft ✓'}</button>`;
    } else if (run.ph === 'hold') {
      body = `${head}${Fig.html(step.key + ':' + lv)}<div class="center muted">Satz ${run.set} von ${info.sets} · Halte die Spannung</div>
        ${timerHtml('hold')}<div class="center muted">Ruhig weiteratmen. Du schaffst das!</div><div class="spacer"></div>
        <button class="btn ghost" data-act="setdone">Fertig / Abbrechen</button>`;
    } else if (run.ph === 'rest') {
      const nextEx = ex;
      body = `<div class="eyebrow">Pause</div><h1>Kurz durchatmen</h1>${timerHtml('rest')}
        <div class="center muted">Gleich: Satz ${run.set + 1} von ${info.sets} · ${nextEx.name}</div><div class="spacer"></div>
        <div class="btn-row"><button class="btn ghost" data-act="plus">+15 Sek.</button><button class="btn" data-act="skiprest">Weiter</button></div>`;
    } else if (run.ph === 'fb') {
      body = `${head}<h2 style="margin-top:6px">Wie war die Übung?</h2><p class="muted">Deine Antwort bestimmt die Stufe fürs nächste Mal.</p>
        <div class="stack fb">
          <button class="btn light" style="border:2px solid var(--line)" data-act="fb" data-v="up"><span class="e">🚀</span><span>Zu leicht<br><span class="muted small" style="font-weight:500">Nächstes Mal eine Stufe schwerer</span></span></button>
          <button class="btn light" style="border:2px solid var(--line)" data-act="fb" data-v="same"><span class="e">👌</span><span>Genau richtig<br><span class="muted small" style="font-weight:500">Stufe bleibt gleich</span></span></button>
          <button class="btn light" style="border:2px solid var(--line)" data-act="fb" data-v="down"><span class="e">😅</span><span>Zu schwer<br><span class="muted small" style="font-weight:500">Nächstes Mal eine Stufe leichter</span></span></button>
        </div>`;
    }
  }
  $app.innerHTML = `<div class="run">${topbar()}${body}</div>`;
  mount3d($app.querySelector('.figwrap'));
  tick();
}

function timerHtml(kind) {
  const C = 2 * Math.PI * 100;
  return `<div class="timer-wrap ${kind}"><svg viewBox="0 0 230 230"><circle class="bg" cx="115" cy="115" r="100"/><circle class="fg" id="ring" cx="115" cy="115" r="100" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg><div class="t" id="tm">0</div></div>`;
}

function renderSummary() {
  const mins = run.minutes;
  $app.innerHTML = `<div class="run"><div class="done-emoji">🎉</div>
    <h1 class="center">Einheit ${run.info.n + 1} geschafft!</h1>
    <p class="center muted">Starke Leistung. ${mins} ${mins === 1 ? 'Minute' : 'Minuten'} für dich und deinen Körper.</p>
    <div class="card"><b>Was jetzt?</b><p class="muted" style="margin:6px 0 0">Gönn dir einen Ruhetag, trink etwas und iss etwas Eiweißreiches. Die nächste Einheit wartet in 1–2 Tagen auf dich.</p></div>
    <div class="spacer"></div><button class="btn" data-act="finish">Zur Startseite</button></div>`;
}

/* Timer-Loop */
let lastWarn = -1;
function tick() {
  if (!run || (run.ph !== 'rest' && run.ph !== 'hold')) return;
  const left = Math.max(0, Math.ceil((run.end - Date.now()) / 1000));
  const tm = document.getElementById('tm'); const ring = document.getElementById('ring');
  if (tm) tm.textContent = left;
  if (ring) { const C = 2 * Math.PI * 100; ring.style.strokeDashoffset = String(C * (1 - Math.max(0, (run.end - Date.now()) / 1000) / run.total)); }
  if (left <= 3 && left > 0 && left !== lastWarn) { lastWarn = left; beep(660, .08); }
  if (left <= 0) {
    beep(880, .35); try { navigator.vibrate && navigator.vibrate(250); } catch (e) { /* ignore */ }
    if (run.ph === 'hold') completeSet(); else { run.set++; run.ph = 'work'; render(); }
  }
}
setInterval(tick, 250);

let actx = null;
function beep(freq, dur) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.frequency.value = freq; g.gain.value = .12; o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
  } catch (e) { /* ignore */ }
}

function completeSet() {
  const info = run.info;
  if (run.set >= info.sets) { run.ph = 'fb'; }
  else { run.ph = 'rest'; run.total = info.rest; run.end = Date.now() + info.rest * 1000; lastWarn = -1; }
  render();
}
function enterStep() {
  const s = run.steps[run.i]; run.set = 1;
  run.ph = s.t === 'ex' ? 'work' : 'intro';
}
function finishWorkout() {
  const minutes = Math.max(1, Math.round((Date.now() - run.t0) / 60000));
  const info = run.info;
  state.history.push({ n: info.n, week: info.week, type: info.type, date: Date.now(), minutes });
  save(); releaseWake();
  run.summary = true; run.minutes = minutes;
  render();
}

/* ---------- 3D-Ansicht (wird erst bei Bedarf geladen) ---------- */
let v3 = null;
const pref3d = () => localStorage.getItem('ss-3d') !== '0';
async function mount3d(box) {
  if (!box || !pref3d()) return;
  try {
    v3 = v3 || await import('./viewer3d.js');
    if (!box.isConnected) return;
    v3.mount(box, box.dataset.fx);
    const b = box.querySelector('.f-toggle'); if (b) b.textContent = '2D';
  } catch (e) { console.warn('3D nicht verfügbar:', e); box.classList.remove('is3d'); }
}
function toggle3d(box) {
  const on = !pref3d();
  try { localStorage.setItem('ss-3d', on ? '1' : '0'); } catch (e) { /* ignore */ }
  const b = box.querySelector('.f-toggle');
  if (on) mount3d(box);
  else { if (v3) v3.unmount(box); if (b) b.textContent = '3D'; }
  if (b && on) b.textContent = '2D';
}
// Bibliothek: Figur im geöffneten Eintrag in 3D zeigen
document.addEventListener('toggle', e => {
  const d = e.target;
  if (!d.matches || !d.matches('details.step')) return;
  const box = d.querySelector('.figwrap');
  if (d.open) mount3d(box); else if (v3 && box) v3.unmount(box);
}, true);

/* ---------- Events ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, v = b.dataset.v;
  switch (act) {
    case 'toggle3d': toggle3d(b.closest('.figwrap')); break;
    case 'choose': onboardChoice = v; render(); break;
    case 'begin':
      state.started = true;
      state.levels = onboardChoice === 'some' ? { push: 2, pull: 1, squat: 1, hinge: 1, core: 1 } : { push: 0, pull: 0, squat: 0, hinge: 0, core: 0 };
      save(); render(); break;
    case 'tab': tab = v; render(); window.scrollTo(0, 0); break;
    case 'setlevel': state.levels[b.dataset.k] = +v; save(); render(); break;
    case 'reset':
      if (confirm('Wirklich alles zurücksetzen? Dein gesamter Fortschritt geht verloren.')) { state = defaultState(); save(); tab = 'home'; render(); }
      break;
    case 'start': startWorkout(); break;
    case 'quit':
      if (confirm('Training abbrechen? Diese Einheit wird nicht gezählt.')) { run = null; releaseWake(); render(); }
      break;
    case 'next':
      if (run.steps[run.i].t === 'cool') { finishWorkout(); break; }
      run.i++; enterStep(); render(); window.scrollTo(0, 0); break;
    case 'setdone': completeSet(); break;
    case 'holdstart': { const ex = exInfo(run.steps[run.i].key); run.ph = 'hold'; run.total = run.info.hold; run.end = Date.now() + run.info.hold * 1000; lastWarn = -1; render(); void ex; break; }
    case 'plus': run.end += 15000; run.total += 15; tick(); break;
    case 'skiprest': run.set++; run.ph = 'work'; render(); break;
    case 'fb': {
      const k = run.steps[run.i].key, max = LADDERS[k].levels.length - 1;
      if (v === 'up') state.levels[k] = Math.min(max, levelOf(k) + 1);
      if (v === 'down') state.levels[k] = Math.max(0, levelOf(k) - 1);
      save(); run.i++; enterStep(); render(); window.scrollTo(0, 0); break;
    }
    case 'finish': run = null; tab = 'home'; render(); window.scrollTo(0, 0); break;
  }
});

render();
