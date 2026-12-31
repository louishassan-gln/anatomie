/* Curseurs et chiffres réglables : ceux du site Média, portés sans D3. Une règle de traits fins ; les traits proches de la barre grandissent, une bulle donne la valeur.

   A.Curseur.regle(hote, {min, max, pas, val, nom, dire, sur, fin, noms, debout, bulle, traits, c, x}) → {el, val(v), actif()}
     hote    élément qui reçoit la règle (elle prend toute la largeur, ou toute la hauteur si debout)
     val     valeur de départ                nom   nom lu par les lecteurs d'écran (obligatoire)
     dire    f(v) → texte de la bulle        sur   f(v, true) à chaque changement de la main ou du clavier
     fin     f(v) quand la main lâche        noms  textes sous (ou à côté de) la règle : [[valeur, texte], …], touchables
     debout  true : règle verticale, la plus petite valeur en haut ; haut: "bas" pour l'inverse
     bulle   "toujours" : bulle visible sans la main ; "jamais" ; sinon au survol, au doigt et au clavier
     traits  nombre de traits (sinon calculé)     c, x   classe et data-x en plus
     val()   lit ; val(v) place la barre sans appeler sur (la main garde la priorité) ; el.remove() suffit pour retirer.
   A.Curseur.habiller(input)   transforme un <input type=range> déjà dans la page.
   A.Curseur.chiffre(el, lire, ecrire, px)   chiffre qu'on maintient et qu'on glisse : une flèche de chaque côté.
   Aucune minuterie, aucun écouteur global : rien à détruire. Les styles sont dans css/atlas.css (« Curseurs »). */
