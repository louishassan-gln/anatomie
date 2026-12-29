/* Exos, Muscles et fiche d'exercice. La liste est un agenda : un nombre, un filet, le muscle au point rouge, l'exo, ses séries, son geste. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc, I = U.I;
var SEANCES = [
  {id: "pecs", n: "Séance pecs et épaules", l: ["dc_halteres", "elev_frontale", "chest_press_poulies_basses", "elev_lat_poulie", "ecarte_machine", "oiseau_machine", "crunch_poulie", "planche"]},
  {id: "dos", n: "Séance dos, rappel bras", l: ["tirage_poitrine", "tirage_serre", "rowing_uni", "rowing_smith", "triceps_tete", "curl_pupitre_barre", "triceps_uni", "curl_dos_poulie", "face_pull", "ext_lombaire"]},
  {id: "jambes", n: "Séance jambes", l: ["presse", "leg_extension", "leg_curl_allonge", "mollets_presse", "crunch_poulie", "planche"]},
  {id: "bras", n: "Séance bras", l: ["dips", "curl_pupitre_haltere", "triceps_tete", "curl_dos_poulie", "triceps_uni", "curl_inverse", "curl_poignet"]}
];
SEANCES.forEach(function(s){ s.l = s.l.filter(function(id){ return A.EXOS[id]; }); });
A.SEANCES = SEANCES;
var ENDU = {
  course: {n: "Course sur route", mat: "Endurance", cue: "Petites foulées, buste haut.", r: [["Mollets", ["gastro_med", "gastro_lat", "soleaire"], "P", "Ils renvoient à chaque foulée plusieurs fois le poids du corps."], ["Quadriceps", ["vaste_lateral", "vaste_medial", "vaste_intermediaire"], "P", "Il freine la chute à chaque pose de pied."], ["Fessiers, ischios", ["grand_fessier", "bf_long", "semi_tendineux", "semi_membraneux"], "S", "Ils poussent vers l'avant."], ["Moyen fessier", ["moyen_fessier"], "T", "Il garde le bassin à l'horizontale."]], v: "Charge cumulée sur les tendons : augmenter les kilomètres petit à petit.", src: ["balsalobre2016", "nielsen2014"]},
  trail: {n: "Trail et montée", mat: "Endurance", cue: "En descente, petits pas rapides.", r: [["Quadriceps", ["vaste_lateral", "vaste_medial", "vaste_intermediaire", "droit_femoral"], "P", "En descente, il freine en s'allongeant : d'où les courbatures."], ["Fessiers", ["grand_fessier"], "P", "En montée, ils soulèvent le corps."], ["Mollets, tibial antérieur", ["gastro_med", "gastro_lat", "soleaire", "tibial_anterieur"], "S", "Ils adaptent le pied au terrain."], ["Moyen fessier", ["moyen_fessier"], "T", "Il stabilise le genou."]], v: "Courbatures du quadriceps, gêne sur le côté du genou.", src: ["balsalobre2016", "aderem2015"]},
  natation: {n: "Natation, crawl", mat: "Endurance", cue: "Tourner tout le corps, pas seulement l'épaule.", r: [["Grand dorsal", ["grand_dorsal", "grand_rond"], "P", "Il tire le corps au-dessus de la main."], ["Pectoral", ["pec_stern"], "S", "Il lance la traction."], ["Épaule, coiffe", ["delt_ant", "delt_moy", "sus_epineux", "sous_epineux"], "S", "Elles ramènent le bras devant."], ["Dentelé, abdos", ["dentele_anterieur", "droit_abdomen"], "T", "Ils tiennent le corps allongé."]], v: "Épaule sensible si le volume monte vite.", src: ["natation2023"]},
  rando: {n: "Randonnée avec sac", mat: "Endurance", cue: "Sac serré à la taille, pas réguliers.", r: [["Quadriceps, fessiers", ["vaste_lateral", "vaste_medial", "grand_fessier"], "P", "Ils portent le corps et le sac."], ["Mollets", ["gastro_med", "gastro_lat", "soleaire"], "S", "Ils poussent à chaque pas."], ["Lombaires, trapèze", ["erecteurs", "trap_sup"], "S", "Ils tiennent la charge."], ["Moyen fessier", ["moyen_fessier"], "T", "Il stabilise le bassin."]], v: "Genou en descente, plante du pied au réveil.", src: ["vanleeuwen2016"]}
};
Object.keys(ENDU).forEach(function(k){ var e = ENDU[k], m = {}; e.id = k; e.cat = "Endurance"; e.r.forEach(function(r){ r[1].forEach(function(i){ if (!m[i]) m[i] = r[2]; }); }); e.m = m; e.regl = []; e.fais = []; e.evite = [e.v]; e.alt = []; e.hv = "cardio"; e.endu = 1; });
A.ENDU = ENDU;
function trouver(id){ return A.EXOS[id] || ENDU[id]; }
function suivants(e){ return e.r.slice(1).filter(function(r){ return r[2] !== "T"; }).slice(0, 2).map(function(r){ return bas(r[0]); }).join(", "); }
function groupe1(e){ for (var i = 0; i < e.r[0][1].length; i++){ var g = U.groupeDe[e.r[0][1][i]]; if (g) return g; } return "autre"; }
function bas(t){ return t.charAt(0).toLowerCase() + t.slice(1); }
/* « 3-4 × 6-12 » : les séries comme sur une étiquette. */
function serieCourt(S){ return S[0][0].replace(" à ", "–") + " × " + S[1][0].replace(" à ", "–"); }
/* « Développé couché, haltères » : le nom d'un côté, la précision de l'autre. */
function couperNom(n){ var i = n.indexOf(", "); return i < 0 ? [n, ""] : [n.slice(0, i), n.slice(i + 2)]; }
/* La ligne d'agenda : num, le rang dans le groupe ; un appui long fait jouer le geste. */
A.ligneExo = function(e, o){
  o = o || {}; var c = couperNom(e.n), S = SERIES[e.ty], d = c[1] || (e.uni ? e.mat + ", un côté" : e.mat);
  return '<a class="ag" href="#exo-' + U.lien(e.id) + '" data-id="' + e.id + '"><span class="vn" aria-hidden="true"><b>' + ("0" + (o.num || 1)).slice(-2) + '</b></span><i class="fil"></i><span class="ag-t"><small class="pt">' + esc(e.r[0][0]) + "</small><b>" + esc(c[0]) + "</b><small>" + esc(d.charAt(0).toUpperCase() + d.slice(1)) + (S ? ', <span class="nb">' + esc(serieCourt(S)) + "</span>" : "") + '</small></span><i class="geste" data-b="img/gestes/' + e.id + U.suf() + '.webp" aria-hidden="true"></i></a>';
};
/* Les images arrivent un peu avant leur ligne. */
var ioi = window.IntersectionObserver ? new IntersectionObserver(function(l){ l.forEach(function(q){ if (q.isIntersecting){ peindreG(q.target); ioi.unobserve(q.target); } }); }, {rootMargin: "600px 0px"}) : null;
function peindreG(g){ if (g.dataset.b){ g.style.backgroundImage = "url(" + g.dataset.b + ")"; delete g.dataset.b; } }
A.imagesExo = function(r){ U.$$(".geste[data-b]", r).forEach(function(g){ if (ioi) ioi.observe(g); else peindreG(g); }); };
A.tuileExo = function(e){ return '<a class="tu" href="#exo-' + U.lien(e.id) + '">' + U.geste(e.id) + "<b>" + esc(e.n) + "</b></a>"; };
A.chercherExos = function(q){
  function M(t){ return U.plat(t).split(/[^a-z0-9]+/).filter(Boolean); } function k(T, w){ var i = T.map(function(x){ return x.indexOf(w) === 0; }).indexOf(true); return i; }
  var mots = M(q), TOUT = U.EX.concat(U.P.sport === "endurance" ? Object.keys(ENDU).map(function(k){ return ENDU[k]; }) : []);
  return TOUT.map(function(e){
    var n = M(e.n), v = M((e.hv || "") + " " + e.mat), m1 = M(e.r[0][0] + " " + e.r[0][1].map(function(i){ return U.M[i].fr + " " + (U.M[i].al || []).join(" "); }).join(" ") + " " + (U.G[groupe1(e)] || {n: ""}).n), m2 = M(e.r.slice(1).map(function(r){ return r[2] === "T" ? "" : r[0]; }).join(" ")), s = 0;
    var ok = mots.every(function(w){ var i = k(n, w), p = i === 0 ? 9 : i > 0 ? 7 : k(v, w) >= 0 ? 5 : k(m1, w) >= 0 ? 4 : k(m2, w) >= 0 ? 1.5 : 0; s += p; return p; });
    return ok ? {e: e, s: s + (U.estFav(e.id) ? 1 : 0)} : null; }).filter(Boolean).sort(function(a, b){ return b.s - a.s; }).map(function(x){ return x.e; });
};
/* Appui long : le geste joue dans la ligne. */
document.addEventListener("pointerdown", function(ev){ var a = ev.target.closest(".ag, .tu"); if (!a) return; var g = U.$(".geste", a), t = setTimeout(function(){ g.classList.add("joue"); }, 260), f = function(){ clearTimeout(t); setTimeout(function(){ g.classList.remove("joue"); }, 200); document.removeEventListener("pointerup", f); document.removeEventListener("pointercancel", f); }; document.addEventListener("pointerup", f); document.addEventListener("pointercancel", f); });

