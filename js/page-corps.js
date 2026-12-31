/* Planche 2D haute définition : 8 régions, 7 couches de la surface jusqu'à l'os,
   sélecteur rapide Face / Profil / Dos, barre de régions, recherche directe d'un muscle et zoom fluide. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc;
var VUES = [["face", "Face"], ["profil", "Profil"], ["dos", "Dos"]];
var COURTS = {"": "Ensemble", tete_cou: "Tête & cou", buste: "Buste", epaule_bras: "Épaule & bras", avantbras_main: "Avant-bras", bassin_hanche: "Hanches", cuisse_genou: "Cuisse & genou", jambe_pied: "Jambe & pied"};
function nom(id){ var m = U.M[id]; return m ? {fr: m.fr, la: m.la} : A.D.os[id] ? {fr: A.D.os[id]} : null; }

/* En-tête : vues directes Face / Profil / Dos, recherche instantanée de muscle, titre région et barre de régions. */
function entete(ph, V, o){
  var qOpen = false;
  function dire(e){
    var r = A.Vue3D.REG.filter(function(x){ return x.id === e.r; })[0], t = e.r ? r.n : o.tout;
    var f = U.couper(t, Math.min(innerWidth - 48, U.tel() ? 380 : 540) - 40, 1, U.tel() ? 38 : 54).f;
    ph.innerHTML =
      '<div class="c-barre">' +
        (e.r ? '<button type="button" class="c-tout" data-k="tout" data-x="retour">' + esc(o.tout) + "</button>" : "") +
        '<div class="c-vues" role="group" aria-label="Orientation" data-x="vues">' +
          VUES.map(function(v){ return '<button type="button" data-k="v" data-v="' + v[0] + '" aria-pressed="' + (e.vue === v[0]) + '">' + v[1] + "</button>"; }).join("") +
          (r && r.lat ? '<button type="button" class="c-cote" data-k="cote" title="Changer de côté">' + (e.cote === "L" ? "G" : "D") + "</button>" : "") +
        "</div>" +
        '<button type="button" class="c-ch-b" data-k="chercher" aria-expanded="' + (qOpen ? "true" : "false") + '">Trouver un muscle</button>' +
      "</div>" +
      '<h1 class="c-t"><button type="button" class="dep" data-k="r" data-x="region" aria-haspopup="listbox" style="font-size:' + f.toFixed(1) + 'px">' + esc(t) + "</button></h1>" +
      '<nav class="c-regs" aria-label="Régions">' +
        A.Vue3D.REG.map(function(rg){ return '<button type="button" data-k="rg" data-rg="' + rg.id + '" aria-pressed="' + (rg.id === e.r) + '">' + esc(COURTS[rg.id] || rg.n) + "</button>"; }).join("") +
      "</nav>" +
      '<div class="c-q" ' + (qOpen ? "" : "hidden") + '><input type="search" placeholder="Nom d\'un muscle (ex. vaste latéral, dentelé, moyen fessier…)" autocomplete="off" aria-label="Trouver un muscle sur la planche"><div class="c-qr"></div></div>';
  }
  function rendreRes(inp, out){
    var t = U.plat(inp.value.trim());
    if (!t){ out.innerHTML = ""; return; }
    var mots = t.split(/\s+/).filter(Boolean);
    var res = A.D.muscles.filter(function(m){
      var s = U.plat(m.fr + " " + m.grp + " " + (m.la || "") + " " + (m.al || []).join(" "));
      return mots.every(function(w){ return s.indexOf(w) >= 0; });
    }).slice(0, 8);
    out.innerHTML = res.length ? res.map(function(m){
      return '<button type="button" data-k="jump" data-m="' + m.id + '"><b>' + esc(m.fr) + "</b><small>" + esc(m.grp) + "</small></button>";
    }).join("") : '<p class="petit" style="padding:8px 0">Aucun muscle trouvé.</p>';
  }
  ph.addEventListener("input", function(ev){
    if (ev.target.matches(".c-q input")) rendreRes(ev.target, U.$(".c-qr", ph));
  });
  ph.addEventListener("click", function(ev){
    var b = ev.target.closest("button"), v = V(); if (!b || !v) return; var e = v.etat, k = b.dataset.k;
    if (k === "tout") v.region("");
    else if (k === "rg") v.region(b.dataset.rg);
    else if (k === "v") v.vue(b.dataset.v);
    else if (k === "cote") v.vue(e.vue, e.cote === "L" ? "R" : "L");
    else if (k === "chercher"){
      qOpen = !qOpen;
      var box = U.$(".c-q", ph); if (box){ box.hidden = !qOpen; b.setAttribute("aria-expanded", qOpen ? "true" : "false"); if (qOpen){ var inp = U.$("input", box); if (inp) inp.focus(); } }
    }
    else if (k === "jump"){
      var mid = b.dataset.m; qOpen = false;
      var box2 = U.$(".c-q", ph); if (box2) box2.hidden = true;
      v.choisirId(mid);
    }
    else if (k === "r") U.deplier(b, A.Vue3D.REG.map(function(r){ return {t: r.id ? r.n : o.tout, v: r.id, actif: r.id === e.r}; }), function(c){ v.region(c.v); });
  });
  return dire;
}

