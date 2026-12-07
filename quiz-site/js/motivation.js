/* ---------- Étape 7 : motivation et usage au comptoir ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .cert-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
  .fiche-search{width:100%;font:inherit;font-size:16px;padding:12px 14px 12px 40px;border-radius:14px;border:2px solid var(--line);background:var(--bg) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2.5' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='M20 20l-3.5-3.5'/%3E%3C/svg%3E") no-repeat 14px center;color:var(--text);margin:0 0 6px}
  .fam-chips .chip.vide{opacity:.5}
  .bdg .hint{display:block;color:var(--terra);font-weight:700;font-size:12px;margin-top:2px}
  .bdg.off.proche{opacity:1!important;filter:none!important;outline:2px dashed #E5AB85;outline-offset:-2px}
  .defi-info{display:block;margin-top:3px;font-weight:700;opacity:.95}`;
  document.head.appendChild(st);
})();

/* ---------- 1. Certificat téléchargeable et partageable ---------- */
async function imageCertificat(){
  const W = 1600, H = 1130, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  try { await document.fonts.ready; } catch(e) {}
  const F = (w, s) => `${w} ${s}px Poppins, Arial, sans-serif`;
  x.fillStyle = "#F7F0EA"; x.fillRect(0, 0, W, H);
  x.fillStyle = "#FCD415"; x.fillRect(0, 0, W, 22); x.fillRect(0, H - 22, W, 22);
  x.strokeStyle = "#C77660"; x.lineWidth = 6; x.strokeRect(60, 70, W - 120, H - 140);
  x.strokeStyle = "#E5AB85"; x.lineWidth = 2; x.strokeRect(80, 90, W - 160, H - 180);
  try {
    const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = IMG.logo; });
    x.fillStyle = "#FFFFFF"; x.beginPath(); x.arc(W / 2, 220, 92, 0, Math.PI * 2); x.fill();
    x.drawImage(img, W / 2 - 80, 140, 160, 160);
  } catch(e) {}
  x.textAlign = "center"; x.fillStyle = "#C77660"; x.font = F(800, 30);
  x.fillText("C E R T I F I C A T", W / 2, 370);
  x.fillStyle = "#1D1D1B"; x.font = F(800, 64); x.fillText(maitre() ? "Maître panneautier" : "Expert panneaux d’agencement", W / 2, 460);
  x.fillStyle = "#6B625C"; x.font = F(500, 30); x.fillText("décerné à", W / 2, 530);
  x.fillStyle = "#C77660"; x.font = F(800, 86); x.fillText([S.name, S.nom].filter(Boolean).join(" ") || "Expert", W / 2, 640);
  if (S.agence && S.agence !== "Autre") { x.fillStyle = "#1D1D1B"; x.font = F(700, 36); x.fillText(S.agence, W / 2, 700); }
  const st = NIV_CERT.reduce((s, n) => s + ((S.prog[n] && S.prog[n].stars) || 0), 0);
  for (let i = 0; i < 15; i++) { x.fillStyle = i < st ? "#FCD415" : "#E6D9CE"; x.font = F(400, 40); x.fillText("★", W / 2 - 7 * 46 + i * 46, 790); }
  x.fillStyle = "#1D1D1B"; x.font = F(600, 30);
  x.fillText(`${st}/24 étoiles · ${fmt(totalPts())} points`, W / 2, 850);
  const d = new Date(S.certDate || Date.now()).toLocaleDateString("fr-FR", {day: "numeric", month: "long", year: "numeric"});
  x.fillStyle = "#6B625C"; x.font = F(500, 28); x.fillText(`Les 20 familles de panneaux maîtrisées le ${d}`, W / 2, 900);
  x.fillStyle = "#1D1D1B"; x.font = F(800, 26); x.fillText("L’académie B comme bois", W / 2, 990);
  x.fillStyle = "#8A817B"; x.font = F(500, 22); x.fillText("Bouney · Beaumartin · Batibois · DockBois", W / 2, 1026);
  return new Promise(ok => c.toBlob(ok, "image/png"));
}
const _certM = certificate;
certificate = function(){
  _certM();
  const hint = [...$app.querySelectorAll("p.small")].find(p => /capture/.test(p.textContent)); if (!hint) return;
  hint.outerHTML = `<div class="cert-actions"><button class="btn btn-main" id="certDl">Télécharger</button><button class="btn btn-jaune" id="certShare">Partager</button></div>`;
  const nomF = `certificat-${(S.name || "expert").toLowerCase().replace(/[^a-z0-9]+/gi, "-")}.png`;
  document.getElementById("certDl").onclick = async () => {
    const b = await imageCertificat(), u = URL.createObjectURL(b), a = document.createElement("a");
    a.href = u; a.download = nomF; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  };
  document.getElementById("certShare").onclick = async () => {
    const texte = `🎓 Je suis certifié « ${maitre() ? "Maître panneautier" : "Conseiller certifié Agencement"} » sur l’académie B comme bois !`;
    try {
      const f = new File([await imageCertificat()], nomF, {type: "image/png"});
      if (navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f], text: texte}); return; }
      if (navigator.share) { await navigator.share({text: texte, url: location.origin + location.pathname}); return; }
    } catch(e) { if (e && e.name === "AbortError") return; }
    window.open("https://wa.me/?text=" + encodeURIComponent(texte + " " + location.origin + location.pathname), "_blank", "noopener");
  };
};

