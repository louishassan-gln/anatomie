/* Corps 3D et Planche 2D : le même corps, les mêmes coupes, les mêmes règles. La planche est à plat (de face, de profil, de dos), avec les noms autour. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc;
var VUES = [["face", "de face"], ["profil", "de profil"], ["dos", "de dos"]];
function nom(id){ var m = U.M[id]; return m ? {fr: m.fr, la: m.la} : A.D.os[id] ? {fr: A.D.os[id]} : null; }
/* L'en-tête : d'où l'on regarde, puis la région en grand. Tout se choisit en touchant le mot. */
function entete(ph, V, o){
  function dire(e){ var r = A.Vue3D.REG.filter(function(x){ return x.id === e.r; })[0], t = e.r ? r.n : o.tout, v = VUES.filter(function(x){ return x[0] === e.vue; })[0], f = U.couper(t, Math.min(innerWidth - 48, U.tel() ? 400 : 560) - 40, 1, U.tel() ? 42 : 60).f;
    ph.innerHTML = '<p class="eti">' + (e.r ? '<button type="button" class="c-tout" data-k="tout" data-x="retour">' + esc(o.tout) + "</button>" : "") + '<span data-x="vues">Vu <button type="button" class="dep" data-k="v" aria-haspopup="listbox">' + v[1] + "</button></span></p>" + '<h1 class="c-t"><button type="button" class="dep" data-k="r" data-x="region" aria-haspopup="listbox" style="font-size:' + f.toFixed(1) + 'px">' + esc(t) + "</button></h1>"; }
  ph.addEventListener("click", function(ev){ var b = ev.target.closest("button"), v = V(); if (!b || !v) return; var e = v.etat;
    if (b.dataset.k === "tout") v.region(""); else if (b.dataset.k === "r") U.deplier(b, A.Vue3D.REG.map(function(r){ return {t: r.id ? r.n : o.tout, v: r.id, actif: r.id === e.r}; }), function(c){ v.region(c.v); }); else U.deplier(b, VUES.map(function(x){ return {t: "Vu " + x[1], v: x[0], actif: x[0] === e.vue}; }), function(c){ v.vue(c.v); }); });
  return dire;
}
function fiche(V, mort){ return function(id){ if (!U.M[id]) return; var deja = U.feuilleOuverte(); U.ficheMuscle(id, {sansVoile: true, cls: "sur3d", fin: function(){ if (!mort() && V()) V().lacher(); }}); if (!deja) setTimeout(function(){ if (!mort() && V()) V().recadrer(); }, 60); }; }
function base(V, mort, o){ return Object.assign({esc: esc, nom: nom, jour: U.jour(), feminin: U.femme(), reduit: U.calme(), urls: A.Scene.urls3d, ficheOuverte: function(){ return U.feuilleOuverte(); }, fermer: function(){ U.fermer(); }, fiche: fiche(V, mort)}, o); }

/* Téléphone : la figure prend le milieu (46 % de la largeur quand une région est cadrée), les noms les deux bords, à 12 px de l'écran.
   Une figure basse et large va plus près des bords : ses noms se rangent au-dessus et au-dessous.
   Fiche ouverte : la figure se range au-dessus, sans noms si la place manque. */
function telephone(W, H, fiche, noms, st, bas){ var bas_et_large = st.vue !== "profil" && /^(tete_cou|epaule_bras)$/.test(st.r) || !st.plat && st.r === "avantbras_main" && st.vue !== "face", c = !noms ? 20 : bas_et_large ? W * .19 : st.r ? W * .27 : W * .215; return fiche ? {l: noms ? c : 20, r: noms ? c : 20, t: 100, b: H * .52 + 10, nl: 12, nr: 12, nt: 98, nb: H * .52 + 6} : {l: c, r: c, t: 108, b: bas, nl: 12, nr: 12, nt: 104, nb: bas - 4}; }

