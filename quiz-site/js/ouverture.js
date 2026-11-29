/* ---------- Étape 2 : première visite et connexion ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  @media (max-width:899px){
    .land .stack{position:sticky;bottom:0;z-index:5;margin:0 -20px;padding:12px 20px calc(18px + env(safe-area-inset-bottom,0px));background:var(--bg);box-shadow:0 -10px 18px -10px rgba(0,0,0,.18)}
  }
  .switch-mode{text-align:center;font-size:14px;color:var(--muted);margin:-4px 0 0}
  .switch-mode .linkbtn{font-size:14px;margin:0 0 0 4px}`;
  document.head.appendChild(st);
})();

/* Déjà connecté sur cet appareil ? On ouvre directement l’académie. */
const sessionMemorisee = () => { try { return Object.keys(localStorage).some(k => /^sb-.*-auth-token$/.test(k) && localStorage.getItem(k)); } catch(e) { return false; } };
const surOuverture = () => !!$app.querySelector(".land");
const _caO = checkAdmin;
checkAdmin = async function(){
  await _caO();
  if (ME && surOuverture()) { if (profilComplet()) academie(); else window.home(); }
};

/* L’académie est l’écran principal : plus de flèche retour */
const _acadO = academie;
academie = function(){
  _acadO();
  const b = $app.querySelector(".topbar #back"); if (b) b.remove();
};

/* Connexion : un lien au lieu des onglets, pas de « Jouer sans compte » en mode connexion */
const _homeO = window.home;
window.home = function(){
  _homeO();
  const h = $app.querySelector(".home.simple"); if (!h) return;
  const login = !ME && LB.mode === "login";
  const tg = h.querySelector(".acct .toggle"); if (tg) tg.remove();
  const otp = document.getElementById("otp"); if (otp) otp.placeholder = "• • • • • •";
  if (login) { const alt = h.querySelector(".alt"); if (alt) alt.remove(); }
  const acct = h.querySelector(".acct");
  if (acct && !ME && !LB.sent && !document.getElementById("switchMode")) {
    acct.insertAdjacentHTML("afterend", `<p class="switch-mode" id="switchMode">${login ? "Pas encore de compte ?" : "Déjà un compte ?"}<button class="linkbtn" id="switchBtn">${login ? "Créer mon compte" : "Se connecter"}</button></p>`);
    document.getElementById("switchBtn").onclick = () => { LB.mode = login ? "signup" : "login"; window.home(); };
  }
};

if (surOuverture() && sessionMemorisee() && profilComplet()) academie();