/* ---------- 2. Classement du mois ---------- */
const moisCle = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
const moisNom = () => new Date().toLocaleDateString("fr-FR", {month: "long", year: "numeric"});
const MLB = {rows: [], state: "init"};
async function noterPointsMois(n, score){
  const k = moisCle();
  if (!S.mois || S.mois.k !== k) S.mois = {k, best: {}};
  S.mois.best[n] = Math.max(S.mois.best[n] || 0, score); save();
  if (!sb || !ME) return;
  try {
    const {data} = await sb.from("points_mois").select("best").eq("joueur", ME.id).eq("mois", k).maybeSingle();
    const best = Object.assign({}, (data && data.best) || {});
    Object.entries(S.mois.best).forEach(([lv, v]) => { best[lv] = Math.max(best[lv] || 0, v); });
    S.mois.best = best; save();
    const total = Object.values(best).reduce((s, v) => s + v, 0);
    await sb.from("points_mois").upsert({joueur: ME.id, mois: k, prenom: (S.name || "").slice(0, 24), nom: (S.nom || "").slice(0, 40), agence: S.agence || "", best, total, maj: new Date().toISOString()});
    MLB.state = "init";
  } catch(e) {}
}
async function chargerMois(){
  if (!sb || !ME) return;
  MLB.state = "loading";
  const {data, error} = await sb.from("points_mois").select("joueur,prenom,nom,agence,total").eq("mois", moisCle()).gt("total", 0).order("total", {ascending: false}).limit(200);
  MLB.rows = data || []; MLB.state = error ? "error" : "ok";
  if (typeof onLB === "function" && LBTAB === "mois") onLB();
}
function drawMois(){
  const fin = new Date(); fin.setMonth(fin.getMonth() + 1, 1);
  const head = `<p class="small" style="margin:0 0 12px">Classement de ${moisNom()} : la somme de tes meilleurs scores de chaque niveau joué ce mois-ci. Tout le monde repart à zéro le ${fin.toLocaleDateString("fr-FR", {day: "numeric", month: "long"})}.</p>`;
  if (MLB.state !== "ok") return head + `<div class="note">${MLB.state === "error" ? "Le classement du mois n’est pas disponible pour le moment." : "Chargement…"}</div>`;
  return head + (MLB.rows.length ? `<div class="lb">${MLB.rows.map((r, i) => `
    <div class="lbrow${r.joueur === ME.id ? " me" : ""}">
      <span class="rank${i < 3 ? " r" + (i + 1) : ""}">${i + 1}</span>
      <span class="lbname"><b>${shortName(r)}</b><small>${esc(r.agence || "—")}</small></span>
      <span class="lbpts">${fmt(r.total)} pts</span>
    </div>`).join("")}</div>` : `<div class="note">Personne n’a encore joué ce mois-ci. À toi d’ouvrir le bal !</div>`);
}
const _djM = drawJoueurs;
drawJoueurs = function(){ return LBTAB === "mois" ? drawMois() : _djM(); };
const _lbM = window.leaderboard;
window.leaderboard = function(){
  _lbM();
  const tg = $app.querySelector(".toggle[aria-label='Type de classement']"); if (!tg || document.getElementById("tabMois")) return;
  const dt = tg.querySelector('[data-tab="defi"]'); if (dt) dt.textContent = "Défi";
  const j = tg.querySelector('[data-tab="joueurs"]'); if (j) j.textContent = "Général";
  j.insertAdjacentHTML("afterend", `<button id="tabMois" aria-pressed="${LBTAB === "mois"}">Ce mois-ci</button>`);
  const tm = document.getElementById("tabMois");
  tm.onclick = () => {
    LBTAB = "mois";
    tg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === tm));
    if (MLB.state !== "loading") chargerMois();
    onLB && onLB();
  };
  tg.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => tm.setAttribute("aria-pressed", "false")));
  if (LBTAB === "mois") { chargerMois(); onLB && onLB(); }
};
const _eM = window.end;
window.end = function(){
  const n = G && G.mode === "jeu" && !G.defi && !G.duel && !G.jour ? G.n : 0, sc = G ? G.score : 0;
  const r = _eM();
  if (n && sc > 0) noterPointsMois(n, sc);
  return r;
};

