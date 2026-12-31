/* Page dédiée Renforcement & Prévention (#renfo) :
   8 profils fragilités/hérédité, 6 familles de sports (micro-dosage 15 min) et protocole 3 paliers.
   Grammaire visuelle Atlas pure (typo, filets, onglets .ong, plis .plis, 0 jargon bodybuilding). */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc;
var mem = {ong: "fragilites", frag: "lombaires", phase: 0, sport: "course_trail", etat: -1};

A.PageRenfo = function(h, arg){
  var R = A.RENFO;
  if (!R){ h.innerHTML = '<div class="p"><p class="vide">Données de renforcement indisponibles.</p></div>'; return {detruire: function(){}}; }

  function appliquerArg(a){
    if (!a) return;
    if (a === "fragilites" || a === "sports" || a === "protocole"){ mem.ong = a; return; }
    var f = R.fragilites.filter(function(x){ return x.id === a; })[0];
    if (f){ mem.ong = "fragilites"; mem.frag = f.id; mem.phase = 0; return; }
    var s = R.sports.filter(function(x){ return x.id === a || x.id.indexOf(a) === 0; })[0];
    if (s){ mem.ong = "sports"; mem.sport = s.id; return; }
  }
  appliquerArg(arg);

  h.innerHTML = '<div class="p p-renfo">' +
    '<header class="rf-h"><p class="eti"><span>Renforcer &amp; Protéger</span><span class="pt">Prévention active</span></p>' +
      U.affiche("Construire|un corps durable.", {b: "h1", max: 82}) +
      '<p class="rf-sub">Protocoles progressifs pour protéger un terrain fragile ou héréditaire (dos, hernie, articulations) et préparer chaque sport sans surcharger la récupération.</p>' +
    '</header>' +
    '<nav class="ong rf-ong" role="tablist" aria-label="Volets du guide renforcement">' +
      '<button type="button" role="tab" data-ong="fragilites">Fragilités &amp; Hérédité</button>' +
      '<button type="button" role="tab" data-ong="sports">Prépa Sports</button>' +
      '<button type="button" role="tab" data-ong="protocole">Protocole 3 paliers</button>' +
    '</nav>' +
    '<div class="rf-z"></div>' +
  '</div>';

  var z = U.$(".rf-z", h), ongs = U.$$(".rf-ong button", h);

  function carteExoRenfo(item, i){
    var ex = A.EXOS[item.id];
    var nom = ex ? ex.n : item.id.replace(/_/g, " ");
    var mat = ex ? ex.mat : "Poids du corps";
    var cible = ex ? ex.r[0][0] : "";
    return '<a class="rf-ex" href="#exo-' + U.lien(item.id) + '">' +
      '<span class="vn" aria-hidden="true"><b>0' + (i + 1) + '</b></span><i class="fil"></i>' +
      '<span class="rf-ex-t"><small class="pt">' + esc(item.dose) + '</small><b>' + esc(nom) + '</b><small>' + esc(item.note) + (cible ? ' · <em>' + esc(mat) + '</em>' : '') + '</small></span>' +
      '<span class="rf-voir" aria-hidden="true">Fiche ›</span></a>';
  }

  function rendreFragilites(){
    var f = R.fragilites.filter(function(x){ return x.id === mem.frag; })[0] || R.fragilites[0];
    var ph = f.phases[mem.phase] || f.phases[0];
    return '<div class="rf-chips" role="group" aria-label="Choisir une zone ou fragilité">' +
      R.fragilites.map(function(x){
        return '<button type="button" data-frag="' + x.id + '" aria-pressed="' + (x.id === f.id) + '">' + esc(x.court) + '</button>';
      }).join("") +
    '</div>' +
    '<article class="rf-card">' +
      '<p class="eti"><span>Pour qui</span><span>Preuve ' + (f.ev === "A" ? "forte" : "modérée") + '</span></p>' +
      '<h2 class="rf-titre">' + esc(f.titre) + '</h2>' +
      '<p class="rf-pour">' + esc(f.pour_qui) + '</p>' +
      '<p class="rf-meca">' + esc(f.mecanisme) + '</p>' +

      '<div class="rf-phead"><p class="eti"><span>Choisir votre palier actuel</span><span>' + esc(ph.duree) + '</span></p>' +
        '<div class="ong rf-ph" role="tablist" aria-label="Paliers de progression">' +
          f.phases.map(function(p, i){
            return '<button type="button" role="tab" data-ph="' + i + '" aria-selected="' + (i === mem.phase) + '">' + esc(p.n) + '</button>';
          }).join("") +
        '</div>' +
      '</div>' +

      '<div class="rf-routine">' +
        '<div class="rf-rtop"><p class="gros">' + esc(ph.but) + '</p>' +
          '<div class="rf-rmeta"><span>Matériel : <b>' + esc(ph.mat) + '</b></span><span>Repos : <b>~1 min</b></span></div>' +
        '</div>' +
        '<div class="rf-exl">' + ph.exos.map(carteExoRenfo).join("") + '</div>' +
      '</div>' +

      '<div class="rf-duo">' +
        '<section><h3>3 règles d\'or</h3><ul class="oui">' + f.regles_or.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") + '</ul></section>' +
        '<section><h3>À éviter au début</h3><ul class="non">' + f.a_eviter.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") + '</ul></section>' +
      '</div>' +

      '<div class="alerte-sec rf-red"><b>Quand consulter avant de renforcer :</b> ' + esc(f.drapeaux_rouges) +
        ' <a href="#douleur-zone-' + U.lien(f.douleurZone) + '" style="color:var(--rouge);font-weight:800;text-decoration:underline;margin-left:4px">J\'ai mal maintenant → Trier dans Douleurs</a></div>' +

      '<details class="plis rf-sci"><summary>Pourquoi ça fonctionne &amp; sources scientifiques</summary>' +
        '<p class="petit" style="margin-top:8px">Les repères ci-dessus s\'appuient sur les recommandations cliniques internationales (HAS, JOSPT, Cochrane, BJSM). La douleur tolérable pendant l\'exercice reste <= 3/10 avec retour au calme en moins de 24 h.</p>' +
        U.preuve(f.ev) + U.sources(f.src) +
      '</details>' +
    '</article>';
  }

  function rendreSports(){
    var s = R.sports.filter(function(x){ return x.id === mem.sport; })[0] || R.sports[0];
    return '<div class="rf-chips" role="group" aria-label="Choisir une famille de sport">' +
      R.sports.map(function(x){
        return '<button type="button" data-sp="' + x.id + '" aria-pressed="' + (x.id === s.id) + '">' + esc(x.court) + '</button>';
      }).join("") +
    '</div>' +
    '<article class="rf-card">' +
      '<p class="eti"><span>Routine préventive</span><span>15 min · 2× / semaine · Sans échec</span></p>' +
      '<h2 class="rf-titre">' + esc(s.titre) + '</h2>' +
      '<p class="rf-pour">' + esc(s.sous) + '</p>' +

      '<section class="rf-zones"><h3>Top 3 zones exposées</h3><ul class="trait">' +
        s.zones_exposees.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join("") +
      '</ul></section>' +

      '<div class="rf-routine">' +
        '<div class="rf-rtop"><p class="eti"><span>Routine prête (4 exercices)</span><span>Effort modéré 6–8/10</span></p>' +
          '<div class="rf-rmeta"><span>Maison ou fin de séance</span><span>Repos : <b>~1 min</b></span></div>' +
        '</div>' +
        '<div class="rf-exl">' + s.routine_15min.map(carteExoRenfo).join("") + '</div>' +
      '</div>' +

      '<section class="rf-quand"><h3>Quand la placer sans casser la récupération</h3><p>' + esc(s.quand_placer) + '</p></section>' +

      '<details class="plis rf-sci"><summary>Preuves &amp; sources scientifiques</summary>' +
        '<p class="petit" style="margin-top:8px">Les méta-analyses montrent que le renforcement progressif en micro-dosage réduit d\'environ 50 % les blessures de surutilisation et de 33 % les blessures traumatiques sportives.</p>' +
        U.preuve(s.ev) + U.sources(s.src) +
      '</details>' +
    '</article>';
  }

  function rendreProtocole(){
    var ETATS = [
      ["J'ai une gêne récente ou je sors d'une crise", 0, "Démarrer au Palier 01 (Calmer & réveiller) : 10 min d'isométrie et de contrôle doux, 3×/semaine."],
      ["Plus de douleur au repos, mais ça coince dès que je force", 1, "Démarrer au Palier 02 (Consolider) : charges légères en tempo lent (3 s descente), 2–3×/semaine."],
      ["Aucune douleur : je veux prévenir (hérédité ou sport)", 2, "Démarrer au Palier 02 sur 2 semaines pour la technique, puis passer au Palier 03 (Blinder, 2×15 min/sem)."]
    ];
    return '<div class="rf-regles">' + R.regles.map(function(r){
      return '<div class="rf-reg"><span class="vn"><b>' + esc(r[0]) + '</b></span><div><b>' + esc(r[1]) + '</b><p>' + esc(r[2]) + '</p></div></div>';
    }).join("") + '</div>' +

    '<section class="rf-triage"><p class="eti"><span>Où en êtes-vous aujourd\'hui ?</span><span>1 clic</span></p>' +
      '<div class="rf-etats">' + ETATS.map(function(e, i){
        return '<button type="button" data-etat="' + i + '" aria-pressed="' + (mem.etat === i) + '">' + esc(e[0]) + '</button>';
      }).join("") + '</div>' +
      (mem.etat >= 0 ? '<p class="rf-rep">' + esc(ETATS[mem.etat][2]) + ' <button type="button" class="rf-go-f" data-go-ph="' + ETATS[mem.etat][1] + '">Voir les exercices →</button></p>' : '') +
    '</section>' +

    '<div class="rf-steps">' + R.protocole.map(function(p){
      return '<article class="rf-step"><span class="vn"><b>' + esc(p.n) + '</b></span><i class="fil"></i><div>' +
        '<p class="eti"><span>' + esc(p.titre) + '</span><span>' + esc(p.duree) + '</span></p>' +
        '<p class="gros" style="margin-top:6px">' + esc(p.quand) + '</p>' +
        '<p style="margin-top:8px">' + esc(p.comment) + '</p>' +
        '<p class="petit" style="margin-top:8px"><b>Critère de passage :</b> ' + esc(p.seuil) + '</p>' +
      '</div></article>';
    }).join("") + '</div>' +

    '<details class="plis rf-sci"><summary>Fondements scientifiques du protocole</summary>' +
      U.preuve("A") + U.sources(["smith2017", "lauersen2018", "who2020", "battie2009", "hayden2021"]) +
    '</details>';
  }

  function peindre(majHash){
    ongs.forEach(function(b){ b.setAttribute("aria-selected", b.dataset.ong === mem.ong ? "true" : "false"); });
    z.innerHTML = mem.ong === "fragilites" ? rendreFragilites() : mem.ong === "sports" ? rendreSports() : rendreProtocole();
    if (majHash){
      var slug = mem.ong === "fragilites" ? "renfo-" + U.lien(mem.frag) : mem.ong === "sports" ? "renfo-" + U.lien(mem.sport) : "renfo-protocole";
      try { history.replaceState(null, "", "#" + slug); A.icih(slug); } catch (e){}
    }
    var sub = mem.ong === "fragilites" ? (R.fragilites.filter(function(x){ return x.id === mem.frag; })[0] || R.fragilites[0]).court
      : mem.ong === "sports" ? (R.sports.filter(function(x){ return x.id === mem.sport; })[0] || R.sports[0]).court
      : "Protocole 3 paliers";
    A.dock("renfo", A.sensDock, {t: "Renforcer", s: sub});
    A.sensDock = 0;
  }

  h.addEventListener("click", function(ev){
    var b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.ong){ mem.ong = b.dataset.ong; peindre(true); return; }
    if (b.dataset.frag){ mem.frag = b.dataset.frag; mem.phase = 0; peindre(true); return; }
    if (b.dataset.ph != null){ mem.phase = +b.dataset.ph; peindre(false); return; }
    if (b.dataset.sp){ mem.sport = b.dataset.sp; peindre(true); return; }
    if (b.dataset.etat != null){ mem.etat = +b.dataset.etat; peindre(false); return; }
    if (b.dataset.goPh != null){ mem.ong = "fragilites"; mem.phase = +b.dataset.goPh; peindre(true); return; }
  });

  U.ajuster(h);
  peindre(false);
  return {
    aller: function(a){ appliquerArg(a); peindre(false); },
    detruire: function(){}
  };
};
})();