/* ---------- Exos : l'agenda ----------
   Un chapitre par muscle. Son nom reste collé en haut pendant qu'on lit ses exos, puis le suivant le pousse. La ligne au milieu de l'écran est dans la lumière :
   son nombre s'allume et son geste joue (sur ordinateur, en grand, à droite). */
var mem = {qui: "moi", mat: "", id: ""};
var MAT = {"Poulie": "À la poulie", "Machine": "Sur machine", "Haltères": "Aux haltères", "Barre": "À la barre", "Poids du corps": "Au poids du corps"};
function famille(m){ return /poulie/i.test(m) ? "Poulie" : /halt/i.test(m) ? "Haltères" : /machine|presse|guid|smith/i.test(m) ? "Machine" : /^barre/i.test(m) ? "Barre" : /endurance/i.test(m) ? "Dehors" : "Poids du corps"; }
A.listeExos = [];
A.PageExos = function(h){
  h.innerHTML = '<h1 class="cache">Exos</h1><div class="ex-h"><p class="eti" data-x="phrase"><span><button type="button" class="dep" data-k="qui" aria-haspopup="listbox"></button></span><span><button type="button" class="dep" data-k="mat" aria-haspopup="listbox"></button></span></p></div><nav class="ex-pl" aria-label="Muscles" data-x="groupes-ex"></nav><div class="p-exos" data-x="liste"></div><div class="ex-gr" aria-hidden="true"></div>';
  var ro = U.$(".p-exos", h), pl = U.$(".ex-pl", h), gr = U.$(".ex-gr", h), L = [], S = [], R = [], ici = null, sec = null, raf = 0, survol = null;
  function base(sans){ var X = U.EX.concat(U.P.sport === "endurance" ? Object.keys(ENDU).map(function(k){ return ENDU[k]; }) : []); if (sans !== "qui" && mem.qui === "moi") X = X.filter(function(e){ return U.estFav(e.id) || e.endu; }); if (sans !== "mat" && mem.mat) X = X.filter(function(e){ return famille(e.mat) === mem.mat; }); return X; }
  function seance(){ return SEANCES.filter(function(s){ return "s:" + s.id === mem.qui; })[0]; }
  function gn(id){ return id === "endu" ? "Endurance" : U.G[id] ? U.G[id].n : "Autres"; }
  function rendre(){
    var s = seance(), par = {}; L = [];
    if (s) L = [{g: s.id, n: s.n.replace("Séance ", "").replace(/^./, function(c){ return c.toUpperCase(); }), l: s.l.map(function(id){ return A.EXOS[id]; }).filter(Boolean)}];
    else { base().forEach(function(e){ var g = e.endu ? "endu" : groupe1(e); (par[g] = par[g] || []).push(e); }); U.GR.map(function(g){ return g.id; }).concat("autre", "endu").forEach(function(g){ if (par[g]) L.push({g: g, n: gn(g), l: par[g]}); }); }
    A.listeExos = [].concat.apply([], L.map(function(x){ return x.l.map(function(e){ return e.id; }); })); ici = sec = null;
    U.$('[data-k="qui"]', h).textContent = s ? s.n : mem.qui === "moi" ? "Mes exos" : "Tous les exos"; U.$('[data-k="mat"]', h).textContent = MAT[mem.mat] || "Tout le matériel"; U.$('[data-k="mat"]', h).hidden = !!s;
    ro.innerHTML = L.length ? L.map(function(x, i){ return '<section class="gx" data-i="' + i + '"><h2 class="gx-t"><button type="button" class="' + (L.length > 1 ? "dep-g" : "") + '" aria-label="' + esc(x.n) + ', choisir un autre muscle"><span>' + esc(x.n) + "</span><small>" + x.l.length + (x.l.length > 1 ? " exos" : " exo") + "</small></button></h2>" + x.l.map(function(e, k){ return A.ligneExo(e, {num: k + 1}); }).join("") + "</section>"; }).join("") : '<p class="vide">Aucun exo avec ces choix. Élargir le matériel, ou passer à tous les exos.</p>';
    pl.innerHTML = L.length > 1 ? L.map(function(x, i){ return '<button type="button" data-i="' + i + '">' + esc(x.n) + "</button>"; }).join("") : "";
    S = U.$$(".gx", ro); R = U.$$(".ag", ro); A.imagesExo(ro); suivre();
  }
  function montrer(e){ if (U.tel() || !e) return; var g = U.$(".geste", gr); if (g && g.dataset.id === e.id) return; gr.querySelectorAll(".geste").forEach(function(x){ x.remove(); }); gr.appendChild(U.el('<i class="geste" data-id="' + e.id + '" style="background-image:url(img/gestes/' + e.id + U.suf() + '.webp)"></i>')); }
  function suivre(){
    raf = 0; if (!R.length) return; var tel = U.tel(), y = innerHeight * (tel ? .44 : .46), b = null, d = 1e9; R.forEach(function(r){ var q = r.getBoundingClientRect(), z = Math.abs((q.top + q.bottom) / 2 - y); if (z < d){ d = z; b = r; } });
    if (scrollY < 40) b = R[0]; else if (scrollY > document.documentElement.scrollHeight - innerHeight - 30) b = R[R.length - 1];
    if (b !== ici){ if (ici) eteindre(ici); ici = b; mem.id = b.dataset.id; allumer(b); montrer(trouver(b.dataset.id)); }
    var c = b.parentNode; if (c !== sec){ if (sec) sec.classList.remove("ici"); sec = c; c.classList.add("ici"); U.$$("button", pl).forEach(function(x){ x.classList.toggle("on", x.dataset.i === c.dataset.i); }); }
  }
  function allumer(r){ r.classList.add("lu"); var g = U.$(".geste", r); peindreG(g); if (U.tel()) g.classList.add("joue"); } function eteindre(r){ r.classList.remove("lu"); U.$(".geste", r).classList.remove("joue"); }
  function defile(){ if (!raf) raf = requestAnimationFrame(suivre); }
  function aller(i, net){ var s = S[i]; if (!s) return; scrollTo({top: Math.max(0, s.getBoundingClientRect().top + scrollY - (U.tel() ? parseFloat(getComputedStyle(ro).paddingTop) - 1 : 40)), behavior: net || U.calme() ? "auto" : "smooth"}); }
  h.addEventListener("click", function(ev){
    var b = ev.target.closest("button"); if (!b) return; if (b.closest(".ex-pl")){ aller(+b.dataset.i); return; }
    if (b.classList.contains("dep-g")){ var cs = +b.closest(".gx").dataset.i; U.deplier(b, L.map(function(x, i){ return {t: x.n, s: x.l.length, v: i, actif: i === cs}; }), function(c){ aller(c.v); }); return; }
    var k = b.dataset.k, C; if (!k) return;
    if (k === "qui") C = [["moi", "Mes exos", U.favoris().length], ["tout", "Tous les exos", U.EX.length]].map(function(x){ return {t: x[1], s: x[2], v: x[0], actif: mem.qui === x[0]}; }).concat(SEANCES.map(function(s){ return {t: s.n, s: s.l.length, v: "s:" + s.id, actif: mem.qui === "s:" + s.id}; }));
    else { var B = base("mat"); C = [{t: "Tout le matériel", s: B.length, v: "", actif: !mem.mat}].concat(Object.keys(MAT).map(function(v){ return {t: MAT[v], s: B.filter(function(e){ return famille(e.mat) === v; }).length, v: v, actif: mem.mat === v}; }).filter(function(c){ return c.s; })); }
    U.deplier(b, C, function(c){ var g = sec && L[+sec.dataset.i] && L[+sec.dataset.i].g; mem[k] = c.v; mem.id = ""; rendre(); var i = k === "mat" ? L.map(function(x){ return x.g; }).indexOf(g) : 0; scrollTo(0, 0); if (i > 0) aller(i, true); });
  });
  /* À la souris, le geste en grand suit la ligne survolée. */
  ro.addEventListener("pointerover", function(e){ if (e.pointerType !== "mouse") return; var a = e.target.closest(".ag"); if (a && a !== survol){ survol = a; montrer(trouver(a.dataset.id)); } });
  ro.addEventListener("focusin", function(e){ var a = e.target.closest(".ag"); if (a) montrer(trouver(a.dataset.id)); });
  addEventListener("scroll", defile, {passive: true}); addEventListener("resize", defile); var avant = mem.id; rendre();
  if (avant){ var r0 = R.filter(function(r){ return r.dataset.id === avant; })[0]; if (r0 && r0 !== R[0]) requestAnimationFrame(function(){ var q = r0.getBoundingClientRect(); scrollTo({top: q.top + scrollY - innerHeight * .44 + q.height / 2, behavior: "instant"}); }); }
  return {detruire: function(){ if (raf) cancelAnimationFrame(raf); removeEventListener("scroll", defile); removeEventListener("resize", defile); }};
};

