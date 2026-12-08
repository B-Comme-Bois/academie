/* ---------- Duels en direct entre collègues ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .fam .fstate{flex-wrap:wrap;row-gap:8px}
  .duelcard{display:flex;align-items:center;gap:14px;width:100%;text-align:left;border-radius:20px;padding:16px;margin:0 0 18px;background:#1D1D1B;color:#F7F0EA;box-shadow:0 4px 0 #000;position:relative}
  .duelcard .ico{flex:none;width:56px;height:56px;border-radius:16px;background:#C77660;display:grid;place-items:center;font-size:28px}
  .duelcard h3{font-size:17px;font-weight:800;margin:0}
  .duelcard p{margin:2px 0 0;font-size:13px;color:#C9BEB7}
  .duelcard .go{flex:none;background:#FCD415;color:#1D1D1B;font-weight:800;border-radius:999px;padding:8px 14px;font-size:14px}
  .dbadge{position:absolute;top:-6px;right:-6px;min-width:24px;height:24px;border-radius:12px;background:#DE1729;color:#fff;font-size:13px;font-weight:800;display:grid;place-items:center;padding:0 6px}
  .dlist{display:flex;flex-direction:column;gap:8px}
  .drow{display:flex;align-items:center;gap:12px;background:var(--surface);border-radius:14px;padding:10px 12px}
  .drow .who{flex:1;min-width:0}
  .drow .who b{display:block;font-size:15px}
  .drow .who small{font-size:12px;color:var(--muted)}
  .drow .btn{width:auto;min-height:40px;padding:6px 14px;font-size:14px;flex:none}
  .dres{font-weight:800;font-size:13px;border-radius:999px;padding:3px 10px;flex:none}
  .dres.v{background:var(--ok-bg);color:var(--sauge)} .dres.d{background:var(--ko-bg);color:var(--rouge)} .dres.e{background:var(--surface2);color:var(--muted)}
  .dh{font-size:15px;font-weight:800;margin:20px 0 10px}
  .toast-duel{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:40;width:min(480px,calc(100% - 24px));background:#1D1D1B;color:#F7F0EA;border-radius:20px;padding:16px;box-shadow:0 12px 32px rgba(0,0,0,.35);animation:up .2s ease-out}
  .toast-duel b{display:block;font-size:16px;margin-bottom:10px}
  .toast-duel .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .toast-duel .btn{min-height:46px;font-size:15px}
  .vs{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;margin:18px 0}
  .vs .p{background:var(--surface);border-radius:18px;padding:16px 10px;text-align:center}
  .vs .p.win{outline:3px solid var(--jaune)}
  .vs .p b{display:block;font-size:15px}
  .vs .p .sc{font-size:30px;font-weight:800;color:var(--terra);margin:6px 0 2px}
  .vs .p small{font-size:12px;color:var(--muted)}
  .vs .x{font-weight:800;font-size:18px;color:var(--muted)}
  .count{font-size:96px;font-weight:800;color:var(--terra);text-align:center;margin:30px 0}
  .duel-live{display:flex;align-items:center;gap:10px;background:#1D1D1B;color:#F7F0EA;border-radius:12px;padding:8px 12px;font-size:13px;font-weight:600;margin-bottom:10px}
  .duel-live .bar{flex:1;height:6px;background:#3A3530;border-radius:3px;overflow:hidden}
  .duel-live .bar span{display:block;height:100%;background:#FCD415;transition:width .3s}
  .rv-list{display:flex;flex-direction:column;gap:12px;margin-top:14px}
  .rv-q{background:var(--surface);border-radius:16px;padding:14px;border-left:5px solid var(--sauge)}
  .rv-q.ko{border-left-color:var(--rouge)}
  .rv-q .num{font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--muted)}
  .rv-q .num b{color:var(--sauge)} .rv-q.ko .num b{color:var(--rouge)}
  .rv-q .qq{font-size:15px;font-weight:700;margin:4px 0 8px}
  .rv-q img{display:block;max-width:100%;max-height:160px;border-radius:10px;margin:0 0 8px}
  .rv-q .rp{font-size:14px;margin:2px 0}
  .rv-q .rp.ko{color:var(--rouge);text-decoration:line-through}
  .rv-q .rp.ok{color:var(--sauge);font-weight:700}
  .rv-q .xp{font-size:13px;color:var(--muted);margin-top:6px}
  .rv-q .rv-sig{margin-top:8px;font-size:13px}`;
  document.head.appendChild(st);
})();

const DUEL = {chan:null, live:null, cur:null, invites:[], players:null, opp:{i:0, score:0, fini:false}, screen:"", tick:null, toastFor:""};
const DUEL_INVITE_MS = 5 * 60000, DUEL_MAX_MS = 8 * 60000;
const rawShort = p => (p.prenom || "Anonyme") + (p.nom ? " " + p.nom.trim().charAt(0).toUpperCase() + "." : "");
const meShort = () => rawShort({prenom: S.name, nom: S.nom});
const isChal = d => ME && d.challenger === ME.id;
const oppName = d => isChal(d) ? d.o_nom : d.c_nom;
const duelUrl = () => location.origin + location.pathname;

function duelQs(seed){
  const rnd = seeded("duel-" + seed), idx = Q.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx.slice(0, 10).map(i => Q[i]);
}
function stopTick(){ if (DUEL.tick) clearInterval(DUEL.tick); DUEL.tick = null; }

/* ---------- Temps réel ---------- */
function duelSubscribe(){
  if (!sb || !ME || DUEL.chan) return;
  const h = p => duelEvent(p.new);
  DUEL.chan = sb.channel("duels-" + ME.id)
    .on("postgres_changes", {event:"*", schema:"public", table:"duels", filter:`opponent=eq.${ME.id}`}, h)
    .on("postgres_changes", {event:"*", schema:"public", table:"duels", filter:`challenger=eq.${ME.id}`}, h)
    .subscribe();
  loadInvites();
}
const _caD = checkAdmin;
checkAdmin = async function(){ await _caD(); duelSubscribe(); };

