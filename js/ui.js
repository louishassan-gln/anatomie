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
function fermer(rendre){ if (!ouvert) return; var o = ouvert; ouvert = null; U.fermeCouche("choix"); o.b.classList.remove("ouvert"); o.b.inert = true; setTimeout(function(){ o.b.remove(); }, U.calme() ? 0 : 200); o.a.setAttribute("aria-expanded", "false"); if (rendre && o.a.isConnected) o.a.focus({preventScroll: true}); }
U.fermerListe = fermer;
/* La page s'éteint, les choix sortent du mot touché : l'actif est plein, les autres sont gris. Le corps des mots dépend de leur nombre. */
U.deplier = function(anc, choix, prendre){
  if (ouvert && ouvert.a === anc) return fermer(true); fermer();
  var b = U.el('<div class="deroulant" role="dialog" aria-label="Choisir"><div class="dr-l" role="listbox">' + choix.map(function(c, i){ return '<button type="button" role="option" data-i="' + i + '" aria-selected="' + !!c.actif + '" style="--k:' + Math.min(i, 14) + '"><span>' + esc(c.t) + "</span>" + (c.s != null ? "<small>" + esc(c.s) + "</small>" : "") + '</button>'; }).join("") + '</div><button type="button" class="dr-x">Fermer</button></div>'), l = b.firstChild;
  document.body.appendChild(b); var tel = U.tel(), r = anc.getBoundingClientRect(), n = choix.length, M = tel ? 24 : 48, H = innerHeight, W = innerWidth, large = Math.max.apply(null, choix.map(function(c){ return U.large(c.t, 800, -.055); })), x = tel ? M : Math.max(M, Math.min(r.left, W - 460)), f = Math.max(tel ? 22 : 24, Math.min(tel ? 44 : 60, (W - x - 90) / large, (H - 150) / n / 1.36));
  l.style.setProperty("--f", f.toFixed(1) + "px"); l.style.left = x + "px"; l.style.maxHeight = H - (tel ? 90 : 40) + "px"; var h = l.offsetHeight; l.style.top = Math.max(0, Math.min(r.top - 24, H - h - (tel ? 84 : 30))) + "px";
  anc.setAttribute("aria-expanded", "true"); ouvert = {b: b, a: anc}; U.ouvreCouche("choix", function(){ fermer(true); }); void b.offsetWidth; b.classList.add("ouvert"); var on = U.$('[aria-selected="true"]', b) || l.firstChild; if (on){ l.scrollTop = on.offsetTop - h / 2; on.focus({preventScroll: true}); }
  b.addEventListener("click", function(e){ var x = e.target.closest("[data-i]"); if (!x) return fermer(true); var c = choix[+x.dataset.i]; fermer(true); prendre(c); });
  b.addEventListener("keydown", function(e){ var L = U.$$("[data-i]", b), i = L.indexOf(document.activeElement); if (e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); L[(i + (e.key === "ArrowDown" ? 1 : L.length - 1)) % L.length].focus(); } else if (e.key === "Escape"){ e.preventDefault(); e.stopPropagation(); fermer(true); } });
};
window.addEventListener("hashchange", function(){ fermer(); });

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
/* ---------- Affiche : un titre découpé en une à quatre lignes pour remplir au mieux la largeur (et la hauteur permise) ----------
   U.affiche("Descends les coudes.", {n: 3, max: 96, haut: 200}) ; un « | » impose la coupe. La taille est posée par U.ajuster. */
var memo = {}; function larg(t){ return memo[t] || (memo[t] = U.large(t, 850, -.055)); }
U.affiche = function(t, o){ o = o || {}; return "<" + (o.b || "h2") + ' class="aff ' + (o.c || "") + '" data-aff="' + esc(t) + '" data-o="' + [o.n || 3, o.max || 120, o.haut || 0, o.min || 26].join() + '"' + (o.a || "") + ">" + esc(t.replace(/\|/g, " ")) + "</" + (o.b || "h2") + ">"; };
U.ligne = function(l, i){ return '<span aria-hidden="true" style="--i:' + i + '"><b>' + esc(l) + "</b></span>"; };
U.couper = function(t, w, n, max, haut){
  var P = [], m = null; if (t.indexOf("|") >= 0) P = [t.split("|")]; else { var M = t.split(" "); (function f(i, l){ if (i >= M.length){ P.push(l); return; } if (l.length === n) return; for (var j = i + 1; j <= M.length; j++) f(j, l.concat(M.slice(i, j).join(" "))); })(0, []); }
  P.forEach(function(l){ var f = Math.min(max, w / Math.max.apply(null, l.map(larg)), haut ? haut / (l.length * .96) : 999), e = f - l.length * .6; if (!m || e > m.e) m = {l: l, f: f, e: e}; }); return m;
};
function affiches(r){ U.$$("[data-aff]", r || document).forEach(function(e){ var w = e.clientWidth; if (!w) return; var o = e.dataset.o.split(",").map(Number), m = U.couper(e.dataset.aff, w * .99, o[0], o[1], o[2]), f = Math.max(o[3], m.f); e.style.fontSize = f.toFixed(1) + "px"; e.setAttribute("aria-label", e.dataset.aff.replace(/\|/g, " ")); e.innerHTML = m.l.map(U.ligne).join(""); }); }
var aj0 = U.ajuster; U.ajuster = function(r){ aj0(r); affiches(r); };
window.addEventListener("resize", function(){ clearTimeout(U._aj); U._aj = setTimeout(function(){ U.ajuster(); }, 80); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ memo = {}; U.ajuster(); });
/* ---------- Révéler : ce qui porte .rv attend d'entrer à l'écran ---------- */
var io = window.IntersectionObserver ? new IntersectionObserver(function(l){ l.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add("vu"); io.unobserve(e.target); } }); }, {rootMargin: "0px 0px -12% 0px"}) : null;
U.reveler = function(r){ U.$$(".rv:not(.vu)", r).forEach(function(e){ if (io && !U.calme()) io.observe(e); else e.classList.add("vu"); }); };
/* Le client ne veut ni faisceau ni brume derrière les pages : le fond reste nu, la lumière n'est que sur le corps. */
U.lumiere = function(){ return null; };
/* Le bloc type de l'app : un grand nombre, un filet, une indication au point rouge, une phrase. */
U.vn = function(t, c){ return '<span class="vn ' + (c || "") + '"><b>' + esc(t) + "</b></span>"; };
})();
