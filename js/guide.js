/* GUIDE : une seule liste de fonctions (F) sert partout : le volet, « Me guider », « Expliquer » et la démonstration.
   Ajouter une fonction au site : ajouter une ligne ici. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc, I = U.I, L = U.$("#guide-calque");
/* clé, page (null : partout), groupe, titre, explication courte, repère à montrer (sinon data-x) */
var F = [
  ["menu", null, "Partout", "Changer de page", "Les flèches passent à la page voisine. Toucher le nom ouvre le sommaire. Le logo ramène à l'accueil.", ".dk-b"],
  ["loupe", null, "Partout", "Chercher", "Ouvrir le sommaire : la loupe sort à côté. Un exo, un muscle, une douleur ou un mot, même sans accent.", "#dk-menu"],
  ["reglages", null, "Partout", "Régler l'affichage", "En bas du sommaire, quatre pictogrammes : nuit ou jour, homme ou femme, cardio en plus, animations.", "#dk-menu"],
  ["phrase", "exos", "Exos", "Choisir ce qu'on voit", "Le grand mot rouge est le muscle : le toucher pour sauter à un autre. Au-dessus et au-dessous : mes exos ou une séance, et le matériel."],
  ["liste", "exos", "Exos", "Lire la liste", "La ligne au centre s'ouvre et montre le geste. Toucher n'importe quelle ligne ouvre sa fiche."],
  ["noms-g", "muscles", "Muscles", "Partir d'un muscle", "Toucher un nom, ou le corps : il s'allume, et ses exos s'affichent."],
  ["carte", "muscles-pecs", "Muscles", "Toucher le corps", "Chaque zone du dessin répond. Les exos où le muscle est premier viennent d'abord, puis ceux où il aide."],
  ["geste", "exo-tirage-poitrine", "Exos", "Le geste", "Rouge : le muscle n°1. Rose : ceux qui aident. Glisser le doigt pour tourner autour."],
  ["commandes", "exo-tirage-poitrine", "Exos", "Ralentir ou arrêter", "Pause, vitesse, et une capsule à tirer d'étiré à contracté."],
  ["rang", "exo-tirage-poitrine", "Exos", "L'ordre des muscles", "Du plus chargé au moins chargé. Toucher un nom isole le muscle et dit pourquoi."],
  ["prise", "exo-tirage-poitrine", "Exos", "Machine prise ?", "Un autre exo pour le même muscle, avec un autre matériel."],
  ["series", "exo-tirage-poitrine", "Exos", "Combien de séries", "Combien de séries, de répétitions, de repos, et quand s'arrêter."],
  ["etoile", "exo-tirage-poitrine", "Exos", "Garder un exo", "L'étoile ajoute ou retire l'exo de « Mes exos »."],
  ["region", "corps", "Corps", "Une région", "Le torse, le dos, la main… Le reste s'efface."],
  ["couches", "corps", "Corps", "Les couches", "Descendre sous la peau, muscle après muscle, jusqu'à l'os. La couche retirée reste en transparence."],
  ["vues", "corps", "Corps", "Face, profil, dos", "Glisser d'un côté fait aussi changer de vue. Pincer pour zoomer ; dézoomer ramène au corps entier."],
  ["noms", "corps", "Corps", "Les noms", "Un nom, un trait, un point sur le muscle."],
  ["groupes", "corps", "Corps", "Les groupes", "Une couleur par groupe de muscles."],
  ["planche", "planches", "Corps", "Les planches", "Glisser de côté pour changer de région. Toucher un nom ouvre la fiche."],
  ["modes", "planches", "Corps", "Lire, cacher, trouver", "Lire les noms, les cacher pour se tester, ou retrouver le muscle demandé."],
  ["do-carte", "douleurs", "Douleurs", "L'endroit", "Toucher le corps là où ça fait mal, même à peu près."],
  ["do-type", "douleur-tendinopathie-coiffe", "Douleurs", "Le type de douleur", "Ça pince, ça brûle, ça tire : le type change la piste."],
  ["do-exo", "douleur-tendinopathie-coiffe", "Douleurs", "L'exo", "Si la douleur vient sur un exo précis, le dire remonte les pistes liées."],
  ["do-pistes", "douleur-tendinopathie-coiffe", "Douleurs", "Les pistes", "De la plus à la moins courante : ce qui se passe, quoi changer, quand consulter."],
  ["m-serie", "methode", "Méthode", "La série", "Tirer la limite sur le dessin : répétitions faites à gauche, en réserve à droite."],
  ["m-semaine", "methode", "Méthode", "La semaine", "Un trait par série. Toucher un muscle ouvre ses exos ; plus et moins changent le total."],
  ["m-cycle", "methode", "Méthode", "Le cycle", "Tirer la règle pour choisir le nombre de semaines avant la semaine légère."],
  ["m-decharge", "methode", "Méthode", "La décharge", "Toucher un nombre, tirer la capsule : les deux options se calculent."]
];
var ETAPES = [["Trouver un exo", ["phrase", "liste", "geste", "rang", "prise"]], ["Trouver les exos d'un muscle", ["noms-g", "carte"]], ["Me déplacer dans le corps", ["vues", "region", "couches", "noms"]], ["Apprendre les noms", ["planche", "modes"]], ["Comprendre une douleur", ["do-carte", "do-type", "do-exo", "do-pistes"]], ["Régler mes séries", ["m-serie", "m-semaine", "m-cycle", "m-decharge"]]];
var REPERES = [["Le rouge vif", "Le muscle qui travaille le plus. Rose : il aide. Blanc : il ne compte pas dans cet exo."], ["1, 2, 3", "L'ordre des muscles dans l'exo, du plus au moins chargé."], ["Étiré, contracté", "Les deux bouts du geste. Un muscle chargé en position étirée est un bon signal pour grossir."], ["En réserve", "Le nombre de répétitions encore possibles à la fin de la série."], ["Preuve élevée, modérée, faible", "La solidité des études derrière une phrase, dans Études, en bas du sommaire."], ["Très courant, courant, plus rare", "La fréquence d'une piste de douleur. Ce n'est pas un diagnostic."]];