async function loadInvites(){
  if (!sb || !ME) return;
  const since = new Date(Date.now() - DUEL_INVITE_MS).toISOString();
  const {data} = await sb.from("duels").select("*").eq("opponent", ME.id).eq("status", "invite").gt("cree", since).order("cree", {ascending:false});
  DUEL.invites = data || [];
  updateDuelBadge();
  if (DUEL.invites[0]) showInviteToast(DUEL.invites[0]);
}
function duelEvent(d){
  if (!ME || !d || !d.id) return;
  if (d.status === "invite" && d.opponent === ME.id) {
    if (!DUEL.invites.find(x => x.id === d.id)) DUEL.invites.unshift(d);
    updateDuelBadge(); showInviteToast(d); return;
  }
  DUEL.invites = DUEL.invites.filter(x => x.id !== d.id || d.status === "invite");
  updateDuelBadge();
  if (DUEL.toastFor === d.id && d.status !== "invite") hideToast();
  if (DUEL.cur && DUEL.cur.id === d.id) { DUEL.cur = d; duelRefresh(); }
}
function updateDuelBadge(){
  const b = document.getElementById("duelBadge"); if (!b) return;
  const n = DUEL.invites.filter(x => Date.now() - new Date(x.cree).getTime() < DUEL_INVITE_MS).length;
  b.textContent = n; b.style.display = n ? "grid" : "none";
}

/* ---------- Invitation reçue ---------- */
function hideToast(){ const t = document.getElementById("duelToast"); if (t) t.remove(); DUEL.toastFor = ""; }
function showInviteToast(d){
  if (Date.now() - new Date(d.cree).getTime() > DUEL_INVITE_MS) return;
  if (G && !G.done && $app.querySelector(".answers")) return;
  hideToast(); DUEL.toastFor = d.id;
  const t = document.createElement("div"); t.className = "toast-duel"; t.id = "duelToast"; t.setAttribute("role", "alertdialog");
  t.innerHTML = `<b>⚔️ ${esc(d.c_nom || "Un collègue")} te défie en duel !</b>
    <div class="row2"><button class="btn btn-sec" id="dRef">Refuser</button><button class="btn btn-jaune" id="dAcc">Accepter</button></div>`;
  document.body.appendChild(t);
  document.getElementById("dRef").onclick = () => repondre(d, false);
  document.getElementById("dAcc").onclick = () => repondre(d, true);
}
async function repondre(d, ok){
  hideToast();
  const {data, error} = await sb.rpc("duel_repondre", {d: d.id, accepter: ok});
  DUEL.invites = DUEL.invites.filter(x => x.id !== d.id); updateDuelBadge();
  if (error) { alert("Cette invitation a expiré."); return; }
  if (ok) { DUEL.cur = data; duelCountdown(); }
}