/* ---------- Corps 3D ---------- */
var etat3 = {c: 1, r: "", vue: "face", cote: "R", lbl: false, grp: true};
A.PageCorps = function(h, arg){
  var V, mort = false, dire; h.innerHTML = '<div class="p-corps"><div class="hote3d"></div><div class="c-tete"></div></div>'; document.body.classList.add("plein-ecran");
  dire = entete(U.$(".c-tete", h), function(){ return V; }, {tout: "Corps entier"}); dire(etat3);
  V = A.Vue3D.monter(U.$(".hote3d", h), base(function(){ return V; }, function(){ return mort; }, {etat: Object.assign({}, etat3),
    surEtat: function(e){ Object.assign(etat3, {c: e.c, r: e.r, vue: e.vue, cote: e.cote, lbl: e.lbl, grp: e.grp}); dire(e); },
    marges: function(W, H, st){ var o = U.feuilleOuverte(), n = st.lbl; return U.tel() ? telephone(W, H, o, n, st, st.sel != null ? 236 : 192) : {l: n ? 350 : 200, r: o ? n ? 620 : 480 : n ? 200 : 200, t: 128, b: 132, nl: 210, nr: o ? 470 : 30, nt: 118, nb: 120}; },
    pret: function(){ if (arg && U.M[arg]){ V.choisirId(arg); setTimeout(function(){ if (mort) return; U.ficheMuscle(arg, {sansVoile: true, cls: "sur3d", fin: function(){ if (!mort) V.lacher(); }}); V.recadrer(); }, 900); } },
    erreur: function(){ U.$(".hote3d", h).insertAdjacentHTML("beforeend", '<p class="c-vide">La 3D ne s\'affiche pas ici. La <a href="#planche">planche 2D</a> montre les mêmes muscles.</p>'); }
  }));
  A.vueCorps = V;
  return {detruire: function(){ mort = true; document.body.classList.remove("plein-ecran"); V.detruire(); A.vueCorps = null; }};
};

