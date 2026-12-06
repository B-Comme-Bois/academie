/* ---------- Quiz en salle (façon Kahoot) ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .sallecard{display:flex;align-items:center;gap:14px;width:100%;text-align:left;border-radius:20px;padding:16px;margin:0 0 18px;background:#FCD415;color:#1D1D1B;box-shadow:0 4px 0 #D9B400}
  .sallecard .ico{flex:none;width:56px;height:56px;border-radius:16px;background:#1D1D1B;display:grid;place-items:center;font-size:28px}
  .sallecard h3{font-size:17px;font-weight:800;margin:0}
  .sallecard p{margin:2px 0 0;font-size:13px}
  .sallecard .acts{display:flex;flex-direction:column;gap:6px;flex:none}
  .sallecard .acts button{background:#1D1D1B;color:#FCD415;font-weight:800;border-radius:999px;padding:7px 14px;font-size:13px}
  .codein{font:inherit;font-size:44px;font-weight:800;letter-spacing:14px;text-align:center;width:100%;padding:14px;border-radius:18px;border:3px solid var(--line);background:var(--bg);color:var(--text)}
  .bigcode{font-size:min(22vw,140px);font-weight:800;letter-spacing:.12em;color:var(--terra);text-align:center;line-height:1;margin:10px 0}
  .lobby-pl{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:16px 0}
  .lobby-pl span{background:var(--surface);border-radius:999px;padding:8px 14px;font-weight:700;font-size:15px;animation:up .2s ease-out}
  .app:has(.hostv){max-width:1180px}
  .hostv .hq{font-size:clamp(22px,3.2vw,40px);font-weight:800;text-align:center;margin:10px 0 18px;line-height:1.2}
  .hostv .himg{background:#fff;border-radius:18px;padding:10px;display:grid;place-items:center;max-width:520px;margin:0 auto 18px}
  .hostv .himg img{max-height:220px;object-fit:contain}
  .tiles{display:grid;grid-template-columns:1fr;gap:12px}
  .tile3{display:flex;align-items:center;gap:14px;border-radius:18px;padding:18px;color:#fff;font-weight:800;font-size:clamp(17px,1.8vw,24px);min-height:72px;position:relative}
  .tile3 .k{flex:none;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.25);display:grid;place-items:center;font-size:22px}
  .tile3 .nb{margin-left:auto;background:rgba(0,0,0,.25);border-radius:999px;padding:4px 12px;font-size:16px}
  .tile3.c0{background:#C77660}.tile3.c1{background:#D9A400}.tile3.c2{background:#5F9595}
  .tile3.faux{opacity:.35}.tile3.vrai{outline:5px solid #1D1D1B}
  .hbar{display:flex;align-items:center;justify-content:space-between;gap:12px;font-weight:800;margin-bottom:6px}
  .chrono{width:64px;height:64px;border-radius:50%;background:#1D1D1B;color:#FCD415;display:grid;place-items:center;font-size:26px;font-weight:800}
  .board{display:flex;flex-direction:column;gap:8px;max-width:720px;margin:0 auto}
  .board .lbrow b{font-size:17px}
  .podium{display:grid;grid-template-columns:1fr 1fr 1fr;align-items:end;gap:10px;max-width:640px;margin:20px auto}
  .podium div{border-radius:16px 16px 0 0;text-align:center;padding:12px 6px;color:#fff;font-weight:800}
  .podium .p1{background:#D9A400;height:190px}.podium .p2{background:#C9BEB7;height:150px;color:#1D1D1B}.podium .p3{background:#E5AB85;height:120px;color:#1D1D1B}
  .podium small{display:block;font-size:13px;font-weight:600;margin-top:4px}
  .ptiles{display:grid;grid-template-columns:1fr;gap:12px;margin-top:12px}
  .ptiles button{min-height:84px;border-radius:18px;color:#fff;font-weight:800;font-size:17px;display:flex;align-items:center;gap:12px;padding:12px 16px;text-align:left}
  .ptiles button .k{flex:none;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.25);display:grid;place-items:center;font-size:20px}
  .ptiles .c0{background:#C77660}.ptiles .c1{background:#D9A400}.ptiles .c2{background:#5F9595}
  .bigmsg{text-align:center;padding:30px 10px}
  .bigmsg .em{font-size:64px}
  .bigmsg h2{font-size:26px;font-weight:800;margin:10px 0 6px}
  @media (min-width:900px){ .tiles{grid-template-columns:1fr 1fr 1fr} }`;
  document.head.appendChild(st);
})();

const QTIME = 20000, REVEAL = 6000, BOARD = 5000;
const SALLE = {s:null, role:"", joueurs:[], reps:[], chan:null, offset:0, run:0, pause:false, skip:null, mine:{}};
const COLORS = ["c0","c1","c2"], LETTERS = ["A","B","C"];
const sNow = () => Date.now() + SALLE.offset;

async function syncClock(){
  try { const t0 = Date.now(); const {data} = await sb.rpc("salle_now"); const t1 = Date.now(); if (data) SALLE.offset = new Date(data).getTime() - (t0 + t1) / 2; } catch(e) {}
}
function salleQs(s){
  const grp = (typeof FICHES_SF !== "undefined" && FICHES_SF[s.famille]) ? FICHES_SF[s.famille].find(g => g[0] === s.sousfam) : null;
  const keys = grp ? grp[1] : null;
  const pool = Q.filter(q => (q.fam || "agencement") === s.famille && (!keys || keys.includes(q.f)));
  const rnd = seeded("salle-" + s.seed), idx = pool.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx.slice(0, s.nb).map(i => pool[i]);
}
function optsFor(s, qi, q){
  const rnd = seeded("salle-" + s.seed + "-" + qi), o = q.a.map((t, k) => ({t, ok: k === 0}));
  for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  return o;
}

/* ---------- Animateur ? ---------- */
const _caS = checkAdmin;
checkAdmin = async function(){
  await _caS();
  try { const {data} = await sb.rpc("est_animateur"); if (ME) ME.anim = data === true; } catch(e) {}
};

