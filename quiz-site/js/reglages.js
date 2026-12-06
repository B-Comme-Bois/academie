/* ---------- Réglages (roue crantée en haut à droite) ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .gear{font-size:22px}
  .set-sec{background:var(--surface);border-radius:18px;padding:16px;margin-bottom:14px}
  .set-sec h3{font-size:16px;font-weight:800;margin:0 0 10px}
  .set-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-top:1px solid var(--line);font-size:15px}
  .set-row:first-of-type{border-top:0}
  .set-row{flex-wrap:wrap}
  .set-row > span:first-child{flex:1 1 150px;min-width:0}
  .set-row small{display:block;font-size:12px;color:var(--muted);margin-top:2px}
  .set-row input[type=checkbox]{width:24px;height:24px;accent-color:#C77660;flex:none}
  .set-sec .field{margin-bottom:10px}
  .set-sec .field input{width:100%;font:inherit;font-size:16px;padding:12px 14px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--text)}
  .seg{display:flex;background:var(--bg);border-radius:12px;padding:3px;gap:3px;flex:none}
  .seg button{min-height:36px;padding:4px 12px;border-radius:9px;font-weight:600;font-size:13px}
  .seg button[aria-pressed="true"]{background:var(--terra);color:#fff}
  .set-msg{font-size:13px;color:var(--sauge);min-height:18px;margin-top:6px}
  .bj-mini{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:60;pointer-events:none;background:#9C6B43;color:#FFF1D6;border-radius:999px;padding:8px 16px;font-weight:800;font-size:14px;display:flex;align-items:center;gap:8px;box-shadow:0 8px 20px rgba(0,0,0,.2);animation:bjMini 1.4s ease forwards}
  .bj-mini i{display:inline-block;width:18px;height:5px;border-radius:0 3px 3px 0;margin:1px 0}
  @keyframes bjMini{0%{opacity:0;transform:translate(-50%,-10px)}15%{opacity:1;transform:translate(-50%,0)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-6px)}}
  html.grand .app{zoom:1.12}
  @media (min-width:900px){ .app:has(#setBody){max-width:720px} }`;
  document.head.appendChild(st);
})();

S.reg = Object.assign({anim: "full", vib: true, zen: false, nbJour: 5, grand: false}, S.reg || {});
const appliquerReglages = () => { document.documentElement.classList.toggle("grand", !!S.reg.grand); };
appliquerReglages();

/* ---------- Effets des réglages ---------- */
const _bjR = bienJoue;
bienJoue = function(gain, mot, sous){
  if (S.reg.anim === "off") return;
  if (S.reg.anim === "discret") {
    const old = document.getElementById("bjMini"); if (old) old.remove();
    const d = document.createElement("div"); d.className = "bj-mini"; d.id = "bjMini"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = `<span style="display:flex;flex-direction:column"><i style="background:#FCD415"></i><i style="background:#F08A2B"></i><i style="background:#DE1729"></i></span>comme ${esc(mot || "Bien joué")}${sous ? " · " + esc(sous) : gain > 0 ? " · +" + fmt(gain) : ""}`;
    document.body.appendChild(d); setTimeout(() => d.remove(), 1500);
    return;
  }
  return _bjR(gain, mot, sous);
};
try {
  const _vib = navigator.vibrate ? navigator.vibrate.bind(navigator) : null;
  navigator.vibrate = (...a) => (S.reg.vib === false || !_vib) ? false : _vib(...a);
} catch(e) {}
const _startR = window.start;
window.start = function(n, mode, custom){
  if (S.reg.zen && mode === "jeu" && !custom) mode = "revision";
  return _startR(n, mode, custom);
};
const _qdjR = questionsDuJour;
questionsDuJour = function(){
  const N = S.reg.nbJour === 10 ? 10 : 5;
  const due = aRevoir().sort((a, b) => S.rev[a].d.localeCompare(S.rev[b].d)).slice(0, N).map(id => QBYID[id]);
  const reste = shuffle(Q.filter(q => !due.includes(q))).slice(0, N - due.length);
  return {qs: shuffle(due.concat(reste)), nbRevue: due.length};
};

/* ---------- Roue crantée dans l’académie, Admin déplacé dans les Réglages ---------- */
const _acadR = academie;
academie = function(){
  _acadR();
  const bar = $app.querySelector(".topbar"); if (!bar) return;
  const pill = bar.querySelector(".pill"); if (pill) pill.remove();
  bar.insertAdjacentHTML("beforeend", `<button class="icon-btn gear" id="toSet" aria-label="Réglages">⚙️</button>`);
  document.getElementById("toSet").onclick = reglages;
  const na = document.getElementById("nAd"); if (na) na.remove();
  const nav = $app.querySelector(".nav3"); if (nav) nav.classList.remove("nav4");
  if (S.reg.nbJour === 10) { const p = $app.querySelector("#jourGo p"); if (p) p.innerHTML = p.innerHTML.replace("5 questions", "10 questions").replace("2 minutes", "4 minutes"); }
};

