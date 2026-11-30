// Chaque vendredi : e-mail listant les erreurs signalées par les joueurs et pas encore traitées.
// Aucun signalement en attente : aucun e-mail.
const SB = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_KEY, BREVO = process.env.BREVO_API_KEY;
const DEST = (process.env.SIGNALEMENTS_EMAIL || "").trim();
if (!SB || !KEY || !BREVO || !DEST) { console.error("Réglages manquants : SUPABASE_SERVICE_KEY, BREVO_API_KEY ou SIGNALEMENTS_EMAIL."); process.exit(1); }
const H = KEY.startsWith("sb_") ? {apikey: KEY} : {apikey: KEY, Authorization: `Bearer ${KEY}`};
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const lire = async chemin => { const r = await fetch(`${SB}/rest/v1/${chemin}`, {headers: H}); if (!r.ok) throw new Error(`${chemin.split("?")[0]} : ${r.status} ${(await r.text()).slice(0, 150)}`); return r.json(); };

const sig = await lire("signalements?select=id,joueur,question,message,cree&traite=eq.false&order=cree.asc&limit=200");
if (!sig.length) { console.log("Aucun signalement en attente : pas d’e-mail cette semaine."); process.exit(0); }

const ids = [...new Set(sig.map(s => s.joueur).filter(Boolean))];
const joueurs = ids.length ? await lire(`joueurs?select=id,prenom,nom,agence&id=in.(${ids.join(",")})`) : [];
const qui = Object.fromEntries(joueurs.map(j => [j.id, `${j.prenom || ""} ${j.nom ? j.nom.trim().charAt(0).toUpperCase() + "." : ""}${j.agence ? " · " + j.agence : ""}`.trim()]));
const ilYa7j = Date.now() - 7 * 864e5;
const nouveaux = sig.filter(s => new Date(s.cree).getTime() >= ilYa7j).length;
const date = d => new Date(d).toLocaleDateString("fr-FR", {day: "numeric", month: "long", timeZone: "Europe/Paris"});

const lignes = sig.map(s => `
  <tr><td style="padding:12px 0;border-bottom:1px solid #E6DCD3">
    <div style="font-size:13px;color:#6B625C;margin:0 0 4px">${esc(date(s.cree))} · ${esc(qui[s.joueur] || "Joueur supprimé")}${new Date(s.cree).getTime() >= ilYa7j ? ' · <b style="color:#B3121F">nouveau</b>' : ""}</div>
    <div style="font-weight:bold;margin:0 0 4px">${esc(s.question)}</div>
    <div style="background:#F7F0EA;border-radius:10px;padding:8px 10px">${esc(s.message)}</div>
  </td></tr>`).join("");

const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#1D1D1B;max-width:600px">
  <h2 style="margin:0 0 6px">🛠️ ${sig.length} erreur${sig.length > 1 ? "s" : ""} signalée${sig.length > 1 ? "s" : ""} à traiter</h2>
  <p style="margin:0 0 12px">${nouveaux ? `Dont <b>${nouveaux} nouvelle${nouveaux > 1 ? "s" : ""}</b> cette semaine.` : "Aucune nouvelle cette semaine : ce sont des signalements encore ouverts."}</p>
  <table style="width:100%;border-collapse:collapse">${lignes}</table>
  <p style="margin:16px 0 8px"><a href="https://b-comme-bois.github.io/academie/" style="background:#FDD400;color:#1D1D1B;padding:10px 18px;border-radius:12px;text-decoration:none;font-weight:bold">Ouvrir l’académie</a></p>
  <p style="margin:0;font-size:13px;color:#6B625C">Pour les marquer comme traités : roue cranée, Admin, onglet Signalements. Tant qu’un signalement n’est pas traité, il revient dans cet e-mail chaque vendredi.</p>
</div>`;

const r = await fetch("https://api.brevo.com/v3/smtp/email", {
  method: "POST",
  headers: {"api-key": BREVO, "content-type": "application/json", accept: "application/json"},
  body: JSON.stringify({sender: {name: "B comme bois", email: "robin@bouney.fr"}, to: [{email: DEST}],
    subject: `🛠️ ${sig.length} erreur${sig.length > 1 ? "s" : ""} signalée${sig.length > 1 ? "s" : ""} dans l’académie`, htmlContent: html})
});
if (!r.ok) { console.error("Envoi impossible :", r.status, (await r.text()).slice(0, 300)); process.exit(1); }
console.log(`E-mail envoyé : ${sig.length} signalement(s), dont ${nouveaux} nouveau(x).`);
