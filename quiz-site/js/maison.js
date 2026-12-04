/* ---------- Ma maison (bloc 1, phase de test) ----------
   Les quiz rapportent des planches ; les planches s’échangent contre les produits de la famille Agencement,
   que l’on pose dans sa maison. Finir le module ouvre le rayon ; les coffres offrent les autres produits ;
   un chantier client par semaine. Cahier des charges « Ma maison B comme bois », maquettes « Ma maison ».
   Tout est calculé et vérifié par la base (supabase-maison.sql) : cet écran ne fait qu’afficher et demander.
   Pendant le test, seuls les administrateurs et les testeurs désignés voient la maison. */
const MAISON = {etat: null, dernier: 0};

/* Les six emplacements du bloc 1. Chaque produit n’est proposé que là où sa fiche de l’académie cite cet usage. */
const M_EMP = [
  {id: "plan", nom: "Le plan de travail", ou: "Cuisine"},
  {id: "meubles", nom: "Les meubles de cuisine", ou: "Cuisine"},
  {id: "credence", nom: "La crédence", ou: "Cuisine"},
  {id: "table", nom: "La table", ou: "Séjour"},
  {id: "terrasse", nom: "La table de terrasse", ou: "Extérieur"},
  {id: "plaque", nom: "La plaque de la maison", ou: "Extérieur"}
];
/* Teintes du dessin (indicatives, en attendant les photos et décors du catalogue) */
const M_COUL = {mel: "#FAF7F2", strat: "#C99A63", compact: "#3C3F45", hdf: "#6B6F76", composite: "#C9CED3", ptagglo: "#D9B382",
  solid: "#F2F0EA", essf: "#B8854F", placage: "#9A6A3C", about: "#D9A066", nonabout: "#C98F52", troisplis: "#E2BE8A"};
const M_GAMME = {entree: "Entrée de gamme", milieu: "Milieu de gamme", haut: "Haut de gamme"};
const M_ESSENCE = {pin: ["Coffre en pin", "#E9C98F", "#D4AE6E", "#B78D4E"], chene: ["Coffre en chêne", "#C99A63", "#AE7F4A", "#8A6034"], noyer: ["Coffre en noyer", "#7A4E33", "#5F3A24", "#432716"]};

const mPlanche = t => `<svg class="m-pl" width="${Math.round((t || 16) * 1.5)}" height="${t || 16}" viewBox="0 0 30 20" aria-hidden="true"><path d="M2 4 H21 a6 6 0 0 1 0 12 H2 Z" fill="#F28C28" stroke="#1D1D1B" stroke-width="1.8" stroke-linejoin="round"/><path d="M6 8.4 H17 M6 11.8 H13" stroke="#B5621A" stroke-width="1.4" stroke-linecap="round"/></svg>`;
const mPrix = n => `<span class="m-prix">${mPlanche(14)}${fmt(n)}</span>`;
const mProduit = id => ((MAISON.etat && MAISON.etat.catalogue) || []).find(p => p.produit === id);
const mPossede = id => !!(MAISON.etat && (MAISON.etat.produits || []).includes(id));
const mVignette = (id, t) => { const f = FICHES[id], src = f && IMG[f.img]; return src ? `<img class="m-vig" src="${src}" alt="" width="${t || 56}" height="${t || 56}" loading="lazy" onerror="this.style.visibility='hidden'">` : `<span class="m-vig" style="width:${t || 56}px;height:${t || 56}px;background:${M_COUL[id] || "#E6DCD3"}"></span>`; };

