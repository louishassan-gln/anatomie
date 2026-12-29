/* Pièces d'interface d'Atlas : boutons, listes qui sortent d'un mot, réglette, chiffres dont la hauteur est la valeur. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc;
U.rouler = function(t){ return '<b class="roule">' + esc(t) + "</b>"; };
U.bt = function(t, o){ o = o || {}; var k = o.h ? "a" : "button"; return "<" + k + (o.h ? ' href="' + o.h + '"' : ' type="button"') + ' class="bt ' + (o.c || "") + '"' + (o.a || "") + "><span>" + esc(t) + "</span></" + k + ">"; };
U.geste2 = function(t, o){ o = o || {}; var k = o.h ? "a" : "button"; return "<" + k + (o.h ? ' href="' + o.h + '"' : ' type="button"') + ' class="ge ' + (o.c || "") + '"' + (o.a || "") + ">" + esc(t) + "</" + k + ">"; };
U.onglets = function(L, ici, o){ return '<div class="ong ' + ((o && o.c) || "") + '" role="tablist"' + ((o && o.x) ? ' data-x="' + o.x + '"' : "") + ">" + L.map(function(l){ return '<button type="button" role="tab" data-v="' + l[0] + '" aria-selected="' + (l[0] === ici) + '">' + esc(l[1]) + "</button>"; }).join("") + "</div>"; };
/* Largeur d'un texte à un pixel de corps : sert à choisir une taille qui tient, sans couper. */
var cx = document.createElement("canvas").getContext("2d");
U.large = function(t, g, e){ cx.font = (g || 700) + " 100px Montserrat, system-ui"; return cx.measureText(t).width / 100 + Array.from(t).length * (e == null ? -.03 : e); };

/* ---------- Liste : elle grandit depuis le mot touché, et y rentre ---------- */
var ouvert = null;
function fermer(rendre){ if (!ouvert) return; var o = ouvert; ouvert = null; o.b.classList.remove("ouvert"); o.b.inert = true; setTimeout(function(){ o.b.remove(); }, U.calme() ? 0 : 200); o.a.setAttribute("aria-expanded", "false"); if (rendre && o.a.isConnected) o.a.focus({preventScroll: true}); }
U.fermerListe = fermer;
U.deplier = function(anc, choix, prendre){
  if (ouvert && ouvert.a === anc) return fermer(true); fermer();
  var b = U.el('<div class="deroulant" role="listbox" tabindex="-1">' + choix.map(function(c, i){ return '<button type="button" role="option" data-i="' + i + '" aria-selected="' + !!c.actif + '" style="--k:' + Math.min(i, 8) + '"><span>' + esc(c.t) + "</span>" + (c.s != null ? "<small>" + esc(c.s) + "</small>" : "") + "</button>"; }).join("") + "</div>");
  document.body.appendChild(b); var r = anc.getBoundingClientRect(), H = b.offsetHeight, bas = innerHeight - r.bottom - 24, haut = bas < Math.min(H, 280) && r.top > bas, x = Math.max(12, Math.min(r.left - 20, innerWidth - b.offsetWidth - 12));
  b.style.maxHeight = Math.min(H, haut ? r.top - 24 : bas) + "px"; b.style.left = x + "px"; b.style[haut ? "bottom" : "top"] = (haut ? innerHeight - r.top : r.bottom) + 8 + "px"; b.style.transformOrigin = Math.max(24, r.left - x + 20) + "px " + (haut ? "100%" : "0");
  anc.setAttribute("aria-expanded", "true"); ouvert = {b: b, a: anc, y: r.top}; void b.offsetWidth; b.classList.add("ouvert"); var on = U.$('[aria-selected="true"]', b) || b.firstChild; if (on){ b.scrollTop = on.offsetTop - 70; on.focus({preventScroll: true}); }
  b.addEventListener("click", function(e){ var x = e.target.closest("button"); if (!x) return; var c = choix[+x.dataset.i]; fermer(true); prendre(c); });
  b.addEventListener("keydown", function(e){ var L = U.$$("button", b), i = L.indexOf(document.activeElement); if (e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); L[(i + (e.key === "ArrowDown" ? 1 : L.length - 1)) % L.length].focus(); } else if (e.key === "Escape"){ e.preventDefault(); e.stopPropagation(); fermer(true); } });
};
document.addEventListener("pointerdown", function(e){ if (ouvert && !ouvert.b.contains(e.target) && !ouvert.a.contains(e.target)) fermer(); }, true);
window.addEventListener("scroll", function(e){ if (ouvert && !ouvert.b.contains(e.target) && Math.abs(ouvert.a.getBoundingClientRect().top - ouvert.y) > 40) fermer(); }, true); window.addEventListener("hashchange", function(){ fermer(); });