/* ---------- 3. Recherche dans les fiches ---------- */
const _fichesM = window.fiches;
window.fiches = function(from){
  _fichesM(from);
  const chips = $app.querySelector(".fam-chips"); if (!chips) return;
  chips.querySelectorAll("[data-ff]").forEach(b => { if (!FICHES_SF[b.dataset.ff]) b.classList.add("vide"); });
  const corps = document.createElement("div"); corps.id = "fichesCorps";
  while (chips.nextSibling) corps.appendChild(chips.nextSibling);
  chips.insertAdjacentHTML("afterend", `<input class="fiche-search" id="ficheQ" type="search" placeholder="Rechercher un produit : compact, placage, résine…" aria-label="Rechercher un produit"><div id="fichesRes"></div>`);
  document.getElementById("fichesRes").after(corps);
  const q = document.getElementById("ficheQ"), res = document.getElementById("fichesRes");
  const norm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  q.oninput = () => {
    const v = norm(q.value.trim());
    if (!v) { res.innerHTML = ""; corps.style.display = ""; return; }
    const ks = Object.keys(FICHES).filter(k => norm(FAM[k] + " " + JSON.stringify(FICHES[k])).includes(v));
    corps.style.display = "none";
    res.innerHTML = ks.length ? `<p class="small" style="margin:6px 0 10px">${ks.length} fiche${ks.length > 1 ? "s" : ""} trouvée${ks.length > 1 ? "s" : ""}</p><div class="fgrid">${ks.map(k => `<button class="fcard" data-f="${k}"><span class="fi"><img src="${IMG[FICHES[k].img]}" alt=""></span><b>${FAM[k]}</b><small>${FICHES[k].aspect}</small></button>`).join("")}</div>`
      : `<div class="note" style="margin-top:8px">Aucune fiche pour « ${esc(q.value)} » pour l’instant.</div>`;
    res.querySelectorAll(".fcard").forEach(b => b.onclick = () => openFiche(b.dataset.f));
  };
};