/* ---------- Écran Duels ---------- */
async function duelHub(){
  stopTimer(); stopTick(); onLB = null; CUR = null; DUEL.screen = "hub";
  $app.innerHTML = `
  <div class="topbar"><button class="icon-btn" id="back" aria-label="Retour">←</button><h2>Duels en direct</h2></div>
  <div id="dBody"><div class="note">Chargement…</div></div>`;
  document.getElementById("back").onclick = () => academie();
  window.scrollTo(0,0);
  const box = document.getElementById("dBody");
  if (!sb || !ME) { box.innerHTML = `<div class="note">Connecte-toi pour défier tes collègues en direct.</div><div style="height:12px"></div><button class="btn btn-main" id="dLogin">Me connecter</button>`; document.getElementById("dLogin").onclick = () => { LB.mode = "login"; window.home(); }; return; }
  await loadInvites();
  if (!DUEL.players) {
    const {data} = await sb.from("joueurs").select("id,prenom,nom,agence").neq("id", ME.id).order("prenom", {ascending:true}).limit(500);
    DUEL.players = data || [];
  }
  const {data: hist} = await sb.from("duels").select("*").or(`challenger.eq.${ME.id},opponent.eq.${ME.id}`).eq("status", "termine").order("cree", {ascending:false}).limit(15);
  if (DUEL.screen !== "hub") return;
  const H = hist || [];
  const res = d => { const m = isChal(d) ? d.c_score : d.o_score, o = isChal(d) ? d.o_score : d.c_score; return m > o ? "v" : m < o ? "d" : "e"; };
  const v = H.filter(d => res(d) === "v").length, l = H.filter(d => res(d) === "d").length;
  const draw = q => {
    const P = DUEL.players.filter(p => !q || `${p.prenom} ${p.nom} ${p.agence}`.toLowerCase().includes(q.toLowerCase()));
    document.getElementById("dPlayers").innerHTML = P.length ? P.slice(0, 60).map(p => `
      <div class="drow"><span class="who"><b>${shortName(p)}</b><small>${esc(p.agence || "—")}</small></span><button class="btn btn-main" data-chal="${esc(p.id)}">Défier</button></div>`).join("")
      : `<div class="note">Aucun collègue trouvé.</div>`;
    document.querySelectorAll("[data-chal]").forEach(b => b.onclick = () => lancerDuel(DUEL.players.find(p => p.id === b.dataset.chal)));
  };
  box.innerHTML = `
    <p class="small" style="margin:-4px 0 14px">Défie un collègue connecté : 10 questions identiques, en même temps, une seule chance. Le plus de points gagne.</p>
    ${DUEL.invites.length ? `<h3 class="dh">Défis reçus</h3><div class="dlist">${DUEL.invites.map(d => `
      <div class="drow"><span class="who"><b>⚔️ ${esc(d.c_nom)}</b><small>te défie en duel</small></span><button class="btn btn-jaune" data-acc="${d.id}">Accepter</button></div>`).join("")}</div>` : ""}
    <h3 class="dh">Défier un collègue</h3>
    <input class="search" id="dQ" type="search" placeholder="Rechercher un collègue" aria-label="Rechercher un collègue">
    <div class="dlist" id="dPlayers"></div>
    ${H.length ? `<h3 class="dh">Mes derniers duels · ${v} victoire${v > 1 ? "s" : ""}, ${l} défaite${l > 1 ? "s" : ""}</h3><div class="dlist">${H.map(d => { const r = res(d); return `
      <div class="drow"><span class="who"><b>${esc(oppName(d))}</b><small>${fmt(isChal(d) ? d.c_score : d.o_score)} pts contre ${fmt(isChal(d) ? d.o_score : d.c_score)} pts</small></span><span class="dres ${r}">${r === "v" ? "Victoire" : r === "d" ? "Défaite" : "Égalité"}</span></div>`; }).join("")}</div>` : ""}`;
  document.querySelectorAll("[data-acc]").forEach(b => b.onclick = () => repondre(DUEL.invites.find(x => x.id === b.dataset.acc), true));
  const q = document.getElementById("dQ"); q.oninput = () => draw(q.value);
  draw("");
}

