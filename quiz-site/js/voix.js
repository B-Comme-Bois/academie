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
function lire(texte, bouton){
  if (!VOIX_OK || !texte) return;
  speechSynthesis.cancel();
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

if (VOIX_OK) {
  try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } catch(e) {}

  const _qV = window.question;
  window.question = function(){
    speechSynthesis.cancel();
    _qV();
    const q = $app.querySelector(".prompt, h2.q, .question h2, .qtext");
    if (q && !document.getElementById("voixQ")) {
      q.insertAdjacentHTML("afterend", `<button class="btn-voix" id="voixQ" aria-pressed="false" aria-label="Écouter la question et les réponses">${ICO_VOIX} Écouter</button>`);
      const b = document.getElementById("voixQ"); b.onclick = () => lire(texteQuestion(), b);
      if (voixAuto()) setTimeout(() => lire(texteQuestion(), b), 250);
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
    const b = document.getElementById("voixE"); b.onclick = () => lire(titre + ". " + expl, b);
    if (voixAuto()) lire(titre + ". " + expl, b); else speechSynthesis.cancel();
  };

  /* On coupe la voix dès qu’on quitte l’écran de jeu */
  ["academie", "reglages", "profile"].forEach(n => {
    const f = window[n]; if (typeof f !== "function") return;
    window[n] = function(){ speechSynthesis.cancel(); return f.apply(this, arguments); };
  });

  /* Réglages : lecture automatique */
  const _regV = reglages;
  reglages = function(){
    _regV();
    const secs = $app.querySelectorAll(".set-sec"); if (!secs.length || document.getElementById("sVoix")) return;
    secs[0].insertAdjacentHTML("afterend", `<section class="set-sec"><h3>🔊 Lecture à voix haute</h3>
      <label class="set-row" style="cursor:pointer"><span>Lire automatiquement chaque question et son explication<br><small style="color:var(--muted)">Le bouton « Écouter » reste toujours disponible</small></span>
      <input type="checkbox" id="sVoix" ${voixAuto() ? "checked" : ""} style="width:22px;height:22px;flex:none"></label></section>`);
    document.getElementById("sVoix").onchange = e => { S.reg = S.reg || {}; S.reg.voix = e.target.checked; save(); if (e.target.checked) lire("La lecture à voix haute est activée."); };
  };
}
