/* ---------- Certificat « planche gravée » : à l’écran et dans l’image téléchargée (même dessin) ----------
   Standard : chêne pyrogravé, vis aux angles. Expert : noyer gravé, équerres, médaillon et plaque en laiton.
   Un pictogramme par famille de produits, gravé dans le médaillon. */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  html .cert.cert-planche{position:relative;border:0;padding:0;background:#5E3A1E;border-radius:12px;overflow:hidden;aspect-ratio:1600/1131;
    box-shadow:0 14px 30px rgba(43,26,14,.3)}
  html .cert.cert-planche canvas{display:block;width:100%;height:auto}
  .cert-resume{text-align:center;font-weight:700;margin:12px 0 0}`;
  document.head.appendChild(st);
})();

const CERT_PICTO = {
  "agencement": [["M10 22 32 12 54 22 32 32Z", 3], ["M10 31 32 41 54 31M10 40 32 50 54 40", 3]],
  "sols-murs": [["M12 24 32 12 52 24M12 38 32 26 52 38M12 52 32 40 52 52", 3], ["M32 12V54", 1.6]],
  "bardage": [["M10 30 32 12 54 30V54H10Z", 3], ["M21 34V54M32 30V54M43 34V54", 3]],
  "terrasse": [["M16 24H48L56 46H8Z", 3], ["M13.3 31.3H50.7M10.7 38.7H53.3", 3], ["M30 24 28 31.3M36 31.3 37 38.7M24 38.7 22 46", 1.8]],
  "menuiserie": [["M20 8H44A2 2 0 0 1 46 10V54A2 2 0 0 1 44 56H20A2 2 0 0 1 18 54V10A2 2 0 0 1 20 8Z", 3], ["M23 14H41V28H23ZM23 34H41V50H23Z", 3]],
  "bois-massif": [["M54 32A22 22 0 1 1 10 32A22 22 0 1 1 54 32Z", 3], ["M46.5 32A14.5 14.5 0 1 1 17.5 32A14.5 14.5 0 1 1 46.5 32ZM39 32A7 7 0 1 1 25 32A7 7 0 1 1 39 32ZM34 31 50 26", 1.8]],
  "structure": [["M6 48 32 14 58 48Z", 3], ["M32 14V48M19 31 32 48 45 31", 3]],
  "isolation": [["M12 9V55M52 9V55", 3], ["M20 12C44 12 44 24 20 24 44 24 44 36 20 36 44 36 44 48 20 48", 2.4]],
  "libre-service": [["M22 10H42L38 19H26Z", 3], ["M28 19V44L32 55 36 44V19", 3], ["M28 26 36 30M28 33 36 37M28 40 36 44", 2]]
};
const CERT_IMG = {};
function certImage(nom){
  return CERT_IMG[nom] = CERT_IMG[nom] || new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `quiz-site/img/cert-${nom}.jpg`; });
}
/* Ce qui est gravé : la famille, le grade, le nom, l’agence, la date, les étoiles */
function certDonnees(){
  const expert = maitre();
  const st = NIV_CERT.reduce((s, n) => s + ((S.prog[n] && S.prog[n].stars) || 0), 0);
  return {
    fam: "agencement", famille: "Agencement", expert,
    grade: expert ? "Maître panneautier" : "Conseiller certifié",
    nom: [S.name, S.nom].filter(Boolean).join(" ") || "Expert anonyme",
    agence: S.agence && S.agence !== "Autre" ? S.agence : "",
    date: new Date(S.certDate || Date.now()).toLocaleDateString("fr-FR", {day: "numeric", month: "long", year: "numeric"}),
    etoiles: st, etoilesMax: NIV_CERT.length * 3
  };
}
async function plancheCertificat(d){
  d = d || certDonnees();
  const K = 1.6, c = document.createElement("canvas"); c.width = 1600; c.height = 1131;
  const x = c.getContext("2d"), clair = !d.expert;
  const M = "'Caveat Brush', 'Comic Sans MS', cursive", J = "Jost, Arial, sans-serif";
  try { await Promise.all([document.fonts.load(`72px ${M}`), document.fonts.load(`800 30px ${J}`), document.fonts.load(`700 30px ${J}`), document.fonts.load(`500 30px ${J}`)]); } catch(e) {}
  const bois = await certImage(clair ? "chene" : "noyer");
  x.scale(K, K);
  if (bois) x.drawImage(bois, 0, 0, 1000, 707);
  else { const g = x.createLinearGradient(0, 0, 1000, 707); (clair ? ["#DDB37C", "#B88850"] : ["#94663F", "#5E3A1E"]).forEach((col, i) => g.addColorStop(i, col)); x.fillStyle = g; x.fillRect(0, 0, 1000, 707); }
  const enc = clair ? "#3A1E0D" : "#F1DDBB", doux = clair ? "#5A3418" : "#DCC29A", nuit = "rgba(20,10,4,";
  const or = () => { const g = x.createLinearGradient(0, 0, 1000, 707); g.addColorStop(0, "#F6E3A8"); g.addColorStop(.45, "#D9B463"); g.addColorStop(1, "#A67C2E"); return g; };
  const orLocal = (x0, y0, x1, y1) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, "#F6E3A8"); g.addColorStop(.45, "#D9B463"); g.addColorStop(1, "#A67C2E"); return g; };
  const rr = (X, Y, W, H, R) => { x.beginPath(); x.roundRect(X, Y, W, H, R); };
  const rond = (cx, cy, r) => { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); };
  /* Texte gravé, avec espacement des lettres fait à la main (marche partout) */
  function texte(t, cx, y, font, o){
    o = o || {}; x.font = font; x.textBaseline = "alphabetic";
    const ls = o.ls || 0, car = [...t], larg = car.map(ch => x.measureText(ch).width);
    const total = ls ? larg.reduce((a, b) => a + b, 0) + ls * (car.length - 1) : x.measureText(t).width;
    const x0 = o.gauche ? cx : cx - total / 2, taille = parseFloat(font.match(/(\d+(\.\d+)?)px/)[1]);
    const pose = (dx, dy, mode) => {
      if (!ls) { x.textAlign = "left"; mode === "s" ? x.strokeText(t, x0 + dx, y + dy) : x.fillText(t, x0 + dx, y + dy); return; }
      let px = x0 + dx; x.textAlign = "left"; car.forEach((ch, i) => { mode === "s" ? x.strokeText(ch, px, y + dy) : x.fillText(ch, px, y + dy); px += larg[i] + ls; });
    };
    x.save();
    if (clair && !o.plein) { x.lineJoin = "round"; x.lineWidth = Math.max(1.2, taille * .05); x.strokeStyle = "rgba(58,30,13,.16)"; pose(0, 0, "s"); }
    else if (!o.plein) { x.fillStyle = nuit + ".6)"; pose(0, Math.max(1, taille * .03), "f"); }
    x.fillStyle = o.coul || enc; pose(0, 0, "f"); x.restore();
    return total;
  }
  /* Cadre et angles */
  if (d.expert) {
    rr(54, 54, 892, 599, 14); x.lineWidth = 4.5; x.strokeStyle = nuit + ".5)"; x.stroke();
    rr(54, 54, 892, 599, 14); x.lineWidth = 2.6; x.strokeStyle = or(); x.stroke();
    const eq = new Path2D("M0 0h84a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H20v64a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z");
    [[30, 30, 1, 1], [970, 30, -1, 1], [30, 677, 1, -1], [970, 677, -1, -1]].forEach(([tx, ty, sx, sy]) => {
      x.save(); x.translate(tx, ty); x.scale(sx, sy);
      x.save(); x.translate(1.5, 2); x.fillStyle = nuit + ".45)"; x.fill(eq); x.restore();
      x.fillStyle = orLocal(0, 0, 90, 90); x.fill(eq); x.lineWidth = .8; x.strokeStyle = "#7A5A1E"; x.stroke(eq);
      x.fillStyle = "#8F6A24"; [[10, 10, 3.4], [74, 10, 2.6], [10, 74, 2.6]].forEach(([a, b, r]) => { rond(a, b, r); x.fill(); });
      x.restore();
    });
  } else {
    rr(54, 54, 892, 599, 14); x.lineWidth = 2.4; x.strokeStyle = "rgba(58,30,13,.75)"; x.stroke();
    rr(62, 62, 876, 583, 9); x.lineWidth = 1; x.strokeStyle = "rgba(58,30,13,.4)"; x.stroke();
    [[34, 34], [966, 34], [34, 673], [966, 673]].forEach(([cx, cy]) => {
      rond(cx, cy + 1.5, 9); x.fillStyle = nuit + ".45)"; x.fill();
      const g = x.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 10); g.addColorStop(0, "#EDE6DF"); g.addColorStop(1, "#5C534D");
      rond(cx, cy, 9); x.fillStyle = g; x.fill();
      x.strokeStyle = "rgba(29,29,27,.6)"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(cx - 5, cy - 1.8); x.lineTo(cx + 5, cy + 1.8); x.stroke();
    });
  }
  /* Médaillon et pictogramme de la famille */
  let pc = enc;
  if (d.expert) {
    rond(500, 123, 50); x.fillStyle = nuit + ".5)"; x.fill();
    rond(500, 120, 50); x.fillStyle = orLocal(450, 70, 550, 170); x.fill(); x.lineWidth = 1; x.strokeStyle = "#7A5A1E"; x.stroke();
    rond(500, 120, 43); x.lineWidth = 1.2; x.strokeStyle = "#5A3D12"; x.stroke();
    x.save(); x.setLineDash([1.5, 4]); rond(500, 120, 46.5); x.lineWidth = .6; x.stroke(); x.restore();
    pc = "#3A2608";
  } else {
    rond(500, 120, 48); x.fillStyle = "rgba(58,30,13,.10)"; x.fill(); x.lineWidth = 3; x.strokeStyle = "rgba(58,30,13,.85)"; x.stroke();
    rond(500, 120, 41.5); x.lineWidth = 1; x.strokeStyle = "rgba(58,30,13,.6)"; x.stroke();
  }
  x.save(); x.translate(468, 88); x.strokeStyle = pc; x.lineCap = "round"; x.lineJoin = "round";
  (CERT_PICTO[d.fam] || CERT_PICTO.agencement).forEach(([p, w]) => { x.lineWidth = w; x.stroke(new Path2D(p)); });
  x.restore();
  /* Textes */
  texte("L’ACADÉMIE B COMME BOIS", 500, 196, `700 12.5px ${J}`, {ls: 5.5, coul: doux});
  texte("Certificat", 500, 262, `74px ${M}`);
  texte(d.famille.toUpperCase(), 500, 298, `800 21px ${J}`, {ls: 5});
  if (d.expert) {
    x.font = `800 16.5px ${J}`;
    const lw = Math.max(300, [...d.grade.toUpperCase()].reduce((a, ch) => a + x.measureText(ch).width + 5, 0) + 80);
    rr(500 - lw / 2, 317, lw, 42, 5); x.fillStyle = nuit + ".5)"; x.fill();
    rr(500 - lw / 2, 314, lw, 42, 5); x.fillStyle = orLocal(500 - lw / 2, 314, 500 + lw / 2, 356); x.fill(); x.lineWidth = 1; x.strokeStyle = "#7A5A1E"; x.stroke();
    x.fillStyle = "#8F6A24"; rond(500 - lw / 2 + 14, 335, 3); x.fill(); rond(500 + lw / 2 - 14, 335, 3); x.fill();
    texte(d.grade.toUpperCase(), 500, 341.5, `800 16.5px ${J}`, {ls: 5, coul: "#3A2608", plein: true});
  } else texte(d.grade.toUpperCase(), 500, 342, `700 15.5px ${J}`, {ls: 6});
  texte("gravé au nom de", 500, 404, `27px ${M}`, {coul: doux});
  /* Le nom : réduit s’il est long, doré pour l’expert */
  let tn = 82; x.font = `${tn}px ${M}`; while (tn > 40 && x.measureText(d.nom).width > 760) { tn -= 2; x.font = `${tn}px ${M}`; }
  texte(d.nom, 500, 476, `${tn}px ${M}`, d.expert ? {coul: or()} : {});
  x.lineCap = "round"; x.beginPath();
  if (d.expert) { x.moveTo(400, 496); x.lineTo(600, 496); x.lineWidth = 2.4; x.strokeStyle = or(); }
  else { x.moveTo(420, 496); x.lineTo(580, 496); x.lineWidth = 1.8; x.strokeStyle = "rgba(58,30,13,.7)"; }
  x.stroke();
  if (d.agence) texte(d.agence.toUpperCase(), 500, 526, `700 13.5px ${J}`, {ls: 5});
  texte(d.expert ? "a réussi tous les niveaux du parcours et le module « Pour les experts »" : "a réussi tous les niveaux du parcours", 500, 556, `500 16px ${J}`, {ls: .3, coul: doux});
  /* Les trois barres du « B » et « comme Bravo ! » */
  [["#F9C301", 22], ["#F49910", 28], ["#E01F2B", 34]].forEach(([col, w], i) => { rr(424, 598 + i * 9, w, 6.5, 1.2); x.fillStyle = col; x.fill(); });
  texte("comme Bravo !", 470, 623, `34px ${M}`, {gauche: true});
  texte("le", 205, 600, `22px ${M}`, {coul: doux}); texte(d.date, 205, 629, `29px ${M}`);
  texte("étoiles", 795, 600, `22px ${M}`, {coul: doux}); texte(`${d.etoiles} sur ${d.etoilesMax}`, 795, 629, `29px ${M}`);
  return c;
}

/* L’écran « Mon certificat » montre la planche */
const _certB = certificate;
certificate = function(){
  _certB();
  const c = $app.querySelector(".cert"); if (!c || c.classList.contains("cert-planche")) return;
  const d = certDonnees();
  c.className = "cert cert-planche"; c.innerHTML = "";
  c.setAttribute("role", "img");
  c.setAttribute("aria-label", `Certificat ${d.famille}, ${d.grade}, gravé au nom de ${d.nom}${d.agence ? ", " + d.agence : ""}, le ${d.date}. ${d.etoiles} étoiles sur ${d.etoilesMax}.`);
  c.insertAdjacentHTML("afterend", `<p class="cert-resume">${esc(d.grade)} · ${d.etoiles}/${d.etoilesMax} étoiles · ${fmt(totalPts())} points</p>`);
  plancheCertificat(d).then(cv => { if (c.isConnected) c.appendChild(cv); });
};

/* L’image téléchargée et partagée : exactement la même planche */
imageCertificat = async function(){
  const cv = await plancheCertificat();
  return new Promise(ok => cv.toBlob(ok, "image/png"));
};