var vu = (function(){ try { return JSON.parse(localStorage.getItem("atlas.guide") || "{}"); } catch (e){ return {}; } })(), avant = null, etat = null, tm = 0, demo = null;
function f(k){ return F.filter(function(x){ return x[0] === k; })[0]; }
function cible(k){ var x = f(k); return x && x[5] ? U.$(x[5]) : U.$$('[data-x="' + k + '"]').filter(function(e){ return (e.offsetParent !== null || getComputedStyle(e).position === "fixed") && e.offsetWidth > 4; })[0]; }
/* Pages dont parle une fonction : celles de la page ouverte passent devant. */
function ici(){ var h = A.ici ? A.ici() : ""; return /^exo-/.test(h) ? "exo-tirage-poitrine" : /^planche/.test(h) ? "planches" : /^muscles/.test(h) ? "muscles" : /^douleur/.test(h) ? "douleurs" : h.split("-")[0]; }

/* ---------- La démonstration : un petit écran, un doigt, quatre histoires ---------- */
var DEMOS = [
  {t: "Une ligne, un geste, un muscle en rouge.", l: "Exos"}, {t: "La machine est prise ? Un autre exo, même muscle.", l: "Fiche"}, {t: "Toucher un muscle l'allume.", l: "Muscles"}, {t: "Dire où, puis comment ça fait mal.", l: "Douleurs"}
];
function Demo(cv, dit){
  var x = cv.getContext("2d"), t0 = performance.now(), raf = 0, mort = false, im = {}, d = -1; function img(k, u){ if (!im[k]){ im[k] = new Image(); im[k].src = u; } return im[k]; }
  function geste(id, r, X, Y, S){ var i = img(id, "img/gestes/" + id + U.suf() + ".webp"); if (!i.complete || !i.naturalWidth) return; var n = Math.min(7, Math.round(r * 7)), w = i.naturalWidth / 8; x.drawImage(i, n * w, 0, w, i.naturalHeight, X, Y, S, S); }
  function trans(a, b, u){ u = Math.max(0, Math.min(1, u)); u = u * u * (3 - 2 * u); return a + (b - a) * u; }
  function image(n){
    raf = 0; if (mort) return; var dpr = Math.min(3, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * dpr)){ cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    var T = 5.2, s = Math.max(0, n - t0) / 1000, k = Math.floor(s / T) % 4, u = (s % T); if (U.calme()){ k = 0; u = 3; } if (k !== d){ d = k; dit.innerHTML = "<span>" + esc(DEMOS[k].t) + "</span>"; }
    var J = U.jour(), enc = J ? "#0d0c0c" : "#fff", pl = J ? "#fff" : "#1d1b1b", gr = J ? "#b9b2ae" : "#6b6562", ro = J ? "#d3200f" : "#ff3b2e"; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    var w = Math.min(W - 56, H * 1.5), h = H - 66, X = (W - w) / 2, Y = 40, P = [0, 0], ap = 0; x.fillStyle = pl; x.beginPath(); x.roundRect(X, Y, w, h, 32); x.fill(); x.save(); x.clip(); x.textBaseline = "alphabetic";
    function mot(t, a, b, f, c, g){ x.font = (g || 800) + " " + f + "px Montserrat"; x.fillStyle = c; x.letterSpacing = (-f * .045).toFixed(2) + "px"; x.fillText(t, a, b); }
    if (k === 0){ var o = trans(0, 1, (u - 1.7) / .7); mot("DOS", X + 18, Y + 50 - o * 80, 42, ro, 900); ["Tirage poitrine", "Rowing assis", "Tirage serré", "Face pull"].forEach(function(t, i){ var y = Y + 72 + i * 42; if (i && o > 0) y += o * 200; if (!i && o > 0) return; mot(t, X + 18, y + 24, 15, enc, 650);  geste(["tirage_poitrine", "rowing_assis", "tirage_serre", "face_pull"][i], .5, X + w - 58, y - 3, 40); });
      if (o > 0){ var S = trans(40, Math.min(h - 6, w * .62), o); geste("tirage_poitrine", .5 - .5 * Math.cos(Math.max(0, u - 2) * 2.1), trans(X + w - 58, X + w - S - 4, o), trans(Y + 69, Y + h - S, o), S); mot("Tirage poitrine", X + 18, trans(Y + 96, Y + 38, o), 17, enc, 750); if (o > .9){ mot("GRAND", X + 18, Y + 78, Math.min(36, w * .105), ro, 900); mot("DORSAL", X + 18, Y + 78 + Math.min(33, w * .096), Math.min(36, w * .105), ro, 900); } } P = [trans(X + w * .8, X + 90, u / 1.1), trans(Y + h, Y + 92, u / 1.1)]; ap = u > 1.3 && u < 1.6 ? 1 : 0; if (u > 2.6) P[1] = trans(Y + 92, Y + h + 60, (u - 2.6) / .6); }
    else if (k === 1){ var c = trans(0, 1, (u - 1.8) / .5), S1 = Math.min(h - 52, w * .7), r = .5 - .5 * Math.cos(u * 2.1); x.globalAlpha = 1 - c; geste("ecarte_machine", r, X + (w - S1) / 2 - c * 60, Y - 4, S1); x.globalAlpha = c; geste("ecarte_poulie_basse", r, X + (w - S1) / 2 + (1 - c) * 60, Y - 4, S1); x.globalAlpha = 1; x.fillStyle = ro; var pr = u > 1.45 && u < 1.75 ? .04 : 0; x.fillStyle = enc; x.beginPath(); x.roundRect(X + 18 + w * pr, Y + h - 60, (w - 36) - 2 * w * pr, 44, 22); x.fill(); mot("MACHINE PRISE ?", X + 38, Y + h - 32, 15, pl, 800); P = [trans(X + w * .9, X + w * .6, u / 1.2), trans(Y + 20, Y + h - 34, u / 1.2)]; ap = u > 1.4 && u < 1.75 ? 1 : 0; if (u > 3) P[1] = trans(Y + h - 34, Y + h + 70, (u - 3) / .6); }
    else if (k === 2){ var a1 = img("cf", "img/carte/face" + U.suf() + "-1.webp"), hh = h * 1.55, ww = hh * 640 / 1252, cx = X + w * .24; if (a1.complete && a1.naturalWidth) x.drawImage(a1, cx - ww / 2, Y - 10, ww, hh); var on = u > 1.6; mot("PECTORAUX", X + w * .46, Y + 62, Math.min(31, w * .085), on ? ro : enc, 850); mot("DOS", X + w * .46, Y + 100, Math.min(31, w * .085), on ? gr : enc, 850); mot("ÉPAULES", X + w * .46, Y + 138, Math.min(31, w * .085), on ? gr : enc, 850); if (on){ var a2 = img("cp", "img/gestes/dc_halteres" + U.suf() + ".webp"); geste("dc_halteres", .5 - .5 * Math.cos((u - 1.6) * 2.1), X + w * .52, Y + h - Math.min(130, h * .5), Math.min(130, h * .5)); x.fillStyle = ro; x.beginPath(); x.arc(cx - ww * .09, Y - 10 + hh * .255, 5 + 14 * Math.min(1, (u - 1.6) * 3), 0, 7); x.globalAlpha = Math.max(0, 1 - (u - 1.6)); x.fill(); x.globalAlpha = 1; } P = [trans(X + w, cx - ww * .09, u / 1.2), trans(Y + h, Y - 10 + hh * .255, u / 1.2)]; ap = u > 1.4 && u < 1.7 ? 1 : 0; if (u > 3) P[1] += (u - 3) * 180; }
    else { var b1 = img("cf", "img/carte/face" + U.suf() + "-1.webp"), h2 = h * 1.7, w2 = h2 * 640 / 1252, c2 = X + w * .24, ex = c2 - w2 * .245, ey = Y - 10 + h2 * .225; if (b1.complete && b1.naturalWidth) x.drawImage(b1, c2 - w2 / 2, Y - 10, w2, h2); if (u > 1.2) for (var q = 0; q < 2; q++){ var z = ((u + q * .5) % 1); x.globalAlpha = 1 - z; x.fillStyle = ro; x.beginPath(); x.arc(ex, ey, 6 + z * 26, 0, 7); x.fill(); } x.globalAlpha = 1; var M = [["Ça pince", 0], ["C'est raide", 1], ["Ça brûle", 2]]; M.forEach(function(m){ var on2 = u > 2.7 && !m[1]; if (u > 1.4 + m[1] * .12) mot(m[0], X + w * .45, Y + 58 + m[1] * 42, Math.min(on2 ? 38 : 30, w * .09), u > 2.7 ? (on2 ? ro : gr) : enc, 850); }); P = u < 1.7 ? [trans(X + w, ex, u / 1.0), trans(Y + h, ey, u / 1.0)] : [trans(ex, X + w * .55, (u - 1.7) / .7), trans(ey, Y + 48, (u - 1.7) / .7)]; ap = u > 1.05 && u < 1.3 || u > 2.5 && u < 2.8 ? 1 : 0; if (u > 3.4) P[1] += (u - 3.4) * 220; }
    x.restore(); x.beginPath(); x.arc(P[0], P[1], ap ? 13 : 17, 0, 7); x.fillStyle = "rgba(255,255,255,.92)"; x.fill(); x.lineWidth = 3; x.strokeStyle = "#0d0c0c"; x.stroke();
    raf = requestAnimationFrame(image);
  }
  image(t0); return {fin: function(){ mort = true; if (raf) cancelAnimationFrame(raf); }, aller: function(k){ t0 = performance.now() - k * 5200 - 50; }};
}

