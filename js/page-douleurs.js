/* Mal, hors fiche : la silhouette à glisser d'abord, les pistes dès le premier toucher. Chaque piste s'ouvre par sa réponse : continuer, alléger ou arrêter.
   Préciser (quand, sensation, exercice) est facultatif et trie la liste. Réponses et remplaçants : js/mal.js. */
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
/* Les plus fréquentes en salle, en un geste. */
var QUICK_Z = [["epaule_avant", "Épaule"], ["bas_dos", "Bas du dos"], ["coude_ext", "Coude"], ["genou_avant", "Genou"], ["poignet", "Poignet"], ["nuque", "Nuque"]];
var QUAND = [["pendant", "Pendant le geste"], ["froid", "À froid, puis ça passe"], ["apres", "Après la séance"], ["repos", "Même au repos"]];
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
var T = [["pincement", "Ça pince"], ["raideur", "C'est raide"], ["sourde", "C'est sourd"], ["brulure", "Ça brûle"], ["decharge", "Fourmillements"], ["claquement", "Ça a claqué"], ["courbature", "Courbatures"], ["craquement", "Ça craque"]];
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

A.PageDouleurs = function(h, arg){
  DL = A.DOULEURS;
  if (arg && /^zone_/.test(arg) && Z[arg.slice(5)]){ mem = {z: arg.slice(5), q: null, t: null, e: null, c: null, v: Z[arg.slice(5)][1][0][0], p: null, ouv: null}; }
  else if (arg){ var d0 = DL.filter(function(d){ return d.id === arg; })[0]; if (d0) mem = {z: d0.zones[0], q: null, t: null, e: null, c: null, v: Z[d0.zones[0]][1][0][0], p: null, ouv: d0.id}; }
  h.innerHTML = '<div class="p p-mal"><div class="dm-g"><h1>Où ça fait mal ?</h1><div class="dm-u">' + A.Mal.URG + '</div><div class="dm-carte" data-x="do-carte"></div><button type="button" class="dm-tour" data-x="tourner"></button></div><div class="dm-d"><section class="dm-z" data-x="do-zone"></section><section class="dm-p" data-x="do-type"></section><section class="dm-r" data-x="do-pistes" aria-live="polite"></section></div></div>';
  var ca = U.$(".dm-carte", h), badge = U.el('<span class="foyer-nom" hidden></span>'), blob = U.el('<i class="foyer" hidden><b></b><b></b><b></b></i>');
  var K = U.Carte(ca, {vue: mem.v, glisser: true, toucherPoint: zoneA, finGlisser: function(){ badge.hidden = true; }});
  blob.appendChild(badge); K.el.appendChild(blob); K.el.classList.add("vise");
  var ez = U.$(".dm-z", h), ep = U.$(".dm-p", h), rs = U.$(".dm-r", h), bt = U.$(".dm-tour", h), pz = null, preciser = false;

  function plusProche(p, v){
    var best = null, bd = 9;
    ZK.forEach(function(k){ Z[k][1].forEach(function(a){ if (a[0] !== v) return; [0, 1].forEach(function(m){ if (m && !a[5]) return; var x = m ? 1 - a[1] : a[1], dx = (p[0] - x) / a[3], dy = (p[1] - a[2]) / a[4], dd = Math.hypot(dx, dy); if (dd < bd){ bd = dd; best = {k: k, x: x, y: a[2], rx: a[3], dd: dd}; } }); }); });
    return best && bd <= 4.4 ? best : null;
  }
  function zoneA(p, v, fin){
    var b = plusProche(p, v);
    if (!b){ if (fin) badge.hidden = true; return; }
    var ch = mem.z !== b.k; if (ch){ mem.q = mem.t = mem.e = mem.c = mem.ouv = null; }
    mem.z = b.k; mem.p = {x: Math.abs(p[0] - b.x) < b.rx ? p[0] : b.x, y: b.dd < 1 ? p[1] : b.y, v: v};
    badge.textContent = Z[b.k][0]; badge.hidden = !!fin; foyer();
    if (fin){ tout(); avancer(); } else if (pz) pz.dire(Z[b.k][0]);
  }
  function choisirZone(k, reste){
    var a = Z[k][1][0]; mem = {z: k, q: null, t: null, e: null, c: null, ouv: null, v: a[0], p: null};
    if (K.laVue() !== a[0]) K.vue(a[0]); tout(); if (!reste) avancer();
  }
  /* Au premier choix, le corps rétrécit et reste là : la réponse arrive dessous, la zone se corrige sans remonter. */
  function avancer(el){ if (!el){ if (scrollY) scrollTo({top: 0, behavior: U.calme() ? "auto" : "smooth"}); return; } if (U.tel()) setTimeout(function(){ window.scrollTo({top: (el || ez).getBoundingClientRect().top + window.scrollY - 56, behavior: U.calme() ? "auto" : "smooth"}); }, 180); }
  function foyer(){
    var a = mem.z && Z[mem.z][1].filter(function(q){ return q[0] === mem.v; })[0]; blob.hidden = !a; if (!a) return;
    var p = mem.p && mem.p.v === mem.v ? mem.p : {x: a[1], y: a[2]}; blob.style.left = p.x * 100 + "%"; blob.style.top = p.y * 100 + "%"; blob.dataset.t = mem.t || "";
  }
  function piste(x){
    var d = x.d, v = A.Mal.verdict(d), st = d.stabilisateur, R = A.Mal.aLaPlace(d, mem.e), mu = d.muscles.filter(function(m){ return U.M[m]; }).slice(0, 3);
    var src = d.srcKeys && d.srcKeys.length ? U.sources(d.srcKeys) : d.src && d.src.length ? '<p class="dm-src">Source : ' + d.src.map(function(s){ return '<a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.t) + "</a>"; }).join(" ; ") + "</p>" : "";
    return '<details class="dm-c" data-r="' + v.r + '" id="piste-' + d.id + '"' + (mem.ouv === d.id ? " open" : "") + "><summary><i>" + v.r + "</i><b>" + esc(d.nom) + "</b><span>" + esc(d.sent) + '</span></summary><div class="dm-o"><p class="dm-v">' + (v.appel ? '<a href="tel:112">' + esc(v.t) + "</a>" : esc(v.t)) + "</p>" + (v.reprise ? '<p class="dm-rp"><b>Reprendre :</b> ' + esc(v.reprise) + "</p>" : "") +
      (d.urgent ? '<p class="dm-m">' + esc(d.consulter) + "</p>" : "") +
      (d.changer.length && !(v.appel && d.urgent) ? "<h3>" + (d.urgent ? "En attendant" : "Quoi changer") + "</h3><ul>" + d.changer.slice(0, 3).map(function(c){ return "<li>" + esc(/[.!?]$/.test(c) ? c : c + ".") + "</li>"; }).join("") + "</ul>" : "") +
      (R.length && !d.urgent && v.r !== "Continuer" ? '<h3>À la place</h3><div class="lns">' + R.map(function(e){ return '<a href="#exo-' + U.lien(e.id) + '">' + esc(A.Mal.court(e)) + "</a>"; }).join("") + "</div>" : "") +
      '<details class="plis dm-plus"><summary>En savoir plus</summary>' + (d.urgent ? "" : "<h3>Quand consulter</h3><p>" + esc(d.consulter) + "</p>") +
      (d.delai ? "<h3>Combien de temps</h3><p>" + esc(d.delai) + "</p>" : "") + "<h3>Ce qui se passe</h3><p>" + esc(d.pourquoi) + "</p>" + (d.exos.length && d.exoPourquoi ? "<p>" + esc(d.exoPourquoi) + "</p>" : "") + '<p class="dm-med">Nom médical : ' + esc(d.med) + "</p>" +
      (st ? "<h3>Ce qui protège</h3><p>" + esc(st.texte) + "</p>" : "") + (st && st.exos || mu.length ? '<div class="lns">' + ((st && st.exos) || []).filter(function(id){ return A.EXOS[id]; }).slice(0, 2).map(function(id){ return '<a href="#exo-' + U.lien(id) + '">' + esc(A.Mal.court(A.EXOS[id])) + "</a>"; }).join("") + mu.slice(0, 1).map(function(m){ return '<a href="#muscle-' + U.lien(m) + '">Voir le muscle</a>'; }).join("") + "</div>" : "") +
      U.preuve(d.ev) + src + "</details></div></details>";
  }
  function mots(L, k, nom){ return '<h3>' + nom + '</h3><div class="mots" role="group" aria-label="' + nom + '">' + L.map(function(q){ return '<button type="button" data-' + k + '="' + q[0] + '" aria-pressed="' + (mem[k] === q[0]) + '">' + esc(q[1]) + "</button>"; }).join("") + "</div>"; }
  function exos(){
    var ex = {}, mu = {}; DL.forEach(function(d){ if (d.zones.indexOf(mem.z) < 0) return; (d.muscles || []).forEach(function(m){ mu[m] = 1; }); d.exos.forEach(function(x, i){ ex[x] = (ex[x] || 0) + d.freq * 2 + (i ? 0 : 3); }); });
    return Object.keys(ex).filter(function(x){ return A.EXOS[x] || (A.ENDU && A.ENDU[x]); }).sort(function(a, b){ return ex[b] - ex[a]; }).slice(0, 14);
  }
  function nomExo(k){ var e = A.EXOS[k] || A.ENDU[k]; return A.Mal.court(e); }
  function tout(){
    bt.textContent = mem.v === "face" ? "De dos" : "De face"; h.firstChild.classList.toggle("choisi", !!mem.z); U.$(".dm-u", h).innerHTML = mem.z && A.Mal.urgence(mem.z) || A.Mal.URG; foyer();
    if (!mem.z){
      ep.hidden = rs.hidden = true;
      ez.innerHTML = '<p class="dm-aide">Glisser le doigt sur le corps, ou choisir.</p><div class="dm-q">' + QUICK_Z.map(function(q){ return '<button type="button" data-z="' + q[0] + '">' + esc(q[1]) + "</button>"; }).join("") + '</div><button type="button" class="dep dm-tz" data-l="z" aria-haspopup="listbox">Tous les endroits</button><div class="dm-tous">' + ZK.map(function(k){ return '<button type="button" data-z="' + k + '">' + esc(Z[k][0]) + "</button>"; }).join("") + "</div>"; return;
    }
    if (!U.$(".poignee", ez)){
      ez.innerHTML = ""; pz = A.Curseur.poignee(ez, {c: "mot", nom: "Endroit", px: 34, prec: "Endroit précédent", suiv: "Endroit suivant", lire: function(){ return ZK.indexOf(mem.z); }, ecrire: function(n){ n = (n % ZK.length + ZK.length) % ZK.length; if (ZK[n] !== mem.z) choisirZone(ZK[n], true); }});
    }
    pz.dire(Z[mem.z][0]); ep.hidden = rs.hidden = false;
    var filtre = [mem.q, mem.t, mem.e, mem.c].filter(Boolean).length, cx = Object.keys(CTX).filter(function(k){ return CTX[k][1].indexOf(mem.z) >= 0; }).map(function(k){ return [k, CTX[k][0]]; }), XL = exos();
    ep.innerHTML = '<details class="plis dm-pr"' + (preciser ? " open" : "") + "><summary><span>Préciser" + (filtre ? " <i>" + filtre + "</i>" : "") + "</span></summary>" + mots(T, "t", "Ça fait quoi") + mots(QUAND, "q", "Quand") + (XL.length ? '<h3>Sur quel exercice</h3><button type="button" class="dep dm-ex" data-l="e" aria-haspopup="listbox">' + (mem.e ? esc(nomExo(mem.e)) : "Tous") + "</button>" : "") + (cx.length ? mots(cx, "c", "En dehors de la salle") : "") + "</details>";
    U.$("details", ep).addEventListener("toggle", function(){ preciser = this.open; });
    /* Trois pistes, le reste replié ; les urgences ne passent devant que si les réponses y mènent. */
    var P = pistes(), haut = P.filter(function(x){ return x.d.urgent && x.redFlag; }), bas = P.filter(function(x){ return x.d.urgent && !x.redFlag; }), n = P.filter(function(x){ return !x.d.urgent; }), top = n.slice(0, 3), autres = n.slice(3);
    if (mem.ouv){ var o = P.filter(function(x){ return x.d.id === mem.ouv; })[0]; if (o){ [haut, bas, top, autres].forEach(function(l){ var i = l.indexOf(o); if (i >= 0) l.splice(i, 1); }); top.unshift(o); } }
    allumer(mem.ouv || (haut[0] || top[0] || {d: {}}).d.id);
    rs.innerHTML = "<h2>Ce que ça peut être</h2>" + haut.concat(top).map(piste).join("") + (autres.length ? '<details class="plis dm-suite"><summary>Moins probable (' + autres.length + ")</summary>" + autres.map(piste).join("") + "</details>" : "") + (bas.length ? '<details class="plis dm-suite grave"><summary>À ne pas rater (' + bas.length + ")</summary>" + bas.map(piste).join("") + "</details>" : "") +
      '<p class="dm-fin">Un repère, pas un diagnostic. Si ça dure plus de deux semaines, réveille la nuit ou fait perdre de la force : médecin ou kiné.</p>';
  }
  function allumer(id){ var d = DL.filter(function(q){ return q.id === id; })[0], al = {}; if (d) (d.muscles || []).forEach(function(m){ al[m] = .6; }); K.allumer(al); }
  bt.addEventListener("click", function(){ mem.v = mem.v === "face" ? "dos" : "face"; K.vue(mem.v); if (!U.calme() && K.el.animate) K.el.animate([{transform: "perspective(900px) rotateY(70deg)", opacity: .2}, {transform: "none", opacity: 1}], {duration: 420, easing: "cubic-bezier(.2,.8,.2,1)"}); bt.textContent = mem.v === "face" ? "De dos" : "De face"; foyer(); });
  rs.addEventListener("toggle", function(e){ var c = e.target; if (!c.classList || !c.classList.contains("dm-c")) return; if (c.open) allumer(c.id.slice(6)); }, true);
  U.$(".dm-d", h).addEventListener("click", function(ev){
    var b = ev.target.closest("button"); if (!b || b.classList.contains("rg-fl")) return; var k = ["t", "q", "c"].filter(function(x){ return b.dataset[x]; })[0];
    if (b.dataset.z) choisirZone(b.dataset.z);
    else if (b.dataset.l === "z") U.deplier(b, ZK.map(function(k){ return {t: Z[k][0], v: k, actif: k === mem.z}; }), function(c){ choisirZone(c.v); });
    else if (b.dataset.l === "e") U.deplier(b, [{t: "Tous", v: null, actif: !mem.e}].concat(exos().map(function(k){ return {t: nomExo(k), v: k, actif: k === mem.e}; })), function(c){ mem.e = c.v; mem.ouv = null; tout(); });
    else if (k){ mem[k] = mem[k] === b.dataset[k] ? null : b.dataset[k]; mem.ouv = null; tout(); }
  });
  tout();
  if (arg && mem.z){ var q = mem.ouv && document.getElementById("piste-" + mem.ouv); setTimeout(function(){ if (h.isConnected) avancer(q); }, 60); }
  return {detruire: function(){}};
};
A.ZONES = Z;
})();
