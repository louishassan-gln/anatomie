/* Atlas, hors connexion (écrit par outils/publier.py depuis outils/sw.modele.js).
   Le site est gardé à la première ouverture ; les images arrivent ensuite, en fond. */
const V = "b56c4105da", APP = "atlas-" + V, IMG = "atlas-img-" + "c16415b660", SON = "atlas-son-1";
const SITE = ["./", "index.html", "manifest.webmanifest", "css/atlas.css", "css/cine.css", "css/combien.css", "css/corps.css", "css/douleurs.css", "css/fiche.css", "css/guide.css", "css/planche.css", "icons/icone-180.png", "icons/icone-192.png", "icons/icone-512.png", "icons/icone-masque.png", "icons/icone.svg", "js/accueil.js", "js/atlas.js", "js/blocs.js", "js/carte-f.js", "js/carte.js", "js/charge.js", "js/cine.js", "js/combien.js", "js/consignes.js", "js/crane.js", "js/curseurs.js", "js/donnees.js", "js/douleurs.js", "js/exos.js", "js/femme.js", "js/fusion.js", "js/gene.js", "js/gestes.js", "js/graphes.js", "js/guide.js", "js/mal.js", "js/menu.js", "js/moteur.js", "js/outils.js", "js/ouvrier.js", "js/page-corps.js", "js/page-cours.js", "js/page-douleurs.js", "js/page-exos.js", "js/page-renfo.js", "js/planches.js", "js/rendus.js", "js/renfo.js", "js/reperes-f.js", "js/reperes.js", "js/rig.js", "js/scene.js", "js/schema.js", "js/ui.js", "js/vue.js", "polices/LICENCE-Montserrat-OFL.txt", "polices/montserrat-latin-wght-italic.woff2", "polices/montserrat-latin-wght-normal.woff2", "3d/corps3d.bin"];
const abs = p => new URL(p, self.registration.scope).href;
/* « no-cache » : chaque fichier est revérifié auprès du serveur (304 s'il n'a pas changé), jamais retéléchargé pour rien, jamais périmé. */
self.addEventListener("install", e => { e.waitUntil(caches.open(APP).then(c => c.addAll(SITE.map(p => new Request(abs(p), {cache: "no-cache"})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^(atlas|anatomie)-/.test(k) && ![APP, IMG, SON].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
async function garder(nom, req){
  const u = new URL(req.url); u.search = ""; u.hash = "";
  const c = await caches.open(nom), r = await c.match(u.href); if (r) return r;
  const n = await fetch(u.href); if (n.ok && n.status === 200) c.put(u.href, n.clone()).catch(() => {}); return n;
}
/* Safari lit le son par morceaux : on découpe le fichier gardé. */
async function son(req){
  let r; try { r = await garder(SON, req); } catch (err){ return new Response("", {status: 504}); }
  const g = req.headers.get("range"); if (!g || r.status !== 200) return r;
  const buf = await r.arrayBuffer(), t = buf.byteLength, m = /bytes=(\d*)-(\d*)/.exec(g) || [];
  let a = m[1] ? +m[1] : 0, b = m[2] ? +m[2] : t - 1; if (!m[1] && m[2]){ a = Math.max(0, t - +m[2]); b = t - 1; } b = Math.min(b, t - 1);
  if (a >= t || a > b) return new Response(null, {status: 416, headers: {"Content-Range": "bytes */" + t}});
  return new Response(buf.slice(a, b + 1), {status: 206, headers: {"Content-Type": "audio/mpeg", "Content-Range": "bytes " + a + "-" + b + "/" + t, "Content-Length": String(b - a + 1), "Accept-Ranges": "bytes"}});
}
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return; const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (u.pathname.includes("/voice/mp3/")) return e.respondWith(son(r));
  if (/\/(img|3d\/ombres)\//.test(u.pathname)) return e.respondWith(garder(IMG, r));
  if (r.mode === "navigate" && !/ancien\.html$/.test(u.pathname)) return e.respondWith(caches.open(APP).then(c => c.match(abs("index.html"))).then(x => x || fetch(r)));
  e.respondWith(caches.open(APP).then(c => c.match(r, {ignoreSearch: true})).then(x => x || fetch(r)));
});
/* La page demande de garder les images du corps choisi. */
self.addEventListener("message", e => { if (e.data && e.data.garder) e.waitUntil((async () => { const c = await caches.open(IMG); for (const p of e.data.garder){ const h = abs(p); if (await c.match(h)) continue; try { const n = await fetch(h); if (n.ok) await c.put(h, n); } catch (err){ return; } } })()); });
