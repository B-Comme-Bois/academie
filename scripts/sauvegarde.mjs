// Sauvegarde hebdomadaire : copie toutes les données de l'académie et l'envoie par e-mail (pièce jointe .zip) via Brevo.
// Lancée chaque dimanche par GitHub Actions (.github/workflows/sauvegarde.yml). Rien n'est écrit dans le dépôt public.
import zlib from "node:zlib";

const SB = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_KEY, BREVO = process.env.BREVO_API_KEY;
const DEST = (process.env.SAUVEGARDE_EMAIL || "").trim();
if (!SB || !KEY || !BREVO || !DEST) { console.error("Réglages manquants : SUPABASE_SERVICE_KEY, BREVO_API_KEY ou SAUVEGARDE_EMAIL."); process.exit(1); }
const H = KEY.startsWith("sb_") ? {apikey: KEY} : {apikey: KEY, Authorization: `Bearer ${KEY}`};
const TABLES = ["joueurs", "reponses", "signalements", "defis", "duels", "points_mois", "admins", "animateurs"];
const jour = new Date().toISOString().slice(0, 10);

/* ---------- Lecture des données ---------- */
async function table(nom){
  const lignes = [];
  for (let debut = 0; ; debut += 1000) {
    const r = await fetch(`${SB}/rest/v1/${nom}?select=*`, {headers: {...H, Range: `${debut}-${debut + 999}`, "Range-Unit": "items"}});
    if (!r.ok) throw new Error(`${nom} : ${r.status} ${(await r.text()).slice(0, 120)}`);
    const page = await r.json();
    lignes.push(...page);
    if (page.length < 1000) return lignes;
  }
}
async function comptes(){
  const tous = [];
  for (let page = 1; ; page++) {
    const r = await fetch(`${SB}/auth/v1/admin/users?page=${page}&per_page=200`, {headers: H});
    if (!r.ok) throw new Error(`comptes : ${r.status}`);
    const u = (await r.json()).users || [];
    tous.push(...u.map(x => ({id: x.id, email: x.email, cree: x.created_at, derniere_connexion: x.last_sign_in_at})));
    if (u.length < 200) return tous;
  }
}

const donnees = {sauvegarde: jour, projet: SB, tables: {}}, erreurs = [];
for (const t of TABLES) { try { donnees.tables[t] = await table(t); } catch (e) { erreurs.push(e.message); } }
try { donnees.comptes = await comptes(); } catch (e) { erreurs.push(e.message); }

/* ---------- Fichier .zip (sans bibliothèque externe) ---------- */
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = buf => { let c = 0xFFFFFFFF; for (const b of buf) c = CRC[(c ^ b) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(nomFichier, contenu){
  const nom = Buffer.from(nomFichier), brut = Buffer.from(contenu), comp = zlib.deflateRawSync(brut, {level: 9}), crc = crc32(brut);
  const loc = Buffer.alloc(30); loc.writeUInt32LE(0x04034b50, 0); loc.writeUInt16LE(20, 4); loc.writeUInt16LE(0x0800, 6); loc.writeUInt16LE(8, 8);
  loc.writeUInt32LE(crc, 14); loc.writeUInt32LE(comp.length, 18); loc.writeUInt32LE(brut.length, 22); loc.writeUInt16LE(nom.length, 26);
  const cen = Buffer.alloc(46); cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(8, 10);
  cen.writeUInt32LE(crc, 16); cen.writeUInt32LE(comp.length, 20); cen.writeUInt32LE(brut.length, 24); cen.writeUInt16LE(nom.length, 28);
  const debutCentral = loc.length + nom.length + comp.length;
  const fin = Buffer.alloc(22); fin.writeUInt32LE(0x06054b50, 0); fin.writeUInt16LE(1, 8); fin.writeUInt16LE(1, 10);
  fin.writeUInt32LE(cen.length + nom.length, 12); fin.writeUInt32LE(debutCentral, 16);
  return Buffer.concat([loc, nom, comp, cen, nom, fin]);
}
const fichier = zip(`academie-b-comme-bois-${jour}.json`, JSON.stringify(donnees));

/* ---------- Envoi par e-mail ---------- */
const nb = t => (donnees.tables[t] || []).length;
const resume = `${nb("joueurs")} joueurs · ${(donnees.comptes || []).length} comptes · ${nb("reponses")} réponses · ${nb("defis")} défis · ${nb("duels")} duels · ${nb("points_mois")} lignes du classement du mois · ${nb("signalements")} signalements`;
const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#1D1D1B;max-width:520px">
  <h2 style="margin:0 0 8px">${erreurs.length ? "⚠️ Sauvegarde incomplète" : "✅ Sauvegarde de l’académie"} du ${jour}</h2>
  <p style="margin:0 0 12px">${resume}.</p>
  ${erreurs.length ? `<p style="color:#B3121F;margin:0 0 12px"><b>Tables non sauvegardées :</b><br>${erreurs.map(e => e.replace(/[<>&]/g, "")).join("<br>")}</p>` : ""}
  <p style="margin:0 0 12px;font-size:13px;color:#6B625C">La pièce jointe contient toutes les données (y compris les adresses e-mail des joueurs). Range-la dans un endroit privé et supprime les anciennes copies au bout de quelques mois.</p>
</div>`;
const r = await fetch("https://api.brevo.com/v3/smtp/email", {
  method: "POST",
  headers: {"api-key": BREVO, "content-type": "application/json", accept: "application/json"},
  body: JSON.stringify({sender: {name: "B comme bois", email: "robin@bouney.fr"}, to: [{email: DEST}],
    subject: `${erreurs.length ? "⚠️" : "💾"} Sauvegarde de l’académie du ${jour}`, htmlContent: html,
    attachment: [{name: `sauvegarde-academie-${jour}.zip`, content: fichier.toString("base64")}]})
});
if (!r.ok) { console.error("Envoi impossible :", r.status, (await r.text()).slice(0, 300)); process.exit(1); }
console.log(`Sauvegarde envoyée : ${resume} (${Math.round(fichier.length / 1024)} Ko).`);
if (erreurs.length) { console.error("Tables en erreur :", erreurs.join(" | ")); process.exit(1); }
