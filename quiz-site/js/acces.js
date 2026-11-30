/* ---------- Accès réservé au groupe : les autres adresses sont validées par un responsable ---------- */
const DOMAINES_GROUPE = ["bouney.fr", "batibois.fr", "dockbois.fr", "bats79.fr"];
const domaineGroupe = e => DOMAINES_GROUPE.includes(((String(e || "").split("@")[1]) || "").trim().toLowerCase());
if (!AGENCES.includes("BATS")) AGENCES.splice(Math.max(0, AGENCES.indexOf("Autre")), 0, "BATS");
const ACCES = {statut: "valide", resp: false, attente: 0};

(function(){
  const st = document.createElement("style");
  st.textContent = `
  .attente{display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;padding-top:10px}
  .attente .bosco-att{width:100%;height:200px;background:var(--poussin);border-radius:26px;display:flex;justify-content:center;align-items:flex-end;overflow:hidden}
  .attente .bosco-att img{height:190px;width:auto}
  .attente h1{margin:6px 0 0;font-size:40px;line-height:1}
  .attente p{margin:0;font-size:15px;line-height:1.45;max-width:420px}
  .attente .btn{max-width:420px}
  .dom-note{margin:6px 0 0;font-size:13px;font-weight:600;color:#B3121F}
  .acces-banniere{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#FBE3E4;color:#1D1D1B;border-radius:16px;padding:10px 14px;margin:0 0 12px;font-weight:700;font-size:14px}
  .acces-banniere b{flex:1}
  .demande{background:var(--surface);border-radius:18px;padding:14px;margin:0 0 10px;display:flex;flex-direction:column;gap:6px}
  .demande .qui{font-size:16px;font-weight:800}
  .demande .det{font-size:13px;color:var(--muted)}
  .demande .act{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px}
  .demande .btn{min-height:42px;font-size:15px}
  .resp-ligne{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);font-size:14px}
  .resp-ligne span{flex:1}
  .resp-ligne small{color:var(--muted)}`;
  document.head.appendChild(st);
})();

async function majAcces(){
  if (!sb || !ME) return;
  try { const {data, error} = await sb.rpc("mon_acces"); if (!error && data) ACCES.statut = data; } catch(e) {}
  try { const {data, error} = await sb.rpc("est_responsable"); if (!error) ACCES.resp = data === true; } catch(e) {}
  ACCES.attente = 0;
  if (ACCES.resp) { try { const {data} = await sb.rpc("acces_en_attente"); ACCES.attente = (data || []).length; } catch(e) {} }
}

/* Après chaque connexion : on vérifie l’accès */
const _caAc = checkAdmin;
checkAdmin = async function(){
  await _caAc();
  await majAcces();
  if (ME && ACCES.statut === "en_attente") attenteAcces();
  else if (ACCES.attente && $app.querySelector(".fams")) academie();
};

/* L’écran d’attente, pour une adresse hors du groupe non encore validée */
function attenteAcces(){
  if (!profilComplet()) { window.home(); return; }
  stopTimer(); onLB = null;
  $app.innerHTML = `<section class="attente">
    <div class="bosco-att">${imgSure(IMG.boscoSourire, "Bosco, la mascotte B comme bois", "")}</div>
    <h1 class="hand">Demande envoyée !</h1>
    <p>Ton adresse <b>${esc((ME && ME.email) || "")}</b> n’est pas une adresse du groupe : un responsable doit valider ton accès. Tu recevras un e-mail dès que c’est fait.</p>
    <button class="btn btn-main" id="attRe">J’ai reçu l’e-mail, je vérifie</button>
    <p class="small" id="attMsg" aria-live="polite"></p>
    <button class="btn btn-sec" id="attOut">Me déconnecter</button>
    <p class="small">Tu travailles dans le groupe ? Déconnecte-toi et crée ton compte avec ton adresse professionnelle (@bouney.fr, @batibois.fr, @dockbois.fr ou @bats79.fr).</p>
  </section>`;
  document.getElementById("attRe").onclick = async () => {
    await majAcces();
    if (ACCES.statut === "valide") academie();
    else document.getElementById("attMsg").textContent = "Pas encore validée. Réessaie un peu plus tard.";
  };
  document.getElementById("attOut").onclick = async () => { try { await sb.auth.signOut(); } catch(e) {} location.reload(); };
  window.scrollTo(0, 0);
}

/* Sans accès validé, l’académie reste fermée ; les responsables voient les demandes en attente */
const _acadAc = academie;
academie = function(){
  if (ME && ACCES.statut === "en_attente") { attenteAcces(); return; }
  _acadAc();
  if (ACCES.resp && ACCES.attente > 0) {
    const ref = $app.querySelector(".reperes") || $app.querySelector(".topbar");
    if (ref && !document.getElementById("accesBan")) {
      ref.insertAdjacentHTML("afterend", `<button class="acces-banniere" id="accesBan">🔔 <b>${ACCES.attente} demande${ACCES.attente > 1 ? "s" : ""} d’accès à valider</b>Voir →</button>`);
      document.getElementById("accesBan").onclick = demandes;
    }
  }
};