(function(){
  const st = document.createElement("style");
  st.textContent = `
  .mz{display:flex;flex-direction:column;gap:12px;padding-bottom:24px}
  .m-tete{display:flex;align-items:center;gap:10px}.m-tete h2{margin:0;font-size:19px;flex:1}
  .m-solde{display:inline-flex;align-items:center;gap:6px;background:#1D1D1B;color:#FDD400;border-radius:999px;padding:6px 12px 6px 9px;font-size:15px;font-weight:800;white-space:nowrap;flex:none}
  .m-prix{display:inline-flex;align-items:center;gap:5px;font-weight:800;white-space:nowrap}
  .m-test{display:inline-block;background:#1D1D1B;color:#FDD400;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:800;letter-spacing:.5px;vertical-align:2px;margin-left:4px}
  .m-bandeau{margin:0;background:#1D1D1B;color:#F7F0EA;border-radius:14px;padding:9px 14px;font-size:13.5px}
  .m-vue{background:linear-gradient(180deg,#CFE2F7,#EAF3FB);border-radius:24px;overflow:hidden}
  .m-vue svg{display:block;width:100%;height:auto}
  .m-marq{cursor:pointer}.m-marq:focus-visible circle{stroke:#1D1D1B;stroke-width:3}
  .m-carte{background:var(--surface);border-radius:20px;padding:12px 14px;display:flex;align-items:center;gap:12px;font-size:15px;line-height:1.3;color:var(--text);width:100%;text-align:left;box-sizing:border-box}
  .m-carte .tx{flex:1;min-width:0}.m-carte small{display:block;font-size:13px;color:var(--muted)}
  .m-carte.sel{outline:2.5px solid var(--text)}.m-carte.gris{opacity:.62}
  .m-noir{background:#1D1D1B;color:#F7F0EA}.m-noir small{color:#D9CFC6}.m-noir b{color:#FDD400}
  .m-jauge{height:10px;border-radius:5px;background:var(--line);overflow:hidden}.m-jauge i{display:block;height:100%;background:#C77660;border-radius:5px}
  .m-vig{border-radius:14px;object-fit:cover;flex:none;border:1px solid rgba(0,0,0,.12);display:block}
  .m-btn{border:0;background:#FDD400;color:#1D1D1B;border-radius:14px;padding:9px 14px;font:800 14.5px Jost,system-ui,sans-serif;box-shadow:0 4px 0 #C9A800;cursor:pointer;flex:none;display:inline-flex;align-items:center;gap:6px}
  .m-btn[disabled]{background:var(--line);box-shadow:none;color:var(--muted);cursor:default}
  .m-tag{display:inline-block;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700;background:var(--line);color:var(--text)}
  .m-tag.ok{background:#DDEDE7;color:#2F6B6B}
  .m-h{margin:6px 0 0;font-size:16px;font-weight:800}
  .m-info{margin:0;font-size:14px;color:#B3121F;font-weight:700;min-height:1.2em}
  .m-rep{display:block;width:100%;text-align:left;background:var(--surface);color:var(--text);border:2px solid var(--line);border-radius:16px;padding:12px 14px;font:700 15.5px Jost,system-ui,sans-serif;cursor:pointer}
  .m-rep.bon{background:#DDEDE7;border-color:#5F9595;color:#1D1D1B}.m-rep.faux{background:#FBE3E4;border-color:#DE1729;color:#1D1D1B}
  #maisonGo .m-mini{width:44px;height:44px;border-radius:14px;background:var(--poussin);display:grid;place-items:center;flex:none}
  @media (min-width:1100px){.mz{max-width:560px;margin:0 auto}}`;
  document.head.appendChild(st);
})();

/* ----- Les échanges avec la base ----- */
function maisonRecu(d){ if (d && d.etat) d = d.etat; if (d && typeof d === "object" && "acces" in d) MAISON.etat = d; return MAISON.etat; }
async function maisonCharger(){
  if (!sb || !ME || navigator.onLine === false) return MAISON.etat;
  try { const {data, error} = await sb.rpc("maison_etat"); if (!error) maisonRecu(data); } catch(e) {}
  MAISON.dernier = Date.now();
  return MAISON.etat;
}
async function maisonAppel(nom, args){
  if (navigator.onLine === false) throw new Error("Il faut du réseau pour faire ça.");
  const {data, error} = await sb.rpc(nom, args);
  if (error) throw new Error(/planches/i.test(error.message || "") ? "Il te manque des planches." : /Rayon/i.test(error.message || "") ? "Termine le module Agencement pour ouvrir ce rayon." : "Ça n’a pas marché. Réessaie dans un instant.");
  return data;
}