/* ---------- Temps réel ---------- */
function salleSubscribe(s){
  if (SALLE.chan) { try { sb.removeChannel(SALLE.chan); } catch(e) {} }
  SALLE.chan = sb.channel("salle-" + s.id)
    .on("postgres_changes", {event:"UPDATE", schema:"public", table:"salles", filter:`id=eq.${s.id}`}, p => { SALLE.s = p.new; salleRender(); })
    .on("postgres_changes", {event:"*", schema:"public", table:"salle_joueurs", filter:`salle=eq.${s.id}`}, () => loadJoueurs())
    .on("postgres_changes", {event:"INSERT", schema:"public", table:"salle_reponses", filter:`salle=eq.${s.id}`}, p => { if (SALLE.role === "hote") { SALLE.reps.push(p.new); hostCount(); } })
    .subscribe();
}
async function loadJoueurs(){
  if (!SALLE.s) return;
  const {data} = await sb.from("salle_joueurs").select("joueur,nom,agence,score,bonnes").eq("salle", SALLE.s.id).order("score", {ascending:false});
  SALLE.joueurs = data || [];
  if (SALLE.s.etat === "lobby" || SALLE.s.etat === "classement" || SALLE.s.etat === "fini") salleRender();
}
function quitterSalle(){
  SALLE.run++; if (SALLE.chan) { try { sb.removeChannel(SALLE.chan); } catch(e) {} } SALLE.chan = null; SALLE.s = null; stopTick(); academie();
}

