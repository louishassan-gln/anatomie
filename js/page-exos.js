/* Exos et Muscles. La liste est rangée par muscle : son nom, en très grand, puis les exos où il travaille en premier. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc, I = U.I;
var SEANCES = [
  {id: "pecs", n: "Séance pecs et épaules", l: ["dc_halteres", "elev_frontale", "chest_poulie_uni", "elev_lat_poulie", "ecarte_machine", "oiseau_machine", "crunch_poulie", "planche"]},
  {id: "dos", n: "Séance dos, rappel bras", l: ["tirage_poitrine", "tirage_serre", "rowing_uni", "rowing_smith", "triceps_tete", "curl_pupitre_barre", "triceps_uni", "curl_dos_poulie", "face_pull", "ext_lombaire"]},
  {id: "jambes", n: "Séance jambes", l: ["presse", "leg_extension", "leg_curl_allonge", "mollets_presse", "crunch_poulie", "planche"]},
  {id: "bras", n: "Séance bras", l: ["dips", "curl_pupitre_haltere", "triceps_tete", "curl_dos_poulie", "triceps_uni", "curl_inverse", "curl_poignet"]}
];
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
/* Les consignes sont écrites à l'infinitif dans exos.js ; à l'écran, on donne un ordre : « Descends les coudes ». */
var ORD = {"Amener": "Amène", "Descendre": "Descends", "Dessiner": "Dessine", "Enrouler": "Enroule", "Finir": "Finis", "Laisser": "Laisse", "Monter": "Monte", "Ouvrir": "Ouvre", "Rouvrir": "Rouvre", "Pencher": "Penche-toi", "Pousser": "Pousse", "Rapprocher": "Rapproche", "Reculer": "Recule", "Rentrer": "Rentre", "Scier": "Scie", "Serrer": "Serre", "Tendre": "Tends", "Tenir": "Tiens", "Freiner": "Freine", "Tirer": "Tire", "Tourner": "Tourne", "Écarter": "Écarte", "Repousser": "Repousse", "Se plier": "Plie-toi", "Se redresser": "Redresse-toi"};
function ordre(t){ return t.replace(/(^|, |puis )((?:se )?[a-zà-ÿ]+)/gi, function(m, a, v){ var k = v.charAt(0).toUpperCase() + v.slice(1), o = ORD[k]; return o ? a + (v.charAt(0) === k.charAt(0) ? o : o.charAt(0).toLowerCase() + o.slice(1)) : m; }); }
function groupe1(e){ for (var i = 0; i < e.r[0][1].length; i++){ var g = U.groupeDe[e.r[0][1][i]]; if (g) return g; } return "autre"; }
function bas(t){ return t.charAt(0).toLowerCase() + t.slice(1); }
/* Une ligne simple : l'exo, ses muscles, le geste. Un appui long le fait jouer. */
A.ligneExo = function(e, o){
  o = o || {}; return '<a class="lx" href="#exo-' + U.lien(e.id) + '" style="--i:' + Math.min(o.i || 0, 10) + '">' + (o.num ? '<em class="lx-n">' + o.num + "</em>" : "") + '<span class="lx-t"><b>' + esc(e.n) + "</b>" + (o.un ? '<strong>' + esc(e.r[0][0]) + "</strong>" : "") + "<small>" + esc(o.un ? suivants(e) : e.mat + (suivants(e) ? ", puis " + suivants(e) : "")) + "</small></span>" + U.geste(e.id, "lx-g") + "</a>";
};
A.tuileExo = function(e){ return '<a class="tu" href="#exo-' + U.lien(e.id) + '">' + U.geste(e.id) + "<b>" + esc(e.n) + "</b></a>"; };
A.chercherExos = function(q){
  var mots = U.plat(q).split(/\s+/).filter(Boolean), TOUT = U.EX.concat(U.P.sport === "endurance" ? Object.keys(ENDU).map(function(k){ return ENDU[k]; }) : []);
  return TOUT.map(function(e){
    var n = U.plat(e.n), v = U.plat(e.hv || "") + " " + U.plat(e.mat), m1 = U.plat(e.r[0][0] + " " + e.r[0][1].map(function(i){ return U.M[i].fr + " " + (U.M[i].al || []).join(" "); }).join(" ")), m2 = U.plat(e.r.slice(1).map(function(r){ return r[2] === "T" ? "" : r[0]; }).join(" ")), s = 0;
    var ok = mots.every(function(w){ var k = n.indexOf(w) === 0 ? 9 : n.indexOf(w) >= 0 ? 7 : v.indexOf(w) >= 0 ? 5 : m1.indexOf(w) >= 0 ? 4 : m2.indexOf(w) >= 0 ? 1.5 : 0; s += k; return k; });
    return ok ? {e: e, s: s + (U.estFav(e.id) ? 1 : 0)} : null; }).filter(Boolean).sort(function(a, b){ return b.s - a.s; }).map(function(x){ return x.e; });
};
/* Appui long : le geste joue dans la ligne. */
document.addEventListener("pointerdown", function(ev){ var a = ev.target.closest(".lx, .tu"); if (!a) return; var g = U.$(".geste", a), t = setTimeout(function(){ g.classList.add("joue"); }, 260), f = function(){ clearTimeout(t); setTimeout(function(){ g.classList.remove("joue"); }, 200); document.removeEventListener("pointerup", f); document.removeEventListener("pointercancel", f); }; document.addEventListener("pointerup", f); document.addEventListener("pointercancel", f); });

