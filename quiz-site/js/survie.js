/* ---------- Mode Survie : les questions s’enchaînent, une erreur et c’est fini (maquette « Mode Survie ») ----------
   Chrono : 20 s pour les 10 premières, puis 15 s, puis 10 s. Un joker 50/50 par partie.
   Records personnels et records de la semaine par agence dans la table « survie » (classement à part). */
const SV = {n: 0, joker: true, file: [], q: null, opts: [], minuteur: null, fin: 0, verrou: false};

(function(){
  const st = document.createElement("style");
  st.textContent = `
  .sv{display:flex;flex-direction:column;gap:14px}
  .sv-tete{display:flex;align-items:center;gap:10px}
  .sv-hero{position:relative;background:#1D1D1B;color:#F7F0EA;border-radius:26px;padding:22px 20px;min-height:200px;overflow:hidden}
  .sv-hero .neuf{display:inline-block;background:#DE1729;color:#fff;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:800;letter-spacing:1px}
  .sv-hero .titre{margin:12px 0 0;font-family:var(--manuscrite);font-size:44px;line-height:.95;max-width:200px;color:#FDD400}
  .sv-hero p{margin:10px 0 0;font-size:15px;line-height:1.35;max-width:190px}
  .sv-hero img{position:absolute;right:-18px;bottom:-8px;width:165px;height:auto;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,0 56%,7.5% 56%,7.5% 39.5%,0 39.5%)}
  .sv-regles{background:var(--surface);border-radius:20px;padding:16px;display:flex;flex-direction:column;gap:10px}
  .sv-regle{display:flex;align-items:center;gap:12px;font-size:15px;line-height:1.3}
  .sv-regle .ic{width:38px;height:38px;border-radius:12px;background:var(--poussin,#FED99B);display:grid;place-items:center;flex:none;font-weight:800;font-size:13px}
  .sv-regle small{color:var(--muted);font-size:14px}
  .sv-recs{display:flex;gap:8px}
  .sv-rec{flex:1;background:var(--surface);border-radius:16px;padding:10px 6px;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center}
  .sv-rec b{font-size:26px;line-height:1}.sv-rec span{font-size:11px;font-weight:700;color:var(--muted);line-height:1.2}
  .sv-rec.ag{background:var(--poussin,#FED99B)}
  .sv-compteur{background:#1D1D1B;color:#F7F0EA;border-radius:24px;padding:14px 18px;display:flex;align-items:center;gap:14px}
  .sv-compteur .nb{font-size:56px;font-weight:800;line-height:1;color:#FDD400;min-width:56px;text-align:center}
  .sv-paliers{display:flex;gap:4px}.sv-paliers i{flex:1;height:8px;border-radius:4px;background:rgba(247,240,234,.25)}
  .sv-paliers i.ok{background:#FDD400}.sv-paliers i.ici{background:#F49910}
  .sv-chrono{display:flex;align-items:center;gap:10px}
  .sv-chrono .barre{flex:1;height:8px;border-radius:4px;background:var(--line);overflow:hidden}
  .sv-chrono .barre span{display:block;height:100%;background:#5F9595;border-radius:4px;transition:width .1s linear}
  .sv-chrono.urgent .barre span{background:#DE1729}.sv-chrono b{min-width:34px;text-align:right}
  .sv-joker{border:2px dashed #C77660;background:var(--surface);color:var(--text);border-radius:999px;padding:6px 12px;font:800 13px Jost,system-ui,sans-serif;cursor:pointer}
  .sv-joker[disabled]{opacity:.4;cursor:default}
  .sv .ans.cache{visibility:hidden}
  .sv .ans.bon{border-color:#2F6B6B!important;background:#E3EFEF!important}
  .sv .ans.faux{border-color:#DE1729!important;background:#FBE3E4!important}
  .sv-fin-hero{position:relative;background:var(--poussin,#FED99B);border-radius:26px;padding:18px 18px 0;display:flex;align-items:flex-end;overflow:hidden}
  .sv-fin-hero img{width:120px;height:auto}
  .sv-piege{background:var(--surface);border-radius:20px;padding:14px 16px;border-top:6px solid #DE1729;display:flex;flex-direction:column;gap:6px}
  .sv-piege .lbl{font-size:12px;font-weight:800;letter-spacing:1px;color:#B3121F}
  .sv-cl{background:var(--surface);border-radius:20px;padding:14px 16px}
  .sv-cl .ligne{display:flex;align-items:center;gap:10px;padding:6px 8px;margin:0 -8px;border-radius:10px;font-size:15px}
  .sv-cl .ligne.moi{background:var(--poussin,#FED99B);font-weight:700}
  .sv-cl .rg{width:26px;height:26px;border-radius:50%;background:#E6DCD3;display:grid;place-items:center;font-weight:800;font-size:13px;flex:none}
  .sv-cl .ligne:first-of-type .rg{background:#FDD400}
  .sv-cl .ligne span:nth-child(2){flex:1}
  .sv-liens{display:flex;justify-content:center;gap:22px;flex-wrap:wrap}`;
  document.head.appendChild(st);
})();

