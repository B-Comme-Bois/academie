/* ---------- Redesign : ouverture et création de compte (maquette validée) ---------- */
Object.assign(IMG, {
  boscoMega: "quiz-site/img/bosco-megaphone.webp", boscoAssis: "quiz-site/img/bosco-assis.webp",
  boscoSourire: "quiz-site/img/bosco-sourire.webp", boscoChampagne: "quiz-site/img/bosco-champagne.webp",
  logoBouney: "quiz-site/img/logo-bouney.webp", logoBeaumartin: "quiz-site/img/logo-beaumartin.webp",
  logoBatibois: "quiz-site/img/logo-batibois.webp", logoDockbois: "quiz-site/img/logo-dockbois.webp"
});
const imgSure = (src, alt, cls) => `<img class="${cls}" src="${src}" alt="${alt}" onerror="this.style.display='none'">`;

(function(){
  const st = document.createElement("style");
  st.textContent = `
  .ouv{margin:-16px -18px -40px;min-height:100vh;display:flex;flex-direction:column}
  .ouv-hero{position:relative;flex:none;min-height:370px;background:var(--poussin);border-radius:0 0 36px 36px;padding:24px 20px 0;overflow:hidden}
  .ouv-hero .lg{width:64px;height:64px;object-fit:contain;background:#fff;border-radius:50%;padding:4px;box-sizing:border-box}
  .ouv-hero h1{margin:22px 0 0;font-size:36px;line-height:1.04;font-weight:800;max-width:200px;color:#1D1D1B;position:relative;z-index:1}
  .ouv-hero p{margin:12px 0 0;font-family:var(--manuscrite);font-size:27px;line-height:1.05;max-width:165px;color:#1D1D1B;position:relative;z-index:1}
  .ouv-hero .bosco{position:absolute;right:-22px;bottom:-8px;width:190px;height:auto;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,0 56%,7.5% 56%,7.5% 39.5%,0 39.5%)}
  .ouv-atouts{flex:1;display:flex;flex-direction:column;gap:8px;padding:16px 18px 8px}
  .ouv-atout{display:flex;align-items:center;gap:14px;background:var(--surface);border-radius:18px;padding:12px 14px}
  .ouv-atout .ic{width:42px;height:42px;border-radius:13px;background:var(--jaune);display:grid;place-items:center;flex:none}
  .ouv-atout b{display:block;font-size:16px}
  .ouv-atout span span{font-size:14px;color:var(--muted)}
  .ouv-bas{position:sticky;bottom:0;flex:none;display:flex;flex-direction:column;gap:10px;padding:12px 18px calc(16px + env(safe-area-inset-bottom,0px));background:var(--bg);box-shadow:0 -10px 18px -12px rgba(29,29,27,.18);z-index:4}
  .ouv-logos{display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:4px}
  .ouv-logos div{display:flex;align-items:flex-start;justify-content:center;gap:14px}
  .ouv-logos img{width:auto;max-width:none;display:block}
  .ouv-logos .bouney{height:21px}.ouv-logos .beaumartin,.ouv-logos .batibois{height:17px}.ouv-logos .dockbois{height:28px}
  @media (min-width:900px){
    .ouv{display:grid;grid-template-columns:1.05fr 1fr;grid-template-rows:auto 1fr auto;column-gap:40px;margin:0;min-height:0;padding-top:8px}
    .ouv-hero{grid-row:1 / span 3;border-radius:28px;min-height:600px}
    .ouv-hero h1{font-size:50px;max-width:300px}.ouv-hero p{max-width:230px;font-size:34px}
    .ouv-hero .bosco{width:290px;height:auto}
    .ouv-atouts{align-self:end}.ouv-bas{align-self:start}
    .ouv-atouts,.ouv-bas{grid-column:2;padding-left:0;padding-right:0}
    .ouv-bas{position:static;box-shadow:none;background:none}
  }
  /* Création de compte */
  .home.simple .home-top .hh{display:none}
  .cx-titre{display:flex;align-items:flex-end;gap:6px;min-height:130px}
  .cx-titre h1{margin:0;font-family:var(--manuscrite);font-weight:400;font-size:44px;line-height:1}
  .cx-titre p{margin:8px 0 0;font-size:16px;color:var(--muted)}
  .cx-titre img{width:118px;height:130px;object-fit:contain;flex:none}
  .cx-etapes{list-style:none;margin:0;padding:0;display:flex;align-items:center;gap:8px}
  .cx-etapes li{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:600;color:var(--muted)}
  .cx-etapes li span{width:28px;height:28px;border-radius:50%;background:var(--surface);border:2px solid var(--line);display:grid;place-items:center;font-weight:800}
  .cx-etapes li.on{color:var(--text);font-weight:800}.cx-etapes li.on span{background:var(--jaune);border-color:var(--jaune);color:#1D1D1B}
  .cx-etapes li.fait span{background:var(--sauge);border-color:var(--sauge);color:#fff}
  .cx-etapes .trait{flex:1;height:3px;border-radius:2px;background:var(--line)}
  .cx-carte{background:var(--surface);border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:12px}
  .cx-duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .cx-carte .field input{background:var(--bg)}
  .cx-carte .chip{background:var(--bg)}
  .home.simple .chip[aria-pressed="true"]{background:var(--jaune);color:#1D1D1B;box-shadow:inset 0 0 0 2px #1D1D1B}
  .home.simple .acct{background:var(--surface)}`;
  document.head.appendChild(st);
})();

