/* ---------- Bonne humeur : Bosco qui réagit, easter egg, jeux de mots, blague du jour,
   titres et trophées loufoques, petit « toc » sur le bois (maquette « Bonne humeur ») ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .bulle-bosco{position:absolute;z-index:3;max-width:170px;background:#FFFFFF;color:#1D1D1B;border-radius:16px;padding:8px 12px;font:700 14px/1.25 Jost,system-ui,sans-serif;box-shadow:0 4px 14px rgba(29,29,27,.14);animation:bulleIn .35s cubic-bezier(.2,1.4,.4,1) both}
  .bulle-bosco::after{content:"";position:absolute;bottom:-7px;width:14px;height:14px;background:#FFFFFF;transform:rotate(45deg);border-radius:3px}
  .bulle-bosco.vers-droite::after{right:22px}.bulle-bosco.vers-gauche::after{left:22px}
  @keyframes bulleIn{from{opacity:0;transform:translateY(6px) scale(.85)}to{opacity:1;transform:none}}
  .bosco-dort{animation:boscoDort 3.2s ease-in-out infinite;transform-origin:50% 100%}
  @keyframes boscoDort{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg) translateY(2px)}}
  .zzz{position:absolute;z-index:3;font:800 18px Jost,system-ui,sans-serif;color:#5C534D;pointer-events:none}
  .zzz span{position:absolute;opacity:0;animation:zzz 3s ease-out infinite}
  .zzz span:nth-child(2){animation-delay:1s;font-size:22px}.zzz span:nth-child(3){animation-delay:2s;font-size:26px}
  @keyframes zzz{0%{opacity:0;transform:translate(0,0)}20%{opacity:1}100%{opacity:0;transform:translate(18px,-46px)}}
  .bosco-danse{animation:boscoDanse .9s ease-in-out 2;transform-origin:50% 100%}
  @keyframes boscoDanse{0%,100%{transform:none}20%{transform:rotate(-8deg) translateY(-6px)}40%{transform:rotate(7deg)}60%{transform:rotate(-6deg) translateY(-4px)}80%{transform:rotate(5deg)}}
  .titre-bois{display:inline-flex;align-items:center;gap:5px;margin-top:3px;background:var(--poussin,#FED99B);color:#1D1D1B;border-radius:999px;padding:2px 10px;font:700 12px Jost,system-ui,sans-serif;width:max-content}
  .blague{background:var(--surface);border-radius:20px;padding:14px 16px;margin:14px 0 0;display:flex;gap:12px;align-items:flex-start}
  .blague .ic{font-size:26px;line-height:1}
  .blague b{display:block;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:var(--muted);margin-bottom:4px}
  .blague p{margin:0;font-size:15px;line-height:1.35}
  .blague .chute{margin-top:6px;font-weight:800}
  .blague button{margin-top:8px}
  .toast-bois{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:60;background:#1D1D1B;color:#F7F0EA;border-radius:16px;padding:12px 16px;display:flex;align-items:center;gap:12px;font:600 15px Jost,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);animation:toastIn .35s cubic-bezier(.2,1.4,.4,1) both;max-width:calc(100vw - 32px)}
  @keyframes toastIn{from{opacity:0;transform:translate(-50%,10px) scale(.9)}to{opacity:1;transform:translate(-50%,0)}}
  .toast-bois .ico{font-size:26px}
  .toast-bois small{display:block;color:#C9BEB7;font-weight:500}
  @media (prefers-reduced-motion:reduce){.bosco-dort,.bosco-danse,.zzz span,.bulle-bosco,.toast-bois{animation:none!important}.zzz span{opacity:1}}`;
  document.head.appendChild(st);
})();

const auHasard = l => l[Math.floor(Math.random() * l.length)];

/* ---------- Le petit « toc » du bois (fabriqué par le navigateur, aucun fichier à charger) ---------- */
let AUDIO_BOIS = null;
function toc(){
  if (S.reg && S.reg.toc === false) return;
  try {
    AUDIO_BOIS = AUDIO_BOIS || new (window.AudioContext || window.webkitAudioContext)();
    const c = AUDIO_BOIS, t = c.currentTime;
    if (c.state === "suspended") c.resume();
    const o = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(820, t); o.frequency.exponentialRampToValueAtTime(380, t + 0.08);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.13);
    const n = c.createBufferSource(), b = c.createBuffer(1, Math.floor(c.sampleRate * 0.03), c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const f = c.createBiquadFilter(), g2 = c.createGain();
    f.type = "bandpass"; f.frequency.value = 2400; f.Q.value = 3; g2.gain.value = 0.18;
    n.buffer = b; n.connect(f).connect(g2).connect(c.destination); n.start(t);
  } catch(e) {}
}

