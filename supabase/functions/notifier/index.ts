// Fonction « notifier » de l'académie B comme bois : envoie les notifications push.
// Types : "cle" (clé publique pour s'abonner), "duel" (invitation, appelée par la base), "rappel" (questions du jour,
// appelée chaque jour par pg_cron), "defi" (nouveau défi, le lundi), "test" (notification d'essai pour soi-même).
// Les clés de chiffrement sont créées au premier appel et rangées dans la table privée config_push.
// Déployée dans Supabase (Edge Functions > notifier) ; ce fichier en garde une copie.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
function cleServeur(): string {
  const k = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (k) return k;
  try { const s = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); return String(Object.values(s)[0] || ""); } catch { return ""; }
}
const sb = createClient(URL_SB, cleServeur(), { auth: { persistSession: false } });
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

async function cles(): Promise<string> {
  let { data } = await sb.from("config_push").select("public_key, private_key").eq("id", 1).maybeSingle();
  if (!data) {
    const k = webpush.generateVAPIDKeys();
    const { error } = await sb.from("config_push").insert({ id: 1, public_key: k.publicKey, private_key: k.privateKey });
    if (error) ({ data } = await sb.from("config_push").select("public_key, private_key").eq("id", 1).single());
    else data = { public_key: k.publicKey, private_key: k.privateKey };
  }
  webpush.setVapidDetails("mailto:robin@bouney.fr", data!.public_key, data!.private_key);
  return data!.public_key;
}

async function envoyer(joueurs: string[] | null, msg: Record<string, string>): Promise<number> {
  let q = sb.from("abonnements_push").select("endpoint, p256dh, auth");
  if (joueurs) { if (!joueurs.length) return 0; q = q.in("joueur", joueurs); }
  const { data: abos } = await q;
  let n = 0;
  for (const a of abos || []) {
    try {
      await webpush.sendNotification({ endpoint: a.endpoint, keys: { p256dh: a.p256dh, auth: a.auth } }, JSON.stringify(msg), { TTL: 6 * 3600 });
      n++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await sb.from("abonnements_push").delete().eq("endpoint", a.endpoint);
    }
  }
  return n;
}

// Un envoi programmé ne part qu'une fois par jour (ou par semaine), même si on appelle la fonction plusieurs fois
async function premiereFois(type: string, cle: string): Promise<boolean> {
  const { error } = await sb.from("envois_push").insert({ type, cle });
  return !error;
}

// Les envois programmés (rappel, défi) ne sont acceptés que s'ils viennent de la base : elle joint un ticket à usage
// unique (table privée tickets_push), vérifié puis détruit ici. Sans ticket valide de moins de 10 minutes : refus.
async function ticketValide(id: unknown, type: string): Promise<boolean> {
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return false;
  const depuis = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { data } = await sb.from("tickets_push").delete().eq("id", id).eq("type", type).gte("cree", depuis).select("id");
  return !!(data && data.length);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const b = await req.json().catch(() => ({}));
    const cle = await cles();

    if (b.type === "cle") return json({ cle });

    if (b.type === "duel" && b.id) {
      const { data: d } = await sb.from("duels").select("opponent, c_nom, status, cree").eq("id", b.id).maybeSingle();
      if (!d || d.status !== "invite" || Date.now() - new Date(d.cree).getTime() > 10 * 60 * 1000) return json({ envoyes: 0 });
      const n = await envoyer([d.opponent], { titre: `⚔️ ${d.c_nom || "Un collègue"} te défie en duel !`, corps: "Accepte le duel dans l’académie : il t’attend.", tag: "duel" });
      return json({ envoyes: n });
    }

    if (b.type === "rappel") {
      if (!(await ticketValide(b.ticket, "rappel"))) return json({ erreur: "Réservé aux envois programmés" }, 403);
      const jour = new Date().toISOString().slice(0, 10);
      if (!(await premiereFois("rappel", jour))) return json({ deja: true });
      const { data: abos } = await sb.from("abonnements_push").select("joueur");
      const tous = [...new Set((abos || []).map((a) => a.joueur))];
      if (!tous.length) return json({ envoyes: 0 });
      const depuis = new Date(Date.now() - 16 * 3600 * 1000).toISOString();
      const { data: actifs } = await sb.from("reponses").select("joueur").in("joueur", tous).gte("cree", depuis);
      const ontJoue = new Set((actifs || []).map((r) => r.joueur));
      const n = await envoyer(tous.filter((j) => !ontJoue.has(j)), { titre: "🔥 Tes questions du jour t’attendent", corps: "2 minutes pour garder ta série. Bosco compte sur toi !", tag: "rappel" });
      return json({ envoyes: n });
    }

    if (b.type === "defi") {
      if (!(await ticketValide(b.ticket, "defi"))) return json({ erreur: "Réservé aux envois programmés" }, 403);
      const semaine = new Date().toISOString().slice(0, 10);
      if (!(await premiereFois("defi", semaine))) return json({ deja: true });
      const n = await envoyer(null, { titre: "🎯 Le nouveau défi de la semaine est ouvert", corps: "10 questions, un seul essai : à toi de jouer pour ton agence !", tag: "defi" });
      return json({ envoyes: n });
    }

    if (b.type === "test") {
      const jeton = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      const { data: u } = await sb.auth.getUser(jeton);
      if (!u?.user) return json({ erreur: "Connexion requise" }, 401);
      const n = await envoyer([u.user.id], { titre: "🔔 Les notifications fonctionnent !", corps: "Tu recevras les invitations de duel, le rappel du jour et le défi du lundi.", tag: "test" });
      return json({ envoyes: n, cle_ok: !!cle });
    }

    return json({ erreur: "Type inconnu" }, 400);
  } catch (e) {
    return json({ erreur: String(e) }, 500);
  }
});