/* ----- Le dessin de la maison, en perspective et par couches ----- */
function maisonSvg(poses, marqueurs){
  const S0 = 30, cx = 195, cy = 118;
  const p = (x, y, z) => [cx + (x - y) * S0 * 0.866, cy + (x + y) * S0 * 0.5 - z * S0];
  const pts = a => a.map(q => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ");
  const poly = (a, f, x) => `<polygon points="${pts(a)}" fill="${f}" stroke="#3A1F14" stroke-width="1.2" stroke-linejoin="round" ${x || ""}/>`;
  const ton = (c, k) => "#" + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("");
  const vide = 'stroke-dasharray="5 4" fill-opacity=".4"';
  const boite = (x, y, z, dx, dy, dz, c, x2) => poly([p(x, y + dy, z), p(x + dx, y + dy, z), p(x + dx, y + dy, z + dz), p(x, y + dy, z + dz)], ton(c, .86), x2)
    + poly([p(x + dx, y, z), p(x + dx, y + dy, z), p(x + dx, y + dy, z + dz), p(x + dx, y, z + dz)], ton(c, .72), x2)
    + poly([p(x, y, z + dz), p(x + dx, y, z + dz), p(x + dx, y + dy, z + dz), p(x, y + dy, z + dz)], c, x2);
  const trait = (a, b, c, w) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c || "#3A1F14"}" stroke-width="${w || 1.2}"/>`;
  const c = id => poses && poses[id] ? (M_COUL[poses[id]] || "#D9B382") : null;
  const W = 5, D = 4.6, H = 2.6; let o = "";
  o += poly([p(-1.2, -1.2, 0), p(7.8, -1.2, 0), p(7.8, 6.6, 0), p(-1.2, 6.6, 0)], "#CFE6B4", 'stroke="#9CC37C"');
  // la terrasse (dalle en lames) et sa table
  o += poly([p(5.15, .8, .03), p(7.4, .8, .03), p(7.4, 4.4, .03), p(5.15, 4.4, .03)], "#D9C3A0");
  for (let i = 1; i < 7; i++) o += trait(p(5.15, .8 + 3.6 * i / 7, .03), p(7.4, .8 + 3.6 * i / 7, .03), "#B89B72", .9);
  const ct = c("terrasse");
  o += boite(5.7, 2.0, .55, 1.2, .9, .07, ct || "#FFFFFF", ct ? "" : vide);
  [[5.78, 2.08], [6.82, 2.08], [5.78, 2.82], [6.82, 2.82]].forEach(q => { o += trait(p(q[0], q[1], .55), p(q[0], q[1], .03), "#3A1F14", 2); });
  // la dalle, le sol et les deux murs du fond
  o += boite(0, 0, -.18, W, D, .18, "#D8D2CA");
  o += poly([p(0, 0, 0), p(W, 0, 0), p(W, D, 0), p(0, D, 0)], "#E8CFA6");
  for (let i = 1; i < 9; i++) o += trait(p(0, D * i / 9, 0), p(W, D * i / 9, 0), "#C9A877", 1);
  o += poly([p(0, 0, 0), p(W, 0, 0), p(W, 0, H), p(0, 0, H)], "#F6F0E8") + poly([p(0, 0, 0), p(0, D, 0), p(0, D, H), p(0, 0, H)], "#EBE2D6");
  o += poly([p(0, 0, H), p(W, 0, H), p(W, -.22, H), p(-.22, -.22, H), p(-.22, D, H), p(0, D, H)], "#D9A066");
  o += poly([p(.7, 0, 1), p(1.9, 0, 1), p(1.9, 0, 2.1), p(.7, 0, 2.1)], "#BFE3F5", 'stroke="#8A5A2B" stroke-width="2"') + trait(p(1.3, 0, 1), p(1.3, 0, 2.1), "#8A5A2B", 2);
  o += poly([p(3.0, 0, 1), p(4.2, 0, 1), p(4.2, 0, 2.1), p(3.0, 0, 2.1)], "#BFE3F5", 'stroke="#8A5A2B" stroke-width="2"') + trait(p(3.6, 0, 1), p(3.6, 0, 2.1), "#8A5A2B", 2);
  // la cuisine : crédence, meubles bas et hauts, plan de travail
  const cc = c("credence"), cm = c("meubles"), cp = c("plan");
  o += poly([p(0, .5, .95), p(0, 4.1, .95), p(0, 4.1, 1.6), p(0, .5, 1.6)], cc || "#FFFFFF", cc ? "" : vide);
  o += boite(0, .5, 0, 1.05, 3.6, .88, cm || "#FFFFFF", cm ? "" : vide);
  if (cm) { [1.4, 2.3, 3.2].forEach(y => { o += trait(p(1.05, y, 0), p(1.05, y, .88), "#3A1F14", 1); }); o += boite(0, .5, 1.6, .6, 2.4, .7, cm) + trait(p(.6, 1.7, 1.6), p(.6, 1.7, 2.3), "#3A1F14", 1); }
  o += boite(0, .45, .88, 1.12, 3.7, .09, cp || "#FFFFFF", cp ? "" : vide);
  if (cp) o += poly([p(.3, 1, .975), p(.85, 1, .975), p(.85, 1.7, .975), p(.3, 1.7, .975)], "#DDE3E8", 'stroke="#6B7480"');
  // la table du séjour
  const cb = c("table");
  o += boite(2.5, 2.3, .7, 1.7, 1.0, .08, cb || "#FFFFFF", cb ? "" : vide);
  if (cb) [[2.6, 2.4], [4.1, 2.4], [2.6, 3.2], [4.1, 3.2]].forEach(q => { o += trait(p(q[0], q[1], .7), p(q[0], q[1], 0), "#8A5A2B", 2.4); });
  // la plaque de la maison, sur son poteau à l'entrée
  const cq = c("plaque");
  o += trait(p(6.2, 5.7, 0), p(6.2, 5.7, 1.05), "#8A5A2B", 4);
  o += boite(5.75, 5.66, .62, .9, .07, .5, cq || "#FFFFFF", cq ? "" : vide);
  // un arbre
  const a = p(7.2, 0.1, 0); o += `<rect x="${(a[0] - 2).toFixed(1)}" y="${(a[1] - 22).toFixed(1)}" width="4" height="22" fill="#8A5A2B"/><circle cx="${a[0].toFixed(1)}" cy="${(a[1] - 32).toFixed(1)}" r="15" fill="#7CBF62" stroke="#4E8E3C" stroke-width="1.2"/>`;
  if (marqueurs !== false) {
    const ou = {plan: p(.56, 2.3, 1.05), meubles: p(1.05, 3.4, .45), credence: p(0, 3.3, 1.3), table: p(3.35, 2.8, .86), terrasse: p(6.3, 2.45, .7), plaque: p(6.2, 5.7, 1.2)};
    M_EMP.forEach(e => {
      const q = ou[e.id], x = q[0].toFixed(0), y = q[1].toFixed(0), fait = !!(poses && poses[e.id]);
      o += `<g class="m-marq" data-emp="${e.id}" role="button" tabindex="0" aria-label="${esc(e.nom)}${fait ? "" : ", à meubler"}"><circle cx="${x}" cy="${y}" r="20" fill="transparent"/>`
        + (fait ? `<circle cx="${x}" cy="${y}" r="10" fill="#5F9595" stroke="#fff" stroke-width="2"/><path d="M${x - 4.5} ${y} l3 3 l5.5 -6.5" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
               : `<circle cx="${x}" cy="${y}" r="11" fill="#FDD400" stroke="#1D1D1B" stroke-width="1.8"/><path d="M${x - 5} ${y} h10 M${x} ${y - 5} v10" stroke="#1D1D1B" stroke-width="2.4" stroke-linecap="round"/>`) + `</g>`;
    });
  }
  return `<svg viewBox="0 0 390 330" role="img" aria-label="Ta maison en perspective">${o}</svg>`;
}
function maisonCoffreSvg(essence, t){
  const e = M_ESSENCE[essence] || M_ESSENCE.pin;
  return `<svg width="${t || 56}" height="${t || 56}" viewBox="0 0 120 110" aria-hidden="true" style="flex:none"><path d="M14 52 V34 a22 22 0 0 1 22 -22 H84 a22 22 0 0 1 22 22 V52 Z" fill="${e[2]}" stroke="#3A1F14" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 52 H106 V96 a6 6 0 0 1 -6 6 H20 a6 6 0 0 1 -6 -6 Z" fill="${e[1]}" stroke="#3A1F14" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 68 H106 M14 85 H106" stroke="${e[3]}" stroke-width="1.6"/><rect x="24" y="14" width="9" height="88" fill="#8E8E93" stroke="#3A1F14" stroke-width="1.6"/><rect x="87" y="14" width="9" height="88" fill="#8E8E93" stroke="#3A1F14" stroke-width="1.6"/><rect x="52" y="46" width="16" height="18" rx="3" fill="#FDD400" stroke="#3A1F14" stroke-width="2"/><circle cx="60" cy="53" r="2.4" fill="#3A1F14"/></svg>`;
}
const mTete = titre => `<div class="m-tete"><button class="icon-btn" id="back" aria-label="Retour">←</button><h2>${titre}</h2><span class="m-solde">${mPlanche(15)}<b>${fmt(MAISON.etat.solde)}</b></span></div>`;

/* ----- L'entrée sur l'accueil : une seule ligne, comme le défi ----- */
function maisonAccueil(){
  if (!ME) { MAISON.etat = null; MAISON.dernier = 0; return; }
  if (MAISON.moi !== ME.id) { MAISON.moi = ME.id; MAISON.etat = null; MAISON.dernier = 0; }
  const poser = () => {
    const e = MAISON.etat, zone = $app.querySelector(".fams"); if (!e || !e.acces || !zone) return;
    const n = Object.keys(e.poses || {}).length, c = (e.coffres || []).length, vieux = document.getElementById("maisonGo");
    const sous = c ? `${c} coffre${c > 1 ? "s" : ""} à ouvrir` : e.nouveau > 0 ? `+ ${fmt(e.nouveau)} planches gagnées` : `${n}/${M_EMP.length} emplacements meublés`;
    const html = `<button class="ac-row" id="maisonGo"><span class="m-mini" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1D1D1B" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9.6 20 V13.4 H14.4 V20 Z" fill="#FDD400" stroke="none"/><path d="M3.2 11 L12 3.8 L20.8 11"/><path d="M5.6 9.4 V20 H18.4 V9.4"/><path d="M9.6 20 V13.4 H14.4 V20"/></svg></span>
      <span class="tx"><b style="font-size:16px">Ma maison<span class="m-test">TEST</span></b><p style="margin:0"><small>${sous}</small></p></span><span class="m-solde">${mPlanche(15)}<b>${fmt(e.solde)}</b></span></button>`;
    if (vieux) vieux.outerHTML = html; else zone.insertAdjacentHTML("beforeend", html);
    document.getElementById("maisonGo").onclick = () => maison();
  };
  poser();
  if (Date.now() - MAISON.dernier > 20000) maisonCharger().then(poser);
}
const _acadMaison = academie;
academie = function(){ _acadMaison(); maisonAccueil(); };

/* ----- Ma maison ----- */
function maison(){
  const e = MAISON.etat; if (!e || !e.acces) return academie();
  const n = Object.keys(e.poses || {}).length, pc = Math.round(n * 100 / M_EMP.length), c = (e.coffres || []).length;
  $app.innerHTML = `<section class="mz">${mTete("Ma maison")}
    <p class="m-bandeau"><b>Phase de test.</b> La maison sera remise à zéro au lancement officiel. Tes quiz, eux, sont gardés.</p>
    <div class="m-vue">${maisonSvg(e.poses)}</div>
    <div class="m-carte" style="flex-direction:column;align-items:stretch;gap:8px"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>Meublée à ${pc} %</b><small>${n} emplacement${n > 1 ? "s" : ""} sur ${M_EMP.length}</small></div><div class="m-jauge"><i style="width:${pc}%"></i></div></div>
    ${e.module ? "" : `<div class="m-carte"><span class="tx"><b>Le rayon Agencement est fermé</b><small>Termine les 5 niveaux du module pour acheter ses produits. Tes planches t’attendent.</small></span></div>`}
    <button class="m-carte ${c ? "m-noir" : ""}" id="mCoffres">${maisonCoffreSvg(c ? e.coffres[0].essence : "pin", 44)}<span class="tx"><b>${c ? `${c} coffre${c > 1 ? "s" : ""} à ouvrir` : "Mes coffres"}</b><small>${c ? "Chaque coffre offre un produit du rayon" : "Comment en gagner"}</small></span>${CHEVRON}</button>
    <button class="m-carte ${e.chantier ? "" : "m-noir"}" id="mChantier"><span class="tx"><b>${e.chantier ? "Chantier client de la semaine : fait" : "Un client t’attend"}</b><small>${e.chantier ? "Le prochain arrive lundi" : "Un bon conseil rapporte 50 planches"}</small></span>${CHEVRON}</button>
    <h3 class="m-h">Les emplacements</h3>
    ${M_EMP.map(x => { const id = (e.poses || {})[x.id], pr = id && mProduit(id); return `<button class="m-carte" data-emp="${x.id}">${id ? mVignette(id, 44) : `<span class="m-vig" style="width:44px;height:44px;display:grid;place-items:center;background:#FDD400;font-weight:800;font-size:22px;color:#1D1D1B">+</span>`}<span class="tx"><b>${esc(x.nom)}</b><small>${esc(x.ou)} · ${pr ? esc(pr.nom) : "à meubler"}</small></span>${CHEVRON}</button>`; }).join("")}
  </section>`;
  window.scrollTo(0, 0);
  document.getElementById("back").onclick = () => academie();
  document.getElementById("mCoffres").onclick = () => maisonCoffres();
  document.getElementById("mChantier").onclick = () => maisonChantier();
  $app.querySelectorAll("[data-emp]").forEach(b => { const go = () => maisonEmplacement(b.dataset.emp); b.onclick = go; b.onkeydown = ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(); } }; });
  if (Date.now() - MAISON.dernier > 20000) maisonCharger();
}

/* ----- Un emplacement : les produits qui y conviennent ----- */
function maisonEmplacement(id, message){
  const e = MAISON.etat, emp = M_EMP.find(x => x.id === id); if (!e || !emp) return maison();
  const pose = (e.poses || {})[id];
  const liste = (e.catalogue || []).filter(p => (p.emplacements || []).includes(id));
  const ligne = p => {
    const a = mPossede(p.produit), f = FICHES[p.produit] || {};
    let action;
    if (a) action = pose === p.produit ? `<span class="m-tag ok">Posé</span>` : `<button class="m-btn" data-poser="${p.produit}">Poser</button>`;
    else if (!p.base) action = `<span class="m-tag">Dans un coffre</span>`;
    else if (!e.module) action = `<span class="m-tag">Rayon fermé</span>`;
    else if (e.solde < p.prix) action = `<button class="m-btn" disabled>${mPrix(p.prix)}</button>`;
    else action = `<button class="m-btn" data-acheter="${p.produit}" data-prix="${p.prix}">${mPrix(p.prix)}</button>`;
    return `<div class="m-carte${pose === p.produit ? " sel" : ""}${!a && !p.base ? " gris" : ""}">${mVignette(p.produit, 56)}<span class="tx"><b>${esc(p.nom)}</b><small>${esc(M_GAMME[p.gamme] || "")}${a ? " · à toi" : ""}</small><small>${esc(f.cle || "")}</small><button class="linkbtn" data-fiche="${p.produit}" style="padding:0;margin-top:2px">Voir la fiche</button></span>${action}</div>`;
  };
  $app.innerHTML = `<section class="mz">${mTete(esc(emp.nom))}
    <div class="m-vue">${maisonSvg(e.poses, false)}</div>
    <p class="m-info" id="mInfo" role="status">${esc(message || "")}</p>
    <h3 class="m-h">${liste.length} produit${liste.length > 1 ? "s" : ""} ${liste.length > 1 ? "conviennent" : "convient"} ici</h3>
    <p class="small" style="margin:0">D’après les usages cités dans les fiches de l’académie.</p>
    ${liste.map(ligne).join("")}
    ${pose ? `<button class="linkbtn" id="mRetirer">Retirer le produit posé</button>` : ""}
  </section>`;
  window.scrollTo(0, 0);
  document.getElementById("back").onclick = () => maison();
  const info = document.getElementById("mInfo");
  const faire = async (b, f) => { b.disabled = true; try { await f(); maisonEmplacement(id); } catch(err) { maisonEmplacement(id, err.message); } };
  $app.querySelectorAll("[data-fiche]").forEach(b => b.onclick = () => openFiche(b.dataset.fiche));
  $app.querySelectorAll("[data-poser]").forEach(b => b.onclick = () => faire(b, async () => maisonRecu(await maisonAppel("maison_poser", {p_emplacement: id, p_produit: b.dataset.poser}))));
  $app.querySelectorAll("[data-acheter]").forEach(b => b.onclick = () => {
    if (!b.dataset.sur) { b.dataset.sur = "1"; b.innerHTML = `Confirmer · ${mPrix(+b.dataset.prix)}`; info.style.color = "var(--muted)"; info.textContent = "Touche encore pour acheter et poser."; return; }
    faire(b, async () => { maisonRecu(await maisonAppel("maison_acheter", {p_produit: b.dataset.acheter})); maisonRecu(await maisonAppel("maison_poser", {p_emplacement: id, p_produit: b.dataset.acheter})); });
  });
  const r = document.getElementById("mRetirer"); if (r) r.onclick = () => faire(r, async () => maisonRecu(await maisonAppel("maison_poser", {p_emplacement: id, p_produit: ""})));
}

/* ----- Les coffres ----- */
function maisonCoffres(resultat){
  const e = MAISON.etat; if (!e) return academie();
  const aDecouvrir = (e.catalogue || []).filter(p => !p.base), eus = aDecouvrir.filter(p => mPossede(p.produit)).length;
  let haut = "";
  if (resultat && resultat.type === "produit") {
    const p = mProduit(resultat.produit) || {nom: resultat.produit}, f = FICHES[resultat.produit] || {}, ou = M_EMP.find(x => (p.emplacements || []).includes(x.id));
    haut = `<div class="m-carte m-noir" style="flex-direction:column;align-items:stretch;gap:10px"><b style="font-size:19px">Nouveau produit offert</b>
      <div style="display:flex;gap:12px;align-items:center">${mVignette(resultat.produit, 64)}<span class="tx"><span style="font-size:18px;font-weight:800;color:#F7F0EA">${esc(p.nom)}</span><small>${esc(M_GAMME[p.gamme] || "")}</small></span></div>
      <small><b style="color:#F7F0EA">Le point à retenir :</b> ${esc(f.cle || "")}</small>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${ou ? `<button class="m-btn" id="mPoserLot" data-emp="${ou.id}">Le poser dans ma maison</button>` : ""}<button class="linkbtn" id="mFicheLot" data-fiche="${resultat.produit}" style="color:#FDD400">Voir la fiche</button></div></div>`;
  } else if (resultat && resultat.type === "planches") {
    haut = `<div class="m-carte m-noir"><span class="tx"><b style="font-size:19px">+ ${fmt(resultat.planches)} planches</b><small>${eus >= aDecouvrir.length ? "Tu as déjà tous les produits à découvrir de ce rayon." : "Pas de produit cette fois. Le prochain coffre peut-être !"}</small></span>${mPlanche(24)}</div>`;
  }
  const cond = [["pin", "5 jours joués dans la semaine", `${Math.min(e.jours || 0, 5)} / 5 cette semaine`], ["chene", "Le défi de la semaine joué", e.defi ? "Gagné cette semaine" : "À jouer cette semaine"], ["noyer", "Un module entièrement terminé", e.module ? "Agencement : gagné" : "Agencement en cours"]];
  $app.innerHTML = `<section class="mz">${mTete("Mes coffres")}${haut}
    ${(e.coffres || []).map(c => `<div class="m-carte">${maisonCoffreSvg(c.essence, 56)}<span class="tx"><b>${M_ESSENCE[c.essence][0]}</b><small>${c.essence === "pin" ? "Un produit du rayon, ou des planches" : c.essence === "noyer" ? "Un produit haut de gamme, à coup sûr" : "Un produit du rayon, à coup sûr"}</small></span><button class="m-btn" data-coffre="${c.id}">Ouvrir</button></div>`).join("") || (resultat ? "" : `<div class="m-carte"><span class="tx"><b>Aucun coffre à ouvrir</b><small>Ils se gagnent en jouant, jamais en payant.</small></span></div>`)}
    <p class="m-info" id="mInfo" role="status"></p>
    <h3 class="m-h">Comment en gagner</h3>
    ${cond.map(c => `<div class="m-carte">${maisonCoffreSvg(c[0], 44)}<span class="tx"><b>${M_ESSENCE[c[0]][0]}</b><small>${c[1]}</small></span><span class="m-tag">${c[2]}</span></div>`).join("")}
    <div class="m-carte" style="flex-direction:column;align-items:stretch;gap:8px"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>Produits à découvrir</b><small>${eus} sur ${aDecouvrir.length}</small></div><div class="m-jauge"><i style="width:${aDecouvrir.length ? Math.round(eus * 100 / aDecouvrir.length) : 0}%"></i></div><small>Un coffre n’offre que des produits des modules que tu as terminés, et jamais deux fois le même.</small></div>
  </section>`;
  window.scrollTo(0, 0);
  document.getElementById("back").onclick = () => maison();
  const pl = document.getElementById("mPoserLot"); if (pl) pl.onclick = () => maisonEmplacement(pl.dataset.emp);
  const fl = document.getElementById("mFicheLot"); if (fl) fl.onclick = () => openFiche(fl.dataset.fiche);
  $app.querySelectorAll("[data-coffre]").forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { const r = await maisonAppel("maison_ouvrir_coffre", {p_id: +b.dataset.coffre}); maisonRecu(r); maisonCoffres(r); }
    catch(err) { b.disabled = false; document.getElementById("mInfo").textContent = err.message; }
  });
}