/* ---------- Écran d’entrée ---------- */
function salleEntree(){
  stopTimer(); onLB = null; CUR = null;
  $app.innerHTML = `
  <div class="topbar"><button class="icon-btn" id="back" aria-label="Retour">←</button><h2>Quiz en salle</h2></div>
  ${!ME ? `<div class="note">Connecte-toi pour rejoindre une salle.</div><div style="height:12px"></div><button class="btn btn-main" id="sLogin">Me connecter</button>` : `
  <p class="small" style="margin:-4px 0 14px">Tape le code à 4 chiffres affiché sur l’écran de l’animateur.</p>
  <input class="codein" id="sCode" inputmode="numeric" maxlength="4" placeholder="0000" aria-label="Code de la salle" autocomplete="off">
  <p class="small" id="sMsg" role="status" style="color:var(--rouge);min-height:20px;margin:8px 0"></p>
  <button class="btn btn-main" id="sJoin">Rejoindre</button>
  ${ME.anim ? `<h3 class="dh">Animer une session</h3><button class="btn btn-jaune" id="sHost">Créer une salle</button>` : ""}`}`;
  document.getElementById("back").onclick = () => academie();
  const lg = document.getElementById("sLogin"); if (lg) lg.onclick = () => { LB.mode = "login"; window.home(); };
  const j = document.getElementById("sJoin");
  if (j) {
    const inp = document.getElementById("sCode"); inp.focus();
    inp.oninput = () => { inp.value = inp.value.replace(/\D/g, "").slice(0, 4); };
    j.onclick = async () => {
      const c = inp.value, msg = document.getElementById("sMsg");
      if (c.length !== 4) { msg.textContent = "Le code fait 4 chiffres."; return; }
      j.disabled = true;
      const {data, error} = await sb.rpc("salle_rejoindre", {p_code: c, p_nom: meShort(), p_agence: S.agence || ""});
      j.disabled = false;
      if (error || !data) { msg.textContent = "Salle introuvable ou déjà commencée."; return; }
      SALLE.s = data; SALLE.role = "joueur"; SALLE.mine = {}; await syncClock(); salleSubscribe(data); await loadJoueurs(); salleRender();
    };
  }
  const h = document.getElementById("sHost"); if (h) h.onclick = salleConfig;
  window.scrollTo(0,0);
}

/* ---------- Animateur : configuration ---------- */
function salleConfig(){
  const fams = FAMILLES.filter(f => f.dispo);
  let fam = fams[0].id, sf = "", nb = 10;
  const draw = () => {
    const groups = (FICHES_SF[fam] || []).filter(g => g[1].length);
    $app.innerHTML = `
    <div class="topbar"><button class="icon-btn" id="back" aria-label="Retour">←</button><h2>Créer une salle</h2></div>
    <div class="field"><label>Famille de produits</label><div class="chips">${fams.map(f => `<button class="chip" data-fm="${f.id}" aria-pressed="${f.id === fam}">${esc(f.nom)}</button>`).join("")}</div></div>
    <div style="height:12px"></div>
    <div class="field"><label>Sous-famille</label><div class="chips"><button class="chip" data-sf="" aria-pressed="${sf === ""}">Toute la famille</button>${groups.map(g => `<button class="chip" data-sf="${esc(g[0])}" aria-pressed="${g[0] === sf}">${esc(g[0])}</button>`).join("")}</div></div>
    <div style="height:12px"></div>
    <div class="field"><label>Nombre de questions</label><div class="chips">${[5, 10, 15].map(n => `<button class="chip" data-nb="${n}" aria-pressed="${n === nb}">${n}</button>`).join("")}</div></div>
    <div style="height:20px"></div>
    <button class="btn btn-main" id="sCreate">Ouvrir la salle</button>
    <p class="small" style="margin-top:10px">Astuce : ouvre cet écran sur un ordinateur relié à la TV ou au vidéoprojecteur.</p>`;
    document.getElementById("back").onclick = salleEntree;
    $app.querySelectorAll("[data-fm]").forEach(b => b.onclick = () => { fam = b.dataset.fm; sf = ""; draw(); });
    $app.querySelectorAll("[data-sf]").forEach(b => b.onclick = () => { sf = b.dataset.sf; draw(); });
    $app.querySelectorAll("[data-nb]").forEach(b => b.onclick = () => { nb = +b.dataset.nb; draw(); });
    document.getElementById("sCreate").onclick = async () => {
      const pool = salleQs({famille: fam, sousfam: sf, nb: 99, seed: "x"});
      const n = Math.min(nb, pool.length);
      if (n < 3) { alert("Pas assez de questions dans cette sous-famille."); return; }
      const {data, error} = await sb.rpc("salle_creer", {p_famille: fam, p_sousfam: sf, p_nb: n, p_nom: meShort()});
      if (error || !data) { alert("La salle n’a pas pu être créée."); return; }
      SALLE.s = data; SALLE.role = "hote"; SALLE.reps = []; SALLE.pause = false; await syncClock(); salleSubscribe(data); await loadJoueurs(); salleRender();
    };
  };
  draw();
}

