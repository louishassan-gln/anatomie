/* Guide Renforcement Musculaire Préventif & Adaptatif (8 fragilités larges + 6 familles de sports + protocole 3 paliers).
   Langage clair, zéro jargon musculation, sources scientifiques vérifiées et notées sur 3 traits. */
(function(){
"use strict";
var A = window.ATLAS = window.ATLAS || {};
A.SRC2 = A.SRC2 || {};

/* Sources cliniques & multi-sports vérifiées (fusionnées dans A.SRC2 pour U.sources). */
Object.assign(A.SRC2, {
  has2019: {a: "HAS, 2019", t: "Prise en charge du patient présentant une lombalgie commune", r: "Haute Autorité de Santé · recommandation de bonne pratique", u: "https://www.has-sante.fr/jcms/c_2961499/fr/prise-en-charge-du-patient-presentant-une-lombalgie-commune"},
  battie2009: {a: "Battié et al., 2009 (Twin Spine Study)", t: "Lumbar disc degeneration: epidemiology and genetic influences", r: "Spine J · jumeaux identiques, part génétique 50–74 % vs tolérance", u: "https://pubmed.ncbi.nlm.nih.gov/19111259/"},
  hayden2021: {a: "Hayden et al., 2021", t: "Exercise therapy for chronic low back pain", r: "Cochrane Database Syst Rev (249 essais)", u: "https://pubmed.ncbi.nlm.nih.gov/34580864/"},
  steffens2016: {a: "Steffens et al., 2016", t: "Prevention of low back pain: systematic review and meta-analysis", r: "JAMA Intern Med · exercice réduit fortement les récidives", u: "https://pubmed.ncbi.nlm.nih.gov/26752509/"},
  smith2017: {a: "Smith et al., 2017", t: "Should exercises be painful in the management of chronic musculoskeletal pain?", r: "Br J Sports Med · revue et méta-analyse", u: "https://pubmed.ncbi.nlm.nih.gov/28596288/"},
  fransen2015: {a: "Fransen et al., 2015", t: "Exercise for osteoarthritis of the knee", r: "Cochrane Database Syst Rev", u: "https://pubmed.ncbi.nlm.nih.gov/25569281/"},
  enseki2023: {a: "Enseki et al., 2023", t: "Nonarthritic Hip Joint Pain — Clinical Practice Guidelines", r: "JOSPT", u: "https://doi.org/10.2519/jospt.2023.0302"},
  haroy2019: {a: "Harøy et al., 2019", t: "The Adductor Strengthening Programme prevents groin problems (−41 %)", r: "Br J Sports Med · essai randomisé Copenhague", u: "https://doi.org/10.1136/bjsports-2017-098937"},
  rathleff2015: {a: "Rathleff et al., 2015", t: "High-load strength training improves outcome in plantar fasciitis", r: "Scand J Med Sci Sports", u: "https://pubmed.ncbi.nlm.nih.gov/25154388/"},
  who2020: {a: "Bull et al., 2020 (OMS)", t: "World Health Organization 2020 guidelines on physical activity and sedentary behaviour", r: "Br J Sports Med · >= 2 séances renfo/semaine", u: "https://pubmed.ncbi.nlm.nih.gov/33239350/"},
  watson2018: {a: "Watson et al., 2018 (LIFTMOR)", t: "High-intensity resistance and impact training improves bone mineral density", r: "J Bone Miner Res · ostéopénie et densité osseuse", u: "https://pubmed.ncbi.nlm.nih.gov/28972241/"},
  lauersen2014: {a: "Lauersen et al., 2014", t: "The effectiveness of exercise interventions to prevent sports injuries", r: "Br J Sports Med · −50 % blessures surutilisation", u: "https://pubmed.ncbi.nlm.nih.gov/24100287/"},
  lauersen2018: {a: "Lauersen et al., 2018", t: "Strength training as superior, dose-dependent and safe prevention of acute and overuse sports injuries", r: "Br J Sports Med", u: "https://pubmed.ncbi.nlm.nih.gov/30131332/"},
  thorborg2017: {a: "Thorborg et al., 2017", t: "Effect of specific exercise-based football injury prevention programmes (FIFA 11+)", r: "Br J Sports Med · −39 % blessures", u: "https://pubmed.ncbi.nlm.nih.gov/28219942/"},
  vandyk2019: {a: "van Dyk et al., 2019", t: "Including the Nordic hamstring exercise in injury prevention programmes halves the rate of hamstring injuries", r: "Br J Sports Med", u: "https://pubmed.ncbi.nlm.nih.gov/30808663/"},
  cools2015: {a: "Cools et al., 2015", t: "Prevention of shoulder injuries in overhead athletes: a science-based approach", r: "Br J Sports Med", u: "https://pubmed.ncbi.nlm.nih.gov/26192191/"},
  andersson2017: {a: "Andersson et al., 2017", t: "Preventing overuse shoulder injuries among throwing athletes (OSTRC −28 %)", r: "Br J Sports Med", u: "https://pubmed.ncbi.nlm.nih.gov/27313171/"},
  vikmoen2016: {a: "Vikmoen et al., 2016", t: "Strength training improves cycling performance and muscular endurance", r: "Scand J Med Sci Sports", u: "https://pubmed.ncbi.nlm.nih.gov/26365697/"},
  rio2015: {a: "Rio et al., 2015", t: "Isometric exercise induces analgesia and reduces inhibition in patellar tendinopathy", r: "Br J Sports Med", u: "https://pubmed.ncbi.nlm.nih.gov/25979840/"},
  mcgill2010: {a: "McGill, 2010", t: "Core training: evidence translating to better performance and injury prevention", r: "Strength Cond J · Big 3 endurance rachis", u: "https://doi.org/10.1519/SSC.0b013e3181df4521"}
});

A.RENFO = {
  regles: [
    ["0–2/10", "Seuil de douleur toléré", "Une gêne légère (2 sur 10 au plus) pendant l'exercice est acceptable uniquement si elle redescend en moins de 24 h et sans raideur accrue le lendemain matin."],
    ["2 × 15 min", "Dose minimale efficace", "Deux séances courtes par semaine (effort modéré 6–8/10, sans jamais aller à l'échec) suffisent à diviser nettement les blessures de surutilisation."],
    ["3 paliers", "Progresser sans rechuter", "Valider deux séances propres avant de monter la difficulté : Calmer & réveiller -> Consolider -> Renforcer (+5 à 10 % max par semaine)."]
  ],

  fragilites: [
    {
      id: "lombaires",
      court: "Bas du dos",
      titre: "Lombaires fragiles & terrain discal",
      pour_qui: "Dos fragile de famille, ancienne hernie ou lumbago calmé, dos très creusé ou de travers, longues journées assis.",
      mecanisme: "L'usure des disques vient en bonne partie de l'hérédité, mais l'image ne dit pas la douleur. Renforcer peu à peu le ventre, le dos et les fessiers aide le dos à supporter la charge et limite les récidives.",
      regles_or: [
        "Gêne jusqu'à 2 sur 10 permise si elle disparaît avant le lendemain et ne descend pas dans la jambe.",
        "Pas de charge dos arrondi au réveil : attendre une heure et s'échauffer 5 minutes.",
        "Plier aux hanches, dos plat, plutôt que dans le bas du dos. Bien faire avant de charger."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 10 min · 3×/sem", mat: "Tapis",
          but: "Réveiller le caisson profond et les fessiers sans aucune compression sur les disques.",
          exos: [
            {id: "dead_bug", dose: "3 × 8 / côté", note: "Lombaires posées neutres, expiration lente"},
            {id: "bird_dog", dose: "3 × 8 / côté (tenir 3 s)", note: "Bassin plat, zéro cambrure"},
            {id: "pont_fessier", dose: "3 × 12 (2 s en haut)", note: "Monter par les fessiers, côtes basses"}
          ]
        },
        {
          n: "2 · Consolider", duree: "3–6 semaines · 15 min · 2–3×/sem", mat: "Tapis + poulie ou élastique",
          but: "Bâtir l'endurance anti-rotation et anti-extension pour tenir le dos au quotidien et en sport.",
          exos: [
            {id: "pallof_press", dose: "3 × 10 / côté (tenir 2 s)", note: "Empêcher le buste de tourner"},
            {id: "gainage_lateral", dose: "3 × 25 s / côté", note: "Protège le carré des lombes sans cisaillement"},
            {id: "ext_lombaire", dose: "2–3 × 12 (sans charge)", note: "S'arrêter à l'alignement du buste, sans hyper-cambrer"}
          ]
        },
        {
          n: "3 · Renforcer", duree: "Continu · 15–20 min · 2×/sem", mat: "Haltères / barre",
          but: "Augmenter durablement la tolérance des tissus à la charge réelle et protéger contre les rechutes.",
          exos: [
            {id: "hip_thrust", dose: "3 × 10", note: "Force des hanches sans charge verticale sur le dos"},
            {id: "sdt_roumain", dose: "3 × 8 (charger peu à peu)", note: "Charnière pure de hanches, dos verrouillé neutre"},
            {id: "fente_arriere_halteres", dose: "3 × 8 / jambe", note: "Divise par deux la contrainte lombaire par rapport au squat"}
          ]
        }
      ],
      a_eviter: [
        "Crunchs lourds et relevés de jambes tendues : trop de pression sur un disque sensible.",
        "Soulevé de terre lourd tant que le dos s'arrondit avec la fatigue.",
        "Rester couché plus de deux jours : le dos s'affaiblit et la douleur revient plus souvent."
      ],
      drapeaux_rouges: "Force perdue dans un pied ou une jambe, douleur de jambe qui s'aggrave, douleur constante la nuit, fièvre. Entrejambe engourdi ou problème pour uriner : appeler le 15 ou le 112.",
      douleurZone: "bas_dos",
      ev: "A",
      src: ["battie2009", "hayden2021", "steffens2016", "has2019", "george2021", "osullivan2020", "mcgill2010"]
    },
    {
      id: "cervicales",
      court: "Nuque et écran",
      titre: "Nuque fragile & posture écran",
      pour_qui: "Cou raide, tête en avant devant les écrans, torticolis à répétition, trapèzes toujours tendus, ancien nerf du cou coincé et guéri.",
      mecanisme: "Tête penchée des heures, les petits muscles du cou fatiguent et le haut des trapèzes porte tout. Renforcer le cou et les muscles qui baissent les omoplates soulage la nuque.",
      regles_or: [
        "Menton un peu rentré, regard droit : ne jamais écraser l'arrière du crâne contre un dossier.",
        "Épaules loin des oreilles à chaque tirage. Arrêter quand elles montent.",
        "Aucun fourmillement dans le bras ni vertige pendant l'exercice."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 8 min · 3–4×/sem", mat: "Mur / aucun",
          but: "Réactiver les stabilisateurs profonds cervicaux sans compression axiale.",
          exos: [
            {id: "retraction_cervicale", dose: "3 × 10 (tenir 5 s)", note: "Léger double menton horizontal, regard fixe"},
            {id: "rotation_externe_epaule", dose: "3 × 12 / côté", note: "Épaules abaissées, cou complètement relâché"},
            {id: "dead_bug", dose: "2 × 8 / côté", note: "Tête posée sur petit coussin, respiration calme"}
          ]
        },
        {
          n: "2 · Consolider", duree: "3–6 semaines · 15 min · 2–3×/sem", mat: "Élastique / poulie / banc",
          but: "Renforcer les fixateurs moyens et bas de l'omoplate qui déchargent la nuque.",
          exos: [
            {id: "face_pull", dose: "3 × 15 (léger, lent)", note: "Tirer vers le front, épaules basses"},
            {id: "oiseau_banc_incline", dose: "3 × 12", note: "Buste appuyé sur banc : zéro crispation du cou"},
            {id: "rowing_assis", dose: "3 × 12", note: "Coudes bas, nuque longue dans l'axe"}
          ]
        },
        {
          n: "3 · Renforcer", duree: "Continu · 15 min · 2×/sem", mat: "Salle / poulie",
          but: "Tenir la posture cervicale et scapulaire sous des charges dorsales réelles.",
          exos: [
            {id: "rowing_tbar_appui", dose: "3 × 10", note: "Appui poitrine complet, charge dorsale propre"},
            {id: "pull_over_poulie", dose: "3 × 12", note: "Contrôle thoraco-scapulaire, nuque neutre"},
            {id: "elev_lat_poulie", dose: "3 × 12 / côté", note: "Arrêter sous la ligne d'épaule sans hausser"}
          ]
        }
      ],
      a_eviter: [
        "Pousser la tête dans le dossier à la presse ou au développé couché : le cou se bloque.",
        "Développés lourds au-dessus de la tête ou haussements d'épaules chargés tant que la nuque est sensible.",
        "Tourner la tête vers le miroir pendant une série de tirage ou de squat."
      ],
      drapeaux_rouges: "Décharge ou fourmillements dans le bras ou la main, doigts faibles ou maladroits, vertiges, choc récent au cou, fièvre. Mal de tête brutal et inhabituel : appeler le 15 ou le 112.",
      douleurZone: "nuque",
      ev: "A",
      src: ["blanpied2017", "smith2017"]
    },
    {
      id: "epaules",
      court: "Épaules",
      titre: "Épaule sensible, coiffe & instabilité",
      pour_qui: "Épaule qui pince souvent, tendon irrité puis calmé, épaule très souple ou qui semble lâcher, épaules enroulées vers l'avant.",
      mecanisme: "L'épaule bouge beaucoup et s'emboîte peu : de petits muscles la tiennent en place. Les renforcer peu à peu aide les tendons à supporter la charge et limite les pincements.",
      regles_or: [
        "Bras un peu en avant du corps, jamais coudes en croix et en arrière.",
        "Trois séries de tirage pour deux de poussée, le temps de se renforcer.",
        "Gêne jusqu'à 2 sur 10 permise si elle disparaît avant le lendemain. Aucun pincement vif sur le dessus de l'épaule."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 10 min · 3×/sem", mat: "Élastique / mur",
          but: "Apaiser les tendons de la coiffe et réveiller le centrage de l'omoplate.",
          exos: [
            {id: "rotation_externe_epaule", dose: "3 × 12–15 (retour 3 s)", note: "Coude collé au flanc (serviette), zéro haussement"},
            {id: "pompes", dose: "3 × 10 (mains sur un banc)", note: "En haut, pousser un peu plus pour engager le dentelé"},
            {id: "face_pull", dose: "3 × 15 (très léger)", note: "Amplitudes confortables sans pincement"}
          ]
        },
        {
          n: "2 · Consolider", duree: "3–6 semaines · 15 min · 2–3×/sem", mat: "Poulie / haltères",
          but: "Réintroduire la charge en poussée sûre tout en fortifiant la chaîne postérieure.",
          exos: [
            {id: "floor_press_halteres", dose: "3 × 10", note: "Le sol bloque le recul excessif des coudes (45°)"},
            {id: "face_pull", dose: "3 × 15", note: "Coiffe postérieure + trapèze moyen/inférieur"},
            {id: "oiseau_banc_incline", dose: "3 × 12", note: "Stabilité arrière d'épaule sans tricher"}
          ]
        },
        {
          n: "3 · Renforcer", duree: "Continu · 15–20 min · 2×/sem", mat: "Machine / poulie",
          but: "Retrouver des poussées et élévations solides dans des trajectoires respectant l'épaule.",
          exos: [
            {id: "dc_machine_convergente", dose: "3 × 10", note: "Trajectoire convergente douce pour la capsule"},
            {id: "rowing_tbar_appui", dose: "3 × 10", note: "Équilibre postural dos / épaules"},
            {id: "elev_lat_poulie", dose: "3 × 12–15 / côté", note: "Bras légèrement vers l'avant (30°)"}
          ]
        }
      ],
      a_eviter: [
        "Dips profonds et développé couché à la barre, mains très écartées : l'avant de l'épaule force trop.",
        "Tirage ou développé derrière la nuque, élévations pouce vers le bas.",
        "Écartés très profonds quand l'épaule est très souple."
      ],
      drapeaux_rouges: "Bras impossible à lever après une chute ou un choc, épaule déboîtée récemment, épaule bloquée dans tous les sens, douleur constante la nuit, rougeur ou fièvre.",
      douleurZone: "epaule_avant",
      ev: "A",
      src: ["has2023epaule", "pieters2020", "cools2015", "smith2017"]
    },
    {
      id: "genoux",
      court: "Genoux",
      titre: "Genoux sensibles, rotule & stabilité",
      pour_qui: "Douleur devant le genou ou sur le côté extérieur, ancienne entorse ou ligament opéré, genou qui rentre vers l'intérieur, début d'arthrose.",
      mecanisme: "Cartilage et tendons se renforcent quand la charge monte peu à peu, et s'affaiblissent au repos. Renforcer ensemble le devant de la cuisse et le côté de la hanche garde le genou dans l'axe et soulage la rotule.",
      regles_or: [
        "Genou toujours vers les orteils, jamais vers l'intérieur.",
        "Gêne jusqu'à 2 sur 10 permise, sans gonflement, si elle disparaît avant le lendemain.",
        "Descendre en 3 secondes, sans rebond. Pas de sauts avant d'être solide sur une jambe."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 12 min · 3×/sem", mat: "Mur + élastique",
          but: "Calmer la sensibilité rotulienne par isométrie et activer le moyen fessier.",
          exos: [
            {id: "isometrie_rotule", dose: "4 × 35–45 s (2 min de repos)", note: "Genoux 45–60°, effet antalgique documenté"},
            {id: "marche_elastique_fessier", dose: "3 × 12 pas / côté", note: "Empêche le genou de rentrer vers l'intérieur"},
            {id: "pont_fessier", dose: "3 × 12", note: "Renforce la chaîne postérieure sans stress rotulien"}
          ]
        },
        {
          n: "2 · Consolider", duree: "3–6 semaines · 15 min · 2–3×/sem", mat: "Haltères / machines",
          but: "Renforcer quadriceps et ischios en amplitude progressive maîtrisée.",
          exos: [
            {id: "fente_arriere_halteres", dose: "3 × 8–10 / jambe", note: "Tibia presque vertical = faible pression rotule"},
            {id: "leg_curl_assis", dose: "3 × 12", note: "Ischio-jambiers protecteurs du ligament croisé"},
            {id: "leg_extension", dose: "3 × 12 (sans tendre à fond)", note: "Tempo lent, sans verrouillage brutal"}
          ]
        },
        {
          n: "3 · Renforcer", duree: "Continu · 20 min · 2×/sem", mat: "Salle / haltères",
          but: "Encaisser escaliers, descentes de trail et appuis sportifs sans réveil douloureux.",
          exos: [
            {id: "presse", dose: "3 × 10", note: "Pieds mi-hauts, contrôle strict de l'axe"},
            {id: "fente_bulgare", dose: "3 × 8 / jambe", note: "Stabilité unipodale complète hanche–genou"},
            {id: "sdt_roumain", dose: "3 × 8", note: "Force chaîne postérieure et équilibre avant/arrière"}
          ]
        }
      ],
      a_eviter: [
        "Sauts, corde à sauter et longues descentes en courant avant d'avoir renforcé.",
        "Leg extension lourd, jambe tendue à fond, tant que la rotule est irritée.",
        "Squat profond avec rebond, ou genoux qui rentrent."
      ],
      drapeaux_rouges: "Genou gonflé ou chaud, bloqué, qui lâche en marchant, craquement au moment d'un choc, ou douleur la nuit.",
      douleurZone: "genou_avant",
      ev: "A",
      src: ["willy2019", "fransen2015", "hewett2005", "rio2015", "smith2017"]
    },
    {
      id: "hanches",
      court: "Hanches",
      titre: "Hanches raides, conflit (FAI) & bassin",
      pour_qui: "Pincement dans l'aine genou plié, hanche qui bute, fessiers faibles, ancienne pubalgie ou douleur à l'intérieur des cuisses, bassin qui bascule en courant.",
      mecanisme: "La forme de la hanche n'oblige pas à souffrir : ce sont souvent des muscles trop faibles autour du bassin qui la laissent pincer. Les renforcer recentre la hanche et réduit nettement les douleurs d'aine.",
      regles_or: [
        "Régler l'écart et l'ouverture des pieds pour ne jamais pincer l'aine.",
        "Renforcer autant l'intérieur que l'extérieur des cuisses ; étirer ne suffit pas.",
        "Bassin droit sur une jambe : arrêter la série dès qu'il tombe."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 12 min · 3×/sem", mat: "Tapis + élastique",
          but: "Activer fessiers et adducteurs en amplitudes confortables sans pincement antérieur.",
          exos: [
            {id: "pont_fessier", dose: "3 × 12 (2 s en haut)", note: "Extension de hanche sans pincer l'aine"},
            {id: "marche_elastique_fessier", dose: "3 × 12 pas / côté", note: "Moyen fessier en appui debout"},
            {id: "gainage_lateral", dose: "3 × 20–30 s / côté", note: "Option Copenhague genou sur banc pour les adducteurs"}
          ]
        },
        {
          n: "2 · Consolider", duree: "3–6 semaines · 15 min · 2–3×/sem", mat: "Machines / poulie",
          but: "Équilibrer la force tout autour de l'articulation coxo-fémorale.",
          exos: [
            {id: "abduction", dose: "3 × 15", note: "Contrôle lent, zéro balancement du bas du dos"},
            {id: "adduction", dose: "3 × 12–15", note: "Amplitude confortable sans pincement inguinal"},
            {id: "hip_thrust", dose: "3 × 10", note: "Puissance du grand fessier"}
          ]
        },
        {
          n: "3 · Renforcer", duree: "Continu · 20 min · 2×/sem", mat: "Haltères / banc",
          but: "Stabiliser le bassin sous charge unilatérale et changements de direction.",
          exos: [
            {id: "fente_arriere_halteres", dose: "3 × 8 / jambe", note: "Amplitude arrêtée avant tout pincement d'aine"},
            {id: "sdt_roumain", dose: "3 × 8", note: "Chaîne postérieure et centrage pelvien"},
            {id: "pallof_press", dose: "3 × 10 / côté", note: "Stabilité lombo-pelvienne en anti-rotation"}
          ]
        }
      ],
      a_eviter: [
        "Forcer le genou vers la poitrine, ou squatter très bas pieds droits, quand l'aine pince.",
        "Relevés de jambes tendues après une pubalgie.",
        "Changements de direction rapides ou frappes de balle avant d'avoir renforcé l'intérieur des cuisses."
      ],
      drapeaux_rouges: "Boiterie soudaine ou appui impossible, douleur profonde dans l'aine la nuit, surtout après un choc ou avec des os fragiles, boule à l'aine qui sort en toussant, fièvre.",
      douleurZone: "aine",
      ev: "A",
      src: ["enseki2023", "haroy2019", "smith2017"]
    },
    {
      id: "chevilles_pieds",
      court: "Chevilles et pieds",
      titre: "Chevilles instables, Achille & pied",
      pour_qui: "Entorses à répétition, tendon d'Achille sensible, douleur le long du tibia ou sous le talon, voûte du pied qui s'affaisse.",
      mecanisme: "Le tendon d'Achille et la voûte du pied se renforcent avec une charge lente qui monte peu à peu ; un long repos les affaiblit. Mollets jambe tendue, mollets genou plié et équilibre sur un pied limitent beaucoup les récidives d'entorse.",
      regles_or: [
        "Monter en 3 secondes, descendre en 3 secondes. Deux jours entre deux séances lourdes.",
        "Surveiller la raideur au premier pas du lendemain : si elle augmente, faire un peu moins.",
        "Travailler genou tendu et genou plié : les deux muscles du mollet protègent le tendon."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 10 min · 3–4×/sem", mat: "Aucun / marche",
          but: "Réveiller les capteurs d'équilibre et calmer le tendon par mise en tension douce.",
          exos: [
            {id: "equilibre_cheville", dose: "3 × 35–45 s / pied", note: "Pied nu, 3 points d'appui, puis yeux fermés"},
            {id: "mollets_debout", dose: "4 × 30 s (tenir à mi-hauteur)", note: "Appui bilatéral sans douleur"},
            {id: "pont_fessier", dose: "3 × 12", note: "Chaîne postérieure sans impact au sol"}
          ]
        },
        {
          n: "2 · Consolider", duree: "3–6 semaines · 15 min · 3×/sem", mat: "Banc / haltère",
          but: "Reconstruire la capacité de charge lente du soléaire, d'Achille et de la voûte plantaire.",
          exos: [
            {id: "mollets_assis", dose: "3 × 12–15 (lent)", note: "Soléaire prioritaire : clé Achille et périostite"},
            {id: "mollets_debout", dose: "3 × 12 (lent)", note: "Serviette roulée sous le gros orteil si aponévrosite"},
            {id: "equilibre_cheville", dose: "3 × 30 s", note: "Contrôle actif de la cheville en mouvement"}
          ]
        },
        {
          n: "3 · Renforcer", duree: "Continu · 15 min · 2×/sem", mat: "Presse / haltères",
          but: "Encaisser des charges lourdes lentes puis la course et les appuis dynamiques.",
          exos: [
            {id: "mollets_presse", dose: "3 × 10–12 (lourd et lent)", note: "Amplitude contrôlée sans rebond en bas"},
            {id: "mollets_assis", dose: "3 × 10–12 (lourd)", note: "Maintien de la force du soléaire"},
            {id: "fente_arriere_halteres", dose: "3 × 8 / jambe", note: "Stabilité cheville–genou–hanche intégrée"}
          ]
        }
      ],
      a_eviter: [
        "Étirer fort le talon dans le vide quand le tendon fait mal près du talon.",
        "Reprendre d'un coup la course, les sauts ou la corde avant d'avoir renforcé les mollets.",
        "Passer du jour au lendemain à des chaussures très plates."
      ],
      drapeaux_rouges: "Coup de fouet au mollet et impossible de monter sur la pointe, impossible de faire 4 pas après une torsion, douleur sur un point précis du tibia au repos, mollet gonflé et chaud.",
      douleurZone: "achille",
      ev: "A",
      src: ["martin2021ankle", "chimenti2024", "rathleff2015", "smith2017"]
    },
    {
      id: "coudes_poignets",
      court: "Coudes et poignets",
      titre: "Coudes, poignets & préhension",
      pour_qui: "Coude du tennis ou du golf, poignets sensibles en appui, poigne faible, gestes répétés au clavier ou en bricolant.",
      mecanisme: "Coude et poignet font mal quand serrer et tordre dépasse ce que l'avant-bras supporte. Un renforcement lent, paumes face à face, aide mieux les tendons que le repos seul.",
      regles_or: [
        "Poignet toujours droit sous la charge, jamais plié en arrière.",
        "Garder les paumes face à face, ou la barre coudée (EZ), tant que la barre droite fait mal.",
        "Deux jours entre deux séances d'avant-bras. Gêne jusqu'à 2 sur 10 permise si elle disparaît avant la suivante."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 10 min · 3×/sem", mat: "Haltère léger (1–3 kg)",
          but: "Calmer les tendons épicondyliens par contractions lentes sans torsion forcée.",
          exos: [
            {id: "curl_poignet", dose: "3 × 30 s (tenir, léger)", note: "Avant-bras posé sur cuisse, poignet neutre"},
            {id: "curl_marteau", dose: "3 × 12 (léger, lent)", note: "Prise neutre qui protège le coude et le poignet"},
            {id: "rotation_externe_epaule", dose: "3 × 12 / côté", note: "Une épaule solide évite de surcharger le coude"}
          ]
        },
        {
          n: "2 · Consolider", duree: "3–6 semaines · 15 min · 2–3×/sem", mat: "Haltères / barre EZ",
          but: "Reconstruire la force lente des extenseurs et fléchisseurs du poignet.",
          exos: [
            {id: "curl_inverse", dose: "3 × 15 (léger, lent)", note: "Extenseurs du poignet : clé contre le tennis elbow"},
            {id: "curl_poignet", dose: "3 × 15 (lent)", note: "Fléchisseurs du poignet : clé contre le golfer's elbow"},
            {id: "curl_barre_ez", dose: "3 × 10–12", note: "Angle naturel des poignets sans vrille ulnaire"}
          ]
        },
        {
          n: "3 · Renforcer", duree: "Continu · 15 min · 2×/sem", mat: "Haltères / poulie",
          but: "Encaisser des tirages lourds et des appuis sans rechute tendineuse.",
          exos: [
            {id: "rowing_haltere", dose: "3 × 10 / côté", note: "Prise neutre solide, sans écraser excessivement"},
            {id: "curl_marteau", dose: "3 × 10", note: "Brachioradial et stabilité du coude"},
            {id: "pompes", dose: "3 × 10 (sur des haltères)", note: "Appui poignets neutres puis progression au sol"}
          ]
        }
      ],
      a_eviter: [
        "Curl lourd à la barre droite, ou tractions serrées, sur un coude irrité.",
        "Pompes ou développé à la barre poignet plié en arrière.",
        "Serrer au maximum à toutes les séries de dos : prendre des sangles si besoin."
      ],
      drapeaux_rouges: "Fourmillements permanents dans les doigts, force perdue pour tenir un objet, articulation bloquée après une chute, gonflement chaud ou rouge.",
      douleurZone: "coude_ext",
      ev: "B",
      src: ["lucado2022", "smith2017"]
    },
    {
      id: "tronc_global",
      court: "Tout le corps",
      titre: "Socle global, reprise, hypermobilité & longévité",
      pour_qui: "Débuter, reprendre après une pause, articulations très souples, garder ses muscles et ses os en vieillissant.",
      mecanisme: "Dès 30 ou 40 ans, muscles et os s'affaiblissent s'ils ne portent rien. Deux séances complètes par semaine suffisent à tenir les articulations, garder des os solides et rester autonome longtemps.",
      regles_or: [
        "Deux séances de 25 à 35 minutes par semaine suffisent pour la santé.",
        "Articulations très souples : s'arrêter juste avant de tendre à fond coudes et genoux.",
        "Cinq gestes de base : pousser, tirer, plier les genoux, plier les hanches, tenir le tronc."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 20 min · 2×/sem", mat: "Tapis + poulie/banc",
          but: "Construire les repères posturaux de base sans courbatures excessives.",
          exos: [
            {id: "dead_bug", dose: "3 × 8 / côté", note: "Contrôle du tronc et de la respiration"},
            {id: "pont_fessier", dose: "3 × 12", note: "Réveil des fessiers et de l'arrière de cuisse"},
            {id: "rowing_assis", dose: "3 × 12", note: "Posture du dos et ouverture de poitrine"},
            {id: "pompes", dose: "3 × 8–10 (mains surélevées)", note: "Adapter la hauteur d'appui pour rester propre"}
          ]
        },
        {
          n: "2 · Consolider", duree: "3–6 semaines · 30 min · 2×/sem", mat: "Salle ou haltères",
          but: "Installer une routine corps complet fluide et équilibrée.",
          exos: [
            {id: "fente_arriere_halteres", dose: "3 × 8–10 / jambe", note: "Jambes, fessiers et équilibre"},
            {id: "tirage_poitrine", dose: "3 × 10–12", note: "Dos complet et épaules basses"},
            {id: "dc_machine_convergente", dose: "3 × 10–12", note: "Poussée guidée rassurante"},
            {id: "pallof_press", dose: "3 × 10 / côté", note: "Gainage fonctionnel debout"}
          ]
        },
        {
          n: "3 · Renforcer", duree: "Continu · 35 min · 2–3×/sem", mat: "Salle / charges libres",
          but: "Stimuler durablement la force fonctionnelle et la solidité osseuse.",
          exos: [
            {id: "presse", dose: "3 × 8–10 (ou squat)", note: "Charge progressive des membres inférieurs"},
            {id: "sdt_roumain", dose: "3 × 8", note: "Densité osseuse rachis/hanche et chaîne postérieure"},
            {id: "rowing_tbar_appui", dose: "3 × 10", note: "Force dorsale sans fatigue lombaire"},
            {id: "gainage_lateral", dose: "3 × 30 s / côté", note: "Stabilité latérale du bassin et du rachis"}
          ]
        }
      ],
      a_eviter: [
        "Reprendre à fond dès la première semaine : grosses courbatures, puis abandon.",
        "Étirer encore et encore des articulations déjà très souples.",
        "Rester toujours aux mêmes charges légères, sans jamais monter un peu."
      ],
      drapeaux_rouges: "Essoufflement anormal à l'effort, os très fragiles ou vertèbre déjà cassée, poussée douloureuse d'une maladie des articulations. Douleur de poitrine ou malaise : appeler le 15 ou le 112.",
      douleurZone: "bas_dos",
      ev: "A",
      src: ["who2020", "watson2018", "hayden2021"]
    }
  ],

  sports: [
    {
      id: "course_trail",
      court: "Course et trail",
      titre: "Course à pied, trail & marathon",
      sous: "Amortir l'impact, stabiliser la foulée et blinder Achille + genoux.",
      zones_exposees: ["Tendon d'Achille et mollet : 6 à 8 fois le poids du corps", "Genou : rotule et côté extérieur, surtout en descente", "Côté de la hanche et tibia"],
      routine_15min: [
        {id: "mollets_assis", dose: "3 × 12–15 (descendre en 3 s)", note: "Soléaire : bouclier n°1 d'Achille et du tibia"},
        {id: "marche_elastique_fessier", dose: "3 × 12 pas / côté", note: "Empêche le genou de rentrer (anti-essuie-glace)"},
        {id: "fente_arriere_halteres", dose: "3 × 8–10 / jambe", note: "Force excentrique des descentes sans surcharger la rotule"},
        {id: "equilibre_cheville", dose: "2 × 45 s / pied", note: "Proprioception anti-entorse (ou isométrie rotule si genou sensible)"}
      ],
      quand_placer: "Deux fois 15 minutes par semaine, après un footing facile ou un jour sans course. Laisser 24 à 48 heures avant une séance rapide ou une sortie longue. Arrêter 7 à 10 jours avant une course importante.",
      ev: "A",
      src: ["lauersen2018", "balsalobre2016", "willy2019", "aderem2015", "nielsen2014"]
    },
    {
      id: "collectifs_pivots",
      court: "Sports de ballon",
      titre: "Football, basket, rugby, handball & ski",
      sous: "Protéger les croisés (LCA), les ischios au sprint, les adducteurs et les chevilles.",
      zones_exposees: ["Genou : ligaments dans les pivots et les réceptions", "Arrière des cuisses dans les sprints, et aine", "Cheville : entorses"],
      routine_15min: [
        {id: "sdt_roumain", dose: "3 × 8 (descendre en 3 s)", note: "Renforce les ischio-jambiers en allongement (prévention claquage)"},
        {id: "gainage_lateral", dose: "3 × 25 s / côté", note: "Option Copenhague sur banc : −41 % de douleurs d'aine"},
        {id: "fente_bulgare", dose: "3 × 8 / jambe", note: "Contrôle de l'axe du genou en appui sur une jambe"},
        {id: "equilibre_cheville", dose: "3 × 30 s / pied", note: "Stabilité cheville et réceptions propres"}
      ],
      quand_placer: "Deux fois 15 minutes par semaine, au moins 48 heures avant un match pour garder des jambes légères. Une version courte va bien avant l'entraînement.",
      ev: "A",
      src: ["thorborg2017", "vandyk2019", "haroy2019", "hewett2005", "lauersen2018"]
    },
    {
      id: "raquette_lancer",
      court: "Raquette et lancer",
      titre: "Tennis, padel, badminton, volley, escalade & boxe",
      sous: "Équilibrer l'épaule de frappe, blinder le coude et stabiliser les rotations du tronc.",
      zones_exposees: ["Épaule : l'arrière freine le bras au service et à la frappe", "Coude et avant-bras", "Tronc : torsions toujours du même côté, dos cambré"],
      routine_15min: [
        {id: "rotation_externe_epaule", dose: "3 × 15 / côté (retour 3 s)", note: "Freine le bras après la frappe et protège la coiffe"},
        {id: "face_pull", dose: "3 × 15", note: "Omoplates solides et arrière d'épaule"},
        {id: "curl_inverse", dose: "3 × 15 (léger, lent)", note: "Extenseurs d'avant-bras anti-tennis elbow"},
        {id: "pallof_press", dose: "3 × 10 / côté (tenir 2 s)", note: "Contrôle des rotations rapides du buste"}
      ],
      quand_placer: "Deux fois 10 à 15 minutes, en fin de séance technique ou un jour de repos. Ne jamais fatiguer l'épaule juste avant un match ou beaucoup de services.",
      ev: "B",
      src: ["cools2015", "andersson2017", "lauersen2018", "has2023epaule", "lucado2022"]
    },
    {
      id: "natation",
      court: "Natation et aviron",
      titre: "Natation, aviron & kayak",
      sous: "Prévenir l'épaule du nageur, stabiliser l'omoplate et verrouiller le caisson abdominal.",
      zones_exposees: ["Épaule : des milliers de tours de bras", "Omoplates : muscles souvent trop peu travaillés", "Bas du dos : cambré en crawl, plié en aviron"],
      routine_15min: [
        {id: "rotation_externe_epaule", dose: "3 × 15 / côté", note: "Rééquilibre le ratio rotateurs externes / internes"},
        {id: "pompes", dose: "3 × 12", note: "Protraction scapulaire finale pour le dentelé antérieur"},
        {id: "face_pull", dose: "3 × 12–15", note: "Trapèze inférieur et centrage de la tête humérale"},
        {id: "dead_bug", dose: "3 × 10 / côté", note: "Alignement du bassin dans l'eau (ou bird-dog pour l'aviron)"}
      ],
      quand_placer: "Une ou deux séries légères 15 à 20 minutes avant de nager. Ou deux fois 15 minutes hors de l'eau, au moins 24 heures avant une séance dure.",
      ev: "B",
      src: ["natation2023", "cools2015", "has2023epaule", "lauersen2018"]
    },
    {
      id: "velo_rando",
      court: "Vélo et rando",
      titre: "Cyclisme, VTT & randonnée avec sac",
      sous: "Contrer la posture fléchie, soulager nuque/lombaires et préparer les descentes.",
      zones_exposees: ["Nuque et bas du dos : penché au guidon, ou sac sur le dos", "Devant du genou : gros braquet, longues descentes", "Fessiers peu utilisés et hanches raides"],
      routine_15min: [
        {id: "pont_fessier", dose: "3 × 12 (2 s en haut)", note: "Réveille les fessiers et ouvre l'avant des hanches"},
        {id: "bird_dog", dose: "3 × 8 / côté (tenir 3 s)", note: "Endurance lombaire sans compression vertébrale"},
        {id: "isometrie_rotule", dose: "3 × 40 s", note: "Tolérance rotule (en rando : remplacer par fente arrière)"},
        {id: "retraction_cervicale", dose: "3 × 10 (tenir 5 s)", note: "Soulage la nuque relevée sur le cintre ou sous le sac"}
      ],
      quand_placer: "Après une sortie tranquille ou un jour sans vélo ni marche. Garder 48 heures avant une grosse sortie en montagne.",
      ev: "B",
      src: ["vikmoen2016", "willy2019", "lauersen2018", "blanpied2017"]
    },
    {
      id: "muscu_force",
      court: "Muscu et force",
      titre: "Musculation, force & cross-training",
      sous: "Renforcer les maillons faibles (coiffe, caisson profond, hanches) pour charger sans casser.",
      zones_exposees: ["Avant de l'épaule : trop de poussées, pas assez de tirages", "Bas du dos : le dos qui lâche sous une barre lourde", "Rotule, coude et hanche : tendons trop chargés"],
      routine_15min: [
        {id: "rotation_externe_epaule", dose: "3 × 15", note: "Équilibre de la coiffe et fixation scapulaire"},
        {id: "dead_bug", dose: "3 × 10 / côté", note: "Rigidité anti-extension du caisson (ou Pallof press)"},
        {id: "gainage_lateral", dose: "3 × 30 s / côté", note: "Anti-inclinaison lombaire (carré des lombes)"},
        {id: "marche_elastique_fessier", dose: "3 × 12 pas / côté", note: "Stabilité de hanche avant squat/presse (ou isométrie rotule)"}
      ],
      quand_placer: "En fin de séance ou un jour de repos, jamais avant un squat ou un soulevé lourd. Avant la séance : une ou deux séries légères pour les épaules et les fessiers.",
      ev: "B",
      src: ["lauersen2018", "mcgill2010", "rio2015", "keogh2017"]
    }
  ],

  protocole: [
    {
      n: "01", titre: "Calmer et réveiller", duree: "2 à 3 semaines",
      quand: "Douleur récente, reprise après un arrêt, zone raide ou fragile.",
      comment: "Tenir des positions et bouger lentement, sans charge lourde, 3 fois par semaine pendant 10 minutes. Le but : calmer la zone et réveiller les muscles qui la tiennent.",
      seuil: "Passer au palier 2 après deux séances de suite à 2 sur 10 au plus, et plus rien le lendemain matin."
    },
    {
      n: "02", titre: "Consolider", duree: "3 à 6 semaines",
      quand: "Plus de douleur au quotidien, mais une gêne revient en forçant ou en courant.",
      comment: "Charges légères à moyennes, descendre en 3 secondes, 2 à 3 séances de 15 minutes par semaine. Le but : habituer muscles et tendons à porter régulièrement.",
      seuil: "Passer au palier 3 quand toutes les séries passent bien, avec 2 ou 3 répétitions possibles en plus, et rien le lendemain."
    },
    {
      n: "03", titre: "Entretenir", duree: "En continu",
      quand: "Zone sans douleur : la garder solide longtemps.",
      comment: "Charges qui montent peu à peu (5 à 10 % par semaine au plus) et exercices sur une jambe ou un bras, 2 séances de 15 à 20 minutes par semaine. Le but : garder de la marge.",
      seuil: "Si la gêne dépasse 2 sur 10 ou dure plus d'un jour : revenir 5 à 7 jours au palier 1 ou 2, sans tout arrêter."
    }
  ]
};
})();