/* ---------- Exos : la roue ----------
   Chaque ligne garde une place fixe dans la page ; seul le dessin bouge (translation, échelle, opacité). La ligne au centre s'ouvre,
   les autres se serrent. Quand le navigateur sait lier une animation au défilement (view-timeline), rien ne passe par le script ;
   sinon le script donne à chaque ligne sa position (--p) et les mêmes images-clés s'appliquent. */
var mem = {qui: "moi", mat: "", id: ""}, LIE = !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: view()"));
var MAT = {"": ["avec", "tout le matériel"], "Poulie": ["à la", "poulie"], "Machine": ["sur", "machine"], "Haltères": ["avec", "des haltères"], "Barre": ["à la", "barre"], "Poids du corps": ["au", "poids du corps"], "Dehors": ["", "dehors"]};
function famille(m){ return /poulie/i.test(m) ? "Poulie" : /halt/i.test(m) ? "Haltères" : /machine|presse|guid|smith/i.test(m) ? "Machine" : /^barre/i.test(m) ? "Barre" : /endurance/i.test(m) ? "Dehors" : "Poids du corps"; }
/* « 3-4 × 6-12 » : les séries comme sur une étiquette. */
function serieCourt(S){ return S[0][0].replace(" à ", "-") + " × " + S[1][0].replace(" à ", "-").replace(" s", " S"); }
A.listeExos = [];
A.PageExos = function(h){
  h.innerHTML = '<div class="p-exos"><h1 class="cache">Exos</h1><div class="ex-ph"><p class="phrase" data-x="phrase"></p></div><div class="roue" data-x="liste"></div></div>';
  var ph = U.$(".phrase", h), ro = U.$(".roue", h), L = [], R = [], ici = -1, raf = 0, plat = U.calme(), W = 0, mot = "";
  document.documentElement.classList.toggle("roue-on", !plat);
  function base(sans){ var X = U.EX.concat(U.P.sport === "endurance" ? Object.keys(ENDU).map(function(k){ return ENDU[k]; }) : []); if (sans !== "qui" && mem.qui === "moi") X = X.filter(function(e){ return U.estFav(e.id) || e.endu; }); if (sans !== "mat" && mem.mat) X = X.filter(function(e){ return famille(e.mat) === mem.mat; }); return X; }
  function seance(){ return SEANCES.filter(function(s){ return "s:" + s.id === mem.qui; })[0]; }
  function terme(k, t){ return '<button type="button" class="dep" data-k="' + k + '" aria-haspopup="listbox" aria-expanded="false">' + esc(t) + "</button>"; }
  function gn(id){ return id === "endu" ? "Endurance" : U.G[id] ? U.G[id].n : ""; }
  function article(id){ return id === "dos" ? "le" : id === "endu" ? "l'" : "les"; }
  function corps(t){ var m = U.couper(t, (U.tel() ? innerWidth - 48 : innerWidth * .27) - 34, 1, U.tel() ? 72 : 96); return m.f.toFixed(1); }
  /* La phrase-filtre : deux indications minuscules, et le muscle en très grand, qui change avec le défilement. */
  function phrase(g, sens){
    var s = seance(), q = s ? "Séance" : mem.qui === "moi" ? "Mes exos" : "Tous les exos", m = MAT[mem.mat], cle = q + mem.qui + mem.mat, t = s ? s.n.replace("Séance ", "") : gn(g);
    if (ph.dataset.c !== cle){ ph.dataset.c = cle; mot = g; ph.innerHTML = '<span class="eti"><span>' + terme("qui", q) + ' <u class="ar">' + (s ? "" : "pour " + (g ? article(g) : "")) + '</u></span><span class="nx"></span></span><span class="gd"><button type="button" class="dep" data-k="' + (s ? "qui" : "m") + '" aria-haspopup="listbox" aria-expanded="false" style="font-size:' + corps(t) + 'px"><i>' + esc(t) + "</i></button></span>" + '<span class="eti"><span>' + (s ? "Dans l'ordre de la séance" : m[0] + " " + terme("mat", m[1])) + "</span></span>"; return; }
    if (mot === g) return; mot = g; var b = U.$('[data-k="m"]', ph), i = b.firstChild; U.$(".ar", ph).textContent = "pour " + article(g); b.style.fontSize = corps(t) + "px"; if (plat){ i.textContent = t; return; } b.replaceChild(U.el('<i class="' + (sens < 0 ? "m-h" : "m-b") + '">' + esc(t) + "</i>"), i);
  }
  function numero(k){ var n = U.$(".nx", ph); if (n) n.textContent = L.length ? k + 1 + "/" + L.length : ""; }
  function rang(){
    var s = seance(); if (s) return s.l.map(function(id){ return {e: A.EXOS[id], g: ""}; });
    var par = {}, X = []; base().forEach(function(e){ var g = e.endu ? "endu" : groupe1(e); (par[g] = par[g] || []).push(e); }); U.GR.map(function(g){ return g.id; }).concat("autre", "endu").forEach(function(g){ (par[g] || []).forEach(function(e, i){ X.push({e: e, g: g, un: !i}); }); }); return X;
  }
  function rendre(){
    L = rang(); A.listeExos = L.map(function(x){ return x.e.id; }); ici = -1; W = Math.min(innerWidth, 1440); var s = seance(), tel = U.tel(), w1 = tel ? innerWidth - 48 : W * .52, w2 = tel ? innerWidth - 48 : W * .27, c1 = tel ? 20 : 25, c2 = 0;
    ro.className = "roue" + (plat ? " plate" : LIE ? " liee" : " suivie"); if (!L.length){ phrase("", 1); ro.innerHTML = '<p class="vide">Aucun exo avec ces choix. Élargir le matériel, ou passer à tous les exos.</p>'; return; }
    if (plat){ phrase(L[0].g, 1); ro.innerHTML = L.map(function(x, i){ return (x.un ? '<h2 class="gm-t" data-g="' + x.g + '">' + esc(gn(x.g)) + "</h2>" : "") + A.ligneExo(x.e, {i: i, num: s ? i + 1 : 0, un: s ? 1 : 0}); }).join(""); R = []; suivre(); return; }
    ro.innerHTML = L.map(function(x, i){
      var e = x.e, l = U.large((s ? i + 1 + ". " : "") + e.n, 700), et = s ? e.r[0][0] : x.un ? gn(x.g) : "", ok = et && l * 15.7 + U.large(et, 800, 0) * 13 + 24 < w1 || (et = "", 0), f1 = Math.max(tel ? 14 : 18, Math.min(c1, (w1 - (et ? U.large(et, 700) * 12 + 22 : 0)) / l / 1.12)), S1 = SERIES[e.ty], m = U.couper(e.n, w2, 3, tel ? 60 : 92, tel ? 118 : 250);
      return '<a class="rx" href="#exo-' + U.lien(e.id) + '" data-i="' + i + '" style="--f1:' + f1.toFixed(1) + "px;--f2:" + Math.max(24, m.f).toFixed(1) + 'px"><span class="rx-m"><span class="rx-n"><b>' + (s ? i + 1 + ". " : "") + esc(e.n) + "</b>" + (et ? "<em>" + esc(et) + "</em>" : "") + '</span><span class="rx-g" aria-hidden="true"><i class="geste" data-b="img/gestes/' + e.id + U.suf() + '.webp"></i><span class="rx-t"><strong>' + m.l.map(U.ligne).join("") + '</strong><small><u>' + esc(e.r[0][0]) + "</u>" + (S1 ? "<span>" + serieCourt(S1) + "</span><span>" + esc(e.mat) + "</span>" : "<span>" + esc(e.mat) + "</span>") + "</small></span></span></span></a>"; }).join("");
    R = U.$$(".rx", ro); suivre();
  }
  function suivre(){
    raf = 0; if (plat){ var ts = U.$$(".gm-t", ro), g0 = ts[0]; ts.forEach(function(t){ if (t.getBoundingClientRect().top < innerHeight * .4) g0 = t; }); if (g0) phrase(g0.dataset.g, 1); return; }
    if (!R.length) return; var S = R[0].offsetHeight, y = (scrollY + innerHeight / 2 - ro.offsetTop - parseFloat(getComputedStyle(ro).paddingTop)) / S - .5, k = Math.max(0, Math.min(R.length - 1, Math.round(y)));
    if (!LIE) for (var i = Math.max(0, k - 12); i < Math.min(R.length, k + 13); i++) R[i].style.setProperty("--p", Math.max(0, Math.min(.9999, .5 - (i - y) / 16)).toFixed(4));
    if (k === ici) return; var av = ici; ici = k; mem.id = L[k].e.id;
    if (av >= 0 && R[av]) R[av].classList.remove("foc"); R[k].classList.add("foc"); for (var j = Math.max(0, k - 5); j < Math.min(R.length, k + 6); j++){ var im = R[j].querySelector(".geste"); if (im.dataset.b){ im.style.backgroundImage = "url(" + im.dataset.b + ")"; delete im.dataset.b; } }
    phrase(L[k].g, k - av); numero(k);
  }
  function defile(){ if (!raf) raf = requestAnimationFrame(suivre); }
  function aller(k){ if (plat){ var t = U.$$(".lx", ro)[k]; if (t) scrollTo({top: t.getBoundingClientRect().top + scrollY - innerHeight * .3}); return; } var S = R[0].offsetHeight, y = k * S; if (Math.abs(y - scrollY) > 4 * S) scrollTo({top: y + (y < scrollY ? 3 : -3) * S, behavior: "instant"}); requestAnimationFrame(function(){ scrollTo({top: y, behavior: "smooth"}); }); }
  ph.addEventListener("click", function(ev){ var b = ev.target.closest(".dep"); if (!b) return; var k = b.dataset.k, C;
    if (k === "m"){ C = []; L.forEach(function(x, i){ if (x.un) C.push({t: gn(x.g), s: L.filter(function(y){ return y.g === x.g; }).length, v: i, actif: x.g === mot}); }); U.deplier(b, C, function(c){ aller(c.v); }); return; }
    if (k === "qui") C = [["moi", "Mes exos", U.favoris().length], ["tout", "Tous les exos", U.EX.length]].map(function(x){ return {t: x[1], s: x[2], v: x[0], actif: mem.qui === x[0]}; }).concat(SEANCES.map(function(s){ return {t: s.n, s: s.l.length, v: "s:" + s.id, actif: mem.qui === "s:" + s.id}; }));
    else { var B = base("mat"); C = [{t: "Tout le matériel", s: B.length, v: "", actif: !mem.mat}].concat(["Poulie", "Machine", "Haltères", "Barre", "Poids du corps"].map(function(v){ return {t: v, s: B.filter(function(e){ return famille(e.mat) === v; }).length, v: v, actif: mem.mat === v}; }).filter(function(c){ return c.s; })); }
    U.deplier(b, C, function(c){ var g = mot; mem[k] = c.v; ph.dataset.c = ""; rendre(); var i = 0; if (k === "mat") L.some(function(x, j){ if (x.g === g){ i = j; return true; } }); scrollTo({top: plat || !R.length ? 0 : i * R[0].offsetHeight, behavior: "instant"}); defile(); }); });
  var lw = innerWidth, rz = function(){ if (innerWidth !== lw){ lw = innerWidth; var k = Math.max(0, ici); rendre(); if (R.length) scrollTo({top: k * R[0].offsetHeight, behavior: "instant"}); } defile(); };
  /* Au clavier, la ligne visée vient au centre. */
  ro.addEventListener("focusin", function(e){ var a = e.target.closest(".rx"); if (a && !plat && a.matches(":focus-visible") && +a.dataset.i !== ici) scrollTo({top: +a.dataset.i * a.offsetHeight, behavior: "smooth"}); });
  addEventListener("scroll", defile, {passive: true}); addEventListener("resize", rz); rendre();
  if (mem.id && !plat && R.length){ var k0 = A.listeExos.indexOf(mem.id); if (k0 > 0) requestAnimationFrame(function(){ scrollTo({top: k0 * R[0].offsetHeight, behavior: "instant"}); }); }
  return {detruire: function(){ if (raf) cancelAnimationFrame(raf); removeEventListener("scroll", defile); removeEventListener("resize", rz); document.documentElement.classList.remove("roue-on"); }};
};