/* ---------- Mes trophées : uniquement les récompenses ---------- */
const _profR = window.profile;
window.profile = function(){
  _profR();
  $app.querySelectorAll(".card").forEach(c => { const h = c.querySelector("h3"); if (h && /Mon compte|Affichage/.test(h.textContent)) c.remove(); });
  const r = document.getElementById("reset"); if (r) r.remove();
};

/* ---------- L’écran Réglages ---------- */
function reglages(){
  stopTimer(); onLB = null; CUR = null;
  const seg = (name, opts, cur) => `<span class="seg" role="group">${opts.map(([v, l]) => `<button data-${name}="${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join("")}</span>`;
  const install = isStandalone() ? `<small>L’app est déjà installée sur cet appareil.</small>`
    : installEvt ? `<button class="btn btn-jaune" id="setInstall" style="width:auto;min-height:40px;padding:6px 14px;font-size:14px">Installer</button>`
    : isIOS() ? `<small>Dans Safari : Partager, puis « Sur l’écran d’accueil ».</small>`
    : `<small>Ouvre l’académie sur ton téléphone pour l’installer.</small>`;
  $app.innerHTML = `
  <div class="topbar"><button class="icon-btn" id="back" aria-label="Retour">←</button><h2>Réglages</h2></div>
  <div id="setBody">
    <section class="set-sec"><h3>👤 Mon profil</h3>
      <div class="field"><label for="sPrenom">Prénom</label><input id="sPrenom" maxlength="24" value="${esc(S.name || "")}" autocomplete="given-name"></div>
      <div class="field"><label for="sNom">Nom</label><input id="sNom" maxlength="40" value="${esc(S.nom || "")}" autocomplete="family-name"></div>
      <div class="field"><label>Agence</label><div class="chips">${AGENCES.map(a => `<button class="chip" data-ag="${a}" aria-pressed="${S.agence === a}">${a}</button>`).join("")}</div></div>
      <button class="btn btn-main" id="sSave">Enregistrer</button>
      <div class="set-msg" id="sMsg" role="status"></div>
    </section>

    <section class="set-sec"><h3>🔐 Mon compte</h3>
      ${ME ? `<div class="set-row"><span>Connecté avec<small>${esc(ME.email)}</small></span></div>
        <div class="set-row"><span>Se déconnecter de cet appareil</span><button class="linkbtn" id="sOut">Se déconnecter</button></div>
        <div class="set-row"><span>Supprimer mon compte<small>Efface ton compte et tes résultats en ligne, définitivement.</small></span><button class="linkbtn danger" id="sDel" style="color:var(--rouge)">Supprimer</button></div>`
      : `<div class="set-row"><span>Pas connecté<small>Ta progression reste seulement sur cet appareil.</small></span><button class="linkbtn" id="sLogin">Me connecter</button></div>`}
    </section>

    ${ME ? `<section class="set-sec"><h3>🔔 Notifications</h3>
      <label class="set-row"><span>Récap du lundi par e-mail<small>Ta série, tes questions à revoir et le classement de ton agence.</small></span><input type="checkbox" id="sMail" checked></label>
    </section>` : ""}

    <section class="set-sec"><h3>🎮 Jeu</h3>
      <div class="set-row"><span>Animation de bonne réponse<small>« B comme Bien joué »</small></span>${seg("anim", [["full", "Complète"], ["discret", "Discrète"], ["off", "Aucune"]], S.reg.anim)}</div>
      <label class="set-row"><span>Vibrations</span><input type="checkbox" id="sVib" ${S.reg.vib !== false ? "checked" : ""}></label>
      <label class="set-row"><span>Mode zen<small>Niveaux sans chrono, pour s’entraîner. Ne compte ni pour les étoiles ni pour le classement.</small></span><input type="checkbox" id="sZen" ${S.reg.zen ? "checked" : ""}></label>
    </section>

    <section class="set-sec"><h3>🔥 Révisions</h3>
      <div class="set-row"><span>Questions du jour</span>${seg("nb", [[5, "5 par jour"], [10, "10 par jour"]], S.reg.nbJour)}</div>
    </section>

    <section class="set-sec"><h3>🎨 Affichage</h3>
      <div class="set-row"><span>Thème</span>${seg("th", [["", "Auto"], ["light", "Clair"], ["dark", "Sombre"]], S.theme || "")}</div>
      <div class="set-row"><span>Taille du texte</span>${seg("tx", [["n", "Normale"], ["g", "Grande"]], S.reg.grand ? "g" : "n")}</div>
    </section>

    <section class="set-sec"><h3>📱 Application</h3>
      <div class="set-row"><span>Installer l’app sur l’écran d’accueil</span>${install}</div>
    </section>

    ${ME && (ME.admin || ME.anim) ? `<section class="set-sec"><h3>🛠️ Administration</h3>
      ${ME.admin ? `<div class="set-row"><span>Joueurs, statistiques, signalements</span><button class="btn btn-main" id="sAdm" style="width:auto;min-height:40px;padding:6px 14px;font-size:14px">Ouvrir l’Admin</button></div>` : ""}
      ${ME.anim ? `<div class="set-row"><span>Animer un quiz en salle</span><button class="linkbtn" id="sAnim">Créer une salle</button></div>` : ""}
    </section>` : ""}

    <section class="set-sec"><h3>ℹ️ Aide</h3>
      <div class="set-row"><span>Confidentialité</span><button class="linkbtn" id="sPriv">Lire</button></div>
      <div class="set-row"><span>Une question, un souci ?</span><a class="linkbtn" href="mailto:robin@bouney.fr?subject=Acad%C3%A9mie%20B%20comme%20bois">robin@bouney.fr</a></div>
      <div class="set-row"><span>Version</span><small>Académie B comme bois · novembre 2026</small></div>
    </section>

    <section class="set-sec"><h3>⚠️ Données</h3>
      <div class="set-row"><span>Effacer ma progression sur cet appareil<small>Scores, étoiles, badges et révisions enregistrés ici.</small></span><button class="linkbtn danger" id="sReset" style="color:var(--rouge)">Effacer</button></div>
    </section>
  </div>`;
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
  on("back", () => academie());
  let ag = S.agence;
  $app.querySelectorAll("[data-ag]").forEach(b => b.onclick = () => { ag = b.dataset.ag; $app.querySelectorAll("[data-ag]").forEach(x => x.setAttribute("aria-pressed", x.dataset.ag === ag)); });
  on("sSave", () => {
    const p = document.getElementById("sPrenom").value.trim(), n = document.getElementById("sNom").value.trim(), msg = document.getElementById("sMsg");
    if (!p || !n || !AGENCES.includes(ag)) { msg.style.color = "var(--rouge)"; msg.textContent = "Prénom, nom et agence sont obligatoires."; return; }
    S.name = p; S.nom = n; S.agence = ag; save(); pushScore();
    msg.style.color = "var(--sauge)"; msg.textContent = "C’est enregistré ✓";
  });
  on("sOut", async () => { await sb.auth.signOut(); ME = null; accueil(); });
  on("sDel", async () => {
    if (!confirm("Supprimer définitivement ton compte et tes résultats en ligne ? Cette action est irréversible.")) return;
    const {error} = await sb.rpc("supprimer_mon_compte");
    if (error) { alert("La suppression n’a pas marché. Réessaie dans un instant."); return; }
    await sb.auth.signOut(); ME = null; accueil();
  });
  on("sLogin", () => { LB.mode = "login"; window.home(); });
  const cb = document.getElementById("sMail");
  if (cb) {
    sb.from("joueurs").select("emails").eq("id", ME.id).maybeSingle().then(({data}) => { if (data) cb.checked = data.emails !== false; });
    cb.onchange = () => sb.from("joueurs").update({emails: cb.checked}).eq("id", ME.id);
  }
  const segClick = (name, fn) => $app.querySelectorAll(`[data-${name}]`).forEach(b => b.onclick = () => {
    $app.querySelectorAll(`[data-${name}]`).forEach(x => x.setAttribute("aria-pressed", x === b));
    fn(b.dataset[name]); save();
  });
  segClick("anim", v => { S.reg.anim = v; if (v !== "off") bienJoue(0, "Bien joué", "Aperçu"); });
  segClick("nb", v => { S.reg.nbJour = +v; });
  segClick("th", v => { S.theme = v; S.themeAuto = !v; applyTheme(); });
  segClick("tx", v => { S.reg.grand = v === "g"; appliquerReglages(); });
  document.getElementById("sVib").onchange = e => { S.reg.vib = e.target.checked; save(); if (S.reg.vib) navigator.vibrate(40); };
  document.getElementById("sZen").onchange = e => { S.reg.zen = e.target.checked; save(); };
  on("setInstall", async () => { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch(e) {} installEvt = null; reglages(); });
  on("sAdm", () => admin());
  on("sAnim", () => salleConfig());
  on("sPriv", () => privacy());
  on("sReset", () => {
    if (!confirm("Effacer tous tes scores, étoiles, badges et révisions sur cet appareil ?")) return;
    const keep = {name: S.name, nom: S.nom, agence: S.agence, theme: S.theme, themeAuto: S.themeAuto, reg: S.reg};
    S = Object.assign(fresh(), keep, {rev: {}, serie: {last: "", n: 0, best: 0}}); save(); reglages();
  });
  window.scrollTo(0,0);
}

/* L’Admin revient aux Réglages */
const _adminR = admin;
admin = function(){ _adminR(); const b = document.getElementById("back"); if (b) b.onclick = reglages; };

if (document.querySelector(".fams")) academie();
