/* Outils communs : données indexées, réglages, icônes, carte du corps, feuille. */
(function(){
"use strict";
var A = window.ATLAS, D = A.D, U = A.U = {};
U.$ = function(s, r){ return (r || document).querySelector(s); };
U.$$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
U.esc = function(x){ return String(x == null ? "" : x).replace(/[&<>"]/g, function(c){ return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }).replace(/ ([?!:;»%])/g, "\u00a0$1").replace(/« /g, "«\u00a0"); };
var esc = U.esc;
U.el = function(html){ var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };
/* Minuscules sans accents : la recherche tolère les fautes d'accent. */
U.plat = function(s){ return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " "); };
U.lien = function(id){ return id.replace(/_/g, "-"); };
U.delien = function(id){ return id.replace(/-/g, "_"); };
U.tel = function(){ return window.innerWidth < 860; };

/* ---------- Réglages, gardés dans le navigateur ---------- */
var CLE = "atlas.reglages", def = {mode: "nuit", corps: "h", sport: "muscu", calme: false, tete: "crane", profil: "volume", favoris: null, vu: false};
function lire(){ try { return JSON.parse(localStorage.getItem(CLE) || "{}"); } catch (e){ return {}; } }
U.P = Object.assign({}, def, lire(), {tete: "crane", calme: false});
U.garder = function(k, v){ if (k === "tete") v = "crane"; if (k === "calme") v = false; U.P[k] = v; try { localStorage.setItem(CLE, JSON.stringify(U.P)); } catch (e){} };
U.jour = function(){ return U.P.mode === "jour"; };
U.femme = function(){ return U.P.corps === "f"; };
U.calme = function(){ return false; };
U.suf = function(){ return U.femme() ? "-f" : ""; };

/* ---------- Index ---------- */
U.M = {}; D.muscles.forEach(function(m){ U.M[m.id] = m; });
U.src = function(k){ return D.sources[k] || (A.SRC2 && A.SRC2[k]) || null; };
U.EX = Object.keys(A.EXOS).map(function(k){ return A.EXOS[k]; });
U.favoris = function(){ return U.P.favoris || U.EX.filter(function(e){ return e.moi; }).map(function(e){ return e.id; }); };
U.estFav = function(id){ return U.favoris().indexOf(id) >= 0; };
U.basculerFav = function(id){ var f = U.favoris().slice(), i = f.indexOf(id); if (i >= 0) f.splice(i, 1); else f.push(id); U.garder("favoris", f); };
/* Groupes parlants, du plus gros au plus fin. */
U.GR = [
  {id: "pecs", n: "Pectoraux", s: [["Haut", ["pec_clav"]], ["Milieu", ["pec_stern"]], ["Bas", ["pec_abd"]]]},
  {id: "dos", n: "Dos", s: [["Grand dorsal", ["grand_dorsal", "grand_rond"]], ["Milieu du dos", ["trap_moyen", "rhomboides"]], ["Trapèzes", ["trap_sup", "trap_inf"]], ["Lombaires", ["erecteurs", "multifides"]]]},
  {id: "epaules", n: "Épaules", s: [["Avant", ["delt_ant"]], ["Côté", ["delt_moy"]], ["Arrière", ["delt_post"]], ["Coiffe", ["sus_epineux", "sous_epineux", "petit_rond", "sous_scapulaire"]]]},
  {id: "biceps", n: "Biceps", s: [["Biceps", ["biceps_long", "biceps_court"]], ["Brachial", ["brachial"]]]},
  {id: "triceps", n: "Triceps", s: [["Chef long", ["triceps_long"]], ["Latéral et médial", ["triceps_lat", "triceps_med"]]]},
  {id: "avbras", n: "Avant-bras", s: [["Brachio-radial", ["brachio_radial"]], ["Fléchisseurs", ["flechisseurs_doigts", "flechisseur_radial_carpe", "flechisseur_ulnaire_carpe"]], ["Extenseurs", ["extenseurs_radiaux_carpe", "extenseur_doigts", "extenseur_ulnaire_carpe"]]]},
  {id: "abdos", n: "Abdos", s: [["Grand droit", ["droit_abdomen"]], ["Obliques", ["oblique_externe", "oblique_interne"]], ["Transverse", ["transverse"]]]},
  {id: "fessiers", n: "Fessiers", s: [["Grand fessier", ["grand_fessier"]], ["Moyen et petit", ["moyen_fessier", "petit_fessier"]]]},
  {id: "quadriceps", n: "Quadriceps", s: [["Vastes", ["vaste_lateral", "vaste_medial", "vaste_intermediaire"]], ["Droit fémoral", ["droit_femoral"]]]},
  {id: "ischios", n: "Ischios", s: [["Ischio-jambiers", ["bf_long", "bf_court", "semi_tendineux", "semi_membraneux"]]]},
  {id: "adducteurs", n: "Adducteurs", s: [["Adducteurs", ["long_adducteur", "court_adducteur", "grand_adducteur", "gracile", "pectine"]]]},
  {id: "mollets", n: "Mollets", s: [["Jumeaux", ["gastro_med", "gastro_lat"]], ["Soléaire", ["soleaire"]]]}
];
U.G = {}; U.groupeDe = {}; U.GR.forEach(function(g){ U.G[g.id] = g; g.ids = [].concat.apply([], g.s.map(function(s){ return s[1]; })); g.ids.forEach(function(i){ U.groupeDe[i] = g.id; }); });
/* Exercices qui visent des structures : d'abord celles où elles arrivent en premier. */
U.exosPour = function(ids){
  var A1 = [], A2 = [];
  U.EX.forEach(function(e){
    var k = -1, role = ""; e.r.forEach(function(r, i){ if (k < 0 && r[1].some(function(x){ return ids.indexOf(x) >= 0; })){ k = i; role = r[2]; } });
    if (k < 0 || role === "T") return;
    var o = {e: e, k: k, role: role, s: (U.estFav(e.id) ? 0 : 10) + k}; (role === "P" ? A1 : A2).push(o);
  });
  var t = function(a, b){ return a.s - b.s; }; return {un: A1.sort(t), aussi: A2.sort(t)};
};
U.nomRang = function(r){ return r[0]; };
/* Nom anatomique exact suivi, si utile, de son groupe parlant entre parenthèses : « Vaste latéral (Quadriceps) ». */
U.nomComplet = function(id, court){
  var m = U.M[id]; if (!m) return A.D.os && A.D.os[id] || "";
  var n = m.fr;
  if (court) n = n.replace(/ \(.*?\)| du carpe| de la main$| du doigt$/g, "").replace(/ brachial, chef /, ", ").replace("Pectoral majeur claviculaire", "Faisceau claviculaire").replace("Pectoral majeur sternocostale", "Faisceau sternal").replace("Pectoral majeur abdominale", "Faisceau abdominal");
  var gId = U.groupeDe[id], grp = (gId && U.G[gId] ? U.G[gId].n : m.grp || "").trim();
  if (!grp) return n;
  var pn = U.plat(n), pg = U.plat(grp).replace(/s$/, "");
  if (pn.indexOf(pg) >= 0 || (pg === "pectoraux" && pn.indexOf("pectoral") >= 0) || (pg === "ischio" && pn.indexOf("ischio") >= 0) || (pg === "abdo" && pn.indexOf("abdom") >= 0)) return n;
  return n + " (" + grp + ")";
};
/* Niveau de preuve unifié sur 3 traits : 3 = élevée (A/F), 2 = modérée (B), 1 = faible ou consensus clinique (C/D). */
U.NV = {F: 3, A: 3, B: 2, C: 1, D: 1};
U.preuve = function(ev, tag){
  var p = ev && D.preuves[ev]; if (!p) return "";
  var n = U.NV[ev] || 1, t = tag || "p";
  return "<" + t + ' class="eti ev ev-' + esc(ev) + '" title="' + esc(p.d || "") + '" data-x="preuve" aria-label="' + esc(p.fr) + ", " + n + ' sur 3"><span>' + esc(p.fr) + "</span>" + (A.G ? A.G.peigne(3, n, {c: "niv"}) : "") + "</" + t + ">";
};

/* ---------- Images ---------- */
U.vig = function(e, cls){ return '<img class="vig ' + (cls || "") + '" src="img/gestes/' + e.id + U.suf() + '-v.webp" alt="" width="240" height="240" loading="lazy" decoding="async">'; };
/* Geste en images : une planche de huit images, jouée en aller-retour. */
U.geste = function(id, cls){ return '<i class="geste ' + (cls || "") + '" style="background-image:url(img/gestes/' + id + U.suf() + '.webp)" role="img" aria-label="Le geste"></i>'; };

var P = U.I = {
  fleche: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>', retour: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/></svg>', etoile: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.600 2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 17l-5.200 2.800 1-5.900L3.500 9.800l5.900-.8L12 3.600Z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>', lire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l10.500-6.500L8 5.500Z" fill="currentColor"/></svg>',
  echange: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/></svg>', loupe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.200"/><path d="M15.200 15.200 21 21"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>', moins: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>'
};
U.sources = function(ks){ var l = ks.map(U.src).filter(Boolean); return l.length ? '<details class="plis sources" data-x="sources"><summary>Sources</summary><ul>' + l.map(function(s){ return "<li>" + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.ref) + "</a>" : esc(s.ref)) + "</li>"; }).join("") + "</ul></details>" : ""; };

/* ---------- Carte du corps ----------
   Une image graphite, la même en rouge, et le numéro du muscle de chaque pixel : allumer un muscle, c'est laisser passer le rouge à cet endroit. */
var ID = {}, PROF = {}; "petit_pectoral sous_scapulaire sus_epineux transverse oblique_interne coracobrachial vaste_intermediaire bf_court petit_fessier piriforme pelvi_trochanteriens ilio_psoas tibial_posterieur poplite multifides carre_lombes splenius elevateur_scapula supinateur court_adducteur diaphragme".split(" ").forEach(function(x){ PROF[x] = 1; });
function ident(vue, c, ok){
  var k = vue + "-" + c + U.suf(); if (ID[k]){ ok(ID[k]); return; }
  var C = U.femme() && A.CARTEF || A.CARTE, im = new Image();
  im.onload = function(){ var cv = document.createElement("canvas"); cv.width = C.W; cv.height = C.H; var x = cv.getContext("2d", {willReadFrequently: true}); x.drawImage(im, 0, 0); var d = x.getImageData(0, 0, C.W, C.H).data, o = new Uint8Array(C.W * C.H); for (var i = 0; i < o.length; i++) o[i] = d[i * 4]; ID[k] = o; ok(o); };
  im.src = C.im[vue + "-" + c];
}
U.Carte = function(host, o){
  var C = A.CARTE, vue = o.vue || "face", c = o.couche || 1, etat = {}, rouge = new Image(), n = 0;
  var el = U.el('<div class="carte"><img alt="' + (vue === "dos" ? "Corps de dos" : "Corps de face") + '" width="' + C.W + '" height="' + C.H + '" decoding="async"><canvas width="' + C.W + '" height="' + C.H + '" aria-hidden="true"></canvas></div>'), img = el.firstChild, cv = el.querySelector("canvas"), x = cv.getContext("2d"), tmp = document.createElement("canvas"); tmp.width = C.W; tmp.height = C.H;
  host.appendChild(el);
  function charger(){ var b = "img/carte/" + vue + U.suf() + "-" + c; img.src = b + ".webp"; rouge = new Image(); rouge.onload = dessiner; rouge.src = b + "r.webp"; }
  function dessiner(){
    var moi = ++n; if (!rouge.complete || !rouge.naturalWidth) return;
    ident(vue, c, function(ids){
      if (moi !== n) return; var t = tmp.getContext("2d"), d = t.createImageData(C.W, C.H), al = new Uint8Array(256), any = false;
      /* En surface, un pixel porte le premier muscle de sa forme : les muscles de la même forme s'allument ensemble. */
      C.ids.forEach(function(id, i){ if (!etat[id]) return; var v = Math.round(etat[id] * 255), L = [id]; if (c === 1){ var g = A.Schema.DE[id]; if (!g || PROF[id]) return; L = C.cel[g] || []; } L.forEach(function(q){ var k = C.ids.indexOf(q) + 1; al[k] = Math.max(al[k], v); }); any = true; });
      x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, C.W, C.H); if (!any) return;
      for (var i = 0; i < ids.length; i++) if (al[ids[i]]) d.data[i * 4 + 3] = al[ids[i]];
      t.putImageData(d, 0, 0); x.drawImage(rouge, 0, 0); x.globalCompositeOperation = "destination-in"; x.drawImage(tmp, 0, 0); x.globalCompositeOperation = "source-over";
      if (!U.calme() && cv.animate) cv.animate([{opacity: .15}, {opacity: 1}], {duration: 320, easing: "ease-out"});
    });
  }
  function pos(e){ var r = img.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / (r.width || 1))), Math.max(0, Math.min(1, (e.clientY - r.top) / (r.height || 1)))]; }
  if (o.glisser && o.toucherPoint){
    var ten = null;
    el.addEventListener("pointerdown", function(e){
      if (e.button) return; ten = e.pointerId; el.classList.add("glisse");
      try { el.setPointerCapture(e.pointerId); } catch (er){}
      o.toucherPoint(pos(e), vue, false);
    });
    el.addEventListener("pointermove", function(e){
      if (ten !== e.pointerId) return;
      o.toucherPoint(pos(e), vue, false);
    });
    var lacher = function(e){
      if (ten !== e.pointerId) return; ten = null; el.classList.remove("glisse");
      o.toucherPoint(pos(e), vue, true);
    };
    el.addEventListener("pointerup", lacher);
    el.addEventListener("pointercancel", function(e){ if (ten === e.pointerId){ ten = null; el.classList.remove("glisse"); if (o.finGlisser) o.finGlisser(); } });
  } else {
    el.addEventListener("click", function(e){
      var p = pos(e); if (o.toucherPoint){ o.toucherPoint(p, vue, true); return; } if (!o.toucher) return;
      ident(vue, c, function(ids){ var X = p[0] * C.W, Y = p[1] * C.H, best = 0, bd = 1e9, R = 26; for (var j = -R; j <= R; j += 2) for (var i = -R; i <= R; i += 2){ var a = Math.round(X + i), b = Math.round(Y + j); if (a < 0 || b < 0 || a >= C.W || b >= C.H) continue; var v = ids[b * C.W + a]; if (v && v < 255 && U.groupeDe[C.ids[v - 1]]){ var dd = i * i + j * j; if (dd < bd){ bd = dd; best = v; } } } if (best) o.toucher(C.ids[best - 1], vue); });
    });
  }
  charger();
  return {el: el, allumer: function(e){ etat = e || {}; dessiner(); }, vue: function(v, co){ vue = v; if (co) c = co; charger(); }, laVue: function(){ return vue; }};
};

