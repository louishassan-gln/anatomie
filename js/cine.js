/* Finitions de scène d'Atlas : grain de pellicule, coins assombris, pied noir pour poser un texte. Aucune lueur, aucun faisceau, aucune fumée : la lumière n'existe que sur le corps
   (style « cine » du moteur).

   var c = A.Cine.monter(hote, {grain: 1, vignette: 1, sol: 0});
     hote       élément plein cadre (position autre que static) ; les calques passent devant sans gêner les clics
     grain      0 à 1 ; invisible sur le noir (il ne vit que sur ce qui est éclairé)      vignette   0 à 1 (nuit seulement)      sol   0 à 1
   c.regler({...})   change un ou plusieurs réglages            c.detruire()
   Animations coupées (U.calme()) : le grain est fixe.
   A.Cine.adou(t) : départ et arrivée doux, de 0 à 1.   A.Cine.ressort(raideur, frein) : inertie. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, Ci = A.Cine = {}, tuile = "";
function grain(){ if (tuile) return tuile; var n = 192, c = document.createElement("canvas"), x, d, i, v; c.width = c.height = n; x = c.getContext("2d"); d = x.createImageData(n, n); for (i = 0; i < n * n; i++){ v = 128 + (Math.random() + Math.random() + Math.random() - 1.5) * 118; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); return tuile = "url(" + c.toDataURL("image/png") + ")"; }
Ci.adou = function(t){ t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
Ci.ressort = function(k, f){ var x = 0, v = 0; return function(cible, dt){ dt = Math.min(dt, .034); v += ((cible - x) * k - v * f) * dt; x += v * dt; return x; }; };
Ci.monter = function(hote, o){
  o = Object.assign({grain: 1, vignette: 1, sol: 0}, o || {});
  var av = U.el('<div class="cine-avant" aria-hidden="true"><i class="ci-sol"></i><i class="ci-vig"></i></div>'), gr = U.el('<div class="cine-grain" aria-hidden="true"><i class="ci-gr"></i></div>');
  function poser(){ gr.style.setProperty("--gr", o.grain); av.style.setProperty("--vi", o.vignette); av.style.setProperty("--so", o.sol); }
  gr.firstChild.style.backgroundImage = grain(); if (U.calme()) gr.classList.add("fixe"); hote.appendChild(av); hote.appendChild(gr); poser();
  return {regler: function(n){ Object.assign(o, n); poser(); }, etat: o, detruire: function(){ av.remove(); gr.remove(); }};
};
})();
