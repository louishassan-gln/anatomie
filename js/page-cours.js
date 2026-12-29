/* Cours : d'abord la méthode, en schémas à manipuler (série, semaine, cycle, décharge) ; puis les leçons, le quiz, les repères, le glossaire. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, G = A.G, D = A.D, esc = U.esc, I = U.I;
Object.assign(A.SRC2, {
  zhang2025: {ref: "Zhang X, Weakley J, Li H, Li Z, García-Ramos A (2025). Superset versus traditional resistance training prescriptions: a systematic review and meta-analysis. Sports Med, 55, 953–975.", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12011898/"},
  kassiano2025: {ref: "Kassiano W, Nunes JP et al. (2025). Comparison of muscle growth and dynamic strength adaptations induced by unilateral and bilateral resistance training: a systematic review and meta-analysis. Sports Med, 55(4), 923–936.", url: "https://pubmed.ncbi.nlm.nih.gov/39794667/"}
});
/* Séries : le chiffre est le nombre de répétitions, sa hauteur est la charge. p : plein, c : contour (pas fait), m : moitié du trajet. */
var SERIE = [
  {id: "dure", n: "Série dure", t: "S'arrêter quand il en reste deux.", b: [["10", 210, "p", "faites"], ["2", 210, "c", "en réserve"]], d: "Ce sont ces séries-là qu'on compte. Deux à quatre par exo.", s: ["refalo2023", "schoenfeld2017load"]},
  {id: "chauffe", n: "Échauffement", t: "Plus lourd, moins de répétitions.", b: [["10", 92, "p", "40 %"], ["6", 138, "p", "60 %"], ["3", 184, "p", "80 %"]], d: "Avant le premier exo de chaque muscle. Ces séries ne se comptent pas.", s: ["fradkin2010"]},
  {id: "drop", n: "Drop set", t: "Baisser la charge, repartir sans repos.", b: [["10", 210, "p", "100 %"], ["6", 168, "p", "80 %"], ["6", 126, "p", "60 %"]], colle: 1, d: "Le même résultat que des séries classiques, en moins de temps. À garder pour la dernière série d'un exo guidé.", s: ["coleman2022"]},
  {id: "super", n: "Superset", t: "L'un travaille, l'autre se repose.", b: [["10", 200, "p", "Biceps"], ["10", 200, "e", "Triceps"], null, ["10", 200, "p", "Biceps"], ["10", 200, "e", "Triceps"]], colle: 1, d: "Deux muscles opposés, enchaînés. Séance plus courte, résultats comparables.", s: ["zhang2025"]},
  {id: "uni", n: "Un côté à la fois", t: "Le côté faible d'abord.", b: [["10", 200, "p", "Gauche"], ["10", 200, "e", "Droite"]], d: "Pas plus de muscle qu'à deux bras, mais un côté faible ne se cache plus.", s: ["kassiano2025"]},
  {id: "partiel", n: "Moitié étirée", t: "Finir dans la moitié où le muscle est long.", b: [["8", 210, "p", "complètes"], ["5", 210, "m", "à moitié"]], d: "Quand le trajet complet ne passe plus : mollets, écartés, tirages. Au moins aussi efficace que le trajet complet dans plusieurs études.", s: ["wolf2023", "pedrosa2022", "kassiano2023"]}
];
var TAB = [["methode", "Méthode"], ["lecons", "Leçons"], ["quiz", "Quiz"], ["reperes", "Études"], ["glossaire", "Glossaire"]];
A.PageCours = function(h, quoi, arg){
  if (quoi === "lecon") return lecon(h, arg);
  var T1 = {methode: "Méthode", lecons: "Lis, écoute,|applique.", quiz: "", reperes: "Ce que disent|les études.", glossaire: "Les mots|de la salle."}[quoi], nT = TAB.filter(function(t){ return t[0] === quoi; })[0][1];
  h.innerHTML = '<div class="p p-cours">' + (quoi === "methode" || quoi === "quiz" ? '<h1 class="cache">' + nT + "</h1>" : U.affiche(T1, {b: "h1", max: 120})) + '<div class="cz"></div></div>'; var z = U.$(".cz", h); setTimeout(function(){ U.ajuster(h); });
  return ({methode: methode, lecons: lecons, quiz: quiz, reperes: reperes, glossaire: glossaire}[quoi] || methode)(z) || {detruire: function(){}};
};