(function(){
"use strict";
var A = window.ATLAS = window.ATLAS || {}, C = A.Curseur = {};
function borner(x, m, M){ return Math.max(m, Math.min(M, x)); }
function el(t, c){ var e = document.createElement(t); if (c) e.className = c; return e; }
C.regle = function(h, o){
  var m = +o.min, M = +o.max, pas = +o.pas || 1, crans = Math.max(1, Math.round((M - m) / pas)), n = o.traits || (crans > 40 ? 40 : crans * Math.ceil(24 / crans)), maj = crans <= 12 ? n / crans : 5, V = !!o.debout, inv = V && o.haut === "bas", v = o.val, tenu = false;
  var z = el("div", "graduee" + (V ? " debout" : "") + (o.bulle ? " b-" + o.bulle : "") + (o.noms ? " nommee" : "") + (o.c ? " " + o.c : "")), T = [], b = el("b"), s = el("span"), i = el("input"), N = [], der = [];
  if (o.x) z.dataset.x = o.x;
  for (var k = 0; k <= n; k++){ var t = el("i", k % maj ? "" : "fort"); t.style[V ? "top" : "left"] = 100 * k / n + "%"; T.push(t); z.appendChild(t); }
  b.appendChild(s); z.appendChild(b);
  (o.noms || []).forEach(function(q){ var e = el("button", "gd-n"); e.type = "button"; e.tabIndex = -1; e.textContent = q[1]; e.style.setProperty("--x", place(q[0])); if (!V && place(q[0]) < .02) e.classList.add("deb"); if (!V && place(q[0]) > .98) e.classList.add("fin"); e.addEventListener("click", function(ev){ ev.preventDefault(); mettre(q[0]); if (o.fin) o.fin(v); }); N.push([q[0], e]); z.appendChild(e); });
  i.type = "range"; i.min = m; i.max = M; i.step = pas; i.value = v; i.setAttribute("aria-label", o.nom || ""); if (V) i.setAttribute("aria-orientation", "vertical"); z.appendChild(i); h.appendChild(z);
  function place(x){ var p = (x - m) / (M - m || 1); return inv ? 1 - p : p; }
  function net(x){ return +borner(m + Math.round((x - m) / pas) * pas, m, M).toFixed(4); }
  function peindre(){
    var p = borner(place(v), 0, 1), d = o.dire ? o.dire(v) : Number(v).toLocaleString("fr-FR"); b.style[V ? "top" : "left"] = (100 * p).toFixed(2) + "%"; if (s.textContent !== String(d)) s.textContent = d; i.setAttribute("aria-valuetext", d);
    for (var k = 0; k <= n; k++){ var q = Math.abs(k / n - p), e = (5 + (k % maj ? 0 : 3) + 9 * Math.exp(-Math.pow(q / .09, 2))) / 17, a = Math.round(e * 100) / 100 + (k / n <= p + 1e-6 ? 10 : 0); if (der[k] !== a){ der[k] = a; T[k].style.setProperty("--g", a % 10); T[k].classList.toggle("passe", a >= 10); } }
    N.forEach(function(q){ q[1].classList.toggle("on", Math.abs(q[0] - v) < pas / 2); }); if (!V) caler();
  }
  /* La bulle reste entière aux deux bouts : elle se décale, sa pointe reste sur la barre. */
  function caler(){ var W = z.offsetWidth, w = s.offsetWidth / 2, x = W * borner(place(v), 0, 1); if (W && w) s.style.setProperty("--d", Math.round(Math.max(w - 6 - x, 0) - Math.max(x + w - W - 6, 0)) + "px"); }
  function mettre(x){ x = net(x); if (x === v) return; v = x; i.value = x; peindre(); if (o.sur) o.sur(v, true); }
  function lire(e){ var r = z.getBoundingClientRect(), p = V ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width; mettre(m + (inv ? 1 - p : p) * (M - m)); }
  /* Au doigt, la règle attend de savoir si la main glisse de côté ou fait défiler la page. */
  var g = null;
  z.addEventListener("pointerdown", function(e){ if (e.button || e.target.closest(".gd-n")) return; g = {x: e.clientX, y: e.clientY, id: e.pointerId, ok: e.pointerType !== "touch" || V}; if (g.ok) prendre(e); });
  function prendre(e){ g.ok = true; tenu = true; z.classList.add("tenue"); try { z.setPointerCapture(g.id); } catch (x){} lire(e); caler(); }
  z.addEventListener("pointermove", function(e){ if (!g || e.pointerId !== g.id) return; if (!g.ok){ if (Math.abs(e.clientX - g.x) > 5) prendre(e); return; } lire(e); });
  function lache(e){ if (!g) return; if (e.type === "pointerup" && !g.ok) lire(e); g = null; tenu = false; z.classList.remove("tenue"); if (o.fin) o.fin(v); }
  z.addEventListener("pointerup", lache); z.addEventListener("pointercancel", lache); z.addEventListener("pointerenter", caler);
  i.addEventListener("input", function(){ if (tenu) return; var x = +i.value; if (x !== v){ v = x; peindre(); if (o.sur) o.sur(v, true); if (o.fin) o.fin(v); } }); i.addEventListener("focus", caler);
  /* Debout, la flèche du bas descend toujours. */
  if (V) i.addEventListener("keydown", function(e){ var d = {ArrowDown: 1, ArrowUp: -1}[e.key]; if (d){ e.preventDefault(); mettre(v + (inv ? -d : d) * pas); if (o.fin) o.fin(v); } });
  z.val = function(x){ if (x == null) return v; if (!tenu){ v = borner(x, m, M); i.value = v; peindre(); } return v; };
  peindre(); requestAnimationFrame(peindre); return {el: z, input: i, val: z.val, actif: function(){ return tenu; }};
};
C.habiller = function(i, o){ o = o || {}; var h = el("div"); i.before(h); i.hidden = true; return C.regle(h, Object.assign({min: +i.min, max: +i.max, pas: +i.step || 1, val: +i.value, nom: i.getAttribute("aria-label") || "", sur: function(v){ i.value = v; i.dispatchEvent(new Event("input", {bubbles: true})); }}, o)); };
/* lire() renvoie la position, ecrire(n) la change ; px : distance à parcourir pour un cran.
   Sur téléphone comme à la souris : deux flèches tactiles ‹ › de 44 px + maintien-glissement horizontal sans bloquer le défilement vertical. */
C.chiffre = function(e, lire, ecrire, px, opt){
  var g = null; px = px || 14; opt = opt || {};
  function cran(){ return typeof px === "function" ? px() || 14 : px; }
  e.classList.add("reglable"); if (e.tabIndex < 0 && !/^(BUTTON|A|INPUT)$/.test(e.tagName)) e.tabIndex = 0;
  if (!opt.sansFleches && !e.querySelector(".rg-fl")){
    var av = el("button", "rg-fl rg-av"), ap = el("button", "rg-fl rg-ap");
    av.type = ap.type = "button"; av.textContent = "‹"; ap.textContent = "›";
    av.setAttribute("aria-label", opt.prec || "Valeur précédente");
    ap.setAttribute("aria-label", opt.suiv || "Valeur suivante");
    av.addEventListener("click", function(ev){ ev.stopPropagation(); ev.preventDefault(); ecrire(lire() - 1); });
    ap.addEventListener("click", function(ev){ ev.stopPropagation(); ev.preventDefault(); ecrire(lire() + 1); });
    e.insertBefore(av, e.firstChild); e.appendChild(ap);
  }
  e.addEventListener("pointerdown", function(v){
    if (v.button || v.target.closest(".rg-fl")) return;
    g = {x: v.clientX, y: v.clientY, id: v.pointerId, n: lire(), ok: v.pointerType !== "touch"};
    if (g.ok){ try { e.setPointerCapture(v.pointerId); } catch (x){} e.classList.add("en-reglage"); }
  });
  e.addEventListener("pointermove", function(v){
    if (!g || v.pointerId !== g.id) return;
    var dx = v.clientX - g.x, dy = v.clientY - g.y;
    if (!g.ok){
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)){ g = null; return; }
      if (Math.abs(dx) > 6){ g.ok = true; g.x = v.clientX; try { e.setPointerCapture(v.pointerId); } catch (x){} e.classList.add("en-reglage"); }
      return;
    }
    ecrire(g.n + Math.round((v.clientX - g.x) / cran()));
  });
  ["pointerup", "pointercancel"].forEach(function(n){ e.addEventListener(n, function(){ g = null; e.classList.remove("en-reglage"); }); });
  e.addEventListener("keydown", function(v){ var d = {ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -5, PageUp: 5}[v.key]; if (d){ v.preventDefault(); ecrire(lire() + d); } });
};
/* Poignée géante : un mot ou un chiffre qu'on maintient et qu'on glisse, ‹ et › toujours visibles de part et d'autre.
   C.poignee(hote, {c, nom, lire, ecrire, px, prec, suiv}) → {el, v, dire(texte, lu)} */
C.poignee = function(h, o){
  var e = el("div", "poignee" + (o.c ? " " + o.c : "")), v = el("span", "pn-v"); if (o.x) e.dataset.x = o.x;
  e.setAttribute("role", "group"); e.appendChild(v); h.appendChild(e);
  C.chiffre(e, o.lire, o.ecrire, o.px, {prec: o.prec, suiv: o.suiv});
  return {el: e, v: v, dire: function(t, lu){ if (v.textContent !== String(t)) v.textContent = t; e.setAttribute("aria-label", o.nom + " : " + (lu || t)); }};
};
})();
