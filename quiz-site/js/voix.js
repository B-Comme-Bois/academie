/* ---------- Lecture à voix haute : la question, les réponses, puis l’explication ---------- */
const VOIX_OK = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

(function(){
  const st = document.createElement("style");
  st.textContent = `
  .btn-voix{display:inline-flex;align-items:center;gap:6px;border:0;background:var(--surface);color:var(--text);border-radius:999px;padding:6px 12px;font:700 14px Jost,system-ui,sans-serif;cursor:pointer;margin:2px 0 8px}
  .btn-voix[aria-pressed="true"]{background:var(--poussin,#FED99B)}
  #fb .btn-voix{margin:0 0 6px}`;
  document.head.appendChild(st);
})();

function voixFr(){
  const v = speechSynthesis.getVoices();
  return v.find(x => /^fr(-|_)FR/i.test(x.lang) && /Google|Amélie|Thomas|Audrey|Marie/i.test(x.name)) || v.find(x => /^fr/i.test(x.lang)) || null;
}

/* ---------- Voix enregistrée : la même pour tout le monde, sur tous les appareils ----------
   Un fichier par question dans quiz-site/voix/ (énoncé, les 3 réponses, l’explication), plus « commun » (Réponse A/B/C,
   Bien joué, Raté…). index.json donne le début et la fin de chaque morceau. Si l’enregistrement manque ou ne peut pas
   être joué, la voix de l’appareil prend le relais. */
const VOIX_REP = "quiz-site/voix/";
const VOIX_AC = window.AudioContext || window.webkitAudioContext;
let VOIX_IDX = null, VOIX_CTX = null, VOIX_SRC = [], VOIX_TOUR = 0, VOIX_DERNIERE = null;
const VOIX_BUF = {};
const voixNet = s => (s || "").replace(/\s+/g, " ").trim();
function cleVoix(q){ let h = 0; const s = [q.q, ...q.a, q.x].join("|"); for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) >>> 0; return h.toString(36); }
function voixStop(){
  VOIX_TOUR++;
  VOIX_SRC.forEach(s => { try { s.onended = null; s.stop(); } catch(e) {} }); VOIX_SRC = [];
  if (VOIX_OK) speechSynthesis.cancel();
  document.querySelectorAll('.btn-voix[aria-pressed="true"]').forEach(b => b.setAttribute("aria-pressed", "false"));
}
function voixIndex(){
  if (!VOIX_IDX) VOIX_IDX = fetch(VOIX_REP + "index.json").then(r => r.json()).catch(() => { VOIX_IDX = null; return {}; });
  return VOIX_IDX;
}
async function voixTampon(nom){
  if (!VOIX_BUF[nom]) {
    const r = await fetch(VOIX_REP + nom + ".mp3"); if (!r.ok) throw new Error("absent");
    const ab = await r.arrayBuffer();
    Object.keys(VOIX_BUF).forEach(k => { if (k !== "commun") delete VOIX_BUF[k]; });
    VOIX_BUF[nom] = await new Promise((ok, ko) => VOIX_CTX.decodeAudioData(ab, ok, ko));
  }
  return VOIX_BUF[nom];
}
/* morceaux : [[fichier, numéro du morceau, pause après], …]. Répond false si l’enregistrement ne peut pas être joué. */
async function jouerEnregistre(morceaux, bouton){
  if (!VOIX_AC || !morceaux || !morceaux.length) return false;
  const tour = VOIX_TOUR;
  try {
    VOIX_CTX = VOIX_CTX || new VOIX_AC();
    if (VOIX_CTX.state === "suspended") await Promise.race([VOIX_CTX.resume(), new Promise(r => setTimeout(r, 400))]);
    if (VOIX_CTX.state !== "running") return false;
    const idx = await voixIndex();
    const noms = [...new Set(morceaux.map(m => m[0]))];
    if (noms.some(n => !idx[n]) || morceaux.some(m => !idx[m[0]][m[1]])) return false;
    const bufs = {}; for (const n of noms) bufs[n] = await voixTampon(n);
    if (tour !== VOIX_TOUR) return true;
    let t = VOIX_CTX.currentTime + 0.05, dernier = null;
    morceaux.forEach(([n, i, pause]) => {
      const [a, b] = idx[n][i], d = b - a + 0.05;
      const s = VOIX_CTX.createBufferSource(); s.buffer = bufs[n]; s.connect(VOIX_CTX.destination); s.start(t, a, d);
      t += d + (pause == null ? 0.2 : pause); VOIX_SRC.push(s); dernier = s;
    });
    VOIX_DERNIERE = {morceaux, quand: Date.now()};
    if (bouton) { bouton.setAttribute("aria-pressed", "true"); dernier.onended = () => { if (tour === VOIX_TOUR) bouton.setAttribute("aria-pressed", "false"); }; }
    return true;
  } catch(e) { return false; }
}
/* Retrouve la question affichée (quel que soit le mode de jeu) et l’ordre dans lequel ses réponses sont présentées */
function questionAffichee(){
  const p = $app.querySelector(".prompt, h2.q, .question h2, .qtext"); if (!p || typeof Q === "undefined") return null;
  const txt = voixNet(p.innerText), reps = [...$app.querySelectorAll(".ans")].map(b => voixNet(b.innerText));
  if (!reps.length || reps.length > 3) return null;
  const vue = $app.querySelector(".qimg img"), srcVue = vue ? vue.getAttribute("src") : null;
  for (const q of Q) {
    if (voixNet(q.q) !== txt) continue;
    if (srcVue && q.img && IMG[q.img] !== srcVue) continue;   // même énoncé, autre image : ce n’est pas celle-là
    const ordre = reps.map(r => q.a.findIndex(a => r === voixNet(a) || r.endsWith(" " + voixNet(a))));
    if (ordre.every(i => i >= 0) && new Set(ordre).size === ordre.length) return {q, ordre};
  }
  return null;
}
function morceauxQuestion(){
  const qa = questionAffichee(); if (!qa) return null;
  const c = cleVoix(qa.q);
  return [[c, 0, 0.3], ...qa.ordre.flatMap((i, k) => [["commun", k, 0.05], [c, 1 + i, 0.25]])];
}
function morceauxExplication(fb){
  const qa = questionAffichee(); if (!qa) return null;
  const titre = (fb.querySelector(".fb-titre") || fb.querySelector("h3") || {}).innerText || "";
  const lequel = fb.classList.contains("good") ? 3 : /temps/i.test(titre) ? 5 : 4;
  return [["commun", lequel, 0.25], [cleVoix(qa.q), 4, 0]];
}