/* ---------- La page d’ouverture ---------- */
const IC = {
  familles: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1D1D1B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/></svg>`,
  chrono: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1D1D1B" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/></svg>`,
  certif: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1D1D1B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></svg>`
};
accueil = function(){
  stopTimer(); onLB = null; CUR = null; ACAD.inMod = false;
  const connu = !!ME;
  $app.innerHTML = `
  <section class="ouv">
    <div class="ouv-hero">
      <img class="lg" src="${IMG.logo}" alt="B comme bois">
      <h1>L’académie B comme bois</h1>
      <p>Apprends nos produits en jouant !</p>
      ${imgSure(IMG.boscoMega, "Bosco, la mascotte B comme bois, au mégaphone", "bosco")}
    </div>
    <div class="ouv-atouts">
      <div class="ouv-atout"><span class="ic">${IC.familles}</span><span><b>9 familles de produits</b><span>Rangées comme sur bcommebois.fr, avec leurs fiches</span></span></div>
      <div class="ouv-atout"><span class="ic">${IC.chrono}</span><span><b>Des quiz de 3 minutes</b><span>Questions du jour, défi de la semaine, duels</span></span></div>
      <div class="ouv-atout"><span class="ic">${IC.certif}</span><span><b>Ton certificat d’expert</b><span>Et fais gagner ton agence au classement</span></span></div>
    </div>
    <div class="ouv-bas">
      <button class="btn btn-main" id="landGo">${connu ? "Continuer" + (S.name ? ", " + esc(S.name) : "") : "Créer mon compte"}</button>
      ${connu ? "" : `<button class="btn btn-sec" id="landLogin">J’ai déjà un compte</button>`}
      <div class="ouv-logos" aria-label="Bouney, Beaumartin, Batibois, DockBois">
        <div>${imgSure(IMG.logoBouney, "Bouney", "bouney")}${imgSure(IMG.logoBeaumartin, "Beaumartin", "beaumartin")}${imgSure(IMG.logoBatibois, "Batibois", "batibois")}</div>
        ${imgSure(IMG.logoDockbois, "DockBois Gujan-Mestras", "dockbois")}
      </div>
    </div>
  </section>`;
  document.getElementById("landGo").onclick = () => { if (ME) academie(); else { LB.mode = "signup"; window.home(); } };
  const ll = document.getElementById("landLogin"); if (ll) ll.onclick = () => { LB.mode = "login"; window.home(); };
  window.scrollTo(0,0);
  if (!connu) setTimeout(() => { if (ME && document.getElementById("landLogin")) accueil(); }, 1500);
};

/* ---------- La création de compte et la connexion ---------- */
const _homeCh = window.home;
window.home = function(){
  _homeCh();
  const h = $app.querySelector(".home.simple"); if (!h) return;
  const login = !ME && LB.mode === "login";
  const titre = ME ? "Complète ton profil" : LB.sent ? "Vérifie tes e-mails" : login ? "Me connecter" : "Créer mon compte";
  const sous = ME ? "Plus que ton nom et ton agence." : LB.sent ? "Le code arrive en quelques secondes." : login ? "Pas de mot de passe : on t’envoie un code." : "30 secondes, sans mot de passe.";
  const top = h.querySelector(".home-top");
  const etape = LB.sent ? 2 : 1;
  const noms = login ? ["Ton e-mail", "Le code", "C’est parti"] : ["Ton profil", "Le code", "C’est parti"];
  const etapes = ME ? "" : `<ol class="cx-etapes" aria-label="Étapes">${noms.map((n, i) => `${i ? `<li class="trait" aria-hidden="true"></li>` : ""}<li class="${i + 1 === etape ? "on" : i + 1 < etape ? "fait" : ""}"><span>${i + 1 < etape ? "✓" : i + 1}</span>${n}</li>`).join("")}</ol>`;
  if (top) top.insertAdjacentHTML("afterend", `<div class="cx-titre"><div style="flex:1"><h1>${titre}</h1><p>${sous}</p></div>${imgSure(IMG.boscoAssis, "Bosco, la mascotte B comme bois", "")}</div>${etapes}`);
  const champs = [...h.querySelectorAll(".field")].filter(f => f.style.display !== "none");
  if (champs.length >= 3) {
    const carte = document.createElement("div"); carte.className = "cx-carte";
    champs[0].before(carte);
    const duo = document.createElement("div"); duo.className = "cx-duo";
    duo.append(champs[0], champs[1]); carte.append(duo, champs[2]);
    const l1 = champs[0].querySelector("label"), l2 = champs[1].querySelector("label"), l3 = champs[2].querySelector("label");
    if (l1) l1.textContent = "Prénom"; if (l2) l2.textContent = "Nom"; if (l3 && l3.firstChild) l3.firstChild.textContent = "Mon agence";
  }
  window.scrollTo(0,0);
};

if ($app.querySelector(".land")) accueil();
