/* Douleurs : l'endroit (visée maintenue-glissée + ‹ Zone ›), la temporalité, la sensation, puis le déclencheur (exo, stabilisateur ou quotidien) ;
   tri pondéré sans impasse, rôle des muscles stabilisateurs profonds et solidité des preuves sur 3 traits. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc, DL = A.DOULEURS;
/* Zones : nom, puis [vue, x, y, rayon x, rayon y] en fractions de la carte ; m : la même de l'autre côté. */
var Z = {
  nuque: ["Nuque", [["dos", .5, .142, .06, .035]]], trapeze: ["Haut du trapèze", [["dos", .40, .180, .07, .022, 1], ["face", .39, .180, .06, .018, 1]]], haut_dos: ["Entre les omoplates", [["dos", .5, .262, .10, .06]]],
  epaule_avant: ["Épaule, devant", [["face", .315, .212, .05, .028, 1]]], epaule_cote: ["Épaule, côté", [["face", .255, .225, .035, .035, 1], ["dos", .255, .222, .035, .035, 1]]], epaule_arriere: ["Épaule, derrière", [["dos", .312, .222, .05, .03, 1]]],
  pectoral: ["Poitrine", [["face", .41, .248, .10, .045, 1]]], cotes: ["Côtes", [["face", .372, .345, .05, .05, 1], ["dos", .375, .345, .05, .05, 1]]],
  biceps: ["Avant du bras", [["face", .258, .292, .04, .042, 1]]], triceps: ["Arrière du bras", [["dos", .258, .290, .04, .042, 1]]],
  coude_int: ["Coude, dedans", [["face", .243, .350, .022, .022, 1]]], coude_ext: ["Coude, dehors", [["face", .182, .352, .022, .022, 1]]], coude_arriere: ["Pointe du coude", [["dos", .205, .355, .032, .022, 1]]],
  avant_bras: ["Avant-bras", [["face", .163, .408, .045, .04, 1], ["dos", .163, .408, .045, .04, 1]]], poignet: ["Poignet", [["face", .125, .470, .035, .018, 1], ["dos", .125, .470, .035, .018, 1]]], main: ["Main", [["face", .10, .518, .05, .032, 1], ["dos", .10, .518, .05, .032, 1]]],
  abdomen: ["Ventre", [["face", .5, .385, .10, .075]]], aine: ["Aine", [["face", .418, .497, .045, .03, 1]]], bas_dos: ["Bas du dos", [["dos", .5, .392, .10, .045]]], hanche_cote: ["Hanche, côté", [["face", .338, .478, .03, .035, 1], ["dos", .338, .478, .03, .035, 1]]], fesse: ["Fesse", [["dos", .415, .490, .07, .045, 1]]],
  cuisse_avant: ["Cuisse, devant", [["face", .388, .600, .055, .07, 1]]], cuisse_int: ["Cuisse, dedans", [["face", .463, .575, .025, .05, 1]]], cuisse_arriere: ["Cuisse, derrière", [["dos", .392, .620, .06, .075, 1]]],
  genou_avant: ["Genou, devant", [["face", .418, .735, .032, .022, 1]]], genou_int: ["Genou, dedans", [["face", .462, .745, .018, .02, 1]]], genou_ext: ["Genou, dehors", [["face", .372, .742, .018, .022, 1]]], genou_arriere: ["Creux du genou", [["dos", .405, .725, .04, .022, 1]]],
  tibia: ["Tibia", [["face", .408, .845, .03, .06, 1]]], mollet: ["Mollet", [["dos", .392, .805, .05, .05, 1]]], achille: ["Tendon d'Achille", [["dos", .405, .905, .025, .03, 1]]], cheville: ["Cheville", [["face", .400, .943, .035, .016, 1], ["dos", .40, .943, .035, .014, 1]]], pied: ["Pied", [["face", .372, .970, .05, .014, 1], ["dos", .372, .972, .05, .012, 1]]]
};
var ZK = Object.keys(Z);
/* Zones fréquentes en salle : accès 1-tap mobile & ordinateur (pré-coche « Pendant le geste »). */
var QUICK_Z = [["epaule_avant", "Épaule devant"], ["bas_dos", "Bas du dos"], ["nuque", "Nuque"], ["coude_ext", "Coude"], ["genou_avant", "Genou"]];
/* Étape 2 : la temporalité d'abord (sépare pré-séance à froid, effort direct, post-séance 24-72 h et repos/nuit). */
var QUAND = [
  ["pendant", "Pendant le geste", "Sous la barre ou en courant"],
  ["froid", "À froid, au départ", "Puis s'atténue en chauffant"],
  ["apres", "Après la séance", "Le soir ou 24 à 72 h après"],
  ["repos", "Même au repos", "Constant ou réveille la nuit"]
];
/* Contextes déclencheurs hors-salle, proposés selon la région choisie. */
var CTX = {
  appui_tete_apnee: ["Tête appuyée / apnée", ["nuque", "trapeze"]],
  sac_port: ["Sac à dos / charge portée", ["nuque", "trapeze", "haut_dos", "bas_dos", "epaule_avant", "epaule_cote", "epaule_arriere", "main", "pied"]],
  assis: ["Position assise", ["nuque", "haut_dos", "bas_dos", "fesse", "hanche_cote", "genou_avant", "coude_int"]],
  nuit_couche: ["La nuit / couché dessus", ["epaule_avant", "epaule_cote", "epaule_arriere", "hanche_cote", "bas_dos", "poignet", "main", "coude_int", "nuque"]],
  premiers_pas: ["Premiers pas au réveil", ["pied", "achille", "cheville", "tibia"]],
  descente: ["Descente / escaliers", ["genou_avant", "genou_ext", "genou_int", "cheville", "fesse", "cuisse_avant"]],
  respiration: ["Inspiration profonde / toux", ["pectoral", "cotes", "haut_dos", "abdomen"]]
};
/* Chaque type porte la forme de la douleur dans le temps : trente traits fins, leur hauteur est l'intensité (schéma). */
function bosse(x, c, l){ return Math.exp(-Math.pow((x - c) / l, 2)); }
var T = [
  ["pincement", "Ça pince", "Une pointe vive, à un angle précis", function(x){ return .08 + .92 * bosse(x, .6, .07); }],
  ["raideur", "C'est raide", "Au début, puis ça cède en chauffant", function(x){ return .12 + .82 * Math.pow(1 - x, 1.5); }],
  ["sourde", "C'est sourd", "Un fond continu, pesant", function(){ return .46; }],
  ["brulure", "Ça brûle", "Monte pendant l'effort", function(x){ return .1 + .85 * Math.pow(Math.sin(Math.min(1, x * 1.05) * Math.PI), 2); }],
  ["courbature", "Courbatures", "Un à trois jours après", function(x){ return .08 + .8 * bosse(x, .72, .2); }],
  ["decharge", "Décharge", "Fourmillements, engourdissement", function(x, i){ return i % 5 === 2 ? 1 : i % 5 === 3 ? .5 : .1; }],
  ["claquement", "Ça a claqué", "D'un coup, avec bleu ou perte de force", function(x, i){ return i < 11 ? .07 : i === 11 ? 1 : .34 + .4 * Math.exp(-(i - 11) / 5); }],
  ["craquement", "Ça craque", "Un bruit, sans douleur vive", function(){ return .07; }]
];
function forme(t){ var h = "", n = 30; for (var i = 0; i < n; i++) h += '<i style="--h:' + t[3](i / (n - 1), i).toFixed(2) + ";--i:" + i + '"></i>'; return '<span class="fo" aria-hidden="true">' + h + "</span>"; }
var mem = {z: null, q: null, t: null, e: null, c: null, v: "face", p: null, ouv: null};