function fiche(V, mort){ return function(id){ if (!U.M[id]) return; var deja = U.feuilleOuverte(); U.ficheMuscle(id, {sansVoile: true, cls: "sur3d", fin: function(){ if (!mort() && V()) V().lacher(); }}); if (!deja) setTimeout(function(){ if (!mort() && V()) V().recadrer(); }, 60); }; }
function base(V, mort, o){ return Object.assign({esc: esc, nom: nom, jour: U.jour(), feminin: U.femme(), reduit: U.calme(), urls: A.Scene.urls3d, ficheOuverte: function(){ return U.feuilleOuverte(); }, fermer: function(){ U.fermer(); }, fiche: fiche(V, mort)}, o); }

function telephone(W, H, fiche, noms, st, bas){
  var bas_et_large = st.vue !== "profil" && /^(tete_cou|epaule_bras)$/.test(st.r);
  var c = !noms ? 18 : bas_et_large ? W * .19 : st.r ? W * .27 : W * .215;
  return fiche ? {l: noms ? c : 18, r: noms ? c : 18, t: 138, b: H * .52 + 10, nl: 12, nr: 12, nt: 134, nb: H * .52 + 6} : {l: c, r: c, t: 146, b: bas, nl: 12, nr: 12, nt: 142, nb: bas - 4};
}

/* ---------- Planche 2D (seule vue anatomique, 8 régions + 7 couches) ---------- */
var etat2 = {c: 1, r: "", vue: "face", cote: "R", lbl: true, grp: true, precis: true}, mode = "lire", MODES = [["lire", "Lire"], ["cacher", "Cacher"], ["trouver", "Trouver"]];
function cible(id){ if (!id) return null; if (id === "torse" || id === "dos") return {r: "buste", v: id === "dos" ? "dos" : "face"}; if (A.Vue3D.REG.some(function(r){ return r.id === id; })) return {r: id}; var p = A.PLANCHES.filter(function(p){ return p.id === id; })[0]; return p ? {r: p.r, v: p.v} : null; }