/* ---------- Muscles : des noms en grand, le corps s'allume ---------- */
var mg = null, ms = null;
A.PageMuscles = function(h, arg){
  if (arg && U.G[arg]){ mg = arg; ms = null; }
  h.innerHTML = '<div class="p pm"><div class="pm-c" data-x="carte"></div><div class="pm-d"><h1 class="cache">Muscles</h1><p class="eti pm-e"><span>Touche un muscle</span><span>Exos</span></p><ul class="noms-g" data-x="noms-g">' + U.GR.map(function(g){ var n = U.exosPour(g.ids).un.length; return '<li><button type="button" data-g="' + g.id + '"><b>' + esc(g.n) + "</b>" + A.G.peigne(n, n, {}) + "<small>" + n + "</small></button></li>"; }).join("") + '</ul><div class="pm-x"></div></div></div>';
  var d = U.$(".pm-c", h), x = U.$(".pm-x", h), ul = U.$(".noms-g", h), bs = U.$$("button", ul), vu = -1, raf = 0, sy = 0, K = ["face", "dos"].map(function(v){ return U.Carte(d, {vue: v, toucher: function(id){ var g = U.groupeDe[id]; if (!g) return; var k = null; U.G[g].s.forEach(function(s, i){ if (s[1].indexOf(id) >= 0 && U.G[g].s.length > 1) k = i; }); choisir(g, k, true); }}); });
  function allumer(g, s){ var G = U.G[g], et = {}; if (G) G.ids.forEach(function(i){ et[i] = s == null || G.s[s][1].indexOf(i) >= 0 ? 1 : .35; }); K.forEach(function(c){ c.allumer(et); }); }
  /* Le nom allumé avance avec le défilement : premier en haut de page, dernier en bas. */
  function viser(k){ if (k === vu) return; if (bs[vu]) bs[vu].classList.remove("on"); vu = k; bs[k].classList.add("on"); allumer(bs[k].dataset.g, null); }
  function suivre(){ raf = 0; if (mg) return; var m = document.documentElement.scrollHeight - innerHeight; viser(m > 40 ? Math.round(Math.max(0, Math.min(1, scrollY / m)) * (bs.length - 1)) : Math.max(0, vu)); }
  function defile(){ if (!raf) raf = requestAnimationFrame(suivre); }
  function choisir(g, s, haut){
    if (g && !mg) sy = scrollY; mg = g; ms = s == null ? null : s; var G = U.G[g]; ul.hidden = !!G; x.hidden = !G; h.firstChild.classList.toggle("un", !!G); if (!G){ vu = -1; suivre(); return; } allumer(g, ms);
    var ids = ms == null ? G.ids : G.s[ms][1], r = U.exosPour(ids); A.listeExos = r.un.concat(r.aussi).map(function(q){ return q.e.id; });
    x.innerHTML = '<button type="button" class="ret" data-r>Tous les muscles</button>' + U.affiche(G.n, {c: "tg", n: 2, max: 128}) + (G.s.length > 1 ? '<div class="ong pt">' + '<button type="button" data-s="" aria-selected="' + (ms == null) + '">Tout</button>' + G.s.map(function(q, i){ return '<button type="button" data-s="' + i + '" aria-selected="' + (ms === i) + '">' + esc(q[0]) + "</button>"; }).join("") + "</div>" : "") +
      '<section class="gm"><h3 class="eti"><span>Il travaille en premier</span><span>' + r.un.length + ' exos</span></h3>' + (r.un.map(function(q, i){ return A.ligneExo(q.e, {i: i}); }).join("") || '<p class="vide">Aucun exo ne le vise en premier.</p>') + "</section>" + (r.aussi.length ? '<section class="gm"><h3 class="eti"><span>Il aide</span><span>' + r.aussi.length + ' exos</span></h3>' + r.aussi.map(function(q, i){ return A.ligneExo(q.e, {i: i, un: 1}); }).join("") + "</section>" : "") + U.bt("Ouvrir sa fiche", {h: "#muscle-" + U.lien(ids[0]), c: "sec"});
    U.ajuster(x); if (haut) window.scrollTo({top: 0, behavior: "instant"}); try { history.replaceState(null, "", "#muscles-" + g); A.icih("muscles-" + g); } catch (e){}
  }
  ul.addEventListener("click", function(e){ var b = e.target.closest("button"); if (b) choisir(b.dataset.g, null, true); });
  ul.addEventListener("pointerover", function(e){ var b = e.target.closest("button"); if (b && e.pointerType === "mouse") viser(bs.indexOf(b)); });
  x.addEventListener("click", function(e){ var b = e.target.closest("button"); if (!b) return; if (b.hasAttribute("data-r")){ choisir(null); try { history.replaceState(null, "", "#muscles"); A.icih("muscles"); } catch (er){} window.scrollTo({top: sy, behavior: "instant"}); } else if (b.dataset.s != null) choisir(mg, b.dataset.s === "" ? null : +b.dataset.s); });
  addEventListener("scroll", defile, {passive: true}); mg = arg ? mg : null; choisir(mg, null); return {detruire: function(){ if (raf) cancelAnimationFrame(raf); removeEventListener("scroll", defile); }};
};