/* ---------- Planche 2D ---------- */
var etat2 = {c: 1, r: "", vue: "face", cote: "R", lbl: true, grp: true}, mode = "lire", MODES = [["lire", "Lire"], ["cacher", "Cacher"], ["trouver", "Trouver"]];
/* Une région (« buste ») ou une ancienne planche (« torse_dos ») → région et vue. */
function cible(id){ if (!id) return null; if (id === "torse" || id === "dos") return {r: "buste", v: id === "dos" ? "dos" : "face"}; if (A.Vue3D.REG.some(function(r){ return r.id === id; })) return {r: id}; var p = A.PLANCHES.filter(function(p){ return p.id === id; })[0]; return p ? {r: p.r, v: p.v} : null; }
A.PagePlanche = function(h, arg){
  var V, mort = false, jeu = null, dire, c = cible(arg), hote; if (c){ etat2.r = c.r; etat2.cote = "R"; if (c.v) etat2.vue = c.v; } else etat2.r = "";
  h.innerHTML = '<div class="p-corps p-planche"><div class="hote3d"></div><div class="c-tete"></div></div>'; document.body.classList.add("plein-ecran"); hote = U.$(".hote3d", h);
  dire = entete(U.$(".c-tete", h), function(){ return V; }, {tout: "Vue d'ensemble"}); dire(etat2);
  function adresse(r){ var a = "planche" + (r ? "-" + U.lien(r) : ""); if (A.ici && A.ici() !== a){ try { history.replaceState(null, "", "#" + a); } catch (e){} if (A.icih) A.icih(a); } }
  V = A.Vue3D.monter(hote, base(function(){ return V; }, function(){ return mort; }, {plat: true, etat: Object.assign({plat: 1}, etat2),
    surEtat: function(e){ var ch = etat2.r !== e.r || etat2.vue !== e.vue || etat2.c !== e.c; Object.assign(etat2, {c: e.c, r: e.r, vue: e.vue, cote: e.cote, grp: e.grp}); if (ch) jeu = null; dire(e); if (!mort) adresse(e.r); },
    marges: function(W, H, st){ var o = U.feuilleOuverte(); if (U.tel()) return telephone(W, H, o, mode !== "trouver", st, st.sel != null || mode !== "lire" ? 206 : 162); return st.r ? {l: 250, r: o ? 480 : 250, t: 128, b: 138, nl: 40, nr: o ? 470 : 40, nt: 118, nb: 130} : {l: 24, r: o ? 470 : 24, t: 128, b: 136, nt: 118, nb: 128}; },
    quiz: function(e, api){
      if (mode === "lire") return false; var n = e && (e.bl && e.a ? A.Schema.nom(e.a) : e.g === "main" ? "Main" : e.g === "pied" ? "Pied" : e.fr); if (!n) return false; var b = nomme(n);
      if (mode === "cacher"){ if (b && !b.classList.contains("vu")){ b.classList.add("vu"); return true; } return false; }
      if (!jeu || jeu.i >= jeu.l.length) return true; var q = jeu.l[jeu.i], bon = memeNom(n, q); if (bon) jeu.ok++; var bq = nomme(q); if (bq){ bq.classList.add("vu", bon ? "juste" : "faux"); trait(q, bon ? "juste" : "faux"); } jeu.i++; demander(); return true; },
    surNom: function(b){ if (mode === "cacher" && !b.classList.contains("vu")){ b.classList.add("vu"); return true; } return mode === "trouver"; },
    surNoms: function(L){ if (mode !== "trouver") return; if (jeu && jeu.l.length){ jeu.l.slice(0, jeu.i).forEach(function(n){ var b = nomme(n); if (b) b.classList.add("vu"); }); return; } jeu = {l: L.map(function(x){ return x.nom; }).sort(function(){ return Math.random() - .5; }).slice(0, 12), i: 0, ok: 0}; demander(); },
    erreur: function(){ repli(hote); }
  }));
  function memeNom(a, b){ return a === b; }
  function nomme(n){ return U.$$(".c3-noms button", h).filter(function(b){ return b.dataset.n === n; })[0]; }
  function trait(n, c){ U.$$(".c3-fil g", h).forEach(function(g){ if (g.getAttribute("data-n") === n) g.classList.add("vu", c); }); }
  var bas = U.$(".c3-bas", h), dit = U.el('<p class="c-dit" role="status" hidden></p>'), mo = U.el('<div class="mots c-modes" role="group" aria-label="Lecture" data-x="modes">' + MODES.map(function(m){ return '<button type="button" data-mode="' + m[0] + '">' + m[1] + "</button>"; }).join("") + "</div>");
  bas.insertBefore(dit, bas.firstChild); bas.appendChild(mo);
  function demander(){ dit.hidden = false; dit.innerHTML = jeu.i >= jeu.l.length ? "<b>" + jeu.ok + " sur " + jeu.l.length + '</b> <button type="button" class="ll" data-encore>Recommencer</button>' : '<small>' + (jeu.i + 1) + "/" + jeu.l.length + "</small> Où est : <b>" + esc(jeu.l[jeu.i]) + "</b> ?"; }
  function ui(){ hote.dataset.mode = mode; U.$$("[data-mode]", mo).forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.mode === mode ? "true" : "false"); }); dit.hidden = mode === "lire"; if (mode === "cacher") dit.innerHTML = "Toucher un muscle ou un trait pour dévoiler son nom."; if (mode === "trouver") dit.innerHTML = "…"; }
  mo.addEventListener("click", function(e){ var b = e.target.closest("[data-mode]"); if (!b || b.dataset.mode === mode) return; mode = b.dataset.mode; jeu = null; ui(); V.message(null); V.recadrer(); });
  dit.addEventListener("click", function(e){ if (e.target.closest("[data-encore]")){ jeu = null; V.retracer(); } });
  ui(); A.vueCorps = V; adresse(etat2.r);
  return {aller: function(id){ var c = cible(id); if (c){ if (c.v) V.vue(c.v); V.region(c.r, "R"); } else V.region(""); }, detruire: function(){ mort = true; document.body.classList.remove("plein-ecran"); V.detruire(); A.vueCorps = null; }};
};
/* Sans WebGL 2 : les mêmes régions, en images. */
function repli(ho){ ho.classList.add("c-repli"); ho.innerHTML = '<div class="c-images">' + A.Vue3D.REG.map(function(r){ var n = r.id ? r.n : "Vue d'ensemble"; return '<h2>' + esc(n) + "</h2>" + VUES.map(function(v){ return '<figure><img src="img/planches/' + (r.id || "ensemble") + "-" + v[0] + U.suf() + '.webp" alt="' + esc(n + ", " + v[1]) + '" width="800" height="1000" loading="lazy" decoding="async"></figure>'; }).join(""); }).join("") + "</div>"; }
A.PagePlanches = A.PagePlanche;
})();
