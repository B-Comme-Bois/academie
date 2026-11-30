/* ---------- Connexion avec le compte Microsoft du travail ----------
   Le bouton n’apparaît que si le fournisseur « Azure (Microsoft) » est activé dans Supabase :
   rien à remettre en ligne le jour où l’administrateur Microsoft 365 a terminé. */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .cx-ou{display:flex;align-items:center;gap:10px;margin:14px 0 10px;color:var(--muted);font:600 13px Jost,system-ui,sans-serif}
  .cx-ou::before,.cx-ou::after{content:"";flex:1;height:1px;background:var(--line)}
  .btn-ms{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:50px;border-radius:14px;border:2px solid var(--line);background:#FFFFFF;color:#1D1D1B;font:700 16px Jost,system-ui,sans-serif;cursor:pointer}
  .btn-ms:hover{border-color:#5C534D}`;
  document.head.appendChild(st);
})();

const LOGO_MS = `<svg width="20" height="20" viewBox="0 0 21 21" aria-hidden="true"><rect x="1" y="1" width="9" height="9" fill="#F25022"/><rect x="11" y="1" width="9" height="9" fill="#7FBA00"/><rect x="1" y="11" width="9" height="9" fill="#00A4EF"/><rect x="11" y="11" width="9" height="9" fill="#FFB900"/></svg>`;

let MS_ACTIF = null;
async function microsoftActif(){
  if (MS_ACTIF !== null) return MS_ACTIF;
  try {
    const r = await fetch(SB_URL + "/auth/v1/settings", {headers: {apikey: SB_KEY}});
    const j = await r.json(); MS_ACTIF = !!(j && j.external && j.external.azure);
  } catch(e) { MS_ACTIF = false; }
  return MS_ACTIF;
}

async function connexionMicrosoft(){
  const m = document.getElementById("acctMsg");
  try {
    const {error} = await sb.auth.signInWithOAuth({provider: "azure", options: {scopes: "openid email profile", redirectTo: location.origin + location.pathname}});
    if (error) throw error;
  } catch(e) { if (m) m.textContent = "La connexion Microsoft n’a pas pu démarrer. Utilise le code par e-mail en attendant."; }
}

/* Écran de connexion et de création de compte : le bouton, sous le code par e-mail */
const _homeMs = window.home;
window.home = function(){
  _homeMs();
  const acct = $app.querySelector(".acct"); if (!acct || ME || document.getElementById("msLogin")) return;
  microsoftActif().then(ok => {
    if (!ok || !acct.isConnected || document.getElementById("msLogin")) return;
    acct.insertAdjacentHTML("afterend", `<div class="cx-ou" aria-hidden="true">ou</div>
      <button class="btn-ms" id="msLogin" type="button">${LOGO_MS} Continuer avec Microsoft</button>`);
    document.getElementById("msLogin").onclick = connexionMicrosoft;
  });
};

/* Au retour de Microsoft : on reprend le prénom et le nom du compte du travail s’ils manquent */
const _caMs = checkAdmin;
checkAdmin = async function(){
  try {
    const {data} = await sb.auth.getUser();
    const u = data && data.user, meta = (u && u.user_metadata) || {};
    if (u && u.app_metadata && u.app_metadata.provider === "azure" && !S.name) {
      const complet = (meta.full_name || meta.name || "").trim();
      const prenom = meta.given_name || complet.split(/\s+/)[0] || "";
      const nom = meta.family_name || complet.split(/\s+/).slice(1).join(" ");
      if (prenom) { S.name = prenom.slice(0, 24); S.nom = (nom || "").slice(0, 40); save(); }
    }
  } catch(e) {}
  return _caMs();
};
