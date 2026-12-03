window.__calls=[];
const DATA={
 joueurs:[{id:'me',prenom:'Robin',nom:'Bouney',agence:'Bouney',total:12900,etoiles:9,certifie:false,emails:true,progression:{}},{id:'y',prenom:'Julie',nom:'Martin',agence:'Batibois',total:9800,etoiles:7},{id:'z',prenom:'Paul',nom:'Durand',agence:'DockBois',total:3000,etoiles:2}],
 defis:[{joueur:'y',prenom:'Julie',nom:'Martin',agence:'Batibois',score:3120,bonnes:8}],
 duels:[],points_mois:[{joueur:'y',prenom:'Julie',nom:'Martin',agence:'Batibois',total:6200,best:{1:3100,2:3100}},{joueur:'me',prenom:'Thomas',nom:'Martin',agence:'Bouney',total:3600,best:{1:3600}}], signalements:[{id:1,question:'Q?',message:'Erreur',traite:false,cree:'2026-11-27T10:00:00Z'}],
 salle_joueurs:[{joueur:'me',nom:'Robin B.',agence:'Bouney',score:0,bonnes:0}]
};
function qb(t){const st={t,single:false};const res=()=>{let d=DATA[t]||[];return {data:st.single?(d[0]||null):d,error:null};};
 const o={select:()=>o,eq:()=>o,neq:()=>o,gt:()=>o,or:()=>o,order:()=>o,limit:()=>o,
  maybeSingle:async()=>{st.single=true;return t==='defis'?{data:null,error:null}:res();},single:async()=>{st.single=true;return res();},
  insert:(x)=>{__calls.push(['insert',t,x]);const r={select:()=>({single:async()=>({data:Object.assign({id:'D1',seed:'abc',status:'invite',cree:new Date().toISOString()},x),error:null})}),then:(f)=>f({error:null})};return r;},
  upsert:async(x)=>{__calls.push(['upsert',t]);return {error:null}},update:(x)=>{__calls.push(['update',t,x]);return {eq:async()=>({error:null})}},delete:()=>({eq:async()=>({error:null})}),
  then:(f,rj)=>Promise.resolve(res()).then(f,rj)};return o;}
const RPC={est_admin:true,est_animateur:true,salle_now:new Date().toISOString(),
 admin_joueurs:[{id:'me',email:'robin@bouney.fr',prenom:'Robin',nom:'Bouney',agence:'Bouney',total:12900,etoiles:9,certifie:false,inscrit:'2026-11-27',derniere_connexion:'2026-11-28',animateur:false},{id:'y',email:'julie@x.fr',prenom:'Julie',nom:'Martin',agence:'Batibois',total:9800,etoiles:7,animateur:true,inscrit:'2026-11-27'}],
 admin_stats_questions:[{question:'Le placage 10/10ème est contrecollé sur…',famille:'placage',niveau:3,total:8,ratees:6}],
 admin_stats_agences:[{agence:'Bouney',famille:'mel',total:10,ratees:2},{agence:'Batibois',famille:'mel',total:6,ratees:4}],
 duel_repondre:{id:'D2',seed:'zz',challenger:'y',opponent:'me',c_nom:'Julie M.',o_nom:'Robin B.',status:'accepte',cree:new Date().toISOString(),debut:new Date(Date.now()+2500).toISOString()},
 salle_creer:{id:'S1',code:'4827',famille:'agencement',sousfam:'',nb:5,seed:'abc',etat:'lobby',q:-1},
 salle_rejoindre:{id:'S1',code:'4827',famille:'agencement',sousfam:'',nb:5,seed:'abc',etat:'lobby',q:-1}};
/* Ma maison : un faux serveur minimal, avec un état qui évolue comme la vraie base */
const MZ={acces:true,solde:300,nouveau:43,semaine:'2026-S49',module:true,produits:[],poses:{},coffres:[{id:1,essence:'noyer'}],jours:3,defi:true,chantier:false,catalogue:[
 {produit:'mel',nom:'Mélaminé',gamme:'entree',prix:30,base:true,emplacements:['meubles','table']},{produit:'strat',nom:'Stratifié décor',gamme:'milieu',prix:45,base:true,emplacements:['plan','credence']},
 {produit:'ptagglo',nom:'Plan de travail aggloméré',gamme:'entree',prix:35,base:true,emplacements:['plan']},{produit:'compact',nom:'Compact stratifié',gamme:'milieu',prix:55,base:true,emplacements:['terrasse']},
 {produit:'composite',nom:'Composites alu / PVC',gamme:'milieu',prix:45,base:true,emplacements:['plaque']},{produit:'about',nom:'Lamellé-collé abouté',gamme:'entree',prix:40,base:true,emplacements:['plan']},
 {produit:'troisplis',nom:'Massif 3 plis',gamme:'milieu',prix:50,base:true,emplacements:['credence','table']},{produit:'hdf',nom:'Compact fibre HD',gamme:'milieu',prix:0,base:false,emplacements:['plan']},
 {produit:'solid',nom:'Résine / solid surface',gamme:'haut',prix:0,base:false,emplacements:['plan','credence']},{produit:'essf',nom:'Panneau essences fines',gamme:'haut',prix:0,base:false,emplacements:['meubles','table']},
 {produit:'placage',nom:'Placage essences fines',gamme:'haut',prix:0,base:false,emplacements:['plan','meubles']},{produit:'nonabout',nom:'Lamellé-collé non abouté',gamme:'haut',prix:0,base:false,emplacements:['plan','meubles','table']}]};
function maisonFaux(n,a){const copie=()=>JSON.parse(JSON.stringify(MZ));
 if(n==='maison_acheter'){MZ.solde-=MZ.catalogue.find(x=>x.produit===a.p_produit).prix;MZ.produits.push(a.p_produit)}
 if(n==='maison_poser'){if(a.p_produit)MZ.poses[a.p_emplacement]=a.p_produit;else delete MZ.poses[a.p_emplacement]}
 if(n==='maison_chantier'){MZ.solde+=a.p_bon?50:25;MZ.chantier=true}
 if(n==='maison_ouvrir_coffre'){MZ.coffres=[];MZ.produits.push('solid');return {type:'produit',produit:'solid',essence:'noyer',etat:copie()}}
 return copie();}
window.supabase={createClient:()=>({
 auth:{onAuthStateChange:(cb)=>{window.__cb=cb},signInWithOtp:async()=>({error:null}),verifyOtp:async()=>({error:null}),signOut:async()=>({})},
 from:qb,
 rpc:async(n,a)=>{__calls.push(['rpc',n]);if(n.indexOf('maison_')===0)return {data:maisonFaux(n,a||{}),error:null};if(n==='duel_resultat')return {data:Object.assign({},RPC.duel_repondre,{status:'termine',c_score:1000,c_bonnes:4,o_score:a.score,o_bonnes:a.bonnes}),error:null};if(n==='salle_etat')return {data:Object.assign({},RPC.salle_creer,{etat:a.p_etat,q:a.p_q,q_debut:new Date().toISOString()}),error:null};return {data:RPC[n]!==undefined?RPC[n]:null,error:null}},
 channel:()=>{const c={on:()=>c,subscribe:()=>c,send:()=>{}};return c},removeChannel:()=>{}
})};