function exoStabilise(exoId, muscles){
  var ex = A.EXOS[exoId] || (A.ENDU && A.ENDU[exoId]); if (!ex || !ex.m || !muscles) return false;
  return muscles.some(function(m){ return ex.m[m] === "T"; });
}
/* Tri pondéré par pertinence : causes évidentes en tête, pistes faibles repliées, urgences strictement ciblées. */
function pistes(){
  DL = A.DOULEURS;
  if (!mem.z) return [];
  var L = DL.filter(function(d){ return d.zones.indexOf(mem.z) >= 0; }).map(function(d){
    var zIdx = d.zones.indexOf(mem.z);
    var s = d.freq * 1.15 + (zIdx === 0 ? 1.4 : (d.zones.length >= 5 ? -0.5 : 0));
    var exact = true, qMiss = false, eHit = false, stab = false;
    if (mem.q){
      var qIdx = (d.quand || []).indexOf(mem.q);
      if (qIdx >= 0) s += 3.0 + (qIdx === 0 ? 0.4 : 0);
      else {
        qMiss = true; s -= 3.6;
        if (d.types[0] === "courbature" && (mem.q === "pendant" || mem.q === "froid")) s -= 3.0;
        if (mem.q === "apres" && d.types[0] === "claquement") s -= 3.0;
      }
    }
    if (mem.t){
      var it = d.types.indexOf(mem.t);
      if (it >= 0) s += 5.2 - it * 0.6;
      else { exact = false; s -= 5.5; }
    }
    if (mem.e){
      var eIdx = d.exos.indexOf(mem.e);
      if (eIdx >= 0){ eHit = true; s += 5.0 + (eIdx === 0 ? 1.0 : eIdx <= 2 ? 0.4 : 0); }
      else if (d.stabilisateur && exoStabilise(mem.e, d.stabilisateur.muscles)){ stab = true; s += 1.8; }
      else if (exoStabilise(mem.e, d.muscles)){ stab = true; s += 0.8; }
      else s -= 2.8;
    }
    if (mem.c){
      if ((d.ctx || []).indexOf(mem.c) >= 0) s += 3.6;
      else s -= 1.0;
    }
    var tOk = !mem.t || d.types.indexOf(mem.t) >= 0;
    var qOk = !mem.q || (d.quand || []).indexOf(mem.q) >= 0;
    var eOk = !mem.e || !d.exos.length || d.exos.indexOf(mem.e) >= 0;
    var cOk = !!(mem.c && (d.ctx || []).indexOf(mem.c) >= 0);
    var redFlag = d.urgent && tOk && qOk && eOk && (
      (mem.t === "claquement" && d.types.indexOf("claquement") >= 0) ||
      (mem.t === "decharge" && d.types.indexOf("decharge") >= 0) ||
      (cOk && (mem.c === "appui_tete_apnee" || mem.c === "respiration")) ||
      (mem.q === "repos" && (d.quand || []).indexOf("repos") >= 0 && (!d.exos.length || (mem.e && d.exos.indexOf(mem.e) >= 0) || d.id === "douleur_thoracique_urgente" || d.id === "alerte_cou" || d.id === "alerte_haut_dos"))
    );
    if (redFlag) s += 4.0;
    return {d: d, s: s, exact: exact, qMiss: qMiss, eHit: eHit, stab: stab, redFlag: redFlag};
  }).sort(function(a, b){ return (b.s - a.s) || (b.eHit - a.eHit) || (b.d.freq - a.d.freq); });
  var strict = L.filter(function(x){ return x.exact || x.d.urgent; });
  return strict.some(function(x){ return !x.d.urgent; }) ? strict : L;
}