/* ---------- Le volet ---------- */
function ligne(x){ return '<details class="gl"><summary>' + esc(x[3]) + "</summary><p>" + esc(x[4]) + '</p><button type="button" class="bt sec" data-f="' + x[0] + '">Montrer</button></details>'; }
function ouvrir(){
  arreter(); avant = avant || document.activeElement; if (A.Menu) A.Menu.fermer(); U.fermerListe(); U.fermer(); L.hidden = false; L.className = "volet"; var p = ici();
  L.innerHTML = '<div class="g-fond"></div><div class="gv" role="dialog" aria-modal="true" aria-label="Guide"><div class="gv-s"><canvas aria-hidden="true"></canvas><button type="button" class="gx" data-g="x" aria-label="Fermer">' + I.x + '</button></div><p class="gv-dit" aria-hidden="true"></p><ul class="gv-e">' +
    [["decouvrir", "Découvrir", "Ce qu'Atlas sait faire, en défilant"], ["guider", "Me guider", "Pas à pas, sur la vraie page"], ["expliquer", "Expliquer", "Toucher un endroit pour le comprendre"], ["reperer", "Se repérer", "Les couleurs, les mots, les chiffres"]].map(function(e, i){ return '<li style="--i:' + i + '"><button type="button" data-e="' + e[0] + '">' + U.rouler(e[1]) + "<span>" + e[2] + "</span></button></li>"; }).join("") + '</ul><div class="gv-p"></div></div>';
  demo = Demo(U.$("canvas", L), U.$(".gv-dit", L)); fonctions(p); void L.offsetWidth; L.classList.add("la"); U.$(".gx", L).focus({preventScroll: true}); document.body.classList.add("guide-ouvert");
}
function fonctions(p){
  var z = U.$(".gv-p", L), M = F.filter(function(x){ return x[1] === p || p === "muscles" && x[1] === "muscles-pecs" || p === "douleurs" && /^douleur/.test(x[1] || ""); });
  z.innerHTML = '<input class="ch-g" type="search" placeholder="Que voulez-vous faire ?" aria-label="Que voulez-vous faire ?" autocomplete="off"><div class="gl-l"></div>'; var q = U.$("input", z), l = U.$(".gl-l", z);
  function r(){ var t = U.plat(q.value.trim()), m = t.split(/\s+/).filter(Boolean), X = m.length ? F.filter(function(x){ var s = U.plat(x[2] + " " + x[3] + " " + x[4]); return m.every(function(w){ return s.indexOf(w) >= 0; }); }) : M.concat(F.filter(function(x){ return M.indexOf(x) < 0; })), g = "", h = ""; X.forEach(function(x){ if (x[2] !== g){ g = x[2]; h += "<h3>" + esc(g) + "</h3>"; } h += ligne(x); }); l.innerHTML = h || '<p class="vide">Rien pour ces mots.</p>'; } q.addEventListener("input", r); r();
}
function page(k){
  var z = U.$(".gv-p", L); if (k === "guider") z.innerHTML = "<h3>Que voulez-vous faire ?</h3>" + ETAPES.map(function(e, i){ return '<button type="button" class="gp" data-p="' + i + '">' + esc(e[0]) + "</button>"; }).join("");
  else z.innerHTML = '<dl class="gr">' + REPERES.map(function(r){ return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + "</dl>"; var v = U.$(".gv", L); v.scrollTo({top: z.offsetTop - 10, behavior: U.calme() ? "auto" : "smooth"});
}
function fermer(){ if (L.hidden) return; var v = L.classList.contains("volet"); arreter(true); if (v){ L.className = "volet"; L.classList.remove("la"); setTimeout(vider, U.calme() ? 0 : 420); } else vider(); if (avant && document.contains(avant)) avant.focus({preventScroll: true}); avant = null; function vider(){ if (etat || L.classList.contains("la")) return; L.hidden = true; L.innerHTML = ""; } }
function arreter(){ clearInterval(tm); if (demo){ demo.fin(); demo = null; } etat = null; document.body.classList.remove("expl", "guide-ouvert"); }
/* Suivre des étapes sur la vraie page : une consigne, un trait jusqu'à l'élément. */
function mener(cles){ arreter(); etat = {l: cles, i: 0}; L.className = "mene"; L.hidden = false; etape(); }
function etape(){
  clearInterval(tm); var x = f(etat.l[etat.i]); if (!x) return fermer(); vu[x[0]] = 1; try { localStorage.setItem("atlas.guide", JSON.stringify(vu)); } catch (e){}
  if (x[1] && ici() !== x[1] && !(x[1] === A.ici())) location.hash = "#" + x[1];
  L.innerHTML = '<i class="gs" hidden></i><div class="gb" role="dialog" aria-label="Guide"><b>' + esc(x[3]) + ".</b><p>" + esc(x[4]) + '</p><div class="gb-b"><button type="button" data-g="x">Arrêter</button>' + (etat.i ? '<button type="button" data-g="prec">Avant</button>' : "") + '<button type="button" class="ok" data-g="suiv">' + (etat.i < etat.l.length - 1 ? "Suite " + (etat.i + 2) + "/" + etat.l.length : "Compris") + "</button></div></div>";
  var n = 0, deja = false; tm = setInterval(function(){ var e = cible(x[0]); if (!e){ if (++n > 40) clearInterval(tm); return; } if (!deja){ deja = true; var fx = e.closest("#dock") || document.body.classList.contains("plein-ecran"); if (!fx){ var r0 = e.getBoundingClientRect(); window.scrollTo({top: Math.max(0, scrollY + r0.top - 110), behavior: U.calme() ? "auto" : "smooth"}); } } relier(e); }, 80);
}
function relier(e){ var b = U.$(".gb", L), s = U.$(".gs", L); if (!b) return; if (e.id === "dock") e = U.$(".dk-b"); var r = e.getBoundingClientRect(), H = innerHeight, bh = b.offsetHeight, bas = Math.min(H - 8, r.bottom + 8), haut = Math.max(8, r.top - 8), dessous = H - bas > bh + 20 + (e.closest("#dock") ? 0 : 84), y = dessous ? bas + 14 : haut > bh + 28 ? haut - bh - 14 : H - bh - 96; b.style.top = y + "px"; b.style.left = Math.max(14, Math.min(innerWidth - b.offsetWidth - 14, r.left)) + "px"; s.hidden = false; var l = Math.max(8, r.left - 8), w = Math.min(innerWidth - 8, r.right + 8) - l; s.style.cssText = "left:" + l + "px;width:" + w + "px;top:" + haut + "px;height:" + Math.max(20, (dessous ? bas : Math.min(bas, haut > bh + 28 ? bas : y - 14)) - haut) + "px"; }
/* Expliquer : on touche, le site répond, rien ne se déclenche. */
function expliquer(){ arreter(); etat = {e: 1}; L.className = "explique"; L.hidden = false; document.body.classList.add("expl"); L.innerHTML = '<div class="gb barre" role="status"><b>Toucher ce qu\'on ne comprend pas.</b><p></p><button type="button" class="gx" data-g="x" aria-label="Arrêter">' + I.x + '</button></div>'; }
var MOTS = {phase: ["Le moment du geste", "Effort, tenir, freiner, étirer."], origine: ["Origine", "L'attache qui bouge le moins."], insertion: ["Insertion", "L'attache qui se rapproche quand le muscle se contracte."], etirement: ["Étiré quand", "La position qui allonge le muscle."], nerf: ["Nerf", "Le câble qui commande le muscle."], sources: ["Sources", "Les études ou les guides derrière le texte."], regle: ["Les points", "Un point par scène de l'accueil. En toucher un y va."], consigne: ["La consigne", "La seule phrase à garder en tête pendant la série."], reglage: ["Se placer", "Les réglages de la machine avant de commencer."], tourner: ["Tourner le corps", "Passer de face à dos."], alerte: ["Urgence", "Les signes qui ne s'attendent pas."], "do-zone": ["La phrase", "Le résumé de la douleur. Toucher un mot pour le changer."], preuve: ["Solidité", "Le niveau de preuve des études."]};
document.addEventListener("click", function(ev){
  if (!etat || !etat.e || ev.target.closest(".gb")) return; ev.preventDefault(); ev.stopPropagation(); var e = ev.target.closest("[data-x]"), b = U.$(".gb", L), x = e && f(e.dataset.x), t = x ? [x[3], x[4]] : e && MOTS[e.dataset.x]; U.$$(".vise-x").forEach(function(q){ q.classList.remove("vise-x"); });
  if (!t){ U.$("b", b).textContent = "Rien à expliquer ici."; U.$("p", b).textContent = "Essayer un bouton, un titre ou un dessin."; return; } e.classList.add("vise-x"); U.$("b", b).textContent = t[0]; U.$("p", b).textContent = t[1]; b.classList.toggle("bas", e.getBoundingClientRect().top < innerHeight * .34 && !e.closest("#dock"));
}, true);
["pointerdown", "touchstart"].forEach(function(n){ document.addEventListener(n, function(ev){ if (etat && etat.e && !ev.target.closest(".gb") && ev.target.closest("canvas, input, .regions, .echelle, #dk-page")) ev.stopPropagation(); }, true); });
L.addEventListener("click", function(ev){
  if (ev.target.classList.contains("g-fond")) return fermer(); var b = ev.target.closest("button"); if (!b) return; var d = b.dataset;
  if (d.g === "x"){ U.$$(".vise-x").forEach(function(q){ q.classList.remove("vise-x"); }); fermer(); } else if (d.g === "suiv"){ if (++etat.i >= etat.l.length) fermer(); else etape(); } else if (d.g === "prec"){ etat.i--; etape(); }
  else if (d.e === "decouvrir"){ fermer(); location.hash = "#accueil"; } else if (d.e === "expliquer") expliquer(); else if (d.e) page(d.e); else if (d.f) mener([d.f]); else if (d.p) mener(ETAPES[+d.p][1]);
});
A.Guide = {ouvrir: ouvrir, fermer: fermer, actif: function(){ return !L.hidden; }, F: F};
U.$("#b-guide").addEventListener("click", function(){ if (L.hidden || etat) ouvrir(); else fermer(); });
})();