/* ---------- Le son d’une bonne réponse : « le bonus ramassé » ----------
   Quatre notes très rapides en escalier, façon console rétro, fabriquées par le navigateur.
   Elles montent d’un demi-ton à chaque bonne réponse d’affilée (jusqu’à 6), pour qu’on entende la série grimper. */
let DERNIER_SON = null;
function sonBonus(serie){
  if (S.reg && S.reg.toc === false) return;
  const k = Math.pow(2, Math.min(Math.max(serie || 0, 0), 6) / 12);
  DERNIER_SON = {nom: "bonus", k};
  try {
    AUDIO_BOIS = AUDIO_BOIS || new (window.AudioContext || window.webkitAudioContext)();
    const c = AUDIO_BOIS, t = c.currentTime + 0.01;
    if (c.state === "suspended") c.resume();
    [523, 659, 784, 1047].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain(), d = t + i * 0.045, dur = i === 3 ? 0.18 : 0.05;
      o.type = "square"; o.frequency.setValueAtTime(f * k, d);
      g.gain.setValueAtTime(0.0001, d); g.gain.exponentialRampToValueAtTime(0.15, d + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, d + dur);
      o.connect(g).connect(c.destination); o.start(d); o.stop(d + dur + 0.02);
    });
  } catch(e) {}
}

/* ---------- Bosco a du caractère ---------- */
function bulleBosco(conteneur, texte, cote){
  if (!conteneur) return;
  conteneur.querySelectorAll(":scope > .bulle-bosco").forEach(b => b.remove());
  if (getComputedStyle(conteneur).position === "static") conteneur.style.position = "relative";
  const b = document.createElement("div");
  b.className = "bulle-bosco " + (cote === "gauche" ? "vers-gauche" : "vers-droite");
  b.setAttribute("role", "status"); b.textContent = texte;
  b.style.top = "10px"; b.style[cote === "gauche" ? "left" : "right"] = cote === "gauche" ? "12px" : "96px";
  conteneur.appendChild(b);
  return b;
}
const JOURS_SANS_JEU = () => S.dernierJeu ? Math.floor((Date.now() - S.dernierJeu) / 864e5) : 0;
const aJoue = () => { S.dernierJeu = Date.now(); save(); };

/* Easter egg : 5 petites tapes sur Bosco (hors boutons) */
const MOTS_BOSCO = ["Arrête, ça chatouille !", "Tu cherches les copeaux ?", "Je suis en bois massif, moi !", "Toc toc ! Qui est là ? Bosco !", "Encore une fois et je t’interroge sur le placage !", "Doucement, je ne suis pas en aggloméré !"];
let TAPES = {n: 0, t: 0};
document.addEventListener("click", e => {
  const img = e.target.closest && e.target.closest("img");
  if (!img || !/bosco-/.test(img.getAttribute("src") || "") || img.closest("button, a")) return;
  const now = Date.now();
  TAPES = now - TAPES.t < 1500 ? {n: TAPES.n + 1, t: now} : {n: 1, t: now};
  toc();
  if (TAPES.n < 5) return;
  TAPES = {n: 0, t: 0};
  img.classList.remove("bosco-danse"); void img.offsetWidth; img.classList.add("bosco-danse");
  const b = auHasard(BLAGUES);
  bulleBosco(img.parentElement, `${auHasard(MOTS_BOSCO)} ${b.q} … ${b.r}`, "gauche");
  gagnerTrophee("chatouilleur");
});