/* ---------- Moteur de l’animateur (enchaînement automatique) ---------- */
const wait = (ms, run) => new Promise(res => {
  const t0 = Date.now();
  const iv = setInterval(() => {
    if (SALLE.run !== run) { clearInterval(iv); res(false); return; }
    if (SALLE.pause) return;
    if (SALLE.skip && SALLE.skip()) { clearInterval(iv); SALLE.skip = null; res(true); return; }
    if (Date.now() - t0 >= ms) { clearInterval(iv); res(true); }
  }, 250);
});
async function setEtat(etat, q){
  const {data} = await sb.rpc("salle_etat", {s: SALLE.s.id, p_etat: etat, p_q: q});
  if (data) { SALLE.s = data; salleRender(); }
}
async function lancerSalle(){
  const run = ++SALLE.run, n = SALLE.s.nb;
  for (let i = 0; i < n; i++) {
    await setEtat("question", i);
    SALLE.skip = () => SALLE.joueurs.length > 0 && SALLE.reps.filter(r => r.q === i).length >= SALLE.joueurs.length;
    if (!await wait(QTIME, run)) return;
    await setEtat("reponse", i);
    if (!await wait(REVEAL, run)) return;
    await loadJoueurs();
    await setEtat("classement", i);
    if (!await wait(BOARD, run)) return;
  }
  await setEtat("fini", n - 1);
}

