/* ---------- Pas de jeu sans compte ----------
   Sans compte, l’académie est fermée : ni niveaux, ni questions du jour, ni Survie, ni fiches.
   La seule porte ouverte est la salle animée : un animateur donne un code, l’invité tape ce code et son prénom.
   L’invité reçoit une connexion anonyme, que la base n’autorise à rien d’autre qu’à sa salle.
   Ce fichier doit rester chargé juste avant demarrage.js. */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .ouv-invite{display:block;margin:2px auto 0;font-weight:700;font-size:15px;color:inherit;text-decoration:underline;text-underline-offset:3px;padding:10px}
  .inv-nom{font:inherit;font-size:18px;font-weight:700;width:100%;padding:14px;border-radius:14px;border:2px solid var(--line);background:var(--bg);color:var(--text);margin-top:6px}`;
  document.head.appendChild(st);
})();

/* Un compte est connu sur cet appareil : connecté, déjà connecté ici (y compris hors ligne), ou session en cours de reprise */
function compteConnu(){
  if (ME || S.compte) return true;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (/^sb-.*-auth-token$/.test(k)) { const v = JSON.parse(localStorage.getItem(k) || "null"); if (v && v.user && !v.user.is_anonymous) return true; }
    }
  } catch(e) {}
  return false;
}

/* Toutes les entrées du jeu passent par ce contrôle */
const garder = f => function(){
  if (!compteConnu()) { if (typeof closeSheet === "function" && document.getElementById("sheet")) closeSheet(); return accueil(); }
  return f.apply(this, arguments);
};
academie = garder(academie); map = garder(map); start = garder(start); lancerJour = garder(lancerJour);
survieEntree = garder(survieEntree); survieLancer = garder(survieLancer);
openFiche = garder(openFiche); leaderboard = garder(leaderboard); profile = garder(profile);

/* Sans compte, « Rejoindre » ouvre l’entrée des invités */
const _salleEntreeSC = salleEntree;
salleEntree = function(){ return compteConnu() ? _salleEntreeSC() : salleInvite(); };

function salleInvite(){
  stopTimer(); onLB = null; CUR = null;
  $app.innerHTML = `
  <div class="topbar"><button class="icon-btn" id="back" aria-label="Retour">←</button><h2>Rejoindre une salle</h2></div>
  <p class="small" style="margin:-4px 0 14px">Tape le code à 4 chiffres affiché sur l’écran de l’animateur.</p>
  <input class="codein" id="sCode" inputmode="numeric" maxlength="4" placeholder="0000" aria-label="Code de la salle" autocomplete="off">
  <label class="small" for="sNom" style="display:block;margin:14px 0 0;font-weight:700">Ton prénom</label>
  <input class="inv-nom" id="sNom" maxlength="20" autocomplete="given-name" placeholder="Ex. Camille">
  <p class="small" id="sMsg" role="status" style="color:var(--rouge);min-height:20px;margin:8px 0"></p>
  <button class="btn btn-main" id="sJoin">Rejoindre</button>
  <p class="small" style="margin:16px 0 0;text-align:center">Sans compte, tu peux seulement participer à une salle animée.<br>Pour jouer à l’académie, crée ton compte.</p>`;
  document.getElementById("back").onclick = () => accueil();
  const inp = document.getElementById("sCode"), nom = document.getElementById("sNom"), j = document.getElementById("sJoin"), msg = document.getElementById("sMsg");
  inp.focus();
  inp.oninput = () => { inp.value = inp.value.replace(/\D/g, "").slice(0, 4); };
  j.onclick = async () => {
    const c = inp.value, n = nom.value.trim().replace(/\s+/g, " ").slice(0, 20);
    if (c.length !== 4) { msg.textContent = "Le code fait 4 chiffres."; return; }
    if (n.length < 2) { msg.textContent = "Indique ton prénom."; return; }
    if (!sb) { msg.textContent = "Connexion impossible pour le moment."; return; }
    j.disabled = true;
    try {
      if (!INVITE) {
        const {data, error} = await sb.auth.signInAnonymously();
        if (error || !data || !data.user) { msg.textContent = "Les invités ne peuvent pas rejoindre de salle pour le moment. Préviens l’animateur."; return; }
        INVITE = {id: data.user.id};
      }
      const {data, error} = await sb.rpc("salle_rejoindre", {p_code: c, p_nom: n, p_agence: "Invité"});
      if (error || !data) { msg.textContent = "Salle introuvable ou déjà commencée."; return; }
      SALLE.s = data; SALLE.role = "joueur"; SALLE.mine = {}; await syncClock(); salleSubscribe(data); await loadJoueurs(); salleRender();
    } finally { j.disabled = false; }
  };
  window.scrollTo(0, 0);
}

/* En quittant la salle, l’invité est déconnecté : il ne reste rien de sa visite sur l’appareil */
const _quitterSalleSC = quitterSalle;
quitterSalle = function(){
  const invite = !!INVITE && !ME;
  _quitterSalleSC();
  if (invite) { INVITE = null; try { sb.auth.signOut(); } catch(e) {} }
};

/* L’écran d’ouverture propose la salle aux personnes sans compte */
const _accueilSC = accueil;
accueil = function(){
  _accueilSC();
  const ll = document.getElementById("landLogin");
  if (ll && !ME && !document.getElementById("landSalle")) {
    ll.insertAdjacentHTML("afterend", `<button class="ouv-invite" id="landSalle">Rejoindre une salle avec un code</button>`);
    document.getElementById("landSalle").onclick = () => salleInvite();
  }
};