const svSemaine = () => {
  const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
  const s1 = new Date(d.getFullYear(), 0, 4);
  const n = 1 + Math.round(((d - s1) / 864e5 - 3 + (s1.getDay() + 6) % 7) / 7);
  return d.getFullYear() + "-S" + String(n).padStart(2, "0");
};
const svDuree = n => n < 10 ? 20 : n < 20 ? 15 : 10;
const svRecord = () => (S.survie && S.survie.record) || 0;
const svArret = () => { clearInterval(SV.minuteur); SV.minuteur = null; };
const svNom = j => `${esc(j.prenom || "")} ${j.nom ? esc(j.nom.trim().charAt(0).toUpperCase()) + "." : ""}`.trim();

/* Envoi d’un score ; s’il échoue (hors ligne), le meilleur score de la semaine est gardé pour être renvoyé plus tard */
async function svEnvoyer(n, sem){
  let ok = false;
  if (sb && ME && navigator.onLine !== false) {
    try { const {error} = await sb.rpc("survie_enregistrer", {p_score: n, p_semaine: sem, p_prenom: S.name || "", p_nom: S.nom || "", p_agence: S.agence || ""}); ok = !error; } catch(e) {}
  }
  const att = S.survie && S.survie.attente;
  if (ok) { if (att && att.sem === sem && att.n <= n) { delete S.survie.attente; save(); } }
  else if (n > 0) { S.survie = Object.assign({}, S.survie, {attente: {sem, n: att && att.sem === sem ? Math.max(att.n, n) : n}}); save(); }
  return ok;
}
async function svRattraper(){
  const att = S.survie && S.survie.attente;
  if (!att || !sb || !ME || navigator.onLine === false) return;
  if (await svEnvoyer(att.n, att.sem) && S.survie.attente && S.survie.attente.sem === att.sem && S.survie.attente.n === att.n) { delete S.survie.attente; save(); }
}
window.addEventListener("online", () => { svRattraper(); });

/* Écran d’entrée */
async function survieEntree(){
  svArret(); try { stopTimer(); } catch(e) {} onLB = null;
  $app.innerHTML = `<section class="sv">
    <div class="sv-tete"><button class="icon-btn" id="back" aria-label="Retour">←</button><h2 style="margin:0;font-size:18px">Mode Survie</h2></div>
    <div class="sv-hero"><span class="neuf">NOUVEAU</span><p class="titre">Jusqu’où iras-tu&nbsp;?</p><p>Les questions s’enchaînent. Une seule erreur, et c’est fini.</p>${imgSure(IMG.boscoMega, "Bosco au mégaphone", "")}</div>
    <div class="sv-regles">
      <div class="sv-regle"><span class="ic" aria-hidden="true">✕</span><span><b>Une erreur, c’est éliminé</b><br><small>Toutes les familles, dans le désordre</small></span></div>
      <div class="sv-regle"><span class="ic" aria-hidden="true">⏱</span><span><b>Le chrono accélère</b><br><small>20 s, puis 15 s, puis 10 s tous les 10 paliers</small></span></div>
      <div class="sv-regle"><span class="ic" aria-hidden="true">50/50</span><span><b>Un joker par partie</b><br><small>Il retire une mauvaise réponse</small></span></div>
    </div>
    <div class="sv-recs">
      <div class="sv-rec"><b>${svRecord()}</b><span>Ton record</span></div>
      <div class="sv-rec ag" id="svRecAg"><b>–</b><span>Record ${esc(S.agence && S.agence !== "Autre" ? S.agence : "agence")}</span></div>
      <div class="sv-rec" id="svRecAc"><b>–</b><span>Record de l’académie</span></div>
    </div>
    <button class="btn btn-main" id="svGo" style="margin-top:6px">Lancer la survie</button>
    <p class="small" style="text-align:center;margin:0">Un classement à part, remis à zéro chaque semaine.</p>
  </section>`;
  document.getElementById("back").onclick = () => academie();
  document.getElementById("svGo").onclick = survieLancer;
  window.scrollTo(0, 0);
  if (!sb || !ME) return;
  await svRattraper();
  try {
    const [ac, ag] = await Promise.all([
      sb.from("survie").select("prenom,nom,record").order("record", {ascending: false}).limit(1),
      S.agence && S.agence !== "Autre" ? sb.from("survie").select("prenom,nom,record").eq("agence", S.agence).order("record", {ascending: false}).limit(1) : Promise.resolve({data: []})
    ]);
    const a = (ac.data || [])[0], g = (ag.data || [])[0];
    const recAc = document.getElementById("svRecAc"), recAg = document.getElementById("svRecAg");
    if (recAc && a) recAc.innerHTML = `<b>${a.record}</b><span>Record de l’académie<br>${svNom(a)}</span>`;
    if (recAg && g) recAg.innerHTML = `<b>${g.record}</b><span>Record ${esc(S.agence)}<br>${svNom(g)}</span>`;
  } catch(e) {}
}