A.PagePlanche = function(h, arg){
  var V, mort = false, jeu = null, dire, muscleCible = arg && U.M[arg] ? arg : null, c = muscleCible ? null : cible(arg), hote;
  if (c){ etat2.r = c.r; etat2.cote = "R"; if (c.v) etat2.vue = c.v; } else etat2.r = "";
  h.innerHTML = '<div class="p-corps p-planche"><div class="hote3d"></div><div class="c-tete"></div></div>';
  document.body.classList.add("plein-ecran"); hote = U.$(".hote3d", h);
  dire = entete(U.$(".c-tete", h), function(){ return V; }, {tout: "Vue d'ensemble"}); dire(etat2);
  function adresse(r){ var a = "planche" + (r ? "-" + U.lien(r) : ""); if (A.ici && A.ici() !== a){ try { history.replaceState(null, "", "#" + a); } catch (e){} if (A.icih) A.icih(a); } }
  V = A.Vue3D.monter(hote, base(function(){ return V; }, function(){ return mort; }, {plat: true, etat: Object.assign({plat: 1}, etat2),
    surEtat: function(e){ var ch = etat2.r !== e.r || etat2.vue !== e.vue || etat2.c !== e.c || etat2.precis !== e.precis; Object.assign(etat2, {c: e.c, r: e.r, vue: e.vue, cote: e.cote, grp: e.grp, precis: e.precis}); if (ch) jeu = null; dire(e); if (!mort && !muscleCible) adresse(e.r); },
    marges: function(W, H, st){ var o = U.feuilleOuverte(); if (U.tel()) return telephone(W, H, o, mode !== "trouver", st, st.sel != null || mode !== "lire" ? 248 : 204); return st.r ? {l: 250, r: o ? 480 : 250, t: 158, b: 142, nl: 180, nr: o ? 470 : 40, nt: 148, nb: 134} : {l: 168, r: o ? 470 : 24, t: 158, b: 140, nt: 148, nb: 132}; },
    pret: function(){ if (muscleCible && U.M[muscleCible]){ var idm = muscleCible; muscleCible = null; V.choisirId(idm); setTimeout(function(){ if (mort) return; U.ficheMuscle(idm, {sansVoile: true, cls: "sur3d", fin: function(){ if (!mort) V.lacher(); }}); V.recadrer(); }, 700); } },
    quiz: function(e, api){
      if (mode === "lire") return false; var n = e && (api && api.etiquette ? api.etiquette(e) : e.fr); if (!n) return false; var b = nomme(n);
      if (mode === "cacher"){ if (b && !b.classList.contains("vu")){ b.classList.add("vu"); return true; } return false; }
      if (!jeu || jeu.i >= jeu.l.length) return true; var q = jeu.l[jeu.i], bon = n === q; if (bon) jeu.ok++; var bq = nomme(q); if (bq){ bq.classList.add("vu", bon ? "juste" : "faux"); trait(q, bon ? "juste" : "faux"); } jeu.i++; demander(); return true; },
    surNom: function(b){ if (mode === "cacher" && !b.classList.contains("vu")){ b.classList.add("vu"); return true; } return mode === "trouver"; },
    surNoms: function(L){ if (mode !== "trouver") return; if (jeu && jeu.l.length){ jeu.l.slice(0, jeu.i).forEach(function(n){ var b = nomme(n); if (b) b.classList.add("vu"); }); return; } jeu = {l: L.map(function(x){ return x.nom; }).sort(function(){ return Math.random() - .5; }).slice(0, 12), i: 0, ok: 0}; demander(); },
    erreur: function(){ repli(hote); }
  }));
  function nomme(n){ return U.$$(".c3-noms button", h).filter(function(b){ return b.dataset.n === n; })[0]; }
  function trait(n, c){ U.$$(".c3-fil g", h).forEach(function(g){ if (g.getAttribute("data-n") === n) g.classList.add("vu", c); }); }
  var bas = U.$(".c3-bas", h), dit = U.el('<p class="c-dit" role="status" hidden></p>'), mo = U.el('<div class="mots c-modes" role="group" aria-label="Lecture" data-x="modes">' + MODES.map(function(m){ return '<button type="button" data-mode="' + m[0] + '">' + m[1] + "</button>"; }).join("") + "</div>");
  bas.insertBefore(dit, bas.firstChild); bas.appendChild(mo);
  function demander(){ dit.hidden = false; dit.innerHTML = jeu.i >= jeu.l.length ? "<b>" + jeu.ok + " sur " + jeu.l.length + '</b> <button type="button" class="ll" data-encore>Recommencer</button>' : "<small>" + (jeu.i + 1) + "/" + jeu.l.length + "</small> Où est : <b>" + esc(jeu.l[jeu.i]) + "</b> ?"; }
  function ui(){ hote.dataset.mode = mode; U.$$("[data-mode]", mo).forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.mode === mode ? "true" : "false"); }); dit.hidden = mode === "lire"; if (mode === "cacher") dit.innerHTML = "Toucher un muscle ou un trait pour dévoiler son nom."; if (mode === "trouver") dit.innerHTML = "…"; }
  mo.addEventListener("click", function(e){ var b = e.target.closest("[data-mode]"); if (!b || b.dataset.mode === mode) return; mode = b.dataset.mode; jeu = null; ui(); V.message(null); V.recadrer(); });
  dit.addEventListener("click", function(e){ if (e.target.closest("[data-encore]")){ jeu = null; V.retracer(); } });
  ui(); A.vueCorps = V;
  return {aller: function(a){ var idm = a && U.M[a] ? a : null; if (idm){ V.choisirId(idm); return; } var c2 = cible(a); V.region(c2 ? c2.r : ""); if (c2 && c2.v) V.vue(c2.v); }, detruire: function(){ mort = true; document.body.classList.remove("plein-ecran"); V.detruire(); A.vueCorps = null; }};
};
/* Alias de sécurité si un lien externe appelle PageCorps */
A.PageCorps = A.PagePlanche;

/* Repli sans WebGL2 : les planches déjà dessinées. */
function repli(hote){
  var R = [["face", "Face"], ["profil", "Profil"], ["dos", "Dos"]], s = U.suf();
  hote.classList.add("c-repli"); hote.innerHTML = '<div class="c-images">' + A.Vue3D.REG.map(function(r){ return "<h2>" + esc(r.id ? r.n : "Corps entier") + "</h2>" + R.map(function(v){ var id = (r.id || "corps") + "_" + v[0]; return '<figure><img src="img/planches/' + id + s + '.webp" alt="' + esc((r.id ? r.n : "Corps entier") + ", " + v[1]) + '" loading="lazy"></figure>'; }).join(""); }).join("") + "</div>";
}
})();
