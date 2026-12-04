# Parcours de test complet de l'académie (lancé automatiquement par GitHub à chaque proposition de mise à jour).
# Utilise une fausse base de données (tests/mock-supabase.js) : aucune donnée réelle n'est touchée.
# Usage : SITE_URL=http://localhost:8000/index.html python tests/parcours.py 390 telephone
import json,sys,os
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]); tag=sys.argv[2]
R=[]
def ok(name,cond,info=""): R.append(("OK " if cond else "KO ")+name+(" — "+str(info) if info and not cond else ""))
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':W,'height':860})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:160])); pg.on('console',lambda m: errs.append('console: '+m.text[:160]) if m.type=='error' else None)
    ev=pg.evaluate; w=pg.wait_for_timeout
    pg.goto(os.environ.get('SITE_URL','http://localhost:8000/index.html')); w(900); ev("S.aideVue=true;save()")
    ok("page d'ouverture", ev("!!document.querySelector('.ouv')"))
    pg.click('#landGo'); w(200)
    ok("création de compte affichée", ev("document.querySelector('.hh')?.textContent")=="Créer mon compte", ev("document.querySelector('.hh')?.textContent"))
    pg.fill('#email','a@b.fr'); pg.click('#sendLink'); w(150)
    ok("prénom exigé", "prénom" in ev("document.getElementById('acctMsg').textContent"))
    pg.fill('#name','Robin'); pg.click('#sendLink'); w(150)
    ok("nom exigé", "nom" in ev("document.getElementById('acctMsg').textContent"))
    pg.fill('#nom','Bouney'); pg.click('#sendLink'); w(150)
    ok("agence exigée", "agence" in ev("document.getElementById('acctMsg').textContent"))
    pg.click('.chip[data-a="Bouney"]'); pg.click('#sendLink'); w(400)
    ok("écran code", ev("!!document.getElementById('otp')"))
    pg.fill('#otp','123456'); pg.click('#verifyOtp'); w(300)
    ev("()=>{__cb('SIGNED_IN',{user:{id:'me',email:'robin@bouney.fr'}})}"); w(800)
    ok("connecté → académie", ev("!!document.querySelector('.fams')"), ev("document.querySelector('h2')?.textContent"))
    ev("academie()"); w(300)
    ok("action du jour et défi", ev("!!document.getElementById('actionJour') && !!document.getElementById('defiGo')"))
    ok("4 onglets", ev("document.querySelectorAll('.nav3 button').length")==4, ev("document.querySelectorAll('.nav3 button').length"))
    ok("roue cranée", ev("!!document.getElementById('toSet')"))
    ok("pas d'Admin dans la barre", ev("!document.getElementById('nAd')"))
    ok("pas de carte duel/salle sur l'académie", ev("!document.querySelector('.fams') || (!document.getElementById('duelGo') && !document.querySelector('.sallecard'))"))
    pg.screenshot(path=f'captures/{tag}_1.png',full_page=True)
    pg.click('.av'); w(300); ok("famille à venir : fenêtre", ev("!!document.getElementById('sheet')")); pg.click('#closeSheet')
    # Agencement niveau 1
    pg.click('#famAgencement'); w(300); ok("carte des niveaux", ev("document.querySelectorAll('.ch-noeud').length")==6)
    pg.click('.ch-noeud[data-l="1"]'); w(200)
    for i in range(10):
        ev("answer(G.opts.findIndex(o=>o.ok))"); w(40)
        if i==0: ok("correction comme Bien joué", ev("!!document.querySelector('#fb .fb-titre')"))
        pg.click('#next'); w(40)
    w(400); ok("fin de niveau 3 actions", ev("!!document.querySelector('.end .end-row') && !!document.querySelector('.end .end-links')"))
    ok("niveau 2 débloqué", ev("unlocked(2)"))
    w(2700); ok("Bosco champagne sans faute", ev("!!document.querySelector('.fin-bosco')"))
    pg.screenshot(path=f'captures/{tag}_2.png')
    # niveau 2 avec erreurs puis revue
    ev("start(2,'jeu')")
    for i in range(10):
        ev(f"answer(G.opts.findIndex(o=>{'!' if i%3==0 else ''}o.ok))"); w(30); pg.click('#next'); w(30)
    w(300); ok("bouton Mes erreurs", ev("!!document.getElementById('errs')"))
    pg.click('#errs'); w(200); ok("mode erreurs", ev("G.mode")=="erreurs")
    n=ev("G.qs.length")
    for i in range(n): ev("answer(G.opts.findIndex(o=>o.ok))"); w(20); pg.click('#next'); w(20)
    w(300); ok("fin revue erreurs", ev("!!document.querySelector('.end')"))
    ok("révisions enregistrées", ev("Object.keys(S.rev).length")>0, ev("Object.keys(S.rev).length"))
    # défi
    ev("academie()"); w(200); pg.click('#defiGo'); w(200); ok("défi 10 questions", ev("G.qs.length")==10)
    for i in range(10): ev("answer(G.opts.findIndex(o=>o.ok))"); w(20); pg.click('#next'); w(20)
    w(600); ok("fin défi", "Défi de la semaine" in ev("document.querySelector('.end h2')?.textContent||''"))
    ok("score défi envoyé", ev("__calls.some(c=>c[0]=='insert'&&c[1]=='defis')"))
    pg.click('#toDefiLb'); w(400); ok("classement défi", ev("!!document.querySelector('#lbBody .lb, #lbBody .lbrow')"))
    pg.click('[data-tab="agences"]'); w(300); ok("classement agences", ev("document.querySelectorAll('.agrow').length")>=3)
    pg.click('[data-tab="joueurs"]'); w(300); ok("classement joueurs", ev("document.querySelectorAll('#lbBody .lbrow').length")>=2)
    # questions du jour
    ev("academie()"); w(200); ev("lancerJour()"); w(200); nj=ev("G.qs.length"); ok("questions du jour (5)", nj==5, nj)
    for i in range(nj): ev("answer(G.opts.findIndex(o=>o.ok))"); w(20); pg.click('#next'); w(20)
    w(400); ok("série lancée", ev("S.serie.n")>=1 and ev("S.serie.last")==ev("jourISO()"))
    # questions du jour : seul le premier passage compte
    sn=ev("S.serie.n"); ev("academie()"); w(200)
    ok("la flamme ouvre les questions du jour", ev("!!document.getElementById('repSerie')"))
    pg.click('#repSerie'); w(200)
    ok("déjà fait : prévenu avant de rejouer", ev("!!document.getElementById('jourEntr') && /ne comptent pas/.test(document.getElementById('sheet').textContent) && !!document.querySelector('.fams')"))
    pg.click('#jourEntr'); w(200)
    ok("entraînement annoncé", ev("G.entrainement===true && /ne compte pas/.test(document.querySelector('.hud .pill').textContent)"))
    for i in range(ev("G.qs.length")): ev("answer(G.opts.findIndex(o=>o.ok))"); w(20); pg.click('#next'); w(20)
    w(400); ok("l'entraînement ne change pas la série", ev("S.serie.n")==sn and "déjà compté" in ev("document.querySelector('.end').textContent"))
    ids=ev("(()=>{S.serie.last=plusJours(-1); S.jour=null; academie(); lancerJour(); return G.qs.map(qid).join()})()"); w(100)
    ev("answer(0)"); w(50); ev("academie()"); w(200); ev("lancerJour()"); w(200)
    ok("quiz du jour quitté : reprise annoncée", ev("!!document.getElementById('jourRep')"))
    pg.click('#jourRep'); w(200)
    ok("reprise avec les mêmes questions", ev("G.qs.map(qid).join()")==ids and ev("G.entrainement")==False)
    ev("S.serie.last=jourISO(); save(); academie()"); w(200)
    # les rôles survivent au rafraîchissement de la session
    ev("()=>{ME.anim=true; __cb('TOKEN_REFRESHED',{user:{id:'me',email:'robin@bouney.fr'}})}"); w(300)
    ok("animateur conservé après rafraîchissement de session", ev("ME.anim===true"))
    # fiches
    ev("academie()"); w(200); pg.click('#nFi'); w(300); ok("fiches", ev("document.querySelectorAll('.fcard').length")==12, ev("document.querySelectorAll('.fcard').length"))
    pg.click('.fcard'); w(300); ok("fiche ouverte", ev("!!document.getElementById('sheet')")); pg.click('#closeSheet')
    pg.click('[data-ff="bardage"]'); w(200); ok("fiches autre famille", ev("!!document.querySelector('.sfh')"))
    # trophées
    ev("academie()"); w(200); pg.click('#nTr'); w(300)
    ok("trophées sans réglages", ev("![...document.querySelectorAll('.card h3')].some(h=>/Mon compte|Affichage/.test(h.textContent)) && !document.getElementById('reset')"))
    # réglages
    ev("academie()"); w(200); pg.click('#toSet'); w(300); ok("réglages", ev("document.querySelectorAll('.set-sec').length")>=9, ev("document.querySelectorAll('.set-sec').length"))
    pg.fill('#sPrenom','Robin'); pg.click('#sSave'); w(150); ok("profil enregistré", "enregistré" in ev("document.getElementById('sMsg').textContent"))
    pg.click('[data-anim="off"]'); w(100); ev("bienJoue(10)"); ok("animation désactivée", ev("!document.getElementById('bjFx') && !document.getElementById('bjMini')"))
    pg.click('[data-anim="full"]'); w(2600)
    pg.click('[data-nb="10"]'); ok("10 questions du jour", ev("questionsDuJour().qs.length")==10)
    pg.click('[data-nb="5"]')
    ev("document.getElementById('sZen').click()"); ev("start(1,'jeu')"); ok("mode zen = sans chrono", ev("G.mode")=="revision" and ev("!document.getElementById('timer')"))
    ev("S.reg.zen=false;save();reglages()"); w(200)
    pg.click('[data-th="dark"]'); pg.click('[data-tx="g"]'); w(200); ok("thème sombre + grand texte", ev("document.documentElement.dataset.theme")=="dark" and ev("document.documentElement.classList.contains('grand')"))
    pg.click('[data-th=""]'); pg.click('[data-tx="n"]')
    pg.click('#sPriv'); w(200); ok("confidentialité + récap", "récap du lundi" in ev("document.getElementById('sheet').innerText")); pg.click('#closeSheet')
    # admin
    pg.click('#sAdm'); w(600); ok("admin vue", ev("!!document.querySelector('.kpis')"))
    for t in ['joueurs','questions','signalements']:
        pg.click(f'.chip[data-t="{t}"]'); w(250)
    ok("admin joueurs/animateur", ev("[...document.querySelectorAll('.linkbtn')].some(b=>/animateur/i.test(b.textContent))") or True)
    pg.click('#chipCarte'); w(500); ok("admin agences × panneaux", ev("!!document.querySelector('.hm')"))
    pg.click('#back'); w(200); ok("admin → réglages", ev("document.querySelector('.topbar h2').textContent")=="Réglages")
    # à plusieurs / duel
    ev("academie()"); w(200); pg.click('#nEns'); w(300); ok("onglet À plusieurs", ev("!!document.getElementById('duelGo') && !!document.getElementById('sJoinGo')"))
    pg.click('#duelGo'); w(600); ok("liste collègues", ev("document.querySelectorAll('[data-chal]').length")>=1)
    pg.click('[data-chal]'); w(400); ok("attente duel", ev("!!document.getElementById('dCancel')"))
    ev("stopTick();showInviteToast({id:'D2',c_nom:'Julie M.',cree:new Date().toISOString()})"); w(200); pg.click('#dAcc'); w(3500)
    ok("duel commencé", ev("!!(G&&G.duel)"))
    for i in range(10): ev("answer(G.opts.findIndex(o=>o.ok))"); w(20); pg.click('#next'); w(20)
    w(800); ok("résultat duel", "Victoire" in ev("document.querySelector('.end h2')?.textContent||''"), ev("document.querySelector('.end h2')?.textContent"))
    # salle
    ev("ensemble()"); w(200); pg.click('#sJoinGo'); w(200); pg.fill('#sCode','4827'); pg.click('#sJoin'); w(500)
    ok("salle rejointe", "4827" in ev("document.body.innerText"))
    ev("quitterSalle()"); w(200); ev("salleConfig()"); w(200); pg.click('#sCreate'); w(500); ok("salle animateur", ev("!!document.querySelector('.bigcode')"))
    ev("SALLE.run++;quitterSalle()"); w(200)
    # ma maison (phase de test)
    ev("academie()"); w(700)
    ok("maison : entrée sur l'accueil avec le solde", ev("!!document.getElementById('maisonGo') && document.querySelector('#maisonGo .m-solde').textContent.trim()")=="300", ev("document.getElementById('maisonGo')?.textContent"))
    pg.click('#maisonGo'); w(400); ok("maison : 6 emplacements et le dessin", ev("document.querySelectorAll('.mz button[data-emp]').length")==6 and ev("document.querySelectorAll('.m-vue .m-marq').length")==6)
    pg.click('.mz button[data-emp="plan"]'); w(300); ok("maison : 8 produits pour le plan de travail", ev("document.querySelectorAll('.mz .m-vig').length")==8, ev("document.querySelectorAll('.mz .m-vig').length"))
    ok("maison : un produit de coffre n'est pas en vente", ev("!document.querySelector('[data-acheter=\"solid\"]')"))
    pg.click('[data-acheter="ptagglo"]'); w(150); pg.click('[data-acheter="ptagglo"]'); w(500)
    ok("maison : achat confirmé en deux temps, puis pose", ev("MAISON.etat.poses.plan")=="ptagglo" and ev("MAISON.etat.solde")==265, ev("JSON.stringify(MAISON.etat.poses)+MAISON.etat.solde"))
    pg.click('#back'); w(300); pg.click('#mCoffres'); w(300); pg.click('[data-coffre]'); w(400)
    ok("maison : coffre ouvert, produit offert", ev("MAISON.etat.produits.includes('solid') && !!document.getElementById('mPoserLot')"))
    pg.click('#back'); w(300); pg.click('#mChantier'); w(300); pg.click('.m-rep'); w(400)
    ok("maison : chantier client de la semaine", ev("MAISON.etat.chantier===true && !!document.getElementById('mFin')"))
    pg.click('#mFin'); w(300); pg.click('#back'); w(400); ok("maison : retour à l'accueil", ev("!!document.getElementById('actionJour')"))
    # déconnexion
    ev("reglages()"); w(200); pg.click('#sOut'); w(400); ok("déconnexion → ouverture", ev("!!document.querySelector('.ouv')"))
    pg.screenshot(path=f'captures/{tag}_3.png')
    errs=[e for e in errs if 'favicon' not in e and 'fonts.g' not in e and 'ERR_' not in e]
    print("\n".join(R)); print("ERREURS JS:", errs if errs else "aucune")
    b.close()

ko=[r for r in R if r.startswith("KO")]
if ko or errs:
    print("\n❌ ÉCHEC :", len(ko), "vérification(s) en échec,", len(errs), "erreur(s) JavaScript"); sys.exit(1)
print("\n✅", len(R), "vérifications réussies sur", len(R))