var FQ = {3: "Très courant", 2: "Courant", 1: "Plus rare"};
A.PageDouleurs = function(h, arg){
  DL = A.DOULEURS;
  if (arg && /^zone_/.test(arg) && Z[arg.slice(5)]){ mem = {z: arg.slice(5), q: null, t: null, e: null, c: null, v: Z[arg.slice(5)][1][0][0], p: null, ouv: null}; arg = null; }
  if (arg){ var d0 = DL.filter(function(d){ return d.id === arg; })[0]; if (d0){ mem.z = d0.zones[0]; mem.q = null; mem.t = d0.types[0]; mem.e = null; mem.c = null; mem.ouv = d0.id; mem.v = Z[mem.z][1][0][0]; mem.p = null; } }
  h.innerHTML = '<div class="p p-douleurs"><div class="do-g">' + U.affiche("Où ça|fait mal ?", {b: "h1", max: 88}) + '<div class="do-carte" data-x="do-carte"></div><p class="eti do-e"><span class="consigne">Maintenir et glisser sur l\'endroit</span><button type="button" class="tourner" data-x="tourner"><span></span></button></p></div><div class="do-d"><a class="urg" data-x="alerte" href="tel:15"><span class="vn"><b>15</b></span><i class="fil"></i><span><b>Douleur dans la poitrine, souffle court, malaise ?</b><small><u>Appeler le 15 ou le 112</u>, tout de suite.</small></span></a><section class="et et1" data-x="do-zone"></section><section class="et et-q" data-x="do-quand"></section><section class="et et2" data-x="do-type"></section><section class="et et3" data-x="do-exo"></section><section class="et res" data-x="do-pistes" aria-live="polite"></section></div></div>';
  var ca = U.$(".do-carte", h), badge = U.el('<span class="foyer-nom" hidden></span>'), blob = U.el('<i class="foyer" hidden><b></b><b></b><b></b></i>');
  var K = U.Carte(ca, {vue: mem.v, glisser: true, toucherPoint: function(p, v, fin){ zoneA(p, v, fin); }, finGlisser: function(){ badge.hidden = true; }});
  blob.appendChild(badge); K.el.appendChild(blob); K.el.classList.add("vise");
  var e1 = U.$(".et1", h), eq = U.$(".et-q", h), e2 = U.$(".et2", h), e3 = U.$(".et3", h), rs = U.$(".res", h), bt = U.$(".tourner", h);

  function plusProche(p, v){
    var best = null, bd = 9;
    ZK.forEach(function(k){ Z[k][1].forEach(function(a){ if (a[0] !== v) return; [0, 1].forEach(function(m){ if (m && !a[5]) return; var x = m ? 1 - a[1] : a[1], dx = (p[0] - x) / a[3], dy = (p[1] - a[2]) / a[4], dd = Math.hypot(dx, dy); if (dd < bd){ bd = dd; best = {k: k, x: x, y: a[2], rx: a[3], dd: dd}; } }); }); });
    return best && bd <= 4.4 ? best : null;
  }
  function zoneA(p, v, fin){
    var best = plusProche(p, v);
    if (!best){ if (fin) badge.hidden = true; return; }
    var ch = mem.z !== best.k;
    mem.z = best.k;
    mem.p = {x: Math.abs(p[0] - best.x) < best.rx ? p[0] : best.x, y: best.dd < 1 ? p[1] : best.y, v: v};
    if (!fin){
      badge.textContent = Z[best.k][0]; badge.hidden = false;
      U.$(".consigne", h).textContent = Z[best.k][0]; foyer();
      return;
    }
    badge.hidden = true;
    if (ch){ mem.q = null; mem.t = null; mem.e = null; mem.c = null; mem.ouv = null; }
    tout(); avancer(eq);
  }
  function choisirZone(k, sansScroll, qDef){
    if (!Z[k]) return; var a = Z[k][1][0];
    mem.z = k; mem.q = qDef || null; mem.t = null; mem.e = null; mem.c = null; mem.ouv = null; mem.p = {x: a[1], y: a[2], v: a[0]};
    if (mem.v !== a[0]){ mem.v = a[0]; K.vue(mem.v); }
    tout(); if (!sansScroll) avancer(qDef ? e2 : eq);
  }
  function avancer(el){ if (U.tel() && el && !el.hidden) setTimeout(function(){ var y = el.getBoundingClientRect().top + window.scrollY - 76; window.scrollTo({top: y, behavior: U.calme() ? "auto" : "smooth"}); }, 240); }
  function foyer(){
    if (!mem.z){ blob.hidden = true; return; } var a = Z[mem.z][1].filter(function(q){ return q[0] === mem.v; })[0]; if (!a){ blob.hidden = true; return; }
    var p = mem.p && mem.p.v === mem.v ? mem.p : {x: a[1], y: a[2]}; blob.hidden = false; blob.style.left = p.x * 100 + "%"; blob.style.top = p.y * 100 + "%"; blob.style.setProperty("--r", Math.max(.09, Math.max(a[3], a[4]) * 2.2) * 100 + "%"); blob.dataset.t = mem.t || "";
  }
  function sourcesFiche(d){
    var hSrc = "";
    if (d.srcKeys && d.srcKeys.length) hSrc += U.sources(d.srcKeys);
    if (d.src && d.src.length && (!d.srcKeys || !d.srcKeys.length)){
      hSrc += '<p class="petit src">Source : ' + d.src.map(function(s){ return '<a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.t) + "</a>"; }).join(" ; ") + "</p>";
    }
    return hSrc;
  }
  function carte(x, i){
    var d = x.d, ou = mem.ouv ? mem.ouv === d.id : i === 0 && !!(mem.t || mem.q || mem.e || mem.c);
    var lie = mem.e ? (d.exos.indexOf(mem.e) >= 0 ? ", lié à cet exo" : x.stab ? ", stabilisateur sollicité sur cet exo" : "") : "";
    var st = d.stabilisateur;
    var stabHtml = st ? '<div class="stabilisateur"><h4>Rôle des muscles stabilisateurs</h4><p>' + esc(st.texte) + '</p><div class="mots">' +
      (st.muscles || []).filter(function(m){ return U.M[m]; }).slice(0, 3).map(function(m){ return '<a href="#muscle-' + U.lien(m) + '">' + esc(U.M[m].fr) + "</a>"; }).join("") +
      (st.exos || []).filter(function(id){ return A.EXOS[id]; }).slice(0, 2).map(function(id){ return '<a href="#exo-' + U.lien(id) + '">Renforcer : ' + esc(A.EXOS[id].n) + "</a>"; }).join("") +
      "</div></div>" : "";
    return '<details class="piste' + (d.urgent ? " urgente" : "") + '" id="piste-' + d.id + '"' + (ou ? " open" : "") + ' style="--i:' + i + '"><summary><span class="fq eti"><span>' + (d.urgent ? "Avis médical rapide" : FQ[d.freq]) + lie + "</span>" + (d.urgent ? "" : A.G.peigne(3, d.freq, {c: "niv"})) + "</span><b>" + esc(d.nom) + "</b><em>" + esc(d.med) + '</em></summary><div class="pi"><p class="gros">' + esc(d.sent) + "</p><h4>Ce qui se passe</h4><p>" + esc(d.pourquoi) + "</p>" +
      stabHtml +
      (d.exos.length && d.exoPourquoi ? "<h4>Pourquoi ce geste</h4><p>" + esc(d.exoPourquoi) + "</p>" : "") +
      (d.changer.length ? '<h4>Quoi changer</h4><ul class="oui">' + d.changer.map(function(c){ return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" : "") +
      (d.delai ? "<h4>Combien de temps</h4><p>" + esc(d.delai) + "</p>" : "") +
      '<h4>Quand consulter</h4><p class="consulter">' + esc(d.consulter) + "</p>" +
      (d.muscles.length ? '<div class="lns">' + d.muscles.slice(0, 3).filter(function(m){ return U.M[m]; }).map(function(m){ return '<a href="#muscle-' + U.lien(m) + '">' + esc(U.nomComplet ? U.nomComplet(m) : U.M[m].fr) + "</a>"; }).join("") + "</div>" : "") +
      U.preuve(d.ev) + sourcesFiche(d) + "</div></details>";
  }
  function tout(){
    U.$("span", bt).textContent = mem.v === "face" ? "Voir de dos" : "Voir de face";
    U.$(".consigne", h).textContent = mem.z ? Z[mem.z][0] : "Maintenir et glisser sur l'endroit";
    foyer();
    function maj(x){ return esc(x.charAt(0).toUpperCase() + x.slice(1)); }
    e1.innerHTML = '<p class="eti"><span>1. L\'endroit</span><span>' + (mem.z ? "Glisser ou ‹ › pour ajuster" : "Accès rapide en salle") + '</span></p>' +
      '<div class="do-quick" role="group" aria-label="Zones fréquentes en pleine séance">' + QUICK_Z.map(function(q){ return '<button type="button" data-qz="' + q[0] + '" aria-pressed="' + (mem.z === q[0]) + '">' + esc(q[1]) + "</button>"; }).join("") + "</div>" +
      '<div class="z-ctrl" data-x="do-zone"><button type="button" class="dep" data-l="z" aria-haspopup="listbox">' + (mem.z ? maj(Z[mem.z][0]) : "Toutes les zones (32)") + "</button></div>" + (mem.z || U.tel() ? "" : '<div class="do-zones">' + ZK.map(function(k){ return '<button type="button" data-z="' + k + '">' + esc(Z[k][0]) + "</button>"; }).join("") + "</div>");
    if (mem.z && A.Curseur && A.Curseur.chiffre){
      A.Curseur.chiffre(U.$(".z-ctrl", e1), function(){ return ZK.indexOf(mem.z); }, function(idx){
        var n = (idx % ZK.length + ZK.length) % ZK.length; if (ZK[n] !== mem.z) choisirZone(ZK[n], true);
      }, 28, {prec: "Zone précédente", suiv: "Zone voisine"});
    }
    eq.hidden = e2.hidden = e3.hidden = rs.hidden = !mem.z;
    if (!mem.z) return;

    /* Étape 2 : Temporalité */
    eq.innerHTML = '<p class="eti"><span>2. Quand ça apparaît</span><span>Optionnel</span></p><div class="quand-l">' + QUAND.map(function(q){
      return '<button type="button" data-q="' + q[0] + '" aria-pressed="' + (mem.q === q[0]) + '"><b>' + esc(q[1]) + "</b><small>" + esc(q[2]) + "</small></button>";
    }).join("") + "</div>";

    /* Étape 3 : Sensation (aucun bouton masqué) */
    var DZ = DL.filter(function(d){ return d.zones.indexOf(mem.z) >= 0; });
    e2.classList.toggle("choisi", !!mem.t);
    e2.innerHTML = '<p class="eti do-t"><span>3. La sensation</span><span>Allure dans le temps</span></p><div class="types">' + T.map(function(t){
      var n = DZ.some(function(d){ return d.types.indexOf(t[0]) >= 0; });
      return '<button type="button" data-t="' + t[0] + '" aria-pressed="' + (t[0] === mem.t) + '"' + (n ? "" : ' title="Plus rare à cet endroit"') + ">" + forme(t) + "<span><b>" + esc(t[1]) + "</b><small>" + esc(t[2]) + "</small></span></button>";
    }).join("") + "</div>";

    /* Étape 4 : Déclencheur (exos muscu + cardio ENDU + exos où un muscle local est stabilisateur T + contexte quotidien) */
    var ex = {}, musZone = {};
    DZ.forEach(function(d){
      (d.muscles || []).forEach(function(m){ musZone[m] = 1; });
      if (d.stabilisateur) (d.stabilisateur.muscles || []).forEach(function(m){ musZone[m] = 1; });
      if (!mem.t || d.types.indexOf(mem.t) >= 0) d.exos.forEach(function(x, idx){ ex[x] = (ex[x] || 0) + d.freq * 2 + (idx === 0 ? 3 : 0); });
    });
    var mIds = Object.keys(musZone);
    Object.keys(A.EXOS).concat(Object.keys(A.ENDU || {})).forEach(function(k){
      if (!ex[k] && exoStabilise(k, mIds)) ex[k] = 1.5;
    });
    var L = Object.keys(ex).filter(function(x){ return A.EXOS[x] || (A.ENDU && A.ENDU[x]); }).sort(function(a, b){ return (ex[b] - ex[a]) || (U.estFav(b) - U.estFav(a)); }).slice(0, 22);
    var ctxKeys = Object.keys(CTX).filter(function(k){ return CTX[k][1].indexOf(mem.z) >= 0; });
    e3.hidden = !L.length && !ctxKeys.length;
    e3.innerHTML = '<p class="eti"><span>4. Qu\'est-ce qui la réveille ?</span><span>Exo ou quotidien</span></p>' +
      (L.length ? '<div class="bande choix">' + L.map(function(k){ var x = A.EXOS[k] || A.ENDU[k]; return '<button type="button" class="tu" data-e="' + k + '" aria-pressed="' + (k === mem.e) + '">' + (x.hors3d || x.endu ? "" : U.geste(k)) + "<b>" + esc(x.n) + "</b></button>"; }).join("") + "</div>" : "") +
      (ctxKeys.length ? '<div class="ctx-l">' + ctxKeys.map(function(k){ return '<button type="button" data-c="' + k + '" aria-pressed="' + (k === mem.c) + '">' + esc(CTX[k][0]) + "</button>"; }).join("") + "</div>" : "");

    /* Résultats triés par pertinence : causes évidentes en tête (1 à 4), pistes secondaires repliées */
    rs.hidden = false;
    var P = pistes(), urHaut = P.filter(function(x){ return x.d.urgent && x.redFlag; }), n = P.filter(function(x){ return !x.d.urgent; }), urBas = P.filter(function(x){ return x.d.urgent && !x.redFlag; });
    var hasFilter = !!(mem.q || mem.t || mem.e || mem.c), maxTop = hasFilter ? 3 : 4, topScore = n.length ? n[0].s : 0, topList = [], autres = [];
    n.forEach(function(x, idx){
      var inTop = (idx === 0) || (mem.ouv === x.d.id) || (idx < maxTop && x.exact && !x.qMiss && (!mem.e || x.eHit || (x.stab && idx < 2)) && x.s >= topScore - (hasFilter ? 3.2 : 2.6)) || (hasFilter && idx === 3 && x.exact && !x.qMiss && x.eHit && x.s >= topScore - 1.5);
      if (inTop) topList.push(x); else autres.push(x);
    });
    var al = {}, top = urHaut[0] || topList[0];
    if (top){
      (top.d.muscles || []).forEach(function(m){ al[m] = .6; });
      if (top.d.stabilisateur) (top.d.stabilisateur.muscles || []).forEach(function(m){ al[m] = Math.max(al[m] || 0, .4); });
    }
    K.allumer(mem.t || mem.q || mem.e ? al : {});
    rs.innerHTML = U.affiche("Ce que ça|peut être.", {max: 72, c: "av"}) +
      urHaut.map(function(x, i){ return carte(x, i); }).join("") +
      topList.map(function(x, i){ return carte(x, urHaut.length + i); }).join("") +
      (autres.length ? '<details class="plis autres-pistes"><summary>Autres pistes moins probables (' + autres.length + ")</summary>" + autres.map(function(x, i){ return carte(x, 10 + i); }).join("") + "</details>" : "") +
      (urBas.length ? (urBas.length > 2 && !hasFilter ? '<details class="plis autres-pistes"><summary>À écarter, même si c\'est plus rare (' + urBas.length + ")</summary>" + urBas.map(function(x, i){ return carte(x, 20 + i); }).join("") + "</details>" : '<h3 class="ecarter">À écarter, même si c\'est plus rare</h3>' + urBas.map(function(x, i){ return carte(x, urHaut.length + topList.length + i); }).join("")) : "") +
      '<p class="petit">Repères d\'information, pas un diagnostic médical. Une douleur qui dure plus de quelques semaines, qui réveille la nuit ou qui fait perdre de la force se montre à un médecin ou à un kinésithérapeute.</p>';
    U.ajuster(rs);
  }
  bt.addEventListener("click", function(){ mem.v = mem.v === "face" ? "dos" : "face"; K.vue(mem.v); if (!U.calme() && K.el.animate) K.el.animate([{transform: "perspective(900px) rotateY(70deg)", opacity: .2}, {transform: "none", opacity: 1}], {duration: 420, easing: "cubic-bezier(.2,.8,.2,1)"}); tout(); });
  U.$(".do-d", h).addEventListener("click", function(ev){
    var b = ev.target.closest("button"); if (!b || b.classList.contains("rg-fl")) return;
    if (b.dataset.qz){ choisirZone(b.dataset.qz, false, "pendant"); return; }
    if (b.dataset.z){ choisirZone(b.dataset.z); return; }
    if (b.dataset.l === "z"){ U.deplier(b, ZK.map(function(k){ return {t: Z[k][0], v: k, actif: k === mem.z}; }), function(c){ choisirZone(c.v); }); return; }
    if (b.dataset.q){ mem.q = mem.q === b.dataset.q ? null : b.dataset.q; mem.ouv = null; tout(); return; }
    if (b.dataset.t){ mem.t = mem.t === b.dataset.t ? null : b.dataset.t; mem.ouv = null; tout(); return; }
    if (b.dataset.c){ mem.c = mem.c === b.dataset.c ? null : b.dataset.c; mem.ouv = null; tout(); avancer(rs); return; }
    if (b.dataset.e){ mem.e = mem.e === b.dataset.e ? null : b.dataset.e; mem.ouv = null; var chx = U.$(".choix", e3), sl = chx ? chx.scrollLeft : 0; tout(); if (U.$(".choix", e3)) U.$(".choix", e3).scrollLeft = sl; avancer(rs); }
  });
  tout(); U.ajuster(h);
  if (arg) setTimeout(function(){ var q = document.getElementById("piste-" + arg); if (q) window.scrollTo({top: q.getBoundingClientRect().top + window.scrollY - 80, behavior: U.calme() ? "auto" : "smooth"}); }, 200);
  return {detruire: function(){}};
};
A.ZONES = Z;
})();