/* La partie */
function survieLancer(){
  SV.n = 0; SV.joker = true; SV.file = shuffle(Q.slice()); SV.verrou = false;
  survieQuestion();
}
function survieQuestion(){
  svArret();
  if (!SV.file.length) SV.file = shuffle(Q.slice());
  SV.q = SV.file.pop(); SV.verrou = false;
  SV.opts = shuffle(SV.q.a.map((t, k) => ({t, ok: k === 0})));
  const n = SV.n, palier = Math.min(3, Math.floor(n / 10)), duree = svDuree(n);
  const reste = svRecord() > n ? `encore ${svRecord() - n} pour battre ton record` : (svRecord() ? "nouveau record en cours !" : "ta première série");
  $app.innerHTML = `<section class="sv">
    <div class="sv-tete"><button class="icon-btn" id="svQuit" aria-label="Abandonner">✕</button><span style="flex:1"></span>
      <span class="pill">Record : ${svRecord()}</span>
      <button class="sv-joker" id="svJoker" ${SV.joker ? "" : "disabled"} aria-label="Joker 50/50 : retire une mauvaise réponse">Joker 50/50</button></div>
    <div class="sv-compteur"><span class="nb">${n}</span><span style="flex:1;display:flex;flex-direction:column;gap:6px">
      <b style="font-size:15px">question${n > 1 ? "s" : ""} d’affilée</b>
      <span class="sv-paliers" role="img" aria-label="Palier ${palier + 1} sur 4">${[0, 1, 2, 3].map(k => `<i class="${k < palier ? "ok" : k === palier ? "ici" : ""}"></i>`).join("")}</span>
      <span style="font-size:12px;color:#C9BEB7">Palier ${palier + 1} · ${duree} s par question · ${reste}</span></span></div>
    <div class="sv-chrono" id="svChrono"><span class="barre"><span id="svBarre" style="width:100%"></span></span><b id="svSec">${duree} s</b></div>
    <span class="small qcount" style="font-weight:700;margin:0"><span>Question ${n + 1}</span>${typeof pastilleFam === "function" ? pastilleFam(SV.q) : ""}</span>
    ${SV.q.img && IMG[SV.q.img] ? `<div class="qimg"><img src="${IMG[SV.q.img]}" alt=""></div>` : ""}
    <h2 class="prompt" style="margin:0">${esc(SV.q.q)}</h2>
    <div class="answers">${SV.opts.map((o, i) => `<button class="ans" data-i="${i}"><span class="k forme f${i % 3}" aria-hidden="true">${typeof FORMES !== "undefined" ? FORMES[i % 3] : ""}</span><span>${esc(o.t)}</span></button>`).join("")}</div>
  </section>`;
  document.getElementById("svQuit").onclick = () => { if (confirm("Abandonner la partie ? Ta série s’arrête ici.")) survieFin(null, "abandon"); };
  document.getElementById("svJoker").onclick = () => {
    if (!SV.joker || SV.verrou) return; SV.joker = false;
    const faux = SV.opts.map((o, i) => o.ok ? -1 : i).filter(i => i >= 0);
    const x = faux[Math.floor(Math.random() * faux.length)];
    const b = $app.querySelector(`.ans[data-i="${x}"]`); if (b) { b.classList.add("cache"); b.disabled = true; }
    document.getElementById("svJoker").disabled = true;
  };
  $app.querySelectorAll(".ans").forEach(b => b.onclick = () => survieRepondre(+b.dataset.i));
  SV.fin = performance.now() + duree * 1000;
  SV.minuteur = setInterval(() => {
    const r = Math.max(0, SV.fin - performance.now());
    const barre = document.getElementById("svBarre"), sec = document.getElementById("svSec"), ch = document.getElementById("svChrono");
    if (!barre) { svArret(); return; }
    barre.style.width = (r / (duree * 10)) + "%"; sec.textContent = Math.ceil(r / 1000) + " s";
    ch.classList.toggle("urgent", r < 5000);
    if (r <= 0) survieRepondre(-1);
  }, 100);
  window.scrollTo(0, 0);
}
function survieRepondre(i){
  if (SV.verrou) return; SV.verrou = true; svArret();
  const bon = SV.opts.findIndex(o => o.ok);
  const boutons = [...$app.querySelectorAll(".ans")];
  boutons.forEach(b => b.disabled = true);
  if (boutons[bon]) boutons[bon].classList.add("bon");
  if (i === bon) {
    SV.n++;
    try { if (S.reg && S.reg.vib !== false && navigator.vibrate) navigator.vibrate(40); } catch(e) {}
    if (SV.n % 5 === 0 && typeof bienJoue === "function") bienJoue(0, "Brillant", `Série de ${SV.n}`);
    setTimeout(survieQuestion, SV.n % 5 === 0 ? 1300 : 550);
  } else {
    if (i >= 0 && boutons[i]) boutons[i].classList.add("faux");
    try { if (navigator.vibrate) navigator.vibrate(220); } catch(e) {}
    setTimeout(() => survieFin(SV.q, i >= 0 ? SV.opts[i].t : "Temps écoulé"), 1100);
  }
}

