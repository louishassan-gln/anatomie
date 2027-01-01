/* Prévenir (#renfo, #renfo-<zone>, #renfo-<sport>, #renfo-protocole) : renforcer une zone fragile, préparer un sport, monter par paliers. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, mem = {ong: "zones", zones: 0, sports: 0, palier: 0};
/* Les données écrivent <=, ->, 3×/sem. */
function net(t){ return U.esc(String(t == null ? "" : t).replace(/<= ?/g, "≤ ").replace(/< (?=\d)/g, "moins de ").replace(/ ?-> ?/g, ", ").replace(/ ?× ?\/sem\b/g, " fois par semaine").replace(/^Continu\b/, "En continu").replace(/(\d)–(\d)/g, "$1 à $2").replace(/ · /g, ", ").replace(/ ?— ?/g, ", ")); }

/* « 3 × 8 / côté (tenir 3 s) » → « 3 séries de 8 par côté, tenir 3 s » */
function dose(t){ return t.replace(/–/g, " à ").replace(" × ", " séries de ").replace(" / ", " par ").replace(/ \((.*)\)$/, ", $1"); }

A.PageRenfo = function(h, arg){
  var R = A.RENFO, L = {zones: R.fragilites, sports: R.sports};
  function viser(a){
    if (!a) return; if (a === "protocole") mem.ong = "paliers"; else if (a === "sports") mem.ong = "sports"; else if (a === "fragilites") mem.ong = "zones";
    ["zones", "sports"].forEach(function(o){ L[o].forEach(function(x, i){ if (x.id === a || o === "sports" && x.id.indexOf(a) === 0){ mem.ong = o; mem[o] = i; mem.palier = 0; } }); });
  }
  h.innerHTML = '<div class="p p-prev"><h1>Prévenir</h1><div class="mots pv-o">' + [["zones", "Une zone"], ["sports", "Un sport"], ["paliers", "Les 3 paliers"]].map(function(o){ return '<button type="button" data-o="' + o[0] + '" aria-pressed="false">' + o[1] + "</button>"; }).join("") + '</div><div class="pv-g"></div><div class="pv-z"></div></div>';
  var z = U.$(".pv-z", h), g = U.$(".pv-g", h), po = A.Curseur.poignee(g, {c: "mot", x: "zone", nom: "Choix", px: 64, prec: "Précédent", suiv: "Suivant", lire: function(){ return mem[mem.ong] || 0; }, ecrire: ecrire});
  function ecrire(i){ var n = L[mem.ong].length; mem[mem.ong] = (i + n) % n; mem.palier = 0; rendre(true); }
  /* Toucher le nom ouvre tous les choix. */
  var x0 = 0, dx = 0; g.addEventListener("pointerdown", function(e){ x0 = e.clientX; dx = 0; }); g.addEventListener("pointermove", function(e){ dx = Math.max(dx, Math.abs(e.clientX - x0)); });
  function choisir(){ U.deplier(po.el, L[mem.ong].map(function(x, i){ return {t: x.court, v: i, actif: i === mem[mem.ong]}; }), function(c){ ecrire(c.v); }); }
  po.el.addEventListener("click", function(e){ if (!e.target.closest(".rg-fl") && (dx < 8 || !e.detail)) choisir(); }); po.el.addEventListener("keydown", function(e){ if (e.key === "Enter" && e.target === po.el) choisir(); });

  function exos(l){ return '<div class="pv-e">' + l.map(function(x){ var e = A.EXOS[x.id]; return e ? A.ligneExo(e, dose(x.dose)) : ""; }).join("") + "</div>"; }
  function liste(t, l, c){ return "<h3>" + t + '</h3><ul class="' + c + '">' + l.map(function(x){ return "<li>" + net(x) + "</li>"; }).join("") + "</ul>"; }
  function plis(t, c){ return '<details class="plis pv-p"><summary>' + t + "</summary>" + c + "</details>"; }
  function zone(f){
    var p = f.phases[mem.palier] || f.phases[0];
    return '<div class="mots pv-n" role="group" aria-label="Palier">' + f.phases.map(function(q, i){ return '<button type="button" data-p="' + i + '" aria-pressed="' + (i === mem.palier) + '">' + net(q.n.replace(/^\d · /, "")) + "</button>"; }).join("") + '</div><p class="pv-d">' + net(p.duree) + "</p>" + exos(p.exos) +
      '<p class="pv-r"><b>Médecin d\'abord si</b> ' + net(f.drapeaux_rouges) + ' <a href="#douleur-zone-' + U.lien(f.douleurZone) + '">Mal maintenant</a></p>' +
      plis("Bien le faire", liste("À respecter", f.regles_or, "oui") + liste("À éviter au début", f.a_eviter, "non")) + plis("Pour qui, pourquoi", "<p>" + net(f.pour_qui) + "</p><p>" + net(f.mecanisme) + "</p>" + U.preuve(f.ev) + U.sources(f.src));
  }
  function sport(s){
    return '<p class="pv-d">15 minutes, 2 fois par semaine, sans aller à l\'épuisement</p>' + exos(s.routine_15min) + plis("Quand la placer", "<p>" + net(s.quand_placer) + "</p>") + plis("Zones exposées, sources", '<ul class="trait">' + s.zones_exposees.map(function(x){ return "<li>" + net(x) + "</li>"; }).join("") + "</ul>" + U.preuve(s.ev) + U.sources(s.src));
  }
  function paliers(){
    return '<ol class="pv-s">' + R.protocole.map(function(p, i){ return "<li><i>" + (i + 1) + "</i><div><b>" + net(p.titre) + "</b><small>" + net(p.duree) + "</small><p>" + net(p.quand) + "</p>" + plis("Comment, et quand changer", "<p>" + net(p.comment) + "</p><p>" + net(p.seuil) + "</p>") + "</div></li>"; }).join("") + "</ol>" + plis("Sources", U.preuve("A") + U.sources(["smith2017", "lauersen2018", "who2020", "battie2009", "hayden2021"]));
  }
  function rendre(trace){
    var o = mem.ong, x = L[o] && L[o][mem[o]]; U.$$("[data-o]", h).forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.o === o ? "true" : "false"); }); g.hidden = !x; if (x){ po.dire(x.court); po.v.style.fontSize = Math.min(32, (Math.min(innerWidth, 760) - 150) / U.large(x.court, 850, -.055)).toFixed(1) + "px"; }
    z.innerHTML = o === "zones" ? zone(x) : o === "sports" ? sport(x) : paliers(); A.imagesExo(z);
    if (trace){ var a = "renfo-" + (x ? U.lien(x.id) : "protocole"); try { history.replaceState(null, "", "#" + a); } catch (e){} A.icih(a); if (!U.calme() && z.animate) z.animate([{opacity: .2}, {opacity: 1}], {duration: 180}); }
  }
  h.addEventListener("click", function(ev){ var b = ev.target.closest("button"); if (!b) return; if (b.dataset.o){ mem.ong = b.dataset.o; mem.palier = 0; rendre(true); } else if (b.dataset.p != null){ mem.palier = +b.dataset.p; rendre(true); } });
  viser(arg); rendre(false);
  return {aller: function(a){ viser(a); rendre(false); }, detruire: function(){}};
};
})();
