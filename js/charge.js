/* Le corps dessiné (blocs.js, 3,9 Mo) et son crâne (crane.js) ne bloquent plus l'ouverture : ils arrivent quand une page en a besoin, sinon en fin de chargement.
   A.corpsPret() → promesse unique, tenue quand blocs.js puis crane.js sont exécutés (schema.js, moteur.js et femme.js le sont déjà). A.corps en est l'autre nom.
   Après un échec (réseau coupé), l'appel suivant recommence. Si les données sont déjà dans la page (tout en un seul fichier), rien n'est chargé. */
(function(){
"use strict";
var A = window.ATLAS = window.ATLAS || {}, p = null;
function script(u){ return new Promise(function(ok, non){ var s = document.createElement("script"); s.src = u; s.async = false; s.onload = ok; s.onerror = function(){ s.remove(); non(new Error("chargement " + u)); }; document.head.appendChild(s); }); }
function si(nom, u){ return nom in window ? Promise.resolve() : script(u); }
A.corpsPret = A.corps = function(){ if (!p) p = si("__BLOCS", "js/blocs.js").then(function(){ return si("__CRANE", "js/crane.js"); }).catch(function(e){ p = null; throw e; }); return p; };
/* Page affichée et calme : on prépare la suite, sauf en économie de données. */
addEventListener("load", function(){ var c = navigator.connection; if (c && c.saveData) return; setTimeout(function(){ (window.requestIdleCallback || function(f){ setTimeout(f, 200); })(function(){ A.corpsPret().catch(function(){}); }, {timeout: 4000}); }, 1800); });
})();
