/* ---------- Étape 3 : comprendre le jeu ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .tsec{min-width:52px;text-align:center;font-weight:800;font-size:15px;border-radius:999px;padding:5px 10px;background:var(--surface);font-variant-numeric:tabular-nums}
  .tsec.vite{background:#FBE3E4;color:#B3121F}
  .defi-tag{font-weight:800;font-size:13px;border-radius:999px;padding:5px 10px;background:#C77660;color:#fff}
  .app:has(.defi-tag) .progress span{background:#C77660}
  .aide-list{display:flex;flex-direction:column;gap:12px;margin:6px 0 16px}
  .aide-list div{display:flex;gap:12px;align-items:flex-start;font-size:15px;line-height:1.4}
  .aide-list b{flex:none;width:36px;height:36px;border-radius:10px;background:#FCD415;display:grid;place-items:center;font-size:18px}`;
  document.head.appendChild(st);
})();

/* Défi daté : « du 23 au 29 nov. » au lieu du numéro de semaine */
(function(){
  const d = new Date(), lundi = new Date(d); lundi.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  const dim = new Date(lundi); dim.setDate(lundi.getDate() + 6);
  const m = x => x.toLocaleDateString("fr-FR", {month: "short"});
  DEFI.num = lundi.getMonth() === dim.getMonth() ? `du ${lundi.getDate()} au ${dim.getDate()} ${m(dim)}` : `du ${lundi.getDate()} ${m(lundi)} au ${dim.getDate()} ${m(dim)}`;
})();

/* « Combo » dans les niveaux, « série » réservé aux jours d’affilée */
BADGES.serie10.t = "Combo de 10";
const _bjC = bienJoue;
bienJoue = function(gain, mot, sous){
  if (sous && !/ jours?$/.test(sous)) sous = sous.replace(/^Série de (\d+)/, "Combo de $1");
  return _bjC(gain, mot, sous);
};

/* Chrono en secondes, et repère visuel pendant le défi */
let tsecT = null;
const _qC = window.question;
window.question = function(){
  _qC();
  const combo = $app.querySelector(".hud .combo"); if (combo) combo.textContent = combo.textContent.replace("série", "combo");
  if (G && G.defi) { const sp = $app.querySelector(".hud .spacer"); if (sp) sp.insertAdjacentHTML("beforebegin", `<span class="defi-tag">🎯 Défi</span>`); }
  if (!document.getElementById("timer")) return;
  const score = document.getElementById("score");
  const el = document.createElement("span"); el.className = "tsec"; el.id = "tsec"; el.setAttribute("aria-live", "off");
  if (score) score.before(el); else $app.querySelector(".hud").append(el);
  clearInterval(tsecT);
  const D = TIME(G.n), maj = () => {
    const box = document.getElementById("tsec");
    if (!box || G.done) { clearInterval(tsecT); return; }
    if (document.getElementById("sheet")) return;
    const s = Math.max(0, Math.ceil((D - (performance.now() - G.t0)) / 1000));
    box.textContent = s + " s"; box.classList.toggle("vite", s <= 5);
  };
  maj(); tsecT = setInterval(maj, 200);
};
const _aC = window.answer;
window.answer = function(k){
  _aC(k);
  const h = $app.querySelector("#fb h3"); if (h && h.firstChild && h.firstChild.nodeType === 3) h.firstChild.textContent = h.firstChild.textContent.replace("série de", "combo de");
};

/* Bulle d’aide avant le tout premier niveau */
const _startC = window.start;
window.start = function(n, mode, custom){
  if (mode === "jeu" && !custom && !S.aideVue && !S.reg.zen) {
    openSheet(`<h2 style="margin:0 0 12px">Comment marquer des points</h2>
      <div class="aide-list">
        <div><b>⏱</b><span><strong>${TIME(n) / 1000} secondes</strong> par question. Le compteur est en haut à droite.</span></div>
        <div><b>⚡</b><span><strong>Plus tu réponds vite, plus tu marques</strong> : jusqu’à 50 points de bonus sous 10 secondes.</span></div>
        <div><b>🔗</b><span><strong>Enchaîne les bonnes réponses (combo)</strong> : points ×2 à partir de 3, ×3 à partir de 5.</span></div>
        <div><b>🔓</b><span><strong>70 % de bonnes réponses</strong> (7 sur 10) débloquent le niveau suivant.</span></div>
      </div>
      <button class="btn btn-main" id="aideGo">C’est parti !</button>`, "Comment marquer des points");
    const go = () => { S.aideVue = true; save(); closeSheet(); _startC(n, mode, custom); };
    document.getElementById("aideGo").onclick = go;
    const f = document.getElementById("closeSheet"); if (f) f.remove();
    return;
  }
  return _startC(n, mode, custom);
};

/* Échec encourageant et « meilleur combo » en fin de niveau */
const _eC = window.end;
window.end = function(){
  const ok = G ? G.ok : 0, tot = G && G.qs ? G.qs.length : 10;
  const r = _eC();
  const h = $app.querySelector(".end h2");
  if (h && h.textContent.trim() === "Presque") {
    const manque = Math.ceil(tot * .7) - ok;
    h.textContent = manque === 1 ? "Il te manquait 1 bonne réponse" : `Il te manquait ${manque} bonnes réponses`;
    h.style.fontSize = "24px";
    $app.querySelectorAll(".end p.small").forEach(p => { p.innerHTML = p.innerHTML.replace(" · nouveau record", ""); });
  }
  $app.querySelectorAll(".end .pill").forEach(p => { p.textContent = p.textContent.replace("Meilleure série", "Meilleur combo"); });
  return r;
};