/* ---------- Muscles : des noms en grand, le corps s'allume ---------- */
var mg = null, ms = null;
A.PageMuscles = function(h, arg){
  if (arg && U.G[arg]){ mg = arg; ms = null; }
  h.innerHTML = '<div class="p pm"><div class="pm-c" data-x="carte"></div><div class="pm-d"><h1 class="cache">Muscles</h1><p class="eti pm-e"><span>Toucher un muscle</span><span>Exos</span></p><ul class="noms-g" data-x="noms-g">' + U.GR.map(function(g){ var n = U.exosPour(g.ids).un.length; return '<li><button type="button" data-g="' + g.id + '"><b>' + esc(g.n) + "</b><small>" + n + "</small></button></li>"; }).join("") + '</ul><div class="pm-x"></div></div></div>';
  var d = U.$(".pm-c", h), x = U.$(".pm-x", h), ul = U.$(".noms-g", h), bs = U.$$("button", ul), vu = -1, raf = 0, sy = 0, K = ["face", "dos"].map(function(v){ return U.Carte(d, {vue: v, toucher: function(id){ var g = U.groupeDe[id]; if (!g) return; var k = null; U.G[g].s.forEach(function(s, i){ if (s[1].indexOf(id) >= 0 && U.G[g].s.length > 1) k = i; }); choisir(g, k, true); }}); });
  function allumer(g, s){ var G = U.G[g], et = {}; if (G) G.ids.forEach(function(i){ et[i] = s == null || G.s[s][1].indexOf(i) >= 0 ? 1 : .35; }); K.forEach(function(c){ c.allumer(et); }); }
  /* Le nom allumé avance avec le défilement : premier en haut de page, dernier en bas. */
  function viser(k){ if (k === vu) return; if (bs[vu]) bs[vu].classList.remove("on"); vu = k; bs[k].classList.add("on"); allumer(bs[k].dataset.g, null); }
  function suivre(){ raf = 0; if (mg) return; var m = document.documentElement.scrollHeight - innerHeight; viser(m > 40 ? Math.round(Math.max(0, Math.min(1, scrollY / m)) * (bs.length - 1)) : Math.max(0, vu)); }
  function defile(){ if (!raf) raf = requestAnimationFrame(suivre); }
  function choisir(g, s, haut){
    if (g && !mg) sy = scrollY; mg = g; ms = s == null ? null : s; var G = U.G[g]; ul.hidden = !!G; x.hidden = !G; h.firstChild.classList.toggle("un", !!G); if (!G){ vu = -1; suivre(); return; } allumer(g, ms);
    var ids = ms == null ? G.ids : G.s[ms][1], r = U.exosPour(ids); A.listeExos = r.un.concat(r.aussi).map(function(q){ return q.e.id; });
    x.innerHTML = '<button type="button" class="ret" data-r>Tous les muscles</button>' + U.affiche(G.n, {b: "h2", n: 2, max: 96}) + (G.s.length > 1 ? '<div class="ong">' + '<button type="button" data-s="" aria-selected="' + (ms == null) + '">Tout</button>' + G.s.map(function(q, i){ return '<button type="button" data-s="' + i + '" aria-selected="' + (ms === i) + '">' + esc(q[0]) + "</button>"; }).join("") + "</div>" : "") +
      '<section class="gm libre"><h3 class="eti"><span>Travaille en premier</span><span>' + r.un.length + (r.un.length > 1 ? " exos" : " exo") + '</span></h3>' + (r.un.map(function(q, i){ return A.ligneExo(q.e, {num: i + 1}); }).join("") || '<p class="vide">Aucun exo ne le vise en premier.</p>') + "</section>" + (r.aussi.length ? '<section class="gm libre"><h3 class="eti"><span>Vient en aide</span><span>' + r.aussi.length + (r.aussi.length > 1 ? " exos" : " exo") + '</span></h3>' + r.aussi.map(function(q, i){ return A.ligneExo(q.e, {num: i + 1}); }).join("") + "</section>" : "") + U.bt("Ouvrir sa fiche", {h: "#muscle-" + U.lien(ids[0]), c: "sec"});
    U.ajuster(x); A.imagesExo(x); if (haut) window.scrollTo({top: 0, behavior: "instant"}); try { history.replaceState(null, "", "#muscles-" + g); A.icih("muscles-" + g); } catch (e){}
  }
  ul.addEventListener("click", function(e){ var b = e.target.closest("button"); if (b) choisir(b.dataset.g, null, true); });
  ul.addEventListener("pointerover", function(e){ var b = e.target.closest("button"); if (b && e.pointerType === "mouse") viser(bs.indexOf(b)); });
  x.addEventListener("click", function(e){ var b = e.target.closest("button"); if (!b) return; if (b.hasAttribute("data-r")){ choisir(null); try { history.replaceState(null, "", "#muscles"); A.icih("muscles"); } catch (er){} window.scrollTo({top: sy, behavior: "instant"}); } else if (b.dataset.s != null) choisir(mg, b.dataset.s === "" ? null : +b.dataset.s); });
  addEventListener("scroll", defile, {passive: true}); mg = arg ? mg : null; choisir(mg, null); return {detruire: function(){ if (raf) cancelAnimationFrame(raf); removeEventListener("scroll", defile); }};
};

