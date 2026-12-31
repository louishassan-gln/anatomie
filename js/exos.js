/* Les exercices. r : muscles dans l'ordre [nom, structures, rôle, pourquoi] ; P principal, S secondaire, T stabilisateur.
   sci : encadré « ce que dit la science » {t titre, l phrases, ev niveau de preuve, src}
   hv : autres noms (recherche) · moi : fait partie de la sélection de départ · ty : poly, iso, tenue · et : où le muscle n°1 est le plus chargé */
(function(){
"use strict";
var A = window.ATLAS = window.ATLAS || {};
var CO = ["sus_epineux", "sous_epineux", "petit_rond", "sous_scapulaire"], TRI = ["triceps_lat", "triceps_med", "triceps_long"], QUAD = ["vaste_lateral", "vaste_medial", "vaste_intermediaire"], BI = ["biceps_long", "biceps_court"], FL = ["flechisseurs_doigts", "flechisseur_radial_carpe", "flechisseur_ulnaire_carpe"], EX = ["extenseurs_radiaux_carpe", "extenseur_doigts", "extenseur_ulnaire_carpe"], ISCH = ["bf_long", "semi_tendineux", "semi_membraneux"], GAS = ["gastro_med", "gastro_lat"], TM = ["trap_moyen", "rhomboides"];
var E = {
/* ---------- Pousser ---------- */
dc_halteres: {n: "Développé couché, haltères", hv: "bench press dumbbell dc", mat: "Haltères", cat: "Pousser", moi: 1, ty: "poly", et: "en bas",
  r: [["Milieu du pectoral", ["pec_stern"], "P", "Il ramène le bras devant la poitrine. C'est tout le trajet de l'haltère."], ["Bas du pectoral", ["pec_abd"], "S", "Banc à plat, il pousse presque autant. Dès que le banc s'incline, il travaille moins."], ["Triceps", TRI, "S", "Il tend le coude, surtout sur la fin."], ["Épaule avant", ["delt_ant"], "S", "Il aide à lever le bras."], ["Haut du pectoral", ["pec_clav"], "S", "Plus on incline le banc, plus il prend le relais."], ["Dentelé, coiffe", ["dentele_anterieur"].concat(CO), "T", "Ils tiennent l'omoplate et l'épaule en place."]],
  cue: "Pousser avec la poitrine, pas avec les coudes.", regl: ["Banc à plat", "Haltères posés sur les cuisses avant de s'allonger"],
  fais: ["Omoplates serrées et basses avant de s'allonger.", "Descendre coudes à 45 à 60° du buste, 2 à 3 secondes.", "Pieds ancrés, fessiers contractés."], evite: ["Coudes ouverts à 90° sous charge lourde.", "Épaules qui avancent en haut."], alt: ["chest_machine", "dc_barre", "pompes"], src: ["stastny2017", "ridao2020"]},
di_halteres: {n: "Développé incliné, haltères", hv: "incline bench press dumbbell couché incliné", mat: "Haltères", cat: "Pousser", moi: 1, ty: "poly", et: "en bas",
  r: [["Haut du pectoral", ["pec_clav"], "P", "Le banc incliné aligne la poussée avec ses fibres, attachées à la clavicule."], ["Épaule avant", ["delt_ant"], "S", "Au-delà de 45°, il prend la place du pectoral."], ["Triceps", TRI, "S", "Il tend le coude."], ["Milieu du pectoral", ["pec_stern"], "S", "Il aide, moins qu'à plat."], ["Dentelé, coiffe", ["dentele_anterieur"].concat(CO), "T", "Ils stabilisent l'épaule."]],
  cue: "Monter vers le haut de la poitrine, pas vers le visage.", regl: ["Dossier à 30° ; au-delà de 45°, l'épaule domine", "Haltères tournés d'environ 45°, en V vus de dessus"],
  fais: ["Poignets droits, dans l'axe des avant-bras.", "Bomber la poitrine, garder un léger creux dans le bas du dos.", "Descendre jusqu'à sentir l'étirement sous la clavicule.", "Coudes un peu rentrés, environ 45 à 60° du buste."], evite: ["Banc trop vertical.", "Fesses qui décollent pour finir la série."], alt: ["chest_incline_machine", "chest_press_poulies_basses", "ecarte_incline_poulie"], src: ["ridao2020", "lauver2016"]},
chest_press_poulies_basses: {n: "Chest press poulies basses, debout", hv: "développé incliné poulie low cable chest press low cable fly haut des pecs écarté poulie basse debout", mat: "Poulie", cat: "Pousser", moi: 1, ty: "poly", et: "régulier",
  r: [["Haut du pectoral", ["pec_clav"], "P", "Les câbles tirent vers le bas et l'arrière : pousser vers l'avant et le haut suit ses fibres. C'est la version debout du développé incliné à la machine."], ["Épaule avant", ["delt_ant"], "S", "Il lève le bras. Plus les mains montent, plus il prend de travail."], ["Triceps", TRI, "S", "Il tend le coude."], ["Milieu du pectoral", ["pec_stern"], "S", "Il rapproche les bras."], ["Abdos, fessiers", ["droit_abdomen", "transverse", "oblique_externe", "grand_fessier"], "T", "Ils empêchent les câbles de tirer le buste en arrière."]],
  cue: "Pousser vers l'avant et le haut, comme sur la machine inclinée.", regl: ["Deux poulies basses, réglées sous le niveau des coudes", "Dos aux poulies, un pied devant, buste à peine penché"], fais: ["Départ coudes pliés, mains au niveau des pectoraux.", "Finir mains rapprochées, à hauteur du menton.", "Laisser les coudes reculer lentement jusqu'à l'étirement."], evite: ["Ouvrir les bras presque tendus : le geste devient un écarté.", "Monter les mains au-dessus des yeux : l'épaule prend le travail.", "Cambrer pour finir."], alt: ["chest_incline_machine", "di_halteres", "ecarte_incline_poulie"], src: ["ridao2020"]},
chest_press_poulie_uni: {n: "Chest press un bras, à la poulie", hv: "single arm cable press écarté poulie un bras développé unilatéral", mat: "Poulie", uni: 1, cat: "Pousser", moi: 1, ty: "poly", et: "régulier",
  r: [["Milieu du pectoral", ["pec_stern"], "P", "Il ramène le bras devant la poitrine, jusqu'à la ligne du milieu."], ["Bas du pectoral", ["pec_abd"], "S", "Il pousse avec lui."], ["Triceps", TRI, "S", "Il tend le coude."], ["Épaule avant", ["delt_ant"], "S", "Il accompagne la poussée."], ["Haut du pectoral", ["pec_clav"], "S", "Il aide à finir vers l'intérieur."], ["Obliques, transverse", ["oblique_externe", "oblique_interne", "transverse"], "T", "Un seul bras pousse : ils empêchent le buste de tourner."]],
  cue: "Main au niveau du pectoral au départ, devant le sternum à la fin.", regl: ["Poulie à hauteur de poitrine, derrière soi, un peu sur le côté", "Un genou au sol : celui du bras qui travaille"], fais: ["Au retour, garder le coude plié : la main s'arrête à côté du pectoral.", "S'éloigner de la poulie pour que le câble reste tendu.", "Finir devant, vers la ligne du milieu."], evite: ["Laisser le bras partir tendu derrière le corps.", "Tourner le buste pour finir."], alt: ["chest_machine", "ecarte_machine", "dc_halteres"], src: ["stastny2017"]},
chest_incline_machine: {n: "Développé incliné, machine", hv: "incline chest press machine", mat: "Machine", cat: "Pousser", moi: 1, ty: "poly", et: "en bas",
  r: [["Haut du pectoral", ["pec_clav"], "P", "La machine pousse vers le haut, dans l'axe de ses fibres."], ["Épaule avant", ["delt_ant"], "S", "Il lève le bras."], ["Triceps", TRI, "S", "Il tend le coude."], ["Milieu du pectoral", ["pec_stern"], "S", "Il aide à rapprocher les bras."]],
  cue: "Coudes un peu rentrés, poitrine sortie.", regl: ["Siège : poignées au niveau du haut de la poitrine", "Dos collé, omoplates basses"], fais: ["Laisser les coudes reculer jusqu'à l'étirement.", "Pousser sans verrouiller sec."], evite: ["Siège trop bas : les épaules montent.", "Épaules qui décollent du dossier."], alt: ["chest_press_poulies_basses", "di_halteres"], src: ["ridao2020"]},
chest_machine: {n: "Chest press, machine", hv: "développé assis convergent", mat: "Machine", cat: "Pousser", moi: 1, ty: "poly", et: "en bas",
  r: [["Milieu du pectoral", ["pec_stern"], "P", "Il ramène les bras devant la poitrine."], ["Bas du pectoral", ["pec_abd"], "S", "Il pousse avec lui, surtout si les mains finissent un peu plus bas."], ["Triceps", TRI, "S", "Il tend le coude."], ["Épaule avant", ["delt_ant"], "S", "Il accompagne la poussée."], ["Haut du pectoral", ["pec_clav"], "S", "Il aide un peu."]],
  cue: "Poignées au milieu de la poitrine.", regl: ["Siège : mains à hauteur du milieu des pectoraux", "Coudes un peu plus bas que les mains"], fais: ["Épaules basses et en arrière.", "Retour lent, 2 à 3 secondes."], evite: ["Coudes plus hauts que les poignées.", "Aller chercher une amplitude qui tire sur l'épaule."], alt: ["dc_halteres", "pompes", "chest_press_poulie_uni", "chest_decline_poulie"], src: ["stastny2017"]},
chest_decline_poulie: {n: "Développé décliné, poulies hautes", hv: "développé couché décliné machine bas des pecs", mat: "Poulie", cat: "Pousser", moi: 1, ty: "poly", et: "régulier",
  r: [["Bas du pectoral", ["pec_abd"], "P", "La poussée descend : ce sont ses fibres qui tirent le bras vers le bas."], ["Milieu du pectoral", ["pec_stern"], "S", "Il ramène les bras vers le centre."], ["Triceps", TRI, "S", "Il tend le coude."], ["Épaule avant", ["delt_ant"], "S", "Peu : le bras ne monte pas."], ["Grand dorsal", ["grand_dorsal"], "T", "Il aide à abaisser le bras."]],
  cue: "Pousser droit vers le bas, sans écarter.", regl: ["Poulies tout en haut", "Un pas devant, buste penché en avant"], fais: ["Coudes proches du corps.", "Finir mains devant le nombril."], evite: ["Transformer le geste en écarté.", "Se redresser à chaque répétition."], alt: ["dips", "chest_machine", "chest_press_poulie_uni"], src: ["ridao2020"]},
ecarte_machine: {n: "Écarté, machine", hv: "pec deck butterfly chest fly", mat: "Machine", cat: "Pousser", moi: 1, ty: "iso", et: "bras ouverts",
  r: [["Milieu du pectoral", ["pec_stern"], "P", "Il rapproche les bras, sans l'aide du triceps."], ["Bas du pectoral", ["pec_abd"], "S", "Il ferme avec lui, plus encore si les poignées sont basses."], ["Haut du pectoral", ["pec_clav"], "S", "Il ferme avec lui, plus encore si les poignées sont hautes."], ["Épaule avant", ["delt_ant"], "S", "Il accompagne."], ["Coraco-brachial, biceps", ["coracobrachial", "biceps_court"], "T", "Ils tiennent le bras."]],
  cue: "Rapprocher les coudes, pas les mains.", regl: ["Siège : poignées à hauteur de la poitrine", "Option montrée ici : s'asseoir un peu avancé, le haut du dos seul contre le dossier"], fais: ["Coudes légèrement pliés, toujours au même angle.", "Omoplates serrées et basses, surtout en position avancée.", "Une seconde bras fermés."], evite: ["Épaules qui roulent vers l'avant.", "Garder la position avancée si l'épaule tire : reculer sur le siège."], alt: ["ecarte_incline_poulie", "chest_press_poulie_uni", "chest_machine"],
  sci: {t: "S'avancer sur le siège", l: ["Aucune étude trouvée sur ce réglage précis.", "L'idée est plausible : le corps avance, les bras s'ouvrent plus loin derrière, le pectoral part plus étiré. En moyenne, travailler muscle long fait grossir au moins autant, et parfois un peu plus, mais ce n'est pas mesuré sur cette machine.", "Le prix à payer : le dos est moins calé et l'avant de l'épaule plus exposé. Au développé couché, serrer les omoplates réduit la force qui pousse l'épaule vers l'arrière : le même réflexe a du sens ici."], ev: "C", src: ["wolf2023", "noteboom2024"]}, src: ["wolf2023", "noteboom2024"]},
ecarte_incline_poulie: {n: "Écarté à la poulie vers le haut, sur banc", hv: "incline cable fly low to high crossover haut des pecs écarté poulie basse banc incliné", mat: "Poulie", cat: "Pousser", moi: 1, ty: "iso", et: "bras ouverts",
  r: [["Haut du pectoral", ["pec_clav"], "P", "Du bas vers le haut et le centre : c'est le trajet de ses fibres."], ["Milieu du pectoral", ["pec_stern"], "S", "Il rapproche les bras."], ["Épaule avant", ["delt_ant"], "S", "Il lève le bras."], ["Biceps court, coraco-brachial", ["biceps_court", "coracobrachial"], "T", "Ils tiennent le coude au même angle."]],
  cue: "Dessiner un arc, des hanches vers le haut de la poitrine.", regl: ["Banc entre deux poulies basses, dossier presque droit (environ 60°)", "Poignées prises avant de s'adosser"], fais: ["Coudes légèrement pliés, toujours au même angle.", "Dos calé, poitrine ouverte.", "Une seconde mains rapprochées, devant le haut de la poitrine."], evite: ["Plier les coudes pour finir : le geste devient un développé.", "Charge trop lourde : le trajet change à chaque répétition."], alt: ["chest_press_poulies_basses", "ecarte_machine", "di_halteres"], src: ["ridao2020", "wolf2023"]},
dc_barre: {n: "Développé couché, barre", hv: "bench press barbell", mat: "Barre", cat: "Pousser", ty: "poly", et: "en bas",
  r: [["Milieu du pectoral", ["pec_stern"], "P", "Il ramène le bras devant la poitrine."], ["Bas du pectoral", ["pec_abd"], "S", "Barre posée sur le bas du sternum, il pousse presque autant."], ["Triceps", TRI, "S", "Autant sollicité que le pectoral quand c'est lourd."], ["Épaule avant", ["delt_ant"], "S", "Il aide au départ."], ["Haut du pectoral", ["pec_clav"], "S", "Il aide un peu."], ["Dentelé, coiffe", ["dentele_anterieur"].concat(CO), "T", "Ils tiennent l'épaule."]],
  cue: "Barre sur le bas du sternum, sans rebond.", regl: ["Barre au-dessus des yeux au départ", "Sécurités ou pareur près de l'échec"], fais: ["Omoplates serrées et basses.", "Coudes à 45 à 70° du buste."], evite: ["Coudes à 90°.", "Rebond sur la poitrine."], alt: ["dc_halteres", "chest_machine"], src: ["stastny2017"]},
pompes: {n: "Pompes", hv: "push up", mat: "Poids du corps", cat: "Pousser", ty: "poly", et: "en bas",
  r: [["Milieu du pectoral", ["pec_stern"], "P", "Il ramène les bras devant la poitrine."], ["Bas du pectoral", ["pec_abd"], "S", "Mains surélevées sur un banc, il prend plus de place. Pieds surélevés, moins."], ["Triceps", TRI, "S", "Il tend le coude, plus encore mains serrées."], ["Épaule avant", ["delt_ant"], "S", "Il accompagne."], ["Dentelé antérieur", ["dentele_anterieur"], "S", "L'omoplate est libre : il travaille plus qu'au banc."], ["Abdos", ["droit_abdomen", "transverse", "oblique_externe"], "T", "Ils gardent le corps droit."]],
  cue: "Un seul bloc, des talons à la tête.", regl: ["Trop dur : mains sur un banc", "Trop facile : pieds surélevés"], fais: ["Poitrine près du sol.", "Coudes à 45°."], evite: ["Bassin qui tombe.", "Tête qui plonge."], alt: ["chest_machine", "dc_halteres"], src: ["stastny2017"]},
dips: {n: "Dips (buste droit)", hv: "triceps dip lesté", mat: "Barres parallèles", cat: "Pousser", moi: 1, ty: "poly", et: "en bas",
  r: [["Triceps", TRI, "P", "Il tend le coude sous le poids du corps. Buste droit, il domine."], ["Bas du pectoral", ["pec_abd"], "S", "Pencher le buste en avant lui donne plus de travail."], ["Milieu du pectoral", ["pec_stern"], "S", "Il aide, moins que le bas."], ["Épaule avant", ["delt_ant"], "S", "Étirée en bas : c'est elle qui se plaint la première."], ["Bas du trapèze, dentelé", ["trap_inf", "dentele_anterieur"], "T", "Ils gardent les épaules basses."]],
  cue: "Descendre tout le dos, pas seulement la tête.", regl: ["Barres serrées : plus de triceps", "Arrêt quand le bras est parallèle au sol"], fais: ["Pousser les épaules loin des oreilles.", "Buste vertical, coudes vers l'arrière."], evite: ["Descendre trop bas si l'épaule tire.", "Ajouter du poids avant 10 répétitions propres."], alt: ["triceps_corde", "triceps_uni", "chest_decline_poulie"], src: ["wolf2023"]},
dm_halteres: {n: "Développé militaire, haltères", hv: "shoulder press overhead dumbbell épaules", mat: "Haltères", cat: "Pousser", moi: 1, ty: "poly", et: "à mi-course",
  r: [["Épaule avant", ["delt_ant"], "P", "Il lève le bras devant et au-dessus."], ["Épaule côté", ["delt_moy"], "S", "Il écarte le bras du corps."], ["Triceps", TRI, "S", "Il tend le coude en haut."], ["Haut du pectoral", ["pec_clav"], "S", "Il aide au départ."], ["Trapèze, dentelé", ["trap_sup", "trap_inf", "dentele_anterieur"], "T", "Ils font tourner l'omoplate pour laisser passer le bras."]],
  cue: "Coudes un peu devant le corps, pas sur les côtés.", regl: ["Dossier un cran avant la verticale", "Élan des genoux pour monter les haltères"], fais: ["Avant-bras verticaux.", "Abdos serrés, bas du dos collé."], evite: ["Cambrer pour finir.", "Coudes ouverts à 180°."], alt: ["dm_poulie", "elev_frontale"], src: ["mckean2015"]},
dm_poulie: {n: "Développé épaules, poulies", hv: "développé militaire poulie shoulder press cable", mat: "Poulie", cat: "Pousser", moi: 1, ty: "poly", et: "régulier",
  r: [["Épaule avant", ["delt_ant"], "P", "Il lève le bras devant et au-dessus."], ["Épaule côté", ["delt_moy"], "S", "Les câbles tirent vers l'extérieur : il travaille un peu plus."], ["Triceps", TRI, "S", "Il tend le coude."], ["Trapèze, dentelé", ["trap_sup", "trap_inf", "dentele_anterieur"], "T", "Ils font tourner l'omoplate."]],
  cue: "Pousser vers le haut, sans laisser les câbles ouvrir les bras.", regl: ["Poulies sous les coudes", "Banc entre les deux poulies"], fais: ["Même trajet des deux côtés.", "Tension gardée en bas."], evite: ["Poulies trop loin derrière.", "Cambrer."], alt: ["dm_halteres", "elev_frontale"], src: ["mckean2015"]},
elev_frontale: {n: "Élévation frontale à la poulie, un bras", hv: "front raise cable", mat: "Poulie", uni: 1, cat: "Pousser", moi: 1, ty: "iso", et: "régulier",
  r: [["Épaule avant", ["delt_ant"], "P", "Il lève le bras devant, seul ou presque."], ["Haut du pectoral", ["pec_clav"], "S", "Il aide jusqu'à l'horizontale."], ["Épaule côté", ["delt_moy"], "S", "Il guide le bras."], ["Dentelé, trapèze", ["dentele_anterieur", "trap_inf"], "T", "Ils tournent l'omoplate."]],
  cue: "Pouce vers le haut, monter à hauteur d'épaule.", regl: ["Poulie basse, dos à la poulie", "Tenir le câble directement, sans poignée"], fais: ["Buste légèrement rentré, immobile.", "Arrêter à l'horizontale."], evite: ["Balancer le buste.", "Partir vers l'intérieur : ça devient un écarté."], alt: ["dm_halteres", "dm_poulie"], src: ["schoenfeld2017load"]},
elev_lat_poulie: {n: "Élévation latérale à la poulie, un bras", hv: "lateral raise cable single arm", mat: "Poulie", uni: 1, cat: "Pousser", moi: 1, ty: "iso", et: "en bas",
  r: [["Épaule côté", ["delt_moy"], "P", "Il écarte le bras du corps. C'est lui qui élargit la silhouette."], ["Sus-épineux", ["sus_epineux"], "S", "Il lance le mouvement."], ["Épaule avant", ["delt_ant"], "S", "Il aide si le bras part devant."], ["Trapèze", ["trap_sup", "trap_inf"], "T", "Au-dessus de l'horizontale, il prend le relais."]],
  cue: "Pousser la main loin sur le côté, pas vers le haut.", regl: ["Poulie basse (cran 8 à 10 sur une poulie double)", "Pieds joints près de la poulie, corps penché vers l'extérieur"], fais: ["Coude à peine plié, poignet neutre.", "S'arrêter à 90°."], evite: ["Hausser l'épaule.", "Monter la main plus haut que l'épaule : le cou et le haut du dos prennent le relais."], alt: ["elev_lat_halteres"], src: ["larsen2025"]},
elev_lat_halteres: {n: "Élévation latérale, haltères", hv: "lateral raise dumbbell", mat: "Haltères", cat: "Pousser", moi: 1, ty: "iso", et: "en haut",
  r: [["Épaule côté", ["delt_moy"], "P", "Il écarte le bras du corps."], ["Sus-épineux", ["sus_epineux"], "S", "Il lance le mouvement."], ["Épaule avant", ["delt_ant"], "S", "Il aide si les bras partent devant."], ["Trapèze", ["trap_sup", "trap_inf"], "T", "Il finit au-dessus de l'horizontale."]],
  cue: "Épaules basses, coudes vers les murs.", regl: ["Assis : moins d'élan", "Bras légèrement devant le corps"], fais: ["Monter jusqu'à l'horizontale.", "Redescendre en 2 à 3 secondes."], evite: ["Élan du buste.", "Épaules aux oreilles."], alt: ["elev_lat_poulie"], src: ["larsen2025"]},
/* ---------- Tirer ---------- */
oiseau_machine: {n: "Oiseau, machine", hv: "rear delt reverse fly arrière épaule", mat: "Machine", cat: "Tirer", moi: 1, ty: "iso", et: "bras ouverts",
  r: [["Épaule arrière", ["delt_post"], "P", "Il ouvre le bras vers l'arrière."], ["Trapèze moyen, rhomboïdes", TM, "S", "Ils serrent les omoplates. Omoplates fixes, ils travaillent moins."], ["Sous-épineux, petit rond", ["sous_epineux", "petit_rond"], "S", "Ils tournent le bras vers l'extérieur."]],
  cue: "Ouvrir avec les coudes, omoplates presque fixes.", regl: ["Poignées à hauteur d'épaule", "Un bras à la fois : se placer de côté pour plus d'amplitude"], fais: ["Bras presque tendus.", "S'arrêter dans la ligne du buste."], evite: ["Trop lourd : le dos fait tout.", "Hausser les épaules."], alt: ["oiseau_poulie", "face_pull"], src: ["lehman2004"]},
oiseau_poulie: {n: "Oiseau, poulies croisées", hv: "rear delt cable reverse fly", mat: "Poulie", cat: "Tirer", moi: 1, ty: "iso", et: "régulier",
  r: [["Épaule arrière", ["delt_post"], "P", "Il ouvre le bras vers l'arrière, câbles croisés, tension partout."], ["Trapèze moyen, rhomboïdes", TM, "S", "Ils serrent les omoplates."], ["Sous-épineux, petit rond", ["sous_epineux", "petit_rond"], "S", "Ils tournent le bras vers l'extérieur."]],
  cue: "Écarter les mains, comme pour déchirer le câble.", regl: ["Face aux poulies, câbles croisés", "Poulies un peu au-dessus des épaules"], fais: ["Main gauche sur le câble droit, et inversement.", "Retour lent, bras croisés."], evite: ["Plier les coudes.", "Se pencher en arrière."], alt: ["oiseau_machine", "face_pull"], src: ["lehman2004"]},
face_pull: {n: "Tirage vers le visage", hv: "face pull corde", mat: "Poulie", cat: "Tirer", moi: 1, ty: "iso", et: "en fin de geste",
  r: [["Épaule arrière", ["delt_post"], "P", "Il tire le coude vers l'arrière, bras écarté."], ["Trapèze moyen et bas, rhomboïdes", ["trap_moyen", "trap_inf", "rhomboides"], "S", "Ils ramènent les omoplates."], ["Sous-épineux, petit rond", ["sous_epineux", "petit_rond"], "S", "Ils tournent l'avant-bras vers le haut."], ["Biceps", BI, "T", "Il plie le coude."]],
  cue: "Tirer vers le front en écartant la corde.", regl: ["Poulie à hauteur du visage", "Charge légère"], fais: ["Coudes hauts, mains un peu en arrière des coudes à la fin.", "Côtes basses."], evite: ["Cambrer.", "Charger comme un rowing."], alt: ["oiseau_poulie", "oiseau_machine"], src: ["lehman2004"]},
tirage_poitrine: {n: "Tirage poitrine", hv: "lat pulldown tirage vertical dos largeur", mat: "Poulie", cat: "Tirer", moi: 1, ty: "poly", et: "en haut",
  r: [["Grand dorsal", ["grand_dorsal"], "P", "Il ramène le bras vers le corps. C'est lui qui donne la largeur du dos."], ["Grand rond", ["grand_rond"], "S", "Il fait le même travail, en plus petit."], ["Biceps, brachial", BI.concat("brachial"), "S", "Ils plient le coude."], ["Trapèze bas et moyen, rhomboïdes", ["trap_inf", "trap_moyen", "rhomboides"], "S", "Ils abaissent et serrent les omoplates."], ["Épaule arrière", ["delt_post"], "T", "Il accompagne le coude."]],
  cue: "Descendre les coudes vers les hanches.", regl: ["Cuisses calées sous le boudin", "Paumes devant, un peu plus large que les épaules"], fais: ["Abaisser les épaules, puis tirer.", "Barre vers le haut de la poitrine.", "Remontée lente jusqu'à l'étirement."], evite: ["Élan du buste.", "Barre derrière la nuque."], alt: ["tractions", "tirage_serre", "tirage_uni"], src: ["lusk2010", "lehman2004"]},
tirage_serre: {n: "Tirage poitrine, prise serrée", hv: "lat pulldown close grip neutre triangle", mat: "Poulie", cat: "Tirer", moi: 1, ty: "poly", et: "en haut",
  r: [["Grand dorsal", ["grand_dorsal"], "P", "Coudes devant : il part d'une position très étirée."], ["Biceps, brachial, brachio-radial", BI.concat(["brachial", "brachio_radial"]), "S", "La prise neutre leur donne plus de force."], ["Grand rond", ["grand_rond"], "S", "Il accompagne."], ["Trapèze bas, rhomboïdes", ["trap_inf", "trap_moyen", "rhomboides"], "S", "Ils abaissent les omoplates."]],
  cue: "Coudes le long du corps, poitrine sortie.", regl: ["Poignée triangle ou prise neutre", "Cuisses calées"], fais: ["Laisser monter les épaules en haut, sans lâcher.", "Finir poignée au haut de la poitrine."], evite: ["Se balancer.", "Enrouler les épaules en bas."], alt: ["tirage_poitrine", "tirage_uni", "tractions"], src: ["lusk2010"]},
tirage_uni: {n: "Tirage vertical, un bras", hv: "tirage poitrine un bras single arm pulldown", mat: "Poulie", uni: 1, cat: "Tirer", moi: 1, ty: "iso", et: "en haut",
  r: [["Grand dorsal", ["grand_dorsal"], "P", "Un seul côté : on peut l'étirer plus loin et le sentir mieux."], ["Grand rond", ["grand_rond"], "S", "Il accompagne."], ["Biceps, brachial", BI.concat("brachial"), "S", "Ils plient le coude."], ["Trapèze bas, rhomboïdes", ["trap_inf", "rhomboides"], "S", "Ils abaissent l'omoplate."], ["Obliques", ["oblique_externe", "oblique_interne"], "T", "Ils tiennent le buste droit."]],
  cue: "Amener le coude à la poche.", regl: ["Poignée en D, poulie haute", "Autre main sur la cuisse"], fais: ["Léger pivot du buste vers le bras.", "Charge modérée."], evite: ["Tirer avec la main.", "Épaule qui monte à l'oreille."], alt: ["tirage_serre", "rowing_uni"], src: ["wolf2023"]},
tractions: {n: "Tractions", hv: "pull up chin up", mat: "Poids du corps", cat: "Tirer", moi: 1, ty: "poly", et: "en bas",
  r: [["Grand dorsal", ["grand_dorsal"], "P", "Il hisse le corps vers la barre."], ["Grand rond", ["grand_rond"], "S", "Il accompagne."], ["Biceps, brachial", BI.concat("brachial"), "S", "Paumes vers soi, ils travaillent davantage."], ["Trapèze bas et moyen, rhomboïdes", ["trap_inf", "trap_moyen", "rhomboides"], "S", "Ils abaissent les omoplates."], ["Avant-bras, abdos", ["flechisseurs_doigts", "droit_abdomen"], "T", "Ils tiennent la barre et le corps."]],
  cue: "Tirer les coudes vers le sol.", regl: ["Trop dur : machine assistée ou élastique", "Prise un peu plus large que les épaules"], fais: ["Partir bras tendus, épaules actives.", "Menton au-dessus de la barre."], evite: ["Balancer les jambes.", "Demi-répétitions en haut."], alt: ["tirage_poitrine", "tirage_serre"], src: ["lehman2004"]},
rowing_uni: {n: "Rowing debout, un bras", hv: "rowing à la poulie single arm cable row tirage horizontal unilatéral", mat: "Poulie", uni: 1, cat: "Tirer", moi: 1, ty: "poly", et: "bras tendu",
  r: [["Grand dorsal", ["grand_dorsal"], "P", "Coude près du corps, tiré vers la hanche : il domine."], ["Grand rond", ["grand_rond"], "S", "Il accompagne."], ["Trapèze moyen, rhomboïdes", TM, "S", "Coude plus haut et écarté, ils passent devant."], ["Épaule arrière", ["delt_post"], "S", "Il tire le coude derrière."], ["Biceps, brachial", BI.concat("brachial"), "S", "Ils plient le coude."], ["Obliques, lombaires", ["oblique_externe", "oblique_interne", "erecteurs"], "T", "Ils empêchent le buste de tourner."]],
  cue: "Le coude va à la hanche, l'épaule reste loin de l'oreille.", regl: ["Poulie à hauteur du nombril", "Autre main en appui"], fais: ["Laisser l'épaule avancer sous contrôle.", "Paume vers le bas au départ, neutre à la fin."], evite: ["Tourner le buste.", "Tirer par à-coups."], alt: ["rowing_assis_uni", "rowing_haltere", "tirage_uni"], src: ["lehman2004"]},
rowing_assis: {n: "Rowing assis à la poulie", hv: "seated cable row tirage horizontal rowing poulie assis prise large serrée", mat: "Poulie", cat: "Tirer", moi: 1, ty: "poly", et: "bras tendus",
  r: [["Milieu du dos : trapèze moyen, rhomboïdes", TM, "P", "Ils serrent les omoplates. Prise large, coudes ouverts : encore plus."], ["Grand dorsal", ["grand_dorsal"], "P", "Prise serrée, coudes le long du corps : il passe premier."], ["Épaule arrière, grand rond", ["delt_post", "grand_rond"], "S", "Ils tirent le bras en arrière."], ["Biceps, brachial", BI.concat("brachial"), "S", "Ils plient le coude."], ["Lombaires", ["erecteurs"], "T", "Ils tiennent le buste droit."]],
  cue: "Tirer vers le nombril, poitrine haute.", regl: ["Serrée ou neutre : plus de dorsal", "Large : plus de milieu du dos"], fais: ["Bras presque tendus devant, dos droit.", "Serrer une seconde."], evite: ["Se balancer d'avant en arrière.", "Monter la poignée vers la poitrine."], alt: ["rowing_assis_uni", "rowing_smith", "rowing_haltere"], src: ["lehman2004"]},
rowing_assis_uni: {n: "Rowing assis un bras, main sur le dorsal", hv: "rowing à la poulie single arm seated cable row lats rowing un bras poulie connexion", mat: "Poulie", uni: 1, cat: "Tirer", moi: 1, ty: "poly", et: "bras tendu",
  r: [["Grand dorsal", ["grand_dorsal"], "P", "Coude près du corps, tiré vers la hanche. L'autre main, posée dessus, le sent se contracter."], ["Grand rond", ["grand_rond"], "S", "Il accompagne."], ["Milieu du dos : trapèze moyen, rhomboïdes", TM, "S", "Ils ramènent l'omoplate."], ["Épaule arrière", ["delt_post"], "S", "Il tire le coude derrière."], ["Biceps, brachial", BI.concat("brachial"), "S", "Ils plient le coude."], ["Obliques, lombaires", ["oblique_externe", "oblique_interne", "erecteurs"], "T", "Un seul bras tire : ils empêchent le buste de tourner."]],
  cue: "Tirer le coude vers la hanche et sentir le dorsal durcir sous la main.", regl: ["Poignée en D, poulie à hauteur du nombril", "Autre main à plat sur le flanc, sous l'aisselle du bras qui tire"], fais: ["Laisser l'épaule avancer au départ, sous contrôle.", "Poitrine haute, buste presque immobile.", "Une seconde coude derrière le corps."], evite: ["Appuyer ou pousser avec la main posée : elle sert de repère.", "Finir le geste avec le biceps.", "Tourner le buste."], alt: ["rowing_uni", "rowing_assis", "rowing_haltere"],
  sci: {t: "La main sur le dorsal", l: ["Au rowing assis, une consigne orale (« contracter le dos ») a augmenté l'activité du grand dorsal d'environ 15 % sur les premières répétitions, puis plus rien en fin de série. L'étude portait sur 20 débutants.", "Le toucher a été étudié sur d'autres muscles, les fessiers par exemple, avec des effets petits et variables. Sur le dorsal, au rowing, il n'est pas démontré.", "C'est donc un repère pour apprendre à sentir le muscle, sans risque ni promesse."], ev: "C", src: ["fujita2020", "lehecka2024"]}, src: ["lehman2004", "fujita2020", "lehecka2024"]},
rowing_smith: {n: "Rowing penché, Smith", hv: "bent over row smith machine barre", mat: "Machine Smith", cat: "Tirer", moi: 1, ty: "poly", et: "bras tendus",
  r: [["Milieu du dos : trapèze moyen, rhomboïdes", TM, "P", "Coudes écartés, ils serrent les omoplates."], ["Grand dorsal", ["grand_dorsal"], "S", "Il tire le bras en arrière. Barre vers le ventre : il travaille plus."], ["Épaule arrière, grand rond", ["delt_post", "grand_rond"], "S", "Ils accompagnent le coude."], ["Trapèze bas", ["trap_inf"], "S", "Buste moins penché, il se sent davantage."], ["Lombaires, fessiers, ischios", ["erecteurs", "grand_fessier"].concat(ISCH), "T", "Ils tiennent la position penchée."], ["Biceps", BI.concat("brachial"), "S", "Ils plient le coude."]],
  cue: "Pencher depuis les hanches, tirer vers le ventre.", regl: ["Buste entre 45° et l'horizontale", "Sécurités réglées sous la barre"], fais: ["Genoux souples, dos long.", "Garder 1 ou 2 répétitions en réserve."], evite: ["Dos rond.", "Se redresser pour finir."], alt: ["rowing_assis", "rowing_haltere"], src: ["lehman2004"]},
rowing_haltere: {n: "Rowing haltère, un bras", hv: "dumbbell row", mat: "Haltères", uni: 1, cat: "Tirer", moi: 1, ty: "poly", et: "en bas",
  r: [["Grand dorsal", ["grand_dorsal"], "P", "Coude près du corps, tiré vers la hanche."], ["Trapèze moyen, rhomboïdes", TM, "S", "Ils serrent l'omoplate."], ["Grand rond, épaule arrière", ["grand_rond", "delt_post"], "S", "Ils accompagnent."], ["Biceps, brachial", BI.concat("brachial"), "S", "Ils plient le coude."], ["Lombaires, obliques", ["erecteurs", "oblique_externe"], "T", "Ils tiennent le dos plat."]],
  cue: "Scier vers la hanche, pas vers l'épaule.", regl: ["Main et genou sur le banc", "Dos presque horizontal"], fais: ["Laisser descendre l'omoplate en bas.", "Dos plat."], evite: ["Ouvrir le buste pour monter.", "Hausser l'épaule."], alt: ["rowing_uni", "rowing_assis"], src: ["lehman2004"]},
pullover_poulie: {n: "Pull-over à la poulie", hv: "straight arm pulldown", mat: "Poulie", cat: "Tirer", ty: "iso", et: "bras levés",
  r: [["Grand dorsal", ["grand_dorsal"], "P", "Bras tendus : il travaille sans le biceps."], ["Grand rond", ["grand_rond"], "S", "Il accompagne."], ["Chef long du triceps", ["triceps_long"], "S", "Il croise l'épaule et aide à abaisser le bras."], ["Bas du pectoral", ["pec_abd"], "S", "Il aide au début."], ["Abdos", ["droit_abdomen", "transverse"], "T", "Ils empêchent de cambrer."]],
  cue: "Bras tendus, dessiner un arc jusqu'aux cuisses.", regl: ["Poulie haute, un pas en arrière", "Buste légèrement penché"], fais: ["Étirement net en haut.", "Finir mains aux cuisses."], evite: ["Plier les coudes.", "Pousser avec le buste."], alt: ["tirage_uni", "tirage_serre"], src: ["wolf2023"]},
ext_lombaire: {n: "Extension du dos, banc incliné", hv: "back extension hyperextension lestée lombaires", mat: "Banc à lombaires", cat: "Tirer", moi: 1, ty: "iso", et: "en bas",
  r: [["Lombaires", ["erecteurs", "multifides"], "P", "Ils redressent et tiennent la colonne."], ["Fessiers", ["grand_fessier"], "P", "Dos droit et pli aux hanches : ils passent premiers."], ["Ischio-jambiers", ISCH, "S", "Ils tirent le bassin."], ["Grand adducteur", ["grand_adducteur"], "T", "Il aide à étendre la hanche."]],
  cue: "Se plier aux hanches, se redresser jusqu'à la ligne droite.", regl: ["Boudin juste sous le pli de la hanche", "Disque contre la poitrine pour charger"], fais: ["Descente lente.", "Serrer les fessiers en haut."], evite: ["Se cambrer au-delà de la ligne.", "Rebondir en bas."], alt: ["sdt_roumain", "hip_thrust"], src: ["saraceni2020"]},
souleve_de_terre: {n: "Soulevé de terre", hv: "deadlift", mat: "Barre", cat: "Jambes", ty: "poly", et: "au décollage",
  r: [["Fessiers", ["grand_fessier"], "P", "Ils poussent les hanches vers l'avant."], ["Lombaires", ["erecteurs", "multifides"], "P", "Ils gardent le dos rigide."], ["Ischio-jambiers", ISCH, "S", "Ils étendent la hanche."], ["Quadriceps", QUAD, "S", "Ils décollent la barre."], ["Trapèzes, dorsaux, avant-bras", ["trap_sup", "trap_moyen", "grand_dorsal", "flechisseurs_doigts"], "T", "Ils tiennent la barre près du corps."]],
  cue: "Pousser le sol, barre collée aux jambes.", regl: ["Barre au-dessus du milieu du pied", "Tibias à 2 ou 3 cm de la barre"], fais: ["Dos long, dorsaux serrés avant de tirer.", "Hanches et épaules montent ensemble."], evite: ["Hanches qui partent en premier.", "Tirer avec les bras."], alt: ["sdt_roumain", "hip_thrust"], src: ["saraceni2020"]},
/* ---------- Bras ---------- */
curl_pupitre_haltere: {n: "Curl pupitre haltère, un bras", hv: "preacher curl dumbbell banc incliné biceps", mat: "Haltères", uni: 1, cat: "Bras", moi: 1, ty: "iso", et: "en bas",
  r: [["Brachial", ["brachial"], "P", "Sous le biceps. Bras devant le corps, il fait une grande part du travail."], ["Biceps, chef court", ["biceps_court"], "P", "Bras devant : c'est lui qui domine sur le biceps."], ["Biceps, chef long", ["biceps_long"], "S", "Il est relâché à l'épaule, donc moins fort."], ["Brachio-radial", ["brachio_radial"], "S", "Il aide à plier le coude."]],
  cue: "Bras collé au banc, descendre lentement.", regl: ["Banc incliné utilisé comme pupitre", "Bras parallèle à la largeur du dossier"], fais: ["Poignet droit.", "Descendre presque bras tendu."], evite: ["Tomber en bas.", "Tendre à fond sous charge lourde."], alt: ["curl_pupitre_barre", "curl_dos_poulie", "curl_incline"], src: ["murray1995"]},
curl_pupitre_barre: {n: "Curl pupitre, barre", hv: "preacher curl barbell ez biceps machine", mat: "Barre EZ", cat: "Bras", moi: 1, ty: "iso", et: "en bas",
  r: [["Brachial", ["brachial"], "P", "Bras devant le corps, il fait une grande part du travail."], ["Biceps, chef court", ["biceps_court"], "P", "Il domine quand le bras est devant."], ["Biceps, chef long", ["biceps_long"], "S", "Moins fort dans cette position."], ["Brachio-radial", ["brachio_radial"], "S", "Il aide à plier le coude."]],
  cue: "Aisselles calées sur le pupitre.", regl: ["Siège : aisselles au bord du pupitre", "Barre EZ si les poignets tirent"], fais: ["Descente de 3 secondes.", "Poignets droits."], evite: ["Décoller les fesses.", "Verrouiller sec en bas."], alt: ["curl_pupitre_haltere", "curl_barre"], src: ["murray1995"]},
curl_dos_poulie: {n: "Curl derrière le dos à la poulie", hv: "behind the back curl bayesian cable biceps", mat: "Poulie", uni: 1, cat: "Bras", moi: 1, ty: "iso", et: "bras derrière",
  r: [["Biceps, chef long", ["biceps_long"], "P", "Le bras est derrière le corps : ce chef part étiré."], ["Biceps, chef court", ["biceps_court"], "P", "Il plie le coude avec lui."], ["Brachial", ["brachial"], "S", "Il plie le coude dans toutes les positions."], ["Brachio-radial", ["brachio_radial"], "S", "Il aide."], ["Épaule avant", ["delt_ant"], "T", "Il empêche le câble de tirer l'épaule."]],
  cue: "Le coude reste derrière le corps, du début à la fin.", regl: ["Poulie au niveau du genou ou de la cuisse", "Dos à la poulie, un pas devant"], fais: ["Se placer avant de tirer.", "Épaule basse et fixe."], evite: ["Avancer le coude.", "Laisser le câble arracher l'épaule."], alt: ["curl_incline", "curl_pupitre_haltere"], src: ["wolf2023", "murray1995"]},
curl_incline: {n: "Curl incliné, haltères", hv: "incline curl dumbbell biceps", mat: "Haltères", cat: "Bras", moi: 1, ty: "iso", et: "en bas",
  r: [["Biceps, chef long", ["biceps_long"], "P", "Bras derrière le buste : il est étiré à l'épaule."], ["Biceps, chef court", ["biceps_court"], "P", "Il plie le coude avec lui."], ["Brachial", ["brachial"], "S", "Il plie le coude."], ["Brachio-radial", ["brachio_radial"], "S", "Il aide."]],
  cue: "Laisser pendre les bras, coudes immobiles.", regl: ["Dossier à 55 à 60°", "Plus léger qu'un curl debout"], fais: ["Paumes devant.", "Étirement complet en bas."], evite: ["Avancer les coudes.", "Relever le buste."], alt: ["curl_dos_poulie", "curl_barre"], src: ["wolf2023"]},
curl_barre: {n: "Curl debout, barre", hv: "biceps curl barbell poulie haltère", mat: "Barre EZ", cat: "Bras", ty: "iso", et: "à mi-course",
  r: [["Biceps", BI, "P", "Il plie le coude, paumes vers le haut."], ["Brachial", ["brachial"], "S", "Il plie le coude dans toutes les positions."], ["Brachio-radial", ["brachio_radial"], "S", "Il aide."], ["Avant-bras", FL, "T", "Ils tiennent la barre."]],
  cue: "Coudes contre les côtes.", regl: ["Haltères ou poulie : même geste", "Prise à largeur d'épaules"], fais: ["Monter sans avancer les coudes.", "Descendre en 2 à 3 secondes."], evite: ["Élan du dos.", "Demi-amplitude."], alt: ["curl_incline", "curl_pupitre_barre"], src: ["murray1995"]},
curl_marteau: {n: "Curl marteau", hv: "hammer curl poulie corde élastique", mat: "Haltères", cat: "Bras", moi: 1, ty: "iso", et: "à mi-course",
  r: [["Brachial, brachio-radial", ["brachial", "brachio_radial"], "P", "Prise neutre : le biceps est moins bien placé, ils prennent le relais."], ["Biceps", BI, "S", "Il aide toujours à plier le coude."], ["Avant-bras", EX, "T", "Ils gardent le poignet droit."]],
  cue: "Pouce vers le haut, coude fixe.", regl: ["Poulie basse avec corde : même geste", "Un bras à la fois si le dos triche"], fais: ["Poignet neutre.", "Descente contrôlée."], evite: ["Monter les épaules.", "Balancer."], alt: ["curl_inverse", "curl_barre"], src: ["murray1995", "murray2000"]},
curl_inverse: {n: "Curl inversé à la poulie", hv: "reverse curl cable avant-bras", mat: "Poulie", cat: "Bras", moi: 1, ty: "iso", et: "à mi-course",
  r: [["Brachio-radial", ["brachio_radial"], "P", "Paumes vers le bas : c'est le muscle visible sur le dessus de l'avant-bras."], ["Brachial", ["brachial"], "P", "Il plie le coude quelle que soit la prise."], ["Extenseurs du poignet", EX, "S", "Ils empêchent le poignet de tomber."], ["Biceps", BI, "S", "Mal placé dans cette prise, il aide peu."]],
  cue: "Paumes vers le bas, poignets droits.", regl: ["Poulie basse, barre droite ou EZ", "Plus léger qu'un curl classique"], fais: ["Coudes contre le corps.", "Garder le poignet dans l'axe."], evite: ["Casser le poignet.", "Reculer les coudes."], alt: ["curl_marteau"], src: ["murray1995"]},
curl_poignet: {n: "Curl poignet à la poulie", hv: "wrist curl palms up avant-bras flexion", mat: "Poulie", uni: 1, cat: "Bras", moi: 1, ty: "iso", et: "poignet ouvert",
  r: [["Fléchisseurs du poignet et des doigts", FL, "P", "Ils ferment la main et plient le poignet : le dessous de l'avant-bras."], ["Brachio-radial, biceps", ["brachio_radial", "brachial"], "T", "Ils tiennent le coude immobile."]],
  cue: "Seul le poignet bouge.", regl: ["Poignée en D, poulie basse", "Coude calé contre une barre ou le corps"], fais: ["Laisser rouler la poignée vers les doigts.", "Enrouler le plus haut possible."], evite: ["Aider avec le bras.", "Charge qui réduit l'amplitude."], alt: ["curl_inverse"], src: ["schoenfeld2017load"]},
triceps_tete: {n: "Extension au-dessus de la tête, un bras", hv: "triceps extension cable overhead poulie", mat: "Poulie", uni: 1, cat: "Bras", moi: 1, ty: "iso", et: "coude plié",
  r: [["Triceps, chef long", ["triceps_long"], "P", "Bras levé, il est étiré : dans l'étude de référence, il a grossi davantage qu'avec le bras le long du corps."], ["Triceps, chefs latéral et médial", ["triceps_lat", "triceps_med"], "P", "Ils tendent le coude avec lui."], ["Abdos", ["droit_abdomen", "transverse"], "T", "Ils empêchent de cambrer."], ["Épaule", ["delt_ant", "delt_moy"], "T", "Elle tient le bras levé."]],
  cue: "Coude vers le plafond, seul l'avant-bras bouge.", regl: ["Dos à la poulie, réglée entre hanche et épaule", "Un pied devant"], fais: ["Descendre la main derrière la nuque.", "Tendre sans claquer."], evite: ["Cambrer.", "Coude qui s'ouvre."], alt: ["triceps_corde", "triceps_uni"], src: ["maeo2023"]},
triceps_uni: {n: "Extension triceps à la poulie, un bras", hv: "single arm triceps pushdown", mat: "Poulie", uni: 1, cat: "Bras", moi: 1, ty: "iso", et: "en fin de geste",
  r: [["Triceps, chefs latéral et médial", ["triceps_lat", "triceps_med"], "P", "Bras le long du corps, ils font l'essentiel."], ["Triceps, chef long", ["triceps_long"], "S", "Raccourci à l'épaule, il pousse moins."], ["Grand dorsal", ["grand_dorsal"], "T", "Il garde le bras contre le corps."]],
  cue: "Coude vissé contre les côtes.", regl: ["Poulie haute, poignée en D", "Commencer par le côté faible"], fais: ["Tendre complètement.", "Remonter jusqu'à 90° ou un peu plus."], evite: ["Coude qui avance et recule.", "Pousser avec l'épaule."], alt: ["triceps_corde", "triceps_tete"], src: ["maeo2023"]},
triceps_corde: {n: "Extension triceps, corde ou barre", hv: "triceps rope pushdown poulie haute", mat: "Poulie", cat: "Bras", moi: 1, ty: "iso", et: "en fin de geste",
  r: [["Triceps, chefs latéral et médial", ["triceps_lat", "triceps_med"], "P", "Ils font l'essentiel, bras le long du corps."], ["Triceps, chef long", ["triceps_long"], "S", "Raccourci à l'épaule, il pousse moins."], ["Abdos", ["droit_abdomen"], "T", "Ils tiennent le buste."]],
  cue: "Écarter la corde en bas, coudes fixes.", regl: ["Poulie haute", "Barre : charge plus stable"], fais: ["Buste légèrement penché.", "Une seconde bras tendus."], evite: ["Se pencher sur la charge.", "Coudes qui s'ouvrent."], alt: ["triceps_uni", "triceps_tete", "dips"], src: ["maeo2023"]},
/* ---------- Jambes ---------- */
presse: {n: "Presse à cuisses", hv: "leg press", mat: "Machine", cat: "Jambes", moi: 1, ty: "poly", et: "en bas",
  r: [["Quadriceps", QUAD, "P", "Il tend le genou. Pieds bas sur le plateau : encore plus."], ["Fessiers", ["grand_fessier"], "S", "Pieds hauts : ils prennent une plus grande part."], ["Grand adducteur", ["grand_adducteur"], "S", "Il aide à étendre la hanche."], ["Ischio-jambiers, mollets", ISCH.concat(GAS), "T", "Ils stabilisent le genou et la cheville."]],
  cue: "Genoux dans l'axe des pieds, tout le trajet.", regl: ["Pieds hauts : fessiers · pieds bas : quadriceps", "Descendre tant que le bas du dos reste collé"], fais: ["Tête contre le dossier.", "Pousser avec tout le pied."], evite: ["Bassin qui s'enroule en bas.", "Verrouiller les genoux d'un coup."], alt: ["squat", "leg_extension", "fente_bulgare"], src: ["martin2020"]},
leg_extension: {n: "Extension des jambes", hv: "leg extension quadriceps", mat: "Machine", cat: "Jambes", moi: 1, ty: "iso", et: "en haut",
  r: [["Droit fémoral", ["droit_femoral"], "P", "Le seul quadriceps qui croise la hanche. Ici il travaille vraiment, contrairement au squat."], ["Vastes latéral, médial, intermédiaire", QUAD, "P", "Ils tendent le genou."]],
  cue: "Tendre, tenir une seconde, freiner.", regl: ["Axe de la machine en face du genou", "Boudin juste au-dessus de la cheville"], fais: ["Dossier un peu incliné : le droit fémoral part plus long.", "Une jambe à la fois pour équilibrer."], evite: ["Fesses qui décollent.", "Départ brusque, genou très plié."], alt: ["presse", "squat"], src: ["pedrosa2022"]},
leg_curl_allonge: {n: "Leg curl allongé", hv: "lying leg curl ischio", mat: "Machine", cat: "Jambes", moi: 1, ty: "iso", et: "jambes tendues",
  r: [["Ischio-jambiers", ISCH.concat("bf_court"), "P", "Ils plient le genou."], ["Mollets", GAS, "S", "Ils croisent aussi le genou : pieds pointés, ils aident moins."], ["Gracile, poplité", ["gracile", "poplite", "sartorius"], "S", "Ils accompagnent."]],
  cue: "Bassin collé au banc.", regl: ["Genoux juste au bord du banc", "Boudin au-dessus du talon"], fais: ["Retour lent, presque jambes tendues.", "Pieds relâchés si le mollet crampe."], evite: ["Fesses qui montent.", "Élan."], alt: ["leg_curl_assis", "sdt_roumain"], src: ["maeo2021"]},
leg_curl_assis: {n: "Leg curl assis", hv: "seated leg curl ischio", mat: "Machine", cat: "Jambes", moi: 1, ty: "iso", et: "jambes tendues",
  r: [["Ischio-jambiers", ISCH.concat("bf_court"), "P", "Assis, hanche pliée : ils partent plus étirés que couché, et ont davantage grossi dans l'étude de référence."], ["Mollets", GAS, "S", "Ils aident à plier le genou."], ["Gracile, poplité", ["gracile", "poplite", "sartorius"], "S", "Ils accompagnent."]],
  cue: "Dos collé, cuisses bien calées.", regl: ["Genou en face de l'axe", "Coussin serré sur les cuisses"], fais: ["Se pencher un peu en avant accentue l'étirement.", "Freiner le retour."], evite: ["Glisser sur le siège.", "Amplitude réduite."], alt: ["leg_curl_allonge", "sdt_roumain"], src: ["maeo2021"]},
mollets_presse: {n: "Mollets à la presse", hv: "calf extension machine leg press extension mollets", mat: "Machine", cat: "Jambes", moi: 1, ty: "iso", et: "talons bas",
  r: [["Gastrocnémiens (les jumeaux)", GAS, "P", "Jambes tendues, ils sont étirés : c'est la bonne position pour eux."], ["Soléaire", ["soleaire"], "P", "Dessous, il pousse avec eux."], ["Fibulaires, tibial postérieur", ["fibulaire_long", "fibulaire_court", "tibial_posterieur"], "T", "Ils stabilisent la cheville."]],
  cue: "Talons le plus bas possible, puis pousser haut.", regl: ["Avant du pied au bord du plateau", "Genoux presque tendus, sécurité engagée"], fais: ["Pause d'une seconde en bas.", "Amplitude avant la charge."], evite: ["Rebondir.", "Plier les genoux pour aider."], alt: ["mollets_debout"], src: ["kinoshita2023", "kassiano2023"]},
mollets_debout: {n: "Mollets debout", hv: "standing calf raise", mat: "Machine", cat: "Jambes", ty: "iso", et: "talons bas",
  r: [["Gastrocnémiens (les jumeaux)", GAS, "P", "Genou tendu, ils sont étirés : debout, ils ont bien plus grossi qu'assis."], ["Soléaire", ["soleaire"], "P", "Il grossit autant debout qu'assis."], ["Fibulaires, tibial postérieur", ["fibulaire_long", "fibulaire_court", "tibial_posterieur"], "T", "Ils stabilisent la cheville."]],
  cue: "Descendre sous la marche, monter sur le gros orteil.", regl: ["Avant du pied sur une cale", "Haltère en main si pas de machine"], fais: ["Genoux tendus.", "Pause en bas."], evite: ["Petits rebonds.", "Rouler vers l'extérieur."], alt: ["mollets_presse"], src: ["kinoshita2023", "kassiano2023"]},
abduction: {n: "Abduction de hanche, machine", hv: "hip abduction écarter fessiers", mat: "Machine", cat: "Jambes", moi: 1, ty: "iso", et: "en fin de geste",
  r: [["Moyen fessier", ["moyen_fessier"], "P", "Il écarte la cuisse et tient le bassin quand on marche."], ["Petit fessier, tenseur du fascia lata", ["petit_fessier", "tfl"], "S", "Ils font le même geste."], ["Grand fessier, fibres hautes", ["grand_fessier"], "S", "Assis, hanche pliée, il aide beaucoup."]],
  cue: "Ouvrir avec les genoux, tenir une seconde.", regl: ["Coussins à l'extérieur des genoux", "Buste penché en avant : plus de grand fessier"], fais: ["Retour lent.", "Bassin immobile."], evite: ["Élan.", "Refermer d'un coup."], alt: ["fente_bulgare"], src: ["schoenfeld2017load"]},
adduction: {n: "Adduction de hanche, machine", hv: "hip adduction serrer adducteurs", mat: "Machine", cat: "Jambes", moi: 1, ty: "iso", et: "jambes ouvertes",
  r: [["Adducteurs", ["long_adducteur", "court_adducteur", "grand_adducteur"], "P", "Ils ramènent la cuisse vers le centre."], ["Pectiné, gracile", ["pectine", "gracile"], "S", "Ils accompagnent."]],
  cue: "Serrer lentement, rouvrir encore plus lentement.", regl: ["Ouverture : étirement sans douleur", "Augmenter l'angle semaine après semaine"], fais: ["Dos collé.", "Pause genoux joints."], evite: ["Ouverture forcée à froid.", "À-coups."], alt: ["squat", "fente_bulgare"], src: ["schoenfeld2017load"]},
squat: {n: "Squat, barre", hv: "back squat hack squat", mat: "Barre", cat: "Jambes", ty: "poly", et: "en bas",
  r: [["Quadriceps", QUAD, "P", "Il tend le genou."], ["Fessiers", ["grand_fessier"], "P", "Descendre bas les fait travailler davantage."], ["Grand adducteur", ["grand_adducteur"], "S", "Il aide à remonter les hanches."], ["Lombaires, abdos", ["erecteurs", "transverse", "droit_abdomen"], "T", "Ils gardent le buste rigide."]],
  cue: "Pousser le sol, poitrine et hanches montent ensemble.", regl: ["Pieds à largeur d'épaules, un peu ouverts", "Barre sur les trapèzes, pas sur la nuque"], fais: ["Genoux dans l'axe des pieds.", "Descendre tant que le dos reste neutre."], evite: ["Talons qui décollent.", "Genoux qui rentrent."], alt: ["presse", "fente_bulgare"], src: ["wolf2023"]},
sdt_roumain: {n: "Soulevé de terre roumain", hv: "romanian deadlift rdl jambes tendues", mat: "Barre", cat: "Jambes", ty: "poly", et: "en bas",
  r: [["Ischio-jambiers", ISCH, "P", "Genoux presque fixes : ils s'étirent puis redressent la hanche."], ["Fessiers", ["grand_fessier"], "P", "Ils poussent les hanches vers l'avant."], ["Lombaires", ["erecteurs", "multifides"], "S", "Ils gardent le dos droit."], ["Grand adducteur", ["grand_adducteur"], "S", "Il étend la hanche."], ["Avant-bras, dorsaux", ["flechisseurs_doigts", "grand_dorsal"], "T", "Ils tiennent la barre près du corps."]],
  cue: "Reculer les fesses, barre contre les cuisses.", regl: ["Descendre jusqu'à l'étirement, souvent mi-tibia", "Haltères : même geste"], fais: ["Genoux souples, angle fixe.", "Dos long."], evite: ["Arrondir pour descendre plus bas.", "Plier les genoux comme un squat."], alt: ["leg_curl_assis", "ext_lombaire"], src: ["maeo2021"]},
hip_thrust: {n: "Hip thrust", hv: "pont fessier barre", mat: "Barre", cat: "Jambes", ty: "poly", et: "en haut",
  r: [["Grand fessier", ["grand_fessier"], "P", "Il pousse les hanches vers le haut, au maximum en haut."], ["Ischio-jambiers", ISCH, "S", "Pieds loin : ils aident davantage."], ["Quadriceps", QUAD, "S", "Il tient l'angle du genou."], ["Moyen fessier", ["moyen_fessier"], "T", "Il garde les genoux écartés."]],
  cue: "Tibias verticaux en haut, menton rentré.", regl: ["Banc sous les omoplates", "Mousse sur la barre"], fais: ["Serrer les fessiers une seconde.", "Côtes basses."], evite: ["Cambrer pour monter.", "Pousser sur les orteils."], alt: ["ext_lombaire", "sdt_roumain"], src: ["wolf2023"]},
fente_bulgare: {n: "Fente bulgare", hv: "bulgarian split squat fente marchée", mat: "Haltères", uni: 1, cat: "Jambes", ty: "poly", et: "en bas",
  r: [["Quadriceps", QUAD, "P", "Il tend le genou de la jambe avant."], ["Grand fessier", ["grand_fessier"], "P", "Pas plus long et buste penché : il travaille plus."], ["Grand adducteur", ["grand_adducteur"], "S", "Il aide à remonter."], ["Moyen fessier", ["moyen_fessier"], "T", "Il tient le bassin à l'horizontale."]],
  cue: "Descendre droit, tout le poids sur la jambe avant.", regl: ["Pied arrière sur un banc bas", "Pas court : cuisse · pas long : fessier"], fais: ["Genou dans l'axe du pied.", "Descente contrôlée."], evite: ["Pousser avec la jambe arrière.", "Genou qui rentre."], alt: ["presse", "squat"], src: ["wolf2023"]},
/* ---------- Tronc ---------- */
crunch_poulie: {n: "Crunch à la poulie", hv: "cable crunch abdos", mat: "Poulie", cat: "Tronc", moi: 1, ty: "iso", et: "en fin de geste",
  r: [["Grand droit (les tablettes)", ["droit_abdomen"], "P", "Il enroule la colonne : les côtes se rapprochent du bassin."], ["Obliques", ["oblique_externe", "oblique_interne"], "S", "Ils aident à enrouler."], ["Transverse", ["transverse"], "T", "Il serre le ventre."], ["Fléchisseurs de hanche", ["ilio_psoas"], "T", "Hanches fixes, ils ne trichent pas."]],
  cue: "Enrouler le dos, hanches immobiles.", regl: ["Poulie haute, corde près des tempes", "À genoux, deux pas en arrière"], fais: ["Souffler en s'enroulant.", "Remonter jusqu'à l'étirement."], evite: ["S'asseoir sur les talons.", "Tirer avec les bras."], alt: ["releve_jambes", "planche"], src: ["wolf2023"]},
planche: {n: "Planche", hv: "plank gainage", mat: "Poids du corps", cat: "Tronc", moi: 1, ty: "tenue", et: "tout le temps",
  r: [["Transverse, grand droit", ["transverse", "droit_abdomen"], "P", "Ils empêchent le bassin de tomber."], ["Obliques", ["oblique_externe", "oblique_interne"], "S", "Ils bloquent la rotation."], ["Fessiers", ["grand_fessier"], "S", "Contractés, ils verrouillent le bassin."], ["Dentelé, épaules", ["dentele_anterieur", "delt_ant"], "T", "Ils repoussent le sol."]],
  cue: "Rentrer le ventre, serrer les fessiers, repousser le sol.", regl: ["Coudes sous les épaules", "Trop facile : une jambe levée ou un disque sur le dos"], fais: ["Respirer.", "S'arrêter quand le bassin descend."], evite: ["Fesses en l'air.", "Tête relevée."], alt: ["crunch_poulie", "releve_jambes"], src: ["schoenfeld2018focus"]},
releve_jambes: {n: "Relevé de jambes, allongé", hv: "leg raise abdos bas ciseaux", mat: "Poids du corps", cat: "Tronc", moi: 1, ty: "iso", et: "jambes basses",
  r: [["Fléchisseurs de hanche", ["ilio_psoas", "droit_femoral"], "P", "Ce sont eux qui montent les jambes."], ["Grand droit", ["droit_abdomen"], "P", "Il plaque le bas du dos et enroule le bassin en haut."], ["Transverse, obliques", ["transverse", "oblique_externe"], "S", "Ils stabilisent."]],
  cue: "Bas du dos collé au sol, toujours.", regl: ["Genoux pliés si le dos se creuse", "Mains à plat le long du corps"], fais: ["Décoller un peu les fesses en haut.", "Descendre lentement."], evite: ["Cambrer en bas.", "Lâcher les jambes."], alt: ["crunch_poulie", "planche"], src: ["schoenfeld2018focus"]}
};
/* Sources ajoutées pour ces fiches. */
A.SRC2 = {
  stastny2017: {ref: "Stastny P et al. (2017). A systematic review of surface electromyography analyses of the bench press movement task. PLOS ONE, 12(2), e0171632.", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5295722"},
  ridao2020: {ref: "Rodríguez-Ridao D et al. (2020). Effect of five bench inclinations on the electromyographic activity of the pectoralis major, anterior deltoid, and triceps brachii. Int J Environ Res Public Health, 17(19), 7339.", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7579505"},
  lauver2016: {ref: "Lauver JD, Cayot TE, Scheuermann BW (2016). Influence of bench angle on upper extremity muscular activation during bench press exercise. Eur J Sport Sci, 16(3), 309–316.", url: "https://pubmed.ncbi.nlm.nih.gov/25799093/"},
  larsen2025: {ref: "Larsen S et al. (2025). Dumbbell versus cable lateral raises for lateral deltoid hypertrophy: an experimental study. Front Physiol, 16, 1611468.", url: "https://doi.org/10.3389/fphys.2025.1611468"},
  martin2020: {ref: "Martín-Fuentes I, Oliva-Lozano JM, Muyor JM (2020). Evaluation of the lower limb muscles' electromyographic activity during the leg press exercise and its variants: a systematic review. Int J Environ Res Public Health, 17(13), 4626.", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7369968"},
  lusk2010: {ref: "Lusk SJ, Hale BD, Russell DM (2010). Grip width and forearm orientation effects on muscle activity during the lat pull-down. J Strength Cond Res, 24(7), 1895–1900.", url: "https://pubmed.ncbi.nlm.nih.gov/20543740/"},
  fujita2020: {ref: "Fujita RA et al. (2020). Mind-muscle connection: limited effect of verbal instructions on muscle activity in a seated row exercise. Percept Mot Skills, 127(5), 925–938.", url: "https://pubmed.ncbi.nlm.nih.gov/32448047/"},
  lehecka2024: {ref: "Lehecka BJ et al. (2024). Effects of verbal and tactile cues on gluteal force production and broad jump distance. Int J Sports Phys Ther, 19(3).", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10909302"},
  noteboom2024: {ref: "Noteboom L et al. (2024). Effects of bench press technique variations on musculoskeletal shoulder loads and potential injury risk. Front Physiol, 15, 1393235.", url: "https://pubmed.ncbi.nlm.nih.gov/38974522/"},
  lehman2004: {ref: "Lehman GJ et al. (2004). Variations in muscle activation levels during traditional latissimus dorsi weight training exercises. Dyn Med, 3, 4.", url: "https://link.springer.com/article/10.1186/1476-5918-3-4"}
};
Object.keys(E).forEach(function(k){ var e = E[k], m = {}; e.id = k; e.r.forEach(function(r){ r[1].forEach(function(id){ if (!m[id]) m[id] = r[2]; }); }); e.m = m; });
/* Anciens identifiants (favoris, liens) : ils mènent à l'exercice le plus proche, sans apparaître dans les listes. */
var AN = A.ANCIENS || {chest_poulie_uni: "chest_press_poulies_basses", ecarte_poulie_uni: "chest_press_poulie_uni", ecarte_poulie_basse: "chest_press_poulies_basses"};
Object.keys(AN).forEach(function(k){ Object.defineProperty(E, k, {enumerable: false, get: function(){ return E[AN[k]]; }}); });
A.ANCIENS = AN; A.EXOS = E;
/* === ATLAS V3 ENRICHISSEMENT === */
var V3 = {
  dc_halteres: {
    ev: "C",
    src: ["noteboom2024", "ridao2020", "lauver2016", "stastny2017", "vigotsky2022"],
    regl: [
      "Poser les haltères debout au bout des cuisses, puis rouler sur le dos d'un bloc avec l'impulsion des genoux, coudes collés aux côtes.",
      "Serrer et abaisser les omoplates contre le banc avant de tendre les bras ; pieds à plat au sol et fessiers posés.",
      "En fin de série, remonter les genoux contre les haltères pour rebasculer assis : ne jamais écarter les bras pour lâcher les haltères au sol."
    ],
    fais: [
      "Rentrer les coudes à 45 à 60° du buste, avant-bras verticaux en bas : aligne la poussée sur les fibres pectorales tout en ménageant les tendons de la coiffe.",
      "Garder la cage thoracique haute et les omoplates fixées au dossier : stabilise la tête de l'humérus et limite le cisaillement antérieur de l'épaule.",
      "Descendre de façon contrôlée jusqu'à hauteur du torse (étirement franc sans rebond) avec le poignet droit au-dessus du coude."
    ],
    evite: [
      "Ouvrir les coudes à hauteur des épaules : l'avant de l'épaule est bien plus chargé.",
      "Enchaîner des dégressives (drop sets) sans repos sous fatigue : l'épuisement des stabilisateurs fait perdre le contrôle de l'haltère au-dessus de l'épaule.",
      "Pousser l'arrière du crâne dans le banc ou casser les poignets en arrière : crispe la nuque et surcharge le dos du poignet."
    ],
    variantes: [
      ["Haut des pectoraux", "Incliner le dossier de 15 à 30° (1 à 2 crans) et orienter les haltères légèrement en V à 45°."],
      ["Épaule sensible", "Passer en prise neutre (paumes face à face), coudes à 45° du buste, et stopper la descente au ras du torse."]
    ],
    altRaison: {
      chest_machine: "Le guidage mécanique supprime le besoin d'équilibrer la charge en fin de série ainsi que la bascule de mise en place.",
      dc_barre: "Trajectoire unifiée plus stable pour monter lourd, mais impose un angle fixe aux poignets et aux épaules.",
      pompes: "Laisse les omoplates glisser librement et engage fortement le dentelé antérieur sans matériel."
    },
    altHors3d: [
      ["Floor press aux haltères (au sol)", "Le sol bloque naturellement le recul des coudes à la ligne du buste : protège l'avant de l'épaule tout en gardant un travail lourd."]
    ]
  },
  di_halteres: {
    ev: "C",
    src: ["lauver2016", "noteboom2024", "vigotsky2022"],
    regl: [
      "Régler le dossier à 30° (1 à 2 crans maximum : à 45° et plus, le deltoïde antérieur prend le dessus sur le haut du pectoral).",
      "Basculer en arrière avec les haltères posés sur les genoux, omoplates resserrées et basses contre le dossier.",
      "Remonter les genoux à la rencontre des haltères pour reposer la charge sans tordre l'épaule."
    ],
    fais: [
      "Conserver un angle bras-buste de 45 à 60° à la descente : étire le faisceau claviculaire sans coincer les tendons sous l'acromion.",
      "Pousser verticalement au-dessus du haut de la poitrine en gardant les côtes tenues et les fessiers sur l'assise."
    ],
    evite: [
      "Écarter les coudes à 90° sur un banc très redressé : cumule compression sub-acromiale et surcharge de l'avant d'épaule.",
      "Cambrer le bas du dos jusqu'à décoller les fesses pour transformer l'incliné en développé à plat.",
      "Tenter un drop set continu à l'échec avec des haltères libres au-dessus du visage."
    ],
    variantes: [
      ["Ciblage maximal claviculaire", "Banc à 30° strict, pause d'une seconde en bas dans l'étirement avant de remonter."],
      ["Confort d'épaule", "Prise semi-neutre à 45°, coudes proches du buste."]
    ],
    altRaison: {
      chest_press_poulies_basses: "Les câbles tirent de bas en haut dans l'axe exact du haut des pectoraux, avec moins d'instabilité qu'aux haltères.",
      chest_incline_machine: "Trajectoire guidée convergente : idéale pour pousser près de l'échec sans risque de perte d'équilibre."
    }
  },
  dc_barre: {
    ev: "C",
    src: ["noteboom2024", "lee2017", "stastny2017"],
    regl: [
      "Yeux à la verticale de la barre, crochets réglés pour déracker bras presque tendus sans décoller les omoplates.",
      "Refermer obligatoirement les pouces autour de la barre ; régler les barres de sécurité juste sous la hauteur du torse gonflé.",
      "Ancrer les pieds à plat au sol, fessiers et haut du dos fermement posés sur le banc."
    ],
    fais: [
      "Rentrer les coudes entre 45 et 70° pour amener la barre sur le bas du sternum : protège la coiffe et le tendon pectoral.",
      "Ouvrir la cage thoracique par le haut du dos (arc thoracique) sans concentrer la cambrure dans les lombaires.",
      "Garder le poignet droit dans l'alignement de l'avant-bras et la tête posée sans pousser la nuque dans le banc."
    ],
    evite: [
      "Descendre la barre haut vers la gorge coudes ouverts à 90° : angle le plus fréquemment associé aux douleurs d'épaule et déchirures pectorales.",
      "Faire rebondir la barre sur le sternum ou ouvrir la prise sans les pouces : risque de costochondrite et de chute de barre."
    ],
    variantes: [
      ["Triceps et confort d'épaule", "Prise resserrée à largeur d'épaules, coudes frôlant les côtes : soulage nettement l'avant de l'épaule."],
      ["Force maximale", "Pause nette d'une seconde sur le sternum avant la poussée pour supprimer tout rebond."]
    ],
    altRaison: {
      dc_halteres: "Libère l'angle des poignets et permet de rentrer naturellement les coudes à 45° lorsque la barre droite blesse l'épaule.",
      chest_machine: "Guidage sûr sans pareur, contrainte de stabilisation minimale."
    }
  },
  chest_press_poulies_basses: {
    ev: "C",
    src: ["lauver2016", "noteboom2024"],
    variantes: [
      ["Haut du pectoral (claviculaire)", "Poulies tout en bas, pousser de bas en haut en faisant converger les mains hauteur clavicules."],
      ["Milieu du pectoral", "Remonter les poulies à hauteur de hanches/côtes basses et pousser à l'horizontale."]
    ],
    altRaison: {
      di_halteres: "Alternative libre sur banc à 30° si la double poulie est occupée.",
      chest_incline_machine: "Appui dorsal très stable permettant de forcer sans fatiguer le gainage."
    }
  },
  chest_machine: {
    ev: "C",
    src: ["noteboom2024", "coleman2022"],
    variantes: [
      ["Milieu et bas des pectoraux", "Régler le siège pour aligner les poignées avec le milieu/bas du sternum, prise horizontale."],
      ["Épaule sensible et triceps", "Utiliser les poignées verticales (prise neutre), coudes plus bas près des côtes."]
    ],
    altRaison: {
      dc_halteres: "Recrute davantage les muscles stabilisateurs de l'épaule à charge plus modérée.",
      chest_press_poulie_uni: "Travail unilatéral debout ou assis engageant la sangle abdominale."
    }
  },
  dips: {
    ev: "C",
    src: ["noteboom2024", "wolf2023"],
    regl: [
      "Saisir des barres légèrement plus larges que les épaules, poignets droits au-dessus des appuis.",
      "Engager le mouvement bras tendus en poussant les épaules vers le bas, loin des oreilles."
    ],
    fais: [
      "Descendre en contrôle jusqu'à ce que le bras soit parallèle au sol (~90° au coude), sans dépasser son amplitude confortable.",
      "Garder les omoplates abaissées et la poitrine ouverte sur toute la répétition : évite le basculement antérieur de l'épaule."
    ],
    evite: [
      "Plonger trop bas épaules enroulées vers l'avant : forte traction sur le sternum (costochondrite), le bout de la clavicule et le long biceps.",
      "Ajouter du lest lourd avant de maîtriser 12 répétitions fluides sans gêne sternale ni scapulaire."
    ],
    variantes: [
      ["Bas des pectoraux dominant", "Pencher le buste de 20 à 30° vers l'avant, jambes légèrement ramenées devant, coudes modérément ouverts."],
      ["Triceps dominant", "Garder le buste plus vertical, barres étroites et coudes serrés le long des côtes."]
    ],
    altRaison: {
      chest_decline_poulie: "Reproduit l'angle vers le bas pour le bas des pectoraux avec une charge réglable au kilo près, sans poids du corps sur l'épaule.",
      triceps_corde: "Isole le triceps sans aucune contrainte sur le sternum ni l'avant de l'épaule.",
      chest_machine: "Poussée guidée stable si l'appui en suspension réveille la clavicule ou le poignet."
    }
  },
  ecarte_machine: {
    ev: "B",
    src: ["wolf2023", "noteboom2024"],
    regl: [
      "Régler le siège pour avoir les poignées à hauteur du milieu de la poitrine, jamais au-dessus des épaules.",
      "Caler tout le dos et les omoplates au fond du dossier (ne pas s'asseoir au bord avant du siège)."
    ],
    fais: [
      "Conserver un léger pli souple des coudes et rapprocher l'intérieur des bras devant le sternum.",
      "Ouvrir lentement en s'arrêtant dès que les bras arrivent dans le plan du buste : la poitrine s'étire sans forcer sur l'épaule."
    ],
    evite: [
      "Laisser les bras partir loin derrière le dos : l'avant de l'épaule est étiré sous la charge.",
      "Hausser les épaules en fin de fermeture."
    ],
    variantes: [
      ["Portion moyenne du pectoral", "Siège réglé pour aligner mains et mamelons, coudes légèrement fléchis."],
      ["Portion haute", "Baisser le siège d'un à deux crans pour ramener les mains à hauteur des clavicules."]
    ],
    altRaison: {
      ecarte_incline_poulie: "Les câbles s'adaptent librement à la largeur des épaules sans imposer un axe mécanique rigide.",
      dc_halteres: "Poussée polyarticulaire combinant étirement contrôlé et charge plus lourde."
    }
  },
  dm_halteres: {
    ev: "C",
    src: ["mckean2015", "schoenfeld2011"],
    regl: [
      "Régler le dossier à 75 à 80° (un cran sous la verticale stricte : laisse de l'espace à l'omoplate sans forcer le bas du dos à cambrer).",
      "Monter les haltères sur l'élan des cuisses, pieds fermement ancrés au sol, avant-bras verticaux."
    ],
    fais: [
      "Avancer les coudes de 30° devant la ligne des épaules (plan de l'omoplate) : ouvre l'espace sous l'acromion et ménage la coiffe.",
      "Gainer le ventre côtes basses avant de pousser et laisser la tête posée passivement sans écraser la nuque sur le dossier."
    ],
    evite: [
      "Ouvrir les coudes complètement sur les côtés : l'épaule manque de place pour lever le bras.",
      "Arquer fortement le bas du dos en poussant la tête dans le dossier pour finir une répétition trop lourde."
    ],
    variantes: [
      ["Épaule sensible", "Prise neutre (paumes face à face), coudes à 45° vers l'avant, arrêt à hauteur du menton."],
      ["Gainage complet", "Version debout à charge modérée, fessiers et abdos verrouillés (à éviter si lombaires fatigués)."]
    ],
    altRaison: {
      dm_poulie: "Les câbles guident la trajectoire et réduisent nettement le besoin de stabiliser la charge à bout de bras, limitant le risque de faux mouvement.",
      elev_frontale: "Supprime toute poussée lourde au-dessus de la tête tout en ciblant directement le deltoïde antérieur à faible risque articulaire."
    }
  },
  dm_poulie: {
    ev: "C",
    src: ["mckean2015", "larsen2025"],
    regl: [
      "Régler les deux poulies en position basse (ou hauteur de hanches assis), banc placé légèrement en avant des poulies.",
      "Dossier à 75 à 80°, poignées amenées à hauteur d'épaules coudes avancés de 30°."
    ],
    fais: [
      "Pousser dans l'axe du câble sans verrouiller brutalement les coudes en haut : la tension continue de la poulie dispense d'utiliser des charges extrêmes.",
      "Garder les côtes basses et les épaules loin des oreilles en bas du mouvement."
    ],
    evite: [
      "Placer le banc trop en avant des poulies, ce qui tire les coudes derrière les épaules.",
      "Laisser la charge retomber d'un coup en bas de course."
    ],
    variantes: [
      ["Un bras à la fois", "Permet à la main libre de stabiliser le buste et d'ajuster finement le couloir de l'épaule sans gêne."],
      ["Accent deltoïde latéral", "Écarter légèrement les poulies pour ajouter une composante de maintien vers l'extérieur."]
    ],
    altRaison: {
      elev_frontale: "Alternative d'isolation encore plus douce si toute poussée verticale au-dessus de 90° reste sensible.",
      dm_halteres: "Même mouvement en charge libre si la double poulie n'est pas disponible."
    }
  },
  elev_frontale: {
    ev: "C",
    src: ["schoenfeld2011", "noteboom2024"],
    regl: [
      "Poulie tout en bas, dos à la colonne, câble passant sur le côté de la cuisse (ou entre les jambes à deux mains).",
      "Buste grand, épaule basse, coude déverrouillé d'environ 10°."
    ],
    fais: [
      "Monter la main pouce orienté vers le haut ou légèrement vers l'extérieur jusqu'à hauteur d'épaule : dégage l'espace sub-acromial.",
      "Contrôler 2 secondes de descente jusqu'à sentir l'étirement léger bras légèrement en arrière de la hanche."
    ],
    evite: [
      "Tourner le pouce vers le bas en montant : l'épaule manque de place et peut faire mal.",
      "Donner un coup de reins pour soulever trop lourd (le deltoïde antérieur travaille déjà dans tous les développés)."
    ],
    variantes: [
      ["Haut du pectoral en renfort", "Ramener légèrement la main vers l'axe du sternum en montant (trajectoire diagonale ascendant vers l'intérieur)."],
      ["Strict sans élan", "Appuyer le dos contre le montant de la poulie ou un dossier vertical."]
    ],
    altRaison: {
      dm_poulie: "Poussée polyarticulaire guidée ajoutant le triceps et le faisceau latéral.",
      chest_press_poulies_basses: "Travaille conjointement le deltoïde antérieur et le haut du pectoral en poussée convergente."
    }
  },
  elev_lat_poulie: {
    ev: "C",
    src: ["larsen2025", "schoenfeld2011"],
    regl: [
      "Régler la poulie à hauteur du poignet ou mi-cuisse (étire le deltoïde moyen au départ sans coincer contre les jambes).",
      "Se tenir de profil en s'accrochant au montant avec la main libre, buste légèrement incliné."
    ],
    fais: [
      "Lever le bras dans un plan avancé de 20 à 30° devant soi (main visible du coin de l'œil), jusqu'à hauteur d'épaule.",
      "Garder le poignet neutre (pouce à hauteur de l'index, jamais pointé vers le sol) et l'épaule basse."
    ],
    evite: [
      "Verser la main petit doigt en haut (« vider la carafe ») : rotation interne irritante pour les tendons de la coiffe.",
      "Monter au-dessus de l'horizontale en haussant l'épaule : transfère l'effort au trapèze supérieur."
    ],
    variantes: [
      ["Étirement maximal", "Faire passer le câble derrière les fesses plutôt que devant le bassin."],
      ["Sangle au poignet / coude", "Utiliser une manchette attachée au poignet pour relâcher totalement la crispation de l'avant-bras et d'un coude sensible."]
    ],
    altRaison: {
      elev_lat_halteres: "Croissance du deltoïde moyen strictement équivalente (essai contrôlé 2025) ; plus rapide à installer en superset."
    }
  },
  elev_lat_halteres: {
    ev: "C",
    src: ["larsen2025", "schoenfeld2011"],
    variantes: [
      ["Aucun élan du buste", "Exécuter assis au bout d'un banc, buste penché de 10° en avant, bras avançant de 25° dans le plan de l'omoplate."],
      ["Moitié haute contrôlée", "Marquer une demi-seconde à hauteur d'épaule sans hausser les trapèzes."]
    ],
    altRaison: {
      elev_lat_poulie: "Tension constante dès le départ bras croisé devant ou derrière le corps ; hypertrophie mesurée identique."
    }
  },
  face_pull: {
    ev: "C",
    src: ["natation2023", "pieters2020"],
    regl: [
      "Poulie réglée à hauteur du front (ou s'asseoir au sol / sur un banc face à la poulie pour supprimer tout balancement lombaire).",
      "Saisir une corde longue (ou deux sangles) pouces dirigés vers soi."
    ],
    fais: [
      "Tirer le milieu de la corde vers les yeux en écartant les mains de chaque côté des oreilles : combine recul du coude et rotation externe de la coiffe.",
      "Tenir une seconde en fin de tirage épaules basses : renforce l'endurance protectrice du sous-épineux et du bas du trapèze."
    ],
    evite: [
      "Charger lourd en se jetant en arrière avec le bas du dos : le grand dorsal et les lombaires volent le travail des petits muscles stabilisateurs.",
      "Tirer coudes hauts et poignets cassés vers le bas (rotation interne inverse à l'objectif)."
    ],
    variantes: [
      ["Assis au sol / banc", "Bloque totalement l'élan des hanches et cible purement l'arrière d'épaule et la coiffe."],
      ["Finition en Y", "À charge très légère, monter légèrement les avant-bras en fin de tirage pour engager davantage le trapèze inférieur."]
    ],
    altRaison: {
      oiseau_machine: "Cible fortement le deltoïde postérieur et le trapèze moyen sur siège stable (moins de rotation externe pure de la coiffe).",
      oiseau_poulie: "Tension régulière des câbles croisés à hauteur d'épaules, sans corde."
    }
  },
  tirage_poitrine: {
    ev: "C",
    src: ["lusk2010", "lehman2004"],
    regl: [
      "Caler fermement les cuisses sous les boudins, pieds à plat.",
      "Saisir la barre à 1,3 à 1,5 fois la largeur des épaules (inutile d'aller aux extrémités courbées : moins d'amplitude et aucun gain musculaire)."
    ],
    fais: [
      "Incliner le buste d'à peine 10 à 15° en arrière, poitrine haute, et démarrer en abaissant les épaules loin des oreilles.",
      "Tirer les coudes vers le bas et les flancs jusqu'à amener la barre sous le menton / haut des clavicules."
    ],
    evite: [
      "Tirer la barre derrière la nuque : la tête se plie et l'épaule force pour rien.",
      "Se balancer en arrière à 45° ou enrouler les épaules en avant en fin de tirage."
    ],
    variantes: [
      ["Grand dorsal (fibres basses)", "Prise neutre moyenne ou serrée, coudes tirés devant soi vers les hanches."],
      ["Haut du dos et grand rond", "Prise pronation moyenne-large, coudes plus ouverts amenés dans le plan du buste."]
    ],
    altRaison: {
      tirage_serre: "Prise neutre plus douce pour les épaules sensibles, étirement longitudinal excellent du grand dorsal.",
      tractions: "Équivalent au poids du corps demandant davantage de gainage abdominal.",
      tirage_uni: "Permet d'orienter librement le poignet et d'incliner légèrement le buste du côté tiré."
    }
  },
  tractions: {
    ev: "C",
    src: ["lusk2010", "lehman2004", "keogh2017"],
    regl: [
      "Prise pronation légèrement plus large que les épaules (ou poignées neutres si épaules ou coudes sensibles).",
      "Partir suspendu mais épaules légèrement engagées, abdos et fessiers gainés jambes croisées ou tendues légèrement devant."
    ],
    fais: [
      "Abaisser les omoplates avant de plier les coudes et monter le haut de la poitrine vers la barre.",
      "Freiner la descente jusqu'en bas sans relâcher brutalement les épaules en butée passive."
    ],
    evite: [
      "Se laisser tomber d'un coup bras tendus en bas (surtout lesté) : mécanisme classique d'accrochage du labrum et d'élongation du grand dorsal.",
      "Tirer le menton en l'air en arquant le cou au lieu de monter le sternum."
    ],
    variantes: [
      ["Biceps et bas du dorsal", "Prise supination (paumes vers soi) ou prise neutre à largeur d'épaules."],
      ["Délestage élastique ou machine", "Permet de garder 8 à 12 répétitions complètes et propres."]
    ],
    altRaison: {
      tirage_poitrine: "Même recrutement du grand dorsal avec réglage précis de la charge au kilo près, idéal pour progresser sans forcer les coudes.",
      tirage_serre: "Prise neutre guidée ménageant le coude interne (épitrochlée) et l'épaule."
    }
  },
  rowing_uni: {
    ev: "C",
    src: ["lehman2004", "kassiano2025"],
    regl: [
      "Poulie réglée à hauteur du nombril ou du bas de poitrine ; reculer d'un pas en fente stable.",
      "Poser éventuellement la main libre contre le montant de la poulie ou un dossier haut pour soulager toute torsion lombaire."
    ],
    fais: [
      "Fixer le regard droit devant soi, nuque longue dans l'axe, et abaisser l'épaule avant de tirer le coude vers la hanche.",
      "Arrêter le coude juste derrière la ligne des côtes : aller plus loin fait rouler la tête de l'humérus vers l'avant et crispe le cou."
    ],
    evite: [
      "Tourner la tête vers le bras qui tire ou hausser l'épaule en fin de série : provoque tensions et petits claquements cervico-scapulaires aux séries 2 et 3.",
      "Vriller violemment le bas du dos pour arracher une charge trop lourde."
    ],
    variantes: [
      ["Grand dorsal dominant", "Poulie à hauteur de poitrine/épaule, tirer en diagonale descendante le coude collé contre la hanche."],
      ["Milieu du dos (trapèze, rhomboïdes)", "Poulie à hauteur de coude, ouvrir le coude à 45° et laisser l'omoplate s'étirer puis se resserrer."]
    ],
    altRaison: {
      rowing_assis: "Tirage symétrique à deux bras avec cales de pieds : supprime les compensations asymétriques du cou et ménage le sternum (aucun coussin sur la poitrine).",
      rowing_haltere: "Appui franc de la main libre sur banc, charge libre très stable."
    }
  },
  rowing_assis: {
    ev: "C",
    src: ["lehman2004", "fujita2020"],
    regl: [
      "Plier les genoux et avancer le bassin près de la poulie pour saisir la poignée dos droit, puis pousser avec les jambes pour reculer en position.",
      "Garder les genoux semi-fléchis, le buste vertical et le regard fixe devant soi."
    ],
    fais: [
      "Laisser les épaules avancer légèrement en fin de retour (étirement des rhomboïdes) sans arrondir le bas du dos.",
      "Tirer vers le bas des côtes en resserrant les omoplates vers l'arrière et le bas."
    ],
    evite: [
      "Saisir ou reposer la pile de poids jambes tendues et bas du dos rond.",
      "Transformer le tirage en balancier lombaire d'avant en arrière."
    ],
    variantes: [
      ["Grand dorsal", "Triangle serré en prise neutre, coudes rasant la taille vers le nombril."],
      ["Milieu du dos et arrière d'épaule", "Barre large en pronation, coudes ouverts à 45 à 60° tirés vers le bas du sternum."]
    ],
    altRaison: {
      rowing_uni: "Version unilatérale permettant d'égaliser la force gauche/droite.",
      rowing_smith: "Tirage buste penché plus exigeant pour toute la chaîne postérieure."
    },
    altHors3d: [
      ["Rowing haltères poitrine appuyée sur banc à 30°", "Le bas du dos se repose. Si l'appui sur la poitrine gêne pour respirer, rester sur ce rowing assis à la poulie."]
    ]
  },
  rowing_smith: {
    ev: "C",
    src: ["lehman2004", "saraceni2020", "schoenfeld2011"],
    regl: [
      "Placer ce mouvement tôt dans la séance dos, tant que les extenseurs lombaires et le gainage sont parfaitement frais.",
      "Pieds largeur de hanches, genoux déverrouillés, buste penché vers 45° hanches reculées, prise pronation un peu plus large que les épaules."
    ],
    fais: [
      "Gainer l'abdomen à 360° côtes basses et tirer la barre vers le nombril ou le bas des côtes.",
      "Garder la nuque alignée avec le dos (regarder le sol à 1,5 mètre devant soi, pas le miroir en face)."
    ],
    evite: [
      "Transformer l'exercice en tirage vertical debout vers le menton : l'abduction en rotation interne pince fortement les tendons de l'épaule.",
      "Continuer une série quand le bas du dos s'arrondit ou que le buste se redresse par à-coups (garder 1 à 2 répétitions en réserve)."
    ],
    variantes: [
      ["Trapèze moyen et rhomboïdes", "Prise un peu plus large, coudes ouverts à 45 à 60°, barre amenée au haut de l'abdomen."],
      ["Grand dorsal", "Prise à largeur d'épaules (voire supination modérée), coudes serrés tirés vers les hanches."]
    ],
    altRaison: {
      rowing_assis: "Retire le porte-à-faux lombaire sans comprimer la poitrine contre un coussin.",
      rowing_haltere: "L'appui de la main libre sur un banc décharge de moitié les muscles lombaires."
    }
  },
  rowing_haltere: {
    ev: "C",
    src: ["lehman2004", "kassiano2025"],
    regl: [
      "Un genou et une main sur le banc, ou debout, deux pieds au sol et une main sur un banc incliné : les deux se valent, choisir le plus stable.",
      "Dos plat presque parallèle au sol, épaule du bras d'appui repoussée loin de l'oreille."
    ],
    fais: [
      "Tirer l'haltère en arc de cercle vers la poche de hanche (pas verticalement vers l'épaule) : place le grand dorsal dans son meilleur levier.",
      "Garder la tête dans le prolongement de la colonne sans vriller le buste."
    ],
    evite: [
      "Hausser l'épaule vers l'oreille ou tordre violemment le tronc pour monter une charge excessive.",
      "Bloquer d'un coup le coude du bras d'appui."
    ],
    variantes: [
      ["Grand dorsal", "Trajectoire en J vers la hanche, coude proche du flanc."],
      ["Haut du dos / arrière d'épaule", "Coude ouvert à 45 à 60° tiré plus haut vers la poitrine avec charge plus légère."]
    ],
    altRaison: {
      rowing_assis_uni: "Câble continu assis, sans appui fort sur le poignet du bras opposé.",
      rowing_uni: "Version debout à la poulie permettant d'ajuster l'angle de traction."
    }
  },
  presse: {
    ev: "C",
    src: ["martin2020", "ichd3", "willy2019"],
    regl: [
      "Plaquer le sacrum et le bas du dos tout au fond du siège ; saisir les poignées latérales pour se tirer vers le bas dans l'assise (jamais les mains sur les genoux).",
      "Poser l'arrière de la tête au simple contact du dossier sans appuyer, menton légèrement rentré.",
      "Régler systématiquement les butées mécaniques de sécurité juste sous son amplitude propre."
    ],
    fais: [
      "Descendre uniquement tant que les fesses et le bas du dos restent collés au dossier, talons à plat et genoux dans l'axe du 2e orteil.",
      "Expirer progressivement dans la deuxième moitié de la poussée et garder un micro-pli des genoux en haut."
    ],
    evite: [
      "Pousser l'arrière du crâne contre le dossier ou crisper le cou en apnée totale : cause directe de blocage cervical aigu et de mal de tête brutal d'effort.",
      "Descendre jusqu'à décoller le bassin (enroulement lombaire sous forte compression) ou claquer les genoux tendus à bloc."
    ],
    variantes: [
      ["Quadriceps (vastes) dominants", "Placer les pieds plus bas sur le plateau (tant que les talons ne décollent pas), largeur de hanches."],
      ["Fessiers, ischios et adducteurs", "Placer les pieds plus hauts sur le plateau, un peu plus écartés et pointes ouvertes à 20 à 30°."]
    ],
    altRaison: {
      squat: "Engage davantage le gainage du tronc et la coordination libre, mais charge directement la colonne.",
      fente_bulgare: "Travail sur une jambe très efficace pour quadriceps et fessiers avec deux fois moins de charge totale.",
      leg_extension: "Isolation pure du quadriceps (dont le droit fémoral) sans aucune compression lombaire."
    },
    altHors3d: [
      ["Hack squat ou Pendulum squat", "Dos intégralement soutenu, grande flexion de genou idéale pour les quadriceps sans que le bassin ne s'enroule facilement."]
    ]
  },
  squat: {
    ev: "B",
    src: ["wolf2023", "hewett2005", "saraceni2020", "willy2019"],
    regl: [
      "Crochets à hauteur des aisselles, sécurités juste sous le point le plus bas. Barre sur le muscle en haut du dos, jamais sur l'os du cou, poignets droits.",
      "Poser la barre sur le coussin charnu des trapèzes (jamais sur la vertèbre proéminente à la base du cou), coudes tirés sous la barre.",
      "Si la cheville bloque devant, glisser des chaussures d'haltérophilie ou une cale stable de 1,5 à 2 cm sous les talons."
    ],
    fais: [
      "Appui trépied au sol, inspirer à 360° dans la ceinture abdominale côtes basses avant d'entamer la descente.",
      "Guider les genoux dans la direction du 2e orteil (ils peuvent dépasser les orteils sans danger) et remonter épaules et hanches à la même vitesse."
    ],
    evite: [
      "Relâcher le gainage tout en bas ou laisser les hanches monter seules avant la poitrine (transforme la remontée en levier lombaire).",
      "Laisser les deux genoux plonger brutalement vers l'intérieur sous fatigue."
    ],
    variantes: [
      ["Quadriceps dominants", "Barre haute sur les trapèzes, talons légèrement surélevés, buste redressé et flexion complète du genou."],
      ["Chaîne postérieure et adducteurs", "Pieds un peu plus larges ouverts à 30°, barre un centimètre plus bas sur l'épine de l'omoplate, recul plus franc des hanches."]
    ],
    altRaison: {
      presse: "Supprime la barre sur le dos et la fatigue des érecteurs lombaires : permet de pousser les jambes près de l'échec en sécurité.",
      fente_bulgare: "Développe quadriceps, grand et moyen fessiers avec une charge axiale réduite de moitié."
    },
    altHors3d: [
      ["Belt squat (squat à la ceinture)", "La charge pend aux hanches : 0 kg de compression sur les vertèbres cervicales et lombaires."],
      ["Hack squat guidé", "Maintient le dos plaqué contre un chariot rigide tout en offrant une amplitude complète aux quadriceps."]
    ]
  },
  souleve_de_terre: {
    ev: "C",
    src: ["kapicioglu2021", "saraceni2020"],
    regl: [
      "Barre placée au-dessus du milieu du pied (à 2 à 3 cm des tibias debout), pieds largeur de hanches.",
      "Prise double pronation (avec sangles dès que la poigne limite) ou prise crochet. Éviter de toujours tirer lourd avec une main dans chaque sens.",
      "Avancer les tibias jusqu'au contact de la barre sans la faire rouler, hanches plus hautes que les genoux et plus basses que les épaules."
    ],
    fais: [
      "Tendre les bras jusqu'au « clic » des disques, puis pousser le sol avec les jambes. Si les hanches montent avant la barre, le dos fait tout le travail.",
      "Garder la barre contre les tibias, puis contre les cuisses. Plus elle s'éloigne, plus le bas du dos force."
    ],
    evite: [
      "Arracher la barre d'un coup sec coude légèrement plié en prise supination (prise mixte) : cause documentée de rupture du tendon distal du biceps.",
      "Tirer une barre éloignée des tibias ou hyper-cambrer les lombaires en haut du verrouillage."
    ],
    variantes: [
      ["Dos moins penché (Sumo)", "Pieds larges, pointes ouvertes, mains entre les genoux : le buste reste plus droit et le bas du dos force moins."],
      ["Départ surélevé (Rack pull mi-tibia)", "Réduit la flexion de départ pour qui manque de mobilité de hanche."]
    ],
    altRaison: {
      sdt_roumain: "Cible davantage l'étirement hypertrophique des ischios et fessiers avec 20 à 30 % de charge en moins sur le rachis.",
      hip_thrust: "Charge directement les fessiers en extension de hanche sans aucun porte-à-faux lombaire."
    },
    altHors3d: [
      ["Trap bar (barre hexagonale)", "Les poignées neutres de chaque côté du corps recentrent le centre de gravité : réduit nettement le levier lombaire et supprime tout risque sur le biceps."]
    ]
  },
  sdt_roumain: {
    ev: "C",
    src: ["maeo2021", "saraceni2020"],
    regl: [
      "Décrocher la barre depuis un rack à hauteur de cuisses plutôt que du sol, pieds largeur de hanches, sangles utiles pour ne pas crisper le haut du corps.",
      "Déverrouiller les genoux de 15 à 20° et conserver exactement ce même angle du début à la fin."
    ],
    fais: [
      "Pousser les fesses horizontalement vers le mur derrière soi en laissant la barre glisser contre les cuisses, nuque alignée avec le buste.",
      "S'arrêter à l'instant exact où les hanches cessent de reculer (souvent juste sous le genou ou mi-tibia) : descendre plus bas n'étire plus les ischios, seul le bas du dos plie."
    ],
    evite: [
      "Chercher à toucher le sol à tout prix en enroulant le bas du dos.",
      "Relever la tête vers le miroir d'en face en bas du mouvement."
    ],
    variantes: [
      ["Focus fessiers", "Plier un peu plus les genoux (~25 à 30°) en gardant le même recul horizontal maximal des hanches."],
      ["Unilatéral (haltères, pied arrière en béquille)", "80 % du poids sur le pied avant, l'orteil arrière posé pour l'équilibre : double le travail du moyen fessier avec moitié moins de charge sur le dos."]
    ],
    altRaison: {
      leg_curl_assis: "Étire fortement les ischio-jambiers hanche fléchie sans charger le bas du dos (croissance supérieure au leg curl allongé en étude).",
      hip_thrust: "Alternative lourde pour les fessiers si l'étirement haut sous la fesse ou le bas du dos est sensible."
    }
  },
  hip_thrust: {
    ev: "C",
    src: ["wolf2023", "george2021"],
    regl: [
      "Caler le banc contre un mur ; appuyer la pointe inférieure des omoplates sur l'arête du banc, coussin épais sur le bassin.",
      "Placer les pieds largeur d'épaules de sorte qu'en haut du mouvement, les tibias soient strictement verticaux (90° aux genoux)."
    ],
    fais: [
      "Garder le menton rentré, le regard fixé devant soi à l'horizon et les côtes abaissées : le buste pivote d'un seul bloc avec le bassin.",
      "Pousser dans les talons jusqu'à l'alignement horizontal genoux, hanches, épaules et marquer une seconde de contraction fessière."
    ],
    evite: [
      "Jeter la tête en arrière et creuser le dos pour monter plus haut : le bas du dos travaille à la place des fesses.",
      "Pieds trop près (surcharge l'avant du genou) ou trop loin (crampes des ischio-jambiers)."
    ],
    variantes: [
      ["Biais moyen fessier", "Ajouter un mini-élastique juste au-dessus des genoux en résistant légèrement vers l'extérieur."],
      ["Tempo B-stance (1 jambe ½)", "Reculer un pied sur le talon en simple appui d'équilibre (20 %) pour surcharger la fesse opposée sans barre très lourde."]
    ],
    altRaison: {
      fente_bulgare: "Charge le grand fessier dans sa position la plus étirée (complément idéal du hip thrust).",
      presse: "Pieds placés hauts sur le plateau : sollicite fortement les fessiers sans barre posée sur le bassin."
    }
  },
  fente_bulgare: {
    ev: "B",
    src: ["kassiano2025", "willy2019", "wolf2023"],
    regl: [
      "Choisir un support arrière bas (hauteur tibia / premier rouleau, pas un banc haut qui cambre le bas du dos), coup-de-pied posé à plat.",
      "Repère de distance instantané : s'asseoir sur le support, tendre une jambe devant soi ; l'endroit du talon donne l'emplacement exact du pied avant."
    ],
    fais: [
      "Garder presque tout le poids sur le pied avant, bassin de face, genou dans la direction des orteils.",
      "Se tenir d'une main libre à un montant (haltère unique dans la main opposée au pied avant) : stabilise le bassin et permet de forcer proprement sans perte d'équilibre."
    ],
    evite: [
      "Poser les deux pieds sur la même ligne étroite comme un funambule : déséquilibre la hanche et vrille le genou.",
      "Pousser fort avec la jambe arrière ou cambrer le bas du dos sur un banc trop haut."
    ],
    variantes: [
      ["Quadriceps dominant", "Pas un peu plus court, buste redressé, laisser le genou avant avancer librement au-dessus des orteils."],
      ["Grand fessier dominant", "Pas légèrement plus long, tibia avant quasi vertical et buste penché de 25° vers l'avant (dos plat)."]
    ],
    altRaison: {
      presse: "Appui bilatéral stable si la région sacro-iliaque, l'aine ou l'équilibre de cheville est sensible.",
      squat: "Travail simultané des deux jambes réduisant de moitié la durée de la série."
    }
  },
  leg_extension: {
    ev: "C",
    src: ["pedrosa2022", "willy2019"],
    variantes: [
      ["Étirement maximal du droit fémoral", "Reculer le dossier d'un à deux crans vers l'arrière pour ouvrir l'angle des hanches."],
      ["Genou (rotule) sensible", "Travailler sur la moitié basse/moyenne indolore (90° à 45° de flexion) à tempo lent, sans verrouiller fort en haut."]
    ],
    altRaison: {
      presse: "Pieds bas sur le plateau : répartit la charge entre hanche et genou avec moins de cisaillement rotulien isolé."
    }
  },
  leg_curl_assis: {
    ev: "C",
    src: ["maeo2021", "wolf2023"],
    variantes: [
      ["Étirement accru des ischios", "Pencher légèrement le buste droit vers l'avant à partir des hanches (si indolore sous la fesse)."],
      ["Unilatéral", "Corrige un écart gauche/droite fréquent après une ancienne élongation."]
    ],
    altRaison: {
      leg_curl_allonge: "Hanche étendue : supprime toute compression sur l'attache haute sous la fesse en cas de tendinopathie proximale ou de sciatique sensible.",
      sdt_roumain: "Travaille les ischio-jambiers en extension de hanche avec les fessiers."
    }
  },
  leg_curl_allonge: {
    ev: "C",
    src: ["maeo2021"],
    variantes: [
      ["Dos sans cambrure", "Garder les épines du bassin plaquées contre le banc en contractant légèrement fessiers et abdos avant de plier."],
      ["Moitié étirée en fin de série", "Quand le haut ne passe plus, finir par 4 à 5 demi-répétitions propres en bas."]
    ],
    altRaison: {
      leg_curl_assis: "L'essai IRM de 2021 montre une hypertrophie supérieure des ischios assis grâce à l'étirement hanche fléchie (si bien toléré)."
    }
  },
  mollets_presse: {
    ev: "C",
    src: ["kinoshita2023", "kassiano2023"],
    regl: [
      "Placer l'avant-pied bien à plat (base des orteils incluse, pas juste le bout des orteils) en bas du plateau, sécurités de la presse toujours verrouillées.",
      "Garder les genoux très légèrement pliés, jamais bloqués."
    ],
    fais: [
      "Rester 2 secondes en bas : sans cette pause, le tendon renvoie la charge et le mollet travaille moins.",
      "Monter haut dans l'axe du gros et du 2e orteil sans rouler sur le bord externe de la cheville."
    ],
    evite: [
      "Rebondir vite en bas ou travailler en toutes petites oscillations en haut : stimule peu les gastrocnémiens.",
      "Retirer les sécurités du chariot alors que seuls les avant-pieds retiennent le plateau."
    ],
    variantes: [
      ["Accent moitié étirée", "Amplitude complète + pause 2 s en bas ; inutile d'ajouter du mollets assis si ce mouvement jambes tendues est déjà bien fait (le soléaire y progresse autant)."]
    ],
    altRaison: {
      mollets_debout: "Même mécanique jambes quasi tendues ; soulage les hanches si la presse est prise."
    }
  },
  mollets_debout: {
    ev: "C",
    src: ["kinoshita2023", "kassiano2023"],
    variantes: [
      ["Un pied à la fois avec haltère", "Main libre en appui : permet un étirement complet de 2 secondes en bas sans charger la colonne."],
      ["Tendon d'Achille sensible à l'insertion", "Arrêter la descente à l'horizontale du marchepied (sans descendre le talon sous le niveau des orteils) le temps que l'insertion se calme."]
    ],
    altRaison: {
      mollets_presse: "Supprime toute charge verticale sur les épaules et le bas du dos."
    }
  },
  curl_pupitre_barre: {
    ev: "C",
    src: ["pedrosa2022", "murray1995", "kapicioglu2021"],
    regl: [
      "Régler le siège pour coincer le creux de l'aisselle tout en haut du coussin, sans aucun vide sous le triceps.",
      "Privilégier systématiquement une barre EZ coudée plutôt qu'une barre droite."
    ],
    fais: [
      "Descendre lentement (2 à 3 secondes) et s'arrêter en gardant un léger pli de 5 à 10° au coude en bas sous charge lourde.",
      "Desserrer les doigts progressivement une fois la barre reposée sur ses crochets."
    ],
    evite: [
      "Lâcher la descente jusqu'au verrouillage complet bras tendu avec une barre lourde : position de tension maximale sur le tendon distal du biceps au pli du coude.",
      "Décoller les fesses ou soulever les coudes du pupitre pour tricher la remontée."
    ],
    variantes: [
      ["Pupitre plus vertical (face inclinée à 70°)", "Moins dur tout en bas, là où le coude force le plus."]
    ],
    altRaison: {
      curl_pupitre_haltere: "Un bras à la fois : l'angle du poignet s'adapte librement et la main libre peut sécuriser la remontée.",
      curl_dos_poulie: "Étire fortement le chef long du biceps sans bloquer le coude contre un coussin."
    }
  },
  curl_barre: {
    ev: "C",
    src: ["murray1995"],
    regl: [
      "Pieds largeur de hanches, genoux souples, fessiers et abdos gainés, coudes au contact des flancs.",
      "Passer à la barre EZ dès la moindre gêne au poignet ou le long de l'os interne de l'avant-bras."
    ],
    fais: [
      "Plier uniquement les coudes sans hausser les épaules, poignets solides dans le prolongement de l'avant-bras.",
      "Après avoir posé la barre, ouvrir les doigts en douceur sur deux secondes (évite la douleur vive d'avant-bras au lâcher)."
    ],
    evite: [
      "Donner un grand coup de reins en cambrant le bas du dos pour lancer la barre.",
      "Casser les poignets vers soi en haut du mouvement (fatigue les fléchisseurs au coude interne)."
    ],
    variantes: [
      ["Chef court (portion interne)", "Prise légèrement plus large que les hanches sur barre EZ."],
      ["Chef long (portion externe)", "Prise un peu plus serrée, coudes maintenus contre les côtes."]
    ],
    altRaison: {
      curl_marteau: "Prise neutre (pouce en haut) : soulage immédiatement le poignet, l'ulna et l'épitrochlée interne tout en ciblant le brachial.",
      curl_dos_poulie: "Tension continue de la poulie et meilleur étirement du biceps."
    }
  },
  triceps_tete: {
    ev: "C",
    src: ["maeo2023"],
    regl: [
      "Régler la poulie à hauteur de taille ou d'épaule (inutile de la mettre tout en bas au sol : la mise en place tire beaucoup moins sur l'épaule).",
      "Avancer d'un pas en fente, buste penché vers 30 à 45°, côtes basses et nuque dégagée."
    ],
    fais: [
      "Pointer les coudes vers l'avant et le haut (légèrement avancés à 30° dans le plan de l'omoplate) et ne bouger que les avant-bras.",
      "Laisser les mains descendre derrière la nuque jusqu'à un étirement confortable sans forcer si le coude picote."
    ],
    evite: [
      "Creuser fortement le bas du dos ou pousser la tête en avant sous la corde.",
      "Forcer la flexion maximale du coude en cas de fourmillements vers l'annulaire et l'auriculaire (nerf ulnaire)."
    ],
    variantes: [
      ["Épaule raide", "Incliner davantage le buste en avant face à une poulie plus haute : réduit l'élévation requise à l'épaule tout en gardant le chef long étiré."],
      ["Coudes sensibles", "S'arrêter à 90 à 100° de flexion du coude sans aller en butée complète."]
    ],
    altRaison: {
      triceps_corde: "Bras le long du corps : 0 contrainte sur l'épaule ni étirement du nerf ulnaire au coude.",
      triceps_uni: "Permet d'orienter librement le coude et le poignet d'un côté à la fois."
    }
  },
  crunch_poulie: {
    ev: "C",
    src: ["osullivan2020"],
    regl: [
      "À genoux à 60 à 80 cm de la poulie haute sur un tapis, corde tenue de chaque côté des tempes (jamais tirée contre la nuque).",
      "Bassin fixe au-dessus ou légèrement en arrière des genoux."
    ],
    fais: [
      "Expirer à fond en enroulant le sternum vers le nombril (arrondir volontairement le haut et le milieu du dos vertèbre par vertèbre).",
      "Remonter lentement jusqu'à la position neutre pour garder les grands droits sous tension."
    ],
    evite: [
      "S'asseoir sur les talons, dos plat : le poids du corps tire le câble, pas les abdos.",
      "Placer cet exercice en début de séance avant un squat, un soulevé de terre ou un rowing libre."
    ],
    variantes: [
      ["Obliques", "Enrouler alternativement l'épaule droite vers le genou gauche puis inversement, sans tourner le bassin."]
    ],
    altRaison: {
      planche: "Renforce le transverse et le gainage isométrique sans flexion répétée du rachis.",
      releve_jambes: "Enroule le bas du bassin vers les côtes à partir du bas."
    }
  },
  planche: {
    ev: "C",
    src: ["osullivan2020", "has2019lombalgie"],
    regl: [
      "Coudes posés directement sous les épaules, avant-bras parallèles, pieds largeur de hanches.",
      "Placer en fin de séance pour ne jamais pré-fatiguer la ceinture profonde avant des charges libres."
    ],
    fais: [
      "Tirer imaginairement les coudes vers les pointes de pieds tout en serrant fort les fessiers et en rentrant le bas-ventre : crée une vraie tension active en 30 secondes.",
      "Respirer court et maîtrisé en gardant les côtes basses et les omoplates repoussant le sol."
    ],
    evite: [
      "Tenir passivement plusieurs minutes avec le bas du dos creusé en hamac : pince les lombaires sans renforcer le transverse.",
      "Laisser la tête pendre vers le tapis."
    ],
    variantes: [
      ["Planche active RKC (30 s intenses)", "Contraction maximale simultanée fessiers + quadriceps + traction des coudes vers les pieds."],
      ["Gainage latéral (carré des lombes & obliques)", "Sur un coude, corps aligné de profil 25 à 40 s par côté : excellent protecteur lombaire."]
    ],
    altRaison: {
      crunch_poulie: "Travail dynamique en flexion contre charge progressive pour l'hypertrophie du grand droit."
    }
  },
  releve_jambes: {
    ev: "C",
    src: ["aaos_snapping_hip"],
    regl: [
      "Allongé sur le dos, jambes tendues ou genoux un peu pliés. À la chaise romaine, plaquer le dos au dossier.",
      "Mains à plat le long du corps, bas du dos collé au sol avant de commencer."
    ],
    fais: [
      "En haut, décoller un peu les fesses : c'est là que les abdos travaillent le plus. Avant, ce sont surtout les hanches.",
      "Stopper la descente avant que le bas du dos ne se cambre ou que la hanche ne claque dans l'aine."
    ],
    evite: [
      "Balancer les jambes, ou descendre jusqu'à creuser le dos : le bas du dos tire et la hanche peut claquer."
    ],
    variantes: [
      ["Sans claquement de hanche", "Garder les genoux fléchis et concentrer tout l'effort sur l'enroulement du bassin en haut."],
      ["Levier progressif", "Monter genoux fléchis, puis tendre partiellement les jambes uniquement sur la portion haute maîtrisée."]
    ],
    altRaison: {
      crunch_poulie: "Hanches immobiles, donc pas de claquement dans l'aine, et charge facile à régler.",
      planche: "Gainage profond sans mouvement de hanche."
    }
  },
  ext_lombaire: {
    ev: "B",
    src: ["has2019lombalgie", "george2021"],
    regl: [
      "Régler le boudin sous les épines du bassin (en haut des cuisses) pour laisser les hanches plier librement, ou sur le bassin pour isoler davantage les érecteurs.",
      "Toujours programmer en fin de séance, après les mouvements lourds debout."
    ],
    fais: [
      "Descendre en contrôle dos neutre (ou légèrement enroulé à faible charge) et remonter en serrant les fessiers jusqu'à l'alignement droit jambes–tronc.",
      "Garder le menton rentré, bras croisés sur la poitrine."
    ],
    evite: [
      "Remonter d'un coup plus haut que l'alignement du corps en hyper-extension lombaire : pince les articulations postérieures du bas du dos."
    ],
    variantes: [
      ["Focus fessiers et ischios", "Boudin bas sur le haut des cuisses, pointes de pieds légèrement ouvertes, dos strictement plat comme une planche, poussée par les fessiers."],
      ["Endurance lombaire protectrice", "Poids du corps seul, séries contrôlées de 12 à 15 répétitions avec 1 seconde d'arrêt horizontal."]
    ],
    altRaison: {
      sdt_roumain: "Mouvement debout à charge progressive pour toute la chaîne postérieure.",
      hip_thrust: "Renforce puissamment les fessiers sans porter le buste dans le vide."
    }
  }
};

/* Enrichir les premiers exercices : fusion propre + garanties sur ev, src, variantes et altRaison pour 100 % du catalogue. */
var EV_EX = {
  ecarte_machine: "B", squat: "B", fente_bulgare: "B", ext_lombaire: "B",
  pompes: "B", abduction: "B", adduction: "C"
};
Object.keys(E).forEach(function(k){
  var e = E[k], v = V3[k];
  if (v){
    if (v.regl) e.regl = v.regl;
    if (v.fais) e.fais = v.fais;
    if (v.evite) e.evite = v.evite;
    if (v.variantes) e.variantes = v.variantes;
    if (v.altRaison) e.altRaison = v.altRaison;
    if (v.altHors3d) e.altHors3d = v.altHors3d;
    if (v.ev) e.ev = v.ev;
    if (v.src) e.src = Array.from(new Set((e.src || []).concat(v.src)));
  }
  if (!e.ev) e.ev = (e.sci && e.sci.ev && e.sci.ev !== "D") ? e.sci.ev : (EV_EX[k] || "C");
  if (!e.src || !e.src.length){
    e.src = e.cat === "Pousser" ? ["noteboom2024", "wolf2023"]
      : e.cat === "Tirer" ? ["lehman2004", "wolf2023"]
      : e.cat === "Jambes" ? ["wolf2023", "willy2019"]
      : ["osullivan2020", "schoenfeld2017load"];
  }
  if (!e.variantes){
    e.variantes = e.uni
      ? [["Côté faible d'abord", "Commencer chaque série par le côté le moins fort et faire exactement le même nombre de répétitions de l'autre côté."]]
      : [["Contrôle en position étirée", "Marquer une demi-seconde d'arrêt sans rebond là où le muscle principal est le plus allongé."]];
  }
  if (!e.altRaison) e.altRaison = {};
  (e.alt || []).forEach(function(a){
    if (e.altRaison[a] || !E[a]) return;
    var x = E[a];
    e.altRaison[a] = /machine|poulie|presse|smith/i.test(x.mat) && !/machine|poulie|presse|smith/i.test(e.mat)
      ? "Trajectoire guidée réduisant le besoin de stabiliser la charge et sécurisant la fin de série."
      : x.uni && !e.uni
      ? "Version unilatérale permettant d'ajuster librement l'angle articulaire et d'équilibrer les deux côtés."
      : "Cible le même muscle prioritaire avec un matériel différent (" + x.mat.toLowerCase() + ") si le poste est occupé.";
  });
});

/* === ATLAS V4 PLACEMENTS & SUBSTITUTIONS === */
var NEW_SUB_EXOS = {
  curl_poulie_haute_uni: {
    id: "curl_poulie_haute_uni", n: "Curl biceps unilatéral, poulie haute", hv: "curl poulie haute un bras hercule double biceps cable high curl",
    mat: "Poulie", cat: "Bras", ty: "iso", et: "bras plié", uni: 1, ev: "C", hors3d: 1,
    cue: "Coude vissé à hauteur d'épaule, ramener la poignée vers la tempe.",
    r: [
      ["Biceps, chef court", ["biceps_court"], "P", "Bras élevé sur le côté en abduction : aligne le chef court avec tension constante jusqu'au pic raccourci."],
      ["Biceps, chef long", ["biceps_long"], "P", "Fléchit le coude et tourne la paume vers le visage."],
      ["Brachial", ["brachial"], "S", "Fléchit le coude quel que soit l'angle de l'épaule."],
      ["Deltoïde moyen, coiffe", ["delt_moy", "sus_epineux", "sous_epineux"], "T", "Maintiennent le coude fixe à hauteur d'épaule contre la traction du câble."],
      ["Obliques, transverse", ["oblique_externe", "oblique_interne", "transverse"], "T", "Empêchent le buste de pencher."]
    ],
    regl: [
      "Poulie réglée un cran au-dessus de l'épaule, poignée en D ; s'éloigner d'un grand pas latéral jusqu'à sentir le câble tendu bras presque tendu.",
      "Pieds largeur d'épaules ancrés au sol, bassin fixe, côtes basses, main libre posée sur la hanche ; coude levé à hauteur exacte de l'épaule, légèrement avancé de 15°.",
      "Poignet ferme dans l'axe de l'avant-bras, nuque longue regard droit devant."
    ],
    fais: [
      "Plier uniquement le coude pour amener la poignée vers l'oreille en tournant l'auriculaire vers le haut : pic de contraction fort sans à-coup.",
      "Si le coude descend sous l'épaule, la charge est trop lourde.",
      "Freiner le retour 2 à 3 s en gardant un micro-pli de 10° au coude : protège le tendon distal tout en gardant le câble en tension."
    ],
    evite: [
      "Pencher ou tourner le buste pour finir : le dos aide et le bras travaille moins.",
      "Monter l'épaule vers l'oreille ou plier le poignet : l'épaule et l'intérieur du coude forcent."
    ],
    variantes: [
      ["Contre-appui colonne", "Caler le pied opposé contre le montant ou s'asseoir sur banc vertical pour supprimer toute dérive du bassin."],
      ["Prise supination stricte en fin de course", "Tenir 1 s en haut, paume face à la tempe."]
    ],
    alt: ["curl_dos_poulie", "curl_pupitre_haltere", "curl_incline"],
    altRaison: {
      curl_dos_poulie: "Charge le chef long en position étirée bras derrière le corps (complémentaire du pic raccourci).",
      curl_pupitre_haltere: "Bloque le bras sur coussin avec pic de tension en bas du mouvement.",
      curl_incline: "Version haltères étirant le chef long sans besoin de poulie."
    },
    src: ["murray1995", "wolf2023", "kassiano2025"]
  },
  dc_machine_convergente: {
    id: "dc_machine_convergente", n: "Développé couché, machine convergente", hv: "converging chest press machine pectoraux bras indépendants",
    mat: "Machine", cat: "Pousser", ty: "poly", et: "en bas", uni: 0, ev: "C", hors3d: 1,
    cue: "Omoplates collées au dossier, pousser les coudes l'un vers l'autre.",
    r: [
      ["Milieu du pectoral", ["pec_stern"], "P", "Les bras indépendants convergent vers l'axe : suit l'adduction horizontale naturelle du pectoral."],
      ["Bas du pectoral", ["pec_abd"], "S", "Participe fortement si les poignées démarrent au milieu/bas du sternum."],
      ["Triceps", ["triceps_lat", "triceps_med", "triceps_long"], "S", "Étend le coude sur la seconde moitié du trajet."],
      ["Épaule avant", ["delt_ant"], "S", "Accompagne la poussée sans contrainte d'équilibre."],
      ["Dentelé, coiffe", ["dentele_anterieur", "sus_epineux", "sous_epineux", "petit_rond", "sous_scapulaire"], "T", "Centrent la tête humérale contre le dossier."]
    ],
    regl: [
      "Siège réglé pour placer les poignées face au milieu du sternum (jamais au niveau des clavicules) ; utiliser la pédale de départ si présente.",
      "Pieds à plat poussant légèrement vers l'arrière, fesses et haut du dos plaqués, omoplates serrées et basses ; nuque posée sans appuyer le crâne.",
      "Poignets droits alignés dans le prolongement des avant-bras, coudes abaissés à 45 à 60° du buste."
    ],
    fais: [
      "Pousser sans décoller les épaules du dossier. Si elles avancent à la fin, l'avant de l'épaule force.",
      "Freiner la descente 2 à 3 s jusqu'à sentir la poitrine s'étirer, sans que l'épaule roule vers l'avant.",
      "En cas de fatigue asymétrique, pousser un bras à la fois : l'indépendance des bras corrige les écarts gauche/droite."
    ],
    evite: [
      "Régler le siège trop bas : les poignées arrivent aux épaules et l'avant de l'épaule force.",
      "Lâcher les poignées d'un coup à la fin : les bras partent brutalement en arrière. Utiliser la pédale s'il y en a une."
    ],
    variantes: [
      ["Unilatéral alterné", "Une main stabilisée en position haute pendant que l'autre travaille : engage davantage les obliques et égalise les deux côtés."],
      ["Prise neutre (poignées verticales)", "Rapproche les coudes des côtes pour soulager immédiatement une épaule antérieure sensible."]
    ],
    alt: ["chest_machine", "dc_halteres", "dc_barre"],
    altRaison: {
      chest_machine: "Poste guidé équivalent si la convergente bras indépendants est occupée.",
      dc_halteres: "Même trajectoire convergente en charge libre, sollicitant davantage les stabilisateurs.",
      dc_barre: "Version barre droite adaptée aux charges lourdes structurées."
    },
    src: ["stastny2017", "noteboom2024", "coleman2022"]
  },
  dm_machine: {
    id: "dm_machine", n: "Développé épaules, machine guidée", hv: "shoulder press machine guidée développé militaire épaules",
    mat: "Machine", cat: "Pousser", ty: "poly", et: "en bas", uni: 0, ev: "C", hors3d: 1,
    cue: "Côtes basses, coudes avancés, pousser droit sans décoller le dos.",
    r: [
      ["Épaule avant", ["delt_ant"], "P", "Lève le bras au-dessus de la tête sur trajectoire guidée, sans coût d'équilibre."],
      ["Épaule côté", ["delt_moy"], "S", "Participe activement à l'élévation, surtout en prise large pronation."],
      ["Triceps", ["triceps_lat", "triceps_med", "triceps_long"], "S", "Étend le coude dans la moitié supérieure."],
      ["Haut du pectoral", ["pec_clav"], "S", "Aide au décollage en bas de course."],
      ["Trapèze, dentelé", ["trap_sup", "trap_inf", "dentele_anterieur"], "T", "Font pivoter l'omoplate vers le haut pour dégager l'acromion."]
    ],
    regl: [
      "Siège réglé pour démarrer les poignées au niveau du menton ou des oreilles, jamais sous la ligne d'épaule.",
      "Pieds ancrés à plat, bassin calé au fond de l'assise, bas du dos tenu côtes abaissées ; nuque neutre au simple contact du dossier.",
      "Choisir les poignées neutres (paumes face à face) dès la moindre raideur d'épaule ; poignets verticaux au-dessus des coudes."
    ],
    fais: [
      "Descendre à hauteur des oreilles, avant-bras verticaux. Si les coudes passent derrière le dossier, baisser le siège ou resserrer la prise.",
      "Expirer en poussant sans verrouiller sec les coudes : garde la tension musculaire et protège l'articulation.",
      "Si un poing passe entre le bas du dos et le dossier, la charge est trop lourde."
    ],
    evite: [
      "Pousser la tête dans le dossier en bloquant longtemps la respiration : nuque raide et mal de tête.",
      "Laisser la charge tomber en bas sous les épaules : étirement excessif en rotation externe pinçant le tendon du sus-épineux."
    ],
    variantes: [
      ["Prise neutre serrée", "Les coudes se placent un peu devant soi : souvent plus confortable pour l'épaule."],
      ["Drop set final sécurisé", "Le guidage mécanique permet d'alléger d'une broche sans risque de chute de charge au-dessus de la tête."]
    ],
    alt: ["dm_poulie", "dm_halteres", "elev_frontale"],
    altRaison: {
      dm_poulie: "Câbles guidés offrant une trajectoire librement adaptable à la morphologie d'épaule.",
      dm_halteres: "Alternative libre engageant davantage la coiffe des rotateurs.",
      elev_frontale: "Isole le deltoïde antérieur sans compression verticale au-dessus de 90°."
    },
    src: ["mckean2015", "schoenfeld2011", "noteboom2024"]
  },
  hack_squat: {
    id: "hack_squat", n: "Hack squat, machine", hv: "hack squat pendulum squat quadriceps machine guidée",
    mat: "Machine", cat: "Jambes", ty: "poly", et: "en bas", uni: 0, ev: "B", hors3d: 1,
    cue: "Dos collé au rail, genoux loin devant dans l'axe des orteils.",
    r: [
      ["Quadriceps", ["vaste_lateral", "vaste_medial", "vaste_intermediaire"], "P", "Le chariot incliné libère le dos et maximise la flexion de genou sous charge."],
      ["Fessiers", ["grand_fessier"], "S", "Étend la hanche depuis la position basse profonde."],
      ["Grand adducteur", ["grand_adducteur"], "S", "Aide puissamment au démarrage en bas de course."],
      ["Transverse, mollets", ["transverse", "soleaire", "gastro_med", "gastro_lat"], "T", "Plaquent le bassin sur le dossier et stabilisent la cheville."]
    ],
    regl: [
      "Pieds largeur de hanches au milieu-bas du plateau, pointes ouvertes à 10 à 20° ; régler la butée de sécurité sous l'amplitude propre.",
      "Épaules calées sous les boudins, sacrum et colonne entièrement collés au chariot, mains tirant les poignées vers le bas pour fixer le tronc.",
      "Tête posée sans forcer. Gonfler le ventre avant de libérer les loquets."
    ],
    fais: [
      "Descendre en 2 à 3 s, genoux dans la direction des orteils. Si les talons décollent, monter les pieds sur le plateau.",
      "S'arrêter juste avant que le bas du dos quitte le dossier.",
      "Pousser avec tout le pied et s'arrêter juste avant les genoux tendus."
    ],
    evite: [
      "Laisser les genoux rentrer l'un vers l'autre au départ.",
      "Rebondir sur les butées ou tendre les genoux d'un coup sec."
    ],
    variantes: [
      ["Focus quadriceps maximal", "Pieds un peu plus bas (talons toujours à plat) et pause de 1 s en bas pour supprimer tout rebond."],
      ["Genoux sensibles", "Monter les pieds d'une dizaine de centimètres sur le plateau : le genou force moins, les fesses travaillent plus."]
    ],
    alt: ["presse", "squat", "leg_extension"],
    altRaison: {
      presse: "Même guidage dorsal avec angle de hanche réglable et moins de pression sur les épaules.",
      squat: "Version libre barre sollicitant davantage le gainage global.",
      leg_extension: "Isole le quadriceps (dont le droit fémoral) sans rien sur le dos."
    },
    src: ["wolf2023", "martin2020", "willy2019"]
  },
  rowing_tbar_appui: {
    id: "rowing_tbar_appui", n: "Rowing T-bar, appui poitrine", hv: "chest supported t-bar row tirage buste appuyé dos épaisseur",
    mat: "Machine", cat: "Tirer", ty: "poly", et: "bras tendus", uni: 0, ev: "C", hors3d: 1,
    cue: "Sternum collé au coussin, tirer les coudes en arrière sans lever le buste.",
    r: [
      ["Milieu du dos : trapèze moyen, rhomboïdes", ["trap_moyen", "rhomboides"], "P", "Prise large coudes ouverts : serrent les omoplates sans fatiguer le bas du dos."],
      ["Grand dorsal", ["grand_dorsal"], "P", "Prise neutre serrée coudes près des côtes : le grand dorsal prend le dessus."],
      ["Épaule arrière, grand rond", ["delt_post", "grand_rond"], "S", "Tirent le bras en arrière du buste."],
      ["Biceps, brachial", ["biceps_long", "biceps_court", "brachial"], "S", "Plient le coude."],
      ["Trapèze bas, avant-bras", ["trap_inf", "flechisseurs_doigts"], "T", "Abaissent les épaules et verrouillent la prise."]
    ],
    regl: [
      "Régler la cale de pieds pour que le bord supérieur du coussin arrive juste sous les clavicules (poitrine libre de respirer, gorge dégagée).",
      "Jambes tendues mais souples calées dans les repose-pieds, bassin gainé dans l'axe ; nuque alignée regardant le sol à 1 m devant.",
      "Prise pronation large pour le milieu du dos ou neutre serrée pour le grand dorsal ; sangles utiles si la poigne cède avant le dos."
    ],
    fais: [
      "Laisser les omoplates glisser vers l'avant en bas de course (étirement actif), puis abaisser les épaules et tirer les coudes vers l'arrière.",
      "Si la poitrine quitte le coussin, la charge est trop lourde.",
      "Marquer 1 s en haut omoplates serrées sans hausser les trapèzes vers les oreilles."
    ],
    evite: [
      "Lever la tête vers le miroir en fin de tirage : la nuque se casse en arrière.",
      "Écraser un sternum sensible sur le coussin en bloquant la respiration : préférer le rowing assis à la poulie en cas de gêne costale."
    ],
    variantes: [
      ["Épaisseur haut du dos", "Poignées larges pronation, coudes ouverts à 60° tirés vers l'arrière des épaules."],
      ["Grand dorsal dominant", "Poignées neutres serrées, coudes rasant les côtes vers les hanches."]
    ],
    alt: ["rowing_assis", "rowing_smith", "rowing_haltere"],
    altRaison: {
      rowing_assis: "Supprime la pression sur le sternum tout en restant stable et symétrique.",
      rowing_smith: "Alternative libre engageant toute la chaîne postérieure en isométrie.",
      rowing_haltere: "Travail unilatéral sur banc pour corriger les asymétries."
    },
    src: ["lehman2004", "fujita2020", "saraceni2020"]
  },
  curl_barre_ez: {
    id: "curl_barre_ez", n: "Curl biceps, barre EZ", hv: "ez bar curl barre coudée biceps debout",
    mat: "Barre EZ", cat: "Bras", ty: "iso", et: "à mi-course", uni: 0, ev: "C", hors3d: 1,
    cue: "Coudes vissés aux côtes, poignets verrouillés dans l'angle coudé.",
    r: [
      ["Biceps", ["biceps_long", "biceps_court"], "P", "Fléchit le coude en semi-supination, réduisant nettement la torsion de l'avant-bras."],
      ["Brachial", ["brachial"], "S", "Fortement engagé sous le biceps dans cette orientation intermédiaire."],
      ["Brachio-radial", ["brachio_radial"], "S", "Plus actif qu'avec une barre droite."],
      ["Avant-bras, transverse", ["flechisseurs_doigts", "flechisseur_radial_carpe", "flechisseur_ulnaire_carpe", "transverse"], "T", "Tiennent le poignet neutre et bloquent le balancement du buste."]
    ],
    regl: [
      "Saisir les coudes internes ou externes de la barre EZ (paumes inclinées à ~30°), mains alignées dans l'axe naturel des avant-bras.",
      "Pieds largeur de hanches, genoux déverrouillés, fessiers et abdos contractés ; omoplates abaissées, coudes au contact des côtes.",
      "Nuque longue, regard horizontal fixe."
    ],
    fais: [
      "Monter la barre jusqu'au haut de la poitrine sans avancer les coudes : sinon l'épaule finit le geste.",
      "Freiner la descente 2 à 3 s jusqu'à quasi-extension en gardant les poignets strictement droits.",
      "En posant la barre, relâcher les doigts doucement sur 2 s : évite la douleur aiguë le long de l'ulna au lâcher."
    ],
    evite: [
      "Donner un coup de reins pour lancer la barre : le bas du dos et le coude encaissent l'à-coup.",
      "Casser les poignets vers soi en haut : l'intérieur du coude force."
    ],
    variantes: [
      ["Prise externe (large)", "Aligne davantage le chef court interne du biceps."],
      ["Dos au mur (strict)", "Dos et fesses collés à un mur : plus aucun élan possible."]
    ],
    alt: ["curl_barre", "curl_pupitre_barre", "curl_marteau"],
    altRaison: {
      curl_barre: "Version de base du catalogue 3D avec les mêmes repères.",
      curl_pupitre_barre: "Supprime tout mouvement d'épaule en calant le bras sur pupitre.",
      curl_marteau: "Prise neutre complète si l'avant-bras ou le coude interne reste sensible."
    },
    src: ["murray1995", "murray2000"]
  },
  elev_lat_banc_incline: {
    id: "elev_lat_banc_incline", n: "Élévation latérale, banc incliné unilatéral", hv: "incline lateral raise haltère un bras épaule côté étiré",
    mat: "Haltères", cat: "Pousser", ty: "iso", et: "en bas", uni: 1, ev: "C", hors3d: 1,
    cue: "Flanc collé au dossier incliné, pousser l'haltère loin vers le mur.",
    r: [
      ["Épaule côté", ["delt_moy"], "P", "L'inclinaison du buste place le pic de résistance plus bas dans le trajet, là où le deltoïde est plus allongé."],
      ["Sus-épineux", ["sus_epineux"], "S", "Initie l'abduction dès le départ contre la cuisse."],
      ["Épaule arrière", ["delt_post"], "S", "Stabilise le bras dans le plan de l'omoplate."],
      ["Trapèze bas, obliques", ["trap_inf", "oblique_externe"], "T", "Maintiennent l'épaule basse et le tronc aligné sur le banc."]
    ],
    regl: [
      "Régler un banc à 60° (dossier redressé), s'appuyer latéralement dessus hanche et flanc collés, pied supérieur calé devant pour bloquer le bassin.",
      "Bras de travail pendant le long de la cuisse supérieure, coude déverrouillé à 10 à 15°, poignet neutre (pouce à hauteur de l'index).",
      "Nuque alignée avec la colonne (ne pas laisser la tête tomber sur le côté)."
    ],
    fais: [
      "Éloigner la main vers le mur dans un plan légèrement avancé de 20° devant le buste jusqu'à ce que le bras soit horizontal au sol (environ 70 à 80° par rapport au torse).",
      "Si l'épaule monte vers l'oreille, prendre plus léger.",
      "Freiner 2 à 3 s la redescente jusqu'à effleurer la cuisse sans jamais relâcher la tension."
    ],
    evite: [
      "Tourner le pouce vers le sol en montant : l'épaule manque de place et peut faire mal.",
      "Monter le bras jusqu'au plafond : en haut, l'épaule ne travaille plus."
    ],
    variantes: [
      ["Dossier plus incliné (45°)", "Augmente encore la tension en tout début de levée pour cibler la portion étirée."],
      ["Finition partielle basse", "Quand l'horizontale ne passe plus, ajouter 3 à 4 demi-répétitions propres en bas de course."]
    ],
    alt: ["elev_lat_poulie", "elev_lat_halteres"],
    altRaison: {
      elev_lat_poulie: "Tension constante sur toute la courbe, y compris bras croisé devant le corps.",
      elev_lat_halteres: "Version bilatérale plus rapide à enchaîner (croissance du deltoïde moyen équivalente en étude)."
    },
    src: ["larsen2025", "wolf2023", "schoenfeld2011"]
  },
  pull_over_poulie: {
    id: "pull_over_poulie", n: "Pull-over bras tendus, poulie haute corde", hv: "straight arm cable pulldown corde grand dorsal isolation",
    mat: "Poulie", cat: "Tirer", ty: "iso", et: "bras levés", uni: 0, ev: "C", hors3d: 1,
    cue: "Coudes figés, balayer la corde en grand arc jusqu'aux poches.",
    r: [
      ["Grand dorsal", ["grand_dorsal"], "P", "Étend l'épaule bras quasi tendus sans intervention du biceps ; la corde permet d'écarter les mains de chaque côté des hanches."],
      ["Grand rond", ["grand_rond"], "S", "Accompagne l'extension d'épaule."],
      ["Triceps, chef long", ["triceps_long"], "S", "Croise l'épaule et participe à l'abaissement du bras."],
      ["Bas du pectoral", ["pec_abd"], "S", "Aide dans la première moitié bras au-dessus de la tête."],
      ["Abdos, lombaires", ["droit_abdomen", "transverse", "erecteurs"], "T", "Verrouillent le bassin et les côtes contre le porte-à-faux."]
    ],
    regl: [
      "Poulie tout en haut équipée d'une corde longue ; reculer de deux pas, pieds largeur de hanches, genoux souples.",
      "Pencher le buste à 30 à 40° depuis les hanches dos plat, côtes abaissées, nuque alignée regardant le sol à 1,5 m.",
      "Saisir les embouts en prise neutre, coudes verrouillés à un angle fixe de 15 à 20°."
    ],
    fais: [
      "Abaisser d'abord les épaules loin des oreilles, puis tirer les mains en arc de cercle vers les hanches en écartant légèrement la corde de chaque côté des cuisses.",
      "Garder les coudes au même angle. S'ils plient puis se tendent, ce sont les triceps qui travaillent.",
      "Remonter lentement jusqu'aux bras alignés avec le buste (étirement net du dorsal sous l'aisselle) sans creuser le bas du dos."
    ],
    evite: [
      "Laisser les bras partir derrière les oreilles en creusant le dos.",
      "Donner un coup de buste vers le bas pour lancer la charge : réduit la tension mécanique sur le grand dorsal."
    ],
    variantes: [
      ["À genoux face à la poulie", "Supprime totalement l'élan des jambes et maximise l'étirement vertical du grand dorsal."],
      ["En pré-activation légère", "1 à 2 séries légères avant un tirage pour mieux sentir le dos."]
    ],
    alt: ["pullover_poulie", "tirage_uni", "tirage_serre"],
    altRaison: {
      pullover_poulie: "Version barre droite 3D avec même mécanique d'extension d'épaule.",
      tirage_uni: "Permet de charger plus lourd en polyarticulaire unilatéral sur le dorsal.",
      tirage_serre: "Tirage vertical polyarticulaire complet pour la largeur du dos."
    },
    src: ["wolf2023", "lehman2004"]
  },
  oiseau_banc_incline: {
    id: "oiseau_banc_incline", n: "Oiseau haltères, buste appuyé sur banc incliné", hv: "chest supported rear delt fly oiseau haltères arrière épaule",
    mat: "Haltères", cat: "Tirer", ty: "iso", et: "en haut", uni: 0, ev: "C", hors3d: 1,
    cue: "Poitrine collée au banc, balayer les haltères loin sur les côtés.",
    r: [
      ["Épaule arrière", ["delt_post"], "P", "L'appui ventral à 30° supprime toute triche lombaire et isole l'abduction horizontale."],
      ["Trapèze moyen, rhomboïdes", ["trap_moyen", "rhomboides"], "S", "Rapprochent les omoplates en fin d'ouverture."],
      ["Sous-épineux, petit rond", ["sous_epineux", "petit_rond"], "S", "Stabilisent l'arrière de l'épaule en rotation externe."],
      ["Trapèze bas", ["trap_inf"], "T", "Empêche les épaules de monter vers les oreilles."]
    ],
    regl: [
      "Banc incliné à 30°, s'allonger ventre contre le dossier, menton dépassant juste le haut du banc ; pointes de pieds ancrées au sol pour bloquer la glisse.",
      "Nuque longue alignée avec le dos (regarder le pied du banc, jamais devant soi).",
      "Bras pendants sous les épaules, coudes déverrouillés à 15°, paumes face à face ou légèrement tournées vers les hanches."
    ],
    fais: [
      "Éloigner les mains vers les murs dans un axe à 45 à 60° du buste (pas à 90° strict) en gardant les omoplates calmes : cible le deltoïde postérieur sans le noyer sous les trapèzes.",
      "Si la poitrine quitte le banc à chaque répétition, prendre nettement plus léger.",
      "Marquer 1 s en haut bras dans la ligne du dos puis freiner la descente sur 2 à 3 s."
    ],
    evite: [
      "Tirer les coudes hauts vers les oreilles en haussant les épaules : surcharge le trapèze supérieur et crispe la nuque.",
      "Lever la tête pour regarder le miroir : la nuque fatigue vite."
    ],
    variantes: [
      ["Focus trapèze moyen & rhomboïdes", "Plier les coudes à 45° et serrer franchement les omoplates en haut."],
      ["Coudes quasi tendus, balayage bas (45°)", "Alignement optimal des fibres du deltoïde postérieur avec rotation interne évitée."]
    ],
    alt: ["oiseau_machine", "oiseau_poulie", "face_pull"],
    altRaison: {
      oiseau_machine: "Tension plus régulière dès le bas du geste grâce à la came de la machine.",
      oiseau_poulie: "Câbles croisés gardant le muscle sous tension en position étirée.",
      face_pull: "Ajoute la rotation externe active de la coiffe des rotateurs."
    },
    src: ["lehman2004", "pieters2020"]
  },
  fente_arriere_halteres: {
    id: "fente_arriere_halteres", n: "Fente arrière, haltères", hv: "reverse lunge dumbbell fente reculée jambes fessiers genoux",
    mat: "Haltères", cat: "Jambes", ty: "poly", et: "en bas", uni: 1, ev: "B", hors3d: 1,
    cue: "Reculer le pied loin derrière, pousser tout le poids dans le talon avant.",
    r: [
      ["Grand fessier", ["grand_fessier"], "P", "Le pas arrière garde le tibia avant plus vertical et place la hanche dans un étirement profond."],
      ["Quadriceps", ["vaste_lateral", "vaste_medial", "vaste_intermediaire"], "P", "Freine la descente et remonte le corps avec moins de contrainte rotulienne que la fente avant."],
      ["Grand adducteur", ["grand_adducteur"], "S", "Participe puissamment à l'extension de hanche en bas."],
      ["Moyen fessier, transverse", ["moyen_fessier", "transverse"], "T", "Verrouillent le bassin horizontal et l'axe du genou en appui unipodal."]
    ],
    regl: [
      "Debout pieds largeur de hanches (jamais sur une ligne funambule), haltères le long des cuisses, épaules basses, côtes gainées, regard horizontal.",
      "Faire un grand pas en arrière, sur la pointe du pied. Presque tout le poids reste sur le pied avant.",
      "Incliner légèrement le buste de 10 à 15° vers l'avant dos plat pour charger davantage le fessier."
    ],
    fais: [
      "Descendre le genou arrière à deux doigts du sol, sans cogner. Si le talon avant décolle, faire un pas plus grand.",
      "Garder le genou avant dans la direction des orteils. S'il rentre vers l'intérieur, ralentir ou alléger.",
      "Remonter en poussant le sol avec tout le pied avant sans se propulser avec la jambe arrière."
    ],
    evite: [
      "Frapper sèchement la rotule arrière contre le sol : contusion rotulienne et perte brutale de tension.",
      "Laisser le bassin pencher d'un côté."
    ],
    variantes: [
      ["Pied avant surélevé (déficit 5 à 8 cm)", "La hanche se plie davantage en bas : les fesses travaillent plus."],
      ["Un seul haltère côté jambe arrière (controlatéral)", "Force le moyen fessier de la jambe d'appui à stabiliser davantage le bassin."]
    ],
    alt: ["fente_bulgare", "presse", "squat"],
    altRaison: {
      fente_bulgare: "Pied arrière calé sur banc : encore plus de charge locale sur la jambe avant sans déplacement.",
      presse: "Appui bilatéral guidé si l'équilibre ou la cheville limite la progression.",
      squat: "Polyarticulaire bilatéral libre pour travailler les deux jambes simultanément."
    },
    src: ["wolf2023", "willy2019", "kassiano2025"]
  },
  floor_press_halteres: {
    id: "floor_press_halteres", n: "Floor press au sol, haltères", hv: "développé au sol haltères floor press épaule sensible pectoraux triceps",
    mat: "Haltères", cat: "Pousser", ty: "poly", et: "à mi-course", uni: 0, ev: "C", hors3d: 1,
    cue: "Poser les triceps au sol sans rebond, pousser en gardant les omoplates ancrées.",
    r: [
      ["Milieu du pectoral", ["pec_stern"], "P", "Le sol bloque le recul des coudes dans le plan du buste : permet de pousser lourd sans étirer la capsule antérieure d'épaule."],
      ["Triceps", ["triceps_lat", "triceps_med", "triceps_long"], "P", "Fortement sollicité au redémarrage depuis l'arrêt complet au sol."],
      ["Épaule avant", ["delt_ant"], "S", "Travaille dans son couloir sûr sans surcharge en extension."],
      ["Dentelé, coiffe", ["dentele_anterieur", "sus_epineux", "sous_epineux", "petit_rond", "sous_scapulaire"], "T", "Stabilisent l'épaule au sol."]
    ],
    regl: [
      "Assis au sol genoux pliés, poser les haltères debout sur les cuisses puis rouler sur le dos d'un bloc coudes collés aux côtes.",
      "Pieds à plat (genoux fléchis à 90° pour plaquer les lombaires), omoplates serrées et abaissées au tapis, tête posée sans tension.",
      "Coudes orientés à 45° du buste, avant-bras strictement verticaux, poignets droits."
    ],
    fais: [
      "Descendre en 2 à 3 s jusqu'au contact doux de tout l'arrière du bras sur le sol, marquer ½ s d'arrêt mort sans relâcher les épaules, puis pousser.",
      "En bas, les avant-bras sont verticaux. S'ils penchent, rapprocher ou écarter un peu les coudes.",
      "Pour reposer, ramener les haltères sur les hanches et basculer assis : ne jamais écarter les bras pour les jeter de côté."
    ],
    evite: [
      "Laisser les coudes taper le sol : le choc peut donner des fourmis dans le petit doigt.",
      "Ouvrir les coudes à hauteur des épaules : l'épaule force malgré l'arrêt au sol."
    ],
    variantes: [
      ["Prise neutre (paumes face à face)", "Encore plus douce pour l'épaule douloureuse et plus ciblée sur les triceps."],
      ["Un bras à la fois", "Engage fortement les obliques pour empêcher le bassin de rouler sur le tapis."]
    ],
    alt: ["dc_halteres", "chest_machine", "dc_barre"],
    altRaison: {
      dc_halteres: "Amplitude complète sous la ligne du buste dès que l'épaule tolère l'étirement.",
      chest_machine: "Poste guidé pratique si la mise en place au sol avec charges lourdes est contraignante.",
      dc_barre: "Version barre sur banc pour la progression en force globale."
    },
    src: ["noteboom2024", "stastny2017"]
  },
  mollets_assis: {
    id: "mollets_assis", n: "Mollets assis, machine", hv: "seated calf raise soléaire achille mollets assis",
    mat: "Machine", cat: "Jambes", ty: "iso", et: "talons bas", uni: 0, ev: "B", hors3d: 1,
    cue: "Pause de 2 secondes talons bas, monter lentement sur le gros orteil.",
    r: [
      ["Soléaire", ["soleaire"], "P", "Genou plié à 90°, les jumeaux sont détendus : le soléaire encaisse seul la charge, essentiel pour le tendon d'Achille et la course."],
      ["Gastrocnémiens", ["gastro_med", "gastro_lat"], "S", "Raccourcis au genou, ils participent peu (pour les développer, garder un exo genou tendu)."],
      ["Tibial postérieur, fibulaires", ["tibial_posterieur", "fibulaire_long", "fibulaire_court"], "T", "Stabilisent la voûte plantaire et l'alignement de la cheville."]
    ],
    regl: [
      "Régler le coussin sur le bas des cuisses juste derrière la rotule (jamais directement sur la rotule), genoux fléchis à 90°.",
      "Avant-pieds bien calés (base du gros et du petit orteil sur la barre, jamais le bout des orteils), buste droit, bassin fixe.",
      "Déverrouiller la sécurité après avoir soulevé la charge d'un centimètre."
    ],
    fais: [
      "Descendre lentement les talons sous la cale et rester 2 secondes en bas, sans rebond.",
      "Pousser surtout sur le gros orteil. La cheville ne doit pas rouler vers l'extérieur.",
      "Si le talon d'Achille est sensible, arrêter la descente à l'horizontale."
    ],
    evite: [
      "Rebondir rapidement en bas ou enchaîner des micro-oscillations : le tendon élastique fait le travail à la place du soléaire.",
      "Laisser le buste se pencher et s'aider des mains sur les leviers : fausse la progression de charge."
    ],
    variantes: [
      ["Unilatéral", "Utile pour corriger un mollet plus faible, par exemple après une entorse."],
      ["Isométrie lourde mi-course (30 à 45 s)", "Utile en réathlétisation tendineuse pour calmer la douleur d'Achille avant de reprendre la dynamique."]
    ],
    alt: ["mollets_presse", "mollets_debout"],
    altRaison: {
      mollets_presse: "Genoux quasi tendus : recrute nettement mieux les gastrocnémiens tout en faisant autant grossir le soléaire en étude.",
      mollets_debout: "Alternative debout genoux tendus pour un développement complet du mollet."
    },
    src: ["kinoshita2023", "kassiano2023", "chimenti2024"]
  },
  pallof_press: {
    id: "pallof_press", n: "Pallof press, poulie", hv: "pallof press gainage anti rotation poulie obliques transverse lombaires",
    mat: "Poulie", cat: "Tronc", ty: "tenue", et: "bras tendus", uni: 1, ev: "B", hors3d: 1,
    cue: "Pousser la poignée droit devant le sternum sans laisser le buste tourner d'un millimètre.",
    r: [
      ["Obliques", ["oblique_externe", "oblique_interne"], "P", "Contrent le couple rotatif du câble latéral sans torsion vertébrale."],
      ["Transverse", ["transverse"], "P", "Verrouille la ceinture abdominale à 360° et protège les disques lombaires."],
      ["Carré des lombes, multifides", ["carre_lombes", "multifides"], "S", "Stabilisent chaque segment lombaire contre l'inclinaison et la rotation."],
      ["Fessiers, dentelé", ["grand_fessier", "moyen_fessier", "dentele_anterieur"], "T", "Ancrent le bassin au sol et stabilisent les omoplates bras tendus."]
    ],
    regl: [
      "Poulie réglée à hauteur du sternum, poignée en D ; se placer de profil à 1 à 2 pas latéraux jusqu'à mise en tension franche.",
      "Pieds largeur d'épaules, genoux déverrouillés, fessiers serrés, côtes abaissées au-dessus du bassin, nuque longue.",
      "Saisir la poignée à deux mains collées contre le milieu du sternum, épaules basses loin des oreilles ; programmer en fin de séance."
    ],
    fais: [
      "Expirer doucement en tendant les bras droit devant le milieu du sternum et tenir 2 à 3 s (ou 20 à 30 s sans bouger).",
      "Si les mains partent vers la poulie ou si une épaule avance, enlever une plaque.",
      "Garder une respiration courte et régulière côtes basses sans jamais gonfler les lombaires."
    ],
    evite: [
      "Laisser le bassin ou la cage thoracique vriller vers la poulie : transforme l'anti-rotation en torsion lombaire subie.",
      "Placer cet exercice avant un squat ou un soulevé de terre : pré-fatigue la ceinture profonde protectrice."
    ],
    variantes: [
      ["À genoux (ou chevalier servant)", "À genoux, les jambes ne peuvent plus aider : le ventre travaille davantage."],
      ["Pallof dynamique avec levée", "Bras tendus devant, monter légèrement les mains au-dessus du visage pour défier l'anti-extension lombaire."]
    ],
    alt: ["planche", "crunch_poulie", "releve_jambes"],
    altRaison: {
      planche: "Gainage anti-extension sans matériel ni poulie.",
      crunch_poulie: "Flexion dynamique chargée ciblant davantage l'hypertrophie du grand droit.",
      releve_jambes: "Travail en enroulement du bassin depuis le bas."
    },
    src: ["osullivan2020", "has2019lombalgie", "george2021"]
  },
  marche_elastique_fessier: {
    id: "marche_elastique_fessier", n: "Marche latérale, élastique", hv: "monster walk crab walk bande élastique abduction debout moyen fessier essuie glace",
    mat: "Élastique", cat: "Jambes", ty: "iso", et: "en fin de geste", uni: 1, ev: "B", hors3d: 1,
    cue: "Pieds strictement parallèles, petits pas rasants sans balancer les épaules.",
    r: [
      ["Moyen fessier", ["moyen_fessier"], "P", "Travaille debout en appui pour tenir le bassin horizontal et prévenir le valgus du genou (essuie-glace, douleur rotulienne)."],
      ["Petit fessier, piriforme", ["petit_fessier", "piriforme"], "S", "Co-stabilisent la tête fémorale en abduction."],
      ["Grand fessier, fibres hautes", ["grand_fessier"], "S", "Engagé en léger quart de squat hanches reculées."],
      ["Tenseur du fascia lata, fibulaires", ["tfl", "fibulaire_long"], "T", "Stabilisent la hanche et la cheville ; pieds parallèles limitent la sur-activation du TFL."]
    ],
    regl: [
      "Placer une mini-bande élastique autour des chevilles ou de l'avant-pied (meilleur levier sur le moyen fessier qu'au-dessus des genoux).",
      "Quart de squat léger (genoux fléchis à 20 à 30°, hanches reculées), buste penché de 10 à 15° dos neutre, côtes basses.",
      "Pieds strictement parallèles pointes droit devant, écartés largeur de hanches pour garder la bande déjà tendue au départ."
    ],
    fais: [
      "Déplacer le pied latéralement de 15 à 20 cm puis ramener l'autre pied de la même distance sans jamais détendre l'élastique.",
      "Les épaules restent à la même hauteur. Si elles se balancent, prendre un élastique plus souple.",
      "Le haut et le côté de la fesse doivent chauffer. Si c'est l'avant de la hanche, reculer un peu les fesses et garder les pointes droit devant."
    ],
    evite: [
      "Ouvrir les pieds en canard : l'avant de la hanche travaille à la place de la fesse.",
      "Laisser le genou de la jambe d'appui s'effondrer vers l'intérieur à chaque pas : reproduit exactement le mécanisme de surcharge rotulienne."
    ],
    variantes: [
      ["Abduction debout unipodale (poulie basse ou élastique)", "Appui stable sur une jambe, écarter l'autre jambe de 30° en arrière-côté : renforce à la fois le moyen fessier d'appui et le côté mobile."],
      ["En échauffement course ou jambes", "2 séries de 12 pas par côté à bande moyenne pour réveiller la stabilité pelvienne sans fatiguer."]
    ],
    alt: ["abduction", "fente_bulgare"],
    altRaison: {
      abduction: "Version machine assise permettant une surcharge lourde progressive sur les abducteurs.",
      fente_bulgare: "Polyarticulaire unipodal intégrant la stabilité du moyen fessier sous charge lourde."
    },
    src: ["willy2019", "aderem2015", "fairclough2006"]
  }
};

var VIVID_PLACEMENTS = {
  dc_halteres: {
    regl: [
      "Poser les haltères debout au bout des cuisses, puis basculer sur le dos d'un bloc avec l'impulsion des genoux, coudes serrés aux côtes.",
      "Pieds à plat, fesses collées au banc, haut du dos serré comme pour tenir un crayon entre les omoplates, tête posée sans appuyer.",
      "En fin de série, remonter les genoux contre les haltères pour rebasculer assis : ne jamais ouvrir les bras pour lâcher les poids au sol."
    ],
    fais: [
      "Descendre en 2 à 3 s, coudes à mi-chemin entre les côtes et la ligne d'épaules, avant-bras verticaux. Si les mains rentrent vers l'intérieur, le coude force.",
      "En haut, les épaules restent collées au banc. Si elles décollent, la charge passe de la poitrine à l'avant de l'épaule.",
      "Garder les poignets droits dans l'axe des avant-bras (phalanges tournées vers le plafond) et stopper la descente dès l'étirement franc au ras du torse."
    ],
    evite: [
      "Ouvrir les coudes à hauteur des épaules : l'avant de l'épaule est bien plus chargé.",
      "Enchaîner des séries sans repos quand les bras tremblent : l'haltère devient difficile à contrôler au-dessus du visage.",
      "Pousser la tête dans le banc ou plier les poignets en arrière : nuque raide, poignets douloureux."
    ]
  },
  dc_barre: {
    regl: [
      "Yeux juste sous la barre au repos, crochets réglés pour décrocher bras presque tendus sans décoller les omoplates ; sécurités réglées 2 cm sous la poitrine gonflée.",
      "Pieds à plat, fesses posées, haut du dos serré contre le banc. Un léger creux du bas du dos est normal.",
      "Fermer obligatoirement les pouces autour de la barre, poignets verticaux au-dessus des coudes, nuque longue au simple contact du banc."
    ],
    fais: [
      "Serrer la barre comme pour la plier en deux : les coudes rentrent d'eux-mêmes. L'amener au bas de la poitrine.",
      "Si les fesses ou les talons décollent au moment de pousser, la charge est trop lourde.",
      "Toucher la poitrine sans bruit ni rebond, puis pousser vers le haut et un peu vers les épaules."
    ],
    evite: [
      "Descendre la barre vers le cou, coudes grands ouverts : c'est la position qui charge le plus l'épaule.",
      "Rebondir sur la poitrine, ou tenir la barre sans fermer les pouces : elle peut glisser des mains.",
      "Pousser la tête dans le banc en bloquant longtemps la respiration : nuque raide et mal de tête."
    ]
  },
  di_halteres: {
    regl: [
      "Dossier réglé à 30° (1 à 2 crans max : dès 45°, le deltoïde antérieur prend le pas sur le haut du pectoral), assise légèrement relevée pour bloquer la glisse du bassin.",
      "Pieds à plat ancrés loin devant, fessiers au fond du siège, omoplates serrées et basses ; nuque posée sans forcer.",
      "Monter les haltères sur l'élan des cuisses, poignées orientées en léger V à 45°, poignets droits au-dessus des avant-bras."
    ],
    fais: [
      "Descendre en 2 à 3 s jusqu'à sentir l'étirement sous les clavicules. Si les fesses glissent et que le dos se creuse, on refait un développé à plat.",
      "Pousser vers la verticale du haut de poitrine (pas au-dessus du visage) en gardant les côtes tenues et les épaules collées au dossier.",
      "Remonter les genoux à la rencontre des haltères pour reposer la charge sans tordre la coiffe."
    ],
    evite: [
      "Trop redresser le banc en ouvrant les coudes : l'épaule prend presque toute la charge.",
      "Tenter un drop set continu à l'échec avec des haltères libres au-dessus de la tête.",
      "Laisser les poignets partir en arrière quand la fatigue arrive."
    ]
  },
  chest_press_poulies_basses: {
    regl: [
      "Deux poulies réglées tout en bas sous les coudes ; dos aux poulies, grande fente stable (pied avant à plat, talon arrière levé), buste incliné d'à peine 10° en avant.",
      "Côtes abaissées au-dessus du bassin, abdos et fessiers verrouillés, omoplates abaissées, nuque alignée regard droit devant.",
      "Départ coudes pliés à ~90° alignés avec les câbles, poignées au niveau du milieu des pectoraux, poignets strictement droits."
    ],
    fais: [
      "Pousser devant et vers le haut jusqu'à rapprocher les mains. Si les câbles frottent fort sur les avant-bras, écarter un peu les poulies ou avancer d'un pas.",
      "Si le buste part en arrière pour finir, la charge est trop lourde : le bas du dos compense.",
      "Freiner le retour 2 à 3 s en gardant les coudes fléchis jusqu'à l'étirement du haut pectoral, jamais derrière la ligne des épaules."
    ],
    evite: [
      "Ouvrir les bras presque tendus derrière le dos : l'avant de l'épaule est étiré sous la charge.",
      "Monter les mains plus haut que les yeux en haussant les épaules : l'épaule travaille à la place de la poitrine."
    ]
  },
  dm_halteres: {
    regl: [
      "Dossier à 75 à 80° (un cran sous la verticale stricte : libère l'omoplate sans cambrer les lombaires), pieds ancrés à plat, bassin calé au fond du siège.",
      "Côtes basses verrouillées contre le dossier, nuque longue au simple contact du coussin, élan contrôlé des cuisses pour placer les haltères à hauteur d'oreilles.",
      "Avant-bras verticaux, poignets droits, coudes un peu devant la ligne des épaules."
    ],
    fais: [
      "Pousser au-dessus des épaules, coudes un peu devant soi. Si le bas du dos quitte le dossier, la charge est trop lourde.",
      "Descendre en 2 à 3 s jusqu'à hauteur du menton/oreilles : descendre plus bas fait rouler les coudes en arrière et pince l'épaule.",
      "Expirer progressivement dans la poussée en gardant la tête passive contre le dossier."
    ],
    evite: [
      "Ouvrir les coudes complètement sur les côtés : l'épaule manque de place pour lever le bras.",
      "Pousser la tête dans le dossier en bloquant longtemps la respiration : nuque raide et mal de tête.",
      "Claquer les haltères ensemble en haut : perte de tension du deltoïde et risque de déséquilibre."
    ]
  },
  dm_poulie: {
    regl: [
      "Deux poulies réglées en bas (ou hauteur de hanches assis), banc à 75 à 80° placé juste devant l'axe des poulies (câbles passant légèrement derrière les coudes, jamais loin derrière le dos).",
      "Pieds ancrés au sol, fessiers et lombaires calés côtes basses, nuque neutre au simple contact du dossier.",
      "Poignées à hauteur des oreilles, coudes un peu devant soi, poignets droits."
    ],
    fais: [
      "Pousser sans laisser les câbles écarter les avant-bras. Si les mains partent vers les poulies en bas, reculer un peu le banc.",
      "Garder la tension continue en bas sans lâcher les épaules vers les oreilles ni décoller les lombaires.",
      "Ralentir la descente 2 à 3 s en gardant le même trajet symétrique gauche/droite."
    ],
    evite: [
      "Avancer le banc trop loin des poulies : les câbles tirent les bras en arrière en permanence.",
      "Cambrer le bas du dos ou pousser la tête en arrière pour compenser une charge excessive."
    ]
  },
  elev_frontale: {
    regl: [
      "Poulie tout en bas, dos à la colonne, un pied légèrement devant l'autre, câble passant le long de la hanche (poignée en D ou câble nu).",
      "Bassin fixe, abdos et fessiers serrés, côtes abaissées, épaule du bras de travail descendue loin de l'oreille ; coude déverrouillé de 10°.",
      "Main en prise neutre (pouce vers le haut) ou légèrement tournée vers l'extérieur, nuque longue regard horizontal."
    ],
    fais: [
      "Lever le bras devant soi jusqu'à hauteur d'épaule. Si le buste recule au départ, la charge est trop lourde.",
      "Si le cou se crispe avant l'horizontale, baisser l'épaule et enlever une plaque.",
      "Freiner 2 à 3 s jusqu'à effleurer la cuisse en gardant le câble tendu."
    ],
    evite: [
      "Tourner le pouce vers le bas en montant : l'épaule manque de place et peut faire mal.",
      "Donner un coup de hanches pour arracher la charge : surcharge lombaire inutile sur un muscle déjà sollicité par tous les développés."
    ]
  },
  elev_lat_poulie: {
    regl: [
      "Poulie réglée à hauteur du poignet ou mi-cuisse (étire le deltoïde moyen sans coincer la jambe), se placer de profil main libre agrippée au montant, pieds joints près de la colonne, corps penché à 15° vers l'extérieur.",
      "Câble passant devant (ou derrière) la cuisse, bassin aligné sans torsion, côtes tenues, nuque droite.",
      "Coude souple à 10 à 15°, poignet strictement neutre (pouce à niveau de l'index, jamais pointé au sol), épaule abaissée."
    ],
    fais: [
      "Pousser la main loin vers le mur dans un plan avancé de 20 à 30° devant le buste (main visible du coin de l'œil) jusqu'à l'horizontale.",
      "Si l'épaule monte vers l'oreille dès le départ, la charge est trop lourde.",
      "Freiner 2 à 3 s jusqu'au croisement léger devant la hanche sans laisser le câble arracher le bras."
    ],
    evite: [
      "Tourner le petit doigt vers le plafond, comme pour vider une carafe : l'épaule manque de place et peut faire mal.",
      "Monter la main plus haut que l'épaule : le cou et le haut du dos prennent le relais."
    ]
  },
  elev_lat_halteres: {
    regl: [
      "Debout pieds largeur de hanches (ou assis au bout d'un banc pour 0 élan), genoux souples, bassin verrouillé, buste incliné d'à peine 10° en avant.",
      "Épaules abaissées loin des oreilles, nuque longue regard horizontal, haltères le long des cuisses coudes déverrouillés à 15°.",
      "Poignets neutres dans l'axe des avant-bras (pouces à hauteur des index)."
    ],
    fais: [
      "Éloigner les coudes vers les murs dans le plan de l'omoplate (20 à 30° devant le corps) jusqu'à hauteur d'épaule, puis freiner 2 à 3 s la descente.",
      "Si les genoux ou le bassin donnent de l'élan, prendre plus léger.",
      "Sentir les coudes guider la montée (mains jamais plus hautes que les coudes) pour concentrer la tension sur le deltoïde moyen."
    ],
    evite: [
      "Tourner les pouces vers le bas en montant : rotation interne sous charge irritant le tendon du sus-épineux.",
      "Monter les épaules aux oreilles : le cou se crispe et l'épaule travaille moins."
    ]
  },
  dips: {
    regl: [
      "Barres parallèles à peine plus larges que les épaules ; poignets droits verticaux au-dessus des barres (ne jamais casser les mains en arrière).",
      "Départ bras tendus épaules poussées activement vers le bas loin des oreilles, omoplates stables, abdos et fessiers gainés, jambes croisées sous le bassin.",
      "Buste vertical pour accent triceps (ou penché de 20° pour accent bas des pectoraux), regard droit devant nuque longue."
    ],
    fais: [
      "Descendre en 2 à 3 s coudes pointés vers l'arrière jusqu'aux bras à l'horizontale. Remonter plus tôt si l'avant de l'épaule tire.",
      "Si les épaules montent aux oreilles ou roulent en avant en bas, remonter plus tôt : la descente est trop profonde.",
      "Remonter en poussant les barres vers le sol jusqu'à quasi-verrouillage sans relâcher la poitrine."
    ],
    evite: [
      "Descendre très bas, épaules enroulées vers l'avant : le sternum et l'avant de l'épaule encaissent.",
      "Ajouter du poids avant de réussir 12 répétitions propres et sans douleur."
    ]
  },
  tirage_poitrine: {
    regl: [
      "Boudins serrés fermement sur le haut des cuisses, pieds à plat au sol, bassin fixe ; saisir la barre à 1,3 à 1,5× largeur d'épaules (inutile de saisir les bouts courbés).",
      "Incliner le buste d'à peine 10 à 15° en arrière, poitrine fière côtes tenues, nuque longue regard droit devant.",
      "Poignets droits dans le prolongement des avant-bras (sangles si la poigne lâche avant le dos)."
    ],
    fais: [
      "Initier chaque répétition en abaissant les épaules loin des oreilles, puis tirer les coudes vers le bas et les flancs jusqu'à la barre au ras des clavicules.",
      "Si le buste part loin en arrière ou si les épaules s'enroulent en bas, la charge est trop lourde.",
      "Freiner la remontée 2 à 3 s jusqu'à sentir l'étirement complet sous les aisselles sans jamais lâcher passivement la coiffe en butée haute."
    ],
    evite: [
      "Tirer la barre derrière la nuque : la tête se plie et l'épaule force pour rien.",
      "Relâcher sèchement les bras tendus en haut sous lourde charge : traction brutale sur le labrum et le tendon du long biceps."
    ]
  },
  tirage_serre: {
    regl: [
      "Poignée triangle (prise neutre serrée) ou barre neutre largeur d'épaules ; cuisses calées fermement sous les boudins, pieds à plat.",
      "Buste droit ou incliné de 10° max en arrière, sternum ouvert, côtes verrouillées, nuque neutre dans l'axe.",
      "Poignets droits, coudes orientés droit devant soi vers le sol."
    ],
    fais: [
      "Laisser les épaules monter sous contrôle en haut pour étirer le grand dorsal sur toute sa longueur, puis abaisser les omoplates et tirer les coudes vers les poches de hanches.",
      "Arrêter la poignée devant le haut de la poitrine. Plus bas, le haut du dos s'arrondit et les épaules roulent devant.",
      "Tenir ½ s en bas poitrine sortie, puis contrôler 2 à 3 s de remontée."
    ],
    evite: [
      "Se jeter en arrière avec le bas du dos comme sur un rameur : transforme le tirage vertical en levier lombaire et annule la tension sur le grand dorsal.",
      "Casser les poignets vers l'intérieur sous charge lourde : irrite l'épicondyle médial (coude interne)."
    ]
  },
  rowing_uni: {
    regl: [
      "Poulie réglée hauteur nombril ou bas de poitrine, reculer d'un pas en fente stable (pied opposé devant), main libre posée sur la cuisse ou contre le montant de la poulie.",
      "Bassin carré face à la colonne, côtes basses, épaules au même niveau, nuque longue regard strictement droit devant.",
      "Poignée en D prise neutre, poignet droit aligné avec l'avant-bras."
    ],
    fais: [
      "Laisser l'omoplate avancer sous contrôle en début de geste, puis abaisser l'épaule et tirer le coude en arc vers la hanche, arrêté juste derrière la ligne des côtes.",
      "Tête et bassin restent de face. S'ils tournent vers le bras qui tire, la charge est trop lourde.",
      "Freiner le retour 2 à 3 s en gardant le tronc parfaitement immobile."
    ],
    evite: [
      "Tirer le coude loin derrière le dos : l'épaule roule vers l'avant.",
      "Hausser l'épaule vers l'oreille ou arracher par à-coups : surcharge du trapèze supérieur et torsion lombaire."
    ]
  },
  rowing_smith: {
    regl: [
      "Placer en début de séance dos (lombaires frais) ; pieds largeur de hanches juste sous la barre, genoux fléchis à 15 à 20°, sécurités réglées sous le point bas.",
      "Reculer les hanches pour pencher le buste, dos plat, ventre serré, regard au sol un mètre devant.",
      "Prise pronation légèrement plus large que les épaules (sangles utiles), poignets droits."
    ],
    fais: [
      "Tirer les coudes vers l'arrière pour amener la barre au nombril ou bas des côtes en resserrant les omoplates 1 s en haut.",
      "Si le buste se redresse à chaque tirage ou si le bas du dos s'arrondit, alléger. Garder 1 à 2 répétitions en réserve.",
      "Freiner la descente 2 s sans jamais relâcher le gainage abdominal en bas."
    ],
    evite: [
      "Se redresser presque debout et tirer vers le menton : abduction en rotation interne pinçant violemment la coiffe des rotateurs.",
      "Lever la tête vers le miroir, buste penché : la nuque se casse en arrière."
    ]
  },
  presse: {
    regl: [
      "Plaquer sacrum, lombaires et omoplates tout au fond du siège ; agripper fermement les poignées latérales pour se tirer vers le bas dans l'assise (jamais les mains sur les genoux).",
      "Pieds largeur de hanches au milieu/bas du plateau (pointes à 10 à 15°), nuque posée passivement sans pousser l'arrière du crâne contre le dossier.",
      "Régler impérativement les butées mécaniques de sécurité juste sous le point bas maîtrisé."
    ],
    fais: [
      "Descendre en 2 à 3 s, genoux dans la direction des orteils. S'arrêter avant que les fesses quittent le siège.",
      "Si les talons décollent en bas, placer les pieds un peu plus haut sur le plateau.",
      "Pousser avec tout le pied en soufflant, et garder les genoux un peu pliés en haut."
    ],
    evite: [
      "Pousser la tête dans le dossier en bloquant longtemps la respiration : nuque raide et mal de tête.",
      "Tendre les genoux d'un coup sec sous une lourde charge.",
      "Laisser les genoux rentrer l'un vers l'autre au départ."
    ]
  },
  leg_curl_allonge: {
    regl: [
      "Articulation du genou alignée pile sur l'axe de rotation de la machine (genoux au ras du bord du coussin), boudin posé juste au-dessus des talons sur le bas des mollets.",
      "Saisir les poignées avant pour plaquer les épines du bassin et le pubis contre le banc, fessiers et abdos légèrement contractés avant de démarrer.",
      "Nuque neutre regard vers le tapis (ne pas relever le menton vers l'avant)."
    ],
    fais: [
      "Rapprocher le boudin des fesses sans à-coup. Si les hanches se soulèvent du banc, la charge est trop lourde.",
      "Garder les pieds relâchés ou légèrement pointés si les mollets crampent : réduit l'aide des gastrocnémiens pour concentrer la tension sur les ischios.",
      "Freiner la redescente 2 à 3 s jusqu'à quasi-extension complète sans claquer les plaques."
    ],
    evite: [
      "Décoller les fesses et creuser le dos en fin de série : le bas du dos travaille à la place des cuisses.",
      "Lancer la charge par à-coups depuis jambes tendues : traction brutale sur les tendons distaux des ischio-jambiers."
    ]
  },
  leg_extension: {
    regl: [
      "Axe mécanique aligné pile en face du centre du genou (dossier avancé ou reculé en conséquence), boudin posé sur le bas du tibia juste au-dessus du pli de cheville.",
      "Fesses et bas du dos plaqués au fond du siège, mains agrippant fermement les poignées latérales pour empêcher le bassin de se soulever.",
      "Dossier légèrement incliné en arrière si possible (étire mieux le droit fémoral) ; nuque posée sans tension."
    ],
    fais: [
      "Démarrer sans à-coup, tendre les jambes et tenir 1 s. Si les fesses décollent du siège, la charge est trop lourde.",
      "Freiner la descente 2 à 3 s ; en cas de rotule sensible, travailler fluide entre 90° et 45° de flexion sans forcer le verrouillage final.",
      "Garder les pointes de pieds neutres vers le plafond (pas de torsion de tibia forcée)."
    ],
    evite: [
      "Lancer le boudin d'un coup de pied, genoux très pliés : l'avant du genou encaisse.",
      "Laisser la pile de poids retomber violemment en bas : choc articulaire et perte de contrôle excentrique."
    ]
  },
  squat: {
    regl: [
      "Crochets à hauteur des aisselles, sécurités juste sous le point le plus bas. Barre sur le muscle en haut du dos, jamais sur l'os du cou, poignets droits.",
      "Reculer en deux petits pas. Pieds largeur d'épaules, pointes un peu ouvertes, poids sur tout le pied. Cale de 1,5 à 2 cm sous les talons si la cheville est raide.",
      "Gonfler le ventre avant de descendre, regard au sol deux à trois mètres devant."
    ],
    fais: [
      "Descendre en 2 à 3 s, genoux dans la direction des orteils. Si les talons décollent ou si le bas du dos s'arrondit, remonter plus tôt ou surélever les talons.",
      "Remonter en poussant le sol, fesses et poitrine à la même vitesse. Si les fesses montent seules, le bas du dos porte la barre.",
      "Maintenir la pression abdominale jusqu'au dernier tiers de la remontée avant d'expirer."
    ],
    evite: [
      "Laisser les genoux rentrer vers l'intérieur sous fatigue (valgus dynamique) : surcharge majeure du ligament croisé antérieur et de la rotule.",
      "Relâcher le ventre tout en bas pour rebondir : le dos s'arrondit sous la barre."
    ]
  },
  souleve_de_terre: {
    regl: [
      "Barre pile au-dessus du milieu du pied (à 2 à 3 cm des tibias debout), pieds largeur de hanches ; préférer double pronation (avec sangles dès que la poigne limite) ou crochet.",
      "Saisir la barre bras tendus, avancer les tibias jusqu'au contact sans faire rouler la barre, hanches plus hautes que les genoux et plus basses que les épaules.",
      "Serrer les aisselles comme pour y tenir une orange, gonfler le ventre, regard au sol deux mètres devant."
    ],
    fais: [
      "Tendre les bras jusqu'au « clic » des disques, puis pousser le sol avec les jambes. Si les hanches montent avant la barre, le dos fait tout le travail.",
      "Garder la barre contre les tibias, puis contre les cuisses. Plus elle s'éloigne, plus le bas du dos force.",
      "Finir droit en contractant les fessiers et en gardant les côtes tenues, puis reposer en reculant d'abord les hanches."
    ],
    evite: [
      "Arracher la barre d'un coup sec coude légèrement fléchi en prise mixte (main en supination) : mécanisme documenté de rupture du tendon distal du biceps.",
      "Se pencher en arrière une fois debout : le bas du dos se cambre sous la charge.",
      "Lever la tête vers le miroir au départ : la nuque se casse en arrière sous la charge."
    ]
  },
  curl_pupitre_barre: {
    regl: [
      "Siège réglé pour caler le creux des aisselles tout en haut du coussin, tout l'arrière des bras plaqué sans vide sous les triceps ; pieds à plat bien ancrés.",
      "Privilégier une barre EZ coudée (semi-supination), poignets strictement droits alignés avec les avant-bras, épaules basses loin des oreilles.",
      "Buste fixe, regard droit devant nuque longue."
    ],
    fais: [
      "Descendre en 2 à 3 s et s'arrêter juste avant le bras tendu. Si les fesses se lèvent, la charge est trop lourde.",
      "Monter fluide sans casser les poignets vers soi et stopper juste avant la verticale complète pour garder le biceps sous tension.",
      "Une fois la barre reposée sur ses crochets, desserrer les doigts progressivement sur 2 s : prévient la douleur vive le long de l'ulna au lâcher."
    ],
    evite: [
      "Lâcher la descente jusqu'au verrouillage sec bras tendu avec charge lourde : pic maximal de contrainte et risque de rupture du tendon distal du biceps.",
      "Garder une barre droite quand les poignets ou l'intérieur du coude tirent."
    ]
  },
  triceps_tete: {
    regl: [
      "Poulie réglée entre hauteur de hanche et d'épaule (évite la torsion d'épaule à la mise en place) ; dos à la poulie, grand pas en fente stable, buste penché à 30 à 40°.",
      "Côtes abaissées au-dessus du bassin, abdos et fessiers serrés, nuque longue dégagée (ne pas pousser le menton vers la poitrine ni projeter la tête en avant).",
      "Coude pointé vers le haut et un peu vers l'avant, poignet droit."
    ],
    fais: [
      "Fléchir uniquement l'avant-bras derrière la nuque jusqu'à un étirement confortable, puis tendre sans claquer le coude.",
      "Si le dos se cambre ou si le coude s'ouvre sur le côté, la charge est trop lourde.",
      "Marquer ½ s bras tendu en gardant le haut du bras parfaitement figé."
    ],
    evite: [
      "Plier le coude à fond quand l'annulaire et le petit doigt picotent : un nerf passe derrière le coude. Réduire l'amplitude.",
      "Cambrer le bas du dos pour finir : surcharge lombaire en extension sous traction arrière."
    ]
  },
  ext_lombaire: {
    regl: [
      "Placer en fin de séance ; boudin réglé juste sous le pli de l'aine (en haut des cuisses) pour laisser les hanches pivoter librement, pieds à plat calés, genoux déverrouillés de 5°.",
      "Bras croisés sur le sternum (ou disque tenu contre la poitrine), menton rentré nuque alignée avec le dos, côtes tenues.",
      "Partir dans l'alignement strict talons, bassin, épaules–oreilles."
    ],
    fais: [
      "Descendre lentement (2 à 3 s) en pliant aux hanches dos plat jusqu'à l'étirement des ischios/fessiers, puis serrer les fessiers pour remonter exactement à la ligne droite.",
      "S'arrêter quand le corps est droit. Plus haut, le bas du dos se cambre sans rien apporter.",
      "Tenir 1 s en position alignée en gardant la respiration fluide."
    ],
    evite: [
      "Remonter d'un coup plus haut que la ligne du corps : le bas du dos se pince.",
      "Rebondir en bas ou programmer ce mouvement lourd avant un squat/soulevé de terre : pré-fatiguer les érecteurs retire leur protection rachidienne."
    ]
  },
  face_pull: {
    regl: [
      "Poulie réglée à hauteur du front (ou s'asseoir au sol/banc face à la poulie pour bloquer tout balancement) ; corde longue saisie pouces pointés vers soi.",
      "Fente stable ou assis, côtes abaissées au-dessus du bassin, épaules loin des oreilles, nuque longue regard horizontal.",
      "Charge légère à modérée permettant une pause nette de 1 s en fin de course."
    ],
    fais: [
      "Tirer le nœud de la corde vers le front/les yeux en écartant les mains de chaque côté des oreilles : à l'arrivée, les poignets doivent être en arrière des coudes (rotation externe réelle).",
      "Si le buste part en arrière, la charge est trop lourde : le dos travaille à la place des épaules.",
      "Freiner 2 s le retour jusqu'aux bras tendus en gardant les omoplates stables."
    ],
    evite: [
      "Garder les mains plus basses que les coudes à l'arrivée : l'épaule manque de place et peut faire mal.",
      "Charger comme un rowing : écrase les petits rotateurs externes (sous-épineux, petit rond) et crispe le trapèze supérieur."
    ]
  },
  planche: {
    regl: [
      "Placer en fin de séance ; coudes posés pile sous les épaules, avant-bras parallèles (mains ouvertes sans joindre les poings), pieds largeur de hanches sur la base des orteils.",
      "Repousser activement le sol avec les avant-bras pour bomber légèrement entre les omoplates (engagement du dentelé), nuque alignée regard entre les pouces.",
      "Rentrer le bassin, comme pour rapprocher le nombril des côtes, et serrer les fesses et les cuisses."
    ],
    fais: [
      "Tirer imaginairement les coudes vers les pointes de pieds et les orteils vers les coudes sans bouger : crée une tension maximale en 20 à 40 s sans avoir à tenir des minutes.",
      "Arrêter la série dès que le bas du dos se creuse ou commence à chauffer.",
      "Garder une respiration courte et contrôlée par le nez/bouche sans jamais relâcher les côtes basses."
    ],
    evite: [
      "Tenir plusieurs minutes bassin affaissé : le bas du dos force et les abdos se reposent.",
      "Laisser pendre la tête, ou lever les fesses en pyramide : le ventre se relâche."
    ]
  }
};

var ALT_LINKS_TO_NEW = {
  dc_halteres: {add: ["floor_press_halteres", "dc_machine_convergente"], r: {floor_press_halteres: "Le sol bloque le recul des coudes dans le plan du buste : protège l'avant d'épaule tout en gardant un travail lourd.", dc_machine_convergente: "Trajet guidé, chaque bras à part : plus sûr en fin de série difficile."}},
  dc_barre: {add: ["floor_press_halteres", "dc_machine_convergente"], r: {floor_press_halteres: "Supprime la barre fixe et protège l'épaule en limitant l'extension derrière le buste.", dc_machine_convergente: "Sécurise la fin de série sans pareur tout en suivant la convergence naturelle des bras."}},
  chest_machine: {add: ["dc_machine_convergente"], r: {dc_machine_convergente: "Bras indépendants convergents : corrige les asymétries et suit mieux l'adduction pectorale."}},
  dm_halteres: {add: ["dm_machine"], r: {dm_machine: "Rail guidé supprimant l'instabilité au-dessus de la tête et facilitant les prises neutres."}},
  dm_poulie: {add: ["dm_machine"], r: {dm_machine: "Appui dorsal stable sur machine dédiée sans réglage de deux poulies."}},
  elev_lat_poulie: {add: ["elev_lat_banc_incline"], r: {elev_lat_banc_incline: "Charge le deltoïde moyen plus étiré avec un simple haltère et un banc incliné."}},
  elev_lat_halteres: {add: ["elev_lat_banc_incline"], r: {elev_lat_banc_incline: "Supprime tout élan du buste et déplace la résistance maximale vers la position allongée."}},
  oiseau_machine: {add: ["oiseau_banc_incline"], r: {oiseau_banc_incline: "Alternative haltères buste calé à 30° offrant une liberté totale d'angle scapulaire."}},
  oiseau_poulie: {add: ["oiseau_banc_incline"], r: {oiseau_banc_incline: "Le banc porte le buste : le bas du dos se repose."}},
  face_pull: {add: ["oiseau_banc_incline"], r: {oiseau_banc_incline: "Isole davantage le deltoïde postérieur avec appui thoracique anti-triche."}},
  rowing_assis: {add: ["rowing_tbar_appui"], r: {rowing_tbar_appui: "Poitrine posée : le bas du dos se repose, même lourd."}},
  rowing_smith: {add: ["rowing_tbar_appui"], r: {rowing_tbar_appui: "Décharge complètement les lombaires tout en gardant un tirage lourd bilatéral."}},
  rowing_uni: {add: ["rowing_tbar_appui"], r: {rowing_tbar_appui: "Tirage symétrique appuyé évitant les compensations cervicales asymétriques."}},
  tirage_poitrine: {add: ["pull_over_poulie"], r: {pull_over_poulie: "Isole le grand dorsal bras quasi tendus lorsque les biceps ou coudes limitent le tirage."}},
  tirage_serre: {add: ["pull_over_poulie"], r: {pull_over_poulie: "Extension d'épaule pure à la corde sans fatigue des fléchisseurs du coude."}},
  pullover_poulie: {add: ["pull_over_poulie"], r: {pull_over_poulie: "Variante corde permettant d'écarter les mains au-delà des hanches en fin de contraction."}},
  curl_dos_poulie: {add: ["curl_poulie_haute_uni"], r: {curl_poulie_haute_uni: "Déplace le pic de tension en position raccourcie coude à hauteur d'épaule, sans élan."}},
  curl_pupitre_barre: {add: ["curl_barre_ez", "curl_poulie_haute_uni"], r: {curl_barre_ez: "Réduit le stress sur le tendon distal en bas de course tout en gardant la prise coudée ergonomique.", curl_poulie_haute_uni: "Tension poulie douce pour les coudes sans verrouillage lourd bras tendu."}},
  curl_barre: {add: ["curl_barre_ez", "curl_poulie_haute_uni"], r: {curl_barre_ez: "Angle coudé soulageant immédiatement les poignets et l'ulna.", curl_poulie_haute_uni: "Unilatéral poulie haute à tension continue, sans élan."}},
  presse: {add: ["hack_squat", "fente_arriere_halteres"], r: {hack_squat: "Dos maintenu sur chariot avec grande flexion de genou idéale pour les quadriceps.", fente_arriere_halteres: "Alternative unilatérale aux haltères engageant fessiers et stabilité de hanche."}},
  squat: {add: ["hack_squat", "fente_arriere_halteres"], r: {hack_squat: "Supprime la charge libre sur les lombaires tout en offrant une flexion complète des genoux.", fente_arriere_halteres: "Divise par deux la charge rachidienne tout en ciblant quadriceps et grand fessier."}},
  fente_bulgare: {add: ["fente_arriere_halteres"], r: {fente_arriere_halteres: "Appui arrière au sol plus stable et moins agressif pour le fléchisseur de hanche ou le genou."}},
  mollets_presse: {add: ["mollets_assis"], r: {mollets_assis: "Genou plié à 90° : isole le soléaire en complément du travail jambes tendues."}},
  mollets_debout: {add: ["mollets_assis"], r: {mollets_assis: "Cible spécifiquement le soléaire sans charge verticale sur les épaules ni les lombaires."}},
  abduction: {add: ["marche_elastique_fessier"], r: {marche_elastique_fessier: "Recrute le moyen fessier debout en chaîne fermée, directement transférable à la course (anti-essuie-glace)."}},
  planche: {add: ["pallof_press"], r: {pallof_press: "Ajoute une composante anti-rotation à la poulie ciblant fortement obliques et transverse."}},
  crunch_poulie: {add: ["pallof_press"], r: {pallof_press: "Renforce la ceinture profonde sans aucune flexion lombaire répétée."}},
  ext_lombaire: {add: ["pallof_press"], r: {pallof_press: "Stabilise la colonne en neutre anti-rotation si l'extension répétée irrite le bas du dos."}}
};

var PREHAB_EXOS = {
  dead_bug: {
    id: "dead_bug", n: "Dead bug, sur le dos", hv: "gainage profond abdos dead bug", cat: "Tronc", mat: "Poids du corps", ty: "tenue", et: "étiré", hors3d: 1, ev: "A",
    cue: "Lombaires collées au sol, expirer lentement en allongeant bras et jambe opposés.",
    r: [
      ["Transverse & grand droit", ["transverse", "droit_abdomen"], "P", "Verrouillent le bassin et empêchent le bas du dos de cambrer sous levier."],
      ["Obliques & psoas", ["oblique_externe", "oblique_interne", "ilio_psoas"], "S", "Contrôlent l'allongement croisé des membres."],
      ["Diaphragme & multifides", ["diaphragme", "multifides"], "T", "Coordonnent respiration et stabilité segmentaire lombaire."]
    ],
    regl: [
      "Allongé sur le dos, hanches et genoux pliés à 90°, bras tendus à la verticale vers le plafond.",
      "Abaisser les côtes et plaquer doucement le bas du dos contre le tapis avant de bouger."
    ],
    fais: [
      "Expirer lentement par la bouche en descendant bras et jambe opposés vers le sol sans jamais laisser le bas du dos se décoller.",
      "Arrêter la descente de la jambe dès que les lombaires veulent creuser, puis revenir au centre."
    ],
    evite: [
      "Descendre le talon trop bas : le dos se creuse et le ventre ne tient plus.",
      "Bloquer la respiration ou précipiter les allers-retours."
    ],
    variantes: [
      ["Jambes seules (genoux fléchis)", "Version d'entrée très douce en phase 1 de reprise lombaire."],
      ["Avec ballon pressé entre main et genou opposés", "Presser le ballon oblige le ventre à serrer, sans bouger le dos."]
    ],
    alt: ["bird_dog", "pallof_press", "planche"],
    altRaison: {
      bird_dog: "Complément idéal en quadrupédie pour les extenseurs profonds du dos.",
      pallof_press: "Transfère la stabilité du caisson abdominal en position debout.",
      planche: "Progression en appui face au sol une fois le contrôle neutre acquis."
    },
    src: ["mcgill2010", "hayden2021"]
  },
  bird_dog: {
    id: "bird_dog", n: "Bird-dog, à quatre pattes", hv: "gainage croisé quadrupédie bird dog", cat: "Tronc", mat: "Poids du corps", ty: "tenue", et: "contracté", hors3d: 1, ev: "A",
    cue: "Mains sous épaules, pousser le talon loin derrière sans jamais creuser les lombaires.",
    r: [
      ["Multifides, érecteurs & grand fessier", ["multifides", "erecteurs", "grand_fessier"], "P", "Stabilisent chaque vertèbre lombaire en endurance avec une compression discale minimale."],
      ["Transverse, obliques & moyen fessier", ["transverse", "oblique_externe", "oblique_interne", "moyen_fessier"], "S", "Empêchent le bassin de basculer ou de vriller."],
      ["Deltoïde postérieur & dentelé", ["delt_post", "trap_inf", "dentele_anterieur"], "T", "Maintiennent la ceinture scapulaire solide en appui."]
    ],
    regl: [
      "À quatre pattes, mains exactement sous les épaules, genoux sous les hanches, nuque alignée regard au sol.",
      "Engager doucement le ventre (côtes rentrées) pour placer le dos en position neutre."
    ],
    fais: [
      "Glisser puis tendre le bras et la jambe opposés à l'horizontale en poussant le talon vers le mur arrière.",
      "Tenir 2 à 3 secondes bassin parfaitement plat (comme un plateau d'eau posé sur le bas du dos), puis changer."
    ],
    evite: [
      "Monter le pied plus haut que la fesse en creusant les lombaires.",
      "Laisser la hanche de la jambe levée s'ouvrir vers le plafond."
    ],
    variantes: [
      ["Jambe seule glissée au sol", "Version simplifiée si l'équilibre ou la sensibilité lombaire limite le geste croisé."]
    ],
    alt: ["dead_bug", "ext_lombaire", "gainage_lateral"],
    altRaison: {
      dead_bug: "Travail complémentaire de la face antérieure du caisson abdominal.",
      ext_lombaire: "Progression chargée une fois la stabilité neutre acquise.",
      gainage_lateral: "Renforce la stabilité latérale du bassin et du carré des lombes."
    },
    src: ["mcgill2010", "hayden2021"]
  },
  pont_fessier: {
    id: "pont_fessier", n: "Pont fessier au sol", hv: "glute bridge pont fessiers", cat: "Jambes", mat: "Poids du corps", ty: "iso", et: "contracté", hors3d: 1, ev: "A",
    cue: "Pousser dans les talons, aligner genoux, hanches, épaules en serrant les fessiers 2 s.",
    r: [
      ["Grand fessier", ["grand_fessier"], "P", "Étend la hanche puissamment sans charge verticale sur la colonne vertébrale."],
      ["Ischio-jambiers & moyen fessier", ["bf_long", "semi_tendineux", "semi_membraneux", "moyen_fessier"], "S", "Stabilisent l'axe des genoux et assistent l'extension de hanche."],
      ["Transverse & érecteurs", ["transverse", "erecteurs", "grand_adducteur"], "T", "Empêchent les côtes de s'ouvrir en haut du mouvement."]
    ],
    regl: [
      "Allongé sur le dos, genoux pliés à ~90°, pieds à plat largeur des hanches à distance d'une main des fesses.",
      "Basculer très légèrement le bassin (côtes abaissées) avant de décoller."
    ],
    fais: [
      "Pousser dans les talons pour monter le bassin jusqu'à aligner genoux, hanches et épaules.",
      "Contracter franchement les fessiers 2 secondes en haut, puis redescendre en contrôle."
    ],
    evite: [
      "Monter trop haut en creusant les lombaires et en projetant les côtes vers le plafond.",
      "Laisser les genoux s'effondrer vers l'intérieur ou trop éloigner les pieds (crampe ischios)."
    ],
    variantes: [
      ["Unipodal (sur une jambe)", "Double la demande sur le grand et le moyen fessier dès que 3×15 bilatéral est facile."]
    ],
    alt: ["hip_thrust", "marche_elastique_fessier"],
    altRaison: {
      hip_thrust: "Progression naturelle chargée une fois la phase 1 à 2 maîtrisée.",
      marche_elastique_fessier: "Cible davantage le moyen fessier sur le côté de la hanche."
    },
    src: ["hayden2021", "willy2019"]
  },
  rotation_externe_epaule: {
    id: "rotation_externe_epaule", n: "Rotation d'épaule, élastique", hv: "rotation externe coiffe des rotateurs", cat: "Tirer", mat: "Élastique", ty: "iso", et: "contracté", hors3d: 1, ev: "A",
    cue: "Coude à 90° collé aux côtes, pivoter l'avant-bras dehors et freiner le retour 3 s.",
    r: [
      ["Sous-épineux & petit rond", ["sous_epineux", "petit_rond"], "P", "Centrent la tête de l'humérus et protègent l'épaule des pincements et surcharges de poussée."],
      ["Deltoïde postérieur & rhomboïdes", ["delt_post", "trap_moyen", "rhomboides"], "S", "Stabilisent l'omoplate en arrière."],
      ["Sus-épineux & trapèze inférieur", ["sus_epineux", "trap_inf"], "T", "Maintiennent l'épaule abaissée loin de l'oreille."]
    ],
    regl: [
      "Debout de profil face à l'ancrage (hauteur coude), coude plié à 90° collé au flanc (une petite serviette coincée sous le bras aide).",
      "Omoplates abaissées, poignet droit dans l'axe de l'avant-bras, élastique déjà légèrement tendu."
    ],
    fais: [
      "Pivoter uniquement l'avant-bras vers l'extérieur comme une porte sur ses gonds, coude immobile.",
      "Freiner lentement le retour sur 3 secondes jusqu'au ventre."
    ],
    evite: [
      "Décoller le coude du flanc ou pivoter tout le buste pour compenser une résistance trop forte.",
      "Monter l'épaule vers l'oreille ou plier le poignet : l'épaule et l'intérieur du coude forcent."
    ],
    variantes: [
      ["Isométrique contre un mur", "Version phase 1 sans mouvement (pousser le dos de la main 30 s) en cas d'épaule très sensible."],
      ["Coude levé à 90° (sportifs lancer/natation)", "Progression phase 3 reproduisant la position d'armé du bras."]
    ],
    alt: ["face_pull", "oiseau_banc_incline"],
    altRaison: {
      face_pull: "Intègre la rotation externe avec un tirage complet des fixateurs d'omoplate.",
      oiseau_banc_incline: "Renforce le deltoïde postérieur en appui thoracique."
    },
    src: ["has2023epaule", "cools2015", "andersson2017"]
  },
  gainage_lateral: {
    id: "gainage_lateral", n: "Gainage latéral", hv: "side plank planche latérale copenhague", cat: "Tronc", mat: "Poids du corps", ty: "tenue", et: "régulier", hors3d: 1, ev: "A",
    cue: "Coude sous l'épaule, hanches empilées en ligne droite, repousser activement le sol.",
    r: [
      ["Obliques & carré des lombes", ["oblique_externe", "oblique_interne", "carre_lombes"], "P", "Empêchent la colonne lombaire de s'affaisser latéralement avec une charge discale très basse."],
      ["Moyen fessier & transverse", ["moyen_fessier", "petit_fessier", "transverse"], "S", "Tiennent le bassin aligné sur un axe frontal."],
      ["Dentelé antérieur & multifides", ["dentele_anterieur", "erecteurs", "multifides"], "T", "Stabilisent l'épaule d'appui et le rachis."]
    ],
    regl: [
      "Sur le côté en appui sur l'avant-bras, coude strictement sous l'épaule, épaules et hanches empilées à la verticale.",
      "Version douce : genoux pliés à 90° ; version standard : jambes tendues pieds superposés ou décalés."
    ],
    fais: [
      "Repousser le sol avec l'avant-bras (ne pas s'enfoncer dans l'épaule) et monter le bassin en ligne droite.",
      "Tenir 20 à 35 secondes en respirant de façon fluide, puis changer de côté."
    ],
    evite: [
      "Laisser les hanches tomber vers le sol ou rouler l'épaule supérieure vers l'avant.",
      "Tordre la nuque vers le sol au lieu de garder la tête dans le prolongement du dos."
    ],
    variantes: [
      ["Planche de Copenhague (genou puis pied supérieur sur banc)", "Cible directement les adducteurs : réduit jusqu'à 41 % les douleurs d'aine en sports collectifs."]
    ],
    alt: ["pallof_press", "planche", "bird_dog"],
    altRaison: {
      pallof_press: "Alternative debout si l'appui sur l'épaule au sol est inconfortable.",
      planche: "Travail complémentaire en anti-extension de la face antérieure.",
      bird_dog: "Complète la triade lombaire (anti-extension et endurance spinale)."
    },
    src: ["mcgill2010", "haroy2019"]
  },
  isometrie_rotule: {
    id: "isometrie_rotule", n: "Chaise contre un mur", hv: "isométrie rotulienne chaise murale wall sit genou", cat: "Jambes", mat: "Poids du corps", ty: "tenue", et: "régulier", hors3d: 1, ev: "A",
    cue: "Dos plaqué au mur, genoux à 45 à 60° alignés au 2e orteil, tenir 35 à 45 s.",
    r: [
      ["Quadriceps (4 chefs)", ["vaste_medial", "vaste_lateral", "vaste_intermediaire", "droit_femoral"], "P", "Mise en tension fixe qui calme la douleur du tendon rotulien et réactive le muscle sans frottement."],
      ["Fessiers", ["grand_fessier", "moyen_fessier"], "S", "Maintiennent l'alignement des genoux."],
      ["Soléaire & transverse", ["soleaire", "transverse"], "T", "Ancrent les appuis et le buste contre le mur."]
    ],
    regl: [
      "Dos et bassin plaqués contre un mur lisse, pieds avancés à largeur de hanches.",
      "Glisser vers le bas jusqu'à 45 à 60° de flexion de genoux (pas besoin de descendre à 90° au début)."
    ],
    fais: [
      "Aligner chaque rotule exactement au-dessus du 2e orteil et répartir le poids sur tout le pied.",
      "Tenir 30 à 45 secondes en respirant calmement. Une gêne jusqu'à 3 sur 10 est acceptable. Puis se relever et récupérer 2 min."
    ],
    evite: [
      "Descendre trop bas (90°+) en phase douloureuse aiguë.",
      "Laisser les genoux rentrer vers l'intérieur ou décoller les talons."
    ],
    variantes: [
      ["Spanish squat avec sangle rigide derrière les genoux", "Permet un tibia strictement vertical pour charger encore plus le quadriceps sans irriter la rotule."]
    ],
    alt: ["fente_arriere_halteres", "leg_extension"],
    altRaison: {
      fente_arriere_halteres: "Étape suivante dynamique en phase 2.",
      leg_extension: "Permet un dosage au kilo près en amplitude contrôlée."
    },
    src: ["rio2015", "willy2019"]
  },
  retraction_cervicale: {
    id: "retraction_cervicale", n: "Menton rentré (chin tuck)", hv: "rétraction cervicale nuque cou chin tuck", cat: "Tronc", mat: "Poids du corps", ty: "tenue", et: "contracté", hors3d: 1, ev: "A",
    cue: "Regard horizontal, reculer doucement le menton en arrière sans pencher la tête.",
    r: [
      ["Stabilisateurs profonds du cou", ["splenius", "scm"], "P", "Réalignent la tête au-dessus du thorax et soulagent la surcharge de la posture écran."],
      ["Élévateur de la scapula & trapèze inf.", ["elevateur_scapula", "trap_inf"], "S", "Relâchent les tensions hautes et ouvrent la ceinture scapulaire."],
      ["Trapèze moyen & rhomboïdes", ["trap_moyen", "trap_sup", "rhomboides"], "T", "Maintiennent les épaules basses et ancrées."]
    ],
    regl: [
      "Debout dos et arrière du crâne contre un mur (ou assis bien droit), regard strictement horizontal.",
      "Relâcher la mâchoire et abaisser les épaules loin des oreilles."
    ],
    fais: [
      "Reculer horizontalement le menton comme sur un tiroir (léger « double menton » doux) en grandissant le sommet du crâne vers le haut.",
      "Tenir 5 secondes sans effort brutal, puis relâcher lentement."
    ],
    evite: [
      "Pencher le menton vers la poitrine en regardant par terre.",
      "Crisper les muscles de la gorge ou hausser les épaules."
    ],
    variantes: [
      ["Allongé sur le dos (petite serviette sous la tête)", "Version très douce en cas de raideur matinale ou reprise post-torticolis."]
    ],
    alt: ["face_pull", "oiseau_banc_incline"],
    altRaison: {
      face_pull: "Complète le travail cervical en renforçant le haut du dos.",
      oiseau_banc_incline: "Fortifie l'arrière d'épaule buste soutenu."
    },
    src: ["blanpied2017"]
  },
  equilibre_cheville: {
    id: "equilibre_cheville", n: "Équilibre sur un pied", hv: "équilibre unipodal proprioception cheville", cat: "Jambes", mat: "Poids du corps", ty: "tenue", et: "régulier", hors3d: 1, ev: "A",
    cue: "Pied nu, 3 points d'ancrage au sol, genou souple et bassin horizontal 30 à 45 s.",
    r: [
      ["Fibulaires & tibial postérieur", ["fibulaire_long", "fibulaire_court", "tibial_posterieur"], "P", "Réagissent en millisecondes pour empêcher la cheville de se tordre en inversion."],
      ["Tibial antérieur, soléaire & moyen fessier", ["tibial_anterieur", "soleaire", "moyen_fessier"], "S", "Tiennent la voûte plantaire et l'axe du genou."],
      ["Gastrocnémiens & petit fessier", ["gastro_med", "gastro_lat", "petit_fessier"], "T", "Ajustent en continu le centre de gravité."]
    ],
    regl: [
      "Pied nu sur sol plat ferme, répartir l'appui sur 3 points : talon, base du gros orteil, base du petit orteil.",
      "Genou légèrement déverrouillé (jamais bloqué en arrière), bassin horizontal, regard fixe devant."
    ],
    fais: [
      "Tenir 30 à 45 secondes par pied en maintenant la voûte plantaire active sans griffer les orteils.",
      "Progresser en tournant lentement la tête droite/gauche, puis yeux fermés, puis en allant toucher des repères au sol avec le pied libre."
    ],
    evite: [
      "Griffer fort les orteils dans le sol ou laisser la cheville s'effondrer vers l'intérieur.",
      "Passer sur coussin instable avant de tenir 45 s parfaitement stable yeux fermés sur sol ferme."
    ],
    variantes: [
      ["Yeux fermés (3×30 s)", "Oblige les capteurs profonds de la cheville à travailler sans aide visuelle."]
    ],
    alt: ["mollets_assis", "mollets_debout"],
    altRaison: {
      mollets_assis: "Renforce le soléaire en complément de la proprioception.",
      mollets_debout: "Développe la force propulsive de la cheville."
    },
    src: ["martin2021ankle", "chimenti2024"]
  }
};
Object.assign(NEW_SUB_EXOS, PREHAB_EXOS);
/* === Remplaçants courants ajoutés : fiches sans animation, rédigées court. === */
var REMPLACANTS = {
  di_smith: {n: "Développé incliné, Smith", hv: "incline smith machine press barre guidée haut des pecs", mat: "Machine Smith", cat: "Pousser", ty: "poly", et: "en bas",
    cue: "Barre juste sous les clavicules, puis pousser droit.",
    r: [["Haut du pectoral", ["pec_clav"], "P", "Le banc incliné le met face à la barre."], ["Milieu du pectoral", ["pec_stern"], "S", "Il pousse avec lui, un peu moins qu'à plat."], ["Épaule avant", ["delt_ant"], "S", "Plus le banc se redresse, plus elle travaille."], ["Triceps", TRI, "S", "Il tend le coude."]],
    regl: ["Dossier incliné d'un tiers environ, pas plus : au-delà, l'épaule prend la charge.", "Placer le banc à vide : la barre doit descendre juste sous les clavicules.", "Régler les sécurités juste au-dessus de la poitrine."],
    fais: ["Descendre en 2 à 3 s, avant-bras verticaux.", "En fin de série, tourner les poignets pour raccrocher la barre au cran le plus proche."],
    evite: ["Banc trop avancé : la barre descend vers le cou.", "Oublier les sécurités quand on s'entraîne seul."],
    variantes: [["Épaule sensible", "S'arrêter à un poing de la poitrine, avec une charge plus légère."]],
    alt: ["di_halteres", "chest_incline_machine", "chest_press_poulies_basses"], src: ["ridao2020", "lauver2016"]},
  dips_assistes: {n: "Dips assistés, machine", hv: "assisted dip machine gravitron dips aide", mat: "Machine", cat: "Pousser", ty: "poly", et: "en bas",
    cue: "Plus la charge affichée est lourde, plus la machine aide.",
    r: [["Triceps", TRI, "P", "Il tend le coude pendant toute la montée."], ["Bas du pectoral", ["pec_abd"], "S", "Il ramène le bras contre le corps, surtout buste penché."], ["Épaule avant", ["delt_ant"], "S", "Elle aide à remonter depuis le bas."], ["Muscles des omoplates", ["trap_inf", "dentele_anterieur"], "T", "Ils gardent les épaules basses."]],
    regl: ["Choisir la charge avant de monter : elle se soustrait au poids du corps.", "Monter par le marchepied, saisir les barres, puis poser les genoux un par un.", "Serrer les barres au plus étroit si la machine le permet."],
    fais: ["Descendre en 2 à 3 s, coudes vers l'arrière.", "Enlever un peu d'aide quand toutes les répétitions deviennent faciles.", "Remonter tout en haut avant de descendre du coussin."],
    evite: ["Lâcher le coussin d'un coup : il remonte vite.", "Descendre les épaules plus bas que les coudes."],
    variantes: [["Plus de poitrine", "Pencher le buste vers l'avant et laisser les coudes s'ouvrir un peu."]],
    alt: ["triceps_corde", "pompes", "chest_decline_poulie"], src: ["wolf2023", "schoenfeld2017load"]},
  ecarte_poulie: {n: "Écarté à la poulie, debout", hv: "cable fly crossover vis-à-vis pecs poulies croisées", mat: "Poulie", cat: "Pousser", ty: "iso", et: "bras ouverts",
    cue: "Serrer un gros arbre dans ses bras, coudes au même angle.",
    r: [["Milieu du pectoral", ["pec_stern"], "P", "Il ramène le bras devant la poitrine."], ["Haut du pectoral", ["pec_clav"], "S", "Il prend le relais quand les poulies sont basses."], ["Bas du pectoral", ["pec_abd"], "S", "Il prend le relais quand les poulies sont hautes."], ["Épaule avant", ["delt_ant"], "S", "Elle accompagne le geste."]],
    regl: ["Poulies à hauteur d'épaules pour le milieu de la poitrine.", "Un pas devant les poulies, un pied devant l'autre.", "Prendre les deux poignées avant d'avancer."],
    fais: ["Rapprocher les mains devant la poitrine et tenir une demi-seconde.", "Rouvrir en 2 à 3 s, sans dépasser la ligne des épaules."],
    evite: ["Plier et tendre les coudes : le geste devient une poussée.", "Laisser les poulies tirer les bras loin derrière."],
    variantes: [["Haut de la poitrine", "Poulies tout en bas, finir mains devant le visage."], ["Bas de la poitrine", "Poulies tout en haut, finir mains devant les hanches."], ["Un bras", "Un seul côté, autre main sur la colonne."]],
    alt: ["ecarte_machine", "ecarte_halteres", "chest_press_poulie_uni"], src: ["wolf2023", "schoenfeld2017load"]},
  ecarte_halteres: {n: "Écarté couché, haltères", hv: "dumbbell fly pecs banc", mat: "Haltères", cat: "Pousser", ty: "iso", et: "bras ouverts",
    cue: "Léger, lent, coudes jamais plus bas que le banc.",
    r: [["Milieu du pectoral", ["pec_stern"], "P", "Il ramène le bras au-dessus de la poitrine."], ["Haut et bas du pectoral", ["pec_clav", "pec_abd"], "S", "Ils aident selon l'angle du banc."], ["Épaule avant", ["delt_ant"], "S", "Elle freine la descente."], ["Biceps", ["biceps_court"], "T", "Il garde le coude au même angle."]],
    regl: ["Partir haltères au-dessus de la poitrine, paumes face à face.", "Prendre nettement plus léger qu'au développé."],
    fais: ["Ouvrir en 3 s jusqu'à sentir la poitrine s'étirer.", "Remonter sans cogner les haltères : en haut, le muscle se repose déjà."],
    evite: ["Bras tendus : tout le poids tire sur le coude et l'épaule.", "Aller jusqu'à l'échec : les bras s'ouvrent d'un coup."],
    variantes: [["Au sol", "Allongé par terre, le sol arrête les bras : plus rassurant pour l'épaule."]],
    alt: ["ecarte_machine", "ecarte_poulie", "floor_press_halteres"], src: ["wolf2023", "schoenfeld2017load"]},
  tractions_assistees: {n: "Tractions assistées, machine", hv: "assisted pull up machine gravitron traction aide", mat: "Machine", cat: "Tirer", ty: "poly", et: "en bas",
    cue: "Plus la charge affichée est lourde, plus la machine aide.",
    r: [["Grand dorsal", ["grand_dorsal"], "P", "Il ramène les coudes vers les côtes."], ["Biceps, avant-bras", ["biceps_long", "biceps_court", "brachial", "brachio_radial"], "S", "Ils plient le coude."], ["Milieu du dos", TM.concat(["trap_inf"]), "S", "Ils baissent et rapprochent les omoplates."], ["Grand rond", ["grand_rond"], "S", "Il travaille avec le grand dorsal."]],
    regl: ["Choisir la charge avant de monter : elle se soustrait au poids du corps.", "Pour débuter, compter environ la moitié de son poids en aide.", "Poignées parallèles si l'épaule ou le coude est sensible."],
    fais: ["Monter jusqu'au menton à hauteur des mains.", "Descendre en 2 à 3 s, jusqu'aux bras presque tendus.", "Enlever un peu d'aide quand toutes les répétitions deviennent faciles."],
    evite: ["Quitter le coussin quand il est en bas : il remonte vite.", "Se laisser tomber à la descente."],
    variantes: [["Sans machine", "Un élastique accroché à la barre, genoux dedans."]],
    alt: ["tirage_poitrine", "tirage_serre", "rowing_inverse"], src: ["lehman2004", "schoenfeld2017load"]},
  rowing_machine: {n: "Rowing assis, machine", hv: "seated row machine iso-lateral low row hammer strength tirage horizontal", mat: "Machine", cat: "Tirer", ty: "poly", et: "bras tendus",
    cue: "Poitrine collée au coussin, coudes loin derrière.",
    r: [["Milieu du dos", TM, "P", "Ils rapprochent les omoplates."], ["Grand dorsal", ["grand_dorsal", "grand_rond"], "P", "Il tire le coude vers l'arrière, surtout coudes près du corps."], ["Arrière de l'épaule", ["delt_post"], "S", "Il travaille plus quand les coudes s'écartent."], ["Biceps, avant-bras", ["biceps_long", "biceps_court", "brachial"], "S", "Ils plient le coude."]],
    regl: ["Avancer ou reculer le coussin pour attraper les poignées bras tendus.", "Siège : poignées basses pour les côtés du dos, à hauteur de poitrine pour le haut du dos."],
    fais: ["Laisser les épaules avancer un peu au départ, puis tirer.", "Tenir une demi-seconde coudes derrière, revenir en 2 à 3 s."],
    evite: ["Décoller la poitrine pour finir.", "Monter les épaules aux oreilles."],
    variantes: [["Un bras à la fois", "Si les poignées sont indépendantes : garder l'autre main sur la machine, le buste de face."]],
    alt: ["rowing_assis", "rowing_haltere", "rowing_tbar_appui"], src: ["lehman2004", "wolf2023"]},
  rowing_inverse: {n: "Rowing inversé, sous la barre", hv: "inverted row australian pull up traction australienne poids du corps", mat: "Poids du corps", cat: "Tirer", ty: "poly", et: "bras tendus",
    cue: "Une planche qui monte vers la barre.",
    r: [["Milieu du dos", TM, "P", "Ils rapprochent les omoplates."], ["Grand dorsal", ["grand_dorsal"], "P", "Il tire les coudes vers les côtes."], ["Biceps", ["biceps_long", "biceps_court", "brachial"], "S", "Ils plient le coude."], ["Fesses, ventre", ["grand_fessier", "droit_abdomen", "transverse"], "T", "Ils gardent le corps droit."]],
    regl: ["Barre du Smith ou d'un rack, bloquée et testée avant de se suspendre.", "Plus la barre est haute, plus c'est facile."],
    fais: ["Tirer le bas de la poitrine jusqu'à la barre.", "Descendre en 2 à 3 s, bras presque tendus."],
    evite: ["Monter les hanches d'abord, la poitrine ensuite.", "Tendre le cou pour toucher la barre."],
    variantes: [["Plus dur", "Pieds posés sur un banc."]],
    alt: ["rowing_haltere", "rowing_machine", "tirage_serre"], src: ["lehman2004", "schoenfeld2017load"]},
  curl_poulie: {n: "Curl biceps à la poulie", hv: "cable curl poulie basse barre", mat: "Poulie", cat: "Bras", ty: "iso", et: "à mi-course",
    cue: "Coudes immobiles contre les côtes.",
    r: [["Biceps", BI, "P", "Il plie le coude, paume vers le haut."], ["Brachial", ["brachial"], "P", "Il plie le coude dans toutes les prises."], ["Avant-bras", ["brachio_radial"].concat(FL), "S", "Ils tiennent la barre et aident à plier."]],
    regl: ["Poulie tout en bas, barre droite, barre EZ ou corde.", "Un petit pas en arrière pour que la charge ne repose jamais."],
    fais: ["Monter sans bouger les coudes.", "Descendre en 2 à 3 s, jusqu'aux bras presque tendus."],
    evite: ["Reculer le buste pour finir.", "Laisser les poignets se casser en arrière."],
    variantes: [["Poignet sensible", "Prendre la corde, pouces vers le haut."]],
    alt: ["curl_barre_ez", "curl_pupitre_haltere", "curl_marteau"], src: ["wolf2023", "schoenfeld2017load"]},
  triceps_tete_corde: {n: "Extension au-dessus de la tête, corde", hv: "overhead cable triceps extension deux bras nuque", mat: "Poulie", cat: "Bras", ty: "iso", et: "coude plié",
    cue: "Seuls les avant-bras bougent.",
    r: [["Triceps, partie longue", ["triceps_long"], "P", "Bras levé, elle travaille étirée : c'est l'intérêt de l'exercice."], ["Triceps, autres parties", ["triceps_lat", "triceps_med"], "P", "Elles tendent le coude."], ["Ventre", ["droit_abdomen", "transverse"], "T", "Il empêche le dos de se cambrer."]],
    regl: ["Poulie entre la hanche et l'épaule, corde prise dans le dos.", "Un grand pas devant, buste penché, dos plat."],
    fais: ["Plier jusqu'à sentir l'arrière du bras s'étirer.", "Tendre sans claquer les coudes, revenir en 2 à 3 s."],
    evite: ["Cambrer le dos pour pousser.", "Forcer si l'épaule coince bras levés : passer à la poulie haute, coudes au corps."],
    variantes: [["Aux haltères", "Assis, un seul haltère tenu à deux mains derrière la tête."]],
    alt: ["triceps_tete", "triceps_corde", "floor_press_halteres"], src: ["maeo2023", "wolf2023"]},
  squat_gobelet: {n: "Squat gobelet, haltère", hv: "goblet squat kettlebell haltère", mat: "Haltères", cat: "Jambes", ty: "poly", et: "en bas",
    cue: "Haltère contre la poitrine, s'asseoir entre les talons.",
    r: [["Quadriceps", QUAD, "P", "Il tend le genou pour remonter."], ["Grand fessier", ["grand_fessier"], "P", "Il tend la hanche depuis le bas."], ["Adducteurs", ["grand_adducteur"], "S", "Ils aident les fesses en bas."], ["Dos, ventre", ["erecteurs", "transverse"], "T", "Ils gardent le buste droit."]],
    regl: ["Haltère debout, paumes sous le disque du haut, collé à la poitrine.", "Cale de 1,5 à 2 cm sous les talons si la cheville est raide."],
    fais: ["Descendre en 2 à 3 s, aussi bas que les talons restent au sol.", "Quand l'haltère devient trop lourd à tenir, ralentir ou passer à la presse."],
    evite: ["Laisser l'haltère s'éloigner du corps.", "Laisser les genoux rentrer l'un vers l'autre."],
    variantes: [["Repère de profondeur", "Un banc derrière soi : le frôler avec les fesses, puis remonter."], ["Intérieur des cuisses", "Pieds nettement plus écartés, pointes ouvertes."]],
    alt: ["presse", "hack_squat", "fente_arriere_halteres"], src: ["wolf2023", "schoenfeld2017load"]},
  leg_curl_glisse: {n: "Leg curl au sol, serviette ou ballon", hv: "sliding leg curl swiss ball hamstring ischios maison", mat: "Poids du corps", cat: "Jambes", ty: "iso", et: "jambes tendues",
    cue: "Fesses en l'air du début à la fin.",
    r: [["Ischio-jambiers", ISCH, "P", "Ils plient le genou et freinent le retour."], ["Grand fessier", ["grand_fessier"], "S", "Il garde les hanches en l'air."], ["Mollets", GAS, "S", "Ils aident à plier le genou."]],
    regl: ["Serviette sur sol lisse, patins sur moquette, ou talons sur un gros ballon.", "Bras au sol, paumes vers le bas, pour rester stable."],
    fais: ["Tendre les jambes en 3 s : c'est la partie la plus utile.", "Trop dur : seulement repartir, puis poser les fesses et recommencer."],
    evite: ["Creuser le dos quand les jambes s'allongent.", "Commencer par de longues séries : crampes et courbatures fortes au début."],
    variantes: [["Plus dur", "Une seule jambe, l'autre pliée en l'air."]],
    alt: ["leg_curl_allonge", "leg_curl_assis", "pont_fessier"], src: ["maeo2021", "schoenfeld2017load"]},
  mollets_marche: {n: "Mollets debout, sur une marche", hv: "single leg calf raise une jambe escalier step", mat: "Poids du corps", cat: "Jambes", ty: "iso", et: "talons bas", uni: 1,
    cue: "Bas, pause, haut : jamais de rebond.",
    r: [["Mollet, les deux chefs", GAS, "P", "Genou tendu, ils font l'essentiel."], ["Soléaire", ["soleaire"], "S", "Il pousse aussi, surtout genou plié."], ["Cheville", ["fibulaire_long", "tibial_posterieur"], "T", "Ils tiennent la cheville droite."]],
    regl: ["Marche, step ou disque épais, une main en appui.", "Commencer à deux pieds, passer à un seul dès 15 répétitions faciles."],
    fais: ["Rester 2 secondes en bas, talon sous la marche.", "Monter jusqu'à la pointe, sur le gros orteil."],
    evite: ["Rebondir en bas.", "Laisser la cheville rouler vers l'extérieur."],
    variantes: [["Talon d'Achille sensible", "Rester à plat sur le sol, sans descendre le talon plus bas que l'avant du pied."]],
    alt: ["mollets_debout", "mollets_presse", "mollets_assis"], src: ["kassiano2023", "schoenfeld2017load"]},
  crunch_machine: {n: "Crunch, machine", hv: "abdominal crunch machine abdos assis", mat: "Machine", cat: "Tronc", ty: "iso", et: "en fin de geste",
    cue: "Rapprocher les côtes du nombril, sans tirer sur les bras.",
    r: [["Grand droit", ["droit_abdomen"], "P", "Il enroule le buste vers le bassin."], ["Obliques", ["oblique_externe", "oblique_interne"], "S", "Ils aident à enrouler."]],
    regl: ["Siège : coussin ou poignées en haut de la poitrine, pas contre la gorge.", "Pieds posés sans tirer sur les boudins : sinon les hanches font le travail."],
    fais: ["Souffler en s'enroulant, tenir une demi-seconde.", "Revenir en 2 à 3 s, buste droit, sans se cambrer."],
    evite: ["Tirer sur la nuque ou sur les poignées.", "Se plier aux hanches, dos tout droit."],
    variantes: [["Bas du dos sensible", "Réduire l'amplitude, ou choisir un exercice sans mouvement : planche, dead bug."]],
    alt: ["crunch_poulie", "releve_jambes", "dead_bug"], src: ["schoenfeld2017load", "wolf2023"]}
};
Object.keys(REMPLACANTS).forEach(function(id){ var e = REMPLACANTS[id]; e.id = id; e.hors3d = 1; e.ev = "C"; e.uni = e.uni || 0; e.altRaison = {}; NEW_SUB_EXOS[id] = e; });


Object.keys(NEW_SUB_EXOS).forEach(function(id){
  var e = NEW_SUB_EXOS[id], m = {};
  e.r.forEach(function(r){ r[1].forEach(function(mid){ if (!m[mid]) m[mid] = r[2]; }); });
  e.m = m;
  A.EXOS[id] = e;
});
Object.keys(VIVID_PLACEMENTS).forEach(function(id){
  var e = A.EXOS[id], vp = VIVID_PLACEMENTS[id]; if (!e) return;
  if (vp.regl) e.regl = vp.regl;
  if (vp.fais) e.fais = vp.fais;
  if (vp.evite) e.evite = vp.evite;
});
Object.keys(ALT_LINKS_TO_NEW).forEach(function(id){
  var e = A.EXOS[id], lk = ALT_LINKS_TO_NEW[id]; if (!e) return;
  e.alt = e.alt || []; e.altRaison = e.altRaison || {};
  lk.add.forEach(function(aid){
    if (e.alt.indexOf(aid) < 0) e.alt.push(aid);
    if (lk.r[aid]) e.altRaison[aid] = lk.r[aid];
  });
  e.altHors3d = [];
});
})();
