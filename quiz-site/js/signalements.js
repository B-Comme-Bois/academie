/* ---------- Signalements : d’où ils viennent, et de quoi les corriger vite ----------
   Chaque signalement garde son contexte (famille, niveau, mode de jeu, réponse choisie).
   Dans l’Admin, les signalements sont regroupés par question, avec la question complète, son taux de réussite,
   son emplacement dans le dépôt, et un bouton qui copie une demande de correction prête à envoyer à Claude. */
let SIG_CHOIX = "";
const _ansSig = window.answer;
window.answer = function(k){
  try { SIG_CHOIX = (k === null || !G || !G.opts || !G.opts[k]) ? "Temps écoulé" : G.opts[k].t; } catch(e) { SIG_CHOIX = ""; }
  return _ansSig(k);
};

reportQuestion = function(q, ctx){
  if (!sb || !ME) {
    openSheet(`<h2>Signaler une erreur</h2><p>Connecte-toi à ton compte pour envoyer un signalement.</p>`, "Signaler une erreur");
    return;
  }
  const contexte = Object.assign({f: q.f || "", l: q.l || 0, mode: (typeof G !== "undefined" && G && G.mode) || "", choix: SIG_CHOIX.slice(0, 200)}, ctx || {});
  openSheet(`<h2>Signaler une erreur</h2>
    <p class="small" style="margin:4px 0 12px">Question : « ${esc(q.q)} »</p>
    <label for="repMsg" style="font-weight:600;font-size:14px">Qu’est-ce qui ne va pas ?</label>
    <textarea id="repMsg" class="ta" rows="4" maxlength="1000" placeholder="Ex. la bonne réponse est discutable, il y a une faute, l’information a changé…"></textarea>
    <div style="height:10px"></div>
    <button class="btn btn-main" id="repSend">Envoyer le signalement</button>
    <p class="small" id="repInfo" role="status" style="margin-top:8px"></p>`, "Signaler une erreur");
  document.getElementById("repSend").onclick = async () => {
    const t = document.getElementById("repMsg").value.trim(), info = document.getElementById("repInfo"), b = document.getElementById("repSend");
    if (!t) { info.textContent = "Écris quelques mots pour expliquer le problème."; return; }
    b.disabled = true; info.textContent = "Envoi…";
    let {error} = await sb.from("signalements").insert({joueur: ME.id, question: q.q.slice(0, 300), message: t.slice(0, 1000), contexte});
    if (error) ({error} = await sb.from("signalements").insert({joueur: ME.id, question: q.q.slice(0, 300), message: t.slice(0, 1000)}));
    if (error) { b.disabled = false; info.textContent = "L’envoi n’a pas marché. Réessaie dans un instant."; return; }
    info.textContent = "Merci ! Ton signalement a bien été envoyé."; b.remove();
  };
};

(function(){
  const st = document.createElement("style");
  st.textContent = `
  .sg-carte{background:var(--surface);border-radius:20px;padding:14px 16px;margin-bottom:12px}
  .sg-carte.fait{opacity:.6}
  .sg-q{font-size:16px;font-weight:800;line-height:1.3;margin:0 0 6px}
  .sg-puces{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
  .sg-puce{display:inline-block;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700;background:var(--poussin,#FED99B);color:#1D1D1B}
  .sg-puce.gris{background:var(--line)}.sg-puce.rouge{background:#FBE3E4;color:#B3121F}
  .sg-rep{margin:4px 0 0;padding:0;list-style:none;font-size:14px}
  .sg-rep li{padding:3px 0}.sg-rep li.bon{font-weight:700;color:#2F6B6B}
  .sg-msg{border-left:4px solid #DE1729;padding:6px 0 6px 10px;margin:8px 0;font-size:15px}
  .sg-msg small{display:block;color:var(--muted);font-size:13px;margin-top:2px}
  .sg-acts{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin-top:10px}
  .sg-copier{border:0;background:#1D1D1B;color:#FDD400;border-radius:12px;padding:8px 14px;font:800 14px Jost,system-ui,sans-serif;cursor:pointer}
  .sg-carte details summary{cursor:pointer;font-weight:700;font-size:14px;color:var(--muted)}`;
  document.head.appendChild(st);
})();

const SG_MODES = {jeu: "un niveau", revision: "une révision", jour: "les questions du jour", defi: "le défi de la semaine", duel: "un duel", salle: "un quiz en salle"};
const sgQuestion = texte => { const i = Q.findIndex(q => q.q === texte || q.q.slice(0, 300) === texte); return i < 0 ? null : {q: Q[i], n: i + 1}; };
const sgStat = texte => (ADM.s || []).find(s => s.question === texte);
const sgAuteur = id => { const j = (ADM.j || []).find(x => x.id === id); return j ? `${j.prenom || ""} ${j.nom ? j.nom.trim().charAt(0).toUpperCase() + "." : ""}`.trim() + (j.agence ? ` (${j.agence})` : "") : "Un collègue"; };

