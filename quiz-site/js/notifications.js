/* ---------- Notifications push : invitation de duel, rappel des questions du jour, défi du lundi ---------- */
const NOTIF_OK = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const SUR_IPHONE = /iPhone|iPad|iPod/i.test(navigator.userAgent);
const APP_INSTALLEE = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

(function(){
  const st = document.createElement("style");
  st.textContent = `
  .carte-notif{display:flex;align-items:center;gap:12px;background:var(--surface);border-radius:18px;padding:12px 14px;margin:0 0 12px}
  .carte-notif .ic{width:42px;height:42px;border-radius:12px;background:var(--poussin,#FED99B);display:grid;place-items:center;font-size:20px;flex:none}
  .carte-notif b{display:block;font-size:15px}
  .carte-notif span span{font-size:13px;color:var(--muted)}
  .carte-notif .actions{display:flex;flex-direction:column;gap:4px;margin-left:auto;flex:none}
  .carte-notif .btn{width:auto;min-height:38px;padding:6px 14px;font-size:14px}
  .carte-notif .plus-tard{border:0;background:none;color:var(--muted);font:600 12px Jost,system-ui,sans-serif;cursor:pointer}`;
  document.head.appendChild(st);
})();

function cleEnOctets(b64){
  const p = "=".repeat((4 - b64.length % 4) % 4), s = atob((b64 + p).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(s, c => c.charCodeAt(0));
}
async function abonnementActuel(){
  if (!NOTIF_OK) return null;
  try { const r = await navigator.serviceWorker.ready; return await r.pushManager.getSubscription(); } catch(e) { return null; }
}
async function activerNotifications(){
  if (!NOTIF_OK) return {ok: false, msg: SUR_IPHONE && !APP_INSTALLEE ? "Sur iPhone : installe d’abord l’académie sur ton écran d’accueil (bouton Partager, puis « Sur l’écran d’accueil »), ouvre-la depuis l’icône, puis active ici." : "Ton navigateur ne permet pas les notifications."};
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return {ok: false, msg: "Notifications refusées. Pour les autoriser : réglages du téléphone, puis notifications du navigateur ou de l’app."};
  try {
    const {data, error} = await sb.functions.invoke("notifier", {body: {type: "cle"}});
    if (error || !data || !data.cle) throw new Error("clé");
    const r = await navigator.serviceWorker.ready;
    let ab = await r.pushManager.getSubscription();
    if (!ab) ab = await r.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: cleEnOctets(data.cle)});
    const j = ab.toJSON();
    const res = await sb.rpc("abonner_push", {p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth});
    if (res.error) throw res.error;
    S.reg = S.reg || {}; S.reg.notif = true; save();
    return {ok: true};
  } catch(e) { return {ok: false, msg: "L’activation n’a pas abouti. Vérifie ta connexion et réessaie."}; }
}
async function desactiverNotifications(){
  const ab = await abonnementActuel();
  if (ab) { try { await sb.rpc("desabonner_push", {p_endpoint: ab.endpoint}); } catch(e) {} try { await ab.unsubscribe(); } catch(e) {} }
  S.reg = S.reg || {}; S.reg.notif = false; save();
}

/* Réglages : l’interrupteur, l’explication et un bouton de test */
const _regN = reglages;
reglages = function(){
  _regN();
  const secs = $app.querySelectorAll(".set-sec"); if (!secs.length || document.getElementById("sNotif")) return;
  secs[0].insertAdjacentHTML("afterend", `<section class="set-sec"><h3>🔔 Notifications</h3>
    <label class="set-row" style="cursor:pointer"><span>Recevoir les notifications<br><small style="color:var(--muted)">Invitation de duel, rappel des questions du jour (16 h, si tu n’as pas encore joué), nouveau défi du lundi</small></span>
    <input type="checkbox" id="sNotif" style="width:22px;height:22px;flex:none"></label>
    <div class="set-row" id="sNotifTestLigne" style="display:none"><span>Vérifier que tout marche</span><button class="btn btn-sec" id="sNotifTest" style="width:auto;min-height:38px;padding:6px 14px;font-size:14px">Envoyer un essai</button></div>
    <p class="small" id="sNotifMsg" aria-live="polite" style="margin:4px 0 0"></p></section>`);
  const cb = document.getElementById("sNotif"), msg = document.getElementById("sNotifMsg"), ligne = document.getElementById("sNotifTestLigne");
  const voirTest = v => { ligne.style.display = v ? "" : "none"; };
  abonnementActuel().then(ab => { cb.checked = !!ab && Notification.permission === "granted"; voirTest(cb.checked); });
  if (!NOTIF_OK && SUR_IPHONE && !APP_INSTALLEE) msg.textContent = "Sur iPhone, les notifications marchent quand l’académie est installée sur l’écran d’accueil.";
  cb.onchange = async () => {
    msg.textContent = "";
    if (cb.checked) {
      cb.disabled = true; const r = await activerNotifications(); cb.disabled = false;
      cb.checked = r.ok; voirTest(r.ok); msg.textContent = r.ok ? "C’est activé. Tu peux envoyer un essai." : r.msg;
    } else { await desactiverNotifications(); voirTest(false); msg.textContent = "Notifications désactivées."; }
  };
  document.getElementById("sNotifTest").onclick = async () => {
    msg.textContent = "Envoi en cours…";
    const {data, error} = await sb.functions.invoke("notifier", {body: {type: "test"}});
    msg.textContent = !error && data && data.envoyes ? "Essai envoyé : la notification arrive dans quelques secondes." : "L’essai n’est pas parti. Désactive puis réactive les notifications.";
  };
};

/* Accueil : une petite carte pour proposer les rappels, une seule fois */
const _acadN = academie;
academie = function(){
  _acadN();
  if (!NOTIF_OK || !ME || (S.reg && (S.reg.notif || S.reg.notifPlusTard)) || Notification.permission !== "default") return;
  const ref = document.getElementById("actionJour") || $app.querySelector(".reperes");
  if (!ref || document.getElementById("carteNotif")) return;
  ref.insertAdjacentHTML("afterend", `<div class="carte-notif" id="carteNotif"><span class="ic" aria-hidden="true">🔔</span>
    <span><b>Active les rappels</b><span>Duels, questions du jour, défi du lundi</span></span>
    <span class="actions"><button class="btn btn-main" id="notifOui">Activer</button><button class="plus-tard" id="notifNon">Plus tard</button></span></div>`);
  document.getElementById("notifOui").onclick = async () => {
    const r = await activerNotifications(); const c = document.getElementById("carteNotif");
    if (c) c.outerHTML = `<div class="carte-notif" id="carteNotif"><span class="ic" aria-hidden="true">${r.ok ? "✅" : "ℹ️"}</span><span><b>${r.ok ? "Rappels activés" : "Pas encore activé"}</b><span>${r.ok ? "Tu peux les régler dans la roue crantée." : esc(r.msg)}</span></span></div>`;
  };
  document.getElementById("notifNon").onclick = () => { S.reg = S.reg || {}; S.reg.notifPlusTard = true; save(); const c = document.getElementById("carteNotif"); if (c) c.remove(); };
};