async function lire(texte, bouton, morceaux){
  if (bouton && bouton.getAttribute("aria-pressed") === "true") { voixStop(); return; }
  voixStop();
  const tour = VOIX_TOUR;
  if (morceaux && await jouerEnregistre(morceaux, bouton)) return;
  if (!VOIX_OK || !texte || tour !== VOIX_TOUR) return;
  const u = new SpeechSynthesisUtterance(texte.replace(/\s+/g, " ").trim());
  u.lang = "fr-FR"; u.rate = 1; const v = voixFr(); if (v) u.voice = v;
  if (bouton) { bouton.setAttribute("aria-pressed", "true"); u.onend = u.onerror = () => bouton.setAttribute("aria-pressed", "false"); }
  speechSynthesis.speak(u);
}
const voixAuto = () => !!(S.reg && S.reg.voix);
const ICO_VOIX = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14"/></svg>`;

function texteQuestion(){
  const q = $app.querySelector(".prompt, h2.q, .question h2, .qtext");
  const rep = [...$app.querySelectorAll(".ans")].map((b, i) => `Réponse ${String.fromCharCode(65 + i)} : ${b.innerText.replace(/\s+/g, " ").trim()}.`);
  return [(q ? q.innerText : ""), ...rep].join(" ");
}

if (VOIX_OK || VOIX_AC) {
  if (VOIX_OK) try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } catch(e) {}

  const _qV = window.question;
  window.question = function(){
    voixStop();
    _qV();
    const q = $app.querySelector(".prompt, h2.q, .question h2, .qtext");
    if (q && !document.getElementById("voixQ")) {
      q.insertAdjacentHTML("afterend", `<button class="btn-voix" id="voixQ" aria-pressed="false" aria-label="Écouter la question et les réponses">${ICO_VOIX} Écouter</button>`);
      const b = document.getElementById("voixQ"); b.onclick = () => lire(texteQuestion(), b, morceauxQuestion());
      if (voixAuto()) setTimeout(() => lire(texteQuestion(), b, morceauxQuestion()), 250);
    }
  };

  const _aV = window.answer;
  window.answer = function(k){
    _aV(k);
    const fb = $app.querySelector("#fb .feedback"); if (!fb || fb.querySelector(".btn-voix")) return;
    const titre = (fb.querySelector(".fb-titre") || fb.querySelector("h3") || {}).innerText || "";
    const expl = [...fb.querySelectorAll("p")].map(p => p.innerText).join(" ");
    const h = fb.querySelector("h3");
    (h || fb).insertAdjacentHTML("afterend", `<button class="btn-voix" id="voixE" aria-pressed="false" aria-label="Écouter l’explication">${ICO_VOIX} Écouter l’explication</button>`);
    const b = document.getElementById("voixE"); b.onclick = () => lire(titre + ". " + expl, b, morceauxExplication(fb));
    if (voixAuto()) lire(titre + ". " + expl, b, morceauxExplication(fb)); else voixStop();
  };

  /* On coupe la voix dès qu’on quitte l’écran de jeu */
  ["academie", "reglages", "profile"].forEach(n => {
    const f = window[n]; if (typeof f !== "function") return;
    window[n] = function(){ voixStop(); return f.apply(this, arguments); };
  });

  /* Réglages : lecture automatique */
  const _regV = reglages;
  reglages = function(){
    _regV();
    const secs = $app.querySelectorAll(".set-sec"); if (!secs.length || document.getElementById("sVoix")) return;
    secs[0].insertAdjacentHTML("afterend", `<section class="set-sec"><h3>🔊 Lecture à voix haute</h3>
      <label class="set-row" style="cursor:pointer"><span>Lire automatiquement chaque question et son explication<br><small style="color:var(--muted)">Le bouton « Écouter » reste toujours disponible</small></span>
      <input type="checkbox" id="sVoix" ${voixAuto() ? "checked" : ""} style="width:22px;height:22px;flex:none"></label></section>`);
    document.getElementById("sVoix").onchange = e => { S.reg = S.reg || {}; S.reg.voix = e.target.checked; save(); if (e.target.checked) lire("La lecture à voix haute est activée.", null, [["commun", 6, 0]]); };
  };
}