function sgDemande(texte, liste){
  const t = sgQuestion(texte), s = sgStat(texte);
  const L = ["Corrige une question de l’académie B comme bois.",
    `Dépôt : B-Comme-Bois/academie · fichier quiz-site/js/data.js${t ? ` (question n° ${t.n} sur ${Q.length})` : ""}`,
    "Suis METHODE-CONTENUS.md (rien n’est inventé) et la procédure du README (branche d’essai, proposition, tests).", ""];
  if (t) {
    L.push(`Famille : ${nomFam(t.q.f)} · niveau ${t.q.l}`, `Question : « ${t.q.q} »`,
      "Réponses : " + t.q.a.map((a, i) => `${i + 1}. ${a}${i === 0 ? " (bonne réponse)" : ""}`).join(" · "),
      `Explication : ${t.q.x || "aucune"}`);
  } else L.push(`Question : « ${texte} » (elle n’existe plus telle quelle dans l’app)`);
  if (s && s.total) L.push(`Réussite : ${Math.round((s.total - s.ratees) * 100 / s.total)} % sur ${s.total} réponses`);
  L.push("", liste.length > 1 ? "Signalements :" : "Signalement :");
  liste.forEach(r => { const c = r.contexte || {}; L.push(`- ${sgAuteur(r.joueur)}, le ${fmtDate(r.cree)} : « ${r.message} »${c.choix ? ` [sa réponse : ${c.choix}]` : ""}`); });
  L.push("", "Propose la correction (énoncé, réponses, explication), vérifie si la fiche du produit et les autres questions disent la même chose, puis prépare la proposition.");
  return L.join("\n");
}

admSignalements = function(){
  const L = ADM.g || [];
  if (!L.length) return `<div class="note">Aucun signalement pour l’instant.</div>`;
  const groupes = [];
  L.forEach(r => { let g = groupes.find(x => x.q === r.question); if (!g) groupes.push(g = {q: r.question, l: []}); g.l.push(r); });
  groupes.sort((a, b) => (a.l.every(r => r.traite) ? 1 : 0) - (b.l.every(r => r.traite) ? 1 : 0));
  return groupes.map((g, gi) => {
    const t = sgQuestion(g.q), s = sgStat(g.q), fait = g.l.every(r => r.traite);
    const taux = s && s.total ? Math.round((s.total - s.ratees) * 100 / s.total) : null;
    return `<div class="sg-carte${fait ? " fait" : ""}">
      <p class="sg-q">« ${esc(g.q)} »</p>
      <div class="sg-puces">
        ${t ? `<span class="sg-puce">${esc(nomFam(t.q.f))}</span><span class="sg-puce gris">Niveau ${t.q.l}</span><span class="sg-puce gris">Question n° ${t.n} · data.js</span>` : `<span class="sg-puce rouge">N’existe plus telle quelle dans l’app</span>`}
        ${taux !== null ? `<span class="sg-puce ${taux < 50 ? "rouge" : "gris"}">${taux} % de réussite sur ${s.total}</span>` : ""}
        ${g.l.length > 1 ? `<span class="sg-puce rouge">${g.l.length} signalements</span>` : ""}
        ${fait ? `<span class="tag-ok">Traité</span>` : ""}
      </div>
      ${t ? `<details><summary>Voir les réponses et l’explication</summary><ul class="sg-rep">${t.q.a.map((a, i) => `<li class="${i === 0 ? "bon" : ""}">${i === 0 ? "✓" : "✗"} ${esc(a)}</li>`).join("")}</ul><p class="small" style="margin:6px 0 0">${esc(t.q.x || "")}</p></details>` : ""}
      ${g.l.map(r => { const c = r.contexte || {}; return `<div class="sg-msg">${esc(r.message)}
        <small>${esc(sgAuteur(r.joueur))} · ${fmtDate(r.cree)}${c.mode && SG_MODES[c.mode] ? ` · pendant ${SG_MODES[c.mode]}` : ""}${c.choix ? ` · sa réponse : « ${esc(c.choix)} »` : ""}</small>
        <span class="sg-acts" style="margin-top:4px">${r.traite ? "" : `<button class="linkbtn" data-done="${r.id}">Marquer comme traité</button>`}<button class="linkbtn danger" data-sdel="${r.id}">Supprimer</button></span></div>`; }).join("")}
      <div class="sg-acts"><button class="sg-copier" data-sgcopie="${gi}">Copier la demande pour Claude</button><small style="color:var(--muted)">Colle-la dans une conversation avec Claude : tout y est.</small></div>
    </div>`;
  }).join("");
};

const _admBindSg = admBind;
admBind = function(){
  _admBindSg();
  document.querySelectorAll("[data-sgcopie]").forEach(b => b.onclick = async () => {
    const groupes = []; (ADM.g || []).forEach(r => { let g = groupes.find(x => x.q === r.question); if (!g) groupes.push(g = {q: r.question, l: []}); g.l.push(r); });
    groupes.sort((a, c) => (a.l.every(r => r.traite) ? 1 : 0) - (c.l.every(r => r.traite) ? 1 : 0));
    const g = groupes[+b.dataset.sgcopie]; if (!g) return;
    const texte = sgDemande(g.q, g.l);
    try { await navigator.clipboard.writeText(texte); b.textContent = "Copié ✓"; setTimeout(() => { b.textContent = "Copier la demande pour Claude"; }, 2500); }
    catch(e) { openSheet(`<h2>Demande pour Claude</h2><p class="small">Copie ce texte :</p><textarea class="ta" rows="14" readonly style="width:100%">${esc(texte)}</textarea>`, "Demande pour Claude"); }
  });
};

/* Le chargement de l’Admin récupère aussi l’auteur et le contexte de chaque signalement */
const _admLoadSg = admLoad;
admLoad = async function(){
  await _admLoadSg();
  try {
    const {data, error} = await sb.from("signalements").select("id,joueur,question,message,traite,cree,contexte").order("cree", {ascending: false}).limit(300);
    if (!error && data) { ADM.g = data; admDraw(); }
  } catch(e) {}
};