/* ---------- 4. Défi de la semaine enrichi ---------- */
const DINFO = {n: null, best: 0, t: 0};
const finDefi = () => { const j = new Date().getDay(); return j === 0 ? "Dernier jour aujourd’hui" : j === 6 ? "Se termine demain" : "Se termine dimanche"; };
async function chargerDefiInfo(){
  if (!sb || !ME || Date.now() - DINFO.t < 60000) return;
  const {data, count} = await sb.from("defis").select("score", {count: "exact"}).eq("semaine", DEFI.key).order("score", {ascending: false}).limit(1);
  DINFO.n = count || 0; DINFO.best = data && data[0] ? data[0].score : 0; DINFO.t = Date.now();
  majDefiInfo();
}
function texteDefiInfo(){
  const p = [finDefi()];
  if (DINFO.n !== null) p.push(DINFO.n ? `${DINFO.n} participant${DINFO.n > 1 ? "s" : ""} · record ${fmt(DINFO.best)} pts` : "Personne ne l’a encore joué");
  return p.join(" · ");
}
function majDefiInfo(){
  const p = document.querySelector("#defiGo p"); if (!p) return;
  let s = p.querySelector(".defi-info"); if (!s) { s = document.createElement("span"); s.className = "defi-info"; p.appendChild(s); }
  s.textContent = texteDefiInfo();
}
const _acadM = academie;
academie = function(){ _acadM(); majDefiInfo(); chargerDefiInfo(); };
const _ddM = drawDefi;
drawDefi = function(){
  const html = _ddM();
  const rows = (DLB && DLB.rows) || [];
  const info = `${finDefi()} · ${rows.length} participant${rows.length > 1 ? "s" : ""}${rows[0] ? ` · record ${fmt(rows[0].score)} pts` : ""}`;
  return html.replace(/(<p class="small" style="margin:0 0 12px">)/, `$1<b>${info}</b><br>`);
};

/* ---------- 5. Badges : les plus proches d’abord ---------- */
function indiceBadge(id){
  const lvl = LEVELS.find(l => l.badge === id);
  if (lvl) {
    const s = (S.prog[lvl.n] && S.prog[lvl.n].stars) || 0;
    if (s) return {score: 80 + s * 5, hint: `Tu as ${s} ★ au niveau ${lvl.n} : vise le sans-faute`};
    return unlocked(lvl.n) ? {score: 55, hint: `Niveau ${lvl.n} débloqué : tente le sans-faute`} : {score: 10, hint: `Débloque d’abord le niveau ${lvl.n}`};
  }
  if (id === "diplome") { const r = 8 - niveauxReussis(); return {score: 100 - r * 12, hint: `Plus que ${r} niveau${r > 1 ? "x" : ""} à réussir`}; }
  if (id === "sansfaute") { const m = Math.max(0, ...LEVELS.map(l => l.n).map(n => (S.prog[n] && S.prog[n].stars) || 0)); return {score: m >= 2 ? 88 : 60, hint: "Fais 10/10 sur n’importe quel niveau"}; }
  if (id === "serie10") return {score: 45, hint: "Enchaîne 10 bonnes réponses d’affilée"};
  if (id === "eclair") return {score: 40, hint: "Réussis un niveau en moins de 5 s par question"};
  return {score: 30, hint: ""};
}
const _profM = window.profile;
window.profile = function(){
  _profM();
  const box = $app.querySelector(".badges"); if (!box) return;
  const ids = Object.keys(BADGES), items = [...box.children];
  const order = ids.map((id, i) => ({id, el: items[i], got: S.badges.includes(id), ...indiceBadge(id)}))
    .sort((a, b) => (a.got - b.got) || (b.score - a.score));
  order.forEach((o, i) => {
    if (!o.el) return;
    if (!o.got && i < 3) o.el.classList.add("proche");
    if (!o.got && o.hint) { const sm = o.el.querySelector("small"); if (sm) sm.insertAdjacentHTML("afterend", `<span class="hint">${esc(o.hint)}</span>`); }
    box.appendChild(o.el);
  });
};
