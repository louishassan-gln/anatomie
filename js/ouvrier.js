/* L'atelier : prépare les corps 3D hors du fil principal, pour que la page ne gèle jamais.
   Dans la page : A.Atelier.corps() → promesse du corps dessiné courant (homme ou femme, crâne ou visage) ; ensuite A.blocs() et A.blocsF() répondent aussitôt.
                  A.Atelier.profond() → promesse du même corps avec toute l'anatomie dessous (3d/corps3d.bin), gardée pour les pages suivantes.
   Sans ouvrier possible (fichier ouvert en local, page intégrée), tout se fait dans la page, étape par étape. Ce même fichier est aussi le code de l'ouvrier. */
(function(){
"use strict";
if (typeof document === "undefined"){
  /* ---------- Côté ouvrier ---------- */
  self.window = self; var A = self.ATLAS = {U: {P: {}}}, brut = null;
  importScripts("schema.js", "moteur.js", "femme.js", "fusion.js", "blocs.js", "crane.js");
  var rendre = function(k, d){ var vb = new Uint8Array(d.vb), ib = new Uint32Array(d.ib); self.postMessage({k: k, d: {meta: JSON.parse(JSON.stringify(d.meta)), vb: vb, ib: ib}}, [vb.buffer, ib.buffer]); };
  self.onmessage = function(e){
    var m = e.data, k = m.k; A.U.P.tete = m.tete; function corps(){ return m.fem ? A.blocsF() : A.blocs(); }
    if (m.quoi === "corps"){ try { rendre(k, corps()); } catch (x){ self.postMessage({k: k, e: String(x && x.message || x)}); } return; }
    (brut || (brut = A.C3D.charger("../3d/corps3d.bin").then(function(d){ return A.Schema.preparer(A.C3D.doigts(d)); }))).then(function(d){ if (m.fem) d = A.feminiser(d); var B = corps(); d._fus = null; rendre(k, A.fusion(d, B)); d._fus = null; }).catch(function(x){ brut = null; self.postMessage({k: k, e: String(x && x.message || x)}); });
  };
  return;
}
/* ---------- Côté page ---------- */
var A = window.ATLAS, U = A.U, T = A.Atelier = {}, w = null, mort = false, att = {}, fait = {}, prom = {}, charge = A.corpsPret, B0 = A.blocs, F0 = A.blocsF;
function cle(q){ return [q, U.femme() ? "f" : "h", U.P.tete || "crane"].join("-"); }
function pause(){ return new Promise(function(ok){ setTimeout(ok, 30); }); }
function ouvrier(){
  if (w || mort) return w; if (location.protocol === "file:" || !window.Worker || "__BLOCS" in window){ mort = true; return null; }
  try { w = new Worker("js/ouvrier.js"); } catch (e){ mort = true; return null; }
  w.onmessage = function(e){ var m = e.data, a = att[m.k]; delete att[m.k]; if (!a) return; if (m.e) a[1](new Error(m.e)); else a[0](m.d); };
  w.onerror = function(e){ if (e.preventDefault) e.preventDefault(); mort = true; w = null; Object.keys(att).forEach(function(k){ var a = att[k]; delete att[k]; a[1](new Error("ouvrier")); }); };
  return w;
}
function demander(quoi, k){ return new Promise(function(ok, non){ var o = ouvrier(); if (!o) return non(new Error("ouvrier")); att[k] = [ok, non]; o.postMessage({k: k, quoi: quoi, fem: U.femme(), tete: U.P.tete || "crane"}); }); }
/* Repli : les mêmes étapes dans la page, avec un souffle entre chacune. */
function surPlace(quoi){
  var fem = U.femme(); return Promise.resolve(charge ? charge() : 0).then(pause).then(function(){ var b = fem ? A.blocsF : A.blocs; return b(); }).then(function(b){
    if (quoi === "corps") return b; return pause().then(function(){ return A.Vue3D.charger(A.Scene.urls3d); }).then(function(d){ return pause().then(function(){ if (fem) d = A.feminiser(d); return pause(); }).then(function(){ return A.fusion(A.C3D.doigts(d), b); }); }); });
}
function obtenir(quoi){ var k = cle(quoi); return prom[k] || (prom[k] = demander(quoi, k).then(function(d){ if (quoi === "corps"){ d._cr = d; fait[k] = d; } return d; }).catch(function(){ return surPlace(quoi); }).then(function(d){ return d; }, function(e){ delete prom[k]; throw e; })); }
T.corps = function(){ return obtenir("corps"); }; T.profond = function(){ return obtenir("profond"); };
/* Les autres pages continuent d'appeler A.corpsPret(), A.blocs() et A.blocsF() : la réponse est déjà prête. crane.js enveloppe A.blocs dans la page de secours : on l'interroge alors. */
function rapide(f, sexe){ return function(){ return fait[["corps", sexe, U.P.tete || "crane"].join("-")] || f(); }; }
function poser(){ A.blocs = rapide(A.blocs, "h"); A.blocsF = rapide(A.blocsF, "f"); }
if (charge) A.corpsPret = A.corps = function(){ return T.corps(); };
T._poser = poser; poser();
})();
