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
  smith2017: {a: "Smith et al., 2017", t: "Should exercises be painful in the management of chronic musculoskeletal pain?", r: "Br J Sports Med · seuil douleur <= 3/10 < 24 h", u: "https://pubmed.ncbi.nlm.nih.gov/28596288/"},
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
    ["0–3/10", "Seuil de douleur toléré", "Une gêne légère (<= 3/10) pendant l'exercice est acceptable uniquement si elle redescend en moins de 24 h et sans raideur accrue le lendemain matin."],
    ["2 × 15 min", "Dose minimale efficace", "Deux séances courtes par semaine (effort modéré 6–8/10, sans jamais aller à l'échec) suffisent à diviser nettement les blessures de surutilisation."],
    ["3 paliers", "Progresser sans rechuter", "Valider deux séances propres avant de monter la difficulté : Calmer & réveiller -> Consolider -> Blinder (+5 à 10 % max par semaine)."]
  ],

  fragilites: [
    {
      id: "lombaires",
      court: "Lombaires & hernie",
      titre: "Lombaires fragiles & terrain discal",
      pour_qui: "Discopathie familiale ou héréditaire, antécédent de hernie discale ou lumbago en rémission, scoliose, hyperlordose, position assise prolongée.",
      mecanisme: "Hérédité ne signifie pas condamnation : la génétique explique 50 à 74 % de l'usure discale à l'IRM, mais l'image ne dicte pas la douleur. Renforcer progressivement la ceinture abdominale profonde, les extenseurs du dos et les fessiers augmente la tolérance mécanique des disques et réduit fortement les récidives.",
      regles_or: [
        "Gêne <= 3/10 tolérée pendant le geste si retour à zéro en < 24 h et aucune douleur qui descend dans la jambe.",
        "Jamais de flexion lombaire chargée à froid (attendre 1 h après le réveil + 5 min de mise en route).",
        "Plier aux hanches (dos neutre gainé) plutôt que dans le bas du dos : contrôle > charge."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 10 min · 3×/sem", mat: "Tapis",
          but: "Réveiller le caisson profond et les fessiers sans aucune compression sur les disques.",
          exos: [
            {id: "dead_bug", dose: "3 × 8 / côté", note: "Lombaires posées neutres, expiration lente"},
            {id: "bird_dog", dose: "3 × 8 / côté (tenue 3 s)", note: "Bassin plat, zéro cambrure"},
            {id: "pont_fessier", dose: "3 × 12 (pause 2 s haut)", note: "Monter par les fessiers, côtes basses"}
          ]
        },
        {
          n: "2 · Consolider", duree: "3–6 semaines · 15 min · 2–3×/sem", mat: "Tapis + poulie ou élastique",
          but: "Bâtir l'endurance anti-rotation et anti-extension pour tenir le dos au quotidien et en sport.",
          exos: [
            {id: "pallof_press", dose: "3 × 10 / côté (tenue 2 s)", note: "Empêcher le buste de tourner"},
            {id: "gainage_lateral", dose: "3 × 25 s / côté", note: "Protège le carré des lombes sans cisaillement"},
            {id: "ext_lombaire", dose: "2–3 × 12 (poids du corps)", note: "S'arrêter à l'alignement du buste, sans hyper-cambrer"}
          ]
        },
        {
          n: "3 · Blinder", duree: "Continu · 15–20 min · 2×/sem", mat: "Haltères / barre",
          but: "Augmenter durablement la tolérance des tissus à la charge réelle et protéger contre les rechutes.",
          exos: [
            {id: "hip_thrust", dose: "3 × 10", note: "Force des hanches sans charge verticale sur le dos"},
            {id: "sdt_roumain", dose: "3 × 8 (charge progressive)", note: "Charnière pure de hanches, dos verrouillé neutre"},
            {id: "fente_arriere_halteres", dose: "3 × 8 / jambe", note: "Divise par deux la contrainte lombaire par rapport au squat"}
          ]
        }
      ],
      a_eviter: [
        "Crunchs lourds et flexions répétées du bas du dos (crunch poulie, relevés jambes tendues) : pics de pression sur un disque sensible.",
        "Soulevé de terre lourd ou dos qui s'arrondit sous fatigue avant maîtrise complète de la charnière.",
        "Repos strict allongé plus de 48 h : déconditionne les muscles paravertébraux et favorise la récidive."
      ],
      drapeaux_rouges: "Perte de force dans le pied ou la jambe, engourdissement du périnée ou troubles urinaires (urgence absolue), sciatique qui s'aggrave, douleur nocturne constante ou fièvre.",
      douleurZone: "bas_dos",
      ev: "A",
      src: ["battie2009", "hayden2021", "steffens2016", "has2019", "george2021", "osullivan2020", "mcgill2010"]
    },
    {
      id: "cervicales",
      court: "Nuque & écran",
      titre: "Nuque fragile & posture écran",
      pour_qui: "Cou raide, tête projetée en avant devant les écrans, torticolis récidivants, ancienne névralgie cervico-brachiale résolue, tensions chroniques des trapèzes.",
      mecanisme: "Rester tête penchée fatigue les fléchisseurs profonds du cou et force le haut des trapèzes à porter la tête seul. Renforcer les muscles profonds cervicaux et abaisseurs d'omoplates (trapèze inférieur, rhomboïdes) soulage directement disques et articulations du cou.",
      regles_or: [
        "Menton doucement rentré, regard droit : ne jamais écraser l'arrière du crâne contre un dossier sous charge.",
        "Épaules basses loin des oreilles sur chaque tirage (stopper dès que le haut du trapèze hausse).",
        "Zéro fourmillement dans le bras ni vertige pendant l'exercice."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 8 min · 3–4×/sem", mat: "Mur / aucun",
          but: "Réactiver les stabilisateurs profonds cervicaux sans compression axiale.",
          exos: [
            {id: "retraction_cervicale", dose: "3 × 10 (tenue 5 s)", note: "Léger double menton horizontal, regard fixe"},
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
          n: "3 · Blinder", duree: "Continu · 15 min · 2×/sem", mat: "Salle / poulie",
          but: "Tenir la posture cervicale et scapulaire sous des charges dorsales réelles.",
          exos: [
            {id: "rowing_tbar_appui", dose: "3 × 10", note: "Appui poitrine complet, charge dorsale propre"},
            {id: "pull_over_poulie", dose: "3 × 12", note: "Contrôle thoraco-scapulaire, nuque neutre"},
            {id: "elev_lat_poulie", dose: "3 × 12 / côté", note: "Arrêter sous la ligne d'épaule sans hausser"}
          ]
        }
      ],
      a_eviter: [
        "Pousser la tête dans le dossier à la presse à cuisses ou au développé couché : spasme cervical immédiat.",
        "Développés lourds au-dessus de la tête ou haussements d'épaules chargés tant que la nuque est sensible.",
        "Tourner la tête pour se regarder dans le miroir pendant une série de tirage ou de squat."
      ],
      drapeaux_rouges: "Décharge électrique ou fourmillements descendant dans le bras ou la main, perte de force ou maladresse des doigts, vertiges, mal de tête brutal inédit, traumatisme récent (coup du lapin) ou fièvre.",
      douleurZone: "nuque",
      ev: "A",
      src: ["blanpied2017", "smith2017"]
    },
    {
      id: "epaules",
      court: "Épaules & coiffe",
      titre: "Épaule sensible, coiffe & instabilité",
      pour_qui: "Conflit sous-acromial récidivant, tendinopathie de la coiffe en rémission, hyperlaxité ou sensation d'instabilité, épaules enroulées vers l'avant.",
      mecanisme: "L'épaule privilégie la mobilité à l'emboîtement osseux : la coiffe des rotateurs et le dentelé antérieur servent de sangles actives qui centrent l'articulation. Leur renforcement progressif augmente la tolérance des tendons et supprime la majorité des pincements.",
      regles_or: [
        "Travailler dans le plan de l'omoplate (bras ~30° devant le buste), jamais coudes écartés à 90° en arrière.",
        "Ratio tirage / poussée >= 1,5 pendant toute la phase de reconstruction.",
        "Douleur <= 3/10 tolérée si elle disparaît en < 24 h ; zéro pincement aigu au sommet de l'épaule."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 10 min · 3×/sem", mat: "Élastique / mur",
          but: "Apaiser les tendons de la coiffe et réveiller le centrage de l'omoplate.",
          exos: [
            {id: "rotation_externe_epaule", dose: "3 × 12–15 (retour 3 s)", note: "Coude collé au flanc (serviette), zéro haussement"},
            {id: "pompes", dose: "3 × 10 (contre mur / banc)", note: "En haut, pousser un peu plus pour engager le dentelé"},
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
          n: "3 · Blinder", duree: "Continu · 15–20 min · 2×/sem", mat: "Machine / poulie",
          but: "Retrouver des poussées et élévations solides dans des trajectoires respectant l'épaule.",
          exos: [
            {id: "dc_machine_convergente", dose: "3 × 10", note: "Trajectoire convergente douce pour la capsule"},
            {id: "rowing_tbar_appui", dose: "3 × 10", note: "Équilibre postural dos / épaules"},
            {id: "elev_lat_poulie", dose: "3 × 12–15 / côté", note: "Bras légèrement vers l'avant (30°)"}
          ]
        }
      ],
      a_eviter: [
        "Dips profonds et développé couché barre prise large : fort cisaillement sur l'avant de l'épaule.",
        "Tirage ou développé derrière la nuque, et élévations pouce vers le bas.",
        "Écartés très profonds aux haltères ou à la machine sur épaule hyperlaxe."
      ],
      drapeaux_rouges: "Impossibilité brutale de lever le bras après une chute ou un choc, luxation récente, épaule raide bloquée dans toutes les directions, douleur nocturne constante ou rougeur/fièvre.",
      douleurZone: "epaule_avant",
      ev: "A",
      src: ["has2023epaule", "pieters2020", "cools2015", "smith2017"]
    },
    {
      id: "genoux",
      court: "Genoux & rotule",
      titre: "Genoux sensibles, rotule & stabilité",
      pour_qui: "Syndrome fémoro-patellaire (avant du genou), syndrome de l'essuie-glace (côté externe), antécédent d'entorse ou LCA, genou qui rentre (valgus), arthrose débutante.",
      mecanisme: "Cartilage et tendon rotulien se renforcent par mise en charge progressive et se fragilisent par l'inactivité. Renforcer ensemble quadriceps et moyen fessier aligne l'axe hanche–genou–pied et réduit directement la pression sur la rotule et la bandelette externe.",
      regles_or: [
        "Rotule toujours alignée au-dessus du 2e orteil : aucun effondrement du genou vers l'intérieur.",
        "Gêne <= 3/10 acceptable pendant le geste si aucun gonflement et retour à l'état initial en < 24 h.",
        "Descente contrôlée en 3 secondes, zéro rebond en bas et zéro saut avant d'avoir bâti la force sur une jambe."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 12 min · 3×/sem", mat: "Mur + élastique",
          but: "Calmer la sensibilité rotulienne par isométrie et activer le moyen fessier.",
          exos: [
            {id: "isometrie_rotule", dose: "4 × 35–45 s (repos 2 min)", note: "Genoux 45–60°, effet antalgique documenté"},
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
            {id: "leg_extension", dose: "3 × 12 (90° -> 45° au début)", note: "Tempo lent, sans verrouillage brutal"}
          ]
        },
        {
          n: "3 · Blinder", duree: "Continu · 20 min · 2×/sem", mat: "Salle / haltères",
          but: "Encaisser escaliers, descentes de trail et appuis sportifs sans réveil douloureux.",
          exos: [
            {id: "presse", dose: "3 × 10", note: "Pieds mi-hauts, contrôle strict de l'axe"},
            {id: "fente_bulgare", dose: "3 × 8 / jambe", note: "Stabilité unipodale complète hanche–genou"},
            {id: "sdt_roumain", dose: "3 × 8", note: "Force chaîne postérieure et équilibre avant/arrière"}
          ]
        }
      ],
      a_eviter: [
        "Sauts, corde à sauter et longues descentes courues avant reconstruction de la tolérance tendineuse.",
        "Leg extension lourd en fin d'extension (30° -> 0°) tant que l'avant de la rotule est irrité.",
        "Squat profond avec rebond ou genoux qui rentrent en dedans."
      ],
      drapeaux_rouges: "Genou gonflé ou chaud, blocage mécanique franc (impossible de tendre ou plier), dérobement en marchant, traumatisme aigu avec craquement audible ou douleur nocturne inflammatoire.",
      douleurZone: "genou_avant",
      ev: "A",
      src: ["willy2019", "fransen2015", "hewett2005", "rio2015", "smith2017"]
    },
    {
      id: "hanches",
      court: "Hanches & bassin",
      titre: "Hanches raides, conflit (FAI) & bassin",
      pour_qui: "Pincement dans l'aine en flexion, conflit fémoro-acétabulaire (FAI), faiblesse du moyen fessier, antécédent de pubalgie ou douleur d'adducteurs, bassin qui bascule à la course.",
      mecanisme: "Une forme osseuse de hanche n'oblige pas à souffrir : ce sont souvent les stabilisateurs profonds trop faibles (moyen fessier, adducteurs, grand fessier) qui laissent le fémur pincer l'aine. Renforcer tout le manchon pelvien recentre la hanche et réduit jusqu'à 41 % les douleurs d'aine.",
      regles_or: [
        "Ajuster l'écartement et l'ouverture des pointes de pieds (15–30°) pour ne jamais pincer l'aine.",
        "Renforcer symétriquement abducteurs ET adducteurs (ne jamais se contenter d'étirer une hanche qui pince).",
        "Garder le bassin horizontal sur une jambe : stopper la série dès que la hanche chute."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 12 min · 3×/sem", mat: "Tapis + élastique",
          but: "Activer fessiers et adducteurs en amplitudes confortables sans pincement antérieur.",
          exos: [
            {id: "pont_fessier", dose: "3 × 12 (pause 2 s)", note: "Extension de hanche sans pincer l'aine"},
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
          n: "3 · Blinder", duree: "Continu · 20 min · 2×/sem", mat: "Haltères / banc",
          but: "Stabiliser le bassin sous charge unilatérale et changements de direction.",
          exos: [
            {id: "fente_arriere_halteres", dose: "3 × 8 / jambe", note: "Amplitude arrêtée avant tout pincement d'aine"},
            {id: "sdt_roumain", dose: "3 × 8", note: "Chaîne postérieure et centrage pelvien"},
            {id: "pallof_press", dose: "3 × 10 / côté", note: "Stabilité lombo-pelvienne en anti-rotation"}
          ]
        }
      ],
      a_eviter: [
        "Forcer la flexion extrême genou-poitrine ou squat très bas pieds parallèles en cas de pincement antérieur.",
        "Relevés de jambes tendues sur terrain de pubalgie : surcharge psoas et symphyse pubienne.",
        "Changements de direction explosifs ou frappes de balle avant renforcement des adducteurs."
      ],
      drapeaux_rouges: "Boiterie brutale ou appui impossible, douleur profonde nocturne de l'aine après choc ou sur terrain d'ostéoporose (fracture de fatigue), boule inguinale qui sort à la toux (hernie vraie) ou fièvre.",
      douleurZone: "aine",
      ev: "A",
      src: ["enseki2023", "haroy2019", "smith2017"]
    },
    {
      id: "chevilles_pieds",
      court: "Chevilles & Achille",
      titre: "Chevilles instables, Achille & pied",
      pour_qui: "Entorses à répétition (cheville instable), tendon d'Achille sensible, périostite tibiale, aponévrosite plantaire (douleur sous le talon), affaissement de voûte.",
      mecanisme: "Le tendon d'Achille et l'aponévrose plantaire se renforcent par mise en charge lente et progressive — le repos prolongé les affaiblit. Associer soléaire (genou fléchi), gastrocnémiens (jambe tendue) et proprioception unipodale divise fortement les récidives d'entorse.",
      regles_or: [
        "Tempo lent (3 s montée, 3 s descente) et 48 h entre deux séances lourdes pour le collagène tendineux.",
        "Surveiller la raideur au premier pas du lendemain : si elle augmente, baisser le volume de 20 %.",
        "Toujours travailler genou tendu ET genou plié (le soléaire protège Achille et tibia)."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 10 min · 3–4×/sem", mat: "Aucun / marche",
          but: "Réveiller les capteurs d'équilibre et calmer le tendon par mise en tension douce.",
          exos: [
            {id: "equilibre_cheville", dose: "3 × 35–45 s / pied", note: "Pied nu, 3 points d'appui, puis yeux fermés"},
            {id: "mollets_debout", dose: "4 × 30 s isométrie mi-hauteur", note: "Appui bilatéral sans douleur > 3/10"},
            {id: "pont_fessier", dose: "3 × 12", note: "Chaîne postérieure sans impact au sol"}
          ]
        },
        {
          n: "2 · Consolider", duree: "3–6 semaines · 15 min · 3×/sem (1 j / 2)", mat: "Banc / haltère",
          but: "Reconstruire la capacité de charge lente du soléaire, d'Achille et de la voûte plantaire.",
          exos: [
            {id: "mollets_assis", dose: "3 × 12–15 (tempo 3-1-3)", note: "Soléaire prioritaire : clé Achille et périostite"},
            {id: "mollets_debout", dose: "3 × 12 (tempo 3-1-3)", note: "Serviette roulée sous le gros orteil si aponévrosite"},
            {id: "equilibre_cheville", dose: "3 × 30 s (touches au sol)", note: "Contrôle actif de la cheville en mouvement"}
          ]
        },
        {
          n: "3 · Blinder", duree: "Continu · 15 min · 2×/sem", mat: "Presse / haltères",
          but: "Encaisser des charges lourdes lentes puis la course et les appuis dynamiques.",
          exos: [
            {id: "mollets_presse", dose: "3 × 10–12 (lourd-lent)", note: "Amplitude contrôlée sans rebond en bas"},
            {id: "mollets_assis", dose: "3 × 10–12 (chargé)", note: "Maintien de la force du soléaire"},
            {id: "fente_arriere_halteres", dose: "3 × 8 / jambe", note: "Stabilité cheville–genou–hanche intégrée"}
          ]
        }
      ],
      a_eviter: [
        "Étirements agressifs du talon dans le vide sur un Achille douloureux à l'insertion (au talon).",
        "Reprise brutale de la course, des sauts ou de la corde avant d'avoir consolidé le soléaire.",
        "Passer du jour au lendemain à des chaussures minimalistes sans transition."
      ],
      drapeaux_rouges: "Sensation de « coup de fouet » au mollet avec impossibilité de monter sur la pointe (rupture d'Achille), impossibilité de faire 4 pas après torsion, douleur osseuse précise sur le tibia au repos (fracture de fatigue) ou mollet gonflé et chaud.",
      douleurZone: "achille",
      ev: "A",
      src: ["martin2021ankle", "chimenti2024", "rathleff2015", "smith2017"]
    },
    {
      id: "coudes_poignets",
      court: "Coudes & poignets",
      titre: "Coudes, poignets & préhension",
      pour_qui: "Épicondylite (tennis elbow), épitrochléite (golfer's elbow), poignets sensibles en appui ou développé, faiblesse de poigne, gestes répétitifs au clavier ou en bricolage.",
      mecanisme: "Les douleurs de coude et de poignet surviennent quand la charge de serrage ou de torsion dépasse la capacité des muscles de l'avant-bras. Un renforcement lent en prise neutre restaure la tolérance des tendons beaucoup mieux que le repos passif seul.",
      regles_or: [
        "Poignet toujours aligné dans l'axe de l'avant-bras sous charge (jamais cassé vers l'arrière).",
        "Privilégier la prise neutre (marteau) ou la barre EZ tant que la barre droite réveille la gêne.",
        "48 h entre deux séances ciblées avant-bras ; douleur <= 3/10 retombant avant la séance suivante."
      ],
      phases: [
        {
          n: "1 · Calmer", duree: "2–3 semaines · 10 min · 3×/sem", mat: "Haltère léger (1–3 kg)",
          but: "Calmer les tendons épicondyliens par contractions lentes sans torsion forcée.",
          exos: [
            {id: "curl_poignet", dose: "3 × 30 s isométrie légère", note: "Avant-bras posé sur cuisse, poignet neutre"},
            {id: "curl_marteau", dose: "3 × 12 (léger, lent 3 s)", note: "Prise neutre qui protège le coude et le poignet"},
            {id: "rotation_externe_epaule", dose: "3 × 12 / côté", note: "Une épaule solide évite de surcharger le coude"}
          ]
        },
        {
          n: "2 · Consolider", duree: "3–6 semaines · 15 min · 2–3×/sem", mat: "Haltères / barre EZ",
          but: "Reconstruire la force lente des extenseurs et fléchisseurs du poignet.",
          exos: [
            {id: "curl_inverse", dose: "3 × 15 (tempo 3-0-3, léger)", note: "Extenseurs du poignet : clé contre le tennis elbow"},
            {id: "curl_poignet", dose: "3 × 15 (tempo 3-0-3)", note: "Fléchisseurs du poignet : clé contre le golfer's elbow"},
            {id: "curl_barre_ez", dose: "3 × 10–12", note: "Angle naturel des poignets sans vrille ulnaire"}
          ]
        },
        {
          n: "3 · Blinder", duree: "Continu · 15 min · 2×/sem", mat: "Haltères / poulie",
          but: "Encaisser des tirages lourds et des appuis sans rechute tendineuse.",
          exos: [
            {id: "rowing_haltere", dose: "3 × 10 / côté", note: "Prise neutre solide, sans écraser excessivement"},
            {id: "curl_marteau", dose: "3 × 10", note: "Brachioradial et stabilité du coude"},
            {id: "pompes", dose: "3 × 10 (sur poignées / haltères)", note: "Appui poignets neutres puis progression au sol"}
          ]
        }
      ],
      a_eviter: [
        "Curl barre droite lourd en supination forcée ou tractions serrées sur coude irrité.",
        "Pompes ou développé barre avec le poignet cassé à 90° vers l'arrière.",
        "Serrer les barres au maximum sur toutes les séries de dos (utiliser des sangles si besoin)."
      ],
      drapeaux_rouges: "Fourmillements permanents dans les doigts (canal carpien ou nerf ulnaire), faiblesse brutale pour tenir un objet, blocage douloureux après chute ou gonflement chaud/rouge.",
      douleurZone: "coude_ext",
      ev: "B",
      src: ["lucado2022", "smith2017"]
    },
    {
      id: "tronc_global",
      court: "Socle global",
      titre: "Socle global, reprise, hypermobilité & longévité",
      pour_qui: "Débutant complet, reprise après pause, hypermobilité articulaire (grande souplesse), prévention de la fonte musculaire (sarcopénie) et de la perte osseuse (ostéopénie).",
      mecanisme: "Dès 30–40 ans, muscles et os s'affaiblissent s'ils ne reçoivent pas de tension mécanique régulière. Deux séances hebdomadaires de renforcement complet suffisent à stabiliser des articulations hypermobiles, stimuler la densité osseuse et protéger l'autonomie à long terme.",
      regles_or: [
        "2 séances par semaine de 25–35 min suffisent pour enclencher tous les bénéfices santé.",
        "En cas d'hypermobilité : stopper juste avant le verrouillage extrême des coudes et des genoux.",
        "Équilibrer 5 gestes de base : pousser, tirer, plier les genoux, plier les hanches, gainer."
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
          n: "3 · Blinder", duree: "Continu · 35 min · 2–3×/sem", mat: "Salle / charges libres",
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
        "Reprendre « à fond » dès la semaine 1 jusqu'à l'épuisement : courbatures sévères et risque d'abandon.",
        "Multiplier les étirements passifs extrêmes sur terrain hypermobile (privilégier le contrôle musculaire).",
        "Rester indéfiniment sur des charges plume sans jamais progresser légèrement."
      ],
      drapeaux_rouges: "Douleur thoracique, essoufflement anormal ou malaise à l'effort (bilan médical préalable), ostéoporose sévère avec antécédent de fracture vertébrale (encadrement kiné indispensable), poussée inflammatoire aiguë.",
      douleurZone: "bas_dos",
      ev: "A",
      src: ["who2020", "watson2018", "hayden2021"]
    }
  ],

  sports: [
    {
      id: "course_trail",
      court: "Course & Trail",
      titre: "Course à pied, trail & marathon",
      sous: "Amortir l'impact, stabiliser la foulée et blinder Achille + genoux.",
      zones_exposees: ["Tendon d'Achille & soléaire (encaisse 6–8× le poids du corps)", "Genou (rotule, bandelette externe / essuie-glace, descentes)", "Moyen fessier & tibia (périostite)"],
      routine_15min: [
        {id: "mollets_assis", dose: "3 × 12–15 (descente 3 s)", note: "Soléaire : bouclier n°1 d'Achille et du tibia"},
        {id: "marche_elastique_fessier", dose: "3 × 12 pas / côté", note: "Empêche le genou de rentrer (anti-essuie-glace)"},
        {id: "fente_arriere_halteres", dose: "3 × 8–10 / jambe", note: "Force excentrique des descentes sans surcharger la rotule"},
        {id: "equilibre_cheville", dose: "2 × 45 s / pied", note: "Proprioception anti-entorse (ou isométrie rotule si genou sensible)"}
      ],
      quand_placer: "2 × 15 min par semaine, idéalement après un footing facile (même journée pour garder de vrais jours de repos) ou un jour sans course. Toujours laisser 24 à 48 h avant une séance de fractionné ou une sortie longue, et couper 7–10 jours avant une course objectif.",
      ev: "A",
      src: ["lauersen2018", "balsalobre2016", "willy2019", "aderem2015", "nielsen2014"]
    },
    {
      id: "collectifs_pivots",
      court: "Collectifs & Pivots",
      titre: "Football, basket, rugby, handball & ski",
      sous: "Protéger les croisés (LCA), les ischios au sprint, les adducteurs et les chevilles.",
      zones_exposees: ["Genou (ligament croisé lors des pivots/réceptions et tendon rotulien)", "Ischio-jambiers (sprints) & adducteurs (pubalgie/aine)", "Cheville (entorses latérales sur appuis contrariés)"],
      routine_15min: [
        {id: "sdt_roumain", dose: "3 × 8 (descente lente 3 s)", note: "Renforce les ischio-jambiers en allongement (prévention claquage)"},
        {id: "gainage_lateral", dose: "3 × 25 s / côté", note: "Option Copenhague sur banc : −41 % de douleurs d'aine"},
        {id: "fente_bulgare", dose: "3 × 8 / jambe", note: "Contrôle de l'axe du genou en appui sur une jambe"},
        {id: "equilibre_cheville", dose: "3 × 30 s / pied", note: "Stabilité cheville et réceptions propres"}
      ],
      quand_placer: "2 × 15 min par semaine, au moins 48 h avant un match pour éviter toute lourdeur dans les ischios ou les adducteurs. S'intègre très bien en micro-dose avant l'entraînement technique (logique FIFA 11+) ou à J+2 après match.",
      ev: "A",
      src: ["thorborg2017", "vandyk2019", "haroy2019", "hewett2005", "lauersen2018"]
    },
    {
      id: "raquette_lancer",
      court: "Raquette & Lancer",
      titre: "Tennis, padel, badminton, volley, escalade & boxe",
      sous: "Équilibrer l'épaule de frappe, blinder le coude et stabiliser les rotations du tronc.",
      zones_exposees: ["Épaule : coiffe postérieure et freinage du bras au service/frappe", "Coude & avant-bras : épicondylite (tennis/padel) et épitrochléite", "Tronc : asymétrie rotative et extension lombaire répétée"],
      routine_15min: [
        {id: "rotation_externe_epaule", dose: "3 × 15 / côté (retour 3 s)", note: "Freine le bras après la frappe et protège la coiffe"},
        {id: "face_pull", dose: "3 × 15", note: "Omoplates solides et arrière d'épaule"},
        {id: "curl_inverse", dose: "3 × 15 (léger, lent)", note: "Extenseurs d'avant-bras anti-tennis elbow"},
        {id: "pallof_press", dose: "3 × 10 / côté (tenue 2 s)", note: "Contrôle des rotations rapides du buste"}
      ],
      quand_placer: "2 × 10–15 min en fin de séance technique ou jour de repos. Ne jamais fatiguer la coiffe des rotateurs juste avant un match ou une grosse séance de services.",
      ev: "B",
      src: ["cools2015", "andersson2017", "lauersen2018", "has2023epaule", "lucado2022"]
    },
    {
      id: "natation",
      court: "Natation & Aviron",
      titre: "Natation, aviron & kayak",
      sous: "Prévenir l'épaule du nageur, stabiliser l'omoplate et verrouiller le caisson abdominal.",
      zones_exposees: ["Épaule du nageur (conflit sous-acromial sur milliers de cycles)", "Omoplate (dentelé antérieur et trapèze inférieur sous-recrutés)", "Lombaires (cambrure en crawl ou flexion répétée en aviron)"],
      routine_15min: [
        {id: "rotation_externe_epaule", dose: "3 × 15 / côté", note: "Rééquilibre le ratio rotateurs externes / internes"},
        {id: "pompes", dose: "3 × 12 (poussée haute)", note: "Protraction scapulaire finale pour le dentelé antérieur"},
        {id: "face_pull", dose: "3 × 12–15", note: "Trapèze inférieur et centrage de la tête humérale"},
        {id: "dead_bug", dose: "3 × 10 / côté", note: "Alignement du bassin dans l'eau (ou bird-dog pour l'aviron)"}
      ],
      quand_placer: "Version activation courte (1–2 séries légères sans fatigue) 15–20 min avant la mise à l'eau, OU 2 × 15 min hors bassin (au moins 24 h avant une séance plaquettes/intensité).",
      ev: "B",
      src: ["natation2023", "cools2015", "has2023epaule", "lauersen2018"]
    },
    {
      id: "velo_rando",
      court: "Vélo & Rando",
      titre: "Cyclisme, VTT & randonnée avec sac",
      sous: "Contrer la posture fléchie, soulager nuque/lombaires et préparer les descentes.",
      zones_exposees: ["Nuque & lombaires (posture penchée au guidon ou portage de sac)", "Genou avant (gros braquet, longues descentes en rando)", "Fessiers sous-recrutés & raideur de hanche"],
      routine_15min: [
        {id: "pont_fessier", dose: "3 × 12 (pause 2 s)", note: "Réveille les fessiers et ouvre l'avant des hanches"},
        {id: "bird_dog", dose: "3 × 8 / côté (tenue 3 s)", note: "Endurance lombaire sans compression vertébrale"},
        {id: "isometrie_rotule", dose: "3 × 40 s", note: "Tolérance rotule (en rando : remplacer par fente arrière)"},
        {id: "retraction_cervicale", dose: "3 × 10 (tenue 5 s)", note: "Soulage la nuque relevée sur le cintre ou sous le sac"}
      ],
      quand_placer: "Après une sortie tranquille (endurance douce) ou un jour sans vélo/rando, en gardant >= 48 h avant une grosse sortie montagne ou un long dénivelé.",
      ev: "B",
      src: ["vikmoen2016", "willy2019", "lauersen2018", "blanpied2017"]
    },
    {
      id: "muscu_force",
      court: "Muscu & Force",
      titre: "Musculation, force & cross-training",
      sous: "Blinder les maillons faibles (coiffe, caisson profond, hanches) pour charger sans casser.",
      zones_exposees: ["Avant d'épaule & coiffe (déséquilibre poussée > tirage)", "Rachis lombaire (perte de rigidité sous barres lourdes)", "Rotule, coude & hanche (surcharge tendineuse sans stabilisateurs)"],
      routine_15min: [
        {id: "rotation_externe_epaule", dose: "3 × 15 + Face pull", note: "Équilibre de la coiffe et fixation scapulaire"},
        {id: "dead_bug", dose: "3 × 10 / côté", note: "Rigidité anti-extension du caisson (ou Pallof press)"},
        {id: "gainage_lateral", dose: "3 × 30 s / côté", note: "Anti-inclinaison lombaire (carré des lombes)"},
        {id: "marche_elastique_fessier", dose: "3 × 12 pas / côté", note: "Stabilité de hanche avant squat/presse (ou isométrie rotule)"}
      ],
      quand_placer: "Règle absolue : placer le gainage profond (dead bug, gainage latéral, Pallof) en FIN de séance ou jour off — jamais avant un squat ou soulevé lourd. Avant séance, se limiter à 1–2 séries légères d'activation coiffe/fessiers.",
      ev: "B",
      src: ["lauersen2018", "mcgill2010", "rio2015", "keogh2017"]
    }
  ],

  protocole: [
    {
      n: "01", titre: "Calmer & réveiller", duree: "2 à 3 semaines",
      quand: "Douleur récente, reprise après arrêt, raideur ou terrain fragile sensible.",
      comment: "Exercices isométriques (tenues fixes) et mouvements lents sans compression lourde, 3 fois par semaine pendant 10 minutes. Objectif : rassurer le système nerveux, activer les muscles stabilisateurs profonds et calmer la sensibilité tendineuse.",
      seuil: "Passer au palier 2 quand deux séances de suite restent <= 2/10 pendant l'effort et à 0 le lendemain matin."
    },
    {
      n: "02", titre: "Consolider", duree: "3 à 6 semaines",
      quand: "Vie quotidienne indolore, mais gêne qui revient dès qu'on force ou qu'on court.",
      comment: "Charges légères à modérées, tempo lent (3 secondes en descente), 2 à 3 séances de 15 minutes par semaine. Objectif : reconstruire l'endurance des stabilisateurs et habituer tendons, disques et cartilages à encaisser une tension régulière.",
      seuil: "Passer au palier 3 quand toutes les séries sont fluides avec 2–3 répétitions de marge et zéro réveil à 24 h."
    },
    {
      n: "03", titre: "Blinder & entretenir", duree: "En continu",
      quand: "Zone indolore : objectif prévention long terme, performance ou protection d'un terrain héréditaire.",
      comment: "Charges progressives fonctionnelles et exercices unilatéraux (+5 à 10 % max par semaine), 2 séances de 15 à 20 minutes par semaine. Objectif : garder une marge de sécurité largement supérieure aux contraintes du sport et du quotidien.",
      seuil: "En cas de petit rappel douloureux (> 3/10 ou persistant > 24 h), redescendre 5–7 jours au palier 1 ou 2 sans tout arrêter."
    }
  ]
};
})();
