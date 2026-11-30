/* ---------- Tableau de bord de l’administrateur (maquette « Tableau de bord admin ») ----------
   Remplace la « Vue d’ensemble » de l’écran Administration : chiffres clés avec évolution, joueurs actifs par semaine,
   agences, questions les plus ratées, collègues à relancer (e-mail, une fois par semaine au plus), export pour Excel. */
const TB = {jours: 30, data: null, charge: null, err: ""};

(function(){
  const st = document.createElement("style");
  st.textContent = `
  .tb-haut{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px}
  .tb-periode{display:inline-flex;background:var(--surface);border-radius:14px;padding:4px;gap:4px;flex-wrap:wrap}
  .tb-periode button{border:0;background:none;border-radius:10px;padding:7px 14px;font:700 14px Jost,system-ui,sans-serif;color:var(--text);cursor:pointer}
  .tb-periode button[aria-pressed="true"]{background:#1D1D1B;color:#FDD400}
  .tb-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}
  .tb-kpi{background:var(--surface);border-radius:20px;padding:14px 16px;display:flex;flex-direction:column;gap:3px}
  .tb-kpi small{font-size:13px;font-weight:700;color:var(--muted)}
  .tb-kpi b{font-size:30px;font-weight:800;line-height:1.05}
  .tb-kpi b span{font-size:16px;color:var(--muted)}
  .tb-kpi .ev{font-size:13px;font-weight:700}
  .tb-up{color:#2F6B6B}.tb-down{color:#B3121F}.tb-eq{color:var(--muted)}
  .tb-grille{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:16px}
  .tb-carte{background:var(--surface);border-radius:22px;padding:16px 18px;min-width:0}
  .tb-carte h3{margin:0 0 10px;font-size:17px;display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}
  .tb-carte h3 small{font-size:13px;color:var(--muted);font-weight:700}
  .tb-table{width:100%;border-collapse:collapse;font-size:14px}
  .tb-table th{text-align:left;font-size:12px;letter-spacing:.5px;text-transform:uppercase;color:var(--muted);font-weight:700;padding:0 8px 8px 0}
  .tb-table td{padding:9px 8px 9px 0;border-top:1px solid var(--line);vertical-align:middle}
  .tb-barre{height:8px;border-radius:4px;background:var(--line);overflow:hidden;width:90px;display:inline-block;vertical-align:middle;margin-right:8px}
  .tb-barre i{display:block;height:100%;border-radius:4px}
  .tb-pill{display:inline-block;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:800}
  .tb-btn{display:inline-flex;align-items:center;gap:6px;border:2px solid var(--line);background:var(--surface);border-radius:12px;padding:5px 11px;font:700 13px Jost,system-ui,sans-serif;color:var(--text);cursor:pointer;white-space:nowrap}
  .tb-btn[disabled]{opacity:.5;cursor:default}
  .tb-vide{color:var(--muted);font-size:14px;margin:4px 0}`;
  document.head.appendChild(st);
})();

async function tbCharger(){
  const j = TB.jours; TB.charge = j; TB.err = "";
  try {
    const {data, error} = await sb.rpc("admin_tableau_bord", {p_jours: j});
    if (TB.charge !== j) return;
    if (error) { TB.err = "Le tableau de bord n’a pas pu être chargé. Réessaie dans un instant."; TB.data = null; }
    else TB.data = data;
  } catch(e) { TB.err = "Chargement impossible. Vérifie ta connexion et réessaie."; TB.data = null; }
  TB.charge = "fait";
  if (ADM.tab === "vue") admDraw();
}

