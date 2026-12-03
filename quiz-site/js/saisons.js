/* ---------- La touche de saison sur l’action du jour ----------
   Version allégée des « 12 mois de Bosco » : une teinte de fond, une seule animation discrète et Bosco dans sa tenue du mois.
   Décembre pour commencer ; les autres mois s’ajouteront ici. Maquette « Accueil allégé · décembre ».
   Les tenues sont dessinées dans le repère de l’image bosco-sourire (224 x 420). */
const SAISONS = {
  12: {nom: "décembre", fond: "linear-gradient(160deg,#CFE2F7 0%,#E6F0FA 60%,#F4F8FC 100%)", etiquette: "#3B5B80", particule: "❄", couleur: "#8FB2DA", sol: "#FFFFFF",
       alt: "Bosco avec son bonnet de Noël", tenue: "<defs><linearGradient id=\"bonnet\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#F0222B\"/><stop offset=\"1\" stop-color=\"#B00E18\"/></linearGradient></defs>\n<g>\n  <path d=\"M100 36 C108 -8 136 -38 168 -34 C198 -30 220 -6 232 26 C222 18 212 16 204 20 C204 28 200 38 196 46 Q148 22 100 36 Z\" fill=\"url(#bonnet)\" stroke=\"#6E060C\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/>\n  <path d=\"M122 4 C134 -18 152 -26 170 -24\" stroke=\"#FF6B72\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\" opacity=\".8\"/>\n  <path d=\"M176 -10 C190 -2 198 8 202 20\" stroke=\"#8E0A12\" stroke-width=\"2.4\" fill=\"none\" opacity=\".6\"/>\n  <g class=\"a-pompon\" style=\"transform-origin:214px 6px\"><circle cx=\"232\" cy=\"30\" r=\"13\" fill=\"#FFFFFF\" stroke=\"#B9B0A8\" stroke-width=\"1.8\"/><path d=\"M224 26 q4 -6 10 -5 M226 36 q6 3 11 -2\" stroke=\"#D9D2CB\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/></g>\n  <path d=\"M88 34 Q92 24 102 28 Q110 18 122 24 Q134 14 146 22 Q158 14 170 24 Q182 20 190 30 Q202 30 204 42 Q208 54 196 58 Q186 66 174 58 Q162 64 150 56 Q138 62 126 54 Q114 60 104 52 Q90 54 86 44 Z\" fill=\"#FFFFFF\" stroke=\"#B9B0A8\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/>\n  <path d=\"M100 40 q10 -6 20 0 M132 36 q10 -6 20 0 M164 40 q10 -6 20 0\" stroke=\"#DCD5CE\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/>\n</g>"}
};
const BOSCO_CLIN = "<g class=\"a-clin\"><ellipse cx=\"181\" cy=\"80\" rx=\"10.5\" ry=\"13.5\" fill=\"#E0A083\"/><path d=\"M172 82 Q181 88 190 80\" stroke=\"#3A1F14\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\"/></g>";
const moisSaison = () => window.MOIS_TEST || (new Date().getMonth() + 1);

(function(){
  const st = document.createElement("style");
  st.textContent = `
  html .action-jour.saison{background:var(--saison-fond)}
  html .action-jour.saison.fini{background:var(--saison-fond)}
  .action-jour.saison > .lbl{color:var(--saison-etiquette);position:relative}
  .action-jour.saison > h3,.action-jour.saison > p,.action-jour.saison > .cta{position:relative;z-index:1}
  .action-jour.saison > img.bosco{display:none}
  .saison-sol{position:absolute;left:0;right:0;bottom:0;height:22px;border-radius:60% 60% 0 0/100% 100% 0 0;pointer-events:none}
  .saison-p{position:absolute;top:-20px;pointer-events:none;animation:saisonTombe 9s linear infinite;line-height:1}
  .bosco-saison{position:absolute;right:26px;bottom:-12px;width:100px;height:188px;pointer-events:none}
  .bosco-saison img,.bosco-saison svg{position:absolute;inset:0;width:100%;height:100%}
  .bosco-saison svg{overflow:visible}
  @keyframes saisonTombe{0%{transform:translate(0,0)}50%{transform:translate(10px,130px)}100%{transform:translate(-4px,260px)}}
  .respire{animation:aRespire 3.8s ease-in-out infinite;transform-origin:50% 100%}
  .a-pompon{animation:aPompon 2.6s ease-in-out infinite}
  .a-clin{animation:aClin 5.5s linear infinite;opacity:0}
  @keyframes aRespire{0%,100%{transform:scale(1,1)}50%{transform:scale(1.006,1.014)}}
  @keyframes aPompon{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(9deg)}}
  @keyframes aClin{0%,93%{opacity:0}94.5%,97%{opacity:1}98.5%,100%{opacity:0}}
  @media (min-width:1100px){.bosco-saison{right:40px;bottom:-10px;width:78px;height:146px}}
  @media (prefers-reduced-motion:reduce){.saison-p,.bosco-saison,.a-pompon,.a-clin{animation:none!important}}`;
  document.head.appendChild(st);
})();

function habillerActionDuJour(){
  const a = document.getElementById("actionJour"), s = SAISONS[moisSaison()];
  if (!a || !s || a.classList.contains("saison")) return;
  a.classList.add("saison");
  a.style.setProperty("--saison-fond", s.fond); a.style.setProperty("--saison-etiquette", s.etiquette);
  const animer = !(S.reg && S.reg.anim === "off");
  let p = "";
  if (animer) for (let i = 0; i < 9; i++) p += `<span class="saison-p" aria-hidden="true" style="left:${4 + Math.round(Math.random() * 88)}%;font-size:${9 + Math.round(Math.random() * 6)}px;color:${s.couleur};opacity:${(0.55 + Math.random() * 0.4).toFixed(2)};animation-duration:${(7 + Math.random() * 5).toFixed(1)}s;animation-delay:${(-Math.random() * 12).toFixed(1)}s">${s.particule}</span>`;
  const dort = !!a.querySelector("img.bosco-dort");
  a.insertAdjacentHTML("afterbegin", p);
  a.insertAdjacentHTML("beforeend", `<span class="saison-sol" style="background:${s.sol}" aria-hidden="true"></span>
    <span class="bosco-saison${animer ? " respire" : ""}${dort ? " bosco-dort" : ""}"><img src="${IMG.boscoSourire}" alt="${s.alt}" onerror="this.parentNode.style.display='none'">
    <svg viewBox="0 0 224 420" aria-hidden="true">${animer ? BOSCO_CLIN : ""}</svg><svg viewBox="0 0 224 420" aria-hidden="true">${s.tenue}</svg></span>`);
}
const _acadSaison = academie;
academie = function(){ _acadSaison(); habillerActionDuJour(); };
