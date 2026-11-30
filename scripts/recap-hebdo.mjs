// Récap du lundi : envoie à chaque joueur (abonné) un e-mail aux couleurs B comme bois via Brevo.
// Lancé automatiquement chaque lundi par GitHub Actions (.github/workflows/recap-hebdo.yml).
const SB = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_KEY, BREVO = process.env.BREVO_API_KEY;
const TEST = (process.env.TEST_EMAIL || "").trim().toLowerCase();
const SITE = "https://b-comme-bois.github.io/academie/";
const AGENCES = ["Bouney", "Beaumartin", "Batibois", "DockBois"];
if (!SB || !KEY || !BREVO) { console.error("Secrets manquants : SUPABASE_SERVICE_KEY et/ou BREVO_API_KEY."); process.exit(1); }
// Sécurité : un lancement manuel sans adresse de test n'envoie rien, sauf confirmation explicite « envoyer à tout le monde ».
if (process.env.EVENEMENT === "workflow_dispatch" && !TEST && process.env.TOUT_LE_MONDE !== "true") {
  console.log("Lancement manuel sans adresse de test ni confirmation « envoyer à tout le monde » : aucun e-mail envoyé.");
  process.exit(0);
}
// Nouvelle clé secrète (sb_secret_…) : en-tête apikey seul ; ancienne clé service_role (JWT) : apikey + Authorization
const H = KEY.startsWith("sb_") ? {apikey: KEY} : {apikey: KEY, Authorization: `Bearer ${KEY}`};
const jour = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const today = jour(new Date()), hier = jour(new Date(Date.now() - 86400000));
const semaine = (() => { const d = new Date(); const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 86400000 + 1) / 7); })();
const esc = s => String(s || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

async function utilisateurs(){
  let page = 1, all = [];
  for (;;) {
    const r = await fetch(`${SB}/auth/v1/admin/users?page=${page}&per_page=200`, {headers: H});
    if (!r.ok) throw new Error("Lecture des comptes impossible : " + r.status);
    const u = (await r.json()).users || [];
    all = all.concat(u); if (u.length < 200) break; page++;
  }
  return all;
}
const rj = await fetch(`${SB}/rest/v1/joueurs?select=id,prenom,agence,total,progression,emails`, {headers: H});
if (!rj.ok) { console.error("Lecture des joueurs impossible :", rj.status, await rj.text()); process.exit(1); }
const joueurs = await rj.json();
const mails = Object.fromEntries((await utilisateurs()).map(u => [u.id, (u.email || "").toLowerCase()]));

const classement = AGENCES.map(a => {
  const L = joueurs.filter(j => j.agence === a && j.total > 0);
  return {a, moy: L.length ? Math.round(L.reduce((s, j) => s + j.total, 0) / L.length) : 0};
}).sort((x, y) => y.moy - x.moy);

const nb = t => String(t).replace(/ ([!?:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
function bloc(ico, titre, texte){
  titre = nb(titre); texte = nb(texte);
  return `<tr><td style="padding:0 28px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F0EA;border-radius:14px"><tr>
    <td width="56" align="center" style="font-size:26px;padding:14px 0 14px 10px">${ico}</td>
    <td style="padding:14px 16px 14px 6px;font-family:Arial,Helvetica,sans-serif"><div style="font-size:15px;font-weight:bold;color:#1D1D1B">${titre}</div><div style="font-size:13px;color:#6B625C;margin-top:3px">${texte}</div></td></tr></table></td></tr>`;
}
function email(j){
  const p = j.progression || {}, rev = p.rev || {}, serie = p.serie || {};
  const due = Object.values(rev).filter(r => r && r.d && r.d <= today).length;
  const n = (serie.last === today || serie.last === hier) ? (serie.n || 0) : 0;
  const rang = classement.findIndex(c => c.a === j.agence);
  const blocs = [
    bloc("🔥", n ? `Série de ${n} jour${n > 1 ? "s" : ""} : ne la casse pas !` : "Lance ta série cette semaine",
      due ? `${due} question${due > 1 ? "s" : ""} à revoir t’attend${due > 1 ? "ent" : ""} dans tes questions du jour.` : "5 questions par jour, 2 minutes : c’est le meilleur moyen de retenir."),
    bloc("🎯", `Le défi de la semaine ${semaine} est ouvert`, "10 questions, les mêmes pour tout le monde. Seul le premier essai compte !"),
    rang >= 0 ? bloc("🏢", `${esc(j.agence)} est ${rang + 1}${rang === 0 ? "re" : "e"} sur ${classement.length}`, rang === 0 ? "Bravo, ton agence mène la danse. Garde la tête !" : `Chaque partie fait remonter la moyenne de ton agence. ${esc(classement[0].a)} est devant pour l’instant.`) : ""
  ].join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F0EA;padding:24px 12px;font-family:Arial,Helvetica,sans-serif"><tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#FFFFFF;border-radius:18px;overflow:hidden">
    <tr><td style="background:#FCD415;height:8px;font-size:0;line-height:0">&nbsp;</td></tr>
    <tr><td align="center" style="padding:26px 28px 6px"><table role="presentation" cellpadding="0" cellspacing="0" style="background:#FFFFFF;border-radius:50%"><tr><td bgcolor="#FFFFFF" style="background:#FFFFFF;border-radius:50%;padding:6px"><img src="${SITE}quiz-site/img/logo.png" width="84" height="84" alt="B comme bois" style="display:block;border:0;background:#FFFFFF;border-radius:50%"></td></tr></table></td></tr>
    <tr><td align="center" style="padding:6px 28px 18px"><p style="margin:0;font-size:12px;font-weight:bold;letter-spacing:3px;text-transform:uppercase;color:#C77660">L’académie B comme bois</p>
      <h1 style="margin:10px 0 0;font-size:23px;color:#1D1D1B">Bonjour ${esc(j.prenom || "")}, ta semaine commence&nbsp;!</h1></td></tr>
    ${blocs}
    <tr><td align="center" style="padding:14px 28px 26px"><a href="${SITE}" style="display:inline-block;background:#C77660;color:#FFFFFF;text-decoration:none;font-weight:bold;font-size:15px;padding:14px 28px;border-radius:12px">Ouvrir l’académie</a></td></tr>
    <tr><td align="center" style="padding:18px 28px 24px;font-size:12px;line-height:1.5;color:#8A817B;border-top:1px solid #EFE4DA">Tu reçois ce récap parce que tu as un compte à l’académie.<br>Pour ne plus le recevoir : Mes trophées, puis décoche « Recevoir le récap du lundi ».<br><strong style="color:#1D1D1B">B comme bois</strong> · Bouney · Beaumartin · Batibois · DockBois</td></tr>
    <tr><td style="background:#FCD415;height:8px;font-size:0;line-height:0">&nbsp;</td></tr>
  </table></td></tr></table>`;
}

let envoyes = 0, erreurs = 0;
const cibles = joueurs.filter(j => mails[j.id] && j.emails !== false && (!TEST || mails[j.id] === TEST));
console.log(`${cibles.length} destinataire(s)${TEST ? " (mode test : " + TEST + ")" : ""}`);
for (const j of cibles) {
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {"api-key": BREVO, "content-type": "application/json", accept: "application/json"},
    body: JSON.stringify({sender: {name: "B comme bois", email: "robin@bouney.fr"}, to: [{email: mails[j.id], name: j.prenom || ""}],
      subject: `🔥 Ta semaine ${semaine} à l’académie B comme bois`, htmlContent: email(j)})
  });
  if (r.ok) envoyes++; else { erreurs++; console.error("Échec pour un destinataire :", r.status, (await r.text()).slice(0, 200)); }
  await new Promise(res => setTimeout(res, 250));
}
console.log(`Envoyés : ${envoyes} · Échecs : ${erreurs}`);
if (erreurs && !envoyes) process.exit(1);