/* ---------- La fiche d'un exo ---------- */
var SERIES = {poly: [["3 à 4", "séries"], ["6 à 12", "répétitions"], ["2 à 3 min", "de repos"], ["1 à 3", "en réserve"]], iso: [["2 à 4", "séries"], ["10 à 20", "répétitions"], ["1 à 2 min", "de repos"], ["0 à 2", "en réserve"]], tenue: [["2 à 4", "séries"], ["20 à 45 s", "de tenue"], ["45 à 60 s", "de repos"], ["Avant", "de céder"]]};
A.PageExo = function(h, id){
  var e = trouver(id); if (!e){ setTimeout(function(){ A.vers("exos"); }); return null; } id = e.id;
  h.innerHTML = '<article class="fx"><div class="fx-g"><div class="stage" data-x="geste"></div><div class="fx-c" data-x="commandes"><button type="button" class="jp" data-a="jouer"><i></i><i></i></button><div class="fx-r"></div><button type="button" class="vt" data-a="vit" aria-label="Vitesse">×1</button></div></div><div class="fx-d"></div></article>';
  var st = U.$(".stage", h), d = U.$(".fx-d", h), bj = U.$('[data-a="jouer"]', h), vit = 1, seul = -1, J, rg = A.Curseur.regle(U.$(".fx-r", h), {min: 0, max: 100, pas: 1, val: 0, c: "vif", nom: "Position dans le geste", noms: [[0, "Étiré"], [100, "Contracté"]], dire: function(v){ return v < 4 ? "Étiré" : v > 96 ? "Contracté" : v + " %"; }, sur: function(v){ J.a(v / 100); etatJ(false); }});
  function li(x){ return "<li>" + esc(x) + "</li>"; }
  function corps(){
    var S = SERIES[e.ty], P = A.DOULEURS.filter(function(x){ return x.exos.indexOf(e.id) >= 0 && x.types.indexOf("courbature") < 0; }).sort(function(a, b){ return b.freq - a.freq; }).slice(0, 4), CP = {P: 1, S: .5, T: 0}, fav = U.estFav(e.id);
    d.innerHTML = '<header class="fx-n" data-x="nom-exo"><h1>' + esc(e.n) + "</h1><strong>" + esc(e.r[0][0]) + '</strong></header><div class="mots act fx-b">' + (e.alt.length ? '<button type="button" data-a="prise" data-x="prise">Remplacer</button>' : "") + (e.regl.length || e.fais.length ? '<button type="button" data-a="geste">Le geste</button>' : "") + '<button type="button" data-a="fav" data-x="etoile" aria-pressed="' + fav + '" aria-label="Garder dans Mes exos">' + (fav ? "Gardé" : "Garder") + '</button></div><p class="dit" role="status" hidden></p>' +
      (S ? '<section class="rv s-r" data-x="series"><h2>Repères</h2><dl class="rep4' + (e.ty === "tenue" ? " deux" : "") + '">' + S.map(function(x){ return '<div><dt class="vn"><b>' + esc(x[0].replace(" à ", "–").replace(/ (min|s)$/, "")) + '</b></dt><dd>' + esc((/ min$/.test(x[0]) ? "min " : / s$/.test(x[0]) ? "s " : "") + x[1]) + "</dd></div>"; }).join("") + '</dl><p class="note">Moment le plus dur pour le muscle n°1 : ' + esc(e.et === "régulier" ? "tout le long" : e.et) + '. <a href="#methode">Comprendre les séries</a></p></section>' : "") +
      '<section class="rv" data-x="consigne">' + U.affiche(e.cue, {n: 4, max: 62, haut: 260}) + '</section><section class="rv gr"><h2>Une série compte</h2><ol class="rg-m" data-x="rang">' + e.r.map(function(r, i){ var c = CP[r[2]]; return '<li class="' + (i ? "" : "n1 ") + r[2] + '"><button type="button" data-r="' + i + '" aria-expanded="false"><em>' + (c === 1 ? "1" : c ? "½" : "0") + '</em><i class="fil"></i><span><b>' + esc(r[0]) + "</b>" + A.G.peigne(48, c * 48, {i: i, c: "large"}) + "</span></button><p>" + esc(r[3]) + ' <a href="#muscle-' + U.lien(r[1][0]) + '">Voir sa fiche</a></p></li>'; }).join("") + '</ol><p class="petit">1 : travaille en premier. ½ : vient en aide. 0 : stabilise, ne se compte pas.</p></section>' +
      (e.regl.length ? '<section data-x="reglage" class="placer rv"><h2>Se placer</h2><ul class="trait rt">' + e.regl.map(li).join("") + "</ul></section>" : "") + (e.fais.length ? '<section class="rv"><h2>Faire</h2><ul class="oui rt">' + e.fais.map(li).join("") + "</ul></section>" : "") + '<section class="rv"><h2>' + (e.endu ? "Surveiller" : "Éviter") + '</h2><ul class="non rt">' + e.evite.map(li).join("") + "</ul></section>" + (e.sci ? '<section class="rv sci" data-x="science"><h2>' + esc(e.sci.t) + '</h2><div class="rt">' + e.sci.l.map(function(t, i){ return "<p" + (i ? "" : ' class="gros"') + ">" + esc(t) + "</p>"; }).join("") + (e.sci.ev && A.D.preuves[e.sci.ev] ? '<p class="eti" data-x="preuve"><span>' + esc(A.D.preuves[e.sci.ev].fr) + "</span></p>" : "") + "</div></section>" : "") +
      (e.alt.length ? '<section class="rv"><h2>À la place</h2><div class="bande rt">' + e.alt.map(function(a){ return A.tuileExo(A.EXOS[a]); }).join("") + "</div></section>" : "") + (P.length ? '<section class="rv"><h2>En cas de douleur</h2><div class="lns rt">' + P.map(function(p){ return '<a href="#douleur-' + U.lien(p.id) + '">' + esc(p.nom) + "</a>"; }).join("") + "</div></section>" : "") + U.sources(e.src || []);
    U.ajuster(d); U.reveler(d); document.title = e.n + " · Atlas"; dock();
  }
  function dock(){ var L = A.listeExos.indexOf(e.id) >= 0 ? A.listeExos : U.EX.map(function(x){ return x.id; }); L = L.filter(function(q){ var y = trouver(q); return y && groupe1(y) === groupe1(e); }); if (L.indexOf(e.id) < 0) L = [e.id]; var k = Math.max(0, L.indexOf(e.id)); A.dock("exos", A.sensDock, {t: e.n, s: k + 1 + "/" + L.length, pas: function(s){ A.sensDock = s; var n = trouver(L[(k + s + L.length) % L.length]); passer(n); chaine = [n.id]; kk = 0; }}); A.sensDock = 0; }
  function passer(n){ e = n; mem.id = n.id; seul = -1; corps(); J.vers(n.id, n); etatJ(true); J.jouer(true); try { history.replaceState(null, "", "#exo-" + U.lien(n.id)); A.icih("exo-" + U.lien(n.id)); } catch (er){} if (U.tel()) scrollTo({top: 0, behavior: U.calme() ? "auto" : "smooth"}); }
  mem.id = e.id; corps();
  J = A.Scene.Lecteur(st, id, {ex: e, haut: 40, bas: 30, surTemps: function(t){ rg.val(Math.round(t * 100)); }});
  function etatJ(v){ bj.classList.toggle("lit", v); bj.setAttribute("aria-label", v ? "Pause" : "Lire"); } etatJ(!U.calme());
  h.addEventListener("click", function(ev){ var b = ev.target.closest("button"); if (!b) return; var a = b.dataset.a;
    if (a === "fav"){ U.basculerFav(e.id); var on = U.estFav(e.id); b.setAttribute("aria-pressed", on ? "true" : "false"); b.textContent = on ? "Gardé" : "Garder"; U.toast(on ? "Ajouté à Mes exos" : "Retiré de Mes exos"); }
    else if (a === "jouer") etatJ(J.jouer()); else if (a === "vit"){ vit = vit === 1 ? .5 : vit === .5 ? .25 : 1; J.vitesse(vit); b.textContent = "×" + (vit === 1 ? "1" : vit === .5 ? "½" : "¼"); } else if (a === "prise") prise(); else if (a === "geste"){ var pl = U.$(".placer", d) || U.$("section", d); scrollTo({top: pl.getBoundingClientRect().top + scrollY - 40, behavior: U.calme() ? "auto" : "smooth"}); }
    else if (b.dataset.r != null){ var i = +b.dataset.r; seul = seul === i ? -1 : i; U.$$(".rg-m li", d).forEach(function(l, k){ l.classList.toggle("ouvert", k === seul); l.classList.toggle("eteint", seul >= 0 && k !== seul); U.$("button", l).setAttribute("aria-expanded", k === seul ? "true" : "false"); }); J.seul(seul < 0 ? null : e.r[seul][1]); } });
  /* Remplacer : un autre exo pour le même muscle, le matériel différent d'abord ; en touchant encore, le suivant, puis retour au premier. */
  var chaine = [id], kk = 0;
  function prise(){
    var av = A.EXOS[chaine[0]], L = av.alt.slice().sort(function(a, b){ return (A.EXOS[a].mat === av.mat) - (A.EXOS[b].mat === av.mat); }), n = A.EXOS[kk < L.length ? L[kk] : chaine[0]], av2 = e; kk = (kk + 1) % (L.length + 1); if (n === av2) n = A.EXOS[L[0]];
    passer(n); var dit = U.$(".dit", d), un = n.r[0][0]; if (dit){ dit.hidden = false; dit.innerHTML = n === av ? "Retour au premier choix." : "<b>" + esc(n.mat) + "</b> au lieu de " + esc(av.mat.toLowerCase()) + ". " + (un === av.r[0][0] ? "Même muscle en premier." : "En premier : " + esc(un.toLowerCase()) + "."); }
  }
  return {detruire: function(){ J.detruire(); }};
};
})();
