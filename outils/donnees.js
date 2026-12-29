/* Construit js/donnees.js et js/douleurs.js à partir des contenus. Usage : node outils/donnees.js <atlas_data.json> <dossier avis> */
const fs = require('fs'), [, , src, avis] = process.argv, d = JSON.parse(fs.readFileSync(src)), R = __dirname + '/../js/';
const pick = (o, k) => Object.fromEntries(k.filter(x => o[x] != null && o[x] !== '').map(x => [x, o[x]]));
const out = {
  muscles: d.muscles.map(m => pick(m, ['id', 'fr', 'la', 'al', 'grp', 'fam', 'o', 'i', 'n', 'act', 'et', 'util', 'hyp', 'endu'])),
  os: Object.fromEntries(d.os.map(o => [o.id, o.fr])), articulations: d.articulations.map(a => pick(a, ['id', 'fr', 'd', 'type'])),
  preuves: d.preuves, sources: d.sources, reperes: d.reperes, encadres: d.encadres, recup: d.recup,
  risques: d.risques.map(r => pick(r, ['id', 'mvt', 'mec', 'lev', 'st', 'ev', 'src', 'note'])), signaux: d.signaux,
  fibres: d.fibres, cours: d.cours, glossaire: d.glossaire, cas: d.cas, endurance: d.endurance,
  podcasts: Object.fromEntries(Object.keys(d.podcasts).map(k => [k, { t: d.podcasts[k].t, f: (d.podAudio.fr[k] || []).map(x => x.f), s: Math.round((d.podAudio.fr[k] || []).reduce((a, x) => a + x.d, 0)) }]))
};
fs.writeFileSync(R + 'donnees.js', '(window.ATLAS=window.ATLAS||{}).D=' + JSON.stringify(out) + ';\n');
let A = [].concat(...['haut', 'bas', 'plus'].map(f => JSON.parse(fs.readFileSync(`${avis}/douleurs_${f}.json`))));
const X = Object.fromEntries(A.map(a => [a.id, a]));
if (X.mollet_source) X.dechirure_mollet.src = X.mollet_source.src; if (X.hernie_source) X.hernie_inguinale.src = X.hernie_inguinale.src.concat(X.hernie_source.src);
if (X.rhabdo) { X.rhabdomyolyse.zones = [...new Set(X.rhabdomyolyse.zones.concat(X.rhabdo.zones))]; X.rhabdomyolyse.exos = [...new Set(X.rhabdomyolyse.exos.concat(X.rhabdo.exos))]; }
X.bandelette.types = X.bandelette.types.filter(t => t !== 'claquement');
A = A.filter(a => !['mollet_source', 'hernie_source', 'rhabdo'].includes(a.id));
const G = fs.readFileSync(R + 'gestes.js', 'utf8'); A.forEach(a => a.exos.forEach(e => { if (!G.includes('G.' + e + ' ')) throw Error(a.id + ' ' + e); }));
fs.writeFileSync(R + 'douleurs.js', '(window.ATLAS=window.ATLAS||{}).DOULEURS=' + JSON.stringify(A) + ';\n');
console.log(A.length, 'pistes');
