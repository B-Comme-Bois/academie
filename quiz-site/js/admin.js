/* ---------- Suivi des réponses, signalements et administration ---------- */
(function addAdminStyles(){
  const css = `
  .nav4{grid-template-columns:repeat(4,1fr)}
  .acct-row{flex-wrap:wrap}
  .acct-row input{flex:1 1 200px}
  .ta{width:100%;font:inherit;font-size:16px;padding:12px 14px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--text);resize:vertical;margin-top:6px}
  .kpis{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:14px}
  .kpi{background:var(--surface);border-radius:16px;padding:14px}
  .kpi b{display:block;font-size:26px;font-weight:800;color:var(--terra);line-height:1.1}
  .kpi span{font-size:13px;color:var(--muted)}
  .atable{width:100%;border-collapse:collapse;font-size:14px}
  .atable th{text-align:left;font-size:12px;color:var(--muted);font-weight:600;padding:6px 8px;border-bottom:2px solid var(--line)}
  .atable td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top}
  .atable td.n{text-align:right;white-space:nowrap}
  .scroll-x{overflow-x:auto}
  .arow{background:var(--surface);border-radius:14px;padding:12px 14px;margin-bottom:8px}
  .arow .top{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
  .arow b{font-size:15px}
  .arow small{display:block;font-size:12px;color:var(--muted);margin-top:2px;word-break:break-all}
  .arow .acts{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px}
  .danger{color:var(--rouge)!important}
  .pct{font-weight:800;color:var(--rouge);white-space:nowrap}
  .tag-ok{display:inline-block;font-size:11px;font-weight:700;background:var(--ok-bg);color:var(--sauge);border-radius:999px;padding:2px 8px}
  .search{width:100%;font:inherit;font-size:16px;padding:10px 14px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--text);margin-bottom:12px}
  @media (min-width:900px){ .kpis{grid-template-columns:repeat(4,1fr)} .app:has(#admBody){max-width:960px} }`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();

async function logReponse(q, good, el){
  if (!sb || !ME || !q) return;
  try {
    await sb.from("reponses").insert({joueur: ME.id, question: q.q.slice(0,300), famille: q.f, niveau: q.l, correct: !!good, duree: Math.round((el||0)*10)/10});
  } catch(e) {}
}

async function checkAdmin(){
  if (!sb || !ME) return;
  try { const {data, error} = await sb.rpc("est_admin"); ME.admin = !error && data === true; }
  catch(e) { ME.admin = false; }
}

function reportQuestion(q){
  if (!sb || !ME) {
    openSheet(`<h2>Signaler une erreur</h2><p>Connecte-toi à ton compte pour envoyer un signalement.</p>`, "Signaler une erreur");
    return;
  }
  openSheet(`<h2>Signaler une erreur</h2>
    <p class="small" style="margin:4px 0 12px">Question : « ${esc(q.q)} »</p>
    <label for="repMsg" style="font-weight:600;font-size:14px">Qu’est-ce qui ne va pas ?</label>
    <textarea id="repMsg" class="ta" rows="4" maxlength="1000" placeholder="Ex. la bonne réponse est discutable, il y a une faute…"></textarea>
    <div style="height:10px"></div>
    <button class="btn btn-main" id="repSend">Envoyer le signalement</button>
    <p class="small" id="repInfo" role="status" style="margin-top:8px"></p>`, "Signaler une erreur");
  document.getElementById("repSend").onclick = async () => {
    const t = document.getElementById("repMsg").value.trim(), info = document.getElementById("repInfo"), b = document.getElementById("repSend");
    if (!t) { info.textContent = "Écris quelques mots pour expliquer le problème."; return; }
    b.disabled = true; info.textContent = "Envoi…";
    const {error} = await sb.from("signalements").insert({joueur: ME.id, question: q.q.slice(0,300), message: t.slice(0,1000)});
    if (error) { b.disabled = false; info.textContent = "L’envoi n’a pas marché. Réessaie dans un instant."; return; }
    info.textContent = "Merci ! Ton signalement a bien été envoyé."; b.remove();
  };
}

/* ---------- Écran administrateur ---------- */
const ADM = {tab:"vue", j:null, s:null, g:null, err:"", q:"", ag:"Toutes", busy:false};
const fmtDate = d => d ? new Date(d).toLocaleDateString("fr-FR", {day:"numeric", month:"short", year:"numeric"}) : "—";

async function admLoad(){
  ADM.busy = true; ADM.err = ""; admDraw();
  try {
    const [j, s, g] = await Promise.all([
      sb.rpc("admin_joueurs"),
      sb.rpc("admin_stats_questions"),
      sb.from("signalements").select("id,question,message,traite,cree").order("cree", {ascending:false}).limit(300)
    ]);
    if (j.error || s.error || g.error) ADM.err = "Une partie des données n’a pas pu être chargée. Réessaie dans un instant.";
    ADM.j = j.data || []; ADM.s = s.data || []; ADM.g = g.data || [];
  } catch(e) { ADM.err = "Chargement impossible. Vérifie ta connexion et réessaie."; }
  ADM.busy = false; admDraw();
}

function admin(){
  stopTimer(); onLB = null; CUR = null;
  if (!ME || !ME.admin) { map("jeu"); return; }
  $app.innerHTML = `
  <div class="topbar">
    <button class="icon-btn" id="back" aria-label="Retour">←</button>
    <h2>Administration</h2>
    <button class="icon-btn" id="admReload" aria-label="Actualiser">↻</button>
  </div>
  <div class="chips" style="margin-bottom:14px" role="group" aria-label="Rubriques">
    ${[["vue","Vue d’ensemble"],["joueurs","Joueurs"],["questions","Questions ratées"],["signalements","Signalements"]].map(([k,l])=>`<button class="chip" data-t="${k}" aria-pressed="${ADM.tab===k}">${l}</button>`).join("")}
  </div>
  <div id="admBody"></div>`;
  document.getElementById("back").onclick = () => map("jeu");
  document.getElementById("admReload").onclick = admLoad;
  $app.querySelectorAll(".chip[data-t]").forEach(b => b.onclick = () => {
    ADM.tab = b.dataset.t;
    $app.querySelectorAll(".chip[data-t]").forEach(c => c.setAttribute("aria-pressed", c.dataset.t === ADM.tab));
    admDraw();
  });
  window.scrollTo(0,0);
  if (ADM.j === null) admLoad(); else admDraw();
}

function admDraw(){
  const box = document.getElementById("admBody"); if (!box) return;
  if (ADM.j === null) { box.innerHTML = `<div class="note">Chargement…</div>`; return; }
  let h = ADM.err ? `<div class="note" style="margin-bottom:12px">${esc(ADM.err)}</div>` : "";
  if (ADM.tab === "vue") h += admVue();
  else if (ADM.tab === "joueurs") h += admJoueurs();
  else if (ADM.tab === "questions") h += admQuestions();
  else h += admSignalements();
  box.innerHTML = h;
  admBind();
}

function admVue(){
  const J = ADM.j, now = Date.now(), d7 = 7*24*3600*1000;
  const actifs = J.filter(r => r.maj && now - new Date(r.maj).getTime() < d7).length;
  const certs = J.filter(r => r.certifie).length;
  const ouverts = (ADM.g||[]).filter(r => !r.traite).length;
  const rows = AGENCES.map(a => {
    const L = J.filter(r => r.agence === a);
    const moy = L.length ? Math.round(L.reduce((s,r)=>s+(r.total||0),0) / L.length) : 0;
    return {a, n:L.length, moy, c:L.filter(r=>r.certifie).length};
  });
  const sansAg = J.filter(r => !AGENCES.includes(r.agence)).length;
  return `
  <div class="kpis">
    <div class="kpi"><b>${J.length}</b><span>comptes créés</span></div>
    <div class="kpi"><b>${actifs}</b><span>joueurs actifs sur 7 jours</span></div>
    <div class="kpi"><b>${certs}</b><span>certificats obtenus</span></div>
    <div class="kpi"><b>${ouverts}</b><span>signalements à traiter</span></div>
  </div>
  <div class="card"><h3>Par agence</h3><div class="scroll-x">
    <table class="atable"><thead><tr><th>Agence</th><th class="n">Joueurs</th><th class="n">Points moyens</th><th class="n">Certifiés</th></tr></thead>
    <tbody>${rows.map(r=>`<tr><td>${esc(r.a)}</td><td class="n">${r.n}</td><td class="n">${fmt(r.moy)}</td><td class="n">${r.c}</td></tr>`).join("")}
    ${sansAg ? `<tr><td>Sans agence</td><td class="n">${sansAg}</td><td class="n">—</td><td class="n">—</td></tr>` : ""}</tbody></table>
  </div></div>`;
}

function admJoueurs(){
  const q = ADM.q.toLowerCase();
  const L = ADM.j.filter(r => (ADM.ag === "Toutes" || r.agence === ADM.ag) &&
    (!q || (r.prenom||"").toLowerCase().includes(q) || (r.nom||"").toLowerCase().includes(q) || (r.email||"").toLowerCase().includes(q)));
  return `
  <input class="search" id="admQ" type="search" placeholder="Rechercher un nom, un prénom ou un e-mail" value="${esc(ADM.q)}" aria-label="Rechercher un joueur">
  <div class="chips" style="margin-bottom:12px" role="group" aria-label="Filtrer par agence">
    ${["Toutes"].concat(AGENCES).map(a=>`<button class="chip" data-ag="${a}" aria-pressed="${ADM.ag===a}">${a}</button>`).join("")}
  </div>
  <button class="btn btn-sec" id="admCsv" style="margin-bottom:12px">Exporter la liste pour Excel (${L.length})</button>
  ${L.length ? L.map(r => `
    <div class="arow">
      <div class="top"><div><b>${esc([r.prenom, r.nom].filter(Boolean).join(" ") || "Sans nom")}${r.certifie ? " 🎓" : ""}</b><small>${esc(r.email || "")}</small></div>
      <div style="text-align:right"><b style="color:var(--terra)">${fmt(r.total)} pts</b><small>${Number(r.etoiles)||0} ★</small></div></div>
      <small>${esc(r.agence || "Sans agence")} · inscrit le ${fmtDate(r.inscrit)} · dernière connexion ${fmtDate(r.derniere_connexion)}</small>
      ${r.id !== ME.id ? `<div class="acts"><button class="linkbtn danger" data-del="${esc(r.id)}">Supprimer ce compte</button></div>` : `<div class="acts"><span class="tag-ok">C’est toi</span></div>`}
    </div>`).join("") : `<div class="note">Aucun joueur ne correspond.</div>`}`;
}

function admQuestions(){
  const L = (ADM.s||[]).filter(r => Number(r.total) >= 3)
    .map(r => Object.assign({}, r, {p: Math.round(100*Number(r.ratees)/Number(r.total))}))
    .sort((a,b) => b.p - a.p || b.total - a.total).slice(0, 40);
  return `<p class="small" style="margin:0 0 12px">Questions jouées au moins 3 fois, de la plus ratée à la moins ratée. C’est la liste des notions à retravailler en formation.</p>
  ${L.length ? L.map(r => `
    <div class="arow"><div class="top"><b style="font-weight:600">${esc(r.question)}</b><span class="pct">${r.p} %</span></div>
    <small>${esc(nomFam(r.famille))} · niveau ${r.niveau === NIV_BONUS ? "bonus" : r.niveau === NIV_EXPERT ? "experts" : r.niveau} · ${r.ratees} ratées sur ${r.total} réponses</small></div>`).join("")
  : `<div class="note">Pas encore assez de réponses. Les statistiques apparaîtront dès que les joueurs auront fait quelques parties.</div>`}`;
}

function admSignalements(){
  const L = ADM.g || [];
  return L.length ? L.map(r => `
    <div class="arow" style="${r.traite ? "opacity:.6" : ""}">
      <div class="top"><b style="font-weight:600">${esc(r.message)}</b>${r.traite ? `<span class="tag-ok">Traité</span>` : ""}</div>
      <small>Question : « ${esc(r.question)} » · ${fmtDate(r.cree)}</small>
      <div class="acts">
        ${r.traite ? "" : `<button class="linkbtn" data-done="${r.id}">Marquer comme traité</button>`}
        <button class="linkbtn danger" data-sdel="${r.id}">Supprimer</button>
      </div>
    </div>`).join("") : `<div class="note">Aucun signalement pour l’instant.</div>`;
}

function admBind(){
  const q = document.getElementById("admQ");
  if (q) q.oninput = () => { ADM.q = q.value; const pos = q.selectionStart; admDraw(); const n = document.getElementById("admQ"); n.focus(); n.setSelectionRange(pos, pos); };
  document.querySelectorAll("[data-ag]").forEach(b => b.onclick = () => { ADM.ag = b.dataset.ag; admDraw(); });
  const csv = document.getElementById("admCsv"); if (csv) csv.onclick = admExport;
  document.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
    const r = ADM.j.find(x => x.id === b.dataset.del); if (!r) return;
    if (!confirm(`Supprimer définitivement le compte de ${[r.prenom, r.nom].filter(Boolean).join(" ") || "ce joueur"} (${r.email}) ?\n\nSes scores, sa progression et ses réponses seront effacés. Cette action est irréversible.`)) return;
    b.disabled = true;
    const {error} = await sb.rpc("admin_supprimer_compte", {cible: r.id});
    if (error) { b.disabled = false; alert("La suppression n’a pas marché. Réessaie dans un instant."); return; }
    ADM.j = ADM.j.filter(x => x.id !== r.id); admDraw();
  });
  document.querySelectorAll("[data-done]").forEach(b => b.onclick = async () => {
    b.disabled = true;
    const id = Number(b.dataset.done);
    const {error} = await sb.from("signalements").update({traite:true}).eq("id", id);
    if (error) { b.disabled = false; alert("La mise à jour n’a pas marché."); return; }
    const r = ADM.g.find(x => x.id === id); if (r) r.traite = true; admDraw();
  });
  document.querySelectorAll("[data-sdel]").forEach(b => b.onclick = async () => {
    if (!confirm("Supprimer définitivement ce signalement ?")) return;
    b.disabled = true;
    const id = Number(b.dataset.sdel);
    const {error} = await sb.from("signalements").delete().eq("id", id);
    if (error) { b.disabled = false; alert("La suppression n’a pas marché."); return; }
    ADM.g = ADM.g.filter(x => x.id !== id); admDraw();
  });
}

function admExport(){
  const q = ADM.q.toLowerCase();
  const L = ADM.j.filter(r => (ADM.ag === "Toutes" || r.agence === ADM.ag) &&
    (!q || (r.prenom||"").toLowerCase().includes(q) || (r.nom||"").toLowerCase().includes(q) || (r.email||"").toLowerCase().includes(q)));
  const cell = v => { const s = String(v == null ? "" : v); return /[;"\n]/.test(s) ? `"${s.replace(/"/g,'""')}"` : s; };
  const head = ["Nom","Prénom","E-mail","Agence","Points","Étoiles","Certifié","Inscrit le","Dernière connexion"];
  const lines = [head.join(";")].concat(L.map(r => [r.nom, r.prenom, r.email, r.agence, r.total, r.etoiles, r.certifie ? "oui" : "non", fmtDate(r.inscrit), fmtDate(r.derniere_connexion)].map(cell).join(";")));
  const blob = new Blob(["\ufeff" + lines.join("\r\n")], {type:"text/csv;charset=utf-8"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `joueurs-quiz-${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
