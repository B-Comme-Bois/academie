/* ---------- Animation « B comme Bien joué » : marquage au fer sur planche de chêne ---------- */
(function(){
  const st = document.createElement("style");
  st.textContent = `
  .bj-wrap{position:fixed;inset:0;z-index:60;pointer-events:none;display:flex;align-items:center;justify-content:center}
  .bj-plank{position:relative;width:min(300px,82vw);height:146px;border-radius:12px;background:#9C6B43;overflow:hidden;box-shadow:0 14px 40px rgba(0,0,0,.28);transform:rotate(-3deg);animation:bjPlank .3s ease-out both,bjOut .35s 1.9s ease-in forwards}
  .bj-plank .grain{position:absolute;inset:0;background:repeating-linear-gradient(92deg,transparent 0 16px,rgba(60,30,10,.25) 16px 18px,transparent 18px 31px,rgba(60,30,10,.25) 31px 32px)}
  .bj-in{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:14px;animation:bjPress .55s .25s cubic-bezier(.2,1.3,.4,1) both}
  .bj-bars{display:flex;flex-direction:column;gap:6px}
  .bj-bars span{display:block;height:16px;border-radius:0 8px 8px 0;animation:bjHot 1s both}
  .bj-txt{line-height:1.05}
  .bj-txt .c{font-size:17px;font-style:italic;color:#FCD415;animation:bjInk .45s .55s both}
  .bj-txt .b{font-size:29px;font-weight:800;color:#FFF1D6;animation:bjInk .5s .7s both}
  .bj-txt .p{font-size:13px;margin-top:6px;font-weight:700;color:#FFF1D6;opacity:.85;animation:bjInk .5s .9s both}
  .bj-smoke{position:absolute;width:30px;height:30px;border-radius:50%;background:rgba(120,110,100,.5);opacity:0;animation:bjSmoke 1.3s ease-out forwards}
  @keyframes bjPlank{0%{opacity:0;transform:scale(.85) rotate(-5deg)}100%{opacity:1;transform:scale(1) rotate(-3deg)}}
  @keyframes bjOut{to{opacity:0;transform:scale(.92) rotate(-3deg) translateY(10px)}}
  @keyframes bjPress{0%{opacity:0;transform:translateY(-40px) scale(1.3)}45%{opacity:1;transform:translateY(0) scale(.96)}60%{transform:scale(1.02)}100%{opacity:1;transform:scale(1)}}
  @keyframes bjHot{0%{background:#FFF3B0}35%{background:#FF9A3C}100%{background:var(--c)}}
  @keyframes bjInk{0%{opacity:0;letter-spacing:6px}100%{opacity:1;letter-spacing:0}}
  @keyframes bjSmoke{0%{opacity:.5;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-60px) scale(1.9)}}
  @media (prefers-reduced-motion:reduce){.bj-plank,.bj-in,.bj-bars span,.bj-txt div{animation-duration:.01s!important;animation-delay:0s!important}.bj-smoke{display:none}.bj-plank{animation:bjOut .3s 1.6s forwards}}`;
  document.head.appendChild(st);
})();

function bienJoue(gain, mot, sous){
  mot = mot || "Bien joué";
  const old = document.getElementById("bjFx"); if (old) old.remove();
  const w = document.createElement("div");
  w.className = "bj-wrap"; w.id = "bjFx"; w.setAttribute("aria-hidden", "true");
  w.innerHTML = `<div class="bj-plank"><div class="grain"></div>
    <div class="bj-in">
      <div class="bj-bars">
        <span style="--c:#FCD415;width:50px;animation-delay:.3s"></span>
        <span style="--c:#F08A2B;width:58px;animation-delay:.38s"></span>
        <span style="--c:#DE1729;width:66px;animation-delay:.46s"></span>
      </div>
      <div class="bj-txt"><div class="c">comme</div><div class="b">${mot}</div>${sous ? `<div class="p">${sous}</div>` : gain > 0 ? `<div class="p">+${fmt(gain)} pts</div>` : ""}</div>
    </div></div>`;
  for (let i = 0; i < 6; i++) {
    const s = document.createElement("span"); s.className = "bj-smoke";
    s.style.left = `calc(50% + ${i * 34 - 85}px)`; s.style.top = "calc(50% - 70px)"; s.style.animationDelay = `${450 + i * 80}ms`;
    w.appendChild(s);
  }
  document.body.appendChild(w);
  if (navigator.vibrate) try { navigator.vibrate([30, 60, 40]); } catch(e) {}
  setTimeout(() => { if (w.parentNode) w.remove(); }, 2400);
}

const _aBJ = window.answer;
window.answer = function(k){
  const avant = G ? {ok: G.ok, score: G.score, done: G.done} : null;
  _aBJ(k);
  if (avant && !avant.done && G && G.ok > avant.ok) {
    const g = G.score - avant.score;
    if (G.streak >= 5 && G.streak % 5 === 0) bienJoue(g, "Brillant", `Série de ${G.streak} · +${fmt(g)} pts`);
    else bienJoue(g);
  }
};

/* Déclinaisons : « B comme Bravo » (sans-faute) et « B comme Boss » (victoire en duel) */
const _eBJ = window.end;
window.end = function(){
  const sansFaute = G && !G.duel && !G.defi && G.mode === "jeu" && G.qs && G.ok === G.qs.length;
  const r = _eBJ();
  if (sansFaute) setTimeout(() => bienJoue(0, "Bravo", "Sans faute !"), 2500);
  return r;
};
if (typeof showResult === "function") {
  const _srBJ = showResult;
  showResult = function(){
    const avant = DUEL.screen;
    _srBJ();
    if (avant === "resultat" && DUEL.screen === "fini") {
      const h = $app.querySelector(".end h2");
      if (h && /Victoire/.test(h.textContent)) setTimeout(() => bienJoue(0, "Boss", "Duel gagné !"), 400);
    }
  };
}
