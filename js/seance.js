/* Les 4 profils globaux d'entraînement (Volume / Bodybuilding, Force / Powerlifting, Résistance / Endurance musculaire, Renforcement / Santé)
   et l'aide directe « Gêne ? » pour corriger un placement ou substituer un poste en salle. Zéro carnet de séance. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc, S = A.Seance = {};

/* ---------- 1. Les 4 Profils Globaux ---------- */
S.PROFILS = {
  volume: {
    id: "volume", n: "Volume (Bodybuilding)", court: "Volume", sous: "Bodybuilding",
    obj: "Maximiser la tension mécanique et l'hypertrophie avec un coût articulaire maîtrisé.",
    poly: [["3–4", "séries"], ["6–12", "répétitions"], ["2–3", "min de repos"], ["1–2", "en réserve"]],
    iso: [["2–4", "séries"], ["10–20", "répétitions"], ["1,5–2", "min de repos"], ["0–2", "en réserve"]],
    tenue: [["2–4", "séries"], ["30–45", "s de tenue"], ["1", "min de repos"], ["Avant", "de cambrer"]],
    tempo: "2-0-1 s",
    exec: "Contrôler la descente étirée 2 à 3 s, tension continue sans élan et amplitude complète sans douleur.",
    note: "Au-delà de 90 s le gain moyen d'hypertrophie plafonne en étude, mais 2 min 30 à 3 min sur un polyarticulaire lourd préservent la charge et la technique."
  },
  force: {
    id: "force", n: "Force (Powerlifting)", court: "Force", sous: "Powerlifting",
    obj: "Maximiser le recrutement nerveux et la charge déplacée sur les mouvements fondamentaux.",
    poly: [["3–5", "séries"], ["3–6", "répétitions"], ["3–5", "min de repos"], ["2–3", "en réserve"]],
    /* Garde-fou articulaire : jamais 3–6 répétitions sur une isolation ou un gainage. */
    iso: [["2–3", "séries"], ["8–12", "répétitions"], ["2", "min de repos"], ["1–2", "en réserve"]],
    tenue: [["2–3", "séries"], ["30–45", "s de tenue"], ["1", "min de repos"], ["Gainage", "maximal"]],
    tempo: "2-1-X",
    exec: "Gainage 360° verrouillé avant chaque répétition, trajectoire identique d'une rep à l'autre, pause nette en bas et poussée explosive contrôlée.",
    note: "Garde-fou articulaire : sur les isolations d'assistance, rester à 8–12 répétitions pour protéger coudes, poignets et tendons."
  },
  resistance: {
    id: "resistance", n: "Résistance (Endurance musculaire)", court: "Résistance", sous: "Endurance musculaire",
    obj: "Repousser la fatigue locale, densifier l'effort et consolider l'endurance posturale et tendineuse.",
    poly: [["2–4", "séries"], ["15–20", "répétitions"], ["60–90", "s de repos"], ["1–2", "en réserve"]],
    iso: [["2–3", "séries"], ["15–25", "répétitions"], ["45–75", "s de repos"], ["0–1", "en réserve"]],
    tenue: [["2–4", "séries"], ["40–60", "s de tenue"], ["45", "s de repos"], ["Contrôle", "continu"]],
    tempo: "1-0-1 s",
    exec: "Rythme régulier, souffle calé sur chaque répétition et arrêt immédiat dès que la posture cède sous la brûlure.",
    note: "Repos courts et séries longues : efficace pour l'endurance locale, tant que l'alignement articulaire ne se dégrade pas en fin de série."
  },
  renfo: {
    id: "renfo", n: "Renforcement (Santé & prévention)", court: "Renforcement", sous: "Santé & prévention",
    obj: "Protéger articulations, disques et tendons (prévention, reprise, terrain fragile ou héréditaire) sans fatigue excessive.",
    poly: [["2–3", "séries"], ["8–12", "répétitions"], ["1,5–2", "min de repos"], ["3–4", "en réserve"]],
    iso: [["2–3", "séries"], ["12–15", "répétitions"], ["1–1,5", "min de repos"], ["2–3", "en réserve"]],
    tenue: [["3–4", "séries"], ["20–40", "s de tenue"], ["45–60", "s de repos"], ["Douleur", "≤ 3/10"]],
    tempo: "3-1-2 s",
    exec: "Descente lente de 3 s, zéro échec musculaire, amplitude 100 % contrôlée et gêne tolérée ≤ 3/10 uniquement si retour au calme en moins de 24 h.",
    note: "Priorité à la stabilité articulaire et à la régularité (2 séances/semaine suffisent) plutôt qu'à la charge maximale."
  }
};
S.ORDRE_P = ["volume", "force", "resistance", "renfo"];
S.profil = function(){ return S.PROFILS[U.P.profil] || S.PROFILS.volume; };
S.changerProfil = function(id){ if (!S.PROFILS[id]) return; U.garder("profil", id); };
S.reperesExo = function(e, p){ p = p || S.profil(); return p[e.ty] || p.poly; };