/* ---------- Jeux de mots quand on se trompe ---------- */
const MOTS_RATE = ["Aïe, tu t’es planté… comme un clou", "Ça me scie !", "Pas de chêne sans peine", "Tu m’as raboté le moral", "On ne va pas en faire une planche", "Petit nœud dans le bois", "Raté, mais ça reste du solide", "Une écharde, rien de grave"];
const MOTS_TEMPS = ["Le temps a filé comme de la sciure", "Trop tard, le bois a séché", "Le chrono t’a scié"];

/* ---------- La blague du jour ---------- */
const BLAGUES = [
  {q: "Comment appelle-t-on un panneau qui raconte des histoires ?", r: "Un conte-plaqué."},
  {q: "Quel est le comble pour un bûcheron ?", r: "Avoir la gueule de bois."},
  {q: "Quel est le comble pour un arbre ?", r: "Se faire planter par ses amis."},
  {q: "Que dit une vis à un clou ?", r: "Toi, tu ne tournes vraiment pas rond."},
  {q: "Pourquoi le parquet ne se fâche jamais ?", r: "Parce qu’il sait rester flottant."},
  {q: "Que dit le mélaminé quand on le complimente ?", r: "Merci, mais ce n’est qu’un décor !"},
  {q: "Pourquoi le lamellé-collé a toujours le moral ?", r: "Parce qu’il sait qu’on est plus forts ensemble."},
  {q: "Que veut dire OSB pour un musicien ?", r: "Orchestre Symphonique de Bois."},
  {q: "Quel est l’arbre préféré des gourmands ?", r: "Le pin au chocolat."},
  {q: "Que dit un chêne à la fin de sa journée ?", r: "Allez, je rentre à la souche !"},
  {q: "Quel arbre ne fait jamais la fête ?", r: "Le saule… pleureur."},
  {q: "Quel est l’arbre qui ne dit jamais la vérité ?", r: "Le faux-acacia."},
  {q: "Comment appelle-t-on un stratifié qui fait du sport ?", r: "Un compact."},
  {q: "Quel est le comble pour un menuisier ?", r: "Se faire raboter sa prime."},
  {q: "Quel est le comble pour un ébéniste ?", r: "Ne jamais trouver chaussure à son pied… de table."},
  {q: "Quel est le comble pour un négociant en bois ?", r: "Se faire mener en bateau… alors qu’il vend du contreplaqué marine."},
  {q: "Pourquoi les sapins sont-ils mauvais aux cartes ?", r: "Parce qu’ils perdent toujours leurs aiguilles."},
  {q: "Que fait un arbre quand il a peur ?", r: "Il tremble comme une feuille."},
  {q: "Que dit une planche à une autre planche ?", r: "On se retrouve au parquet !"},
  {q: "Pourquoi l’aggloméré n’est jamais seul ?", r: "C’est un panneau de particules… très sociable."},
  {q: "Pourquoi le bardage est-il toujours bien habillé ?", r: "Parce qu’il couvre toute la façade."},
  {q: "Quel est le comble pour une terrasse ?", r: "Se faire marcher dessus toute la journée… et garder le sourire."},
  {q: "Pourquoi le marteau est-il toujours fatigué ?", r: "Il passe ses journées à taper sur des clous."},
  {q: "Quel est le comble pour un scieur ?", r: "Trouver que la vie, ça le scie."},
  {q: "Que dit la colle au bois qui veut partir ?", r: "Reste encore un peu, on est bien ensemble !"}
];
const blagueDuJour = () => BLAGUES[Math.floor(Date.now() / 864e5) % BLAGUES.length];