/* Fin de partie */
async function survieFin(q, maReponse){
  svArret();
  const n = SV.n, ancien = svRecord(), record = n > ancien;
  S.survie = Object.assign({}, S.survie, {record: Math.max(ancien, n)}); save();
  const bonne = q ? q.a[0] : "";
  $app.innerHTML = `<section class="sv">
    <div class="sv-fin-hero"><div style="flex:1;padding-bottom:18px">
      <p class="hand" style="margin:0;font-size:40px;line-height:1">${maReponse === "abandon" ? "Partie arrêtée" : "Éliminé !"}</p>
      <p style="margin:8px 0 0;display:flex;align-items:baseline;gap:6px"><b style="font-size:54px;line-height:1">${n}</b><span style="font-weight:700">question${n > 1 ? "s" : ""} d’affilée</span></p>
      <span class="pill" style="display:inline-block;margin-top:8px;background:#1D1D1B;color:#FDD400">${record ? "Nouveau record !" : `Ton record reste ${ancien}`}</span>
    </div>${imgSure(record ? IMG.boscoChampagne : IMG.boscoSourire, "Bosco, la mascotte B comme bois", "")}</div>
    ${q ? `<div class="sv-piege"><span class="lbl">LA QUESTION QUI T’A PIÉGÉ</span><b style="font-size:15px;line-height:1.3">${esc(q.q)}</b>
      <span style="font-size:14px">Ta réponse : ${esc(maReponse)} · <b style="color:#2F6B6B">Bonne réponse : ${esc(bonne)}</b></span>
      ${q.x ? `<span class="small" style="margin:0;line-height:1.4">${esc(q.x)}</span>` : ""}
      ${FICHES[q.f] ? `<button class="linkbtn" id="svFiche" style="align-self:flex-start">Voir la fiche ${esc(FAM[q.f])}</button>` : ""}</div>` : ""}
    <div class="sv-cl" id="svCl"><b style="display:block;margin-bottom:6px">Survie · ${esc(S.agence && S.agence !== "Autre" ? S.agence : "toute l’académie")} cette semaine</b><p class="small" style="margin:0">Chargement…</p></div>
    <button class="btn btn-main" id="svRe">Rejouer</button>
    <div class="sv-liens"><button class="linkbtn" id="svDuel">Défier un collègue</button><button class="linkbtn" id="svPart">Partager</button><button class="linkbtn" id="svAc">Académie</button></div>
  </section>`;
  document.getElementById("svRe").onclick = survieLancer;
  document.getElementById("svAc").onclick = () => academie();
  document.getElementById("svDuel").onclick = () => { if (typeof ensemble === "function") ensemble(); else academie(); };
  document.getElementById("svPart").onclick = () => {
    const t = `J’ai tenu ${n} question${n > 1 ? "s" : ""} d’affilée en mode Survie sur l’académie B comme bois. Tu fais mieux ? https://b-comme-bois.github.io/academie/`;
    if (navigator.share) navigator.share({text: t}).catch(() => {}); else { try { navigator.clipboard.writeText(t); alert("Texte copié !"); } catch(e) {} }
  };
  const f = document.getElementById("svFiche"); if (f) f.onclick = () => openFiche(q.f);
  if (record && n >= 5 && typeof bienJoue === "function") setTimeout(() => bienJoue(0, "Bravo", "Nouveau record !"), 400);
  window.scrollTo(0, 0);
  if (!sb || !ME) { document.querySelector("#svCl p").textContent = "Connecte-toi pour entrer au classement."; return; }
  const sem = svSemaine();
  const envoye = await svEnvoyer(n, sem);
  if (!envoye) {
    const p = document.querySelector("#svCl p"); if (p) p.textContent = "Tu es hors ligne : ton score est gardé, il sera envoyé au retour du réseau.";
    return;
  }
  try {
    let qq = sb.from("survie").select("joueur,prenom,nom,record_semaine").eq("semaine", sem).order("record_semaine", {ascending: false}).limit(50);
    if (S.agence && S.agence !== "Autre") qq = qq.eq("agence", S.agence);
    const {data} = await qq; const l = (data || []).filter(x => x.record_semaine > 0);
    const i = l.findIndex(x => x.joueur === ME.id);
    const ligne = (x, r, moi) => `<div class="ligne${moi ? " moi" : ""}"><span class="rg">${r}</span><span>${moi ? "Toi" : svNom(x)}</span><b>${x.record_semaine}</b></div>`;
    let h = l.slice(0, 3).map((x, k) => ligne(x, k + 1, k === i)).join("");
    if (i >= 3) h += ligne(l[i], i + 1, true);
    const devant = i > 0 ? l[i - 1] : null;
    const cl = document.getElementById("svCl"); if (!cl) return;
    cl.innerHTML = cl.querySelector("b").outerHTML + (h || `<p class="small" style="margin:0">Personne n’a encore joué cette semaine.</p>`)
      + (devant ? `<p class="small" style="margin:6px 0 0">Encore ${devant.record_semaine - l[i].record_semaine + 1} pour passer devant ${svNom(devant)}.</p>` : i === 0 ? `<p class="small" style="margin:6px 0 0">Tu mènes cette semaine !</p>` : "");
  } catch(e) {}
}