/* ---------- 2. Tiroir « Gêne ? » (Correction de placement ou substitution rapide en salle) ---------- */
var GENES_SPEC = {
  rowing_uni: {
    inconfort: "Léger claquement ou tension du cou / omoplate aux séries 2–3 : fixer le regard droit devant soi, abaisser l'épaule avant de tirer, stopper le coude au ras des côtes et alléger de 15 %.",
    alt: "rowing_assis",
    piste: "craquement_rachis"
  },
  rowing_smith: {
    inconfort: "Bas du dos qui chauffe ou gêne thoracique sur machine appuyée : basculer sur le rowing assis à la poulie (cales de pieds, zéro compression sur le sternum ni porte-à-faux lombaire).",
    alt: "rowing_assis",
    piste: "surcharge_lombaire_gainage"
  },
  dc_barre: {
    inconfort: "Épaule avant coincée par la barre droite : passer aux haltères coudes rentrés à 45° (poignets libres) ou à la chest press convergente.",
    alt: "dc_halteres",
    piste: "conflit_epaule"
  },
  dc_halteres: {
    inconfort: "Gêne en bas de descente : tourner les paumes à 45° (prise semi-neutre), coudes à 45° du buste, et stopper dès la ligne du torse — ou passer sur machine guidée.",
    alt: "chest_machine",
    piste: "conflit_epaule"
  },
  dm_halteres: {
    inconfort: "Épaule instable ou qui pince au-dessus de la tête : passer au développé à la poulie (guidé) ou à l'élévation frontale à la poulie (sans poussée haute).",
    alt: "dm_poulie",
    piste: "conflit_epaule"
  },
  presse: {
    inconfort: "Tension dans la nuque ou le bas du dos : relâcher totalement la tête sur le dossier sans pousser dedans, se tirer vers le fond du siège par les poignées et raccourcir la descente avant que le sacrum ne décolle.",
    alt: "leg_extension",
    piste: "cervicalgie_commune"
  },
  curl_barre: {
    inconfort: "Élancement dans l'avant-bras au lâcher de barre ou poignet tordu : abandonner la barre droite pour la barre EZ, le curl marteau ou la poulie, et desserrer les doigts sur 2 secondes après pose.",
    alt: "curl_barre_ez",
    piste: "periostite_avant_bras"
  },
  leg_curl_allonge: {
    inconfort: "Bas du dos qui pince ou qui tire en fin de série : plaquer activement le pubis dans le banc (fessiers + transverse serrés), arrêter dès que les hanches décollent ou basculer sur le leg curl assis.",
    alt: "leg_curl_assis",
    piste: "lombalgie_decollement_bassin"
  }
};

S.ouvrirGene = function(e, passerFn){
  var sp = GENES_SPEC[e.id] || {};
  var altId = sp.alt || (e.alt || []).filter(function(a){ return A.EXOS[a] && /poulie|machine|presse/i.test(A.EXOS[a].mat); })[0] || (e.alt || [])[0];
  var altEx = altId && A.EXOS[altId];
  var pains = A.DOULEURS.filter(function(d){ return d.exos.indexOf(e.id) >= 0 && d.types[0] !== "courbature"; }).sort(function(a, b){ return b.freq - a.freq; });
  var pisteId = sp.piste || (pains[0] && pains[0].id) || "";

  var c = U.feuille('<div class="coach-f"><p class="sur">' + esc(e.n) + '</p><h2>Gêne sur ce geste ?</h2>' +
    '<h3>1. Léger claquement ou inconfort d\'appui (sans douleur vive)</h3>' +
    '<p>' + esc(sp.inconfort || "Réduire la charge de 10 à 15 %, vérifier l'alignement du poignet, l'abaissement des épaules et l'absence de poussée de la nuque contre le dossier.") + "</p>" +
    (altEx ? '<p style="margin-top:10px"><button type="button" class="bt sec" data-sw="' + altEx.id + '"><span>Basculer sur ' + esc(altEx.n) + "</span></button></p>" : "") +
    '<h3>2. Pincement net ou douleur qui monte à chaque répétition</h3>' +
    '<p>Arrêter immédiatement cet exercice : continuer sous douleur dégrade le placement et irrite le tendon.</p>' +
    (altEx ? '<p style="margin-top:10px"><button type="button" class="bt" data-sw="' + altEx.id + '"><span>Voir l\'alternative guidée : ' + esc(altEx.n) + "</span></button></p>" : "") +
    (pisteId ? '<div class="lns" style="margin-top:12px"><a href="#douleur-' + U.lien(pisteId) + '">Voir la piste correspondante dans Douleurs</a></div>' : "") +
    '<h3>3. Claquement sec avec perte de force, décharge ou malaise</h3>' +
    '<p class="alerte-sec"><b>Arrêt complet.</b> Ne jamais retester le muscle à froid. En cas d\'oppression thoracique, malaise ou mal de tête brutal inédit : <a href="tel:15" style="color:var(--rouge);font-weight:800;text-decoration:underline">appeler le 15 / 112</a>.</p>' +
    '</div>', {titre: "Adapter en cas de gêne · " + e.n});

  c.addEventListener("click", function(ev){
    var b = ev.target.closest("[data-sw]"); if (!b) return;
    var n = A.EXOS[b.dataset.sw]; if (!n) return;
    U.fermer();
    if (passerFn) passerFn(n); else A.vers("exo-" + U.lien(n.id));
    U.toast("Basculé sur " + n.n);
  });
};
})();
