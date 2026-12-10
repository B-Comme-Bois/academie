/* ---------- « Mes formations » : carte Reprendre, tuiles avec photo, page dédiée (maquette retenue du 8 décembre 2026) ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .fams.mf{display:flex !important;flex-direction:column;gap:18px;margin-bottom:20px;container-type:inline-size}
  .mf-page{container-type:inline-size}
  html body .bureau-centre .fams.mf{display:flex !important;gap:22px;margin-bottom:24px}
  html body .bureau-centre .fams.mf > *{height:auto}
  html body .bureau-centre .fams.mf > .mf-rep{height:auto;min-height:220px}
  .mf-rep{position:relative;display:block;width:100%;min-height:232px;border:0;border-radius:24px;overflow:hidden;padding:0;text-align:left;color:#fff;background:#3A2A20 center/cover no-repeat;cursor:pointer;font:inherit}
  .mf-rep::before{content:"";position:absolute;inset:0;background:linear-gradient(100deg,rgba(29,20,14,.92) 0%,rgba(29,20,14,.72) 55%,rgba(29,20,14,.15) 100%)}
  .mf-rep .tx{position:relative;padding:18px 128px 18px 18px;display:flex;flex-direction:column;align-items:flex-start}
  .mf-rep .lab{background:var(--fc);color:#fff;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.02em}
  .mf-rep .lab .rp{display:none}
  .mf-rep .ti{font-size:21px;font-weight:800;line-height:1.1;margin:10px 0 4px}
  .mf-rep .me{font-size:13px;opacity:.85}
  .mf-rep .mf-bar{display:block;width:100%;max-width:220px;height:6px;border-radius:9px;background:rgba(255,255,255,.25);margin:10px 0 12px}
  .mf-rep .mf-bar i{display:block;height:100%;border-radius:9px;background:var(--jaune,#FED429)}
  .mf-rep .jouer{background:var(--jaune,#FED429);color:#1D1D1B;border-radius:999px;padding:9px 20px;font-weight:800;font-size:15px;box-shadow:0 3px 0 #C9A400}
  .mf-rep .bosco{position:absolute;right:6px;bottom:-22px;height:140px;pointer-events:none}
  .mf-rep .bulle{position:absolute;right:8px;top:10px;max-width:104px;background:#fff;color:#1D1D1B;border-radius:14px 14px 4px 14px;padding:7px 9px;font-size:10.5px;font-weight:700;line-height:1.25;box-shadow:0 4px 12px rgba(0,0,0,.2)}
  .mf-grille{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
  .mf-t{position:relative;display:block;width:100%;border:0;padding:0;text-align:left;background:var(--surface,#fff);color:var(--text);border-radius:18px;overflow:hidden;box-shadow:0 3px 0 var(--surface2,#E6DDD5);cursor:pointer;font:inherit}
  .mf-t .ph{position:relative;display:block;height:92px;background:#D9CFC6 center/cover no-repeat}
  .mf-t .ph::after{content:"";position:absolute;left:0;right:0;bottom:0;height:5px;background:var(--fc)}
  .mf-t .pas{position:absolute;top:8px;left:8px;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:800;z-index:1;text-transform:uppercase;letter-spacing:.02em}
  .mf-t .pas.nv{background:var(--jaune,#FED429);color:#1D1D1B}
  .mf-t .pas.bt{background:rgba(29,29,27,.75);color:#fff}
  .mf-t .sceau{position:absolute;top:8px;right:8px;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#F3D98B,#C9A24B 55%,#8E6B22);box-shadow:0 2px 6px rgba(0,0,0,.35),inset 0 0 0 3px rgba(255,255,255,.35);display:grid;place-items:center;color:#4A3510;font-size:15px;font-weight:800;z-index:1}
  .mf-t .cp{display:block;padding:9px 11px 11px}
  .mf-t .cp b{display:block;font-size:15px}
  .mf-t .cp small{display:block;font-size:12px;color:var(--muted);margin-top:2px}
  .mf-t .pr{display:block;height:5px;border-radius:9px;background:var(--surface2,#EFE6DE);margin-top:7px}
  .mf-t .pr i{display:block;height:100%;border-radius:9px;background:var(--fc)}
  .mf-t .et{display:block;font-size:11.5px;font-weight:800;margin-top:6px}
  .mf-t .et.or{color:#8E6B22}
  .mf-t.bientot{cursor:default;opacity:.85}
  .mf-t.bientot .ph{filter:grayscale(.85)}
  .mf-t.bientot .et{color:var(--muted)}
  .mf-tout{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;border:0;background:#1D1D1B;color:#fff;border-radius:18px;padding:12px 16px;box-shadow:0 3px 0 #000;text-align:left;cursor:pointer;font:inherit}
  .mf-tout .mf-av{display:flex;flex:none}
  .mf-tout .mf-av span{width:30px;height:30px;border-radius:50%;border:2px solid #1D1D1B;background:center/cover no-repeat}
  .mf-tout .mf-av span + span{margin-left:-10px}
  .mf-tout .tx{flex:1;min-width:0}
  .mf-tout .tx b{display:block;font-size:15px}
  .mf-tout .tx small{font-size:12.5px;opacity:.75}
  .mf-tout .go{background:var(--jaune,#FED429);color:#1D1D1B;border-radius:999px;padding:7px 12px;font-weight:800;font-size:13px;flex:none}
  .mf-page .mf-filtres{display:flex;gap:10px;margin:4px 0 6px;overflow-x:auto;padding-bottom:4px}
  .mf-page .mf-filtres button{flex:none;border:0;border-radius:999px;padding:7px 14px;font:700 14px Jost,system-ui,sans-serif;background:var(--surface,#fff);color:var(--text);cursor:pointer}
  .mf-page .mf-filtres button[aria-pressed="true"]{background:var(--text,#1D1D1B);color:var(--bg,#fff)}
  .mf-page .mf-g{font-size:13px;font-weight:800;letter-spacing:.06em;color:var(--muted);margin:24px 0 12px;text-transform:uppercase}
  .mf-page .mf-vide{color:var(--muted);margin:24px 0}
  .bureau-gauche .nav-form{display:flex;align-items:center;gap:10px;border:0;border-radius:14px;padding:12px 14px;width:100%;background:var(--surface,#fff);color:var(--text);font:700 15px Jost,system-ui,sans-serif;text-align:left;cursor:pointer;box-shadow:0 3px 0 var(--surface2,#E6DDD5)}
  .bureau-gauche .nav-form[aria-current="page"]{background:var(--poussin,#FED99B);color:#1D1D1B}
  .bureau-gauche .nav-accueil.mf-off{background:var(--surface,#fff);color:var(--text);box-shadow:0 3px 0 var(--surface2,#E6DDD5)}
  :root[data-theme="dark"] .mf-tout{box-shadow:inset 0 0 0 1.5px #4D443A,0 3px 0 #000}
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .mf-tout{box-shadow:inset 0 0 0 1.5px #4D443A,0 3px 0 #000}}
  /* Version large selon la place réellement disponible (la colonne du milieu est étroite entre 1100 et 1300 px) */
  @container (min-width:540px){
    .mf-rep{min-height:220px}
    .mf-rep .lab .rp{display:inline}
    .mf-rep .tx{padding:22px 230px 22px 26px}
    .mf-rep .ti{font-size:26px}
    .mf-rep .bosco{right:30px;height:200px}
    .mf-rep .bulle{right:170px;top:20px;max-width:170px;font-size:13px;padding:8px 10px}
    .mf-grille{grid-template-columns:repeat(3,1fr);gap:18px}
    .mf-t .ph{height:110px}
  }`;
  document.head.appendChild(st);
})();

/* Photos d’ambiance choisies par Robin (une par formation) */
/* chemins écrits en entier : le mode hors ligne (sw.js) les repère et les garde en mémoire */
const MF_PHOTOS = {"agencement": "quiz-site/img/form-agencement.webp", "bconfig": "quiz-site/img/form-bconfig.webp", "services": "quiz-site/img/form-services.webp", "libre-service": "quiz-site/img/form-libre-service.webp", "sols-murs": "quiz-site/img/form-sols-murs.webp", "bardage": "quiz-site/img/form-bardage.webp", "terrasse": "quiz-site/img/form-terrasse.webp", "charpente": "quiz-site/img/form-structure.webp", "menuiserie": "quiz-site/img/form-menuiserie.webp", "bois-massif": "quiz-site/img/form-bois-massif.webp", "structure": "quiz-site/img/form-structure.webp", "isolation": "quiz-site/img/form-isolation.webp"};
const MF_PHOTO = id => MF_PHOTOS[id] || "";
const MF_DISPO = ["agencement", "bconfig", "services", "libre-service", "terrasse", "bardage", "charpente"];
const MF_AJOUT = {"libre-service": "2026-12-08", "terrasse": "2026-12-08", "bardage": "2026-12-08", "charpente": "2026-12-10"};          // pastille « Nouveau » pendant 30 jours
const MF_THEMES = [["Le certificat", ["agencement"]], ["Nos outils et services", ["bconfig", "services"]], ["Nos produits", ["libre-service", "terrasse", "bardage", "charpente"]]];

const mfNom = id => id === "agencement" ? "Agencement" : MODULES[id].nom;
const mfCoul = id => id === "agencement" ? FAMILLES.find(f => f.id === "agencement").c : MODULES[id].c;
const mfReussi = n => !!(S.prog[n] && S.prog[n].stars > 0);
function mfEtat(id){
  const L = niveauxDe(id), fait = L.filter(l => mfReussi(l.n)).length;
  const etoiles = L.reduce((s, l) => s + ((S.prog[l.n] || {}).stars || 0), 0);
  const suiv = L.find(l => !mfReussi(l.n) && unlocked(l.n)) || null;
  return {L, fait, total: L.length, etoiles, suiv, fini: L.length > 0 && fait === L.length, commence: fait > 0};
}
const mfNiv = l => l.gamme ? `Gamme ${l.lab}` : l.mod ? `niveau ${l.lab}` : l.n === NIV_BONUS ? "niveau bonus" : l.n === NIV_EXPERT ? "Pour les experts" : `niveau ${l.n}`;
const mfDuree = e => `${e.total} niveau${e.total > 1 ? "x" : ""} · ${Math.round(e.total * 3.75)} min`;
function mfNouveau(id, e){
  const d = MF_AJOUT[id]; if (!d || e.commence) return false;
  return (Date.now() - new Date(d + "T00:00:00").getTime()) < 30 * 864e5;
}

/* La formation à reprendre : le certificat d’abord tant qu’il n’est pas obtenu, puis la dernière jouée */
function mfReprendre(){
  if (!certified()) return "agencement";
  const d = S.derForm;
  if (d && MF_DISPO.includes(d) && mfEtat(d).suiv) return d;
  return MF_DISPO.find(id => { const e = mfEtat(id); return e.commence && e.suiv; })
      || MF_DISPO.find(id => mfEtat(id).suiv)
      || null;
}
function mfPhrase(id, e){
  if (id === "agencement" && !certified()) {
    const r = NIV_CERT.length - niveauxReussis();
    return r === NIV_CERT.length ? "Allez, on commence ! Ton certificat t’attend." : `Encore ${r} niveau${r > 1 ? "x" : ""} pour décrocher ton certificat !`;
  }
  const reste = e.total - e.fait;
  if (!e.commence) return "C’est parti ! Le premier niveau ne prend que 3 minutes.";
  if (reste === 1) return "Plus qu’un niveau, tu y es presque !";
  if (e.suiv && e.suiv.gamme) return `Plus que ${reste} niveaux et la gamme n’aura plus de secret pour toi !`;
  const sujet = {terrasse: "la terrasse", bardage: "le bardage", "libre-service": "le libre-service", charpente: "la charpente et l’isolation"}[id] || mfNom(id);
  return id === "services" ? `Plus que ${reste} niveaux et nos services n’auront plus de secret pour toi !` : `Plus que ${reste} niveaux et ${sujet} n’aura plus de secret pour toi !`;
}

function mfOuvrir(id){ ACAD.inMod = true; ACAD.mod = id; window.map("jeu"); }
function mfJouer(id){ const e = mfEtat(id); if (!e.suiv) return mfOuvrir(id); ACAD.inMod = true; ACAD.mod = id; start(e.suiv.n, "jeu"); }

function mfCarteReprendre(id){
  const e = mfEtat(id), s = e.suiv, pct = e.total ? Math.round(e.fait / e.total * 100) : 0;
  const titre = s ? `${s.gamme ? "Gamme " + esc(s.lab) : s.mod ? "Niveau " + esc(s.lab) : s.n === NIV_BONUS ? "Niveau bonus" : s.n === NIV_EXPERT ? "Pour les experts" : "Niveau " + s.n}<br>${esc(s.t)}` : esc(mfNom(id));
  return `<button class="mf-rep" id="mfRep" data-f="${id}" style="--fc:${mfCoul(id)};background-image:url(${MF_PHOTO(id)})" aria-label="Reprendre ${esc(mfNom(id))}">
    <span class="tx"><span class="lab"><span class="rp">Reprendre · </span>${esc(mfNom(id))}</span>
      <span class="ti">${titre}</span><span class="me">10 questions · 3 min</span>
      <span class="mf-bar" role="img" aria-label="${e.fait} niveaux réussis sur ${e.total}"><i style="width:${pct}%"></i></span>
      <span class="jouer" id="mfJouer">Jouer →</span></span>
    ${imgSure(IMG.boscoSourire, "", "bosco")}
    <span class="bulle">${esc(mfPhrase(id, e))}</span></button>`;
}
function mfTuile(id){
  const e = mfEtat(id), nv = mfNouveau(id, e);
  const etat = e.fini ? `<span class="et or">Terminée · ${e.etoiles} ★</span>`
    : e.commence ? `<span class="pr"><i style="width:${Math.round(e.fait / e.total * 100)}%"></i></span><span class="et">En cours · ${esc(mfNiv(e.suiv || e.L[e.L.length - 1]))}</span>`
    : `<span class="et">Découvrir →</span>`;
  return `<button class="mf-t" data-f="${id}" style="--fc:${mfCoul(id)}">
    <span class="ph" style="background-image:url(${MF_PHOTO(id)})">${nv ? `<span class="pas nv">Nouveau</span>` : ""}${e.fini ? `<span class="sceau" aria-label="Formation terminée">✓</span>` : ""}</span>
    <span class="cp"><b>${esc(mfNom(id))}</b><small>${mfDuree(e)}</small>${etat}</span></button>`;
}
function mfTuileBientot(f){
  return `<div class="mf-t bientot" style="--fc:${f.c}"><span class="ph" style="background-image:url(${MF_PHOTO(f.id)})"><span class="pas bt">Bientôt</span></span>
    <span class="cp"><b>${esc(f.nom)}</b><span class="et">À venir</span></span></div>`;
}
/* Ordre : en cours, nouveautés, à découvrir, terminées */
function mfOrdre(ids){
  const rang = id => { const e = mfEtat(id); return e.fini ? 3 : e.commence ? 0 : mfNouveau(id, e) ? 1 : 2; };
  return ids.slice().sort((a, b) => rang(a) - rang(b));
}
const mfBientot = () => FAMILLES.filter(f => !f.dispo && !MODULES[f.id] && !f.module);

/* L’accueil : la carte Reprendre, trois tuiles, le bouton « Toutes mes formations » */
function mesFormationsAccueil(){
  const fams = $app.querySelector(".fams"); if (!fams || fams.classList.contains("mf")) return;
  const defi = document.getElementById("defiGo");
  const rep = mfReprendre(), autres = mfOrdre(MF_DISPO.filter(id => id !== rep)).slice(0, 3);
  const nb = MF_DISPO.length + mfBientot().length, large = ECRAN_LARGE.matches;
  const pastilles = (large ? ["agencement", "terrasse", "bardage", "libre-service", "bconfig"] : ["agencement", "terrasse", "bardage"]);
  fams.classList.add("mf");
  fams.innerHTML = (rep ? mfCarteReprendre(rep) : "")
    + `<div class="mf-grille">${autres.map(mfTuile).join("")}</div>`
    + `<button class="mf-tout" id="mfTout"><span class="mf-av" aria-hidden="true">${pastilles.map(p => `<span style="background-image:url(${MF_PHOTO(p)})"></span>`).join("")}</span>
       <span class="tx"><b>Toutes mes formations</b><small>${nb} formations${large ? ` · ${MF_DISPO.length} disponibles` : ""}</small></span><span class="go">Voir →</span></button>`;
  if (defi) { fams.after(defi); defi.style.width = "100%"; }
  const r = document.getElementById("mfRep");
  if (r) r.onclick = ev => { if (ev.target.closest("#mfJouer")) mfJouer(r.dataset.f); else mfOuvrir(r.dataset.f); };
  fams.querySelectorAll(".mf-t[data-f]").forEach(b => b.onclick = () => mfOuvrir(b.dataset.f));
  document.getElementById("mfTout").onclick = mesFormations;
  mfMenu(false);
}

/* Sur ordinateur : l’onglet « Mes formations » sous Accueil */
function mfMenu(actif){
  const acc = $app.querySelector(".bureau-gauche .nav-accueil"); if (!acc) return;
  let b = $app.querySelector(".bureau-gauche .nav-form");
  if (!b) {
    acc.insertAdjacentHTML("afterend", `<button class="nav-form" type="button"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 6.5 L12 3.5 L20 6.5 L12 9.5 Z" fill="#FDD400"/><g stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5 L12 3.5 L20 6.5 L12 9.5 Z"/><path d="M4 11 L12 14 L20 11"/><path d="M4 15.5 L12 18.5 L20 15.5"/></g></svg> Mes formations</button>`);
    b = acc.nextElementSibling; b.onclick = mesFormations;
  }
  if (actif) { b.setAttribute("aria-current", "page"); acc.removeAttribute("aria-current"); acc.classList.add("mf-off"); acc.onclick = () => academie(); }
  else { b.removeAttribute("aria-current"); }
}

