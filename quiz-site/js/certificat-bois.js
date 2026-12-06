/* ---------- Certificat « bois brûlé » (option B validée) : à l’écran et dans l’image téléchargée ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  html .cert{position:relative;border:0;border-radius:22px;padding:42px 22px 30px;color:#F3D9B5;overflow:hidden;
    background:repeating-linear-gradient(6deg,rgba(0,0,0,.07) 0 2px,transparent 2px 15px),repeating-linear-gradient(-3deg,rgba(255,255,255,.03) 0 1px,transparent 1px 41px),linear-gradient(160deg,#A8763F,#7A4C28 60%,#5E3A1E);
    box-shadow:inset 0 0 0 4px rgba(43,26,14,.45),inset 0 0 60px rgba(43,26,14,.65),0 14px 30px rgba(29,29,27,.3)}
  html .cert > img{display:none}
  html .cert .k,html .cert h2,html .cert .who{color:#24150B;text-shadow:0 1px 0 rgba(243,217,181,.35),0 0 8px rgba(20,10,4,.55)}
  html .cert .k{letter-spacing:6px;font-weight:800}
  html .cert h2{font-family:var(--manuscrite);font-weight:400;font-size:38px;line-height:1.05}
  html .cert .who{font-family:var(--manuscrite);font-weight:400;font-size:46px;line-height:1.05}
  html .cert p,html .cert small,html .cert div:not(.who):not(.k){color:#F3D9B5}
  .cert-vis{position:absolute;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#C9BEB7,#5C534D)}
  .cert-barres{display:flex;flex-direction:column;gap:5px;align-items:flex-start;margin:0 auto 6px;width:max-content}
  .cert-barres i{display:block;height:12px;border-radius:0 7px 7px 0}
  .cert-bravo{font-family:var(--manuscrite);font-size:28px;color:#F3D9B5;margin:6px 0 4px}`;
  document.head.appendChild(st);
})();

/* L’écran « Mon certificat » prend l’allure d’une planche gravée */
const _certB = certificate;
certificate = function(){
  _certB();
  const c = $app.querySelector(".cert"); if (!c || c.querySelector(".cert-barres")) return;
  ["top:14px;left:14px", "top:14px;right:14px", "bottom:14px;left:14px", "bottom:14px;right:14px"].forEach(p => c.insertAdjacentHTML("afterbegin", `<span class="cert-vis" style="${p}" aria-hidden="true"></span>`));
  const k = c.querySelector(".k");
  if (k) k.insertAdjacentHTML("beforebegin", `<div class="cert-barres" aria-hidden="true"><i style="width:40px;background:#F9C301"></i><i style="width:48px;background:#F49910"></i><i style="width:56px;background:#E01F2B"></i></div><div class="cert-bravo">comme Bravo !</div>`);
  const p = [...c.querySelectorAll("p")].find(x => /décerné/.test(x.textContent)); if (p) p.textContent = "gravé au nom de";
};