/* ---------- Affichage ---------- */
let salleTick = null;
function stopSalleTick(){ if (salleTick) clearInterval(salleTick); salleTick = null; }
function hostCount(){
  const el = document.getElementById("hCount"); if (!el || !SALLE.s) return;
  el.textContent = `${SALLE.reps.filter(r => r.q === SALLE.s.q).length}/${SALLE.joueurs.length} réponses`;
}
function salleRender(){
  const s = SALLE.s; if (!s) return;
  stopTimer(); stopSalleTick(); onLB = null; CUR = null;
  const qs = salleQs(s), q = qs[s.q], opts = q ? optsFor(s, s.q, q) : [];
  const host = SALLE.role === "hote";
  const top = `<div class="hbar"><span>${host ? "🎤 Animateur" : "📺 Salle " + esc(s.code)}</span><button class="icon-btn" id="sQuit" aria-label="Quitter">✕</button></div>`;
  let h = "";
  if (s.etat === "lobby") {
    h = host
      ? `<div class="hostv">${top}<p class="sub" style="text-align:center">Ouvre l’académie B comme bois, touche <b>Quiz en salle</b> et tape le code :</p>
         <div class="bigcode">${esc(s.code)}</div>
         <p class="small" style="text-align:center">${esc(FAMILLES.find(f => f.id === s.famille)?.nom || "")}${s.sousfam ? " · " + esc(s.sousfam) : ""} · ${s.nb} questions</p>
         <div class="lobby-pl">${SALLE.joueurs.map(j => `<span>${esc(j.nom)}</span>`).join("") || `<span style="opacity:.6">En attente des joueurs…</span>`}</div>
         <div style="max-width:420px;margin:0 auto"><button class="btn btn-main" id="hGo" ${SALLE.joueurs.length ? "" : "disabled"}>Lancer avec ${SALLE.joueurs.length} joueur${SALLE.joueurs.length > 1 ? "s" : ""}</button></div></div>`
      : `${top}<div class="bigmsg"><div class="em">✅</div><h2>Tu es dans la salle ${esc(s.code)}</h2><p class="sub">Regarde l’écran : l’animateur va lancer le quiz.</p><p class="small">${SALLE.joueurs.length} joueur${SALLE.joueurs.length > 1 ? "s" : ""} connecté${SALLE.joueurs.length > 1 ? "s" : ""}</p></div>`;
  } else if (s.etat === "question" && q) {
    const left = () => Math.max(0, Math.ceil((QTIME - (sNow() - new Date(s.q_debut).getTime())) / 1000));
    if (host) {
      h = `<div class="hostv">${top}<div class="hbar"><span>Question ${s.q + 1}/${s.nb}</span><span id="hCount"></span><span class="chrono" id="hChrono">${left()}</span></div>
        ${q.img ? `<div class="himg"><img src="${IMG[q.img]}" alt=""></div>` : ""}
        <div class="hq">${esc(q.q)}</div>
        <div class="tiles">${opts.map((o, k) => `<div class="tile3 ${COLORS[k]}"><span class="k">${LETTERS[k]}</span>${esc(o.t)}</div>`).join("")}</div></div>`;
    } else if (SALLE.mine[s.q] !== undefined) {
      h = `${top}<div class="bigmsg"><div class="em">⏳</div><h2>Réponse enregistrée</h2><p class="sub">Attends les autres joueurs…</p></div>`;
    } else {
      h = `${top}<div class="hbar"><span>Question ${s.q + 1}/${s.nb}</span><span class="chrono" id="hChrono">${left()}</span></div>
        <p style="font-weight:700;font-size:17px;margin:6px 0 0">${esc(q.q)}</p>
        <div class="ptiles">${opts.map((o, k) => `<button class="${COLORS[k]}" data-ch="${k}"><span class="k">${LETTERS[k]}</span>${esc(o.t)}</button>`).join("")}</div>`;
    }
    salleTick = setInterval(() => { const c = document.getElementById("hChrono"); if (c) c.textContent = left(); }, 250);
  } else if (s.etat === "reponse" && q) {
    const good = opts.findIndex(o => o.ok);
    if (host) {
      const counts = [0, 1, 2].map(k => SALLE.reps.filter(r => r.q === s.q && r.choix === k).length);
      h = `<div class="hostv">${top}<div class="hbar"><span>Question ${s.q + 1}/${s.nb}</span></div><div class="hq">${esc(q.q)}</div>
        <div class="tiles">${opts.map((o, k) => `<div class="tile3 ${COLORS[k]} ${k === good ? "vrai" : "faux"}"><span class="k">${k === good ? "✓" : LETTERS[k]}</span>${esc(o.t)}<span class="nb">${counts[k]}</span></div>`).join("")}</div>
        <div class="note" style="margin-top:14px;font-size:16px">${esc(q.x)}</div>
        <div style="text-align:center;margin-top:14px"><button class="linkbtn" id="hPause">${SALLE.pause ? "▶️ Reprendre" : "⏸ Pause pour commenter"}</button></div></div>`;
    } else {
      const m = SALLE.mine[s.q];
      const ok = m && m.ok;
      h = `${top}<div class="bigmsg"><div class="em">${ok ? "🎉" : m ? "😬" : "⏱"}</div><h2>${ok ? `Bonne réponse ! +${fmt(m.pts)}` : m ? "Raté" : "Temps écoulé"}</h2>
        <p class="sub">La bonne réponse : <b>${esc(opts[good].t)}</b></p></div>`;
    }
  } else if (s.etat === "classement") {
    const J = SALLE.joueurs;
    if (host) {
      h = `<div class="hostv">${top}<h2 style="text-align:center;font-size:28px;font-weight:800;margin:6px 0 16px">Classement après ${s.q + 1} question${s.q ? "s" : ""}</h2>
        <div class="board">${J.slice(0, 5).map((j, i) => `<div class="lbrow"><span class="rank${i < 3 ? " r" + (i + 1) : ""}">${i + 1}</span><span class="lbname"><b>${esc(j.nom)}</b><small>${esc(j.agence || "")}</small></span><span class="lbpts">${fmt(j.score)} pts</span></div>`).join("")}</div></div>`;
    } else {
      const r = J.findIndex(j => j.joueur === (ME || INVITE || {}).id), me = J[r];
      h = `${top}<div class="bigmsg"><div class="em">🏅</div><h2>Tu es ${r + 1}${r === 0 ? "er" : "e"} sur ${J.length}</h2><p class="sub">${fmt(me ? me.score : 0)} points</p></div>`;
    }
  } else if (s.etat === "fini") {
    const J = SALLE.joueurs, p = [J[1], J[0], J[2]];
    if (host) {
      h = `<div class="hostv">${top}<h2 style="text-align:center;font-size:32px;font-weight:800;margin:6px 0">🏆 Le podium</h2>
        <div class="podium">${p.map((j, i) => j ? `<div class="p${[2, 1, 3][i]}">${[2, 1, 3][i] === 1 ? "🥇" : [2, 1, 3][i] === 2 ? "🥈" : "🥉"}<br>${esc(j.nom)}<small>${fmt(j.score)} pts · ${j.bonnes}/${s.nb}</small></div>` : "<span></span>").join("")}</div>
        <div class="board">${J.slice(3).map((j, i) => `<div class="lbrow"><span class="rank">${i + 4}</span><span class="lbname"><b>${esc(j.nom)}</b><small>${esc(j.agence || "")}</small></span><span class="lbpts">${fmt(j.score)} pts</span></div>`).join("")}</div>
        <div style="max-width:420px;margin:20px auto 0"><button class="btn btn-main" id="sFin">Fermer la salle</button></div></div>`;
    } else {
      const r = J.findIndex(j => j.joueur === (ME || INVITE || {}).id), me = J[r];
      h = `${top}<div class="bigmsg"><div class="em">${r === 0 ? "🥇" : r === 1 ? "🥈" : r === 2 ? "🥉" : "👏"}</div><h2>${r + 1}${r === 0 ? "er" : "e"} sur ${J.length} !</h2>
        <p class="sub">${fmt(me ? me.score : 0)} points · ${me ? me.bonnes : 0}/${s.nb} bonnes réponses</p><div style="height:14px"></div><button class="btn btn-main" id="sFin">Retour à l’académie</button></div>`;
    }
    if (!SALLE.confetti) { SALLE.confetti = true; confetti(); }
  }
  $app.innerHTML = h;
  window.scrollTo(0,0);
  const qb = document.getElementById("sQuit"); if (qb) qb.onclick = () => { if (confirm(host ? "Fermer la salle pour tout le monde ?" : "Quitter la salle ?")) { if (host && SALLE.s.etat !== "fini") sb.rpc("salle_etat", {s: SALLE.s.id, p_etat: "fini", p_q: Math.max(SALLE.s.q, 0)}); quitterSalle(); } };
  const go = document.getElementById("hGo"); if (go) go.onclick = () => { SALLE.confetti = false; lancerSalle(); };
  const pz = document.getElementById("hPause"); if (pz) pz.onclick = () => { SALLE.pause = !SALLE.pause; pz.textContent = SALLE.pause ? "▶️ Reprendre" : "⏸ Pause"; };
  const fn = document.getElementById("sFin"); if (fn) fn.onclick = quitterSalle;
  hostCount();
  $app.querySelectorAll("[data-ch]").forEach(b => b.onclick = async () => {
    const k = +b.dataset.ch, el = sNow() - new Date(s.q_debut).getTime();
    const ok = !!opts[k].ok, pts = ok ? Math.round(1000 * (1 - Math.min(el, QTIME) / QTIME / 2)) : 0;
    SALLE.mine[s.q] = {k, ok, pts};
    salleRender();
    if (navigator.vibrate) try { navigator.vibrate(40); } catch(e) {}
    await sb.rpc("salle_repondre", {s: s.id, p_q: s.q, p_choix: k, p_correct: ok, p_points: pts});
  });
}