/* La page « Mes formations » : toutes les formations par thème, avec des filtres */
let MF_FILTRE = "toutes";
function mesFormations(){
  academie();
  const large = !!$app.querySelector(".bureau-centre");
  const zone = large ? $app.querySelector(".bureau-centre") : $app;
  const filtres = [["toutes", "Toutes"], ["cours", "En cours"], ["decouvrir", "À découvrir"], ["finies", "Terminées"]];
  const garde = id => { const e = mfEtat(id); return MF_FILTRE === "toutes" || (MF_FILTRE === "cours" && e.commence && !e.fini) || (MF_FILTRE === "decouvrir" && !e.commence) || (MF_FILTRE === "finies" && e.fini); };
  let corps = "";
  MF_THEMES.forEach(([t, ids]) => {
    const l = ids.filter(garde);
    const b = t === "Nos produits" && (MF_FILTRE === "toutes" || MF_FILTRE === "decouvrir") ? mfBientot() : [];
    if (l.length || b.length) corps += `<h3 class="mf-g">${t}</h3><div class="mf-grille">${l.map(mfTuile).join("")}${b.map(mfTuileBientot).join("")}</div>`;
  });
  const html = `<div class="mf-page">
    <div class="topbar"><button class="icon-btn" id="back" aria-label="Retour à l’accueil">←</button><h2>Mes formations</h2></div>
    <div class="mf-filtres" role="group" aria-label="Filtrer les formations">${filtres.map(([k, t]) => `<button data-k="${k}" aria-pressed="${MF_FILTRE === k}">${t}</button>`).join("")}</div>
    ${corps || `<p class="mf-vide">Aucune formation dans cette catégorie pour l’instant.</p>`}</div>`;
  zone.innerHTML = html;
  if (!large) window.scrollTo(0, 0);
  zone.querySelector("#back").onclick = () => academie();
  zone.querySelectorAll(".mf-filtres button").forEach(b => b.onclick = () => { MF_FILTRE = b.dataset.k; mesFormations(); });
  zone.querySelectorAll(".mf-t[data-f]").forEach(b => b.onclick = () => mfOuvrir(b.dataset.f));
  mfMenu(true);
}

/* On retient la dernière formation jouée, pour la carte Reprendre */
const _startMF = window.start;
window.start = function(n, mode, custom){
  const l = LEVELS[n - 1];
  if (l && mode === "jeu" && !custom) { S.derForm = l.mod || "agencement"; save(); }
  return _startMF.apply(this, arguments);
};

const _acadMF = academie;
academie = function(){ _acadMF(); mesFormationsAccueil(); };
if (document.querySelector(".fams")) mesFormationsAccueil();
