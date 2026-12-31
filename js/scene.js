/* La scène partagée : un seul corps 3D vivant pour l'accueil et les exercices, déplacé d'une page à l'autre. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, C = A.C3D, S = A.Scene = {}, cv = null, eng = null, promesse = null, sexe = "", hote = null, D = null, sansGL = false;
S.urls3d = S.urls = location.protocol === "file:" ? ["3d/corps3d.js"] : ["3d/corps3d.bin", "3d/corps3d.js"];
S.donnees = function(){ return A.Atelier ? A.Atelier.corps() : Promise.resolve(A.corpsPret ? A.corpsPret() : 0).then(function(){ return U.femme() ? A.blocsF() : A.blocs(); }); };
S.meta = function(){ return D && D.meta; };
S.possible = function(){ if (sansGL) return false; try { return !!window.WebGL2RenderingContext; } catch (e){ return false; } };
/* Installe la scène dans un hôte et rend le moteur, remis à zéro. */
S.prendre = function(h){
  hote = h;
  if (!S.possible()) return Promise.reject(new Error("webgl2"));
  var sx = U.femme() ? "f" : "h";
  if (eng && sexe !== sx){ eng.detruire(); eng = null; if (cv) cv.remove(); cv = null; promesse = null; }
  if (!promesse){
    sexe = sx; cv = document.createElement("canvas"); cv.className = "scene-cv"; cv.setAttribute("aria-hidden", "true");
    var c0 = cv; promesse = Promise.all([S.donnees(), C.prechauffer(c0, {transparent: true})]).then(function(r){ if (cv !== c0) throw new Error("ailleurs"); D = r[0]; h.appendChild(cv); eng = C.creer(cv, D, {transparent: true, dprMax: 3, ombre: U.tel() ? 1024 : 2048}); eng.pause(true); return eng; })
      .catch(function(e){ if (cv === c0) promesse = null; if (/webgl|shader|programme/i.test(e.message)) sansGL = true; throw e; });
  }
  return promesse.then(function(e){ if (hote !== h) throw new Error("ailleurs"); h.appendChild(cv); S.zero(); e.reveil(); return e; });
};
S.zero = function(){
  if (!eng) return; var s = eng.etat; eng.accessoires(null); eng.fantome(null); eng.selection(null); eng.teinte(null); eng.teinteLumiere(null, 0); eng.cine(null); eng.eclairage(null); eng.limites(null); eng.filtre(null, 0); eng.couche(1, 0); eng.style("schema"); eng.palette({jour: U.jour()});
  s.marge = {l: 0, r: 0, t: 0, b: 0}; s.camA = null; s.gr.fill(1); s.modele = 1; eng.zone(null, 0, 0);
};
/* Rend la scène : le moteur dort, sa mémoire d'image est libérée. */
S.lacher = function(h){ if (h && hote !== h) return; hote = null; if (eng) eng.veille(); if (cv && cv.parentNode) cv.remove(); };
S.reinit = function(){ if (eng){ eng.detruire(); eng = null; } promesse = null; if (cv){ cv.remove(); cv = null; } hote = null; };
/* Le même corps, avec toute l'anatomie dessous (accueil, scène « jusqu'à l'os ») : un second moteur, dans le même hôte, préparé en silence. */
S.profond = function(h){
  if (!S.possible()) return Promise.reject(new Error("webgl2")); var c = document.createElement("canvas"), o = {transparent: true, dprMax: 3, style: "cine", exclure: A.Vue3D.exclure}; c.className = "scene-cv"; c.setAttribute("aria-hidden", "true"); c.style.visibility = "hidden";
  function souffle(){ return new Promise(function(ok){ (window.requestIdleCallback || function(f){ setTimeout(f, 40); })(ok, {timeout: 300}); }); }
  return A.Atelier.profond().then(function(d){ if (hote !== h) throw new Error("ailleurs"); h.appendChild(c); return C.prechauffer(c, o).then(souffle).then(function(){ if (hote !== h) throw new Error("ailleurs"); var e = C.creer(c, d, o); e.detail({jour: U.jour()}); e.pause(true); e.rendreMaintenant(); return souffle().then(function(){ return {e: e, cv: c}; }); }); }).catch(function(x){ c.remove(); throw x; });
};
var prets = {};
S.geste = function(id){ var k = id + sexe; if (!prets[k]){ var p = A.Rig.preparer(A.GESTES[id], D.meta); p.bb = A.GESTES[id].bb || A.Rig.boite(p); prets[k] = p; } return prets[k]; };
function adou(t){ t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
S.adou = adou;
/* Tempo d'une répétition : effort franc, courte tenue, retour lent. */
S.tempo = A.Rig.tempo; S.phase = A.Rig.phase;

/* ---------- Lecteur d'un exercice ---------- */
S.Lecteur = function(h, id, o){
  o = o || {}; var G = A.GESTES[id], ex = A.EXOS[id] || o.ex, vit = 1, joue = !U.calme(), s = 0, t = 0, dernier = 0, raf = 0, mort = false, e = null, g = null, visible = true, yaw = 0, focus = null, morph = null;
  h.classList.add("lecteur"); h.innerHTML = U.geste(id, joue ? "joue" : "") + '<div class="lec-etat" data-x="phase"><b></b></div>';
  var post = h.firstChild, et = h.querySelector(".lec-etat b"), io = window.IntersectionObserver ? new IntersectionObserver(function(l){ visible = l[0].isIntersecting; if (visible) lancer(); }, {threshold: .05}) : null; if (io) io.observe(h);
  /* Focus : les muscles demandés s'allument, même hors de l'exercice (poignet au chest press). */
  function m(){ if (!focus) return ex.m; var r = {}; focus.forEach(function(k){ r[k] = "P"; }); return r; }
  function teinte(){ e.style("cine"); e.cine(A.Schema.lampeGeste(U.jour())); e.palette({jour: U.jour(), roles: A.Schema.roles(m()), uni: G.uni}); }
  /* Noms des régions : un point sur le muscle, un trait, le nom au bord. */
  var et2 = [], cote = null;
  function noms(){
    var k = h.querySelector(".lec-noms"); if (!k){ k = U.el('<div class="lec-noms" aria-hidden="true"><svg></svg></div>'); h.appendChild(k); } U.$$("span", k).forEach(function(x){ x.remove(); }); et2 = []; cote = null;
    var R = focus ? ex.r.filter(function(r){ return r[1].some(function(a){ return focus.indexOf(a) >= 0; }); }) : ex.r.filter(function(r, i){ return i < 3 && r[2] !== "T"; });
    R.forEach(function(r, i){ var a = r[1].filter(function(x){ return ks[x]; })[0] || (r[1].map(function(x){ var g0 = A.Schema.DE[x]; return g0 && Object.keys(ks).filter(function(y){ return A.Schema.DE[y] === g0; })[0]; }).filter(Boolean)[0]); if (!a) return; var s2 = U.el('<span class="' + (i || focus && r[2] !== "P" ? "s" : "p") + '">' + U.esc(r[0]) + "</span>"); k.appendChild(s2); et2.push({a: a, el: s2, l: r[1].concat([a]).reduce(function(z, m){ var g0 = A.Schema.DE[m]; Object.keys(ks).forEach(function(y){ if (y === m || g0 && A.Schema.DE[y] === g0) z.push(y); }); return z; }, [])}); });
    k.firstChild.innerHTML = et2.map(function(x, i){ return '<path class="' + x.el.className + '"/><circle class="' + x.el.className + '" r="3"/>'; }).join("");
  }
  var ks = {}; function pieces(){ ks = {}; e.els.forEach(function(x, i){ if (x.a){ (ks[x.a] = ks[x.a] || []).push(i); } }); }
  /* L'ancre d'un nom est un pixel coloré du muscle, vraiment visible, fixé à son os ; cachée par une machine ou un bras, elle s'efface. */
  var TT = [0, .25, .5, .75, 1];
  function placerNoms(){
    if (!et2.length) return; var W = h.clientWidth, H = h.clientHeight;
    if (!cote && !morph) disposer(W, H); if (!cote) return; var it = Math.round(t * 4), O = h.querySelectorAll(".lec-noms circle"), T = h.querySelectorAll(".lec-noms path");
    et2.forEach(function(x, i){
      var on = !!x.pt && (x0 != null || x.vu[it]); x.el.classList.toggle("off", !on); T[i].style.opacity = O[i].style.opacity = on ? 1 : 0; x.el.style.visibility = x.pt ? "" : "hidden"; if (!x.pt) return;
      var q = e.projeter(x.k, x.pt); if (!q) return; var b = x.b, px = q.x, py = q.y, bx = Math.max(b[0], Math.min(b[0] + b[2], px)), by = py > b[1] + b[3] ? b[1] + b[3] + 3 : py < b[1] ? b[1] - 3 : b[1] + b[3] / 2; if (py >= b[1] && py <= b[1] + b[3]) bx = px > b[0] + b[2] / 2 ? b[0] + b[2] + 5 : b[0] - 5; T[i].setAttribute("d", "M" + bx.toFixed(1) + " " + by.toFixed(1) + "L" + px.toFixed(1) + " " + py.toFixed(1)); O[i].setAttribute("cx", px.toFixed(1)); O[i].setAttribute("cy", py.toFixed(1)); });
  }
  /* Les étiquettes se posent dans le vide : on dessine le début, le milieu et la fin du geste, on note les cases occupées par le corps et la machine,
     puis chaque nom prend la case libre la plus proche de son muscle. */
  function disposer(W, H){
    var P = 8, nx = Math.ceil(W / P), ny = Math.ceil(H / P), occ = new Uint8Array(nx * ny), c2 = document.createElement("canvas"), cv = h.querySelector("canvas"); if (!cv) return; c2.width = nx; c2.height = ny; var x2 = c2.getContext("2d", {willReadFrequently: true}), rt; x2.imageSmoothingQuality = "high";
    var Q = 2, mx = Math.ceil(W / Q), my = Math.ceil(H / Q), c3 = document.createElement("canvas"), x3 = c3.getContext("2d", {willReadFrequently: true}), F = [], qx = cv.clientWidth, qy = cv.clientHeight; c3.width = mx; c3.height = my;
    et2.forEach(function(x){ x.K = {}; x.l.forEach(function(m){ (ks[m] || []).forEach(function(i){ x.K[i + 1] = 1; }); }); x.pt = null; x.vu = []; x.c = []; });
    TT.forEach(function(tt, it){
      var r = g.a(tt); e.poseDirecte(r.q, r.t); e.rendreMaintenant(); x2.clearRect(0, 0, nx, ny); x2.drawImage(cv, 0, 0, nx, ny); x3.clearRect(0, 0, mx, my); x3.drawImage(cv, 0, 0, mx, my);
      var d = x2.getImageData(0, 0, nx, ny).data, i; for (i = 0; i < occ.length; i++) if (d[i * 4 + 3] > 8) occ[i] = 1;
      var D3 = x3.getImageData(0, 0, mx, my).data, I = e.plan(mx, my); F[it] = {d: D3, i: I};
      et2.forEach(function(x){
        var sx = 0, sy = 0, n = 0, L = [], X, Y; for (Y = 3; Y < my - 3; Y++) for (X = 3; X < mx - 3; X++) if (bon(x, it, X, Y)){ sx += X; sy += Y; n++; L.push(X, Y); }
        if (n < 14) return; sx /= n; sy /= n; var bk = null, bd = 1e9; for (var q = 0; q < L.length; q += 2){ var u = L[q], v = L[q + 1], dd = Math.hypot(u - sx, v - sy); if (dd >= bd) continue; if (!(bon(x, it, u - 3, v) && bon(x, it, u + 3, v) && bon(x, it, u, v - 3) && bon(x, it, u, v + 3))) dd += 60; if (dd < bd){ bd = dd; bk = [u, v]; } }
        var k = I[bk[1] * mx + bk[0]] - 1; x.c.push({k: k, pt: e.ancrer(k, bk[0] / mx * qx, bk[1] / my * qy), n: n});
      });
    });
    function bon(x, it, X, Y){ var f = F[it], o = Y * mx + X; if (!x.K[f.i[o]]) return false; o *= 4; return f.d[o + 3] > 200 && f.d[o] > 58 && f.d[o] > f.d[o + 1] * 1.22; }
    /* Des ancres candidates (une par pose), on garde celle qui reste visible le plus longtemps. */
    var S0 = et2.map(function(x){ return x.c.map(function(){ return []; }); });
    TT.forEach(function(tt, it){ var r = g.a(tt); e.poseDirecte(r.q, r.t); e.rendreMaintenant(); et2.forEach(function(x, i){ x.c.forEach(function(c, j){ var q = c.pt && e.projeter(c.k, c.pt), X = q ? Math.round(q.x / qx * mx) : 0, Y = q ? Math.round(q.y / qy * my) : 0; S0[i][j][it] = !!q && X > 1 && Y > 1 && X < mx - 2 && Y < my - 2 && [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].filter(function(z){ return bon(x, it, X + z[0], Y + z[1]); }).length > 2; }); }); });
    et2.forEach(function(x, i){ var m = 0; x.c.forEach(function(c, j){ var n = S0[i][j].filter(Boolean).length + c.n / 1e6; if (n > m){ m = n; x.k = c.k; x.pt = c.pt; x.vu = S0[i][j]; } }); if (m < 1) x.pt = null; });
    rt = g.a(t); e.poseDirecte(rt.q, rt.t); e.rendreMaintenant(); et2.forEach(function(x){ var q = x.pt && e.projeter(x.k, x.pt); x.p = q ? [q.x, q.y] : [W / 2, H / 2]; });
    function trait(ax, ay, bx, by){ var n = 0, d = Math.hypot(bx - ax, by - ay), k = Math.ceil(d / P); for (var i = 0; i < k; i++){ var X = Math.floor((ax + (bx - ax) * i / k) / P), Y = Math.floor((ay + (by - ay) * i / k) / P); if (occ[Y * nx + X]) n++; } return n; }
    function plein(x, y, w, l){ var n = 0; for (var j = Math.max(0, Math.floor((y - 6) / P)); j <= Math.min(ny - 1, Math.floor((y + l + 6) / P)); j++) for (var i = Math.max(0, Math.floor((x - 6) / P)); i <= Math.min(nx - 1, Math.floor((x + w + 6) / P)); i++) n += occ[j * nx + i]; return n; }
    function noircir(x, y, w, l){ for (var j = Math.max(0, Math.floor((y - 4) / P)); j <= Math.min(ny - 1, Math.floor((y + l + 4) / P)); j++) for (var i = Math.max(0, Math.floor(x / P)); i <= Math.min(nx - 1, Math.floor((x + w) / P)); i++) occ[j * nx + i] = 40; }
    noircir(0, H - 40, 110, 40); var haut = 16; et2.forEach(function(x){ x.el.style.width = x.el.style.whiteSpace = ""; if (x.el.offsetHeight < 20) x.el.style.whiteSpace = "nowrap"; else { var rg = document.createRange(); rg.selectNodeContents(x.el); x.el.style.width = Math.ceil(rg.getBoundingClientRect().width) + 1 + "px"; } var w = x.el.offsetWidth, l = x.el.offsetHeight, m = null; for (var y = haut; y <= H - l - 10; y += P) for (var X = 16; X <= W - w - 14; X += P){ var dx = Math.max(X - x.p[0], 0, x.p[0] - X - w), dy = Math.max(y - x.p[1], 0, x.p[1] - y - l), k = plein(X, y, w, l) * 400 + Math.hypot(dx, dy) + trait(Math.max(X, Math.min(X + w, x.p[0])), y + l / 2, x.p[0], x.p[1]) * 9 + (X > 24 && X < W - w - 24 ? 14 : 0); if (!m || k < m.k) m = {k: k, x: X, y: y}; }
      if (!m) m = {x: 16, y: haut}; x.b = [m.x, m.y, w, l]; x.el.style.left = m.x + "px"; x.el.style.top = m.y + "px"; noircir(m.x - 8, m.y, w + 16, l); });
    cote = 1; h.querySelector(".lec-noms").classList.add("la");
  }
  function cadrer(d){ var w = h.clientWidth, hh = h.clientHeight; e.marges({l: 0, r: 0, t: o.haut || 0, b: o.bas || 0}); e.cadrer(g.bb, (G.cam[0] + yaw) * Math.PI / 180, G.cam[1] * Math.PI / 180, d || 0, w / hh > 1.35 ? 1.02 : 1.0); }
  function poser(){ var r = g.a(t, joue ? s : null), q = r.q, tr = r.t;
    if (morph){ var k = adou(morph.k); q = {}; Object.keys(r.q).forEach(function(n){ var a = morph.q[n] || [0, 0, 0, 1]; q[n] = slerp(a, r.q[n], k); }); tr = [0, 1, 2].map(function(i){ return morph.t[i] + (r.t[i] - morph.t[i]) * k; }); for (var i = 0; i < 32; i++) g.acc.m[i * 16 + 13] -= (1 - k) * 2.4; }
    e.poseDirecte(q, tr); aPlacer = true; }
  var aPlacer = false;
  function image(n){
    raf = 0; if (mort || !e) return; var dt = dernier ? Math.min(.05, (n - dernier) / 1000) : 0; dernier = n;
    if (morph){ morph.k += dt / .95; if (morph.k >= 1) morph = null; }
    else if (joue){ s += dt * vit; t = S.tempo(G, s); var ph = S.phase(G, s); if (et.textContent !== ph) et.textContent = ph; if (o.surTemps) o.surTemps(t); }
    poser(); if (aPlacer){ aPlacer = false; placerNoms(); } if ((joue || morph) && visible && !document.hidden) lancer();
  }
  function slerp(a, b, k){ var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], sg = d < 0 ? -1 : 1, x = [0, 1, 2, 3].map(function(i){ return a[i] * (1 - k) + b[i] * k * sg; }), l = Math.hypot(x[0], x[1], x[2], x[3]) || 1; return x.map(function(v){ return v / l; }); }
  function lancer(){ if (!raf && !mort && e){ raf = requestAnimationFrame(image); } }
  function monter(anc){ g = S.geste(id); e.accessoires(g.acc); if (anc && !U.calme()) morph = {k: 0, q: anc.q, t: anc.t}; teinte(); pieces(); noms(); cadrer(anc ? .95 : 0); poser(); setTimeout(function(){ if (!mort && e){ cote = null; placerNoms(); } }, anc ? 1050 : 260); lancer(); }
  S.prendre(h).then(function(x){ if (mort) return; e = x; monter(); requestAnimationFrame(function(){ setTimeout(function(){ if (!mort){ h.classList.add("vivant"); if (o.pret) o.pret(); } }, 60); }); })
    .catch(function(er){ if (er && er.message === "ailleurs") return; h.classList.add("images"); });
  /* Tourner autour du corps, au doigt ou à la souris ; la page garde son défilement vertical. */
  var x0 = null; h.addEventListener("pointerdown", function(ev){ if (ev.target.closest("button, input")) return; x0 = ev.clientX; h.setPointerCapture && h.setPointerCapture(ev.pointerId); });
  h.addEventListener("pointermove", function(ev){ if (x0 == null || !e) return; var dx = ev.clientX - x0; x0 = ev.clientX; yaw -= dx * .55; e.etat.camA = null; e.etat.cam.yaw = (G.cam[0] + yaw) * Math.PI / 180; e.redessiner(); requestAnimationFrame(placerNoms); });
  var fin = function(){ if (x0 != null && e){ cote = null; setTimeout(placerNoms, 80); } x0 = null; }; h.addEventListener("pointerup", fin); h.addEventListener("pointercancel", fin); h.addEventListener("dblclick", function(){ yaw = 0; if (e) cadrer(.7); });
  var RO = window.ResizeObserver ? new ResizeObserver(function(){ if (e && !mort) cadrer(0); cote = null; setTimeout(placerNoms, 60); }) : null; if (RO) RO.observe(h);
  return {
    jouer: function(v){ joue = v == null ? !joue : v; dernier = 0; post.classList.toggle("joue", joue); if (joue){ var c = s % A.Rig.CYCLE; s -= c; lancer(); } return joue; },
    vitesse: function(v){ vit = v; },
    a: function(v){ joue = false; t = v; post.classList.remove("joue"); et.textContent = v < .08 ? "Étiré" : v > .92 ? "Contracté" : ""; dernier = 0; if (e){ poser(); placerNoms(); e.redessiner(); lancer(); } else post.style.backgroundPositionX = Math.round(v * 7) / 7 * 100 + "%"; },
    seul: function(ids){ focus = ids; if (e){ teinte(); noms(); placerNoms(); e.redessiner(); } },
    /* Passe à un autre exercice : le corps se transforme sous les yeux. */
    vers: function(n, x){ var r = e && g ? g.a(t) : null; id = n; G = A.GESTES[n]; ex = x || A.EXOS[n]; focus = null; yaw = 0; s = 0; t = 0; post.style.backgroundImage = "url(img/gestes/" + n + U.suf() + ".webp)"; if (e){ monter(r); } },
    detruire: function(){ mort = true; if (raf) cancelAnimationFrame(raf); if (io) io.disconnect(); if (RO) RO.disconnect(); S.lacher(h); }
  };
};
})();