/* L’image téléchargée et partagée : la même planche, dessinée en haute définition */
imageCertificat = async function(){
  const W = 1600, H = 1130, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  try { await Promise.all([document.fonts.load("72px 'Caveat Brush'"), document.fonts.load("800 30px Jost"), document.fonts.load("600 30px Jost")]); } catch(e) {}
  const M = "'Caveat Brush', 'Comic Sans MS', cursive", J = s => `${s} Jost, Arial, sans-serif`;
  // Fond et planche
  x.fillStyle = "#2B1A0E"; x.fillRect(0, 0, W, H);
  const px = 60, py = 60, pw = W - 120, ph = H - 120, r = 34;
  const g = x.createLinearGradient(px, py, px + pw * 0.6, py + ph); g.addColorStop(0, "#A8763F"); g.addColorStop(0.6, "#7A4C28"); g.addColorStop(1, "#5E3A1E");
  x.save(); x.beginPath(); x.roundRect(px, py, pw, ph, r); x.clip();
  x.fillStyle = g; x.fillRect(px, py, pw, ph);
  // Veinage régulier (le même à chaque téléchargement)
  let graine = 7; const alea = () => (graine = (graine * 9301 + 49297) % 233280) / 233280;
  for (let yy = py - 40; yy < py + ph + 40; yy += 15) {
    x.strokeStyle = `rgba(0,0,0,${0.05 + alea() * 0.06})`; x.lineWidth = 1 + alea() * 2;
    x.beginPath(); x.moveTo(px, yy); for (let xx = px; xx <= px + pw; xx += 80) x.lineTo(xx, yy + Math.sin(xx / 180 + yy) * 4 + (xx - px) * 0.1); x.stroke();
  }
  // Bords brûlés
  const v = x.createRadialGradient(W / 2, H / 2, ph * 0.35, W / 2, H / 2, pw * 0.62); v.addColorStop(0, "rgba(43,26,14,0)"); v.addColorStop(1, "rgba(43,26,14,0.7)");
  x.fillStyle = v; x.fillRect(px, py, pw, ph); x.restore();
  x.strokeStyle = "rgba(43,26,14,0.55)"; x.lineWidth = 8; x.beginPath(); x.roundRect(px, py, pw, ph, r); x.stroke();
  // Vis
  [[px + 40, py + 40], [px + pw - 40, py + 40], [px + 40, py + ph - 40], [px + pw - 40, py + ph - 40]].forEach(([cx, cy]) => {
    const s = x.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 16); s.addColorStop(0, "#C9BEB7"); s.addColorStop(1, "#5C534D");
    x.fillStyle = s; x.beginPath(); x.arc(cx, cy, 15, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "rgba(29,29,27,.55)"; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 8, cy); x.lineTo(cx + 8, cy); x.stroke();
  });
  // Barres du « B »
  const bx = W / 2 - 50; [["#F9C301", 76], ["#F49910", 90], ["#E01F2B", 104]].forEach(([col, w], i) => {
    x.fillStyle = col; x.beginPath(); x.roundRect(bx, 150 + i * 32, w, 22, [0, 12, 12, 0]); x.fill();
  });
  // Textes
  const brule = (t, font, y) => { x.font = font; x.textAlign = "center"; x.shadowColor = "rgba(20,10,4,0.6)"; x.shadowBlur = 12; x.fillStyle = "#24150B"; x.fillText(t, W / 2, y); x.shadowBlur = 0; x.shadowColor = "transparent"; };
  const clair = (t, font, y) => { x.font = font; x.textAlign = "center"; x.fillStyle = "#F3D9B5"; x.fillText(t, W / 2, y); };
  clair("comme Bravo !", `52px ${M}`, 320);
  brule("C E R T I F I C A T", J("800 34px"), 375);
  brule(maitre() ? "Maître panneautier" : "Expert panneaux d’agencement", `92px ${M}`, 470);
  clair("gravé au nom de", J("500 30px"), 535);
  brule([S.name, S.nom].filter(Boolean).join(" ") || "Expert", `112px ${M}`, 650);
  const st = NIV_CERT.reduce((s, n) => s + ((S.prog[n] && S.prog[n].stars) || 0), 0);
  const d = new Date(S.certDate || Date.now()).toLocaleDateString("fr-FR", {day: "numeric", month: "long", year: "numeric"});
  const ag = S.agence && S.agence !== "Autre" ? S.agence + " · " : "";
  clair(`${ag}${st}/24 étoiles · ${fmt(totalPts())} points`, J("700 34px"), 730);
  for (let i = 0; i < 15; i++) { x.font = "44px Arial"; x.textAlign = "center"; x.fillStyle = i < st ? "#FDD400" : "rgba(243,217,181,0.3)"; x.fillText("★", W / 2 - 7 * 50 + i * 50, 810); }
  clair(`Le ${d}`, J("500 28px"), 880);
  clair("L’académie B comme bois", J("800 28px"), 960);
  x.font = J("500 22px"); x.textAlign = "center"; x.fillStyle = "rgba(243,217,181,0.75)"; x.fillText("Bouney · Beaumartin · Batibois · DockBois · BATS", W / 2, 996);
  return new Promise(ok => c.toBlob(ok, "image/png"));
};
