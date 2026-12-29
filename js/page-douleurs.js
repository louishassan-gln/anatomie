/* Douleurs : l'endroit sur le corps, le type, l'exercice si on le connaît ; puis les pistes les plus courantes, ce qu'elles sont et quoi changer. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc, I = U.I, DL = A.DOULEURS;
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
/* Chaque type porte la forme de la douleur dans le temps : trente traits fins, leur hauteur est l'intensité (schéma). */
function bosse(x, c, l){ return Math.exp(-Math.pow((x - c) / l, 2)); }
var T = [
  ["pincement", "Ça pince", "Une pointe vive, à un angle précis", function(x){ return .08 + .92 * bosse(x, .6, .07); }],
  ["raideur", "C'est raide", "Au début, puis ça cède en chauffant", function(x){ return .12 + .82 * Math.pow(1 - x, 1.5); }],
  ["sourde", "C'est sourd", "Ça dure, même au repos", function(){ return .46; }],
  ["brulure", "Ça brûle", "Pendant l'effort", function(x){ return .1 + .85 * Math.pow(Math.sin(Math.min(1, x * 1.05) * Math.PI), 2); }],
  ["courbature", "Courbatures", "Un à trois jours après", function(x){ return .08 + .8 * bosse(x, .72, .2); }],
  ["decharge", "Décharge", "Fourmillements, engourdissement", function(x, i){ return i % 5 === 2 ? 1 : i % 5 === 3 ? .5 : .1; }],
  ["claquement", "Ça a claqué", "D'un coup, avec bleu ou perte de force", function(x, i){ return i < 11 ? .07 : i === 11 ? 1 : .34 + .4 * Math.exp(-(i - 11) / 5); }],
  ["craquement", "Ça craque", "Un bruit, sans douleur", function(){ return .07; }]
];
function forme(t){ var h = "", n = 30; for (var i = 0; i < n; i++) h += '<i style="--h:' + t[3](i / (n - 1), i).toFixed(2) + ";--i:" + i + '"></i>'; return '<span class="fo" aria-hidden="true">' + h + "</span>"; }
var mem = {z: null, t: null, e: null, v: "face", p: null, ouv: null};
function pistes(){
  if (!mem.z) return []; return DL.filter(function(d){ return d.zones.indexOf(mem.z) >= 0; }).map(function(d){
    var s = d.freq * 1.1 + (d.zones[0] === mem.z ? .8 : 0), ok = true; if (mem.t){ var i = d.types.indexOf(mem.t); if (i < 0){ ok = false; s -= 6; } else s += 4 - i * .5; } if (mem.e){ if (d.exos.indexOf(mem.e) >= 0) s += 2.6; }
    return {d: d, s: s, ok: ok}; }).filter(function(x){ return x.ok; }).sort(function(a, b){ return b.s - a.s; });
}
var FQ = {3: "Très courant", 2: "Courant", 1: "Plus rare"};
A.PageDouleurs = function(h, arg){
  if (arg && /^zone_/.test(arg) && Z[arg.slice(5)]){ mem = {z: arg.slice(5), t: null, e: null, v: Z[arg.slice(5)][1][0][0], p: null, ouv: null}; arg = null; }
  if (arg){ var d0 = DL.filter(function(d){ return d.id === arg; })[0]; if (d0){ mem.z = d0.zones[0]; mem.t = d0.types[0]; mem.e = null; mem.ouv = d0.id; mem.v = Z[mem.z][1][0][0]; mem.p = null; } }
  h.innerHTML = '<div class="p p-douleurs"><div class="do-g">' + U.affiche("Où ça|fait mal ?", {b: "h1", max: 88}) + '<div class="do-carte" data-x="do-carte"></div><p class="eti do-e"><span class="consigne">Toucher l\'endroit</span><button type="button" class="tourner" data-x="tourner"><span></span></button></p></div><div class="do-d"><a class="urg" data-x="alerte" href="tel:15"><span class="vn"><b>15</b></span><i class="fil"></i><span><b>Douleur dans la poitrine, souffle court, malaise ?</b><small><u>Appeler le 15 ou le 112</u>, tout de suite.</small></span></a><section class="et et1" data-x="do-zone"></section><section class="et et2" data-x="do-type"></section><section class="et et3" data-x="do-exo"></section><section class="et res" data-x="do-pistes" aria-live="polite"></section></div></div>';
  var ca = U.$(".do-carte", h), K = U.Carte(ca, {vue: mem.v, toucherPoint: function(p, v){ zoneA(p, v); }}), blob = U.el('<i class="foyer" hidden><b></b><b></b><b></b></i>'); K.el.appendChild(blob); K.el.classList.add("vise");
  var e1 = U.$(".et1", h), e2 = U.$(".et2", h), e3 = U.$(".et3", h), rs = U.$(".res", h), bt = U.$(".tourner", h);
  function zoneA(p, v){
    var best = null, bd = 9; Object.keys(Z).forEach(function(k){ Z[k][1].forEach(function(a){ if (a[0] !== v) return; [0, 1].forEach(function(m){ if (m && !a[5]) return; var x = m ? 1 - a[1] : a[1], dx = (p[0] - x) / a[3], dy = (p[1] - a[2]) / a[4], dd = Math.hypot(dx, dy); if (dd < bd){ bd = dd; best = {k: k, x: x, y: a[2], rx: a[3]}; } }); }); });
    if (!best || bd > 4) return; mem.z = best.k; mem.t = null; mem.e = null; mem.ouv = null; mem.p = {x: Math.abs(p[0] - best.x) < best.rx ? p[0] : best.x, y: bd < 1 ? p[1] : best.y, v: v}; tout(); avancer(e1);
  }
  function choisirZone(k){ var a = Z[k][1][0]; mem.z = k; mem.t = null; mem.e = null; mem.ouv = null; mem.p = {x: a[1], y: a[2], v: a[0]}; if (mem.v !== a[0]){ mem.v = a[0]; K.vue(mem.v); } tout(); avancer(e1); }
  function avancer(el){ if (U.tel()) setTimeout(function(){ var y = el.getBoundingClientRect().top + window.scrollY - 76; window.scrollTo({top: y, behavior: U.calme() ? "auto" : "smooth"}); }, 260); }
  function foyer(){
    if (!mem.z){ blob.hidden = true; return; } var a = Z[mem.z][1].filter(function(q){ return q[0] === mem.v; })[0]; if (!a){ blob.hidden = true; return; }
    var p = mem.p && mem.p.v === mem.v ? mem.p : {x: a[1], y: a[2]}; blob.hidden = false; blob.style.left = p.x * 100 + "%"; blob.style.top = p.y * 100 + "%"; blob.style.setProperty("--r", Math.max(.09, Math.max(a[3], a[4]) * 2.2) * 100 + "%"); blob.dataset.t = mem.t || "";
  }
  function tout(){
    U.$("span", bt).textContent = mem.v === "face" ? "Voir de dos" : "Voir de face"; U.$(".consigne", h).textContent = mem.z ? Z[mem.z][0] : "Toucher l'endroit"; foyer();
    function maj(x){ return esc(x.charAt(0).toUpperCase() + x.slice(1)); } e1.innerHTML = '<p class="eti"><span>L\'endroit</span></p><button type="button" class="dep" data-l="z" aria-haspopup="listbox">' + (mem.z ? maj(Z[mem.z][0]) : "Choisir dans la liste") + "</button>" + (mem.z || U.tel() ? "" : '<div class="do-zones">' + Object.keys(Z).map(function(k){ return '<button type="button" data-z="' + k + '">' + esc(Z[k][0]) + "</button>"; }).join("") + "</div>");
    e2.hidden = e3.hidden = rs.hidden = !mem.z; if (!mem.z) return;
    var DZ = DL.filter(function(d){ return d.zones.indexOf(mem.z) >= 0; });
    e2.classList.toggle("choisi", !!mem.t); e2.innerHTML = '<p class="eti do-t"><span>Préciser le type</span><span>Allure dans le temps</span></p><div class="types">' + T.map(function(t){ var n = DZ.some(function(d){ return d.types.indexOf(t[0]) >= 0; }); return '<button type="button" data-t="' + t[0] + '" aria-pressed="' + (t[0] === mem.t) + '"' + (n ? "" : ' disabled title="Rien de courant à cet endroit"') + '>' + forme(t) + "<span><b>" + esc(t[1]) + "</b><small>" + esc(t[2]) + "</small></span></button>"; }).join("") + "</div>";
    var ex = {}; DZ.forEach(function(d){ if (!mem.t || d.types.indexOf(mem.t) >= 0) d.exos.forEach(function(x){ ex[x] = (ex[x] || 0) + d.freq; }); });
    var L = Object.keys(ex).filter(function(x){ return A.EXOS[x] || A.ENDU[x]; }).sort(function(a, b){ return (U.estFav(b) - U.estFav(a)) || ex[b] - ex[a]; }).slice(0, 14);
    e3.hidden = !mem.t || !L.length; e3.innerHTML = U.affiche("Sur quel exo ?", {n: 1, max: 54}) + '<div class="bande choix">' + L.map(function(k){ var x = A.EXOS[k] || A.ENDU[k]; return '<button type="button" class="tu" data-e="' + k + '" aria-pressed="' + (k === mem.e) + '">' + U.geste(k) + "<b>" + esc(x.n) + "</b></button>"; }).join("") + "</div>";
    rs.hidden = false; if (!e3.hidden) U.ajuster(e3);
    var P = pistes(), ur = P.filter(function(x){ return x.d.urgent; }), n = P.filter(function(x){ return !x.d.urgent; }), al = {}; (P[0] ? P[0].d.muscles : []).forEach(function(m){ al[m] = .55; }); K.allumer(mem.t ? al : {});
    rs.innerHTML = U.affiche("Ce que ça|peut être.", {max: 72, c: "av"}) + (P.length ? "" : '<p class="vide">Rien de courant pour cette combinaison. Essayer un autre type, ou demander à un médecin.</p>') + n.map(function(x, i){ return carte(x.d, i); }).join("") + (ur.length ? '<h3 class="ecarter">À écarter, même si c\'est plus rare</h3>' + ur.map(function(x, i){ return carte(x.d, n.length + i); }).join("") : "") + '<p class="petit">Des pistes, pas un diagnostic. Une douleur qui dure plus de quelques semaines, qui réveille la nuit ou qui fait perdre de la force se montre à un médecin ou à un kiné.</p>'; U.ajuster(rs);
  }
  function carte(d, i){
    var ou = mem.ouv ? mem.ouv === d.id : !!mem.t && i === 0, del = d.delai.replace(/[^.]*\bsources?\b[^.]*\.\s*/gi, "").trim(), lie = mem.e && d.exos.indexOf(mem.e) >= 0;
    return '<details class="piste' + (d.urgent ? " urgente" : "") + '" id="piste-' + d.id + '"' + (ou ? " open" : "") + ' style="--i:' + i + '"><summary><span class="fq eti"><span>' + (d.urgent ? "Avis médical rapide" : FQ[d.freq]) + (lie ? ", lié à cet exo" : "") + "</span>" + (d.urgent ? "" : A.G.peigne(3, d.freq, {c: "niv"})) + "</span><b>" + esc(d.nom) + "</b><em>" + esc(d.med) + '</em></summary><div class="pi"><p class="gros">' + esc(d.sent) + "</p><h4>Ce qui se passe</h4><p>" + esc(d.pourquoi) + "</p>" + (d.exos.length && d.exoPourquoi ? "<h4>Pourquoi ces exos</h4><p>" + esc(d.exoPourquoi) + "</p>" : "") + (d.changer.length ? "<h4>Quoi changer</h4><ul class=\"oui\">" + d.changer.map(function(c){ return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" : "") + (del ? "<h4>Combien de temps</h4><p>" + esc(del) + "</p>" : "") + '<h4>Quand consulter</h4><p class="consulter">' + esc(d.consulter) + "</p>" + (d.muscles.length ? '<div class="lns">' + d.muscles.slice(0, 3).filter(function(m){ return U.M[m]; }).map(function(m){ return '<a href="#muscle-' + U.lien(m) + '">' + esc(U.M[m].fr) + "</a>"; }).join("") + "</div>" : "") + '<p class="petit src">Source : ' + d.src.map(function(s){ return '<a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.t) + "</a>"; }).join(" ; ") + "</p></div></details>";
  }
  bt.addEventListener("click", function(){ mem.v = mem.v === "face" ? "dos" : "face"; K.vue(mem.v); if (!U.calme() && K.el.animate) K.el.animate([{transform: "perspective(900px) rotateY(70deg)", opacity: .2}, {transform: "none", opacity: 1}], {duration: 420, easing: "cubic-bezier(.2,.8,.2,1)"}); tout(); });
  U.$(".do-d", h).addEventListener("click", function(ev){ var b = ev.target.closest("button"); if (!b) return; if (b.dataset.z){ choisirZone(b.dataset.z); return; } if (b.dataset.l === "z"){ U.deplier(b, Object.keys(Z).map(function(k){ return {t: Z[k][0], v: k, actif: k === mem.z}; }), function(c){ choisirZone(c.v); }); return; } if (b.dataset.l === "t"){ mem.t = null; mem.ouv = null; tout(); avancer(e2); return; } if (b.dataset.t){ mem.t = mem.t === b.dataset.t ? null : b.dataset.t; mem.e = null; mem.ouv = null; tout(); } else if (b.dataset.e){ mem.e = mem.e === b.dataset.e ? null : b.dataset.e; mem.ouv = null; var sl = U.$(".choix", e3).scrollLeft; tout(); U.$(".choix", e3).scrollLeft = sl; avancer(rs); } });
  if (mem.z && !mem.p) mem.p = null; tout(); U.ajuster(h); if (arg) setTimeout(function(){ var q = document.getElementById("piste-" + arg); if (q){ window.scrollTo({top: q.getBoundingClientRect().top + window.scrollY - 80, behavior: U.calme() ? "auto" : "smooth"}); } }, 200);
  return {detruire: function(){}};
};
A.ZONES = Z;
})();
