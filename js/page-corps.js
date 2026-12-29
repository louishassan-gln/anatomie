/* Corps : la vue 3D (mêmes gestes qu'avant) et les planches par région. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc, I = U.I, etat = {c: 1, r: "", vue: "face", cote: "R", lbl: false, grp: true};
A.PageCorps = function(h, arg){
  var V, mort = false; h.innerHTML = '<div class="p-corps"><h1 class="cache">Corps 3D</h1><div class="hote3d"></div><div class="ph3 phrase" data-x="region"></div></div>'; document.body.classList.add("plein-ecran");
  var ho = U.$(".hote3d", h), ph = U.$(".ph3", h), VUES = [["face", "de face"], ["profil", "de profil"], ["dos", "de dos"]];
  function dire(){ var r = A.Vue3D.REG.filter(function(x){ return x.id === etat.r; })[0], v = VUES.filter(function(x){ return x[0] === etat.vue; })[0]; var t = r ? r.n : "Corps entier", m = U.couper(t, (U.tel() ? innerWidth - 48 : 520) - 34, 1, U.tel() ? 60 : 84); ph.innerHTML = '<span class="eti"><span>Vu <button type="button" class="dep" data-k="v" data-x="vues" aria-haspopup="listbox">' + (v ? v[1] : "de face") + '</button></span><span class="nx">Couche ' + (etat.c || 1) + '/7</span></span><span class="gd"><button type="button" class="dep" data-k="r" aria-haspopup="listbox" style="font-size:' + m.f.toFixed(1) + 'px">' + esc(t) + "</button></span>"; }
  ph.addEventListener("click", function(e){ var b = e.target.closest(".dep"); if (!b) return; if (b.dataset.k === "r") U.deplier(b, A.Vue3D.REG.map(function(r, i){ return {t: r.n, v: i, actif: r.id === etat.r}; }), function(c){ U.$('.regions [data-i="' + c.v + '"]', ho).click(); }); else U.deplier(b, VUES.map(function(v){ return {t: v[1], v: v[0], actif: v[0] === etat.vue}; }), function(c){ U.$('.c3-vue [data-vue="' + c.v + '"]', ho).click(); }); });
  V = A.Vue3D.monter(ho, {T: function(x){ return x; }, esc: esc, nom: function(id){ var m = U.M[id]; return m ? {fr: m.fr, la: m.la} : A.D.os[id] ? {fr: A.D.os[id]} : null; }, etat: Object.assign({}, etat, {rendu: "detail"}), jour: U.jour(), legHaut: 132, legBas: U.tel() ? 150 : 110, feminin: U.femme(), transparent: true, reduit: U.calme(), urls: A.Scene.urls3d,
    groupe: function(id){ var g = A.Rendus.groupeDe[id]; return g ? [A.Rendus.groupes[g]] : null; }, surEtat: function(e){ Object.assign(etat, {c: e.c, r: e.r, vue: e.vue, cote: e.cote, lbl: e.lbl, grp: e.grp}); dire(); },
    marges: function(W, H){ var o = U.feuilleOuverte(); return U.tel() ? (o ? {l: 20, r: 20, t: 40, b: H * .52 + 10} : {l: 70, r: 18, t: 126, b: 156}) : {l: 200, r: o ? 460 : 200, t: 110, b: 110}; },
    ficheOuverte: function(){ return U.feuilleOuverte(); }, fermer: function(){ U.fermer(); },
    fiche: function(id){ if (!U.M[id]) return; var deja = U.feuilleOuverte(); U.ficheMuscle(id, {sansVoile: true, cls: "sur3d", fin: function(){ if (!mort) V.lacher(); }}); if (!deja) setTimeout(function(){ if (!mort) V.recadrer(); }, 60); },
    pret: function(){ if (arg && U.M[arg]){ V.choisirId(arg); setTimeout(function(){ if (!mort) U.ficheMuscle(arg, {sansVoile: true, cls: "sur3d", fin: function(){ if (!mort) V.lacher(); }}); V.recadrer(); }, 900); } },
    erreur: function(){ ho.insertAdjacentHTML("beforeend", '<p class="vide">La 3D ne s\'affiche pas ici. Les <a href="#planches">planches</a> montrent les mêmes muscles.</p>'); }
  });
  dire(); A.vueCorps = V;
  return {detruire: function(){ mort = true; document.body.classList.remove("plein-ecran"); V.detruire(); A.vueCorps = null; }};
};

/* ---------- Planches ---------- */
var pm = {i: 0, c: 1, g: true, m: "lire"};
var RAP = 2 / 3;
A.PagePlanches = function(h, arg){
  var P = A.PLANCHES, R = U.femme() && A.REPERESF || A.REPERES, jeu = null; if (arg){ var k = P.map(function(p){ return p.id; }).indexOf(arg); if (k >= 0) pm.i = k; }
  h.innerHTML = '<div class="p p-planches"><h1 class="cache">Planches</h1><div class="pl-t phrase"><span class="eti"><span></span><span class="nx"></span></span><span class="gd"><button type="button" class="dep" data-l aria-haspopup="listbox"></button></span></div><div class="pl-rail" tabindex="0" aria-label="Planches" data-x="planche">' + P.map(function(p, i){ return '<section class="pl" data-i="' + i + '" aria-label="' + esc(p.n) + '"><div class="pl-im"></div></section>'; }).join("") + '</div>' +
    '<div class="pl-outils"><div class="ong" role="group" aria-label="Lecture" data-x="modes">' + [["lire", "Lire"], ["cacher", "Cacher"], ["trouver", "Trouver"]].map(function(m){ return '<button type="button" data-mode="' + m[0] + '">' + m[1] + "</button>"; }).join("") + '</div><div class="ong dr" data-x="couches"><button type="button" data-t="c">Dessous</button><button type="button" data-t="g">Couleurs</button></div></div><p class="pl-dit" role="status"></p></div>';
  var rail = U.$(".pl-rail", h), S = U.$$(".pl", h), dit = U.$(".pl-dit", h), faits = {};
  function nom(k){ if (k[0] === "_") return k.slice(1); if (k.slice(0, 2) === "o:") return A.D.os[k.slice(2)] || ""; return U.M[k] ? U.M[k].fr : ""; }
  function court(n){ return n.replace(/ \(.*?\)| du carpe/g, "").replace(/ brachial, chef /, ", ").replace(/, portion /, " ").replace(/^Ext\w+ /, function(x){ return x; }).replace("Pectoral majeur claviculaire", "Pectoral, haut").replace("Pectoral majeur sternocostale", "Pectoral, milieu").replace("Pectoral majeur abdominale", "Pectoral, bas").replace("Droit de l'abdomen", "Grand droit").replace(/ de la main$| du doigt$/, ""); }
  function monter(i){
    var s = S[i]; if (!s) return; var p = P[i], im = U.$(".pl-im", s), c = pm.c, cle = c + (pm.g ? "g" : "") + pm.m + im.clientWidth; if (faits[i] === cle) return; faits[i] = cle;
    var W = im.clientWidth, H = im.clientHeight; if (!W) return; var rep = (R[p.id] || {})[c] || {}, tel = W < 560, max = tel ? 9 : 16, iw = Math.min(W * (tel ? .6 : .62), H * RAP), ih = iw / RAP; if (ih > H){ ih = H; iw = ih * RAP; } var x0 = (W - iw) / 2, y0 = (H - ih) / 2;
    var L = Object.keys(rep).map(function(k){ return {k: k, n: p.bl && c === 1 && U.M[k] ? A.Schema.nom(k) || court(nom(k)) : court(nom(k)), x: x0 + rep[k][0] * iw, y: y0 + rep[k][1] * ih, a: rep[k][2] * (k[0] === "_" ? .35 : k[0] === "o" ? .22 : 1)}; }).filter(function(l){ return l.n; }).sort(function(a, b){ return b.a - a.a; }).filter(function(l, j, T){ return !T.slice(0, j).some(function(q){ return q.n === l.n; }); }).slice(0, max), cx = W / 2;
    L.sort(function(a, b){ return a.x - b.x; }); var m = Math.ceil(L.length / 2); L.forEach(function(l, j){ l.g = j < m; });
    [true, false].forEach(function(g){ var col = L.filter(function(l){ return l.g === g; }).sort(function(a, b){ return a.y - b.y; }), pas = tel ? 40 : 34, haut = 26, bas = H - 26, n = col.length; col.forEach(function(l, j){ l.ly = Math.max(l.y, j ? col[j - 1].ly + pas : haut); }); if (n && col[n - 1].ly > bas){ col[n - 1].ly = bas; for (var j = n - 2; j >= 0; j--) col[j].ly = Math.min(col[j].ly, col[j + 1].ly - pas); } });
    var lg = tel ? W * .235 : 190; var X = function(l){ return l.g ? Math.max(6 + lg, tel ? 0 : x0 - 14) : Math.min(W - 6 - lg, tel ? W : x0 + iw + 14); };
    im.innerHTML = '<img src="img/planches/' + p.id + U.suf() + "-" + c + (pm.g ? "g" : "") + '.webp" alt="' + esc(p.n) + '" style="left:' + x0 + "px;top:" + y0 + "px;width:" + iw + "px;height:" + ih + 'px" decoding="async"><svg width="' + W + '" height="' + H + '" aria-hidden="true">' + L.map(function(l, j){ var xe = X(l); return '<g style="--i:' + j + '" data-k="' + esc(l.k) + '"><path pathLength="1" d="M' + l.x.toFixed(1) + " " + l.y.toFixed(1) + "L" + (l.g ? xe + 12 : xe - 12).toFixed(1) + " " + l.ly.toFixed(1) + "H" + (l.g ? xe + 3 : xe - 3).toFixed(1) + '"/><circle cx="' + l.x.toFixed(1) + '" cy="' + l.y.toFixed(1) + '" r="3"/></g>'; }).join("") + "</svg>" + L.map(function(l, j){ var xe = X(l); return '<button type="button" class="nom ' + (l.g ? "g" : "d") + '" data-k="' + esc(l.k) + '" style="--i:' + j + ";top:" + l.ly.toFixed(1) + "px;" + (l.g ? "right:" + (W - xe).toFixed(1) : "left:" + xe.toFixed(1)) + "px;max-width:" + lg + 'px"><span>' + esc(l.n) + "</span></button>"; }).join("") + (pm.m === "trouver" ? L.map(function(l){ return '<button type="button" class="cible" data-k="' + esc(l.k) + '" style="left:' + l.x.toFixed(1) + "px;top:" + l.y.toFixed(1) + 'px" aria-label="Ici ?"></button>'; }).join("") : "");
    /* Un mot ne se coupe jamais : on réduit le corps du nom trop long. */
    U.$$(".nom span", im).forEach(function(b){ var f = 11.5; while (b.scrollWidth > lg + 1 && f > 8.5){ f -= .5; b.style.fontSize = f + "px"; } });
    s.dataset.mode = pm.m; if (i === pm.i && pm.m === "trouver") poser(L);
  }
  function poser(L){ jeu = {l: L.slice().sort(function(){ return Math.random() - .5; }), i: 0, ok: 0}; demander(); }
  function demander(){ if (jeu.i >= jeu.l.length){ dit.innerHTML = "Terminé : <b>" + jeu.ok + " sur " + jeu.l.length + "</b>."; return; } dit.innerHTML = "Où est : <b>" + esc(jeu.l[jeu.i].n) + "</b> ?"; }
  function ui(){ U.$$("[data-mode]", U.$(".pl-outils", h)).forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.mode === pm.m ? "true" : "false"); }); U.$('[data-t="c"]', h).setAttribute("aria-pressed", pm.c === 2 ? "true" : "false"); U.$('[data-t="g"]', h).setAttribute("aria-pressed", pm.g ? "true" : "false"); if (pm.m === "lire") dit.textContent = ""; else if (pm.m === "cacher") dit.textContent = "Toucher un point pour dévoiler le nom."; }
  function tout(){ titre(); ui(); monter(pm.i); monter(pm.i + 1); monter(pm.i - 1); }
  function aller(i, net){ i = Math.max(0, Math.min(P.length - 1, i)); rail.scrollTo({left: i * rail.clientWidth, behavior: net || U.calme() ? "auto" : "smooth"}); }
  var tS = 0; rail.addEventListener("scroll", function(){ clearTimeout(tS); tS = setTimeout(function(){ if (!rail.clientWidth) return; var i = Math.round(rail.scrollLeft / rail.clientWidth); if (i !== pm.i){ pm.i = i; faits[i] = null; try { history.replaceState(null, "", "#planche-" + U.lien(P[i].id)); A.icih("planche-" + U.lien(P[i].id)); } catch (e){} tout(); } }, 70); }, {passive: true});
  var bl = U.$("[data-l]", h); bl.addEventListener("click", function(){ U.deplier(bl, P.map(function(p, i){ return {t: p.n, v: i, actif: i === pm.i}; }), function(c){ aller(c.v); }); });
  function titre(){ var t = P[pm.i].n; bl.textContent = t; bl.style.fontSize = U.couper(t, (U.tel() ? innerWidth - 48 : 700) - 34, 1, U.tel() ? 60 : 84).f.toFixed(1) + "px"; U.$(".pl-t .eti span", h).textContent = P[pm.i].d.replace(/\.$/, ""); U.$(".pl-t .nx", h).textContent = pm.i + 1 + "/" + P.length; A.dock("planches", A.sensDock, {t: P[pm.i].n, s: pm.i + 1 + "/" + P.length, pas: function(d){ A.sensDock = d; aller((pm.i + d + P.length) % P.length); }}); A.sensDock = 0; }
  rail.addEventListener("keydown", function(e){ if (e.key === "ArrowRight"){ aller(pm.i + 1); e.preventDefault(); } if (e.key === "ArrowLeft"){ aller(pm.i - 1); e.preventDefault(); } });

  [U.$(".pl-outils", h)].forEach(function(o){ o.addEventListener("click", function(e){ var b = e.target.closest("button"); if (!b) return; if (b.dataset.mode) pm.m = b.dataset.mode; else if (b.dataset.t === "c") pm.c = pm.c === 1 ? 2 : 1; else pm.g = !pm.g; faits = {}; tout(); }); });
  rail.addEventListener("click", function(e){
    var b = e.target.closest("button"); if (!b) return; var k = b.dataset.k;
    if (pm.m === "trouver"){ if (!jeu || !b.classList.contains("cible") || jeu.i >= jeu.l.length) return; var q = jeu.l[jeu.i], bon = q.k === k, s = S[pm.i]; if (bon) jeu.ok++; var nb = U.$$(".nom", s).filter(function(x){ return x.dataset.k === q.k; })[0]; if (nb) nb.classList.add("vu", bon ? "juste" : "faux"); jeu.i++; demander(); return; }
    if (pm.m === "cacher" && !b.classList.contains("vu")){ b.classList.add("vu"); return; }
    if (U.M[k]) U.ficheMuscle(k);
  });
  requestAnimationFrame(function(){ aller(pm.i, true); tout(); }); var rz = function(){ faits = {}; aller(pm.i, true); tout(); }; window.addEventListener("resize", rz);
  return {aller: function(id){ var i = P.map(function(p){ return p.id; }).indexOf(id); if (i >= 0) aller(i); }, detruire: function(){ window.removeEventListener("resize", rz); }};
};
})();
