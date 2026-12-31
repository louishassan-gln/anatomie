/* La Planche : le corps en grand, les commandes sous le pouce. Trois lignes et rien d'autre : la région (ou le muscle touché), le côté d'où l'on regarde,
   la couche. Tout le reste est replié sous « Plus ». Le dessin est dans vue.js. */
(function(){
"use strict";
var A = window.ATLAS, U = A.U, esc = U.esc;
var MODES = [["lire", "Non"], ["cacher", "Noms cachés"], ["trouver", "Quiz"]];
function nom(id){ var m = U.M[id]; return m ? {fr: m.fr, la: m.la} : A.D.os[id] ? {fr: A.D.os[id]} : null; }
/* Une région (« buste »), une ancienne planche (« torse_dos ») ou un muscle. */
function cible(id){ if (!id) return null; if (id === "torse" || id === "dos") return {r: "buste", v: id === "dos" ? "dos" : "face"}; if (A.Vue3D.REG.some(function(r){ return r.id === id; })) return {r: id}; var p = A.PLANCHES.filter(function(p){ return p.id === id; })[0]; return p ? {r: p.r, v: p.v} : null; }

/* Le choix des noms et des teintes est gardé d'une visite à l'autre. */
var gout = U.P.planche || {}, etat = {c: 1, r: "", vue: "face", cote: "R", lbl: gout.lbl !== false, precis: !!gout.precis, grp: !!gout.grp}, mode = "lire";
function garder(){ U.garder("planche", {lbl: etat.lbl, precis: etat.precis, grp: etat.grp}); }

A.PagePlanche = function(h, arg){
  var V, mort = false, jeu = null, muscle = arg && U.M[arg] ? arg : null, c = muscle ? null : cible(arg), sel = null, plus = false, regle, tel = U.tel();
  if (c){ etat.r = c.r; etat.cote = "R"; if (c.v) etat.vue = c.v; } else etat.r = ""; mode = "lire";
  h.innerHTML = '<div class="pl"><div class="hote3d"></div>' +
    '<div class="pl-ch" hidden><input type="search" placeholder="Nom d\'un muscle" autocomplete="off" aria-label="Chercher un muscle"><button type="button" class="pl-ch-x">Fermer</button><div class="pl-chr"></div></div>' +
    '<div class="pl-b">' +
      '<div class="pl-plus" id="pl-plus" hidden></div>' +
      '<div class="pl-l pl-reg" data-x="region"></div>' +
      '<div class="pl-l pl-vu"><div class="mots" role="group" aria-label="D\'où l\'on regarde" data-x="vues">' + A.Vue3D.VUES.map(function(v){ return '<button type="button" data-v="' + v[0] + '">' + v[1] + "</button>"; }).join("") + '</div><button type="button" class="pl-p" aria-expanded="false" aria-controls="pl-plus">Plus</button></div>' +
      '<div class="pl-l pl-co"><b aria-hidden="true"></b></div>' +
    "</div></div>";
  document.body.classList.add("plein-ecran");
  var q = function(s){ return U.$(s, h); }, hote = q(".hote3d"), eReg = q(".pl-reg"), ePlus = q(".pl-plus"), bPlus = q(".pl-p"), eCo = q(".pl-co"), ch = q(".pl-ch"), REG = A.Vue3D.REG, NC = A.Vue3D.NOMC;
  function rang(){ return Math.max(0, REG.findIndex(function(r){ return r.id === etat.r; })); }

  /* ---------- Première ligne : la région, le muscle touché ou la question ---------- */
  var glisse = false;
  function ligne1(){
    if (mode !== "lire"){ var fini = jeu && jeu.i >= jeu.l.length;
      eReg.innerHTML = '<p class="pl-q" role="status">' + (mode === "cacher" ? "Toucher un muscle pour voir son nom" : !jeu ? "…" : fini ? "<b>" + jeu.ok + " sur " + jeu.l.length + "</b>" : "<small>" + (jeu.i + 1) + "/" + jeu.l.length + "</small>Où est <b>" + esc(jeu.l[jeu.i]) + "</b> ?") + "</p>" + (fini ? '<button type="button" class="pl-a" data-a="encore">Refaire</button>' : "") + '<button type="button" class="pl-a" data-a="fin">Finir</button>'; return; }
    if (sel){ eReg.innerHTML = '<button type="button" class="pl-r" data-a="lacher" aria-label="Revenir à la région">‹</button><p class="pl-m" role="status"></p>' + (sel.fiche ? '<button type="button" class="pl-a pl-f" data-a="fiche" data-x="fiche">Fiche</button>' : ""); ajuster(q(".pl-m"), sel.nom, tel ? innerWidth - 48 - 44 - (sel.fiche ? 74 : 0) : 340); return; }
    var n = REG[rang()].n; eReg.innerHTML = '<div class="pl-ch-r"><button type="button" class="pl-n" data-a="liste" aria-haspopup="listbox">' + esc(n) + "</button></div>";
    var e = q(".pl-ch-r"); A.Curseur.chiffre(e, rang, function(i){ var L = REG.length, r = REG[(i % L + L) % L].id; if (r !== etat.r){ glisse = true; V.region(r); } }, tel ? 46 : 60, {prec: "Région précédente", suiv: "Région suivante"});
  }
  function ajuster(e, t, w){ var m = U.couper(t, w, 2, tel ? 26 : 32, 50); e.style.fontSize = Math.max(15, m.f).toFixed(1) + "px"; e.innerHTML = m.l.map(esc).join("<br>"); }
  eReg.addEventListener("pointerdown", function(){ glisse = false; });
  eReg.addEventListener("click", function(ev){
    var b = ev.target.closest("[data-a]"); if (!b || !V) return; var a = b.dataset.a;
    if (a === "liste"){ if (glisse){ glisse = false; return; } U.deplier(b, REG.map(function(r){ return {t: r.n, v: r.id, actif: r.id === etat.r}; }), function(c){ V.region(c.v); }); }
    else if (a === "lacher") V.vide(); else if (a === "fiche") ficheDe(sel.id); else if (a === "fin") jouer("lire"); else if (a === "encore"){ jeu = null; ligne1(); V.retracer(); }
  });

  /* ---------- Deuxième ligne : face, profil, dos, plus ---------- */
  q(".pl-vu").addEventListener("click", function(ev){
    var b = ev.target.closest("button"); if (!b || !V) return; if (b === bPlus){ ouvrir(!plus); return; }
    /* Un membre vu de profil : toucher encore change de côté. */
    if (b.dataset.v === etat.vue && etat.vue === "profil"){ V.vue("profil", etat.cote === "L" ? "R" : "L"); return; } V.vue(b.dataset.v);
  });

  /* ---------- Troisième ligne : la couche ---------- */
  regle = A.Curseur.regle(eCo, {min: 1, max: 7, pas: 1, val: etat.c, nom: "Couche, de la surface à l'os", bulle: "jamais", x: "couches", dire: function(v){ return NC[v - 1]; }, sur: function(v){ V.couche(v); }});

  /* ---------- Plus ---------- */
  function choix(t, k, L, v){ return '<div class="pl-o"><span>' + t + '</span><div class="mots" role="group" aria-label="' + t + '">' + L.map(function(x){ return '<button type="button" data-o="' + k + '" data-w="' + x[0] + '" aria-pressed="' + (x[0] === v) + '">' + x[1] + "</button>"; }).join("") + "</div></div>"; }
  function peindrePlus(){
    ePlus.innerHTML = '<button type="button" class="pl-o" data-o="chercher">Chercher un muscle</button>' +
      choix("Noms", "noms", [["non", "Aucun"], ["simple", "Courants"], ["exact", "Exacts"]], etat.lbl ? etat.precis ? "exact" : "simple" : "non") +
      choix("Teintes", "grp", [["0", "Ivoire"], ["1", "Par groupe"]], etat.grp ? "1" : "0") +
      (etat.r ? choix("Autour", "reste", [["0", "Coupé"], ["1", "Tout le corps"]], etat.reste ? "1" : "0") : "") + choix("Se tester", "mode", MODES, mode);
  }
  function ouvrir(v){ plus = v; if (v) peindrePlus(); ePlus.hidden = !v; bPlus.textContent = v ? "Fermer" : "Plus"; bPlus.setAttribute("aria-expanded", v ? "true" : "false"); }
  ePlus.addEventListener("click", function(ev){
    var b = ev.target.closest("[data-o]"); if (!b || !V) return; var o = b.dataset.o, w = b.dataset.w;
    if (o === "chercher"){ ouvrir(false); chercher(true); return; }
    if (o === "noms"){ etat.lbl = w !== "non"; if (etat.lbl) etat.precis = w === "exact"; V.legendes(etat.lbl, etat.precis); garder(); }
    else if (o === "grp"){ V.groupes(w === "1"); etat.grp = w === "1"; garder(); } else if (o === "reste") V.reste(w === "1"); else if (o === "mode"){ ouvrir(false); jouer(w); return; }
    peindrePlus();
  });

  /* ---------- Chercher ---------- */
  function chercher(v){ ch.hidden = !v; if (v){ var i = U.$("input", ch); i.value = ""; resultats(""); i.focus(); } }
  function resultats(t){
    var mots = U.plat(t.trim()).split(/\s+/).filter(Boolean), L = !mots.length ? [] : A.D.muscles.filter(function(m){ var s = U.plat(m.fr + " " + m.grp + " " + (m.la || "") + " " + (m.al || []).join(" ")); return mots.every(function(w){ return s.indexOf(w) >= 0; }); }).slice(0, 6);
    U.$(".pl-chr", ch).innerHTML = L.length ? L.map(function(m){ return '<button type="button" data-m="' + m.id + '"><b>' + esc(m.fr) + "</b><small>" + esc(m.grp) + "</small></button>"; }).join("") : mots.length ? "<p>Aucun muscle à ce nom.</p>" : "";
  }
  ch.addEventListener("input", function(ev){ resultats(ev.target.value); });
  ch.addEventListener("keydown", function(ev){ if (ev.key === "Escape") chercher(false); else if (ev.key === "Enter"){ var b = U.$("[data-m]", ch); if (b) b.click(); } });
  ch.addEventListener("click", function(ev){ var b = ev.target.closest("[data-m]"); if (b){ chercher(false); if (V) V.choisirId(b.dataset.m); } else if (ev.target.closest(".pl-ch-x")) chercher(false); });

  /* ---------- Se tester ---------- */
  function jouer(m){ if (m === mode) return; mode = m; jeu = null; hote.dataset.mode = m; if (m !== "lire" && !etat.lbl){ etat.lbl = true; V.legendes(true); } if (sel) V.lacher(); ligne1(); V.recadrer(); }
  function nomme(n){ return U.$$(".c3-noms button", h).filter(function(b){ return b.dataset.n === n; })[0]; }
  function trait(n, c){ U.$$(".c3-fil g", h).forEach(function(g){ if (g.getAttribute("data-n") === n) g.classList.add("vu", c); }); }

  /* ---------- La vue ---------- */
  function ficheDe(id){ if (!U.M[id]) return; var deja = U.feuilleOuverte(); U.ficheMuscle(id, {sansVoile: true, cls: "sur3d", fin: function(){ if (!mort && V) V.recadrer(); }}); if (!deja) setTimeout(function(){ if (!mort && V) V.recadrer(); }, 60); }
  function adresse(r){ var a = "planche" + (r ? "-" + U.lien(r) : ""); if (A.ici && A.ici() !== a){ try { history.replaceState(null, "", "#" + a); } catch (e){} if (A.icih) A.icih(a); } }
  function suivre(e){
    var ch0 = etat.r !== e.r || etat.vue !== e.vue || etat.c !== e.c; ["c", "r", "vue", "cote", "grp", "precis", "lbl", "reste"].forEach(function(k){ etat[k] = e[k]; }); if (ch0) jeu = null;
    U.$$("[data-v]", h).forEach(function(b){ var on = b.dataset.v === e.vue; b.setAttribute("aria-pressed", on ? "true" : "false"); }); if (regle.val() !== e.c) regle.val(e.c); eCo.firstChild.textContent = NC[e.c - 1];
    var n = q(".pl-n"); if (n && mode === "lire" && !sel) n.textContent = REG[rang()].n; else ligne1(); if (plus) peindrePlus(); if (!mort && !muscle) adresse(e.r);
  }
  function marges(W, H, st){
    var o = U.feuilleOuverte(), pied = hote.getBoundingClientRect().bottom - innerHeight * .5, dock = H - (q(".pl-b").getBoundingClientRect().top - hote.getBoundingClientRect().top) + (plus ? -ePlus.offsetHeight : 0), ht = 20;
    if (W < 760){
      var n = st.lbl && mode !== "trouver", large = st.vue !== "profil" && /^(tete_cou|epaule_bras)$/.test(st.r), c = !n ? 18 : large ? W * .20 : st.r ? W * .25 : W * .23;
      return o ? {l: 18, r: 18, t: ht + 8, b: pied + 14, nl: 12, nr: 12, nt: 54, nb: pied + 8} : {l: c, r: c, t: ht + 26, b: dock + 14, nl: 14, nr: 14, nt: 58, nb: dock + 6};
    }
    return st.r ? {l: 250, r: o ? 640 : 250, t: 44, b: dock + 24, nl: 60, nr: o ? 500 : 60, nt: 40, nb: dock + 12} : {l: 48, r: o ? 500 : 48, t: 44, b: dock + 24, nt: 40, nb: dock + 12};
  }
  function creer(){
    V = A.Vue3D.monter(hote, {esc: esc, nom: nom, jour: U.jour(), feminin: U.femme(), reduit: U.calme(), urls: A.Scene.urls3d, etat: Object.assign({}, etat, {reste: false}), marges: marges, surEtat: suivre,
      surMuscle: function(e, n){ sel = e ? {nom: n, id: e.a || "", fiche: !!(e.a && e.c === 1 && U.M[e.a])} : null; if (mode === "lire") ligne1(); },
      fiche: ficheDe, ficheOuverte: function(){ return U.feuilleOuverte(); }, fermer: function(){ U.fermer(); },
      pret: function(){ if (muscle){ var m = muscle; muscle = null; V.choisirId(m); } },
      quiz: function(e, api){
        if (mode === "lire") return false; var n = e && api.etiquette(e); if (!n) return mode === "trouver"; var b = nomme(n);
        if (mode === "cacher"){ if (b) b.classList.add("vu"); return true; }
        if (!jeu || jeu.i >= jeu.l.length) return true; var x = jeu.l[jeu.i], bon = n === x, bq = nomme(x); if (bon) jeu.ok++; if (bq){ bq.classList.add("vu", bon ? "juste" : "faux"); trait(x, bon ? "juste" : "faux"); } jeu.i++; ligne1(); return true; },
      surNom: function(b){ if (mode === "cacher"){ b.classList.add("vu"); return true; } return mode === "trouver"; },
      surNoms: function(L){ if (mode !== "trouver") return; if (jeu){ jeu.l.slice(0, jeu.i).forEach(function(n){ var b = nomme(n); if (b) b.classList.add("vu"); }); return; } jeu = {l: L.map(function(x){ return x.nom; }).sort(function(){ return Math.random() - .5; }).slice(0, 10), i: 0, ok: 0}; ligne1(); },
      erreur: function(){ repli(h); }
    });
  }
  ligne1(); creer(); A.vueCorps = V;
  return {aller: function(a){ if (a && U.M[a]){ V.choisirId(a); return; } var c2 = cible(a); V.region(c2 ? c2.r : ""); if (c2 && c2.v) V.vue(c2.v); }, detruire: function(){ mort = true; document.body.classList.remove("plein-ecran"); V.detruire(); A.vueCorps = null; }};
};
/* Anciens liens. */
A.PageCorps = A.PagePlanches = A.PagePlanche;

/* Sans WebGL 2 : les mêmes régions, déjà dessinées. */
function repli(h){
  document.body.classList.remove("plein-ecran");
  h.innerHTML = '<div class="pl-images">' + A.Vue3D.REG.map(function(r){ return "<h2>" + esc(r.n) + "</h2>" + A.Vue3D.VUES.map(function(v){ return '<figure><img src="img/planches/' + (r.id || "ensemble") + "-" + v[0] + U.suf() + '.webp" alt="' + esc(r.n + ", " + v[1].toLowerCase()) + '" width="800" height="1000" loading="lazy" decoding="async"></figure>'; }).join(""); }).join("") + "</div>";
}
})();
