/* ---------- Liens directs (QR codes en magasin) ----------
   …/academie/#fiche-compact  → ouvre la fiche du produit (même sans compte)
   …/academie/#inscription    → ouvre la création de compte
*/
function lienDirect(){
  const h = decodeURIComponent((location.hash || "").slice(1));
  if (!h) return;
  const fini = () => { try { history.replaceState(null, "", location.pathname + location.search); } catch(e) {} };
  const m = h.match(/^fiche-([a-z0-9]+)$/i);
  if (m && typeof FICHES !== "undefined" && FICHES[m[1]]) { openFiche(m[1]); fini(); return; }
  if (h === "inscription") { if (!ME) { const b = document.getElementById("landGo"); if (b) b.click(); else window.home(); } fini(); }
}
/* Laisse l’app afficher son premier écran (ouverture ou académie), puis ouvre le lien */
window.addEventListener("load", () => setTimeout(lienDirect, 900));
window.addEventListener("hashchange", lienDirect);
