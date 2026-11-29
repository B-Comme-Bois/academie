/* ---------- Redesign : la question et la correction en bas d’écran (maquette validée) ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .seg{display:grid;gap:3px;margin:12px 0 4px}
  .seg span{height:8px;border-radius:4px;background:var(--line)}
  .seg span.fait{background:#C77660}.seg span.ici{background:var(--text)}
  .app .progress.cache{display:none}
  .app .hud ~ .timer{height:0;margin:0;overflow:hidden;opacity:0}
  .ans .k.forme{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;flex:none;color:#1D1D1B;font-size:0}
  .ans .k.f0{background:#C77660}.ans .k.f1{background:var(--jaune)}.ans .k.f2{background:#5F9595}
  #fb:not(:empty){position:fixed;left:0;right:0;bottom:0;z-index:30;pointer-events:none}
  #fb .feedback{pointer-events:auto;max-width:720px;margin:0 auto;background:var(--surface);color:var(--text);border-radius:26px 26px 0 0;border-top:6px solid #5F9595;padding:16px 18px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 30px rgba(29,29,27,.14);animation:fbMonte .28s cubic-bezier(.2,.8,.2,1)}
  #fb .feedback.bad{border-top-color:#DE1729}
  #fb .feedback h3{display:flex;align-items:center;gap:10px;margin:0 0 6px}
  #fb .fb-titre{font-family:var(--manuscrite);font-weight:400;font-size:30px;line-height:1;flex:1;color:var(--text)}
  #fb .feedback.bad .fb-titre{color:#B3121F}
  #fb .fb-pts{font-family:Jost,sans-serif;font-size:16px;font-weight:800;color:#2F6B6B;background:#E3EFEF;border-radius:999px;padding:5px 11px}
  #fb .fb-barres{display:flex;flex-direction:column;gap:3px}
  #fb .fb-barres i{display:block;height:7px;border-radius:0 4px 4px 0}
  #fb .feedback p{font-size:15px;line-height:1.4}
  #fb #next{width:100%;margin-top:8px}
  @keyframes fbMonte{from{transform:translateY(100%)}to{transform:none}}
  @media (prefers-reduced-motion:reduce){#fb .feedback{animation:none}}`;
  document.head.appendChild(st);
})();

const FORMES = [
  `<svg width="16" height="16" viewBox="0 0 24 24" fill="#1D1D1B" aria-hidden="true"><path d="M12 3l10 18H2z"/></svg>`,
  `<svg width="16" height="16" viewBox="0 0 24 24" fill="#1D1D1B" aria-hidden="true"><path d="M12 2l10 10-10 10L2 12z"/></svg>`,
  `<svg width="16" height="16" viewBox="0 0 24 24" fill="#1D1D1B" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>`
];

const _qCQ = window.question;
window.question = function(){
  _qCQ();
  $app.style.paddingBottom = "";
  // Progression en segments : une case par question
  const pr = $app.querySelector(".progress");
  if (pr && G && G.qs) {
    pr.classList.add("cache");
    const n = G.qs.length;
    pr.insertAdjacentHTML("afterend", `<div class="seg" style="grid-template-columns:repeat(${n},minmax(0,1fr))" role="img" aria-label="Question ${G.i + 1} sur ${n}">${G.qs.map((_, i) => `<span class="${i < G.i ? "fait" : i === G.i ? "ici" : ""}"></span>`).join("")}</div>`);
  }
  // Une forme et une couleur par réponse (comme au quiz en salle)
  $app.querySelectorAll(".ans .k").forEach((k, i) => { k.classList.add("forme", "f" + (i % 3)); k.setAttribute("aria-hidden", "true"); k.innerHTML = FORMES[i % 3]; });
};

const _aCQ = window.answer;
window.answer = function(k){
  _aCQ(k);
  const fb = $app.querySelector("#fb .feedback"); if (!fb) return;
  // Titre : « comme Bien joué ! » avec les barres du B, ou « Raté » en rouge
  const h = fb.querySelector("h3");
  if (h && !h.querySelector(".fb-titre")) {
    const pts = h.querySelector("span, b, strong"), txtPts = pts ? pts.textContent.trim() : "";
    let titre = h.textContent.replace(txtPts, "").trim();
    const bien = fb.classList.contains("good");
    if (bien && /^Bien joué/.test(titre)) titre = "comme " + titre;
    h.innerHTML = `${bien ? `<span class="fb-barres" aria-hidden="true"><i style="width:22px;background:#F9C301"></i><i style="width:26px;background:#F49910"></i><i style="width:30px;background:#E01F2B"></i></span>` : ""}<span class="fb-titre">${esc(titre)}</span>${txtPts ? `<span class="fb-pts">${esc(txtPts)}</span>` : ""}`;
  }
  // Le panneau couvre le bas : on garde les réponses visibles au-dessus
  requestAnimationFrame(() => {
    $app.style.paddingBottom = (fb.offsetHeight + 24) + "px";
    window.scrollTo({top: document.documentElement.scrollHeight, behavior: "smooth"});
  });
};

/* La planche « comme Bien joué » ferait doublon avec le panneau : on la garde pour les grands moments */
const _bjCQ = bienJoue;
bienJoue = function(gain, mot, sous){
  if ((!mot || mot === "Bien joué") && document.querySelector("#fb .feedback")) { try { navigator.vibrate && navigator.vibrate(30); } catch(e) {} return; }
  return _bjCQ(gain, mot, sous);
};