/* ---------- Titres selon les points ---------- */
const TITRES_BOIS = [[0, "🪵", "Apprenti copeau"], [3000, "🪚", "Scieur de long"], [8000, "🛠️", "Maître du rabot"], [14000, "👑", "Grand Manitou du Mélaminé"], [20000, "🌲", "Légende de la scierie"]];
const titreBois = () => { const p = totalPts(); let t = TITRES_BOIS[0]; TITRES_BOIS.forEach(x => { if (p >= x[0]) t = x; }); return t; };

/* ---------- Trophées loufoques (ajoutés aux badges existants) ---------- */
Object.assign(BADGES, {
  leve_tot: {i: "🌅", t: "Lève-tôt", d: "Jouer avant 7 h"},
  pause_cafe: {i: "☕", t: "Pause café", d: "Jouer entre 10 h et 10 h 30"},
  oiseau_nuit: {i: "🦉", t: "Oiseau de nuit", d: "Jouer après 23 h"},
  bucheron_lundi: {i: "🪓", t: "Bûcheron du lundi", d: "Jouer un lundi avant 9 h"},
  main_fer: {i: "✊", t: "Main de fer", d: "10 bonnes réponses en moins de 30 s au total"},
  increvable: {i: "🧱", t: "Increvable", d: "Tenir 25 questions en mode Survie"},
  chatouilleur: {i: "🪶", t: "Chatouilleur", d: "Découvrir le secret de Bosco"}
});
const INDICES_LOUFOQUES = {leve_tot: "Un quiz avant 7 h du matin…", pause_cafe: "Joue à l’heure du café", oiseau_nuit: "Joue tard le soir", bucheron_lundi: "Commence bien ta semaine", main_fer: "Un niveau parfait, et rapide", increvable: "25 questions d’affilée en Survie", chatouilleur: "Bosco cache un secret…"};
if (typeof indiceBadge === "function") {
  const _ib = indiceBadge;
  indiceBadge = function(id){ return INDICES_LOUFOQUES[id] ? {score: 20, hint: INDICES_LOUFOQUES[id]} : _ib(id); };
}
function gagnerTrophee(id){
  if (!BADGES[id] || S.badges.includes(id)) return;
  S.badges.push(id); save();
  try { pushScore(true); } catch(e) {}
  const t = document.createElement("div"); t.className = "toast-bois"; t.setAttribute("role", "status");
  t.innerHTML = `<span class="ico" aria-hidden="true">${BADGES[id].i}</span><span>Trophée débloqué : <b>${esc(BADGES[id].t)}</b><small>${esc(BADGES[id].d)}</small></span>`;
  document.body.appendChild(t); toc();
  setTimeout(() => t.remove(), 4200);
}
function tropheesHoraires(){
  const d = new Date(), h = d.getHours(), m = h * 60 + d.getMinutes();
  if (h < 7 && h >= 4) gagnerTrophee("leve_tot");
  if (m >= 600 && m <= 630) gagnerTrophee("pause_cafe");
  if (h >= 23 || h < 4) gagnerTrophee("oiseau_nuit");
  if (d.getDay() === 1 && h < 9) gagnerTrophee("bucheron_lundi");
}

/* ---------- Branchements dans le jeu ---------- */
const _ansH = window.answer;
window.answer = function(k){
  const avant = G ? {ok: G.ok, done: G.done} : null;
  _ansH(k);
  if (!avant || avant.done || !G) return;
  aJoue(); tropheesHoraires();
  if (G.ok > avant.ok) { sonBonus((G.streak || 1) - 1); return; }
  const h = document.querySelector("#fb .feedback.bad h3");
  if (h) h.textContent = k === null ? auHasard(MOTS_TEMPS) : auHasard(MOTS_RATE);
};

const _endH = window.end;
window.end = function(){
  const parfait = G && G.qs && G.ok === G.qs.length && G.qs.length >= 10 && G.times.reduce((a, b) => a + b, 0) < 30;
  _endH();
  if (parfait) gagnerTrophee("main_fer");
  const fin = $app.querySelector(".end"), cadre = fin && fin.querySelector(".fin-bosco");
  if (!cadre) return;
  const txt = fin.textContent;
  if (/nouveau record/i.test(txt)) bulleBosco(cadre, "😎 Sacré record !", "gauche");
  else if (G && G.ok <= 4) bulleBosco(cadre, "On retente ? Je crois en toi !", "gauche");
};

