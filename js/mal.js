/* Mal : le volet douleur d'une fiche. Signes d'arrêt, endroit, note sur 10, une seule consigne.
   A.Mal.monter(hote, {exo, figure}) → {detruire}     figure.zone(z | null), ou figure.seul(muscles | null), éclaire l'endroit sur le dessin.
   A.Mal.zones(exo) → [{z, n, fais, autre, p}]        A.GENE[id] ; sinon déduit de A.DOULEURS.
   A.Mal.verdict(d) → {r: "Continuer" | "Alléger" | "Arrêter", t, appel, reprise}   la réponse d'une piste (page Mal).
   A.Mal.aLaPlace(d, exo) → fiches à faire à la place. */
(function(){
"use strict";
/* En « Continuer », la correction se lit sans « Alléger ». */
function sansAlleger(f){ return f.replace(/^Alléger(?: et|,| pour) (.)/, function(x, c){ return c.toUpperCase(); }); }
var A = window.ATLAS, U = A.U, esc = U.esc;
/* Là où une douleur peut venir du cœur ou des poumons. */
var COEUR = {pectoral: 1, cotes: 1, epaule_avant: 1, epaule_cote: 1, haut_dos: 1, biceps: 1};
var APPEL = {douleur_thoracique_urgente: 1, queue_de_cheval: 1, cephalee_effort: 1};
var LONG = {elongation_haut_dos: 1, elongation_pectoral: 1, elongation_grand_dorsal: 1, elongation_oblique_abdo: 1, intercostal: 1};
/* La réponse écrite dans la piste (d.rep) fait foi ; la règle déduite ne sert qu'en secours. */
var REP = {continuer: "Continuer", alleger: "Alléger", arreter: "Arrêter", urgence: "Arrêter"};
function verdict(d){
  var p = d.rep;
  if (p && REP[p.v] && p.l) return {r: REP[p.v], t: p.l, appel: p.v === "urgence", reprise: p.reprise};
  var t = d.types[0];
  if (APPEL[d.id]) return {r: "Arrêter", t: "Appeler le 15 ou le 112 maintenant.", appel: true};
  if (d.urgent) return {r: "Arrêter", t: "Ne pas retester. Voir un médecin rapidement."};
  if (t === "claquement" || LONG[d.id]) return {r: "Arrêter", t: "Laisser ce geste au repos, ne pas étirer de force."};
  if (t === "decharge") return {r: "Arrêter", t: "Fourmillements ou engourdissement : laisser ce geste aujourd'hui."};
  if (/nausee|malaise|vertige/.test(d.id)) return {r: "Arrêter", t: "S'asseoir, souffler, boire. Si ça ne passe pas en quelques minutes : 15 ou\u00a0112.", appel: true};
  if (d.id === "crampe") return {r: "Arrêter", t: "Finir la série ici, étirer doucement, boire, reprendre plus léger."};
  if (d.id === "point_de_cote") return {r: "Alléger", t: "Ralentir et souffler à fond. Il passe en quelques minutes."};
  if (t === "craquement" && d.types.length === 1) return {r: "Continuer", t: "Un bruit sans douleur n'est pas un problème."};
  if (d.id === "brulure_serie") return {r: "Continuer", t: "C'est l'effort. Elle s'éteint en une minute ou deux."};
  if (t === "courbature") return {r: "Continuer", t: "Plus léger, ou un autre muscle, tant que c'est très raide."};
  return {r: "Alléger", t: "Jusqu'à ne plus sentir que 2 sur 10. Au-dessus de 5 : arrêter."};
}
/* Déduits des données : jamais une barre lourde, jamais le muscle blessé en premier. Ceux d'A.GENE sont choisis à la main. */
var LOURD = /^(squat|souleve_de_terre|sdt_roumain|dc_barre|fente_bulgare|rowing_smith|tractions|dips)$/;
function aLaPlace(d, id){
  if (/nausee|malaise|vertige|crampe|point_de_cote/.test(d.id)) return [];
  if ((d.place || []).length) return d.place.filter(function(k){ return A.EXOS[k] && k !== id; }).slice(0, 2).map(function(k){ return A.EXOS[k]; });
  var L = [], G = A.GENE || {}, stop = verdict(d).r === "Arrêter"; function doux(k){ var e = A.EXOS[k]; if (e && !LOURD.test(k) && !d.muscles.some(function(m){ return e.m[m] === "P" || stop && e.m[m] === "S"; })) mettre(k); }
  function mettre(k){ if (A.EXOS[k] && L.indexOf(k) < 0 && d.exos.indexOf(k) < 0 && k !== id) L.push(k); }
  if (id && G[id]) G[id].forEach(function(g){ if ((g.p || []).indexOf(d.id) >= 0) mettre(g.autre); });
  if (id && A.EXOS[id]) A.EXOS[id].alt.forEach(doux);
  if (!id && !stop) Object.keys(G).forEach(function(k){ G[k].forEach(function(g){ if ((g.p || [])[0] === d.id && L.length < 2) doux(g.autre); }); });
  return L.slice(0, 2).map(function(k){ return A.EXOS[k]; });
}
function zones(id){
  var G = A.GENE && A.GENE[id]; if (G && G.length) return G.slice(0, 4);
  var e = A.EXOS[id], S = {}, Z = A.ZONES || {}; if (!e) return [];
  A.DOULEURS.forEach(function(d){
    var i = d.exos.indexOf(id), z = d.zones[0]; if (i < 0 || d.urgent || d.types[0] === "courbature" || d.types[0] === "craquement" || d.id === "brulure_serie" || !Z[z]) return;
    var s = d.freq * 2 + Math.max(0, 6 - i), o = S[z] || (S[z] = {z: z, n: Z[z][0], s: 0, m: 0, p: []}); o.s = Math.max(o.s, s) + .5; o.p.push(d.id); if (s > o.m){ o.m = s; o.fais = d.changer[0] || "Alléger et raccourcir le geste."; }
  });
  var L = Object.keys(S).map(function(k){ return S[k]; }).sort(function(a, b){ return b.s - a.s; }).slice(0, 4);
  L.forEach(function(o){ o.autre = (e.alt || [])[0]; }); return L;
}
/* Le mot le plus court qui reste clair parmi les endroits de cet exercice. */
var MOT = {trapeze: "Trapèze", haut_dos: "Omoplates", biceps: "Biceps", triceps: "Triceps", coude_arriere: "Coude", genou_arriere: "Genou", bas_dos: "Bas du dos", achille: "Talon"};
function mots(L){ var c = L.map(function(g){ return MOT[g.z] || g.n.split(",")[0]; }); return c.map(function(m, i){ return c.indexOf(m) === c.lastIndexOf(m) ? m : L[i].n; }); }
var STOP = '<details class="ml-stop"><summary><b>Arrêter net</b> si ça a claqué, si ça gonfle, fourmille ou lâche</summary><ul><li>Reposer la charge. Ne pas retester.</li><li>Bleu, déformation, force ou sensibilité perdue : médecin le jour même.</li><li>Les deux jambes engourdies, ou plus de contrôle pour uriner : <a href="tel:112">15 ou 112</a>.</li><li>Poitrine serrée, souffle court, malaise : <a href="tel:112">15 ou 112</a>.</li></ul></details>';
function appel(t){ return '<a class="ml-15" href="tel:112" data-x="alerte"><span>' + t + '</span><b>15 ou 112</b></a>'; }
var URG = appel("Poitrine serrée, souffle court"), TETE = appel("Mal de tête brutal"), DOS = appel("Deux jambes engourdies, urine bloquée");
function urgence(z){ return COEUR[z] ? URG : z === "nuque" ? TETE : z === "bas_dos" ? DOS : ""; }

function monter(h, o){
  o = o || {}; var id = typeof o.exo === "string" ? o.exo : o.exo && o.exo.id, e = A.EXOS[id], L = zones(id), N = mots(L), ici = -1, note = 3, F = o.figure;
  var z = U.el('<div class="ml">' + STOP + '<p class="ml-q">Où ?</p><div class="ml-z" role="group" aria-label="Où ça fait mal">' + L.map(function(g, i){ return '<button type="button" data-z="' + i + '" aria-pressed="false">' + esc(N[i]) + "</button>"; }).join("") + '</div><div class="ml-n"></div><div class="ml-r" aria-live="polite"></div><div class="ml-u"></div><p class="ml-d"><b>Encore là demain matin :</b> réduire à la prochaine séance.</p><div class="lns ml-l"></div></div>');
  h.appendChild(z);
  var sans = !L.length; if (sans) U.$(".ml-q", z).hidden = true;
  var p = A.Curseur.poignee(U.$(".ml-n", z), {c: "geant", x: "note", nom: "Douleur sur 10", px: 22, prec: "Moins mal", suiv: "Plus mal", lire: function(){ return note; }, ecrire: function(n){ n = Math.max(0, Math.min(10, n)); if (n !== note){ note = n; peindre(); } }});
  function montrer(){ var g = L[ici]; if (F && F.zone) F.zone(g ? g.z : null); else if (F && F.seul) try { var d = g && A.DOULEURS.filter(function(q){ return q.id === (g.p || [])[0]; })[0], m = d && d.muscles.filter(function(q){ return U.M[q]; }); F.seul(m && m.length ? m.slice(0, 2) : null); } catch (x){} }
  function peindre(){
    var g = L[ici], a = g && A.EXOS[g.autre] ? A.EXOS[g.autre] : !g && e && A.EXOS[(e.alt || [])[0]], k = note > 5 ? 2 : note > 2 ? 1 : 0;
    /* Tant qu'aucun endroit n'est choisi : ni note, ni verdict, ni remplaçant. Après, rien ne bouge plus au-dessus de la réponse. */
    var vu = !!g || sans; [".ml-n", ".ml-r", ".ml-u", ".ml-d"].forEach(function(s){ U.$(s, z).hidden = !vu; }); p.dire(note, note + " sur 10"); z.dataset.k = k;
    U.$$(".ml-z button", z).forEach(function(b, i){ b.setAttribute("aria-pressed", String(i === ici)); });
    U.$(".ml-u", z).innerHTML = g ? urgence(g.z) : "";
    var fais = g ? esc(g.fais) : "Corriger le placement.";
    U.$(".ml-r", z).innerHTML = "<b>" + ["Continuer", "Alléger", "Arrêter"][k] + "</b><p>" + (k === 2 ? "Laisser cet exercice aujourd'hui." : k ? (/^Alléger/.test(fais) ? fais.replace(/^Alléger/, "Enlever un quart de la charge") : "Un quart de charge en moins. " + fais) : sansAlleger(fais)) + "</p>" + (a && k ? '<a href="#exo-' + U.lien(a.id) + '" class="ml-a' + (k === 2 ? " fort" : "") + '"><span>' + (k === 2 ? "À la place" : "Toujours mal") + "</span><b>" + esc(court(a)) + "</b></a>" : "");
    var ps = g ? (g.p || []).map(function(q){ return A.DOULEURS.filter(function(d){ return d.id === q; })[0]; }).filter(Boolean) : [];
    U.$(".ml-l", z).innerHTML = ps[0] ? '<a href="#douleur-' + U.lien(ps[0].id) + '">Ce que ça peut être</a>' : g ? '<a href="#douleur-zone-' + U.lien(g.z) + '">Ce que ça peut être</a>' : '<a href="#douleurs">Ailleurs sur le corps</a>';
  }
  U.$(".ml-z", z).addEventListener("click", function(ev){ var b = ev.target.closest("button"); if (!b) return; ici = ici === +b.dataset.z ? -1 : +b.dataset.z; peindre(); montrer(); });
  peindre();
  return {el: z, detruire: function(){ z.remove(); }};
}
function court(e){ var c = A.CONSIGNES && A.CONSIGNES[e.id]; return c && c.court || e.n; }
A.Mal = {monter: monter, zones: zones, verdict: verdict, aLaPlace: aLaPlace, court: court, urgence: urgence, URG: URG};
})();