/* ----- Le chantier client de la semaine : une mise en situation « Le bon conseil », déjà validée dans l'académie ----- */
function maisonChantier(){
  const e = MAISON.etat; if (!e) return academie();
  const L = Q.filter(q => q.l === 6), q = L.length ? L[isoWeek(new Date()).w % L.length] : null;
  if (e.chantier || !q) {
    $app.innerHTML = `<section class="mz">${mTete("Chantier client")}<div class="m-carte"><span class="tx"><b>${q ? "Tu as déjà conseillé ton client cette semaine" : "Pas de chantier pour l’instant"}</b><small>Un nouveau client arrive chaque lundi.</small></span></div></section>`;
    document.getElementById("back").onclick = () => maison(); return;
  }
  const opts = shuffle(q.a.map((t, i) => ({t, ok: i === 0})));
  $app.innerHTML = `<section class="mz">${mTete("Chantier client")}
    <div class="m-carte m-noir" style="align-items:flex-start"><span class="tx"><b>Ton client de la semaine</b><span style="display:block;font-size:16px;line-height:1.4;margin-top:4px">${esc(q.q)}</span></span></div>
    <p class="small" style="margin:0">Un bon conseil du premier coup : 50 planches. Sinon : 25. Une seule réponse possible.</p>
    ${opts.map((o, i) => `<button class="m-rep" data-i="${i}">${esc(o.t)}</button>`).join("")}
    <div id="mSuite"></div>
  </section>`;
  window.scrollTo(0, 0);
  document.getElementById("back").onclick = () => maison();
  let fait = false;
  $app.querySelectorAll(".m-rep").forEach(b => b.onclick = async () => {
    if (fait) return; fait = true;
    const o = opts[+b.dataset.i], avant = e.solde;
    $app.querySelectorAll(".m-rep").forEach((x, i) => { x.disabled = true; if (opts[i].ok) x.classList.add("bon"); else if (x === b) x.classList.add("faux"); });
    let gain = "";
    try { maisonRecu(await maisonAppel("maison_chantier", {p_bon: o.ok})); gain = `+ ${fmt(MAISON.etat.solde - avant)} planches`; } catch(err) { gain = err.message; }
    document.getElementById("mSuite").innerHTML = `<div class="m-carte" style="flex-direction:column;align-items:stretch;gap:6px"><b>${o.ok ? "Bon conseil !" : "Pas tout à fait."} ${esc(gain)}</b><small style="font-size:14px">${esc(q.x || "")}</small></div><button class="btn btn-main" id="mFin" style="margin-top:10px">Retour à ma maison</button>`;
    document.getElementById("mFin").onclick = () => maison();
  });
}
