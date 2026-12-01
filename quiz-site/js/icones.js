/* ---------- Icônes sur mesure (version douce) ----------
   Dix dessins remplacent dix émojis, aux mêmes endroits et à la même taille : les repères, les 4 rubriques,
   les réglages, le défi et la Survie. Rien d’autre ne bouge. Maquette « Version douce · 10 icônes ».
   Les points, les trophées et le classement reprennent les lames du logo (jaune, orange, rouge). */
const ICO = {
 "points": "<g fill=\"url(#bcb-lames)\" stroke=\"none\"><path d=\"M12 3.2 l2.65 5.5 6.05 .85 -4.4 4.25 1.05 6 -5.35 -2.85 -5.35 2.85 1.05 -6 -4.4 -4.25 6.05 -.85z\"/></g><g stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"><path d=\"M12 3.2 l2.65 5.5 6.05 .85 -4.4 4.25 1.05 6 -5.35 -2.85 -5.35 2.85 1.05 -6 -4.4 -4.25 6.05 -.85z\"/></g>",
 "classement": "<g fill=\"none\" stroke=\"none\"><path fill=\"#FDD400\" d=\"M7.4 4.6 H19.2 a1.6 1.6 0 0 1 0 3.2 H7.4 Z\"/><path fill=\"#F28C28\" d=\"M7.4 10.4 H15.799999999999999 a1.6 1.6 0 0 1 0 3.2 H7.4 Z\"/><path fill=\"#E0222E\" d=\"M7.4 16.2 H12.4 a1.6 1.6 0 0 1 0 3.2 H7.4 Z\"/></g><g stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"><path d=\"M3.6 5.4 v1.6 M3.6 11.2 v1.6 M3.6 17 v1.6\"/><path d=\"M7.4 4.6 H19.2 a1.6 1.6 0 0 1 0 3.2 H7.4 Z\"/><path d=\"M7.4 10.4 H15.799999999999999 a1.6 1.6 0 0 1 0 3.2 H7.4 Z\"/><path d=\"M7.4 16.2 H12.4 a1.6 1.6 0 0 1 0 3.2 H7.4 Z\"/></g>",
 "trophees": "<g fill=\"url(#bcb-lames)\" stroke=\"none\"><path d=\"M7.2 4 H16.8 V9 a4.8 4.8 0 0 1 -9.6 0 Z\"/></g><g stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"><path d=\"M7.2 4 H16.8 V9 a4.8 4.8 0 0 1 -9.6 0 Z\"/><path d=\"M7.2 6 H4.6 V7.6 a3 3 0 0 0 2.9 3\"/><path d=\"M16.8 6 H19.4 V7.6 a3 3 0 0 1 -2.9 3\"/><path d=\"M12 13.8 V17.4 M8.6 20.2 H15.4 M9.8 17.4 H14.2\"/></g>",
 "serie": "<g fill=\"#FDD400\" stroke=\"none\"><path d=\"M12 3 C12.8 7 17.2 8.4 17.2 13.6 a5.2 5.2 0 0 1 -10.4 0 C6.8 11.2 8.2 9.6 8.8 8 C10.2 9 11.4 7 12 3 Z\"/></g><g stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"><path d=\"M12 3 C12.8 7 17.2 8.4 17.2 13.6 a5.2 5.2 0 0 1 -10.4 0 C6.8 11.2 8.2 9.6 8.8 8 C10.2 9 11.4 7 12 3 Z\"/></g>",
 "certificat": "<g fill=\"#FDD400\" stroke=\"none\"><circle cx=\"12\" cy=\"9\" r=\"5.8\"/></g><g stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"><circle cx=\"12\" cy=\"9\" r=\"5.8\"/><circle cx=\"12\" cy=\"9\" r=\"2.4\"/><path d=\"M8.4 13.6 L7 21 L12 18.6 L17 21 L15.6 13.6\"/></g>",
 "fiches": "<g fill=\"#FDD400\" stroke=\"none\"><path d=\"M7.6 6 H16.4 V10.6 H7.6 Z\"/></g><g stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"><rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2\"/><path d=\"M7.6 6 H16.4 V10.6 H7.6 Z\"/><path d=\"M7.8 14 H16.2 M7.8 17.4 H13\"/></g>",
 "plusieurs": "<g fill=\"#FDD400\" stroke=\"none\"><circle cx=\"12\" cy=\"8\" r=\"3.1\"/></g><g stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"><circle cx=\"12\" cy=\"8\" r=\"3.1\"/><path d=\"M6.4 20 v-.8 a5.6 5.6 0 0 1 11.2 0 v.8\"/><circle cx=\"4.9\" cy=\"10.6\" r=\"2\"/><path d=\"M2 18.6 a3.4 3.4 0 0 1 3 -3.6\"/><circle cx=\"19.1\" cy=\"10.6\" r=\"2\"/><path d=\"M22 18.6 a3.4 3.4 0 0 0 -3 -3.6\"/></g>",
 "reglages": "<g fill=\"#FDD400\" stroke=\"none\"><circle cx=\"15.6\" cy=\"6\" r=\"2.5\"/><circle cx=\"8.4\" cy=\"12\" r=\"2.5\"/><circle cx=\"14\" cy=\"18\" r=\"2.5\"/></g><g stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"><path d=\"M3.4 6 H13 M18.2 6 H20.6 M3.4 12 H5.8 M11 12 H20.6 M3.4 18 H11.4 M16.6 18 H20.6\"/><circle cx=\"15.6\" cy=\"6\" r=\"2.5\"/><circle cx=\"8.4\" cy=\"12\" r=\"2.5\"/><circle cx=\"14\" cy=\"18\" r=\"2.5\"/></g>",
 "defi": "<g fill=\"#FDD400\" stroke=\"none\"><circle cx=\"11\" cy=\"13\" r=\"5.2\"/></g><g stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"><circle cx=\"11\" cy=\"13\" r=\"8.2\"/><circle cx=\"11\" cy=\"13\" r=\"5.2\"/><circle cx=\"11\" cy=\"13\" r=\"1.6\"/><path d=\"M12.4 11.6 L20.6 3.4 M20.6 3.4 H17.4 M20.6 3.4 V6.6\"/></g>",
 "survie": "<g fill=\"#FDD400\" stroke=\"none\"><path d=\"M15.4 2.6 C16.2 5 19.4 6.2 19.4 9.4 a4 4 0 0 1 -8 0 C11.4 7.6 12.6 6.6 13 5.4 C14 6 15 4.6 15.4 2.6 Z\"/></g><g stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"><path d=\"M15.4 2.6 C16.2 5 19.4 6.2 19.4 9.4 a4 4 0 0 1 -8 0 C11.4 7.6 12.6 6.6 13 5.4 C14 6 15 4.6 15.4 2.6 Z\"/><path d=\"M12.6 12.2 L5.4 20.6 L3.6 19 L10.6 10.8\"/></g>",
 "accueil": "<g fill=\"#FDD400\" stroke=\"none\"><path d=\"M9.6 20 V13.4 H14.4 V20 Z\"/></g><g stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"><path d=\"M3.2 11 L12 3.8 L20.8 11\"/><path d=\"M5.6 9.4 V20 H18.4 V9.4\"/><path d=\"M9.6 20 V13.4 H14.4 V20\"/></g>"
};
const ICO_EMOJI = {"⭐": "points", "🏅": "classement", "🔥": "serie", "🎓": "certificat", "📘": "fiches", "🏆": "trophees", "⚔️": "plusieurs", "⚔": "plusieurs", "⚙️": "reglages", "⚙": "reglages", "🏠": "accueil"};
const ico = (nom, taille) => `<svg class="ico" width="${taille || 20}" height="${taille || 20}" viewBox="0 0 24 24" fill="none" aria-hidden="true">${ICO[nom] || ""}</svg>`;