/* ---------- Méthode : de grandes planches de données ---------- */
function planche(id, c, eti, t, corps, src){ return '<section class="pla ' + c + '" id="' + id + '" data-x="' + id + '"><p class="eti">' + eti.map(function(x){ return "<span>" + esc(x) + "</span>"; }).join("") + "</p>" + U.affiche(t, {max: 132, n: 4}) + corps.replace(/ ([:;?!×])/g, "\u00a0$1") + (src ? U.sources(src) : "") + "</section>"; }
var PRINCIPE = "Schéma de principe, pas une mesure.";
function methode(z){
  z.parentNode.classList.add("p-methode");
  z.innerHTML = planche("m-serie", "noir", ["La série", "1 à 3 en réserve"], "Arrête-toi|deux avant|l'échec.", '<div class="gz" data-g="serie"></div><p class="petit">Tirer la limite sur le dessin. Une série qui garde 1 à 3 répétitions est une série dure : aller jusqu\'à l\'échec n\'apporte pas plus de muscle. ' + PRINCIPE + "</p>", ["refalo2023", "schoenfeld2017load"]) +
    planche("m-semaine", "clair", ["La semaine", "séries par muscle"], "Vise 10 à 20|séries.", '<div class="gz sem"></div><div class="sem-x" aria-live="polite"></div><p class="petit">Une série entière si le muscle est premier, une demie s\'il aide. Un repère, pas une loi. Les chiffres viennent des séances du site : les changer ici les garde dans ce navigateur.</p>', ["schoenfeld2017vol", "pelland2026", "schoenfeld2019freq"]) +
    planche("m-courbe", "rouge", ["Le volume", "séries par semaine"], "Après dix,|ça monte|moins vite.", '<div class="gz" data-g="courbe"></div><p class="petit">Dix séries et plus font mieux que moins de dix ; ensuite chaque série rapporte un peu moins. ' + PRINCIPE + "</p>", ["schoenfeld2017vol", "pelland2026"]) +
    planche("m-cycle", "noir", ["Le cycle", "séries, puis réserve"], "Monte cinq|semaines.|Relâche une.", '<div class="gz cy-m"></div><div class="cy-r"></div><p class="petit">Exemple pour un muscle : dix séries, une de plus par semaine, en s\'approchant de l\'échec. Puis une semaine à moitié, loin de l\'échec. Chez 246 athlètes de force et de physique, une décharge revient toutes les 5,6 semaines en moyenne et dure 6,4 jours. Elle sert à récupérer : une étude contrôlée n\'a pas montré de gain de muscle grâce à elle.</p>', ["rogerson2024", "bell2023", "coleman2024"]) +
    planche("m-decharge", "clair", ["La décharge", "un calcul"], "Coupe le travail.|Garde le geste.", '<p class="de-p"></p><div class="de-r"></div><div class="gz de-o"></div>', ["bell2025", "rogerson2024"]) +
    planche("m-recup", "noir", ["La récupération", "heures de retard"], "L'échec coûte|24 à 48 h.", '<div class="gz" data-g="recup"></div><p class="petit">Un trait par heure. C\'est le retard de récupération ajouté par des séries menées jusqu\'à l\'échec, face aux mêmes séries arrêtées avant.</p>', ["moran2017"]) +
    planche("m-plage", "rouge", ["La charge", "6 à 30 répétitions"], "Lourd ou léger,|même muscle.", '<div class="gz" data-g="plage"></div><p class="petit">Condition : finir près de l\'échec. Pour la force maximale, le lourd garde l\'avantage. La hauteur est la charge. ' + PRINCIPE + "</p>", ["schoenfeld2017load"]) +
    planche("m-facons", "noir", ["Les façons de faire", "hauteur = charge"], "Change|la série.", '<button type="button" class="dep" data-d="serie" aria-haspopup="listbox"></button><div class="mur ser-m"></div><p class="gros ser-t"></p><p class="ser-d"></p><div class="ser-s"></div>');
  U.ajuster(z); var R = U.$$("[data-g]", z).map(function(e){ return G[e.dataset.g](e); }); R.push(semaine(z), cycle(z)); decharge(z); facons(z);
  var lw = innerWidth, rz = function(){ if (innerWidth === lw) return; lw = innerWidth; R.forEach(function(f){ f(); }); }; addEventListener("resize", rz);
  return {detruire: function(){ removeEventListener("resize", rz); }};
}
function facons(z){
  var i = 1, res = 2, m = U.$(".ser-m", z), bt = U.$('[data-d="serie"]', z);
  function dessiner(){
    var s = SERIE[i]; bt.textContent = s.n; U.$(".ser-t", z).textContent = s.id === "dure" ? "S'arrêter quand il en reste " + ["", "une", "deux", "trois"][res] + "." : s.t; m.className = "mur ser-m" + (s.colle ? " colle" : "") + " n" + s.b.length;
    m.innerHTML = s.b.map(function(b, k){ if (!b) return '<div class="vide-r"><span>repos</span></div>'; var t = s.id === "dure" && k === 1 ? String(res) : b[0], c = s.id === "dure" && k === 1; return "<" + (c ? 'button type="button" data-res aria-label="Répétitions en réserve : ' + res + '"' : "div") + ' class="col ' + b[2] + '">' + U.chiffre(t, b[1], {c: "ch-" + b[2], i: k, f: U.tel() ? (s.b.length > 3 ? 64 : 112) : 150}) + "<small>" + esc(b[3]) + "</small></" + (c ? "button" : "div") + ">"; }).join("");
    U.$(".ser-d", z).textContent = s.d; U.$(".ser-s", z).innerHTML = '<p class="note">Le chiffre compte les répétitions. Sa hauteur est la charge.</p>' + U.sources(s.s);
  }
  bt.addEventListener("click", function(){ U.deplier(bt, SERIE.map(function(s, k){ return {t: s.n, v: k, actif: k === i}; }).slice(1), function(c){ i = c.v; dessiner(); }); });
  m.addEventListener("click", function(e){ if (e.target.closest("[data-res]")){ res = res % 3 + 1; dessiner(); } }); dessiner();
}
function semaine(z){
  var l = U.$(".sem", z), x = U.$(".sem-x", z), N = {}, CLE = "atlas.semaine", ch = "pecs"; try { N = JSON.parse(localStorage.getItem(CLE) || "{}"); } catch (e){}
  var LG = [["pecs", "Pectoraux"], ["dos", "Dos"], ["ep-av", "Épaule avant"], ["ep-co", "Épaule côté"], ["ep-ar", "Épaule arrière"], ["biceps", "Biceps"], ["triceps", "Triceps"], ["avbras", "Avant-bras"], ["abdos", "Abdos"], ["quadriceps", "Quadriceps"], ["fessiers", "Fessiers"], ["ischios", "Ischios"], ["mollets", "Mollets"]];
  function gr(m){ var g = U.groupeDe[m]; if (!g) return null; if (g === "epaules") return m === "delt_post" ? "ep-ar" : m === "delt_moy" ? "ep-co" : m === "delt_ant" ? "ep-av" : null; if (g === "dos" && (m === "erecteurs" || m === "multifides" || m === "trap_sup")) return null; return g; }
  function poids(e){ var v = {}; e.r.forEach(function(r){ r[1].forEach(function(m){ var g = gr(m); if (g) v[g] = Math.max(v[g] || 0, r[2] === "P" ? 1 : r[2] === "S" ? .5 : 0); }); }); return v; }
  var LI = []; A.SEANCES.forEach(function(s){ s.l.forEach(function(id){ var e = A.EXOS[id]; if (e.ty !== "tenue") LI.push({k: s.id + "/" + id, e: e, s: s.n, w: poids(e)}); }); });
  function n(k){ return N[k] == null ? 3 : N[k]; }
  function total(g){ return LI.reduce(function(a, q){ return a + (q.w[g] || 0) * n(q.k); }, 0); }
  /* Une ligne par muscle, un trait par série ; la bande claire est le repère 10-20. L'ordre est celui de l'arrivée, du plus au moins. */
  var LO = LG.slice().sort(function(a, b){ return total(b[0]) - total(a[0]); }), MX = Math.max(24, Math.ceil(total(LO[0][0])) + 1); ch = LO.some(function(g){ return g[0] === ch; }) ? ch : LO[0][0];
  l.innerHTML = '<div class="gr sm" style="--mx:' + MX + '"><p class="sm-e" aria-hidden="true"><i style="--x:10">10</i><i style="--x:20">20</i></p><i class="sm-b" aria-hidden="true"></i>' + LO.map(function(g, i){ return '<button type="button" class="sm-l" data-g="' + g[0] + '" style="--i:' + i + '"><span>' + esc(g[1]) + '</span><i class="sm-t"></i><b></b></button>'; }).join("") + "</div>";
  function mur(){ var dans = 0; U.$$(".sm-l", l).forEach(function(c){ var v = total(c.dataset.g); if (v >= 10 && v <= 20) dans++; c.style.setProperty("--v", v); U.$("b", c).textContent = U.nb(v).replace(",5", "½"); c.classList.toggle("peu", v < 10); c.classList.toggle("trop", v > 20); c.setAttribute("aria-pressed", c.dataset.g === ch ? "true" : "false"); c.setAttribute("aria-label", U.$("span", c).textContent + ", " + U.nb(v) + " séries"); }); return dans; }
  function titre(v, g){ return "<b>" + U.nb(v).replace(",5", "½") + "</b><span>séries</span><em>" + esc(g[1]) + "</em><small>" + (v < 10 ? "Sous le repère" : v > 20 ? "Au-dessus du repère" : "Dans le repère") + "</small>"; }
  function detail(){
    var g = LG.filter(function(q){ return q[0] === ch; })[0], v = total(ch), L = LI.filter(function(q){ return q.w[ch]; }).sort(function(a, b){ return b.w[ch] - a.w[ch]; });
    x.innerHTML = '<h3 class="sx-t">' + titre(v, g) + "</h3>" + L.map(function(q){ return '<div class="pas" data-k="' + q.k + '"><span>' + esc(q.e.n) + "<small>" + (q.w[ch] === 1 ? "Compte 1" : "Compte ½") + '</small></span><button type="button" data-p="-1" aria-label="Une série de moins"><i class="mo"></i></button><output>' + n(q.k) + '</output><button type="button" data-p="1" aria-label="Une série de plus"><i class="mo pl"></i></button></div>'; }).join("");
  }
  l.addEventListener("click", function(e){ var b = e.target.closest(".sm-l"); if (b){ ch = b.dataset.g; mur(); detail(); } });
  x.addEventListener("click", function(e){ var b = e.target.closest("[data-p]"); if (!b) return; var p = b.parentNode, k = p.dataset.k; N[k] = Math.max(0, Math.min(10, n(k) + +b.dataset.p)); try { localStorage.setItem(CLE, JSON.stringify(N)); } catch (er){} U.$("output", p).textContent = n(k); mur(); U.$("h3", x).innerHTML = titre(total(ch), LG.filter(function(q){ return q[0] === ch; })[0]); });
  var d = mur(); U.$("#m-semaine .aff", z).dataset.aff = d + " muscles|sur " + LO.length + " dans|la cible."; U.ajuster(U.$("#m-semaine", z)); detail(); G.voir(z); return function(){};
}
function cycle(z){
  var m = U.$(".cy-m", z), t = U.$("#m-cycle .aff", z), MOT = {3: "trois", 4: "quatre", 5: "cinq", 6: "six", 7: "sept", 8: "huit"}, n = 5;
  /* Une colonne par semaine, un trait par série. */
  function rendre(v, neuf){ n = v; t.dataset.aff = "Monte " + MOT[n] + "|semaines.|Relâche une."; U.ajuster(t.parentNode); var h = ""; for (var k = 0; k <= n; k++){ var bas = k === n, s = bas ? 6 : 10 + k, r = bas ? 4 : Math.max(0, Math.round(3 - k / Math.max(1, n - 1) * 2)); h += '<div class="cy' + (bas ? " bas" : "") + '" style="--i:' + k + '"><b>' + s + '</b><i style="--s:' + s + '"></i><small>' + r + "</small></div>"; }
    m.innerHTML = '<div class="gr cyg' + (neuf ? "" : " vu") + '" role="img" aria-label="' + n + ' semaines de 10 à ' + (9 + n) + ' séries, puis une semaine à 6 séries">' + h + '</div><p class="eti cy-l"><span>En réserve, sous chaque semaine</span><span>Décharge</span></p>'; if (neuf) G.voir(m); }
  U.Regle(U.$(".cy-r", z), {min: 3, max: 8, pas: 1, val: 5, nom: "Semaines avant la décharge", noms: [[3, "3"], [8, "8 semaines"]], dire: function(v){ return v + " semaines"; }, sur: function(v){ rendre(v); }}); rendre(5, true); return function(){};
}
function decharge(z){
  var V = {s: 4, r: 10, k: 50}, p = U.$(".de-p", z), rr = U.$(".de-r", z), o = U.$(".de-o", z), ici = "k", C = {s: [1, 8, 1, "séries"], r: [3, 20, 1, "répétitions"], k: [5, 200, 2.5, "kg"]};
  function fr(x){ return String(Math.round(x * 4) / 4).replace(".", ","); }
  function phrase(){ p.innerHTML = [["s", V.s, "séries"], ["r", V.r, "rép."], ["k", fr(V.k), "kg"]].map(function(q){ return '<button type="button" data-v="' + q[0] + '" aria-pressed="' + (ici === q[0]) + '"><b>' + q[1] + "</b><span>" + q[2] + "</span></button>"; }).join(""); }
  function regle(){ rr.innerHTML = ""; var c = C[ici]; U.Regle(rr, {min: c[0], max: c[1], pas: c[2], val: V[ici], nom: c[3], noms: [[c[0], fr(c[0])], [c[1], fr(c[1]) + " " + c[3]]], dire: function(v){ return fr(v) + " " + c[3]; }, sur: function(v){ V[ici] = v; phrase(); sortie(); }}); }
  /* Le travail de la semaine en cent traits : ce qui reste est plein. */
  function ligne(t, d, q, c){ return '<div class="dl ' + c + '"><p><b>' + t + "</b><span>" + d + "</span></p>" + G.peigne(60, Math.round(q * 60), {c: "gros-p"}) + "<em>" + (q === 1 ? "100 %" : "−" + Math.round((1 - q) * 100) + " %") + "</em></div>"; }
  function sortie(){ var S2 = Math.max(1, Math.round(V.s / 2)), v = V.k * V.r * V.s, r2 = Math.max(1, Math.round(V.r * .6)), k2 = V.k * .9; o.innerHTML = '<div class="gr vu">' + ligne("Semaine normale", V.s + " × " + V.r + " à " + fr(V.k) + " kg", 1, "n") + ligne("Barre plus légère", S2 + " × " + V.r + " à " + fr(k2) + " kg", k2 * V.r * S2 / v, "r") + ligne("Même barre", S2 + " × " + r2 + " à " + fr(V.k) + " kg", V.k * r2 * S2 / v, "r") + '</div><p class="petit">Travail = séries × répétitions × charge. Choisir l\'une des deux décharges.</p>'; }
  p.addEventListener("click", function(e){ var b = e.target.closest("button"); if (!b) return; ici = b.dataset.v; phrase(); regle(); }); phrase(); regle(); sortie();
}