/* ---------- Ce qui s'ouvre par-dessus la page, et le bouton retour ----------
   Fiche, sommaire, recherche, guide, choix : à l'ouverture, une seule entrée d'historique est posée, quel que soit leur nombre. Le retour du navigateur ferme alors
   ce qui est au-dessus au lieu de quitter la page ; fermer à la main retire l'entrée. Naviguer depuis une couche passe par A.vers (atlas.js), qui réutilise l'entrée. */
var CO = [], posee = false, sauter = 0;
function poser(){ if (posee) return; try { history.pushState({couche: 1}, "", location.href); posee = true; } catch (e){} }
U.ouvreCouche = function(id, fermer){ CO = CO.filter(function(c){ return c.id !== id; }); CO.push({id: id, f: fermer}); poser(); };
U.fermeCouche = function(id){ var n = CO.length; CO = CO.filter(function(c){ return c.id !== id; }); if (n === CO.length) return; setTimeout(function(){ if (posee && !CO.length){ posee = false; sauter++; history.back(); } }, 0); };
/* Rend vrai si le retour a servi à fermer (ou à retirer une entrée) : la page ne bouge pas. */
U.retourCouche = function(){ if (sauter){ sauter--; return true; } if (!posee) return false; posee = false; var c = CO.pop(); if (!c) return false; c.f(); if (CO.length) setTimeout(poser, 0); return true; };
U.couche = function(v){ if (v === false) posee = false; return posee; };
U.reposer = function(){ if (CO.length) poser(); };