/* ---------- La fiche d'un exo ---------- */
var SERIES = {poly: [["3 à 4", "séries"], ["6 à 12", "répétitions"], ["2 à 3 min", "de repos"], ["1 à 3", "en réserve"]], iso: [["2 à 4", "séries"], ["10 à 20", "répétitions"], ["1 à 2 min", "de repos"], ["0 à 2", "en réserve"]], tenue: [["2 à 4", "séries"], ["20 à 45 s", "de tenue"], ["45 à 60 s", "de repos"], ["Avant", "de céder"]]};
A.PageExo = function(h, id){
  var e = trouver(id); if (!e){ location.hash = "#exos"; return null; }
  h.innerHTML = '<article class="fx"><div class="fx-g"><div class="stage" data-x="geste"></div><div class="fx-c" data-x="commandes"><div class="fx-r"><button type="button" class="jp" data-a="jouer"></button></div><button type="button" class="vt" data-a="vit" aria-label="Vitesse">×1</button></div></div><div class="fx-d"></div></article>';
  var st = U.$(".stage", h), d = U.$(".fx-d", h), bj = U.$('[data-a="jouer"]', h), vit = 1, seul = -1, J, rg = U.Regle(U.$(".fx-r", h), {min: 0, max: 100, pas: 1, val: 0, c: "lec", nom: "Position dans le geste", noms: [[0, "Étiré"], [100, "Contracté"]], sur: function(v){ J.a(v / 100); etatJ(false); }});
  function li(x){ return "<li>" + esc(x) + "</li>"; }
  function corps(){
    var S = SERIES[e.ty], P = A.DOULEURS.filter(function(x){ return x.exos.indexOf(e.id) >= 0 && x.types.indexOf("courbature") < 0; }).sort(function(a, b){ return b.freq - a.freq; }).slice(0, 4);
    var CP = {P: 1, S: .5, T: 0}, nS = Math.min(4, e.r.filter(function(r){ return r[2] === "S"; }).length);
    d.innerHTML = '<header class="eti"><h1>' + esc(e.n) + "</h1><span>" + esc(e.mat) + (e.uni ? ", un côté" : "") + "</span></header>" + U.affiche(e.r[0][0], {c: "n1", n: 2, max: 104, haut: 150}) +
      '<div class="fx-b">' + (e.alt.length ? U.bt("Machine prise ?", {a: ' data-a="prise" data-x="prise"'}) : "") + (e.regl.length || e.fais.length ? U.bt("Le geste", {c: "sec", a: ' data-a="geste"'}) : "") + '<button type="button" class="etoile" data-a="fav" data-x="etoile" aria-pressed="' + U.estFav(e.id) + '" aria-label="Garder dans mes exos">' + I.etoile + '</button></div><p class="dit" hidden></p><section class="s0 pla clair"><p class="eti"><span>Ce que compte une série</span><span>par muscle</span></p>' + U.affiche(nS ? "Une série ici,|½ pour " + ["", "un autre|muscle.", "deux autres|muscles.", "trois autres|muscles.", "quatre autres|muscles."][nS] : "Une série,|un seul muscle.", {max: 76}) + '<ol class="rg-m gr" data-x="rang">' + e.r.map(function(r, i){ var c = CP[r[2]]; return '<li class="' + (i ? "" : "n1 ") + r[2] + '" style="--i:' + i + '"><button type="button" data-r="' + i + '" aria-expanded="false"><b>' + esc(r[0]) + "</b><em>" + (c === 1 ? "1" : c ? "½" : "0") + "</em>" + A.G.peigne(56, c * 56, {i: i, c: "large"}) + "</button><p>" + esc(r[3]) + ' <a href="#muscle-' + U.lien(r[1][0]) + '">Ouvrir sa fiche</a></p></li>'; }).join("") + '</ol><p class="petit">1 : il travaille en premier. ½ : il aide. 0 : il stabilise, on ne le compte pas.</p></section><section data-x="consigne">' + U.affiche(ordre(e.cue), {c: "cue", n: 4, max: 76, haut: 250}) + "</section>" +
      (S ? '<section data-x="series"><p class="eti"><span>Repères</span><span>par exo</span></p><dl class="rep4">' + S.map(function(x){ return "<div><dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + '</dl><p class="note">Moment le plus dur pour le muscle n°1 : ' + esc(e.et === "régulier" ? "tout le long" : e.et) + '. <a href="#methode">Comprendre les séries</a></p></section>' : "") +
      (e.regl.length ? '<section data-x="reglage" class="placer"><h2>Place-toi</h2><ul class="trait">' + e.regl.map(li).join("") + "</ul></section>" : "") + (e.fais.length ? '<section><h2>Fais</h2><ul class="oui">' + e.fais.map(li).join("") + "</ul></section>" : "") + "<section><h2>" + (e.endu ? "Surveille" : "Évite") + '</h2><ul class="non">' + e.evite.map(li).join("") + "</ul></section>" +
      (e.alt.length ? '<section><h2>À la place</h2><div class="bande">' + e.alt.map(function(a){ return A.tuileExo(A.EXOS[a]); }).join("") + "</div></section>" : "") + (P.length ? '<section><h2>Si ça fait mal</h2><div class="lns">' + P.map(function(p){ return '<a href="#douleur-' + U.lien(p.id) + '">' + esc(p.nom) + "</a>"; }).join("") + "</div></section>" : "") + U.sources(e.src || []);
    U.ajuster(d); A.G.voir(d); document.title = e.n + " · Atlas"; dock();
  }
  function dock(){ var L = A.listeExos.indexOf(e.id) >= 0 ? A.listeExos : U.EX.map(function(x){ return x.id; }); L = L.filter(function(q){ var y = trouver(q); return y && groupe1(y) === groupe1(e); }); if (L.indexOf(e.id) < 0) L = [e.id]; var k = Math.max(0, L.indexOf(e.id)); A.dock("exos", A.sensDock, {t: e.n, s: k + 1 + "/" + L.length, pas: function(s){ A.sensDock = s; var n = trouver(L[(k + s + L.length) % L.length]); passer(n, s); }}); A.sensDock = 0; }
  function passer(n){ e = n; seul = -1; corps(); J.vers(n.id, n); etatJ(true); J.jouer(true); chaine = [n.id]; kk = 0; try { history.replaceState(null, "", "#exo-" + U.lien(n.id)); A.icih("exo-" + U.lien(n.id)); } catch (er){} window.scrollTo({top: 0, behavior: U.calme() ? "auto" : "smooth"}); }
  corps();
  J = A.Scene.Lecteur(st, id, {ex: e, haut: 40, bas: 30, surTemps: function(t){ rg.val(Math.round(t * 100)); }});
  function etatJ(v){ bj.classList.toggle("lit", v); bj.setAttribute("aria-label", v ? "Pause" : "Lire"); } bj.innerHTML = "<i></i><i></i>"; etatJ(!U.calme());
  h.addEventListener("click", function(ev){ var b = ev.target.closest("button"); if (!b) return; var a = b.dataset.a;
    if (a === "fav"){ U.basculerFav(e.id); var on = U.estFav(e.id); b.setAttribute("aria-pressed", on ? "true" : "false"); U.toast(on ? "Ajouté à Mes exos" : "Retiré de Mes exos"); }
    else if (a === "jouer") etatJ(J.jouer()); else if (a === "vit"){ vit = vit === 1 ? .5 : vit === .5 ? .25 : 1; J.vitesse(vit); b.textContent = "×" + (vit === 1 ? "1" : vit === .5 ? "½" : "¼"); } else if (a === "prise") prise(); else if (a === "geste"){ var pl = U.$(".placer", d) || U.$("section", d); scrollTo({top: pl.getBoundingClientRect().top + scrollY - 40, behavior: U.calme() ? "auto" : "smooth"}); }
    else if (b.dataset.r != null && b.closest(".rg-m")){ var i = +b.dataset.r; seul = seul === i ? -1 : i; U.$$(".rg-m li", d).forEach(function(l, k){ l.classList.toggle("ouvert", k === seul); l.classList.toggle("eteint", seul >= 0 && k !== seul); U.$("button", l).setAttribute("aria-expanded", k === seul ? "true" : "false"); }); J.seul(seul < 0 ? null : e.r[seul][1]); } });
  var chaine = [id], kk = 0;
  function prise(){
    var av = A.EXOS[chaine[0]], L = av.alt.slice().sort(function(a, b){ return (A.EXOS[a].mat === av.mat) - (A.EXOS[b].mat === av.mat); }), n = A.EXOS[kk < L.length ? L[kk] : chaine[0]], av2 = e; kk = (kk + 1) % (L.length + 1); if (n === av2) n = A.EXOS[L[0]];
    e = n; seul = -1; corps(); J.vers(n.id, n); etatJ(true); J.jouer(true); var dit = U.$(".dit", d), un = n.r[0][0]; if (dit){ dit.hidden = false; dit.innerHTML = n === av ? "Retour au premier choix." : "<b>" + esc(n.mat) + "</b> au lieu de " + esc(av.mat.toLowerCase()) + ". " + (un === av.r[0][0] ? "Même muscle en premier." : "En premier : " + esc(un.toLowerCase()) + "."); }
    try { history.replaceState(null, "", "#exo-" + U.lien(n.id)); A.icih("exo-" + U.lien(n.id)); } catch (er){} U.dire(n.n + ". En premier : " + un); if (U.tel()) window.scrollTo({top: 0, behavior: U.calme() ? "auto" : "smooth"});
  }
  return {detruire: function(){ J.detruire(); }};
};
})();
