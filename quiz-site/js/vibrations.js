/* ---------- Vibrations : une à chaque bonne réponse, une plus longue en fin de niveau ---------- */
const VIB = {
  bonne: [45],
  reussi: [90, 70, 90, 70, 350],
  rate: [220]
};

/* iPhone : pas de vibration possible depuis le web ; sur iOS 18 et plus, un interrupteur caché produit un petit « tac » */
const tacIos = (function(){
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!ios) return null;
  const l = document.createElement("label");
  l.setAttribute("aria-hidden", "true");
  l.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";
  const i = document.createElement("input"); i.type = "checkbox"; i.setAttribute("switch", ""); i.tabIndex = -1;
  l.appendChild(i); document.body.appendChild(l);
  return n => { for (let k = 0; k < n; k++) setTimeout(() => { try { l.click(); } catch(e) {} }, k * 130); };
})();

function vibrer(type){
  if (S.reg && S.reg.vib === false) return;
  const motif = VIB[type]; if (!motif) return;
  if (navigator.vibrate) { try { navigator.vibrate(motif); } catch(e) {} }
  else if (tacIos) tacIos(type === "bonne" ? 1 : type === "reussi" ? 4 : 2);
}

const _aVib = window.answer;
window.answer = function(k){
  const bonne = G && G.opts && k !== null && k !== undefined && G.opts[k] && G.opts[k].ok && !G.done;
  _aVib(k);
  if (bonne) vibrer("bonne");
};

const _eVib = window.end;
window.end = function(){
  const r = _eVib();
  const fin = $app.querySelector(".end");
  if (fin) {
    const h = fin.querySelector("h2"), rate = h && /manquait|Presque/.test(h.textContent);
    setTimeout(() => vibrer(rate ? "rate" : "reussi"), 250);
  }
  return r;
};