if (typeof survieRepondre === "function") {
  const _svR = survieRepondre;
  survieRepondre = function(i){
    const avant = SV.n, verrou = SV.verrou;
    _svR(i);
    if (verrou) return;
    aJoue(); tropheesHoraires();
    if (SV.n > avant) { sonBonus(SV.n - 1); if (SV.n >= 25) gagnerTrophee("increvable"); }
  };
  const _svF = survieFin;
  survieFin = async function(q, rep){
    const ancien = svRecord(), n = SV.n;
    const p = _svF(q, rep);
    const cadre = $app.querySelector(".sv-fin-hero");
    if (cadre && rep !== "abandon") {
      const t = n > ancien && n > 0 ? "😎 Record pulvérisé !" : (rep === "Temps écoulé" ? auHasard(MOTS_TEMPS) : auHasard(MOTS_RATE));
      const b = bulleBosco(cadre, t, "droite"); if (b) { b.style.right = "14px"; b.style.top = "auto"; b.style.bottom = "150px"; }
    }
    return p;
  };
}

/* Accueil : titre sous le prénom, Bosco qui dort, blague du jour */
const _acadH = academie;
academie = function(){
  _acadH();
  const nom = $app.querySelector(".ac-tete .nom");
  if (nom && !nom.querySelector(".titre-bois")) { const t = titreBois(); nom.insertAdjacentHTML("beforeend", `<span class="titre-bois" title="Ton titre selon tes points">${t[1]} ${t[2]}</span>`); }
  const action = document.getElementById("actionJour"), img = action && action.querySelector("img");
  if (img && JOURS_SANS_JEU() >= 3) {
    img.classList.add("bosco-dort");
    action.insertAdjacentHTML("beforeend", `<span class="zzz" aria-hidden="true" style="right:96px;top:44px"><span>z</span><span>z</span><span>Z</span></span>`);
    const p = action.querySelector("p"); if (p) p.textContent = "Bosco s’est endormi… Réveille-le avec tes questions du jour !";
  }
  if (!document.getElementById("blagueJour")) {
    const bj = blagueDuJour();
    const html = `<section class="blague" id="blagueJour"><span class="ic" aria-hidden="true">😄</span><div><b>La blague du jour</b><p>${esc(bj.q)}</p>
      <p class="chute" id="blagueChute" hidden>${esc(bj.r)}</p><button class="linkbtn" id="blagueVoir">Voir la réponse</button></div></section>`;
    const droite = $app.querySelector(".bureau-droite"), avenir = $app.querySelector(".avenir-h");
    if (droite) droite.insertAdjacentHTML("beforeend", html);
    else if (avenir) avenir.insertAdjacentHTML("beforebegin", html);
    else $app.insertAdjacentHTML("beforeend", html);
    const v = document.getElementById("blagueVoir");
    if (v) v.onclick = () => { document.getElementById("blagueChute").hidden = false; v.remove(); toc(); };
  }
};

/* Réglages : couper le « toc » */
const _regH = reglages;
reglages = function(){
  _regH();
  const secs = $app.querySelectorAll(".set-sec"); if (!secs.length || document.getElementById("sToc")) return;
  secs[0].insertAdjacentHTML("afterend", `<section class="set-sec"><h3>🔊 Son</h3>
    <label class="set-row" style="cursor:pointer"><span>Son des bonnes réponses<br><small style="color:var(--muted)">Quatre petites notes, qui montent quand tu enchaînes</small></span>
    <input type="checkbox" id="sToc" style="width:22px;height:22px;flex:none"></label></section>`);
  const cb = document.getElementById("sToc"); cb.checked = !(S.reg && S.reg.toc === false);
  cb.onchange = () => { S.reg = S.reg || {}; S.reg.toc = cb.checked; save(); if (cb.checked) sonBonus(0); };
};
