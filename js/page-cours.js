/* Leçons, quiz, études, glossaire. La méthode (séries, semaine, ordre, décharge) vit dans js/combien.js ; #methode y mène. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, G = A.G, D = A.D, esc = U.esc;

var TAB = [["methode", "Méthode"], ["lecons", "Leçons"], ["quiz", "Quiz"], ["reperes", "Études"], ["glossaire", "Glossaire"]];
A.PageCours = function(h, quoi, arg){
  if (quoi === "lecon") return lecon(h, arg);
  if (quoi === "methode") return A.PageCombien(h);
  var T1 = {lecons: "Lire, écouter,|appliquer.", quiz: "", reperes: "Ce que disent|les études.", glossaire: "Les mots|de la salle."}[quoi], nT = TAB.filter(function(t){ return t[0] === quoi; })[0][1];
  h.innerHTML = '<div class="p p-cours">' + (quoi === "quiz" ? '<h1 class="cache">' + nT + "</h1>" : U.affiche(T1, {b: "h1", max: 92, c: "av"})) + '<div class="cz"></div></div>';
  var z = U.$(".cz", h); setTimeout(function(){ U.ajuster(h); });
  var pg = ({lecons: lecons, quiz: quiz, reperes: reperes, glossaire: glossaire}[quoi] || lecons)(z) || {detruire: function(){}};
  return pg;
};

/* ---------- Leçons ---------- */
function mmss(s){ return Math.floor(s / 60) + ":" + ("0" + Math.floor(s % 60)).slice(-2); }
function duree(l){ var p = D.podcasts[l.id]; return p && p.s ? mmss(Math.round(p.s)) : l.min + " min"; }
function lecons(z){ z.innerHTML = D.cours.map(function(m){ return '<section class="gm lcs rv"><h2>' + esc(m.t) + "</h2><div>" + m.lecons.map(function(l){ return '<a class="ll" href="#lecon-' + U.lien(l.id) + '"><span>' + duree(l) + "</span><b>" + esc(l.t) + "</b></a>"; }).join("") + "</div></section>"; }).join("") + '<div class="lns"><a href="#quiz">Se tester en dix questions</a></div>'; }
function lecon(h, id){
  var L = [].concat.apply([], D.cours.map(function(m){ return m.lecons.map(function(l){ return {l: l, m: m}; }); })), i = L.map(function(x){ return x.l.id; }).indexOf(id), x = L[i]; if (!x){ setTimeout(function(){ A.vers("lecons"); }); return null; }
  var l = x.l, p = D.podcasts[l.id], su = L[i + 1], au = null; document.title = l.t + " · Atlas";
  var evTop = (l.pts || []).map(function(t){ return t && t.ev; }).filter(Boolean)[0] || "B";
  h.innerHTML = '<article class="lecon"><a class="ret" href="#lecons">' + esc(x.m.t) + "</a>" + U.affiche(l.t, {b: "h1", max: 72, n: 5, min: 30}) + (p && p.f.length ? '<div class="audio" data-x="audio"><button type="button" class="jp" aria-label="Écouter"><i></i><i></i></button><div></div></div>' : "") + l.ess.map(function(t, k){ return "<p" + (k ? "" : ' class="gros"') + ">" + esc(t) + "</p>"; }).join("") +
    (l.pts && l.pts.length ? '<ul class="oui">' + l.pts.map(function(t){ return "<li>" + esc(typeof t === "string" ? t : t.t || "") + (t.ev && D.preuves[t.ev] ? '<span class="ev ev-' + t.ev + '" data-x="preuve">' + esc(D.preuves[t.ev].fr) + " (" + (U.NV[t.ev] || 1) + "/3)</span>" : "") + "</li>"; }).join("") + "</ul>" : "") +
    (l.plus && l.plus.length ? '<details class="plis"><summary>Aller plus loin</summary>' + l.plus.map(function(t){ return "<p>" + esc(t) + "</p>"; }).join("") + "</details>" : "") +
    (l.faire && l.faire.length ? '<h2>À essayer</h2><ul class="trait">' + l.faire.map(function(t){ return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
    (function(){ var v = (l.voir || []).filter(function(k){ return U.M[k]; }); return v.length ? '<div class="lns">' + v.map(function(k){ return '<a href="#muscle-' + U.lien(k) + '">' + esc(U.nomComplet(k)) + "</a>"; }).join("") + "</div>" : ""; })() +
    U.preuve(evTop) +
    U.sources(Array.from(new Set([].concat.apply([], (l.pts || []).map(function(t){ return t.src || []; })).concat(l.src || [])))) +
    (su ? U.bt("Ensuite : " + su.l.t, {h: "#lecon-" + U.lien(su.l.id), c: "rouge"}) : "") + "</article>";
  if (p && p.f.length){
    var b = U.$(".audio button", h), k = 0, T = Math.max(1, Math.round(p.s)), N = p.f.length, rg = A.Curseur.regle(U.$(".audio > div", h), {min: 0, max: T, pas: 1, val: 0, traits: 40, c: "vif", nom: "Position dans la lecture", noms: [[0, "Écouter"], [T, mmss(p.s)]], dire: function(v){ return mmss(v); }, fin: function(v){ if (!au.duration){ au.preload = "metadata"; au.load(); } var x2 = v / T * N, j = Math.min(N - 1, Math.floor(x2)), joue = !au.paused, poser = function(){ au.currentTime = Math.min(.995, x2 - j) * au.duration; if (joue) au.play(); }; if (j !== k || !au.duration){ k = j; au.src = "voice/mp3/" + p.f[k] + ".mp3"; au.addEventListener("loadedmetadata", poser, {once: true}); au.load(); } else poser(); }});
    au = new Audio("voice/mp3/" + p.f[0] + ".mp3"); au.preload = "none";
    b.addEventListener("click", function(){ if (au.paused){ var pr = au.play(); if (pr) pr.catch(function(){ U.toast("Le son n'a pas pu être chargé."); }); } else au.pause(); });
    au.addEventListener("play", function(){ b.classList.add("lit"); b.setAttribute("aria-label", "Pause"); });
    au.addEventListener("pause", function(){ b.classList.remove("lit"); b.setAttribute("aria-label", "Écouter"); });
    au.addEventListener("timeupdate", function(){ if (au.duration) rg.val(Math.round((k + au.currentTime / au.duration) / N * T)); });
    au.addEventListener("ended", function(){ if (++k < N){ au.src = "voice/mp3/" + p.f[k] + ".mp3"; au.play(); } else k = 0; });
  }
  U.ajuster(h); G.voir(h); return {detruire: function(){ if (au) au.pause(); }};
}

/* ---------- Quiz : des cas concrets et « qui travaille en premier ? » ---------- */
function melange(a){ a = a.slice(); for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function quiz(z){
  var Q, i, ok, R;
  function questions(){
    var cas = melange(D.cas).slice(0, 5).map(function(c){ return {q: c.q, o: melange(c.o), b: c.o[0], e: c.e}; });
    var ex = melange(U.EX.filter(function(e){ return U.estFav(e.id) && !e.hors3d; })).slice(0, 5).map(function(e){ var b = e.r[0][0], a = {}; U.EX.forEach(function(x){ if (x.r[0][0] !== b) a[x.r[0][0]] = 1; }); e.r.slice(1).forEach(function(r){ if (r[2] === "P") delete a[r[0]]; }); return {q: "Qui travaille en premier ?", g: e, o: melange([b].concat(melange(Object.keys(a)).slice(0, 3))), b: b, e: e.r[0][3]}; });
    Q = []; for (var k = 0; k < 5; k++){ Q.push(ex[k] || cas[k]); Q.push(cas[k]); } i = 0; ok = 0; R = [];
  }
  function traits(c){ return '<div class="q-t ' + (c || "") + '" role="img" aria-label="' + ok + " juste sur " + i + '">' + Q.map(function(q, k){ return '<i class="' + (k < R.length ? (R[k] ? "o" : "n") : k === i ? "c" : "") + '" style="--i:' + k + '"></i>'; }).join("") + "</div>"; }
  function poser(){
    if (i >= Q.length){ z.innerHTML = '<div class="q-fin"><p class="eti"><span>Résultat</span><span>dix questions</span></p><p class="q-s"><b>' + ok + "</b><span>/" + Q.length + "</span></p>" + traits("grand") + U.affiche(ok >= 8 ? "Solide.|À refaire,|plus vite." : ok >= 5 ? "Bonne base.|Viser huit." : "À revoir,|puis à refaire.", {max: 72}) + '<div class="q-b">' + U.bt("Recommencer", {a: " data-n"}) + U.bt("Voir les leçons", {h: "#lecons", c: "sec"}) + "</div></div>"; U.ajuster(z); return; }
    var q = Q[i], cas = !q.g;
    z.innerHTML = '<div class="quiz' + (cas ? " cas" : "") + '"><p class="eti"><span>' + (cas ? "Un cas" : esc(q.g.n)) + "</span><span>" + (i + 1) + "/" + Q.length + "</span></p>" + traits() + (q.g ? '<div class="q-g">' + U.geste(q.g.id, "joue neutre") + "</div>" : "") + (cas ? '<h2 class="q-q">' + esc(q.q) + "</h2>" : U.affiche("Qui travaille|en premier ?", {max: 46, c: "av"})) + '<div class="q-o">' + q.o.map(function(o, k){ return '<button type="button" data-o="' + k + '" style="--i:' + k + '">' + esc(o) + "</button>"; }).join("") + '</div><div class="q-e" role="status"></div></div>';
    U.ajuster(z);
  }
  function clic(e){
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-n")){ questions(); poser(); scrollTo(0, 0); return; }
    if (b.hasAttribute("data-s2")){ i++; poser(); scrollTo(0, 0); return; }
    if (b.dataset.o == null) return;
    var q = Q[i], r = q.o[+b.dataset.o], bon = r === q.b;
    if (bon) ok++; R.push(bon);
    U.$$(".q-t i", z)[i].className = bon ? "o" : "n";
    U.$$(".q-o button", z).forEach(function(x){ x.disabled = true; var v = q.o[+x.dataset.o]; if (v === q.b) x.classList.add("juste"); else if (x === b) x.classList.add("faux"); });
    var ge = U.$(".q-g .geste", z); if (ge) ge.classList.remove("neutre");
    var qe = U.$(".q-e", z); qe.innerHTML = "<p><b>" + (bon ? "Juste." : "Non.") + "</b> " + esc(q.e) + "</p>" + U.bt("Suite", {a: " data-s2"});
    var y = qe.getBoundingClientRect().bottom - (innerHeight - 110); if (y > 0) scrollBy({top: y, behavior: U.calme() ? "auto" : "smooth"});
  }
  z.addEventListener("click", clic); questions(); poser();
}

function reperes(z){
  z.innerHTML = '<p class="petit">Trois traits, preuve élevée. Deux, modérée. Un, faible ou consensus clinique.</p><div class="rep">' + D.reperes.map(function(r){
    return "<article>" + U.preuve(r.ev) + "<h2>" + esc(r.p) + "</h2><p>" + esc(r.r) + "</p>" + U.sources(r.src) + "</article>";
  }).join("") + "</div>";
  G.voir(z);
}

function glossaire(z){
  var GL = D.glossaire.slice().sort(function(a, b){ return a[0].localeCompare(b[0], "fr"); });
  z.innerHTML = '<input id="q-glo" class="ch-g" type="search" placeholder="Chercher un mot" autocomplete="off" aria-label="Chercher un mot"><dl class="glo"></dl>';
  var d = U.$(".glo", z), q = U.$("input", z);
  function r(){ var t = U.plat(q.value.trim()); d.innerHTML = GL.filter(function(g){ return !t || U.plat(g[0] + " " + g[1]).indexOf(t) >= 0; }).map(function(g){ return "<div><dt>" + esc(g[0]) + "</dt><dd>" + esc(g[1]) + "</dd></div>"; }).join("") || '<p class="vide">Rien pour ce mot.</p>'; }
  q.addEventListener("input", r); r();
}
})();
