/* ---------- La pastille de famille : sur chaque question, on voit de quelle famille de produits elle vient ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .qcount{display:flex;align-items:center;justify-content:space-between;gap:10px}
  .pastille-fam{flex:none;display:inline-flex;align-items:center;gap:6px;background:var(--surface);color:var(--text);border-radius:999px;padding:3px 10px 3px 8px;font-size:12px;font-weight:700;line-height:1.3;box-shadow:inset 0 0 0 1px var(--line)}
  .pastille-fam i{width:10px;height:10px;border-radius:50%;flex:none}`;
  document.head.appendChild(st);
})();
function familleDe(q){
  const id = (q && q.fam) || "agencement";
  if (typeof MODULES !== "undefined" && MODULES[id] && id !== "agencement") return {id, nom: MODULES[id].nom, c: MODULES[id].c};
  return (typeof FAMILLES !== "undefined" && FAMILLES.find(f => f.id === id)) || {id, nom: id, c: "#C9BEB7"};
}
function pastilleFam(q){
  if (!q) return "";
  const f = familleDe(q);
  return `<span class="pastille-fam" title="Famille de produits : ${esc(f.nom)}"><i style="background:${f.c}" aria-hidden="true"></i>${esc(f.nom)}</span>`;
}