const tbEvol = (n, avant, suffixe) => {
  if (TB.jours >= 3650) return "";
  if (!avant && !n) return `<span class="ev tb-eq">–</span>`;
  const d = n - avant;
  if (d === 0) return `<span class="ev tb-eq">= avant</span>`;
  return `<span class="ev ${d > 0 ? "tb-up" : "tb-down"}" title="Par rapport à la période précédente">${d > 0 ? "▲ +" : "▼ "}${fmt(d)}${suffixe || ""} vs avant</span>`;
};
const tbTaux = (b, t) => t ? Math.round(b * 100 / t) : 0;
const tbDepuis = d => { if (!d) return "jamais joué"; const j = Math.floor((Date.now() - new Date(d).getTime()) / 864e5); return `il y a ${j} j`; };
const tbRelanceRecente = r => r.relance && Date.now() - new Date(r.relance).getTime() < 7 * 864e5;

function tbGraphique(semaines){
  const max = Math.max(4, ...semaines.map(s => s.n));
  const H = 130, W = 64, x0 = 34;
  const bars = semaines.map((s, i) => {
    const h = Math.round(s.n / max * H), x = x0 + 14 + i * W, y = 150 - h, der = i === semaines.length - 1;
    return `<rect x="${x}" y="${y}" width="38" height="${Math.max(h, 2)}" rx="7" fill="${der ? "#C77660" : i >= semaines.length - 3 ? "#D9A493" : "#E6C9BE"}"></rect>
      ${s.n ? `<text x="${x + 19}" y="${y - 6}" text-anchor="middle" font-weight="800" fill="currentColor">${s.n}</text>` : ""}
      <text x="${x + 19}" y="168" text-anchor="middle">S${esc(s.s)}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${x0 + 14 + semaines.length * W} 176" width="100%" height="176" role="img" aria-label="Joueurs actifs par semaine sur les 8 dernières semaines" style="color:var(--text)">
    <g font-family="Jost, sans-serif" font-size="12" fill="#5C534D"><line x1="${x0}" y1="150" x2="${x0 + 14 + semaines.length * W}" y2="150" stroke="#E6DCD3"></line>${bars}</g></svg>`;
}

const _admVueAncienne = admVue;
admVue = function(){
  if (TB.charge === null || (TB.charge === "fait" && TB.data && TB.data.jours !== (TB.jours >= 3650 ? 3650 : TB.jours))) tbCharger();
  const periode = `<div class="tb-haut"><div class="tb-periode" role="group" aria-label="Période">${[[7, "7 jours"], [30, "30 jours"], [3650, "Depuis le début"]].map(([j, l]) => `<button data-tbj="${j}" aria-pressed="${TB.jours === j}">${l}</button>`).join("")}</div>
    <button class="tb-btn" id="tbExport">⬇ Exporter (Excel)</button></div>`;
  if (TB.charge !== "fait") return periode + `<div class="note">Chargement du tableau de bord…</div>`;
  const D = TB.data;
  if (TB.err || !D) return periode + `<div class="note" style="margin-bottom:12px">${esc(TB.err || "Le tableau de bord n’a pas de données pour l’instant.")} Voici la vue simplifiée.</div>` + _admVueAncienne();
  const ouverts = (ADM.g || []).filter(r => !r.traite).length;
  const taux = tbTaux(D.bonnes, D.reponses), tauxAvant = tbTaux(D.bonnes_avant, D.reponses_avant);
  const agences = D.agences || [];
  const couleur = p => p >= 75 ? "#2F6B6B" : p >= 50 ? "#5F9595" : p >= 30 ? "#F49910" : "#DE1729";
  const relancables = (D.inactifs || []).filter(r => !tbRelanceRecente(r));
  return periode + `
  <div class="tb-kpis">
    <div class="tb-kpi"><small>Joueurs actifs</small><b>${D.actifs} <span>/ ${D.comptes}</span></b>${tbEvol(D.actifs, D.actifs_avant)}</div>
    <div class="tb-kpi"><small>Questions répondues</small><b>${fmt(D.reponses)}</b>${tbEvol(D.reponses, D.reponses_avant)}</div>
    <div class="tb-kpi"><small>Bonnes réponses</small><b>${taux} %</b>${D.reponses_avant ? tbEvol(taux, tauxAvant, " pts") : ""}</div>
    <div class="tb-kpi"><small>Certificats obtenus</small><b>${D.certifies}</b><span class="ev tb-eq">au total</span></div>
    <div class="tb-kpi"><small>Inactifs (14 j)</small><b>${(D.inactifs || []).length}</b><span class="ev ${(D.inactifs || []).length ? "tb-down" : "tb-up"}">${(D.inactifs || []).length ? "à relancer" : "tout le monde joue"}</span></div>
    ${ouverts ? `<div class="tb-kpi"><small>Signalements</small><b>${ouverts}</b><span class="ev tb-down">à traiter</span></div>` : ""}
  </div>
  <div class="tb-grille">
    <div class="tb-carte"><h3>Joueurs actifs par semaine</h3>${tbGraphique(D.semaines || [])}</div>
    <div class="tb-carte"><h3>Les agences <small>sur la période</small></h3>
      ${agences.length ? `<div class="scroll-x"><table class="tb-table"><thead><tr><th>Agence</th><th>Participation</th><th>Pts moyens</th><th>Certifiés</th></tr></thead><tbody>
      ${agences.map(a => { const p = tbTaux(a.actifs, a.comptes); return `<tr><td><b>${esc(a.agence)}</b></td><td><span class="tb-barre"><i style="width:${p}%;background:${couleur(p)}"></i></span>${a.actifs}/${a.comptes}</td><td>${fmt(a.pts)}</td><td>${a.certifies}</td></tr>`; }).join("")}
      </tbody></table></div>` : `<p class="tb-vide">Aucune agence renseignée pour l’instant.</p>`}
    </div>
    <div class="tb-carte"><h3>Les questions les plus ratées <small>à expliquer en réunion</small></h3>
      ${(D.ratees || []).length ? `<div class="scroll-x"><table class="tb-table"><thead><tr><th>Question</th><th>Réussite</th><th></th></tr></thead><tbody>
      ${D.ratees.map(q => `<tr><td>${esc(q.question)}<br><small style="color:var(--muted)">${esc(FAM[q.famille] || q.famille || "")} · ${q.total} réponses</small></td>
        <td><span class="tb-pill" style="background:${q.taux < 40 ? "#FBE3E4" : "#FDEBD3"};color:${q.taux < 40 ? "#B3121F" : "#9A5B00"}">${q.taux} %</span></td>
        <td>${FICHES[q.famille] ? `<button class="tb-btn" data-tbfiche="${esc(q.famille)}">Voir la fiche</button>` : ""}</td></tr>`).join("")}
      </tbody></table></div>` : `<p class="tb-vide">Pas encore assez de réponses (il en faut au moins 3 par question).</p>`}
    </div>
    <div class="tb-carte"><h3>À relancer <small>pas joué depuis 14 jours</small></h3>
      ${(D.inactifs || []).length ? `<div class="scroll-x"><table class="tb-table"><thead><tr><th>Collègue</th><th>Agence</th><th>Dernière partie</th><th></th></tr></thead><tbody>
      ${D.inactifs.slice(0, 8).map(r => `<tr><td>${esc([r.prenom, r.nom ? r.nom.trim().charAt(0).toUpperCase() + "." : ""].filter(Boolean).join(" "))}</td><td>${esc(r.agence || "—")}</td><td>${tbDepuis(r.derniere)}</td>
        <td>${tbRelanceRecente(r) ? `<small style="color:var(--muted)">relancé le ${fmtDate(r.relance)}</small>` : `<button class="tb-btn" data-tbrel="${esc(r.id)}">✉ Relancer</button>`}</td></tr>`).join("")}
      </tbody></table></div>
      ${D.inactifs.length > 8 ? `<p class="tb-vide">+ ${D.inactifs.length - 8} autre(s)</p>` : ""}
      ${relancables.length > 1 ? `<button class="tb-btn" id="tbRelTous" style="margin-top:8px">✉ Relancer tout le monde (${relancables.length})</button>` : ""}
      <p class="tb-vide" style="font-size:12px;margin-top:8px">Un petit e-mail amical de Bosco, au plus une fois par semaine pour chacun.</p>`
      : `<p class="tb-vide">Tout le monde a joué ces 14 derniers jours. Bravo !</p>`}
    </div>
  </div>`;
};

async function tbRelancer(ids, bouton){
  const qui = ids.length > 1 ? `${ids.length} collègues` : "ce collègue";
  if (!confirm(`Envoyer un e-mail de relance à ${qui} ?\n\nC’est un petit message amical de Bosco avec le lien de l’académie. Chacun ne peut être relancé qu’une fois par semaine.`)) return;
  if (bouton) bouton.disabled = true;
  try {
    const {data, error} = await sb.rpc("admin_relancer", {cibles: ids});
    if (error) throw error;
    alert(data ? `${data} e-mail(s) de relance envoyé(s).` : "Aucun e-mail envoyé : ces collègues ont déjà été relancés cette semaine.");
  } catch(e) { alert("L’envoi n’a pas marché. Réessaie dans un instant."); if (bouton) bouton.disabled = false; return; }
  TB.charge = null; admDraw();
}

function tbExport(){
  const D = TB.data; if (!D) return;
  const cell = v => { const s = String(v == null ? "" : v); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const L = [];
  const per = TB.jours >= 3650 ? "depuis le début" : `${TB.jours} derniers jours`;
  L.push([`Tableau de bord de l’académie B comme bois (${per}, au ${new Date().toLocaleDateString("fr-FR")})`]);
  L.push([]); L.push(["Chiffres clés"]);
  L.push(["Joueurs actifs", D.actifs, "sur", D.comptes]);
  L.push(["Questions répondues", D.reponses]);
  L.push(["Bonnes réponses (%)", tbTaux(D.bonnes, D.reponses)]);
  L.push(["Certificats obtenus", D.certifies]);
  L.push(["Inactifs depuis 14 jours", (D.inactifs || []).length]);
  L.push([]); L.push(["Agence", "Joueurs actifs", "Comptes", "Points moyens", "Certifiés"]);
  (D.agences || []).forEach(a => L.push([a.agence, a.actifs, a.comptes, a.pts, a.certifies]));
  L.push([]); L.push(["Question la plus ratée", "Famille", "Réponses", "Réussite (%)"]);
  (D.ratees || []).forEach(q => L.push([q.question, FAM[q.famille] || q.famille, q.total, q.taux]));
  L.push([]); L.push(["Semaine", "Joueurs actifs"]);
  (D.semaines || []).forEach(s => L.push(["S" + s.s, s.n]));
  const blob = new Blob(["\ufeff" + L.map(r => r.map(cell).join(";")).join("\r\n")], {type: "text/csv;charset=utf-8"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `tableau-de-bord-academie-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

const _admBindTb = admBind;
admBind = function(){
  _admBindTb();
  document.querySelectorAll("[data-tbj]").forEach(b => b.onclick = () => { TB.jours = +b.dataset.tbj; TB.charge = null; admDraw(); });
  const ex = document.getElementById("tbExport"); if (ex) ex.onclick = tbExport;
  document.querySelectorAll("[data-tbfiche]").forEach(b => b.onclick = () => openFiche(b.dataset.tbfiche));
  document.querySelectorAll("[data-tbrel]").forEach(b => b.onclick = () => tbRelancer([b.dataset.tbrel], b));
  const tous = document.getElementById("tbRelTous");
  if (tous) tous.onclick = () => tbRelancer(((TB.data && TB.data.inactifs) || []).filter(r => !tbRelanceRecente(r)).map(r => r.id), tous);
};

/* Le bouton « Actualiser » recharge aussi le tableau de bord ; l’onglet prend son nouveau nom */
const _admLoadTb = admLoad;
admLoad = async function(){ TB.charge = null; return _admLoadTb(); };
const _adminTb = admin;
admin = function(){
  _adminTb();
  const c = $app.querySelector('.chip[data-t="vue"]'); if (c) c.textContent = "Tableau de bord";
};
