/* ---------- Révision espacée, séries de jours, récap e-mail, tableau agence × panneau ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .jourcard{display:flex;align-items:center;gap:14px;width:100%;text-align:left;border-radius:20px;padding:16px;margin:0 0 18px;background:var(--surface);border:2px solid #F08A2B;box-shadow:0 4px 0 #F0B37A}
  .jourcard .ico{flex:none;width:56px;height:56px;border-radius:16px;background:#FCD415;display:grid;place-items:center;font-size:28px}
  .jourcard h3{font-size:17px;font-weight:800;margin:0}
  .jourcard p{margin:2px 0 0;font-size:13px;color:var(--muted)}
  .jourcard .go{flex:none;background:#F08A2B;color:#fff;font-weight:800;border-radius:999px;padding:8px 14px;font-size:14px}
  .jourcard.fait{border-color:var(--sauge);box-shadow:0 4px 0 var(--ok-bg)}
  .jourcard.fait .go{background:var(--sauge)}
  .hm{border-collapse:separate;border-spacing:4px;font-size:13px;min-width:100%}
  .hm th{font-size:11px;font-weight:700;color:var(--muted);padding:4px;text-align:center;vertical-align:bottom;max-width:90px}
  .hm th.ag{text-align:left;font-size:13px;color:var(--text)}
  .hm td{text-align:center;border-radius:8px;padding:8px 4px;font-weight:800;min-width:52px}
  .hm .v{background:#E3EFEF;color:#2F6B6B}.hm .o{background:#FBE7C8;color:#8A5200}.hm .r{background:#FBE3E4;color:#B3121F}.hm .n{background:var(--surface);color:var(--muted);font-weight:600}
  .legend{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--muted);margin:10px 0}
  .legend span{display:inline-flex;align-items:center;gap:6px}
  .legend i{width:14px;height:14px;border-radius:4px;display:inline-block}
  .switch-row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:12px 0 4px;font-size:14px}
  .switch-row input{width:22px;height:22px;accent-color:#C77660;flex:none}`;
  document.head.appendChild(st);
})();

/* ---------- Révision espacée (boîtes de Leitner) ---------- */
const INTERVALLES = [1, 2, 4, 7, 15, 30];
const jourISO = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const plusJours = n => { const d = new Date(); d.setDate(d.getDate() + n); return jourISO(d); };
const qid = q => { let h = 5381; for (let i = 0; i < q.q.length; i++) h = ((h << 5) + h + q.q.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const QBYID = {}; Q.forEach(q => { QBYID[qid(q)] = q; });
if (!S.rev) S.rev = {};
if (!S.serie) S.serie = {last: "", n: 0, best: 0};

function srsMaj(q, ok){
  const id = qid(q), r = S.rev[id];
  if (!ok) S.rev[id] = {b: 0, d: plusJours(1)};
  else if (r) {
    const b = r.b + 1;
    if (b >= INTERVALLES.length) delete S.rev[id];
    else S.rev[id] = {b, d: plusJours(INTERVALLES[b])};
  }
  save();
}
const aRevoir = () => Object.keys(S.rev).filter(id => QBYID[id] && S.rev[id].d <= jourISO());
const faitAujourdhui = () => S.serie.last === jourISO();
const serieActive = () => (S.serie.last === jourISO() || S.serie.last === plusJours(-1)) ? S.serie.n : 0;

const _aPR = window.answer;
window.answer = function(k){
  const q = G && G.qs ? G.qs[G.i] : null, avant = G ? {ok: G.ok, done: G.done} : null;
  _aPR(k);
  if (q && avant && !avant.done && G && G.done) srsMaj(q, G.ok > avant.ok);
};

/* Synchronisation entre appareils */
const _mPR = mergeRemote;
mergeRemote = function(r){
  _mPR(r);
  if (r.rev) Object.entries(r.rev).forEach(([id, v]) => { const l = S.rev[id]; if (!l || v.d > l.d) S.rev[id] = v; });
  if (r.serie && r.serie.last && (!S.serie.last || r.serie.last > S.serie.last)) S.serie = r.serie;
  if (r.jour && r.jour.d === jourISO() && !(S.jour && S.jour.d === r.jour.d)) S.jour = r.jour;
};

/* ---------- Les questions du jour ---------- */
function questionsDuJour(){
  const due = aRevoir().sort((a, b) => S.rev[a].d.localeCompare(S.rev[b].d)).slice(0, 5).map(id => QBYID[id]);
  const reste = shuffle(Q.filter(q => !due.includes(q))).slice(0, 5 - due.length);
  return {qs: shuffle(due.concat(reste)), nbRevue: due.length};
}
/* Le tirage du jour est fait une seule fois : quitter et revenir redonne les mêmes questions */
function tirageDuJour(){
  const j = S.jour;
  if (j && j.d === jourISO() && Array.isArray(j.ids)) {
    const qs = j.ids.map(id => QBYID[id]).filter(Boolean);
    if (qs.length) return {qs, nbRevue: j.rev || 0, repris: true};
  }
  const t = questionsDuJour();
  S.jour = {d: jourISO(), ids: t.qs.map(qid), rev: t.nbRevue}; save();
  return t;
}
function jourPartir(t, entrainement){
  ACAD.inMod = false;
  G = {n:1, mode:"jour", jour:true, entrainement: !!entrainement, nbRevue: t.nbRevue, qs: t.qs, i:0, score:0, streak:0, maxStreak:0, ok:0, times:[], wrong:[]};
  question();
}
/* Seul le premier passage de la journée compte : ensuite, c’est de l’entraînement, et on le dit avant de commencer */
function lancerJour(){
  if (faitAujourdhui()) {
    const n = serieActive();
    openSheet(`<h3>Déjà fait aujourd’hui ✓</h3>
      <p>Ton premier passage a compté${n ? ` : série de <b>${n} jour${n > 1 ? "s" : ""}</b>` : ""}.</p>
      <p>Tu peux rejouer pour t’entraîner, avec d’autres questions. <b>Ces parties ne comptent pas</b> dans tes questions du jour ni dans ta série.</p>
      <button class="btn btn-main" id="jourEntr" style="margin-top:14px">M’entraîner quand même</button>`, "Questions du jour déjà faites");
    document.getElementById("jourEntr").onclick = () => { closeSheet(); jourPartir(questionsDuJour(), true); };
    return;
  }
  const t = tirageDuJour();
  if (t.repris) {
    openSheet(`<h3>Tu reprends tes questions du jour</h3>
      <p>Tu les avais commencées sans les finir. Ce sont <b>les mêmes questions</b> : c’est ce premier tirage qui compte, et ta série est validée quand tu vas au bout.</p>
      <button class="btn btn-main" id="jourRep" style="margin-top:14px">Reprendre</button>`, "Reprendre les questions du jour");
    document.getElementById("jourRep").onclick = () => { closeSheet(); jourPartir(t); };
    return;
  }
  jourPartir(t);
}
const _qPR = window.question;
window.question = function(){
  _qPR();
  if (G && G.jour) { const p = $app.querySelector(".hud .pill"); if (p) p.textContent = G.entrainement ? "Entraînement · ne compte pas" : "🔥 Questions du jour"; }
};
const _ePR = window.end;
window.end = function(){ if (G && G.jour) return finJour(); return _ePR(); };

function finJour(){
  const deja = faitAujourdhui();
  if (!deja) {
    S.serie.n = S.serie.last === plusJours(-1) ? S.serie.n + 1 : 1;
    S.serie.last = jourISO();
    S.serie.best = Math.max(S.serie.best || 0, S.serie.n);
  }
  save(); pushScore();
  const n = S.serie.n, restants = aRevoir().length, wrong = G.wrong.slice(), ok = G.ok, tot = G.qs.length, rev = G.nbRevue;
  $app.innerHTML = `<section class="end">
    <div style="font-size:64px">🔥</div>
    <h2 style="font-size:26px;font-weight:800">${deja ? "Révision en plus !" : n > 1 ? `${n} jours d’affilée !` : "Série lancée !"}</h2>
    <p class="sub">${ok}/${tot} bonnes réponses${rev ? ` · ${rev} question${rev > 1 ? "s" : ""} revue${rev > 1 ? "s" : ""}` : ""}</p>
    <p class="small" style="margin:12px 0 20px">${restants ? `Encore ${restants} question${restants > 1 ? "s" : ""} à revoir : elles reviendront les prochains jours.` : "Tu es à jour dans tes révisions."} ${deja ? "Ton premier passage du jour a déjà compté : celui-ci ne change pas ta série." : "Reviens demain pour garder ta série."}</p>
    <div class="stack">
      <button class="btn btn-main" id="jAcad">Retour à l’académie</button>
      ${wrong.length ? `<button class="btn btn-sec" id="jErr">Revoir mes erreurs</button>` : ""}
    </div></section>`;
  document.getElementById("jAcad").onclick = () => academie();
  const je = document.getElementById("jErr"); if (je) je.onclick = () => start(1, "erreurs", wrong);
  window.scrollTo(0,0);
  if (!deja && n > 1 && typeof bienJoue === "function") setTimeout(() => bienJoue(0, n >= 7 ? "Brillant" : "Bien joué", `Série de ${n} jours`), 300);
}

/* ---------- Carte dans l’académie ---------- */
const _acadPR = academie;
academie = function(){
  _acadPR();
  const before = document.getElementById("defiGo"); if (!before) return;
  const fait = faitAujourdhui(), due = aRevoir().length, n = serieActive();
  before.insertAdjacentHTML("beforebegin", `<button class="jourcard${fait ? " fait" : ""}" id="jourGo">
    <span class="ico" aria-hidden="true">🔥</span>
    <span style="flex:1;min-width:0"><h3>Questions du jour</h3>
    <p>${fait ? `Fait aujourd’hui ✓ · série de ${n} jour${n > 1 ? "s" : ""}` : `${due ? `${due} question${due > 1 ? "s" : ""} à revoir` : "5 questions"} · 2 minutes${n ? ` · série de ${n} 🔥` : ""}`}</p></span>
    <span class="go">${fait ? "Encore" : "Jouer"}</span></button>`);
  document.getElementById("jourGo").onclick = lancerJour;
};

/* ---------- Récap du lundi : désabonnement dans Mes trophées ---------- */
const _profPR = window.profile;
window.profile = function(){
  _profPR();
  if (!sb || !ME) return;
  const card = document.getElementById("priv2"); if (!card) return;
  card.insertAdjacentHTML("beforebegin", `<label class="switch-row"><span>📬 Recevoir le récap du lundi par e-mail</span><input type="checkbox" id="mailOk" checked></label>`);
  const cb = document.getElementById("mailOk");
  sb.from("joueurs").select("emails").eq("id", ME.id).maybeSingle().then(({data}) => { if (data && cb) cb.checked = data.emails !== false; });
  cb.onchange = async () => { await sb.from("joueurs").update({emails: cb.checked}).eq("id", ME.id); };
};
const _privPR = privacy;
privacy = function(){
  _privPR();
  const close = document.getElementById("closeSheet");
  if (close) close.insertAdjacentHTML("beforebegin", `<h3>Le récap du lundi</h3><p>Si tu as un compte, tu reçois chaque lundi un e-mail avec tes questions à revoir, ta série et le classement de ton agence. Tu peux le désactiver à tout moment dans Mes trophées.</p><div style="height:12px"></div>`);
};

/* ---------- Admin : tableau agence × panneau ---------- */
const HM = {data: null};
const _adminPR = admin;
admin = function(){
  _adminPR();
  const chips = $app.querySelector(".chips[aria-label='Rubriques']"); if (!chips || document.getElementById("chipCarte")) return;
  chips.insertAdjacentHTML("beforeend", `<button class="chip" id="chipCarte" data-t2="carte" aria-pressed="${ADM.tab === "carte"}">Agences × panneaux</button>`);
  const c = document.getElementById("chipCarte");
  c.onclick = () => {
    ADM.tab = "carte";
    $app.querySelectorAll(".chip[data-t]").forEach(x => x.setAttribute("aria-pressed", "false"));
    c.setAttribute("aria-pressed", "true");
    admDraw();
  };
  $app.querySelectorAll(".chip[data-t]").forEach(x => x.addEventListener("click", () => c.setAttribute("aria-pressed", "false")));
  if (ADM.tab === "carte") admDraw();
};
const _admDrawPR = admDraw;
admDraw = function(){
  if (ADM.tab !== "carte") return _admDrawPR();
  const box = document.getElementById("admBody"); if (!box) return;
  if (!HM.data) {
    box.innerHTML = `<div class="note">Chargement…</div>`;
    sb.rpc("admin_stats_agences").then(({data, error}) => { HM.data = error ? [] : (data || []); if (ADM.tab === "carte") admDraw(); });
    return;
  }
  const ags = AGENCES.filter(a => HM.data.some(r => r.agence === a)), fams = Object.keys(FAM).filter(f => HM.data.some(r => r.famille === f));
  if (!ags.length || !fams.length) { box.innerHTML = `<div class="note">Pas encore assez de réponses. Le tableau se remplira au fil des parties.</div>`; return; }
  const cell = (a, f) => {
    const r = HM.data.find(x => x.agence === a && x.famille === f);
    if (!r || Number(r.total) < 3) return `<td class="n">—</td>`;
    const p = Math.round(100 * (Number(r.total) - Number(r.ratees)) / Number(r.total));
    return `<td class="${p >= 70 ? "v" : p >= 50 ? "o" : "r"}" title="${esc(a)} · ${esc(FAM[f])} : ${r.total} réponses">${p} %</td>`;
  };
  box.innerHTML = `<p class="small" style="margin:0 0 10px">Taux de bonnes réponses par agence et par panneau. Une case rouge, c’est un sujet à retravailler, par exemple en quiz en salle.</p>
    <div class="legend"><span><i style="background:#E3EFEF"></i>70 % et plus</span><span><i style="background:#FBE7C8"></i>50 à 69 %</span><span><i style="background:#FBE3E4"></i>moins de 50 %</span><span><i style="background:var(--surface)"></i>moins de 3 réponses</span></div>
    <div class="scroll-x"><table class="hm"><thead><tr><th></th>${fams.map(f => `<th>${esc(FAM[f])}</th>`).join("")}</tr></thead>
    <tbody>${ags.map(a => `<tr><th class="ag">${esc(a)}</th>${fams.map(f => cell(a, f)).join("")}</tr>`).join("")}</tbody></table></div>`;
};
const _admLoadPR = admLoad;
admLoad = async function(){ HM.data = null; return _admLoadPR(); };

if (document.querySelector(".fams") && typeof academie === "function") academie();