(function(){
  // Le dégradé « lames du logo », défini une fois pour toute la page
  document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="bcb-lames" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDD400"/><stop offset=".36" stop-color="#FDD400"/><stop offset=".36" stop-color="#F28C28"/><stop offset=".68" stop-color="#F28C28"/><stop offset=".68" stop-color="#E0222E"/><stop offset="1" stop-color="#E0222E"/></linearGradient></defs></svg>`);
  const st = document.createElement("style");
  st.textContent = `
  svg.ico{flex:none;vertical-align:-4px;color:var(--text)}
  .reperes svg.ico{vertical-align:-3px}
  .nav3 button span svg.ico{display:block;margin:0 auto}
  .icon-btn.gear svg.ico{display:block}
  .sv-bandeau .t svg.ico{vertical-align:-2px;margin-right:6px;color:#F7F0EA}`;
  document.head.appendChild(st);
})();

/* Remplace, dans un élément, les émojis connus par leur icône (sans toucher au reste du texte) */
function iconiser(el, taille){
  if (!el) return;
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), noeuds = [];
  while (w.nextNode()) noeuds.push(w.currentNode);
  noeuds.forEach(n => {
    const cle = Object.keys(ICO_EMOJI).find(e => n.nodeValue.includes(e)); if (!cle) return;
    const [avant, ...reste] = n.nodeValue.split(cle), apres = reste.join(cle).replace(/^\uFE0F/, "");
    const span = document.createElement("span"); span.style.display = "contents"; span.innerHTML = ico(ICO_EMOJI[cle], taille);
    const parent = n.parentNode;
    if (avant) parent.insertBefore(document.createTextNode(avant), n);
    parent.insertBefore(span.firstChild, n);
    if (apres) parent.insertBefore(document.createTextNode(apres), n);
    parent.removeChild(n);
  });
}
function iconesAccueil(){
  const rep = $app.querySelector(".reperes");
  if (rep) {
    iconiser(rep, 17);
    if (!rep.dataset.ico) { rep.dataset.ico = "1"; new MutationObserver(() => iconiser(rep, 17)).observe(rep, {childList: true, subtree: true, characterData: true}); }
  }
  $app.querySelectorAll(".nav3 button span:first-child").forEach(s => iconiser(s, 24));
  iconiser($app.querySelector(".nav-accueil"), 20);
  iconiser(document.getElementById("toSet"), 22);
  $app.querySelectorAll(".bureau-droite .carte-bureau h3").forEach(h => iconiser(h, 20));
  const defi = document.querySelector("#defiGo .pic");
  if (defi && !defi.querySelector("svg.ico")) defi.innerHTML = ico("defi", 24);
  const sv = document.querySelector(".sv-bandeau .t");
  if (sv && !sv.querySelector("svg.ico")) sv.insertAdjacentHTML("afterbegin", ico("survie", 24));
}
const _acadIco = academie;
academie = function(){ _acadIco(); iconesAccueil(); };