/* ---------- Feuille : panneau à droite sur ordinateur, tiroir en bas sur téléphone ---------- */
var F = U.$("#feuille"), V = U.$("#voile"), avantFocus = null, surFin = null;
U.feuille = function(html, o){
  o = o || {}; avantFocus = avantFocus || document.activeElement; surFin = o.fin || null;
  F.innerHTML = '<div class="f-poignee" aria-hidden="true"><i></i></div><button type="button" class="f-x" >Fermer</button><div class="f-corps">' + html + "</div>";
  U.ouvreCouche("feuille", U.fermer); F.className = o.cls || ""; F.hidden = false; V.hidden = !!o.sansVoile; void F.offsetWidth; F.classList.add("ouverte"); V.classList.add("ouverte"); F.setAttribute("aria-label", o.titre || "Fiche"); F.scrollTop = 0;
  if (!o.sansFocus){ F.tabIndex = -1; F.focus({preventScroll: true}); } return U.$(".f-corps", F);
};
U.feuilleOuverte = function(){ return !F.hidden && F.classList.contains("ouverte"); };
U.fermer = function(){
  if (F.hidden) return; U.fermeCouche("feuille"); F.classList.remove("ouverte"); V.classList.remove("ouverte"); var f = surFin; surFin = null; if (f) f();
  setTimeout(function(){ if (!F.classList.contains("ouverte")){ F.hidden = true; V.hidden = true; F.innerHTML = ""; } }, U.calme() ? 0 : 340);
  if (avantFocus && avantFocus.focus && document.contains(avantFocus)) avantFocus.focus({preventScroll: true}); avantFocus = null;
};
V.addEventListener("click", U.fermer);
F.addEventListener("click", function(e){ if (e.target.closest(".f-x")) U.fermer(); });
/* Tirer la feuille vers le bas la ferme. */
(function(){ var y0 = null, dy = 0;
  F.addEventListener("touchstart", function(e){ if (!U.tel() || F.querySelector(".f-corps").scrollTop > 0 && !e.target.closest(".f-poignee")) return; y0 = e.touches[0].clientY; dy = 0; }, {passive: true});
  F.addEventListener("touchmove", function(e){ if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy > 0 && F.querySelector(".f-corps").scrollTop <= 0){ F.style.transition = "none"; F.style.transform = "translateY(" + dy + "px)"; } }, {passive: true});
  var fin = function(){ if (y0 == null) return; y0 = null; F.style.transition = ""; F.style.transform = ""; if (dy > 110) U.fermer(); };
  F.addEventListener("touchend", fin); F.addEventListener("touchcancel", fin);
})();
U.dire = function(t){ U.$("#annonce").textContent = t; };
U.toast = function(t){ var e = U.el('<div class="toast">' + esc(t) + "</div>"); document.body.appendChild(e); setTimeout(function(){ e.classList.add("part"); setTimeout(function(){ e.remove(); }, 300); }, 1900); };