/* ---------- Leçons ---------- */
function mmss(s){ return Math.floor(s / 60) + " min"; }
function lecons(z){ z.innerHTML = D.cours.map(function(m){ return '<section class="gm lcs"><h2>' + esc(m.t) + '</h2><div>' + m.lecons.map(function(l){ return '<a class="ll" href="#lecon-' + U.lien(l.id) + '"><b>' + esc(l.t) + '</b><span>' + l.min + " min</span></a>"; }).join("") + "</div></section>"; }).join(""); }
function lecon(h, id){
  var L = [].concat.apply([], D.cours.map(function(m){ return m.lecons.map(function(l){ return {l: l, m: m}; }); })), i = L.map(function(x){ return x.l.id; }).indexOf(id), x = L[i]; if (!x){ location.hash = "#lecons"; return null; }
  var l = x.l, p = D.podcasts[l.id], su = L[i + 1], au = null; document.title = l.t + " · Atlas";
  h.innerHTML = '<article class="lecon"><a class="ret" href="#lecons">' + esc(x.m.t) + "</a>" + U.affiche(l.t, {b: "h1", max: 92, n: 5, min: 30}) + (p && p.f.length ? '<div class="regle audio"><i class="rg-f"></i><button type="button" class="jp" aria-label="Écouter"><i></i><i></i></button><span class="rg-a">Écouter</span><span class="rg-z">' + mmss(p.s) + "</span></div>" : "") + l.ess.map(function(t, k){ return "<p" + (k ? "" : ' class="gros"') + ">" + esc(t) + "</p>"; }).join("") +
    (l.pts && l.pts.length ? '<ul class="oui">' + l.pts.map(function(t){ return "<li>" + esc(typeof t === "string" ? t : t.t || "") + (t.ev && D.preuves[t.ev] ? '<span class="ev ev-' + t.ev + '" data-x="preuve">' + esc(D.preuves[t.ev].fr) + "</span>" : "") + "</li>"; }).join("") + "</ul>" : "") + (l.plus && l.plus.length ? '<details class="plis"><summary>Aller plus loin</summary>' + l.plus.map(function(t){ return "<p>" + esc(t) + "</p>"; }).join("") + "</details>" : "") + (l.faire && l.faire.length ? "<h2>À essayer</h2><ul class=\"trait\">" + l.faire.map(function(t){ return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
    (function(){ var v = (l.voir || []).filter(function(k){ return U.M[k]; }); return v.length ? '<div class="lns">' + v.map(function(k){ return '<a href="#muscle-' + U.lien(k) + '">' + esc(U.M[k].fr) + "</a>"; }).join("") + "</div>" : ""; })() + U.sources(Array.from(new Set([].concat.apply([], (l.pts || []).map(function(t){ return t.src || []; })).concat(l.src || [])))) + (su ? U.bt("Ensuite : " + su.l.t, {h: "#lecon-" + U.lien(su.l.id), c: "rouge"}) : "") + "</article>";
  if (p && p.f.length){ var b = U.$(".audio button", h), f = U.$(".audio", h), k = 0; au = new Audio("voice/mp3/" + p.f[0] + ".mp3"); au.preload = "none";
    b.addEventListener("click", function(){ if (au.paused){ var pr = au.play(); if (pr) pr.catch(function(){ U.toast("Le son n'a pas pu être chargé."); }); } else au.pause(); }); au.addEventListener("play", function(){ b.classList.add("lit"); b.setAttribute("aria-label", "Pause"); }); au.addEventListener("pause", function(){ b.classList.remove("lit"); b.setAttribute("aria-label", "Écouter"); });
    au.addEventListener("timeupdate", function(){ if (au.duration) f.style.setProperty("--k", ((k + au.currentTime / au.duration) / p.f.length).toFixed(4)); }); au.addEventListener("ended", function(){ if (++k < p.f.length){ au.src = "voice/mp3/" + p.f[k] + ".mp3"; au.play(); } });
    f.addEventListener("click", function(e){ if (!au.duration || e.target.closest("button")) return; var r = this.getBoundingClientRect(); au.currentTime = Math.max(0, Math.min(.99, (e.clientX - r.left) / r.width)) * au.duration; }); }
  U.ajuster(h); return {detruire: function(){ if (au) au.pause(); }};
}

/* ---------- Quiz : des cas concrets et « qui travaille en premier ? » ---------- */
function melange(a){ a = a.slice(); for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function quiz(z){
  var Q, i, ok, R;
  function questions(){
    var cas = melange(D.cas).slice(0, 5).map(function(c){ return {q: c.q, o: melange(c.o), b: c.o[0], e: c.e}; }), ex = melange(U.EX.filter(function(e){ return U.estFav(e.id); })).slice(0, 5).map(function(e){ var b = e.r[0][0], a = {}; U.EX.forEach(function(x){ if (x.r[0][0] !== b) a[x.r[0][0]] = 1; }); e.r.slice(1).forEach(function(r){ if (r[2] === "P") delete a[r[0]]; }); return {q: "Qui travaille en premier ?", g: e, o: melange([b].concat(melange(Object.keys(a)).slice(0, 3))), b: b, e: e.r[0][3]}; }); Q = []; for (var k = 0; k < 5; k++){ Q.push(ex[k] || cas[k]); Q.push(cas[k]); } i = 0; ok = 0; R = [];
  }
  /* Dix traits : un par question, plein si c'est juste, rouge si c'est faux. */
  function traits(c){ return '<div class="q-t ' + (c || "") + '" role="img" aria-label="' + ok + " juste sur " + i + '">' + Q.map(function(q, k){ return '<i class="' + (k < R.length ? (R[k] ? "o" : "n") : k === i ? "c" : "") + '" style="--i:' + k + '"></i>'; }).join("") + "</div>"; }
  function poser(){
    if (i >= Q.length){ z.innerHTML = '<div class="q-fin"><p class="eti"><span>Résultat</span><span>dix questions</span></p><p class="q-s"><b>' + ok + "</b><span>/" + Q.length + "</span></p>" + traits("gr vu grand") + U.affiche(ok >= 8 ? "Solide.|Recommence|plus vite." : ok >= 5 ? "Bonne base.|Vise huit." : "Revois|et reviens.", {max: 92}) + '<div class="q-b">' + U.bt("Recommencer", {a: " data-n"}) + U.bt("Voir les leçons", {h: "#lecons", c: "sec"}) + "</div></div>"; U.ajuster(z); return; }
    var q = Q[i], cas = !q.g; z.innerHTML = '<div class="quiz' + (cas ? " cas" : "") + '"><p class="eti"><span>' + (cas ? "Un cas" : esc(q.g.n)) + "</span><span>" + (i + 1) + "/" + Q.length + "</span></p>" + traits() + (q.g ? '<div class="q-g">' + U.geste(q.g.id, "joue neutre") + "</div>" : "") + (cas ? '<h2 class="q-q">' + esc(q.q) + "</h2>" : U.affiche("Qui travaille|en premier ?", {max: 84})) + '<div class="q-o">' + q.o.map(function(o, k){ return '<button type="button" data-o="' + k + '" style="--i:' + k + '">' + esc(o) + "</button>"; }).join("") + '</div><div class="q-e" role="status"></div></div>'; U.ajuster(z);
  }
  function clic(e){ var b = e.target.closest("button"); if (!b) return; if (b.hasAttribute("data-n")){ questions(); poser(); scrollTo(0, 0); return; } if (b.hasAttribute("data-s2")){ i++; poser(); scrollTo(0, 0); return; } if (b.dataset.o == null) return; var q = Q[i], r = q.o[+b.dataset.o], bon = r === q.b; if (bon) ok++; R.push(bon); U.$$(".q-t i", z)[i].className = bon ? "o" : "n"; U.$$(".q-o button", z).forEach(function(x){ x.disabled = true; var v = q.o[+x.dataset.o]; if (v === q.b) x.classList.add("juste"); else if (x === b) x.classList.add("faux"); }); var ge = U.$(".q-g .geste", z); if (ge) ge.classList.remove("neutre"); var qe = U.$(".q-e", z); qe.innerHTML = "<p><b>" + (bon ? "Juste." : "Non.") + "</b> " + esc(q.e) + "</p>" + U.bt("Suite", {a: " data-s2"}); var y = qe.getBoundingClientRect().bottom - (innerHeight - 110); if (y > 0) scrollBy({top: y, behavior: U.calme() ? "auto" : "smooth"}); }
  z.addEventListener("click", clic); questions(); poser();
}
function reperes(z){
  var NV = {A: 3, B: 2, C: 1};
  z.innerHTML = '<p class="petit">Trois traits, preuve élevée. Deux, modérée. Un, faible.</p><div class="rep">' + D.reperes.map(function(r){ var p = D.preuves[r.ev] || {}; return '<article><p class="eti ev" title="' + esc(p.d || "") + '" data-x="preuve"><span>' + esc(p.fr || r.ev) + "</span>" + G.peigne(3, NV[r.ev] || 0, {c: "niv"}) + "</p><h2>" + esc(r.p) + "</h2><p>" + esc(r.r) + "</p>" + U.sources(r.src) + "</article>"; }).join("") + "</div>";
}
function glossaire(z){
  var G = D.glossaire.slice().sort(function(a, b){ return a[0].localeCompare(b[0], "fr"); });
  z.innerHTML = '<input id="q-glo" class="ch-g" type="search" placeholder="Chercher un mot" autocomplete="off" aria-label="Chercher un mot"><dl class="glo"></dl>'; var d = U.$(".glo", z), q = U.$("input", z);
  function r(){ var t = U.plat(q.value.trim()); d.innerHTML = G.filter(function(g){ return !t || U.plat(g[0] + " " + g[1]).indexOf(t) >= 0; }).map(function(g){ return "<div><dt>" + esc(g[0]) + "</dt><dd>" + esc(g[1]) + "</dd></div>"; }).join("") || '<p class="vide">Rien pour ce mot.</p>'; } q.addEventListener("input", r); r();
}
})();