/* À l’inscription : avertir si l’adresse n’est pas une adresse du groupe */
const _homeAc = window.home;
window.home = function(){
  _homeAc();
  const em = document.getElementById("email"); if (!em || ME) return;
  const note = () => {
    let n = document.getElementById("domNote");
    const v = em.value.trim(), hors = v.includes("@") && v.split("@")[1].includes(".") && !domaineGroupe(v);
    if (hors && !n) { em.insertAdjacentHTML("afterend", `<p class="dom-note" id="domNote">Adresse hors du groupe : ton accès devra être validé par un responsable. Utilise de préférence ton adresse professionnelle.</p>`); }
    if (!hors && n) n.remove();
  };
  em.addEventListener("input", note); em.addEventListener("blur", note);
};

/* Réglages : accès aux demandes pour les responsables */
const _regAc = reglages;
reglages = function(){
  _regAc();
  if (!ACCES.resp) return;
  const sec = $app.querySelector(".set-sec"); if (!sec || document.getElementById("sDem")) return;
  sec.insertAdjacentHTML("beforebegin", `<section class="set-sec"><h3>🔐 Demandes d’accès</h3>
    <div class="set-row"><span>${ACCES.attente ? `${ACCES.attente} demande${ACCES.attente > 1 ? "s" : ""} en attente` : "Aucune demande en attente"}</span>
    <button class="btn btn-main" id="sDem" style="width:auto;min-height:40px;padding:6px 14px;font-size:14px">Ouvrir</button></div></section>`);
  document.getElementById("sDem").onclick = demandes;
};

/* L’écran des demandes d’accès (et, pour l’administrateur, le choix des responsables) */
async function demandes(){
  stopTimer(); onLB = null;
  $app.innerHTML = `<div class="topbar"><button class="icon-btn" id="back" aria-label="Retour">←</button><h2>Demandes d’accès</h2></div>
    <p class="small" style="margin:0 0 12px">Les adresses du groupe (@bouney.fr, @batibois.fr, @dockbois.fr, @bats79.fr) entrent directement. Les autres attendent ta validation ici.</p>
    <div id="demListe"><div class="note">Chargement…</div></div>
    ${ME && ME.admin ? `<h3 style="margin:22px 0 4px">Responsables</h3><p class="small" style="margin:0 0 8px">Ils peuvent valider les demandes d’accès et reçoivent l’alerte par e-mail.</p><div id="respListe"><div class="note">Chargement…</div></div>` : ""}`;
  document.getElementById("back").onclick = () => reglages();
  window.scrollTo(0, 0);
  const liste = document.getElementById("demListe");
  const {data, error} = await sb.rpc("acces_en_attente");
  if (error) { liste.innerHTML = `<div class="note">Impossible de charger les demandes pour le moment.</div>`; return; }
  const ds = data || []; ACCES.attente = ds.length;
  liste.innerHTML = ds.length ? ds.map(d => `<div class="demande">
      <span class="qui">${esc(d.prenom || "")} ${esc(d.nom || "")}</span>
      <span class="det">${esc(d.email || "")} · agence ${esc(d.agence || "—")} · demandé le ${new Date(d.cree).toLocaleDateString("fr-FR", {day: "numeric", month: "long"})}</span>
      <div class="act"><button class="btn btn-main" data-ok="${esc(d.joueur)}">Accepter</button><button class="btn btn-sec" data-non="${esc(d.joueur)}">Refuser</button></div>
    </div>`).join("") : `<div class="note">Aucune demande en attente. 🎉</div>`;
  const decider = async (id, ok, nom) => {
    if (!ok && !confirm(`Refuser la demande de ${nom} ? Son compte sera supprimé.`)) return;
    const {error} = await sb.rpc("acces_decider", {cible: id, accepter: ok});
    if (error) { alert("La décision n’a pas pu être enregistrée. Réessaie."); return; }
    demandes();
  };
  liste.querySelectorAll("[data-ok]").forEach(b => b.onclick = () => decider(b.dataset.ok, true, ""));
  liste.querySelectorAll("[data-non]").forEach(b => b.onclick = () => decider(b.dataset.non, false, b.closest(".demande").querySelector(".qui").textContent.trim()));
  if (!(ME && ME.admin)) return;
  const rl = document.getElementById("respListe");
  const [js, rs] = await Promise.all([sb.rpc("admin_joueurs"), sb.rpc("responsables_liste")]);
  const resp = new Set((rs.data || []).map(x => typeof x === "string" ? x : (x.id || x.responsables_liste)));
  const joueurs = (js.data || []).filter(j => j.id !== ME.id).sort((a, b) => (a.prenom || "").localeCompare(b.prenom || ""));
  rl.innerHTML = joueurs.length ? joueurs.map(j => `<label class="resp-ligne"><span>${esc(j.prenom || "")} ${esc(j.nom || "")} <small>· ${esc(j.agence || "—")}</small></span><input type="checkbox" data-resp="${esc(j.id)}" ${resp.has(j.id) ? "checked" : ""}></label>`).join("") : `<div class="note">Aucun autre joueur pour l’instant.</div>`;
  rl.querySelectorAll("[data-resp]").forEach(c => c.onchange = async () => {
    const {error} = await sb.rpc("admin_set_responsable", {cible: c.dataset.resp, actif: c.checked});
    if (error) { c.checked = !c.checked; alert("Modification impossible pour le moment."); }
  });
}