/* L’entrée dans l’académie : le bandeau noir sous l’action du jour (maquette « Carte de l’accueil », proposition B) */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .sv-bandeau{position:relative;display:block;width:100%;box-sizing:border-box;text-align:left;border:0;cursor:pointer;background:#1D1D1B;color:#F7F0EA;border-radius:24px;padding:18px;min-height:150px;overflow:hidden;margin:14px 0 16px;font-family:inherit}
  .sv-bandeau .neuf{display:inline-block;background:#DE1729;color:#fff;border-radius:999px;padding:3px 10px;font-size:11px;font-weight:800;letter-spacing:1px}
  .sv-bandeau .t{display:block;margin:8px 0 0;font-family:var(--manuscrite);font-size:34px;line-height:.95;color:#FDD400;max-width:210px;position:relative;z-index:1}
  .sv-bandeau .s{display:block;margin:6px 0 12px;font-size:14px;max-width:200px;position:relative;z-index:1}
  .sv-bandeau .cta{display:inline-flex;align-items:center;background:#FDD400;color:#1D1D1B;border-radius:12px;padding:9px 16px;font-weight:800;font-size:15px;box-shadow:0 3px 0 #C9A800;position:relative;z-index:1}
  .sv-bandeau img{position:absolute;right:-14px;bottom:-8px;width:135px;height:auto;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,0 56%,7.5% 56%,7.5% 39.5%,0 39.5%)}
  .sv-bandeau:hover .cta{filter:brightness(1.05)}
  @media (min-width:1100px){.sv-bandeau{min-height:170px;padding:22px 24px}.sv-bandeau .t{font-size:40px;max-width:none}.sv-bandeau .s{max-width:none}.sv-bandeau img{width:150px;right:24px}}`;
  document.head.appendChild(st);
})();
const _acadSv = academie;
academie = function(){
  svArret();
  _acadSv();
  const action = document.getElementById("actionJour");
  if (!action || document.getElementById("survieGo")) return;
  const rec = svRecord();
  action.insertAdjacentHTML("afterend", `<button class="sv-bandeau" id="survieGo" type="button" aria-label="Mode Survie : relever le défi">
    ${rec ? `<span class="neuf" style="background:#F49910;color:#1D1D1B">TON RECORD : ${rec}</span>` : `<span class="neuf">NOUVEAU</span>`}
    <span class="t">Mode Survie</span>
    <span class="s">Jusqu’où iras-tu ? Une erreur et c’est fini.</span>
    <span class="cta">Relever le défi →</span>
    ${imgSure(IMG.boscoMega, "", "")}
  </button>`);
  document.getElementById("survieGo").onclick = survieEntree;
};