/* ---------- Carte dans l’académie ---------- */
const _acadS = academie;
academie = function(){
  _acadS();
  const after = document.getElementById("duelGo") || document.getElementById("defiGo"); if (!after) return;
  after.insertAdjacentHTML("afterend", `<div class="sallecard"><span class="ico" aria-hidden="true">📺</span>
    <span style="flex:1;min-width:0"><h3>Quiz en salle</h3><p>Tous ensemble, sur grand écran, avec un animateur</p></span>
    <span class="acts"><button id="sJoinGo">Rejoindre</button>${ME && ME.anim ? `<button id="sHostGo">Animer</button>` : ""}</span></div>`);
  document.getElementById("sJoinGo").onclick = salleEntree;
  const hg = document.getElementById("sHostGo"); if (hg) hg.onclick = () => { if (ME && ME.anim) salleConfig(); };
};

/* ---------- Admin : nommer des animateurs ---------- */
const _admDrawS = admDraw;
admDraw = function(){
  _admDrawS();
  if (ADM.tab !== "joueurs" || !ADM.j) return;
  document.querySelectorAll("[data-del]").forEach(b => {
    const r = ADM.j.find(x => x.id === b.dataset.del); if (!r) return;
    const a = document.createElement("button");
    a.className = "linkbtn"; a.textContent = r.animateur ? "🎤 Animateur · retirer" : "Nommer animateur";
    a.onclick = async () => {
      a.disabled = true;
      const {error} = await sb.rpc("admin_set_animateur", {cible: r.id, actif: !r.animateur});
      if (error) { a.disabled = false; alert("La modification n’a pas marché."); return; }
      r.animateur = !r.animateur; admDraw();
    };
    b.before(a);
  });
};
