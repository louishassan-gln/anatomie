/* L'accueil : ATLAS au milieu, le corps derrière, dans l'ombre. En défilant la lumière monte, puis une affiche par partie du site. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, S = A.Scene, esc = U.esc;
A.PageAccueil = function(h){
  var SC = [
    {f: "nuit", nom: "Atlas", mot: 1, t: "Le corps|au travail.", d: ["Exos, muscles, douleurs", "dessinés et animés"]},
    {f: "nuit", nom: "Exos", n: String(U.EX.length), u: "exos", t: "Vois qui|travaille.", d: ["Le muscle n°1 en rouge"], l: ["#exos", "Ouvrir les exos"]},
    {f: "nuit", nom: "Corps", n: String(A.D.muscles.length), u: "fiches", t: "Descends|jusqu'à l'os.", d: ["Sept couches à retirer"], l: ["#corps", "Ouvrir le corps"]},
    {f: "rouge", nom: "Douleurs", n: String(A.DOULEURS.length), u: "pistes", t: "Situe|la douleur.", d: ["L'endroit, le type, l'exo"], l: ["#douleurs", "Situer une douleur"]},
    {f: "nuit", nom: "Méthode", n: "10-20", u: "séries", t: "Règle|ta semaine.", d: ["Par muscle et par semaine"], l: ["#methode", "Ouvrir la méthode"]},
    {f: "nuit", nom: "Entrer", mot: 1, t: "Entre.|Trouve.|Charge.", d: ["Un exo ou un muscle", "en deux gestes"]}
  ], n = SC.length;
  h.innerHTML = '<div class="recit" style="--n:' + n + '"><div class="plateau"><i class="fond f-rouge"></i><div class="acteur"></div><i class="ombre"></i><i class="bas-noir"></i><h1 class="mot" aria-label="Atlas"><b aria-hidden="true">ATLAS</b></h1>' +
    SC.map(function(s, i){ return '<section class="sc' + (s.mot ? " av-mot" : "") + '" data-i="' + i + '">' + (s.n ? '<p class="nb-g"><b>' + s.n + "</b><span>" + s.u + "</span></p>" : "") + U.affiche(s.t, {max: s.mot ? 64 : 92, n: 3}) + '<p class="eti">' + s.d.map(function(x){ return "<span>" + esc(x) + "</span>"; }).join("") + '</p><div class="sc-b">' + (s.mot ? U.bt("Entrer", {h: "#exos"}) + (i ? U.bt("Par muscle", {h: "#muscles", c: "sec"}) : U.bt("Découvrir", {c: "sec", a: " data-dec"})) : U.bt(s.l[1], {h: s.l[0]})) + "</div></section>"; }).join("") +
    '<nav class="ac-r" data-x="regle" aria-label="Scènes">' + SC.map(function(s, i){ return '<button type="button" data-k="' + i + '" aria-label="' + s.nom + '"><i></i></button>'; }).join("") + "</nav></div></div>";
  var rec = U.$(".recit", h), pl = U.$(".plateau", h), act = U.$(".acteur", h), sc = U.$$(".sc", h), pts = U.$$(".ac-r button", h), V = A.Vue3D; U.ajuster(h);
  U.$(".ac-r", h).addEventListener("click", function(ev){ var b = ev.target.closest("button"); if (b) scrollTo({top: rec.offsetTop + (rec.offsetHeight - pl.clientHeight) * +b.dataset.k / (n - 1), behavior: U.calme() ? "auto" : "smooth"}); });
  var p = 0, cible = 0, e = null, raf = 0, mort = false, der = 0, tps = 0, cour = -1, acc = 0, pal = "", GR = A.Rendus.groupes, DE = A.Rendus.groupeDe, SG = A.Schema.G;
  var K = [
    {y: 0, i: -3, bb: [[-.46, .84, -.2], [.46, 1.76, .2]], po: "athlete"},
    {y: 214, i: 5, ex: "tirage_poitrine"},
    {y: 330, i: 0, bb: [[-.44, .70, -.2], [.44, 1.74, .2]], po: "buste_face", tour: 1},
    {y: 28, i: 3, bb: [[-.46, .98, -.2], [.30, 1.74, .2]], po: "bras_face"},
    {y: 0, i: 0, ex: "dc_halteres"},
    {y: 0, i: -4, bb: [[-.46, .84, -.2], [.46, 1.76, .2]], po: "athlete"}
  ]; K[4].y = A.GESTES.dc_halteres.cam[0]; K[4].i = A.GESTES.dc_halteres.cam[1];
  function tel(){ return pl.clientWidth < 860; }
  function marge(k){ var W = pl.clientWidth, H = pl.clientHeight, ath = K[k].po === "athlete"; if (tel()) return ath ? {l: -W * .10, r: -W * .10, t: H * .07, b: H * .20} : {l: 0, r: 0, t: 24, b: H * .47}; return ath ? {l: 0, r: 0, t: 20, b: H * .10} : {l: W * .40, r: 24, t: 30, b: 100}; }
  function mesurer(){ var r = rec.getBoundingClientRect(); cible = Math.max(0, Math.min(n - 1, -r.top / Math.max(1, rec.offsetHeight - pl.clientHeight) * (n - 1))); }
  function textes(){
    var i = Math.round(p), a = Math.floor(p), b = Math.min(n - 1, a + 1), u = S.adou((p - a - .3) / .4); if (i !== cour){ cour = i; sc.forEach(function(s, k){ s.classList.toggle("on", k === i); s.classList.toggle("avant", k < i); s.inert = k !== i; }); pts.forEach(function(x, k){ x.setAttribute("aria-current", k === i ? "true" : "false"); }); }
    pl.style.setProperty("--ro", ((SC[a].f === "rouge" ? 1 - u : 0) + (b > a && SC[b].f === "rouge" ? u : 0)).toFixed(3));
    var m = Math.max(SC[a].mot ? 1 - S.adou((p - a) / .55) : 0, SC[b].mot && b > a ? S.adou((p - a - .45) / .55) : 0); pl.style.setProperty("--mo", m.toFixed(3));
  }
  function pose(k, t){ var x = K[k]; if (x.ex){ var g = S.geste(x.ex), r = g.a(t); return {q: r.q, t: r.t, g: g}; } var q = V.qPose(x.po, "R", U.femme()); return {q: q.q, t: q.t || [0, 0, 0]}; }
  function palette(k, b){
    var c = k + (b || ""); if (c === pal) return; pal = c; 
    if (K[k].ex) e.palette({roles: A.Schema.roles(A.EXOS[K[k].ex].m)});
    else if (k === 2) e.palette({fond: function(g){ var d = SG[A.Schema.IDX[g] - 1][1].map(function(a){ return DE[a]; }).filter(Boolean)[0], q = d && GR[d]; return q ? [q, ombre(q)] : null; }});
    else if (k === 3) e.palette({fond: function(g){ return g === "ep_co" || g === "ep_av" ? (b ? ["#ff2a1c", "#c8140a"] : ["#ff8d80", "#ef6f60"]) : null; }}); else e.palette({roles: {}});
  }
  function ombre(c){ var v = parseInt(c.slice(1), 16); return "#" + [16, 8, 0].map(function(s){ return ("0" + Math.round((v >> s & 255) * .84).toString(16)).slice(-2); }).join(""); }
  function corps(dt){
    if (!e) return; tps += dt; var a = Math.floor(p), b = Math.min(n - 1, a + 1), u = S.adou((p - a - .14) / .72), ka = K[a], kb = K[b], k = u < .5 ? a : b, x = K[k].ex;
    var tt = x ? (U.calme() ? .7 : S.tempo(A.GESTES[x], tps)) : 0, pa = pose(a, ka.ex === x ? tt : 0), pb = b === a ? pa : pose(b, kb.ex === x ? tt : 0), q = {}, nm = {}; Object.keys(pa.q).concat(Object.keys(pb.q)).forEach(function(s){ nm[s] = 1; });
    Object.keys(nm).forEach(function(s){ var m = pa.q[s] || [0, 0, 0, 1], y = pb.q[s] || [0, 0, 0, 1], d = m[0] * y[0] + m[1] * y[1] + m[2] * y[2] + m[3] * y[3] < 0 ? -1 : 1, r = [0, 1, 2, 3].map(function(i){ return m[i] * (1 - u) + y[i] * d * u; }), l = Math.hypot(r[0], r[1], r[2], r[3]) || 1; q[s] = r.map(function(v){ return v / l; }); });
    e.poseDirecte(q, [0, 1, 2].map(function(i){ return pa.t[i] * (1 - u) + pb.t[i] * u; }));
    /* La machine entre par le bas, puis repart. */
    var pr = x ? (k === a ? 1 - u : u) : 0; if (x){ var g = S.geste(x); if (acc !== x){ g.a(tt); e.accessoires(g.acc); acc = x; } var z = (1 - S.adou((pr - .5) * 2)) * 2.4; for (var i = 0; i < 32; i++) g.acc.m[i * 16 + 13] -= z; } else if (acc){ e.accessoires(null); acc = 0; }
    var ma = marge(a), mb = marge(b), mg = {}; ["l", "r", "t", "b"].forEach(function(s){ mg[s] = ma[s] + (mb[s] - ma[s]) * u; });
    function cam(o, m){ return e.camPour(o.ex ? S.geste(o.ex).bb : o.bb, o.y * Math.PI / 180, o.i * Math.PI / 180, 1.0, m); } var ca = cam(ka, ma), cb = cam(kb, mb), c = {}; ["yaw", "pitch", "dist", "tx", "ty", "tz"].forEach(function(s){ c[s] = ca[s] + (cb[s] - ca[s]) * u; }); var dy = cb.yaw - ca.yaw; if (Math.abs(dy) > Math.PI) c.yaw = ca.yaw + (dy - Math.sign(dy) * 2 * Math.PI) * u;
    if (!U.calme()) c.yaw += Math.sin(tps * .55) * (K[k].tour ? .55 : .10); e.regler(c, mg); palette(k, k === 3 && Math.sin(tps * 4.4) > 0 ? "x" : "");
  }
  function image(t){ raf = 0; if (mort) return; var dt = der ? Math.min(.05, (t - der) / 1000) : .016, d = cible - p; der = t; p = U.calme() || Math.abs(d) < .0006 ? cible : p + d * (1 - Math.pow(.0007, dt)); textes(); corps(dt); if (!document.hidden && rec.getBoundingClientRect().bottom > 20 && (e && !U.calme() || p !== cible)) lancer(); else der = 0; }
  function lancer(){ if (!raf && !mort) raf = requestAnimationFrame(image); }
  function defile(){ mesurer(); lancer(); }
  addEventListener("scroll", defile, {passive: true}); addEventListener("resize", defile); document.addEventListener("visibilitychange", lancer);
  U.$("[data-dec]", h).addEventListener("click", function(){ scrollTo({top: rec.offsetTop + (rec.offsetHeight - pl.clientHeight) / (n - 1), behavior: U.calme() ? "auto" : "smooth"}); });
  mesurer(); p = cible; textes(); lancer();
  S.prendre(act).then(function(x){ if (mort) return; e = x; e.style("schema"); e.etat.halo = 1; acc = 0; lancer(); setTimeout(function(){ act.classList.add("vivant"); }, 60); }).catch(function(){});
  return {detruire: function(){ mort = true; if (raf) cancelAnimationFrame(raf); removeEventListener("scroll", defile); removeEventListener("resize", defile); document.removeEventListener("visibilitychange", lancer); S.lacher(act); }};
};
})();
