/* ---------- Mode hors ligne : les envois vers la base attendent le retour du réseau ----------
   Chargé AVANT app.js : la bibliothèque Supabase utilise alors cette version de fetch.
   Sans réseau, les réponses, la progression, les points du mois, les défis et les signalements sont gardés
   sur le téléphone, puis envoyés automatiquement dès que le réseau revient. */
(function(){
  const CLE = "bcb-envois-en-attente";
  const ECRITURES = /\/rest\/v1\/(reponses|joueurs|points_mois|defis|signalements)(\?|$)/;
  const fetchReseau = window.fetch.bind(window);

  const lireFile = () => { try { return JSON.parse(localStorage.getItem(CLE) || "[]"); } catch(e) { return []; } };
  const ecrireFile = f => { try { localStorage.setItem(CLE, JSON.stringify(f.slice(-500))); } catch(e) {} };

  function mettreEnAttente(url, init){
    const h = new Headers(init.headers || {});
    const entetes = {};
    h.forEach((v, k) => { if (!/^(authorization|apikey)$/i.test(k)) entetes[k] = v; });
    const corps = typeof init.body === "string" ? init.body : "";
    const f = lireFile();
    // Pour la progression et les points du mois, seule la dernière version compte
    let cle = null;
    if (/\/rest\/v1\/(joueurs|points_mois)/.test(url) && /merge-duplicates/.test(entetes.prefer || "")) {
      try { const b = JSON.parse(corps); cle = url.split("?")[0] + "|" + (b.id || b.joueur || "") + "|" + (b.mois || ""); } catch(e) {}
    }
    const element = {url, method: init.method, entetes, corps, cle, quand: Date.now()};
    const i = cle ? f.findIndex(x => x.cle === cle) : -1;
    if (i >= 0) f[i] = element; else f.push(element);
    ecrireFile(f); bandeau();
    return new Response(null, {status: 201, statusText: "En attente (hors ligne)"});
  }

  window.fetch = async function(entree, init = {}){
    const url = typeof entree === "string" ? entree : (entree && entree.url) || "";
    const methode = (init.method || (entree && entree.method) || "GET").toUpperCase();
    if (methode === "GET" || !ECRITURES.test(url)) return fetchReseau(entree, init);
    if (!navigator.onLine) return mettreEnAttente(url, init);
    try { return await fetchReseau(entree, init); }
    catch(e) { if (e && e.name === "AbortError") throw e; return mettreEnAttente(url, init); }
  };

  let envoiEnCours = false;
  async function envoyerFile(){
    if (envoiEnCours || !navigator.onLine) return;
    const f = lireFile(); if (!f.length || typeof sb === "undefined" || !sb) return;
    envoiEnCours = true;
    let envoyes = 0;
    try {
      const {data} = await sb.auth.getSession();
      const jeton = data && data.session && data.session.access_token; if (!jeton) return;
      const cleAnon = sb.supabaseKey || (typeof SB_KEY !== "undefined" ? SB_KEY : "");
      const reste = [];
      for (const x of f) {
        try {
          const r = await fetchReseau(x.url, {method: x.method, headers: {...x.entetes, apikey: cleAnon, Authorization: "Bearer " + jeton}, body: x.corps || undefined});
          if (r.ok || r.status === 409) envoyes++; else if (r.status >= 500 || r.status === 401) reste.push(x); else envoyes++;
        } catch(e) { reste.push(x); }
      }
      ecrireFile(reste);
      if (envoyes) { bandeau(`✓ Réseau retrouvé : ${envoyes} envoi${envoyes > 1 ? "s" : ""} synchronisé${envoyes > 1 ? "s" : ""}`); try { if (typeof pushScore === "function") pushScore(true); } catch(e) {} }
    } finally { envoiEnCours = false; bandeau(); }
  }

  /* Le bandeau discret en haut de l’écran */
  let message = "", minuteur = null;
  function bandeau(temporaire){
    let b = document.getElementById("horsLigne");
    if (!b) {
      if (!document.body) return;
      const st = document.createElement("style");
      st.textContent = `#horsLigne{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:60;max-width:calc(100% - 24px);background:#1D1D1B;color:#F7F0EA;border-radius:999px;padding:7px 14px;font:600 13px Jost,system-ui,sans-serif;box-shadow:0 6px 18px rgba(29,29,27,.25);text-align:center}#horsLigne[hidden]{display:none}#horsLigne.ok{background:#2F6B6B}`;
      document.head.appendChild(st);
      b = document.createElement("div"); b.id = "horsLigne"; b.setAttribute("role", "status"); b.hidden = true; document.body.appendChild(b);
    }
    if (temporaire) {
      message = temporaire; b.textContent = temporaire; b.className = "ok"; b.hidden = false;
      clearTimeout(minuteur); minuteur = setTimeout(() => { message = ""; bandeau(); }, 4000); return;
    }
    if (message) return;
    const n = lireFile().length;
    if (!navigator.onLine) { b.className = ""; b.textContent = `Hors ligne : tu peux jouer, ${n ? n + " envoi" + (n > 1 ? "s" : "") + " en attente" : "tout est gardé"}. Duels et quiz en salle indisponibles.`; b.hidden = false; }
    else b.hidden = true;
  }

  /* Duels et quiz en salle ont besoin du direct */
  document.addEventListener("click", e => {
    if (navigator.onLine) return;
    const c = e.target.closest && e.target.closest("#duelGo,#sJoinGo,#sCreate,[data-chal],#dAcc");
    if (!c) return;
    e.preventDefault(); e.stopImmediatePropagation();
    alert("Il faut du réseau pour les duels et le quiz en salle. Les quiz, les questions du jour et les fiches marchent sans réseau.");
  }, true);

  window.addEventListener("online", () => { bandeau(); setTimeout(envoyerFile, 1500); });
  window.addEventListener("offline", () => bandeau());
  window.addEventListener("load", () => { bandeau(); setTimeout(envoyerFile, 4000); });
  setInterval(envoyerFile, 60000);
  window.envoisEnAttente = () => lireFile().length;
  window.envoyerFileHorsLigne = envoyerFile;
})();
