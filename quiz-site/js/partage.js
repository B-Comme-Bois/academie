/* ---------- Inviter des collègues : partager le lien de l’académie ---------- */
const LIEN_ACADEMIE = "https://b-comme-bois.github.io/academie/";
const TEXTE_INVITATION = "Rejoins-moi sur l’académie B comme bois : on apprend nos produits en jouant, avec des quiz de 3 minutes, des défis et des duels entre collègues !";

(function(){
  const st = document.createElement("style");
  st.textContent = `
  .btn-partage{width:44px;height:44px;border-radius:50%;border:0;background:var(--surface);display:grid;place-items:center;cursor:pointer;flex:none;color:var(--text)}
  .partage-liste{display:flex;flex-direction:column;gap:10px;margin:6px 0 4px}
  .partage-liste .btn{display:flex;align-items:center;justify-content:center;gap:10px}
  .partage-lien{display:flex;gap:8px;align-items:center;background:var(--bg);border-radius:14px;padding:10px 12px;font-size:14px;word-break:break-all;margin:4px 0 12px}
  .partage-lien span{flex:1}`;
  document.head.appendChild(st);
})();

const ICO_PARTAGE = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>`;

async function copierLien(btn){
  const texte = TEXTE_INVITATION + " " + LIEN_ACADEMIE;
  try { await navigator.clipboard.writeText(texte); }
  catch(e) { const t = document.createElement("textarea"); t.value = texte; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch(_) {} t.remove(); }
  if (btn) { const avant = btn.innerHTML; btn.textContent = "✓ Lien copié !"; setTimeout(() => { btn.innerHTML = avant; }, 1800); }
}

function partagerAcademie(){
  openSheet(`<h2 style="margin:0 0 6px">Inviter un collègue</h2>
    <p style="margin:0 0 10px">Envoie-lui le lien de l’académie. Avec son adresse du groupe, il entre directement.</p>
    <div class="partage-lien"><span>${LIEN_ACADEMIE}</span></div>
    <div class="partage-liste">
      ${navigator.share ? `<button class="btn btn-main" id="ptNatif">${ICO_PARTAGE} Partager…</button>` : ""}
      <button class="btn ${navigator.share ? "btn-sec" : "btn-main"}" id="ptWhats">WhatsApp</button>
      <button class="btn btn-sec" id="ptTeams">Teams</button>
      <button class="btn btn-sec" id="ptMail">E-mail</button>
      <button class="btn btn-sec" id="ptCopie">Copier le lien</button>
    </div>`, "Inviter un collègue");
  const on = (id, f) => { const b = document.getElementById(id); if (b) b.onclick = () => f(b); };
  on("ptNatif", () => navigator.share({title: "L’académie B comme bois", text: TEXTE_INVITATION, url: LIEN_ACADEMIE}).catch(() => {}));
  on("ptWhats", () => window.open("https://wa.me/?text=" + encodeURIComponent(TEXTE_INVITATION + " " + LIEN_ACADEMIE), "_blank", "noopener"));
  on("ptTeams", () => window.open("https://teams.microsoft.com/share?href=" + encodeURIComponent(LIEN_ACADEMIE) + "&msgText=" + encodeURIComponent(TEXTE_INVITATION), "_blank", "noopener"));
  on("ptMail", () => { location.href = "mailto:?subject=" + encodeURIComponent("Rejoins l’académie B comme bois") + "&body=" + encodeURIComponent(TEXTE_INVITATION + "\n\n" + LIEN_ACADEMIE); });
  on("ptCopie", b => copierLien(b));
}

/* Un bouton Partager à côté de la roue cranée, sur l’accueil */
const _acadPt = academie;
academie = function(){
  _acadPt();
  const reg = document.getElementById("toSet");
  if (reg && !document.getElementById("partageGo")) {
    reg.insertAdjacentHTML("beforebegin", `<button class="btn-partage" id="partageGo" aria-label="Inviter un collègue">${ICO_PARTAGE}</button>`);
    document.getElementById("partageGo").onclick = partagerAcademie;
    const p = reg.parentElement; if (p) { p.style.display = "flex"; p.style.alignItems = "center"; p.style.gap = "8px"; }
  }
};

/* Et dans les Réglages */
const _regPt = reglages;
reglages = function(){
  _regPt();
  const secs = $app.querySelectorAll(".set-sec"); if (!secs.length || document.getElementById("sPartage")) return;
  secs[secs.length - 1].insertAdjacentHTML("beforebegin", `<section class="set-sec"><h3>📣 Inviter des collègues</h3>
    <div class="set-row"><span>Partage le lien de l’académie</span><button class="btn btn-main" id="sPartage" style="width:auto;min-height:40px;padding:6px 14px;font-size:14px">Partager</button></div></section>`);
  document.getElementById("sPartage").onclick = partagerAcademie;
};