/* ---------- Fiche d'un muscle ---------- */
U.ficheMuscle = function(id, o){
  var m = U.M[id]; if (!m) return; o = o || {};
  var r = U.exosPour([id]), g = U.groupeDe[id], pains = A.DOULEURS.filter(function(d){ return d.muscles.indexOf(id) >= 0 && d.types[0] !== "courbature"; }).slice(0, 4);
  var c = U.feuille('<p class="sur">' + esc(m.grp) + '</p><h2>' + esc(m.fr) + '</h2><p class="latin">' + esc(m.la) + '</p>' +
    '<div class="fm-corps"></div><p class="gros">' + esc(m.util) + "</p>" +
    (r.un.length ? '<h3>En premier dans</h3><div class="bande">' + r.un.slice(0, 8).map(function(x){ return A.tuileExo(x.e); }).join("") + "</div>" : "") +
    (r.aussi.length ? '<h3>En renfort dans</h3><div class="bande">' + r.aussi.slice(0, 8).map(function(x){ return A.tuileExo(x.e); }).join("") + "</div>" : "") +
    '<h3>Son travail</h3><ul class="actions">' + m.act.map(function(a){ return "<li><b>" + esc(a[1]) + "</b> " + esc(a[0]) + "</li>"; }).join("") + "</ul>" +
    '<dl class="attaches"><div data-x="origine"><dt>Origine</dt><dd>' + esc(m.o) + '</dd></div><div data-x="insertion"><dt>Insertion</dt><dd>' + esc(m.i) + '</dd></div>' + (m.et ? '<div data-x="etirement"><dt>Étiré quand</dt><dd>' + esc(m.et) + "</dd></div>" : "") + '<div data-x="nerf"><dt>Nerf</dt><dd>' + esc(m.n) + "</dd></div></dl>" +
    (m.hyp ? '<details class="plis"><summary>Le faire grossir</summary><p>' + esc(m.hyp) + "</p></details>" : "") + (m.endu ? '<details class="plis"><summary>En endurance</summary><p>' + esc(m.endu) + "</p></details>" : "") +
    (pains.length ? '<h3>En cas de douleur</h3><div class="lns">' + pains.map(function(d){ return '<a href="#douleur-' + U.lien(d.id) + '">' + esc(d.nom) + "</a>"; }).join("") + "</div>" : ""), {titre: m.fr, sansVoile: o.sansVoile, fin: o.fin, cls: o.cls});
  var h = U.$(".fm-corps", c), e = {}; e[id] = 1;
  if (!PROF[id]) ["face", "dos"].forEach(function(v){ U.Carte(h, {vue: v}).allumer(e); });
  /* Un muscle profond n'apparaît pas en surface : on passe à la couche du dessous. */
  if (PROF[id]){ h.innerHTML = ""; ["face", "dos"].forEach(function(v){ U.Carte(h, {vue: v, couche: 2}).allumer(e); }); h.classList.add("dessous"); }
};
})();