async function lancerDuel(p){
  if (!p) return;
  const {data, error} = await sb.from("duels").insert({challenger: ME.id, opponent: p.id, c_nom: meShort().slice(0, 40), o_nom: rawShort(p).slice(0, 40)}).select().single();
  if (error) { alert("Le duel n’a pas pu être lancé. Réessaie dans un instant."); return; }
  DUEL.cur = data; attente();
}

/* ---------- Attente de l’adversaire ---------- */
function attente(){
  stopTimer(); stopTick(); CUR = null; DUEL.screen = "attente";
  const d = DUEL.cur;
  $app.innerHTML = `
  <section class="end">
    <div style="font-size:56px">⚔️</div>
    <h2 style="font-size:24px;font-weight:800">En attente de ${esc(d.o_nom)}</h2>
    <p class="sub">Ton invitation s’affiche dans son app. Elle expire dans <b id="dLeft">5:00</b>.</p>
    <div style="height:16px"></div>
    <div class="stack">
      <button class="btn btn-jaune" id="dShare">Lui envoyer le lien</button>
      <button class="btn btn-sec" id="dCancel">Annuler le duel</button>
    </div>
  </section>`;
  document.getElementById("dShare").onclick = async () => {
    const text = `${S.name || "Un collègue"} te défie en duel sur l’académie B comme bois ! Ouvre l’app dans les 5 minutes pour accepter :`;
    if (navigator.share) { try { await navigator.share({title: "Duel B comme bois", text, url: duelUrl()}); } catch(e) {} return; }
    window.open("https://wa.me/?text=" + encodeURIComponent(text + " " + duelUrl()), "_blank", "noopener");
  };
  document.getElementById("dCancel").onclick = async () => { stopTick(); await sb.rpc("duel_annuler", {d: d.id}); DUEL.cur = null; duelHub(); };
  DUEL.tick = setInterval(() => {
    const left = DUEL_INVITE_MS - (Date.now() - new Date(d.cree).getTime());
    const el = document.getElementById("dLeft");
    if (left <= 0) { stopTick(); sb.rpc("duel_annuler", {d: d.id}); fin("Pas de réponse", `${esc(d.o_nom)} n’a pas répondu à temps. Réessaie quand il sera dans l’app.`); return; }
    if (el) el.textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, "0")}`;
  }, 500);
}
function fin(titre, texte){
  stopTick(); DUEL.screen = "msg";
  $app.innerHTML = `<section class="end"><div style="font-size:56px">⚔️</div><h2 style="font-size:24px;font-weight:800">${titre}</h2><p class="sub">${texte}</p><div style="height:16px"></div>
    <div class="stack"><button class="btn btn-main" id="dHub">Retour aux duels</button></div></section>`;
  document.getElementById("dHub").onclick = duelHub;
}

function duelRefresh(){
  const d = DUEL.cur; if (!d) return;
  if (DUEL.screen === "attente") {
    if (d.status === "accepte") duelCountdown();
    else if (d.status === "refuse") fin("Duel refusé", `${esc(d.o_nom)} n’est pas disponible pour le moment.`);
  } else if (DUEL.screen === "resultat") showResult();
}

/* ---------- Compte à rebours et partie ---------- */
function duelCountdown(){
  stopTimer(); stopTick(); CUR = null; DUEL.screen = "count";
  const d = DUEL.cur;
  DUEL.opp = {i:0, score:0, fini:false};
  if (DUEL.live) { try { sb.removeChannel(DUEL.live); } catch(e) {} }
  DUEL.live = sb.channel("duel-live-" + d.id, {config:{broadcast:{self:false}}})
    .on("broadcast", {event:"prog"}, ({payload}) => { if (payload && payload.who !== ME.id) { DUEL.opp = payload; paintLive(); } })
    .subscribe();
  $app.innerHTML = `<section class="end"><h2 style="font-size:22px;font-weight:800">⚔️ ${esc(d.c_nom)} contre ${esc(d.o_nom)}</h2>
    <p class="sub">10 questions identiques · le plus de points gagne</p><div class="count" id="dCount">…</div></section>`;
  const startAt = d.debut ? new Date(d.debut).getTime() : Date.now() + 5000;
  const go = async () => {
    stopTick();
    const {error} = await sb.rpc("duel_commencer", {d: d.id});
    if (error) { fin("Duel déjà commencé", "Tu as déjà joué ce duel : une seule chance par duel."); return; }
    G = {n:7, mode:"jeu", duel:d, qs: duelQs(d.seed), i:0, score:0, streak:0, maxStreak:0, ok:0, times:[], wrong:[]};
    DUEL.screen = "jeu";
    question();
  };
  DUEL.tick = setInterval(() => {
    const left = startAt - Date.now(), el = document.getElementById("dCount");
    if (left <= 0 || left > 15000) { go(); return; }
    if (el) el.textContent = Math.ceil(left / 1000);
  }, 200);
}
function sendProg(fini){
  if (!DUEL.live || !G || !G.duel) return;
  DUEL.live.send({type:"broadcast", event:"prog", payload:{who: ME.id, i: Math.min(G.i + 1, 10), score: G.score, fini: !!fini}});
}
function paintLive(){
  if (!G || !G.duel) return;
  const o = DUEL.opp, nom = esc(oppName(G.duel));
  let el = document.getElementById("duelLive");
  if (!el) { const hud = $app.querySelector(".hud"); if (!hud) return; hud.insertAdjacentHTML("afterend", `<div class="duel-live" id="duelLive"></div>`); el = document.getElementById("duelLive"); }
  el.innerHTML = `<span>⚔️ ${nom}</span><span class="bar"><span style="width:${o.fini ? 100 : (o.i || 0) * 10}%"></span></span><span>${o.fini ? "a fini" : `Q${o.i || 0}`} · ${fmt(o.score || 0)} pts</span>`;
}
const _qD = window.question;
window.question = function(){ _qD(); if (G && G.duel) paintLive(); };
const _aD = window.answer;
window.answer = function(k){
  const was = G && G.done;
  if (G && G.duel && !was && G.opts) { G.rep = G.rep || []; G.rep[G.i] = {q: G.qs[G.i], choix: k === null ? null : G.opts[k].t, ok: k !== null && G.opts[k].ok}; }
  _aD(k); if (G && G.duel && !was) sendProg(false);
};
const _eD = window.end;
window.end = function(){ if (G && G.duel) return endDuel(); return _eD(); };

async function endDuel(){
  const d = G.duel, score = G.score, ok = G.ok;
  DUEL.rep = G.qs.map((q, i) => (G.rep && G.rep[i]) || {q, choix: null, ok: false});
  sendProg(true);
  DUEL.screen = "resultat";
  $app.innerHTML = `<section class="end"><h2 style="font-size:24px;font-weight:800">⚔️ Duel terminé</h2><p class="sub">Ton score : <b>${fmt(score)} pts</b> · ${ok}/10</p>
    <div class="note" id="dWait" style="margin-top:16px">En attente de ${esc(oppName(d))}…</div>
    <div style="height:14px"></div><button class="btn btn-sec" id="dRevoir">Revoir les questions</button></section>`;
  document.getElementById("dRevoir").onclick = duelRevoir;
  const {data} = await sb.rpc("duel_resultat", {d: d.id, score, bonnes: ok});
  if (data) DUEL.cur = data;
  showResult();
  stopTick();
  DUEL.tick = setInterval(async () => {
    if (DUEL.screen !== "resultat") { stopTick(); return; }
    const {data: r} = await sb.from("duels").select("*").eq("id", d.id).maybeSingle();
    if (r) { DUEL.cur = r; showResult(); }
  }, 4000);
}
function showResult(){
  const d = DUEL.cur; if (!d || DUEL.screen !== "resultat") return;
  const meC = isChal(d);
  const m = meC ? d.c_score : d.o_score, o = meC ? d.o_score : d.c_score;
  const mb = meC ? d.c_bonnes : d.o_bonnes, ob = meC ? d.o_bonnes : d.c_bonnes;
  const forfait = o == null && d.debut && Date.now() - new Date(d.debut).getTime() > DUEL_MAX_MS;
  if (o == null && !forfait) {
    const w = document.getElementById("dWait");
    if (w) w.textContent = `En attente de ${oppName(d)}… ${DUEL.opp.i ? `(question ${DUEL.opp.i}/10, ${fmt(DUEL.opp.score)} pts)` : ""}`;
    return;
  }
  stopTick();
  const win = forfait || m > o, eg = !forfait && m === o;
  if (DUEL.live) { try { sb.removeChannel(DUEL.live); } catch(e) {} DUEL.live = null; }
  DUEL.screen = "fini";
  $app.innerHTML = `<section class="end">
    <h2 style="font-size:28px;font-weight:800">${eg ? "Égalité !" : win ? "Victoire ! 🏆" : "Défaite"}</h2>
    <p class="sub">${forfait ? `${esc(oppName(d))} n’a pas terminé : victoire par forfait.` : "Duel en direct · 10 questions"}</p>
    <div class="vs">
      <div class="p${win && !eg ? " win" : ""}"><b>${esc(meC ? d.c_nom : d.o_nom)}</b><div class="sc">${fmt(m)}</div><small>${mb}/10 · toi</small></div>
      <span class="x">VS</span>
      <div class="p${!win && !eg ? " win" : ""}"><b>${esc(oppName(d))}</b><div class="sc">${o == null ? "—" : fmt(o)}</div><small>${ob == null ? "abandon" : ob + "/10"}</small></div>
    </div>
    <div class="stack">
      <button class="btn btn-main" id="dRevanche">Revanche</button>
      ${DUEL.rep ? `<button class="btn btn-sec" id="dRevoir">Revoir les questions</button>` : ""}
      <div class="end-links"><button class="linkbtn" id="dHub2">Mes duels</button><button class="linkbtn" id="dAcad">Retour à l’académie</button></div>
    </div></section>`;
  if (win && !eg) confetti();
  document.getElementById("dRevanche").onclick = () => lancerDuel({id: meC ? d.opponent : d.challenger, prenom: oppName(d), nom: ""});
  document.getElementById("dHub2").onclick = duelHub;
  { const r = document.getElementById("dRevoir"); if (r) r.onclick = duelRevoir; }
  document.getElementById("dAcad").onclick = () => academie();
}

/* ---------- Revoir les questions du duel ---------- */
function duelRevoir(focus){
  const R = DUEL.rep; if (!R) return;
  const ok = R.filter(r => r.ok).length;
  const items = R.map((r, i) => {
    const q = r.q, bonne = q.a[0], img = q.img && IMG[q.img];
    const ta = r.ok ? `<p class="rp ok">✓ ${esc(bonne)}</p>`
      : `<p class="rp ko">${r.choix === null ? "Temps écoulé" : esc(r.choix)}</p><p class="rp ok">✓ ${esc(bonne)}</p>`;
    return `<div class="rv-q${r.ok ? "" : " ko"}"><div class="num">Question ${i + 1} · <b>${r.ok ? "Bonne réponse" : "Raté"}</b></div>
      <div class="qq">${esc(q.q)}</div>${img ? `<img src="${img}" alt="" loading="lazy">` : ""}${ta}<p class="xp">${esc(q.x)}</p>
      <button class="linkbtn rv-sig" data-sig="${i}">Signaler une erreur</button></div>`;
  }).join("");
  openSheet(`<h2>Les questions du duel</h2><p class="aspect">${ok}/10 bonnes réponses</p><div class="rv-list" id="dRevue">${items}</div>`, "Les questions du duel");
  document.querySelectorAll("#dRevue [data-sig]").forEach(b => b.onclick = () => duelSignaler(+b.dataset.sig));
  if (focus != null) { const el = document.querySelectorAll("#dRevue .rv-q")[focus]; if (el) el.scrollIntoView({block: "start"}); }
}
/* Signaler une erreur depuis le corrigé, puis revenir à la même question */
function duelSignaler(i){
  const r = DUEL.rep && DUEL.rep[i]; if (!r) return;
  reportQuestion(r.q, {mode: "duel", choix: (r.choix === null ? "Temps écoulé" : r.choix).slice(0, 200)});
  const b = document.getElementById("closeSheet");
  if (b) { b.textContent = "← Retour aux questions"; b.onclick = () => duelRevoir(i); }
}

/* ---------- Carte « Duel » dans l’académie ---------- */
const _acadD = academie;
academie = function(){
  _acadD();
  const defi = document.getElementById("defiGo"); if (!defi) return;
  defi.insertAdjacentHTML("afterend", `<button class="duelcard" id="duelGo"><span class="ico" aria-hidden="true">⚔️</span>
    <span style="flex:1;min-width:0"><h3>Duel en direct</h3><p>Défie un collègue : mêmes questions, en même temps</p></span>
    <span class="go">Défier</span><span class="dbadge" id="duelBadge" style="display:none">0</span></button>`);
  document.getElementById("duelGo").onclick = duelHub;
  updateDuelBadge();
};
if (ME) duelSubscribe();