/* ---------- Réglette : une capsule qui se remplit ; on la tient n'importe où ---------- */
U.Regle = function(h, o){
  var v = o.val, L = o.noms || [], a = L[0], z = L.length > 1 ? L[L.length - 1] : null, el = U.el('<div class="regle ' + (o.c || "") + '"' + (o.x ? ' data-x="' + o.x + '"' : "") + '><i class="rg-f"></i><b class="rg-k"></b><span class="rg-a">' + esc(a ? a[1] : "") + '</span><span class="rg-z">' + esc(z ? z[1] : "") + '</span><input type="range" min="' + o.min + '" max="' + o.max + '" step="' + o.pas + '" value="' + v + '" aria-label="' + esc(o.nom) + '"></div>'), inp = U.$("input", el);
  function dit(){ el.style.setProperty("--k", ((v - o.min) / (o.max - o.min)).toFixed(4)); if (o.dire) inp.setAttribute("aria-valuetext", o.dire(v)); }
  inp.addEventListener("input", function(){ v = +inp.value; dit(); if (o.sur) o.sur(v, true); });
  h.appendChild(el); dit(); return {el: el, val: function(x){ if (x == null) return v; v = x; inp.value = x; dit(); }};
};

/* ---------- Chiffre : sa hauteur est sa valeur ----------
   La capitale de Montserrat fait sept dixièmes du corps : on étire le caractère jusqu'à la hauteur voulue. */
U.chiffre = function(t, h, o){ o = o || {}; var f = o.f || 64; return '<span class="chf ' + (o.c || "") + '" style="--h:' + Math.max(1, h).toFixed(1) + "px;--f:" + f + "px;--e:" + (Math.max(1, h) / (f * .7)).toFixed(4) + (o.i != null ? ";--i:" + o.i : "") + '"><b>' + U.demi(t) + "</b></span>"; };
U.etirer = function(el, t, h){ var f = parseFloat(el.style.getPropertyValue("--f")) || 64; el.style.setProperty("--h", Math.max(1, h).toFixed(1) + "px"); el.style.setProperty("--e", (Math.max(1, h) / (f * .7)).toFixed(4)); if (t != null) el.firstChild.innerHTML = U.demi(t); };
/* 10,5 s'écrit 10 et un demi : la virgule étirée se lisait mal. */
U.demi = function(t){ return U.esc(String(t)).replace(/,5$/, "<sup>½</sup>"); };
U.nb = function(x){ return String(Math.round(x * 10) / 10).replace(".", ","); };
/* Titre ajusté à la largeur disponible : data-aj="corps minimal, corps maximal". */
U.ajuster = function(r){ U.$$("[data-aj]", r || document).forEach(function(e){
  var m = e.dataset.aj.split(","), pa = e.parentNode, cs = getComputedStyle(pa), w = pa.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (!pa.clientWidth) return;
  e.style.fontSize = "100px"; e.style.whiteSpace = "nowrap"; var d = document.createRange(); d.selectNodeContents(e); var s = d.getBoundingClientRect().width || 1, f = 100 * w / s * .985; e.style.fontSize = Math.max(+m[0], Math.min(+m[1], f)).toFixed(1) + "px"; if (f < +m[0]) e.style.whiteSpace = ""; }); };
/* ---------- Affiche : un texte en capitales, découpé en une à quatre lignes pour remplir au mieux la largeur (et la hauteur permise) ----------
   U.affiche("Descends les coudes.", {n: 3, max: 96, haut: 200}) ; un « | » impose la coupe. La taille est posée par U.ajuster. */
var memo = {}; function larg(t){ t = t.toUpperCase(); return memo[t] || (memo[t] = U.large(t, 900, -.046)); }
U.affiche = function(t, o){ o = o || {}; return "<" + (o.b || "h2") + ' class="aff ' + (o.c || "") + '" data-aff="' + esc(t) + '" data-o="' + [o.n || 3, o.max || 120, o.haut || 0, o.min || 26].join() + '"' + (o.a || "") + ">" + esc(t.replace(/\|/g, " ")) + "</" + (o.b || "h2") + ">"; };
/* Une ligne d'affiche ; un accent sur la capitale demande un peu d'air au-dessus. */
U.ligne = function(l, i){ return '<span aria-hidden="true"' + (i && /[ÀÂÉÈÊËÎÏÔÛÙ]/i.test(l) ? ' class="ac"' : "") + ' style="--i:' + i + '"><b>' + esc(l) + "</b></span>"; };
U.couper = function(t, w, n, max, haut){
  var P = [], m = null; if (t.indexOf("|") >= 0) P = [t.split("|")]; else { var M = t.split(" "); (function f(i, l){ if (i >= M.length){ P.push(l); return; } if (l.length === n) return; for (var j = i + 1; j <= M.length; j++) f(j, l.concat(M.slice(i, j).join(" "))); })(0, []); }
  P.forEach(function(l){ var f = Math.min(max, w / Math.max.apply(null, l.map(larg)), haut ? haut / (l.length * .86) : 999), e = f - l.length * .6; if (!m || e > m.e) m = {l: l, f: f, e: e}; }); return m;
};
function affiches(r){ U.$$("[data-aff]", r || document).forEach(function(e){ var w = e.clientWidth; if (!w) return; var o = e.dataset.o.split(",").map(Number), m = U.couper(e.dataset.aff, w * .99, o[0], o[1], o[2]), f = Math.max(o[3], m.f); e.style.fontSize = f.toFixed(1) + "px"; e.setAttribute("aria-label", e.dataset.aff.replace(/\|/g, " ")); e.innerHTML = m.l.map(U.ligne).join(""); }); }
var aj0 = U.ajuster; U.ajuster = function(r){ aj0(r); affiches(r); };
window.addEventListener("resize", function(){ clearTimeout(U._aj); U._aj = setTimeout(function(){ U.ajuster(); }, 80); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ memo = {}; U.ajuster(); });
})();
