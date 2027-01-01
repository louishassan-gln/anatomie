# Atlas

Le corps au travail : exercices, muscles, douleurs et méthode, en dessin animé. © LH, tous droits réservés (voir LICENCE.md).

Ouvrir `index.html` (double-clic) ou https://louishassan-gln.github.io/anatomie/. L'ancienne version reste à `ancien.html`.

| Dossier | Contenu |
|---|---|
| `js/consignes.js` | par exercice : les lignes « Placer », l'erreur à éviter, les remplaçants, la suite |
| `js/gene.js` | par exercice : les zones qui font mal, la correction, le remplaçant |
| `js/exos.js` | les exercices : nom, matériel, muscles dans l'ordre, « En savoir plus » |
| `js/combien.js`, `js/mal.js` | les volets Combien et Mal |
| `js/gestes.js`, `js/rig.js` | les gestes et les machines |
| `js/douleurs.js` | les pistes de la page Mal et leurs sources |
| `js/page-*.js`, `js/menu.js`, `js/guide.js` | les pages, la barre du bas, le guide |
| `js/moteur.js`, `js/schema.js`, `js/blocs.js` | le moteur 3D et le corps dessiné |
| `outils/` | fabrication du corps, des images et du hors-ligne |

Après une modification : `python3 outils/publier.py`, ou double-clic sur « Publier sur GitHub.command ».
Refaire les images d'un exercice : `python3 outils/rendre.py gestes identifiant`.
