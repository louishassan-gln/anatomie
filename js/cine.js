/* Outils de mouvement de l'accueil.
   A.Cine.adou(t) : départ et arrivée doux, de 0 à 1.   A.Cine.ressort(raideur, frein) : inertie. */
(function(){
"use strict";
var Ci = window.ATLAS.Cine = {};
Ci.adou = function(t){ t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
Ci.ressort = function(k, f){ var x = 0, v = 0; return function(cible, dt){ dt = Math.min(dt, .034); v += ((cible - x) * k - v * f) * dt; x += v * dt; return x; }; };
})();
