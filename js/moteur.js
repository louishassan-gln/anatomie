/* Corps 3D : moteur d'affichage WebGL2, sans dépendance (version 5 : doigts, accessoires, couche fantôme).
   Modèle : BodyParts3D (© The Database Center for Life Science, CC BY 4.0), lissé, allégé et préparé par tools/3d
   (646 pièces, 7 couches, 19 segments de pose). Toutes les pièces sont dans un seul tampon ; l'état de chaque pièce
   (présence, mise en avant, estompage, couleur) est lu dans une petite texture.
   Rendu : scène multi-échantillonnée (couleur + auxiliaire : normale, identité), composition (fond de studio, ombres de
   contact, contours d'encre, fondu enchaîné avec l'état précédent), puis anticrénelage. */
(function(){
"use strict";
var A = window.ATLAS = window.ATLAS || {};

/* ---------- Maths ---------- */
function ident(o){ o.fill(0); o[0] = o[5] = o[10] = o[15] = 1; return o; }
function mul(o, a, b){
  var t = mul.t;
  for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) t[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  o.set(t); return o;
}
mul.t = new Float32Array(16);
function persp(o, fovy, asp, n, f, sx, sy){ var t = 1 / Math.tan(fovy / 2); o.fill(0); o[0] = t / asp; o[5] = t; o[8] = -sx; o[9] = -sy; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; }
function lookAt(o, e, c){
  var zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
  var xx = zz, xy = 0, xz = -zx; l = Math.hypot(xx, xz) || 1; xx /= l; xz /= l;           /* x = up(0,1,0) × z */
  var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  o[0] = xx; o[1] = yx; o[2] = zx; o[3] = 0; o[4] = xy; o[5] = yy; o[6] = zy; o[7] = 0; o[8] = xz; o[9] = yz; o[10] = zz; o[11] = 0;
  o[12] = -(xx * e[0] + xy * e[1] + xz * e[2]); o[13] = -(yx * e[0] + yy * e[1] + yz * e[2]); o[14] = -(zx * e[0] + zy * e[1] + zz * e[2]); o[15] = 1; return o;
}
function qAxe(x, y, z, deg){ var a = deg * Math.PI / 360, s = Math.sin(a); return [x * s, y * s, z * s, Math.cos(a)]; }
function qMul(a, b){ return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
function qSlerp(a, b, t){
  var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = d < 0 ? -1 : 1; d = Math.abs(d);
  var k0 = 1 - t, k1 = t; if (d < 0.9995){ var th = Math.acos(d), sn = Math.sin(th); k0 = Math.sin((1 - t) * th) / sn; k1 = Math.sin(t * th) / sn; }
  var o = [a[0] * k0 + b[0] * k1 * s, a[1] * k0 + b[1] * k1 * s, a[2] * k0 + b[2] * k1 * s, a[3] * k0 + b[3] * k1 * s], l = Math.hypot(o[0], o[1], o[2], o[3]) || 1; return [o[0] / l, o[1] / l, o[2] / l, o[3] / l];
}
/* Matrice « rotation q autour du pivot p, puis translation t ». */
function mPivot(o, q, p, t){
  var x = q[0], y = q[1], z = q[2], w = q[3];
  o[0] = 1 - 2 * (y * y + z * z); o[1] = 2 * (x * y + z * w); o[2] = 2 * (x * z - y * w); o[3] = 0;
  o[4] = 2 * (x * y - z * w); o[5] = 1 - 2 * (x * x + z * z); o[6] = 2 * (y * z + x * w); o[7] = 0;
  o[8] = 2 * (x * z + y * w); o[9] = 2 * (y * z - x * w); o[10] = 1 - 2 * (x * x + y * y); o[11] = 0;
  o[12] = p[0] - (o[0] * p[0] + o[4] * p[1] + o[8] * p[2]) + (t ? t[0] : 0);
  o[13] = p[1] - (o[1] * p[0] + o[5] * p[1] + o[9] * p[2]) + (t ? t[1] : 0);
  o[14] = p[2] - (o[2] * p[0] + o[6] * p[1] + o[10] * p[2]) + (t ? t[2] : 0); o[15] = 1; return o;
}
function ease(t){ return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
function easeOut(t){ t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - Math.pow(1 - t, 3); }
function hex(c){ c = String(c).replace("#", ""); if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]; var n = parseInt(c, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }

/* ---------- Chargement du fichier (gzip) ---------- */
/* Page ouverte depuis un fichier (file:) : le navigateur y interdit fetch. Le même contenu existe en .js, chargé par
   une balise script (il pose une chaîne base64 dans window.__ANAT_C3D). */
function lireScript(url){
  return new Promise(function(ok, ko){
    var sc = document.createElement("script"); sc.src = url; sc.async = true;
    sc.onload = function(){ var b = window.__ANAT_C3D; window.__ANAT_C3D = null; sc.remove(); if (!b){ ko(new Error("vide")); return; } var bin = atob(b), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); ok(u.buffer); };
    sc.onerror = function(){ sc.remove(); ko(new Error("script")); };
    document.head.appendChild(sc);
  });
}
function charger(url){
  var lu = /\.js$/.test(url) ? lireScript(url) : fetch(url).then(function(r){ if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); });
  return lu.then(function(buf){
    var u = new Uint8Array(buf);
    if (u[0] === 0x1f && u[1] === 0x8b){
      if (typeof DecompressionStream !== "function") throw new Error("gzip");
      return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    }
    return buf;
  }).then(lireModele);
}
function lireModele(buf){
    var dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x44334e41) throw new Error("format");
    var jl = dv.getUint32(8, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 12, jl)));
    var vb = new Uint8Array(buf, 12 + jl, meta.nv * 16), ir = new Uint16Array(buf.slice(12 + jl + meta.nv * 16, 12 + jl + meta.nv * 16 + meta.ni * 2));
    /* Indices absolus sur 32 bits. */
    var ib = new Uint32Array(meta.ni);
    meta.els.forEach(function(e){ var v0 = e.v[0], a = e.i[0], b = a + e.i[1]; for (var k = a; k < b; k++) ib[k] = ir[k] + v0; });
    return {meta: meta, vb: vb, ib: ib};
}

/* ---------- Programmes ---------- */
var VS = [
"#version 300 es",
"precision highp float;",
"layout(location=0) in vec3 aPos; layout(location=1) in float aId; layout(location=2) in vec4 aNT; layout(location=3) in vec2 aBone; layout(location=4) in vec2 aWT; layout(location=5) in vec2 aFil;",
"uniform mat4 uVP, uV, uB[25]; uniform vec3 uMin; uniform float uExt; uniform sampler2D uState; uniform highp sampler2D uFr; uniform vec4 uEco;",
"#ifdef COUPE",
"uniform int uGrp[25]; out vec4 vG;",
"#endif",
"out vec3 vN, vL, vVP, vT, vB, vW, vNw; out vec4 vS; out vec2 vTT, vFil; flat out float vId;",
"void main(){",
"  int id = int(aId + .5); vec4 st = texelFetch(uState, ivec2(id, 0), 0);",
"  if (st.r < .5){ gl_Position = vec4(2., 2., 2., 1.); return; }",
"  vec3 p = aPos * uExt + uMin;",
"  /* Apparition : la pièce surgit à 80 % de sa taille, autour de son centre, et se pose. */",
"  if (st.a < .999){ vec3 cc = texelFetch(uFr, ivec2(id, 2), 0).xyz; p = cc + (p - cc) * (.8 + .2 * st.a); }",
"  if (uEco.x > 4. && uEco.x < 6.5){ float cd = floor(texelFetch(uState, ivec2(id, 1), 0).r * 255. + .5); p += aNT.xyz * (abs(cd - uEco.w) < 1.5 ? .0072 : cd > 200. ? 0. : .0022); }",
"  mat4 m = uB[int(aBone.x + .5)] * aWT.x + uB[int(aBone.y + .5)] * (1. - aWT.x);",
"  vec4 wp = m * vec4(p, 1.); vL = p; vW = wp.xyz; vNw = mat3(m) * aNT.xyz; vN = mat3(uV) * vNw; vVP = (uV * wp).xyz; vT = mat3(uV) * (mat3(m) * texelFetch(uFr, ivec2(id, 0), 0).xyz); vB = mat3(uV) * (mat3(m) * texelFetch(uFr, ivec2(id, 1), 0).xyz);",
"#ifdef COUPE",
"  { vec4 g = vec4(0.); int a = uGrp[int(aBone.x + .5)], b = uGrp[int(aBone.y + .5)]; if (a > 0) g[a - 1] += aWT.x; if (b > 0) g[b - 1] += 1. - aWT.x; vG = g; }",
"#endif",
"  vFil = aFil; vS = st; vTT = vec2(aNT.w, aWT.y); vId = aId; gl_Position = uVP * wp;",
"}"].join("\n");

/* Scène, rendu « peint » (direction ATLAS, inspirée de l'animation 3D peinte) : la forme est modelée par une rampe de
   tons peints (ombre froide et violacée, ton, lumière chaude), dont la limite d'ombre est cassée par des touches de
   pinceau qui suivent les fibres du muscle ; translucidité rouge à la limite de l'ombre, lumière renvoyée par le sol,
   débouchage froid, deux contre-jours colorés. Les touches sont fixées au corps (position au repos) : elles ne glissent
   pas quand il bouge, et s'effacent avant de devenir plus fines que deux pixels (aucun moiré, même détail à toute
   distance). Les lumières viennent de l'éclairage de la vue (uLk, uLf, uLr1, uLr2, repère de la caméra).
   Sorties : couleur (alpha = présence dans la zone cadrée) et auxiliaire (normale, mise en avant, identité). */
var FS = [
"#version 300 es",
"precision highp float;",
"in vec3 vN, vL, vVP, vT, vB, vW, vNw; in vec4 vS; in vec2 vTT, vFil; flat in float vId;",
"uniform vec4 uEco; uniform vec3 uEcoA, uEcoB;",
"uniform sampler2D uState; uniform vec3 uTendon, uSel, uShade, uCore, uRimC, uSpecC, uPaper; uniform vec4 uFx, uKey, uLux, uTint; uniform highp sampler2D uFr; uniform float uFib, uPick, uPickTd; ",
"uniform vec3 uLk, uLf, uLr1, uLr2, uLiC, uSssC, uFillC, uRim1C, uRim2C, uOmbreC, uInkF; uniform vec4 uPaint, uBr; uniform float uPxS;",
"uniform vec3 uKeyI, uFillI, uSkyI, uGndI, uRimI, uShLift; uniform vec4 uLum; uniform highp sampler2DShadow uSh; uniform mat4 uLVP; uniform vec4 uShP;",
"/* Coupes nettes : chaque plan (au repos, uCp : normale vers ce qu'on garde, position) tranche les groupes de son masque (uCm :",
"   1 tronc, 2 et 4 bras, 8 et 16 jambes). Une face arrière vue à travers la coupe est peinte à plat : c'est la face de coupe. */",
"#ifdef COUPE",
"in vec4 vG; uniform int uCn, uCm[12]; uniform float uCs[12]; uniform vec4 uCp[12], uCv[12], uCc[12]; uniform float uCo;",
"int coupeDe(){",
"  int g = 1; float m = .5; for (int i = 0; i < 4; i++) if (vG[i] > m){ m = vG[i]; g = 2 << i; }",
"  for (int i = 0; i < uCn; i++) if ((uCm[i] & g) != 0 && !(g == 1 && uCs[i] * vL.x < 0.) && dot(uCp[i].xyz, vL) < uCp[i].w) discard;",
"  if (gl_FrontFacing) return -1;",
"  vec3 o = uCo > .5 ? vec3(vVP.xy, 0.) : vec3(0.); int k = -1; float tm = 0.;",
"  for (int i = 0; i < uCn; i++){ float a = dot(uCv[i].xyz, o) - uCv[i].w, b = dot(uCv[i].xyz, vVP) - uCv[i].w; if (a >= 0. || b < -.004) continue; float t = min(1., a / (a - max(b, 0.) - 1e-6)); vec3 q = o + (vVP - o) * t; if (t > tm && distance(q, uCc[i].xyz) < uCc[i].w){ tm = t; k = i; } }",
"  return k;",
"}",
"#endif",
"layout(location=0) out vec4 oCol; layout(location=1) out vec4 oAux;",
"float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }",
"float n2(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); float a = i.x + i.y * 57.; return mix(mix(h1(a), h1(a + 1.), f.x), mix(h1(a + 57.), h1(a + 58.), f.x), f.y); }",
"float bande(float x, float e){ float w = max(fwidth(x) * 1.2, .012); return smoothstep(e - w, e + w, x); }",
"vec3 lin3(vec3 c){ return c * (c * (c * .305306 + .682171) + .012522); }",
"/* Courbe filmique (ACES, ajustement de Narkowicz) : hautes lumières qui s'arrondissent, noirs profonds, rouges riches. */",
"vec3 filmique(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }",
"/* Ombre portée de la clé : carte d'ombre vue de la lumière, filtrée (3 × 3 échantillons comparés, bilinéaires) ; aucun",
"   bruit, bord doux et régulier. uShP : x = décalage le long de la normale (m), y = biais de profondeur, z = taille d'un",
"   texel (0 à 1), w = 1 si la carte est valide. */",
"float ombrePortee(vec3 w, vec3 nw, float ndl){",
"  if (uShP.w < .5) return 1.;",
"  vec4 l = uLVP * vec4(w + nw * uShP.x * (1.5 - ndl), 1.); vec3 c = l.xyz / l.w * .5 + .5;",
"  if (c.x <= 0. || c.x >= 1. || c.y <= 0. || c.y >= 1. || c.z >= 1.) return 1.;",
"  float z = c.z - uShP.y, s = 0., ja = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) * 6.2831853;",
"  for (int i = 0; i < 16; i++){ float a = float(i) * 2.39996 + ja, r = sqrt((float(i) + .5) / 16.) * uShP.z * 2.1; s += texture(uSh, vec3(c.xy + vec2(cos(a), sin(a)) * r, z)); }",
"  return s / 16.;",
"}",
"/* Ombre douce : seize échantillons en spirale au repos (six en rotation rapide), rayon constant en mètres sur le corps. */",
"uniform float uShR, uRapide;",
"float ombreDouce(vec3 w, vec3 nw, float ndl){",
"  if (uShP.w < .5) return 1.;",
"  vec4 l = uLVP * vec4(w + nw * uShP.x * (1.8 - ndl), 1.); vec3 c = l.xyz / l.w * .5 + .5;",
"  if (c.x <= 0. || c.x >= 1. || c.y <= 0. || c.y >= 1. || c.z >= 1.) return 1.;",
"  float z = c.z - uShP.y, s = 0.;",
"  if (uRapide > .5){",
"    for (int i = 0; i < 6; i++){ float a = float(i) * 2.39996, r = sqrt((float(i) + .5) / 6.); s += texture(uSh, vec3(c.xy + vec2(cos(a), sin(a)) * r * uShR, z)); }",
"    return s / 6.;",
"  }",
"  for (int i = 0; i < 16; i++){ float a = float(i) * 2.39996, r = sqrt((float(i) + .5) / 16.); s += texture(uSh, vec3(c.xy + vec2(cos(a), sin(a)) * r * uShR, z)); }",
"  return s / 16.;",
"}",
"void main(){",
"  float fade = 1.; int id = int(vId + .5), cap = -1; vec3 capN = vec3(0., 0., 1.);",
"#ifdef COUPE",
"  cap = coupeDe(); if (cap >= 0) capN = -uCv[cap].xyz;",
"  if (cap >= 0 && uPick > .5 && uEco.w < -.5){ oCol = vec4(1., 1., .3, 1.); oAux = vec4(0.); return; }",
"  if (cap >= 0 && uPick < .5 && uEco.x > 4.){ bool surf = uEco.x > 7.5 ? uEco.z < .5 : uEco.x > 6.5; float cd = floor(texelFetch(uState, ivec2(id, 1), 0).r * 255. + .5), cc = surf ? COUPE_C : cd > 81.5 && cd < 100. ? 115. : cd > 73.5 && cd < 82. ? 114. : 112. + mod(float(id), 2.); if (cd < .5) discard; oCol = uEco.x > 7.5 ? vec4(.5 + .5 * max(.62, dot(capN, uLk)), 1., 0., .8) : vec4(.5 / 64., 1., 0., 1.); oAux = vec4(cc / 255., uEco.x > 7.5 ? 0. : .90, float(((surf ? cap : id) * 37 + 11) & 255) / 255., 1.); return; }",
"#endif",
"  if (uPick > .5){ vec3 Np = normalize(vN); if (!gl_FrontFacing) Np = -Np; oCol = vec4(float(id & 255) / 255., float(id >> 8) / 255., (uPickTd > .5 && vTT.y > .5) ? .6 : 1., 1.); oAux = vec4(Np * .5 + .5, 1.); return; }",
"  /* Cinéma : la lumière est mesurée ici (clé, ombre portée douce, contre-jour, débouchage), elle est mise en tons par FVC. */",
"  if (uEco.x > 7.5){ float cd = floor(texelFetch(uState, ivec2(id, 1), 0).r * 255. + .5); if (cd < .5 || fade < .5) discard; if (abs(cd - uEco.y) < 1.5){ float y = clamp((vL.y - .985) / .285, 0., .999); cd = 104. + floor(y * 4.) * 2. + (cd - uEco.y); } if (uEco.z > .5 && vTT.y > .55 && cd < 60.5) cd = 61. + mod(cd, 12.);",
"    vec3 Ns = normalize(vN), Vc = normalize(-vVP); if (!gl_FrontFacing) Ns = -Ns; float nl = dot(Ns, uLk), nv = max(dot(Ns, Vc), 0.);",
"    float rim = pow(1. - nv, 2.2) * smoothstep(.02, .55, dot(Ns, uLr1)), sp = pow(max(dot(Ns, normalize(uLk + Vc)), 0.), 34.);",
"    oCol = vec4(nl * .5 + .5, ombreDouce(vW, normalize(vNw), clamp(nl, 0., 1.)), rim, dot(Ns, uLf) * .5 + .5); float su = 1.; if (uEco.z < .5 && cd < 3.5 && cd > 1.5 && vTT.y > .05){ float q = abs(vTT.y - .498), lq = max(fwidth(vTT.y), 1e-5); su = 1. - (1. - smoothstep(lq * .5, lq * 1.4 + .022, q)) * smoothstep(1.61, 1.645, vL.y); } oAux = vec4(cd / 255., sp, float((id * 37) & 255) / 255., su); return; }",
"  if (uEco.x > 6.5){ float cd = floor(texelFetch(uState, ivec2(id, 1), 0).r * 255. + .5); if (cd < .5) discard; vec3 Ns = normalize(vN), Vc = normalize(-vVP); if (!gl_FrontFacing) Ns = -Ns; float cl = dot(Ns, uLk), so = smoothstep(.18, .76, ombrePortee(vW, normalize(vNw), clamp(cl, 0., 1.))), rm = pow(1. - max(dot(Ns, Vc), 0.), 2.6) * smoothstep(.05, .55, dot(Ns, uLr1)); oCol = vec4((vTT.x * 127. + .5) / 64., so, vTT.y, rm); oAux = vec4(cd / 255., clamp(.5 + cl * .5, 0., 1.), float((id * 37) & 255) / 255., 1.); return; }",
"  if (uEco.x > 4.){ float cd = floor(texelFetch(uState, ivec2(id, 1), 0).r * 255. + .5); if (cd < .5 || fade < .5) discard; if (abs(cd - uEco.y) < 1.5){ float y = clamp((vL.y - .985) / .285, 0., .999); cd = 104. + floor(y * 4.) * 2. + (cd - uEco.y); } vec3 Ns = normalize(vN); if (!gl_FrontFacing) Ns = -Ns; oCol = vec4(1.); if (uEco.x > 5.5 && vTT.y > .55 && cd < 60.5) cd = 61. + mod(cd, 12.); oAux = vec4(cd / 255., clamp(.5 + (dot(Ns, uLk) - uEco.z) * (uEco.x > 5.5 ? .5 : 2.5), 0., 1.), 0., 1.); return; }",
"  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;",
"  vec4 cb = texelFetch(uState, ivec2(id, 1), 0); vec3 base = cb.rgb; float ty = cb.a, hl = vS.g, dim = vS.b, mus = step(.9, ty);",
"  float aux = .02 + .98 * fract(float(id) * .61803);",
"  if (uFx.z > .5){ oCol = vec4(mix(uPaper, uSel, hl * .9), fade); oAux = vec4(N.xy * .5 + .5, hl, aux); return; }",
"  float td = vTT.y * uFx.y * mus;",
"  base = mix(base, uTendon, td);",
"  vec4 f0 = texelFetch(uFr, ivec2(id, 0), 0), f1 = texelFetch(uFr, ivec2(id, 1), 0), f2 = texelFetch(uFr, ivec2(id, 2), 0);",
"  bool fibre = mus > .5 && f2.w > .5;",
"  vec3 dd = vL - f2.xyz;",
"  float tCoeur = 0.;",
"  vec3 col;",
"  if (uPaint.x > 0.){",
"    /* Rendu cinématique, en lumière linéaire puis courbe filmique : une clé franche liée à la caméra (avec son ombre",
"       portée douce), un débouchage froid léger, une ambiance ciel / sol qui garde la forme lisible dans l'ombre, un",
"       seul contre-jour net. Muscle satiné (reflet anisotrope étiré en travers des fibres), tendons et os ivoire mats.",
"       Ni bruit, ni lueur sur la limite d'ombre. */",
"    vec3 V = normalize(-vVP), N0 = N; float nv0 = max(dot(N0, V), 0.);",
"    vec3 alb = lin3(clamp(base, 0., 1.));",
"    /* Fibres stylisées : une ondulation lisse (sinus) le long de chaque muscle incline à peine la normale ; faisceaux",
"       larges (au moins 7 mm, 12 à 24 points à l'écran, octaves fondues), pleins au ventre, nuls aux tendons, effacés",
"       en plan large et sur les bords rasants. Elles se lisent surtout dans le reflet satiné. */",
"    float ventre = smoothstep(.04, .5, 1. - abs(2. * vTT.x - 1.)) * (1. - smoothstep(.05, .5, vTT.y));",
"    float g0 = dot(dd, f1.xyz) / max(f0.w, 1e-4), fw0 = max(fwidth(g0), 1e-6) * uPxS;",
"    float Lo = max(0., log2(fw0 * 24.)), Li = floor(Lo), tt = Lo - Li, k1 = exp2(-Li);",
"    float ph = 6.2831853 * g0 * k1, pte = mix(cos(ph), cos(ph * .5), tt), crete = mix(sin(ph), sin(ph * .5), tt);",
"    float relief = (fibre ? 1. : 0.) * uFib * ventre * (1. - smoothstep(1.4, 2.4, Lo)) * smoothstep(.05, .35, nv0);",
"    vec3 Bv = vB - N0 * dot(N0, vB); float bl = length(Bv);",
"    vec3 Nf = bl > 1e-4 ? normalize(N0 - Bv / bl * pte * .13 * relief) : N0;",
"    float vernis = 0.;",
"    if (uEco.x > 0. && fibre){",
"      /* Écorché : faisceaux de quelques millimètres qui convergent vers les tendons, sillons sombres, cloisons ivoire, chacun son ton. */",
"      float id7 = float(id) * 7., s0 = vFil.x / uEco.y, tl = vTT.x;",
"      /* Largeur irrégulière : la coordonnée est déformée doucement, en travers et en long. */",
"      float s = s0 + (n2(vec2(s0 * .22 + id7, tl * 2.2)) - .5) * 3.2 + (n2(vec2(s0 * .7 + id7, tl * 7.)) - .5) * .9;",
"      float fs = max(length(vec2(dFdx(vFil.x), dFdy(vFil.x))) / uEco.y * uPxS, 1e-5), k0 = 1. - smoothstep(.22, .62, fs), k1 = 1. - smoothstep(.07, .19, fs);",
"      float ce = floor(s), fr1 = s - ce, r0 = h1(ce + id7), x1 = fr1 * 2. - 1.;",
"      /* Un sillon s'interrompt, s'ouvre et se referme le long du faisceau. */",
"      float ouv = smoothstep(.25, .75, n2(vec2((fr1 < .5 ? ce : ce + 1.) * 3.7 + id7, tl * 11.)));",
"      float sil = mix(1., smoothstep(-fs * .7, .13 + .16 * ouv + fs * .9, min(fr1, 1. - fr1)), .35 + .65 * ouv);",
"      float s2 = s * 3.3 + (n2(vec2(s * 1.7, tl * 24.)) - .5) * 1.2, ce2 = floor(s2), fr2 = s2 - ce2, x2 = fr2 * 2. - 1., sil2 = smoothstep(-fs * 2.6, .32 + fs * 3.4, min(fr2, 1. - fr2));",
"      float pal = n2(vec2(s * .16 + id7, tl * 1.7)), clo = smoothstep(.22, .04, min(fr1, 1. - fr1)) * step(.80, h1((fr1 < .5 ? ce : ce + 1.) * 5.3 + id7));",
"      vec3 dx = dFdx(vVP), dy = dFdy(vVP), ra = cross(dy, N0), rb = cross(N0, dx);",
"      vec3 gs = (dFdx(vFil.x) * ra + dFdy(vFil.x) * rb) * sign(dot(dx, ra)); vec3 gn = cross(N0, vT); gn = normalize(gn + 1e-5) * (dot(gs, gn) < 0. ? -1. : 1.);",
"      float tdb = smoothstep(.16, .50, vTT.y + (r0 - .5) * .38 * k0 + (h1(ce2 + id7) - .5) * .12 * k1);",
"      float pen = (x1 * smoothstep(1., .55 - fs * .5, abs(x1)) * k0 * (.55 + .45 * ouv) + x2 * .34 * k1) * uEco.z;",
"      Nf = normalize(N0 + gn * pen * mix(1., .4, tdb) * smoothstep(.02, .3, nv0) * .58);",
"      vec3 ch = mix(uEcoB, uEcoA, clamp(.18 + pal * .62 + (r0 - .5) * .42 * k0 + (h1(ce2 * 1.3 + id7) - .5) * .22 * k1 + (n2(vec2(tl * 14. + id7, s * .6)) - .5) * .22, 0., 1.));",
"      ch = mix(ch, ch * vec3(.36, .22, .20), (1. - sil) * k0 * .92); ch *= mix(1., mix(.80, 1.05, sil2), k1);",
"      ch = mix(ch, uTendon * .80, clo * .62 * k0);",
"      vec3 iv = uTendon * mix(1., mix(.70, 1.03, sil), k0 * .7) * mix(1., mix(.88, 1.03, sil2), k1);",
"      /* Teinte d'état : gris = même chair, plus ou moins éclairée ; couleur franche = la chair prend cette couleur. */",
"      vec3 et = cb.rgb; float sat = smoothstep(.10, .26, max(et.r, max(et.g, et.b)) - min(et.r, min(et.g, et.b))), le = dot(ch, vec3(.5, .4, .1));",
"      ch = mix(ch * et * 2., et * clamp(le * 2.5, .1, 1.5), sat); iv *= mix(dot(et, vec3(.667)), .92, sat);",
"      base = mix(ch, iv, tdb); td = tdb;",
"      alb = lin3(clamp(base, 0., 1.)); vernis = uEco.x * (1. - tdb * .6) * clamp(dot(et, vec3(.667)), .12, 1.);",
"    }",
"    float ndl0 = dot(N0, uLk), ndl = dot(Nf, uLk);",
"    float sh = ombrePortee(vW, normalize(vNw), clamp(ndl0, 0., 1.));",
"    float kd = clamp(ndl, 0., 1.) * sh;",
"    vec3 keyC = uKeyI * mix(vec3(1.), uTint.rgb * 1.7, uTint.a);",
"    vec3 lum = keyC * kd + uFillI * clamp(dot(Nf, uLf), 0., 1.) + mix(uGndI, uSkyI, Nf.y * .5 + .5) * (1. + .3 * (1. - mus));",
"    vec3 c = alb * lum;",
"    /* Reflet satiné (GGX anisotrope) : serré le long des fibres, étiré en travers ; les crêtes des faisceaux l'accrochent. */",
"    if (dot(vT, vT) > 1e-6 && uFx.w > 0.){",
"      vec3 H = normalize(uLk + V), Tt = vT - Nf * dot(Nf, vT); float tlen = length(Tt);",
"      if (tlen > 1e-4){",
"        Tt /= tlen; vec3 Bt = cross(Nf, Tt);",
"        float at = mix(.5, uLum.y, mus * (1. - td)), ab = mix(.5, uLum.z, mus * (1. - td));",
"        float th = dot(Tt, H) / at, bh = dot(Bt, H) / ab, nh = max(dot(Nf, H), 0.), dd2 = th * th + bh * bh + nh * nh;",
"        float D = 1. / (3.14159 * at * ab * dd2 * dd2), F = .035 + .965 * pow(1. - max(dot(V, H), 0.), 5.);",
"        float sp = D * F * kd / max(4. * max(dot(Nf, V), .2), .2) * mix(.25, 1., mus * (1. - td)) * (1. + .28 * crete * relief);",
"        c += keyC * sp * uLum.w;",
"      }",
"    }",
"    if (uEco.w > 0.) c *= mix(1., uEco.w, smoothstep(1.50, 1.63, vL.y) * (1. - mus * .45));",
"    if (vernis > 0.){ vec3 Hv = normalize(uLk + V), Hr = normalize(uLr1 * .8 + V * .6); float nh = max(dot(Nf, Hv), 0.); c += keyC * (pow(nh, 90.) * .34 + pow(nh, 22.) * .05) * kd * vernis; c += uRimI * pow(max(dot(Nf, Hr), 0.), 40.) * .22 * vernis; }",
"    /* Un seul contre-jour, fin et net, qui détache la silhouette du fond. */",
"    float fr = pow(1. - nv0, 3.);",
"    c += uRimI * smoothstep(.32, .62, fr) * smoothstep(.05, .35, dot(N0, uLr1)) * uPaint.w;",
"    /* Ombre : un voile froid à peine perceptible dans les parties que la clé n'atteint pas. */",
"    c += uShLift * (1. - kd) * (1. - mus * .4);",
"    col = pow(filmique(c * uLum.x), vec3(1. / 2.2));",
"    /* Liseré de silhouette ultra-fin (surface rasante), aucun trait à l'intérieur des muscles. */",
"    float fn = max(fwidth(nv0), 1e-4); col = mix(col, uInkF, (1. - smoothstep(fn * .6, fn * 1.8, nv0)) * .7);",
"  } else {",
"  /* Studio : clé douce en haut à gauche et un peu devant, contre-jour à droite derrière. */",
"  vec3 Lk = normalize(uKey.xyz), Lr = normalize(vec3(.75, .25, -.6));",
"  float ndl = dot(N, Lk);",
"  float tOmbre = bande(ndl, -.06); tCoeur = bande(ndl, .62);",
"  vec3 ombre = base * uShade, coeur = mix(base, uCore, (uFx.x > 0. ? uFx.x : .17) * (1. - td)) + base * .06 * td;",
"  col = mix(ombre, base, tOmbre);",
"  col = mix(col, coeur, tCoeur * .7);",
"  col *= .82 + .22 * clamp(ndl * .5 + .5, 0., 1.);",
"  vec3 H = normalize(Lk + vec3(0., 0., 1.)); float sp = bande(dot(N, H), .972) * uFx.w;",
"  col = mix(col, uSpecC, sp * (.05 + .035 * mus));",
"  float fr = 1. - clamp(N.z, 0., 1.), rim = bande(fr, .7) * bande(dot(N, Lr), .02);",
"  col = mix(col, uRimC, rim * uKey.w);",
"  if (uLux.x > 0.){",
"    vec3 Lf = normalize(vec3(.7, -.12, .7)), Lb = normalize(vec3(-.6, .35, -.72)), Lb2 = normalize(vec3(.82, .12, -.55));",
"    float nk = clamp(ndl, 0., 1.), nf = clamp(dot(N, Lf), 0., 1.);",
"    col *= mix(vec3(1.), vec3(.84, .89, 1.05), (1. - nk) * .55 * uLux.x);",
"    col += base * vec3(.09, .12, .19) * nf * uLux.x;",
"    col *= 1. + .1 * pow(nk, 3.) * uLux.x;",
"    float ter = exp(-pow((ndl - .03) / .2, 2.));",
"    col += vec3(.62, .07, .03) * ter * mus * (1. - td) * .2 * uLux.y;",
"    float fr2 = pow(1. - clamp(N.z, 0., 1.), 2.4);",
"    float r1 = fr2 * clamp(dot(N, Lb) * .6 + .4, 0., 1.), r2 = fr2 * clamp(dot(N, Lb2) * .6 + .4, 0., 1.);",
"    col += (vec3(.72, .84, 1.) * r1 * .5 + vec3(1., .8, .66) * r2 * .3) * uLux.z;",
"  }",
"  }",
"  /* Teinte de la lumière (rouge progressif de l'accueil) : la clé et les contre-jours prennent la couleur. */",
"  if (uTint.a > 0. && uPaint.x <= 0.){ float lu = dot(col, vec3(.3, .59, .11)); col = mix(col, uTint.rgb * (lu * 1.35 + .02) + col * .12, uTint.a); }",
"  float lum = dot(col, vec3(.3, .59, .11));",
"  col = mix(col, vec3(lum) * .4, dim * .85);",
"  col = mix(col, uSel, hl * .55);",
"  oCol = vec4(col, fade); oAux = vec4(N.xy * .5 + .5, hl, aux);",
"}"].join("\n");
/* Carte d'ombre : profondeur des pièces vues depuis la clé (mêmes poses, même apparition). */
var VSS = [
"#version 300 es",
"precision highp float;",
"layout(location=0) in vec3 aPos; layout(location=1) in float aId; layout(location=3) in vec2 aBone; layout(location=4) in vec2 aWT;",
"uniform mat4 uLVP, uB[25]; uniform vec3 uMin; uniform float uExt; uniform sampler2D uState; uniform highp sampler2D uFr;",
"#ifdef COUPE",
"uniform int uGrp[25]; out vec4 vG; out vec3 vL;",
"#endif",
"void main(){",
"  int id = int(aId + .5); vec4 st = texelFetch(uState, ivec2(id, 0), 0);",
"  if (st.r < .5){ gl_Position = vec4(2., 2., 2., 1.); return; }",
"  vec3 p = aPos * uExt + uMin;",
"  if (st.a < .999){ vec3 cc = texelFetch(uFr, ivec2(id, 2), 0).xyz; p = cc + (p - cc) * (.8 + .2 * st.a); }",
"  mat4 m = uB[int(aBone.x + .5)] * aWT.x + uB[int(aBone.y + .5)] * (1. - aWT.x);",
"#ifdef COUPE",
"  { vec4 g = vec4(0.); int a = uGrp[int(aBone.x + .5)], b = uGrp[int(aBone.y + .5)]; if (a > 0) g[a - 1] += aWT.x; if (b > 0) g[b - 1] += 1. - aWT.x; vG = g; vL = p; }",
"#endif",
"  gl_Position = uLVP * (m * vec4(p, 1.));",
"}"].join("\n");
/* Fantôme : les plans retirés restent visibles comme un verre, sans détail (bord rasant seul). */
var FSG = [
"#version 300 es",
"precision highp float;",
"in vec3 vN, vL, vVP, vT, vB, vW, vNw; in vec4 vS; in vec2 vTT; flat in float vId;",
"uniform vec4 uGh; out vec4 o;",
"void main(){ vec3 N = normalize(vN), V = normalize(-vVP); float f = 1. - abs(dot(N, V)); float a = uGh.w * (.10 + .9 * f * f * f); o = vec4(uGh.rgb * a, a); }"
].join("\n");
/* Accessoires (bancs, poulies, barres, haltères) : volumes simples, éclairés par la même clé que le corps. */
var VSA = [
"#version 300 es",
"precision highp float;",
"layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aM;",
"uniform mat4 uVP, uV, uK[32]; uniform float uSch; out vec3 vN, vW, vNw, vVP; flat out float vM, vK;",
"void main(){ vK = aM.x; mat4 m = uK[int(aM.x + .5)]; vec4 w = m * vec4(aP, 1.); mat3 n3 = mat3(m); vec3 sc = vec3(dot(n3[0], n3[0]), dot(n3[1], n3[1]), dot(n3[2], n3[2])); vNw = normalize(n3 * (aN / max(sc, vec3(1e-9)))); vN = mat3(uV) * vNw; if (uSch > .5 && floor(aM.y + .01) == 2.) w.xyz += vNw * .0032; vW = w.xyz; vVP = (uV * w).xyz; vM = aM.y; gl_Position = uVP * w; }"
].join("\n");
var FSA = [
"#version 300 es",
"precision highp float;",
"in vec3 vN, vW, vNw, vVP; flat in float vM, vK; uniform highp float uSch;",
"uniform vec3 uLk, uLr1, uLf, uKeyI, uSkyI, uGndI, uRimI, uMat[8]; uniform float uExp, uRug[8]; uniform highp sampler2DShadow uSh; uniform mat4 uLVP; uniform vec4 uShP, uTint;",
"layout(location=0) out vec4 oCol; layout(location=1) out vec4 oAux;",
"vec3 lin3(vec3 c){ return c * (c * (c * .305306 + .682171) + .012522); }",
"vec3 filmique(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }",
"float ombre(vec3 w, vec3 nw, float ndl){ if (uShP.w < .5) return 1.; vec4 l = uLVP * vec4(w + nw * (.006 + uShP.x * 3. * (1.5 - ndl)), 1.); vec3 c = l.xyz / l.w * .5 + .5; if (c.x <= 0. || c.x >= 1. || c.y <= 0. || c.y >= 1. || c.z >= 1.) return 1.; float z = c.z - uShP.y, s = 0.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) s += texture(uSh, vec3(c.xy + vec2(float(i), float(j)) * uShP.z * 2.2, z)); return s / 9.; }",
"void main(){",
"  int m = int(vM + .01); vec3 N = normalize(vN), V = normalize(-vVP); if (dot(N, V) < 0.) N = -N;",
"  if (uSch > 1.5){ if (m == 6) discard; float cl = dot(N, uLk), nv = max(dot(N, V), 0.); oCol = vec4(cl * .5 + .5, ombre(vW, normalize(vNw), clamp(cl, 0., 1.)), pow(1. - nv, 2.2) * smoothstep(.02, .55, dot(N, uLr1)), dot(N, uLf) * .5 + .5); oAux = vec4((120. + float(m)) / 255., pow(max(dot(N, normalize(uLk + V)), 0.), 60.), float((int(vK * 64. + .5) * 37) & 255) / 255., 1.); return; }",
"  if (uSch > .5){ if (m == 6) discard; float fc = floor(fract(vM) * 16. + .5), cl = dot(N, uLk), so = smoothstep(.30, .62, ombre(vW, normalize(vNw), clamp(cl, 0., 1.))); oCol = vec4((fc + 40.5) / 64., so, 0., 1.); oAux = vec4((120. + float(m)) / 255., clamp(.5 + cl * .5, 0., 1.), float((int(vK * 64. + .5) * 37) & 255) / 255., 1.); return; }",
"  vec3 alb = lin3(uMat[m]); float ndl = max(dot(N, uLk), 0.), sh = ombre(vW, normalize(vNw), ndl), kd = ndl * sh;",
"  vec3 key = uKeyI * mix(vec3(1.), uTint.rgb * 1.7, uTint.a);",
"  vec3 c = alb * (key * kd + mix(uGndI, uSkyI, N.y * .5 + .5) * 1.5);",
"  vec3 H = normalize(uLk + V); float r = uRug[m]; c += key * pow(max(dot(N, H), 0.), mix(160., 12., r)) * mix(.5, .03, r) * kd;",
"  float fr = pow(1. - max(dot(N, V), 0.), 3.); if (m != 6) c += (uRimI * smoothstep(-.1, .4, dot(N, uLr1)) * .30 + uSkyI * .5) * fr;",
"  oCol = vec4(pow(filmique(c * uExp), vec3(1. / 2.2)), 1.); oAux = vec4(N.xy * .5 + .5, 0., .985);",
"}"].join("\n");
var VSAS = "#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 aP; layout(location=2) in vec2 aM; uniform mat4 uLVP, uK[32]; void main(){ gl_Position = uLVP * (uK[int(aM.x + .5)] * vec4(aP, 1.)); }";
var FSB = "#version 300 es\nprecision mediump float;\nin vec2 vU; uniform sampler2D uC; out vec4 o; void main(){ o = texture(uC, vU); }";
var FSS = "#version 300 es\nprecision mediump float;\nvoid main(){}";
var FSSC = "#version 300 es\nprecision highp float;\nin vec4 vG; in vec3 vL; uniform int uCn, uCm[12]; uniform float uCs[12]; uniform vec4 uCp[12];\nvoid main(){ int g = 1; float m = .5; for (int i = 0; i < 4; i++) if (vG[i] > m){ m = vG[i]; g = 2 << i; } for (int i = 0; i < uCn; i++) if ((uCm[i] & g) != 0 && !(g == 1 && uCs[i] * vL.x < 0.) && dot(uCp[i].xyz, vL) < uCp[i].w) discard; }";
/* Variante d'un programme avec les coupes. */
function avecCoupe(s){ return s.replace("#version 300 es", "#version 300 es\n#define COUPE\n#define COUPE_C " + ((window.ATLAS.Schema ? window.ATLAS.Schema.IDX.coupe : 0) * 2).toFixed(1)); }
var VQ = "#version 300 es\nlayout(location=0) in vec2 aP; out vec2 vU; void main(){ vU = aP * .5 + .5; gl_Position = vec4(aP, 0., 1.); }";
/* Composition : fond de studio, ombres de contact, contours d'encre ; ou traits seuls (mode épuré). Fondu enchaîné avec
   l'image précédente (uXf < 1) quand l'état change. */
var FQ = [
"#version 300 es",
"precision highp float;",
"in vec2 vU; uniform sampler2D uC, uA, uPrev; uniform highp sampler2D uD; uniform vec2 uPx, uRes; uniform vec4 uCam, uP, uSpot; uniform vec3 uBg0, uBg1, uInk, uAoT; uniform float uXf, uLw; uniform vec4 uGr, uPeint;",
"out vec4 o;",
"float lin(float d){ if (uCam.z > .5) return uCam.x + d * (uCam.y - uCam.x); float z = d * 2. - 1.; return 2. * uCam.x * uCam.y / (uCam.y + uCam.x - z * (uCam.y - uCam.x)); }",
"float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }",
"/* Étalonnage cinéma : ombres bleutées, lumières chaudes, contraste en S doux, tons moyens un peu plus saturés. */",
"vec3 etal(vec3 c){",
"  float lu = dot(c, vec3(.3, .59, .11));",
"  vec3 g = mix(c * vec3(.9, .96, 1.1), c * vec3(1.06, 1., .92), smoothstep(.06, .6, lu));",
"  g = g * g * (3. - 2. * g) * .35 + g * .65;",
"  float l2 = dot(g, vec3(.3, .59, .11)); g = mix(vec3(l2), g, 1. + uGr.y * .22 * smoothstep(.02, .3, l2) * (1. - smoothstep(.55, .95, l2)));",
"  return mix(c, max(g, 0.), uGr.x);",
"}",
"void main(){",
"  vec4 a = texture(uA, vU), cc = texture(uC, vU); float m = step(.01, a.a), fade = cc.a, dC = lin(texture(uD, vU).r);",
"  vec3 c = cc.rgb;",
"  /* Fond : un rond de lumière doux derrière le sujet, qui se perd dans le noir. */",
"  vec2 q = (vU - uSpot.xy) * vec2(uRes.x / uRes.y, 1.);",
"  vec3 bg = mix(uBg1, uBg0, smoothstep(uSpot.z * 1.9, 0., length(q * vec2(1., .82))));",
"  /* Contours : discontinuités de profondeur, de pièce et (faiblement) d'orientation, sur huit voisins. */",
"  float ink = 0., mN = 0.; vec2 r = uPx * uLw;",
"  for (int i = 0; i < 8; i++){",
"    float an = float(i) * .7854; vec2 of = vec2(cos(an), sin(an)) * r;",
"    vec4 b = texture(uA, vU + of); float mb = step(.01, b.a), db = lin(texture(uD, vU + of).r);",
"    float e = 0.;",
"    if (m > .5 && mb > .5){",
"      e = max(e, smoothstep(.004, .012, abs(b.a - a.a)) * step(dC, db + .004));",
"      e = max(e, smoothstep(.012, .04, dC - db));",
"      e = max(e, smoothstep(.55, 1., distance(b.xy, a.xy)) * .5);",
"    } else if (m < .5 && mb > .5) e = 1.;",
"    ink += e; mN += mb;",
"  }",
"  ink = clamp(ink / 3., 0., 1.);",
"  float cover = m * fade, near = mN / 8.;",
"  vec3 col;",
"  if (uP.y > .5){",
"    col = mix(bg, c, cover); col = mix(col, uInk, ink * max(fade, near * fade + (1. - m) * .9));",
"  } else {",
"    /* Ombres de contact : creux entre les volumes, à deux rayons. */",
"    float occ = 0., rr = uP.x * 5. / max(dC, .3), ja = fract(52.9829189 * fract(dot(vU * uRes, vec2(.06711056, .00583715)))) * 6.283;",
"    for (int i = 0; i < 12; i++){ float an = float(i) * .5236 + ja; vec2 of = vec2(cos(an), sin(an)) * uPx * rr * (i < 6 ? 1. : 2.8); float dd = dC - lin(texture(uD, vU + of).r); occ += smoothstep(.002, .02, dd) * (1. - smoothstep(.05, .18, dd)); }",
"    c *= mix(vec3(1.), uAoT, occ / 12. * uP.w);",
"    vec2 qk = (vU - uSpot.xy - vec2(-.09, .17)) * vec2(uRes.x / uRes.y, 1.);",
"    c *= mix(uSpot.w, 1.07, smoothstep(1.05, .04, length(qk)));",
"    float fi = m > .5 ? fade : texture(uC, vU + vec2(uPx.x, 0.) * uLw).a, ia = ink * .92 * max(fi, fade);",
"    /* Traits perdus : à l'intérieur du corps, le trait s'allège dans la lumière et se renforce dans l'ombre. */",
"    if (uPeint.x > 0.) ia = 0.;",
"    if (uP.z > .5){",
"      /* Fond transparent : le corps (prémultiplié) et ses contours, rien d'autre. */",
"      vec3 pm = c * cover * (1. - ia) + uInk * ia; float al = cover * (1. - ia) + ia;",
"      if (uGr.x > 0. && al > .001){ pm = etal(pm / al) * al; }",
"      o = vec4(pm, al); return;",
"    }",
"    col = mix(bg, c, cover);",
"    col = mix(col, uInk, ia);",
"  }",
"  /* Étalonnage cinéma : ombres légèrement froides, lumières chaudes, contraste en S doux. */",
"  if (uGr.x > 0.) col = etal(col);",
"  if (uXf < 1.) col = mix(texture(uPrev, vU).rgb, col, uXf);",
"  o = vec4(col, 1.);",
"}"].join("\n");
/* Schéma. */
var FV1 = [
"#version 300 es",
"precision highp float;",
"in vec2 vU; uniform sampler2D uA; uniform vec2 uPx; uniform float uR; out vec4 o;",
"void main(){",
"  vec4 s[21]; s[0] = texture(uA, vU);",
"  for (int i = 0; i < 20; i++){ float a = float(i) * 2.39996, r = sqrt((float(i) + .7) / 20.); s[i + 1] = texture(uA, vU + vec2(cos(a), sin(a)) * r * uR * uPx); }",
"  float best = -1.; vec4 b = s[0]; float om = 0., nb = 0.;",
"  for (int i = 0; i < 21; i++){ float n = 0.; for (int j = 0; j < 21; j++) n += step(abs(s[i].r - s[j].r) + abs(s[i].b - s[j].b), .001); if (i == 0 && abs(s[0].r * 255. - 122.) < .4) n += 14.; if (n > best + .5){ best = n; b = s[i]; } }",
"  for (int i = 0; i < 21; i++) if (s[i].r > .001){ om += s[i].g; nb += 1.; }",
"  o = vec4(b.r, nb > 0. ? om / nb : 0., b.b, b.r > .001 ? 1. : 0.);",
"}"].join("\n");
var FV2 = [
"#version 300 es",
"precision highp float;",
"in vec2 vU; uniform sampler2D uA; uniform vec2 uPx; uniform float uW; uniform vec3 uC[128], uO[128], uInk; uniform float uD; out vec4 o;",
"void main(){",
"  vec4 a = texture(uA, vU); int c = int(a.r * 255. + .5); vec3 ca = c > 0 ? uC[c] : vec3(-1.); float n = 0., t = 0.;",
"  for (int k = 1; k <= 3; k++) for (int i = 0; i < 12; i++){ float an = (float(i) + float(k) * .33) * .5236, r = float(k) / 3.; vec4 b = texture(uA, vU + vec2(cos(an), sin(an)) * r * uW * uPx);",
"    float d = step(.001, abs(a.r - b.r) + abs(a.b - b.b)); if (d > .5 && c > 119 && b.r * 255. > 119.) d = .62; n += d; t += 1.; }",
"  float ink = smoothstep(.10, .24, n / t), cv = step(.001, a.r);",
"  vec3 f = uInk; if (c > 0){ if (uD > .5 && c < 119){ float w = .012; f = mix(uO[c] * .52, uO[c], smoothstep(.27 - w, .27 + w, a.g)); f = mix(f, uC[c], smoothstep(.50 - w, .50 + w, a.g)); f = mix(f, uC[c] + vec3(.055, .045, .04), smoothstep(.93 - w, .93 + w, a.g)); } else f = mix(uO[c], uC[c], smoothstep(.44, .56, a.g)); }",
"  float al = max(cv, ink); o = vec4(mix(f, uInk, ink) * al, al);",
"}"].join("\n");
/* Corps à facettes, à la manière des planches d'étude : aplat, plan d'ombre et ombre portée à bord net, fondu vers le
   blanc aux tendons ; contour épais, trait moyen entre les formes, trait fin et gris sur les plans ; fond assombri ;
   liseré clair autour de la silhouette (uX.x, en pixels). uFam : famille de chaque cellule (même famille = trait fin). */
var FV3 = [
"#version 300 es",
"precision highp float;",
"in vec2 vU; uniform sampler2D uA, uF; uniform highp sampler2D uD; uniform vec2 uPx; uniform vec4 uCam, uX; uniform vec3 uW; uniform float uH, uFam[64]; uniform ivec3 uMain; uniform vec3 uC[128], uO[128], uInk, uHal, uBl[2]; uniform sampler2D uAo; uniform vec3 uMo; out vec4 o;",
"float lin(float d){ if (uCam.z > .5) return uCam.x + d * (uCam.y - uCam.x); float z = d * 2. - 1.; return 2. * uCam.x * uCam.y / (uCam.y + uCam.x - z * (uCam.y - uCam.x)); }",
"float fam(int c){ return c > 119 ? 50. : uFam[c >> 1]; }",
"bool face(float r){ int k = int(r * 255. + .5); return k < 120 && abs(uFam[k >> 1] - 60.) < .1; }",
"void main(){",
"  vec4 a = texture(uA, vU); vec4 f = texelFetch(uF, ivec2(vU / uPx), 0); int c = int(a.r * 255. + .5), nf = 0; vec4 af = a;",
"  /* Face de coupe : un repli du maillage vu de l'intérieur n'y laisse pas de miette ; le bord seul est tracé. */",
"  for (int i = 0; i < 12; i++){ float an = float(i) * .5236; vec4 b = texture(uA, vU + vec2(cos(an), sin(an)) * uW.y * 1.7 * uPx); if (face(b.r)){ nf++; af = b; } }",
"  bool net = nf > 8; if (net && !face(a.r)){ a = af; f = vec4(.5 / 64., 1., 0., 1.); c = int(a.r * 255. + .5); } net = nf > 9 && face(a.r);",
"   float dc = lin(texture(uD, vU).r), n = 0., m = 0., fi = 0., gr = 0., pl = 0., t = 0., t2 = 0.; bool ag = a.r < .002;",
"  for (int k = 1; k <= 3; k++) for (int i = 0; i < 12; i++){ float an = (float(i) + float(k) * .33) * .5236, r = float(k) / 3.; vec2 q = vec2(cos(an), sin(an)) * r * uPx;",
"    vec4 b = texture(uA, vU + q * uW.x); bool bg = b.r < .002; float db = lin(texture(uD, vU + q * uW.x).r); n += (bg != ag || (!bg && abs(db - dc) > .045 && abs(a.b - b.b) > .001)) ? 1. : 0.;",
"    vec4 b2 = texture(uA, vU + q * uW.y); int c2 = int(b2.r * 255. + .5); if (c2 > 0 && c > 0 && abs(b2.b - a.b) + abs(b2.r - a.r) > .001){ float fa = fam(c), fb = fam(c2); bool memeC = distance(uC[c], uC[c2]) < .03, cote = ((c ^ c2) & 1) == 0 || fa < 3.5; bool med = c != c2 && (c >> 1) == (c2 >> 1); if (fa < 1.5 && fb < 1.5) { if (c == c2) m += 1.; } else if (fa == 5. && fb == 5. && memeC && !med){ if (uMo.z > 0. && k == 1) gr += 1.; } else if (fa == 9. && fb == 9. && cote || fa == 3. && med) { if (k == 1) gr += 1.; } else if (cote && memeC && ((fa == fb && fa != 3.) || (fa < 2.5 && fb < 2.5))){ if (k == 1) gr += 1.; } else m += 1.; }",
"    if (k == 3 && i < 6){ float d1 = abs(lin(texture(uD, vU + q * uW.y).r) - dc), d2 = abs(lin(texture(uD, vU - q * uW.y).r) - dc), dm = max(d1, d2), sl = uW.y / uH; pl += smoothstep(.0065 + 1.8 * sl, .011 + 2.6 * sl, dm) * smoothstep(3., 8., dm / (min(d1, d2) + 1e-4)); }",
"    if (k > 1){ vec2 u3 = vU + q * uW.z; vec4 f2 = texelFetch(uF, clamp(ivec2(u3 / uPx), ivec2(0), ivec2(1. / uPx + .5) - 1), 0); vec4 b3 = texture(uA, u3); bool fp = abs(f2.r - f.r) > .008 && abs(b3.b - a.b) < .001 && abs(b3.r - a.r) < .001; if (c >> 1 == int(uX.w + .5) && (abs(f2.r * 64. - 13.5) < 1.2 || abs(f.r * 64. - 13.5) < 1.2)) fp = false; fi += fp ? 1. : 0.; if (fp && c >> 1 == uMain.x && k == 3 && (int(f.r * 64.) + 1) / 3 != (int(f2.r * 64.) + 1) / 3 && (min(f.r, f2.r) * 64. > 2. || abs(lin(texture(uD, u3).r) - dc) > .004 + 2. * uW.z / uH)) m += 2.; t2 += 1.; } t += 1.; }",
"  if (net){ n = m = gr = pl = fi = 0.; }",
"  /* Modelé (uMo.z) : chaque muscle tourne vers son bord, chaque creux s'assombrit ; l'ombre garde un bord net. */",
"  float cr = 0.; if (uMo.z > 0. && c > 0 && !face(a.r)){ vec4 ao = vec4(0.); for (int i = 0; i < 16; i++) ao += texture(uAo, vU + (vec2(float(i % 4), float(i / 4)) * 2. - 3.) * uPx); ao /= 16.; a.g = clamp(a.g + (dot(ao.ba * 2. - 1., uMo.xy) * .62 - ao.x * .16) * uMo.z, 0., 1.); cr = smoothstep(.10, .55, ao.x) * uMo.z; }",
"  float cov = 0.; for (int i = 0; i < 8; i++){ float an = float(i) * .7854; cov += step(.002, texture(uA, vU + vec2(cos(an), sin(an)) * uPx * .75).r); }",
"  float petit = smoothstep(70., 260., uH), ink = max(smoothstep(.10, .20, n / t), max(smoothstep(.12, .24, m / t) * mix(.45, 1., petit), smoothstep(.30, .62, pl / 6.) * step(.002, a.r) * step(1.5, fam(c)) * (c >> 1 == uMain.x || c >> 1 == int(uX.w + .5) ? 0. : 1.) * step(n / t, .03) * mix(.35, 1., petit))), cv = step(.002, a.r) * smoothstep(0., .85, cov / 8.);",
"  vec3 col = uInk; float al = max(cv, ink);",
"  if (c > 0){",
"    float fw = max(fwidth(a.g) * .8, .004), eclair = smoothstep(.603 - fw, .603 + fw, a.g), so = c >> 1 == int(uX.w + .5) || c >> 1 == uMain.y || c >> 1 == uMain.z ? 1. : f.g, bl = c > 119 ? 0. : smoothstep(.04, .96, f.b); vec3 cl = mix(uC[c], uBl[0], bl), om = mix(uO[c], uBl[1], bl);",
"    bool blanc = c < 120 && uFam[c >> 1] < 1.5; if (blanc) om = mix(om, cl, .15); col = mix(om, cl, eclair * so); col = mix(col, col * mix(uX.z, 1., blanc ? .6 : 0.), (1. - so) * smoothstep(.52, .60, a.g));",
"    col *= 1. - cr * .32; if (uMo.z > 0.) col = mix(col, col * .72, (1. - eclair) * smoothstep(.58, .36, a.g) * uMo.z);",
"    col += (1. - col) * f.a * .16 * eclair * so;",
"    if (c > 119) col = mix(col, cl + (1. - cl) * .30, smoothstep(.93, .945, a.g) * so);",
"    if (abs(uFam[c >> 1] - 60.) > .1 || c > 119) col *= 1. - uX.y * smoothstep(.02, .30, dc - uCam.w);",
"    float fin = smoothstep(.10, .34, fi / t2) * smoothstep(200., 620., uH), gri = smoothstep(.05, .20, gr / 12.) * mix(.30, 1., petit);",
"    col = mix(col, mix(col * .42, uInk, .30), max(fin * (c > 119 ? .55 : .40), gri * .72));",
"    if (c >> 1 == int(uX.w + .5) && abs(f.r * 64. - 13.5) < 1.3){ float rb = f.r * 64.; col = rb < 13. ? uO[uMain.z * 2] * .80 : rb > 14. ? mix(uInk, uC[c], .12) : mix(uO[c], uInk, .42); }",
"  } else if (uX.x > 0. && ink < .999){ float h = 0.; for (int k = 0; k < 3; k++) for (int i = 0; i < 16; i++){ float an = (float(i) + float(k) * .33) * .3927; float r = uW.x + uX.x * (float(k) + 1.) * .333; if (texture(uA, vU + vec2(cos(an), sin(an)) * r * uPx).r > .002) h = max(h, 1. - float(k) * .30); } h = smoothstep(.15, .60, h); col = mix(uHal, uInk, ink); al = max(al, h); o = vec4(col * al, al); return; }",
"  o = vec4(mix(col, uInk, ink) * al, al);",
"}"].join("\n");
/* Cinéma, 1 : les creux. Paires de points opposés : un plan incliné ne compte pas, seul un vrai creux assombrit (et une arête s'éclaire). */
var FVO = [
"#version 300 es",
"precision highp float;",
"in vec2 vU; uniform sampler2D uA; uniform highp sampler2D uD; uniform vec2 uPx; uniform vec4 uCam; uniform float uH; uniform ivec3 uFl; out vec4 o;",
"bool fla(int c){ return c == uFl.x || c == uFl.y || c == uFl.z; }",
"float lin(float d){ if (uCam.z > .5) return uCam.x + d * (uCam.y - uCam.x); float z = d * 2. - 1.; return 2. * uCam.x * uCam.y / (uCam.y + uCam.x - z * (uCam.y - uCam.x)); }",
"void main(){",
"  vec4 a = texture(uA, vU); if (a.r < .002){ o = vec4(0., 0., .5, .5); return; } int ca = int(a.r * 127.5 + .1); vec2 gv = vec2(0.); bool ac = a.r > .46;",
"  float dc = lin(texture(uD, vU).r), oc = 0., cr = 0.; vec2 g = mod(floor(vU / uPx), 4.); float ja = (g.x * 4. + g.y) * .0982;",
"  for (int i = 0; i < 16; i++){ float a = float(i) * 2.39996 + ja, r = mix(.004, .034, (float(i) + .5) / 16.); vec2 q = vec2(cos(a), sin(a)) * r * uH * uPx;",
"    float d1 = dc - lin(texture(uD, vU + q).r), d2 = dc - lin(texture(uD, vU - q).r); float p1 = smoothstep(.12, .05, abs(d1)), p2 = smoothstep(.12, .05, abs(d2)); d1 *= p1; d2 *= p2;",
"    float h = (d1 + d2) * .5 / r; h -= sign(h) * min(abs(h), .07 * abs(d1 - d2) / r); oc += clamp(h * 1.9, 0., 1.); cr += clamp(-h * 1.6, 0., 1.) * p1 * p2; }",
"  /* Rondeur des formes : près du bord d'un muscle, la surface tourne vers ce bord. */",
"  for (int i = 0; i < 28; i++){ float an = float(i) * 2.39996 + ja, r = sqrt((float(i) + .5) / 28.); vec2 di = vec2(cos(an), sin(an)); vec4 b = texture(uA, vU + di * r * (ac ? .010 : .026) * uH * uPx); if (abs(b.r - a.r) > .001 && !(fla(ca) && fla(int(b.r * 127.5 + .1))) && !(b.r > .001 && dc - lin(texture(uD, vU + di * r * .026 * uH * uPx).r) > .02)) gv += di * (1.15 - r); } gv *= .16;",
"  o = vec4(clamp(oc / 16. * 1.7, 0., 1.), clamp(cr / 16., 0., 1.), clamp(gv * .5 + .5, 0., 1.));",
"}"].join("\n");
/* Cinéma, 2 : la mise en tons. Une clé franche au terminateur travaillé (pleine lumière, valeur moyenne, demi-teinte grenue), le noir qui
   rejoint le fond, un débouchage faible du côté opposé, un contre-jour sur un seul bord ; l'encre ne se voit que dans la lumière et
   s'épaissit en approchant de l'ombre.
   uK : intensités clé, débouchage, contre-jour, seuil. uT : largeur du terminateur, demi-teinte, force des creux, grain.
   uM : ombre teintée (couleur), contour sur le fond, encre, éclat. uPo : tache de lumière (centre et rayon, en pixels ; douceur). */
var FVC = [
"#version 300 es",
"precision highp float;",
"in vec2 vU; uniform sampler2D uA, uF, uAo; uniform highp sampler2D uD; uniform vec2 uPx; uniform vec4 uCam, uK, uT, uM, uPo; uniform vec3 uLa, uLr, uN, uLv; uniform vec2 uRd; uniform float uW, uLis, uGe, uSc, uRapide; uniform vec2 uRo; uniform ivec3 uFl; uniform int uTe, uFc; uniform vec3 uC[128], uO[128]; out vec4 o;",
"bool fla(int c){ return c == uFl.x || c == uFl.y || c == uFl.z; }",
"float lin(float d){ if (uCam.z > .5) return uCam.x + d * (uCam.y - uCam.x); float z = d * 2. - 1.; return 2. * uCam.x * uCam.y / (uCam.y + uCam.x - z * (uCam.y - uCam.x)); }",
"float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }",
"void main(){",
"  bool rap = uRapide > .5;",
"  vec4 a = texture(uA, vU); int c = int(a.r * 255. + .5); vec2 px = vU / uPx; int nf = 0; vec4 af = a; if (uFc > 0){ int nfc = rap ? 6 : 12; float afc = 6.2831853 / float(nfc); for (int i = 0; i < 12; i++){ if (i >= nfc) break; float an = float(i) * afc; vec4 b = texture(uA, vU + vec2(cos(an), sin(an)) * uW * 1.8 * uPx); int k = int(b.r * 255. + .5); if (k == uFc || k > 111 && k < 116){ nf++; af = b; } } } bool dedans = nf > (rap ? 4 : 9) && (uFc > 0); if (dedans && c != uFc && !(c > 111 && c < 116)){ a = af; c = int(a.r * 255. + .5); }",
"  float cov = 0.; vec4 no = a; for (int i = 0; i < 8; i++){ float an = float(i) * .7854; vec4 b = texture(uA, vU + vec2(cos(an), sin(an)) * uPx * .75); cov += step(.002, b.r); if (b.r > no.r) no = b; }",
"  if (c == 0 && cov < .5 && uM.y <= 0.){ o = vec4(0.); return; }",
"  /* Lumière adoucie à l'intérieur de chaque pièce : allégée pendant la rotation, maximale à l'arrêt. */",
"  vec4 f = texture(uF, vU); vec4 ao = vec4(0.); float w = 1.; int nLis = rap ? 6 : 14;",
"  if (c > 0) for (int i = 0; i < 14; i++){ if (i >= nLis) break; float an = float(i) * 2.39996, r = sqrt((float(i) + .6) / float(nLis)); vec2 u = vU + vec2(cos(an), sin(an)) * r * uLis * (c >> 1 == uTe ? .28 : 1.) * uPx; vec4 b = texture(uA, u); if (abs(b.b - a.b) + abs(b.r - a.r) < .001 || fla(c >> 1) && fla(int(b.r * 127.5 + .1))){ f += texture(uF, u); w += 1.; } }",
"  f /= w; if (rap){ for (int i = 0; i < 4; i++) ao += texture(uAo, vU + (vec2(float(i % 2), float(i / 2)) * 2. - 1.) * uPx); ao /= 4.; } else { for (int i = 0; i < 16; i++) ao += texture(uAo, vU + (vec2(float(i % 4), float(i / 4)) * 2. - 3.) * uPx); ao /= 16.; } vec2 gv = ao.ba * 2. - 1.;",
"  float gr = h21(floor(px / max(1., uSc * .5)) + uGe), nl = f.r * 2. - 1., e = nl + dot(gv, uLv.xy) * uLv.z - ao.x * uT.z + ao.y * .10;",
"  float li = smoothstep(uK.w - uT.x, uK.w + uT.x, e), om = smoothstep(.28, .72, f.g - ao.x * .15), pool = uPo.z > 0. ? smoothstep(uPo.z * (1. + uPo.w), uPo.z * (1. - uPo.w), length(px - uPo.xy)) : 1.;",
"  float K = li * om, demi = smoothstep(uK.w - uT.y, uK.w, e + (gr - .5) * uT.w * 1.6) * smoothstep(.05, .5, f.g);",
"  float mod2 = mix(.50, 1., smoothstep(uK.w - .02, uK.w + .52, e)) * mix(.80, 1., smoothstep(.55, .0, ao.x)), fl = f.a * 2. - 1.;",
"  float cle = (K * mod2 + (1. - K) * demi * demi * .17) * uK.x * pool;",
"  float de = smoothstep(.12, .95, fl + (gr - .5) * uT.w) * (1. - ao.x * 1.4) * uK.y; float rm = 0.; if (f.b > .10 && uK.z > 0.){ float dr = lin(texture(uD, vU).r); int nRm = rap ? 5 : 10; float pRm = 1. / float(nRm); for (int i = 1; i <= 10; i++){ if (i > nRm) break; vec2 u = vU + uRd * uPx * float(i) * pRm; rm += texture(uA, u).r < .002 || lin(texture(uD, u).r) - dr > .035 ? pRm : 0.; } rm = smoothstep(.15, .75, rm) * smoothstep(.12, .30, f.b) * uK.z; }",
"  /* Encre : profondeur et limites des formes. Le trait maigrit dans la pleine lumière. */",
"  float dc = lin(texture(uD, vU).r), n = 0., m = 0., ex = 0., t = 0., lw = uW * mix(1.7, .62, clamp(K * mod2 * 1.25 - .2, 0., 1.)); bool vide = c == 0; int nK = rap ? 2 : 3, nI = rap ? 8 : 12; float pasA = 6.2831853 / float(nI);",
"  for (int k = 1; k <= 3; k++){ if (k > nK) break; for (int i = 0; i < 12; i++){ if (i >= nI) break; float an = (float(i) + float(k) * .33) * pasA; vec2 q = vec2(cos(an), sin(an)) * float(k) / float(nK) * lw * uPx; vec4 b = texture(uA, vU + q); bool bv = b.r < .002; t += 1.;",
"    if (bv != vide) ex += 1.; else if (!bv){ if (abs(b.b - a.b) > .001 && abs(lin(texture(uD, vU + q).r) - dc) > .03) n += 1.; int c2 = int(b.r * 255. + .5); if (c2 != c && !(fla(c >> 1) && fla(c2 >> 1))) m += (c2 >> 1 == c >> 1 || c > 119 && c2 > 119) ? .7 : 1.; else if (c < 120 && abs(b.b - a.b) > .001) m += .5; } } }",
"  if (dedans && c == uFc) n = m = 0.;",
"  float ink = max(smoothstep(.08, .24, n / t), smoothstep(.10, .30, m / t)) * uM.z, bord = smoothstep(.10, .30, ex / t) * uM.y;",
"  if (vide){ float al = max(bord, 0.); o = vec4(uN * al, al); return; }",
"  vec3 cc = uC[c], no2 = mix(uN, uO[c] * .30, uM.x);",
"  float enc = max(max(ink, bord), (1. - a.a) * .55 * K), v = clamp(cle + de * (1. - K), 0., 1.);",
"  /* Un muscle rouge reste lisible à l'ombre : il garde une part de lumière, modelée. */",
"  if (uRo.x + uRo.y > 0.) v = max(v, mix(uRo.y, uRo.x, smoothstep(.22, .55, cc.r - cc.g)) * (.62 + .38 * nl) * (1. - ao.x * .5)); v *= 1. - enc;",
"  vec3 col = mix(no2 * (1. - enc), cc * uLa, v);",
"  float ec = smoothstep(.55, .95, a.g) * K * pool * uM.w * (1. - enc); col += (1. - col) * ec * (.5 + .5 * uLa);",
"  col = max(col, uLr * rm * (1. - ink) * (1. - K * .85));",
"  col *= 1. + (gr - .5) * uT.w * .55;",
"  float al = smoothstep(.0, .8, cov / 8.); o = vec4(clamp(col, 0., 1.) * al, al);",
"}"].join("\n");
/* Dernière passe : anticrénelage (FXAA) et vignette légère. */
var FX = [
"#version 300 es",
"precision highp float;",
"in vec2 vU; uniform sampler2D uC; uniform vec2 uPx; uniform vec4 uF; out vec4 o;",
"float lumaA(vec4 c, vec3 lw){ return dot(c.rgb, lw) + c.a * .25; }",
"void main(){",
"  vec3 lw = vec3(.299, .587, .114); vec4 Mc = texture(uC, vU);",
"  float lNW = lumaA(texture(uC, vU + vec2(-1., -1.) * uPx), lw), lNE = lumaA(texture(uC, vU + vec2(1., -1.) * uPx), lw), lSW = lumaA(texture(uC, vU + vec2(-1., 1.) * uPx), lw), lSE = lumaA(texture(uC, vU + vec2(1., 1.) * uPx), lw), lM = lumaA(Mc, lw);",
"  float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE))), lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));",
"  vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));",
"  float red = max((lNW + lNE + lSW + lSE) * .03125, .0078125), rcp = 1. / (min(abs(dir.x), abs(dir.y)) + red);",
"  dir = clamp(dir * rcp, -8., 8.) * uPx;",
"  vec4 A = .5 * (texture(uC, vU + dir * (1. / 3. - .5)) + texture(uC, vU + dir * (2. / 3. - .5)));",
"  vec4 B = A * .5 + .25 * (texture(uC, vU - dir * .5) + texture(uC, vU + dir * .5));",
"  float lB = lumaA(B, lw); vec4 col = (lB < lMin || lB > lMax) ? A : B;",
"  vec2 vg = vU - .5; col.rgb *= 1. - dot(vg, vg) * uF.x;",
"  o = col;",
"}"].join("\n");

/* Filets : pour chaque sommet d'un muscle, la ligne de fibre où il se trouve (en mètres, à mi-longueur) et sa distance au
   bord (0 au milieu, 1 au bord). La largeur du muscle est mesurée tranche par tranche : les filets se resserrent vers les tendons. */
function filets(data, M, ELS){
  var F = new Float32Array(M.nv * 2); if (M.blocs || !A.FIBRES) return F; var dv = new DataView(data.vb.buffer, data.vb.byteOffset, data.vb.byteLength), mn = M.min, ext = M.ext, NT = 20;
  ELS.forEach(function(e){
    if (e.c !== 1 || !e.x || !e.o) return; var a = e.x, c = e.o, v0 = e.v[0], n = e.v[1], P = new Float32Array(n * 3), i, o, x, y, z, t, C = [0, 0, 0, 0, 0, 0], t0 = 1e9, t1 = -1e9;
    for (i = 0; i < n; i++){ o = (v0 + i) * 16; x = dv.getUint16(o, true) / 65535 * ext + mn[0] - c[0]; y = dv.getUint16(o + 2, true) / 65535 * ext + mn[1] - c[1]; z = dv.getUint16(o + 4, true) / 65535 * ext + mn[2] - c[2]; t = x * a[0] + y * a[1] + z * a[2]; P[i * 3] = t; if (t < t0) t0 = t; if (t > t1) t1 = t; x -= t * a[0]; y -= t * a[1]; z -= t * a[2]; C[0] += x * x; C[1] += x * y; C[2] += x * z; C[3] += y * y; C[4] += y * z; C[5] += z * z; }
    var u = Math.abs(a[1]) < .9 ? [0, 1, 0] : [1, 0, 0], it, w, d, l;
    for (it = 0; it < 40; it++){ w = [C[0] * u[0] + C[1] * u[1] + C[2] * u[2], C[1] * u[0] + C[3] * u[1] + C[4] * u[2], C[2] * u[0] + C[4] * u[1] + C[5] * u[2]]; d = w[0] * a[0] + w[1] * a[1] + w[2] * a[2]; w = [w[0] - d * a[0], w[1] - d * a[1], w[2] - d * a[2]]; l = Math.hypot(w[0], w[1], w[2]); if (l < 1e-12) break; u = [w[0] / l, w[1] / l, w[2] / l]; }
    var b = [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]], L = Math.max(1e-6, t1 - t0), lo = [new Float32Array(NT).fill(1e9), new Float32Array(NT).fill(1e9)], hi = [new Float32Array(NT).fill(-1e9), new Float32Array(NT).fill(-1e9)], k, j;
    for (i = 0; i < n; i++){ o = (v0 + i) * 16; x = dv.getUint16(o, true) / 65535 * ext + mn[0] - c[0]; y = dv.getUint16(o + 2, true) / 65535 * ext + mn[1] - c[1]; z = dv.getUint16(o + 4, true) / 65535 * ext + mn[2] - c[2]; var pu = x * u[0] + y * u[1] + z * u[2], pb = x * b[0] + y * b[1] + z * b[2]; P[i * 3 + 1] = pu; P[i * 3 + 2] = pb; k = Math.min(NT - 1, Math.floor((P[i * 3] - t0) / L * NT)); if (pu < lo[0][k]) lo[0][k] = pu; if (pu > hi[0][k]) hi[0][k] = pu; if (pb < lo[1][k]) lo[1][k] = pb; if (pb > hi[1][k]) hi[1][k] = pb; }
    var mi = [[], []], de = [[], []];
    for (j = 0; j < 2; j++){ for (k = 0; k < NT; k++){ if (hi[j][k] < lo[j][k]){ mi[j][k] = null; continue; } mi[j][k] = (hi[j][k] + lo[j][k]) / 2; de[j][k] = Math.max(.0015, (hi[j][k] - lo[j][k]) / 2); }
      for (k = 0; k < NT; k++) if (mi[j][k] == null){ for (it = 1; it < NT; it++){ var q = mi[j][k - it] != null ? k - it : mi[j][k + it] != null ? k + it : -1; if (q >= 0){ mi[j][k] = mi[j][q]; de[j][k] = de[j][q]; break; } } }
      for (it = 0; it < 3; it++){ var m2 = mi[j].slice(), d2 = de[j].slice(); for (k = 0; k < NT; k++){ var ka = Math.max(0, k - 1), kb = Math.min(NT - 1, k + 1); mi[j][k] = (m2[ka] + 2 * m2[k] + m2[kb]) / 4; de[j][k] = (d2[ka] + 2 * d2[k] + d2[kb]) / 4; } } }
    var lm = 0, em = 0; for (k = 0; k < NT; k++){ lm = Math.max(lm, de[0][k]); em += de[1][k] / NT; } var lar = 0; for (k = 0; k < NT; k++) lar += de[0][k] / NT; lar = (lar + lm) / 2; var plat = em / lar < .42 ? 1 : 0;
    for (i = 0; i < n; i++){ var f = (P[i * 3] - t0) / L * NT - .5, k0 = Math.max(0, Math.min(NT - 2, Math.floor(f))), g = Math.max(0, Math.min(1, f - k0)); var m0 = mi[0][k0] * (1 - g) + mi[0][k0 + 1] * g, h0 = de[0][k0] * (1 - g) + de[0][k0 + 1] * g, m1 = mi[1][k0] * (1 - g) + mi[1][k0 + 1] * g, h1 = de[1][k0] * (1 - g) + de[1][k0 + 1] * g, uu = (P[i * 3 + 1] - m0) / h0, bb = (P[i * 3 + 2] - m1) / h1;
      /* Muscle plat : largeur ; muscle rond : angle autour de l'axe, compté des deux côtés sans couture visible. */
      F[(v0 + i) * 2] = plat ? uu * lar : Math.asin(Math.max(-1, Math.min(1, uu / Math.max(.2, Math.hypot(uu, bb))))) * lar * 1.05; F[(v0 + i) * 2 + 1] = Math.min(1, Math.abs(uu)); }
  });
  return F;
}
/* Lancer une compilation sans l'attendre ; prog() la termine. Les programmes préparés par prechauffer() sont repris tels quels. */
function lancerProg(gl, vs, fs){
  function sh(t, s){ var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
  var v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs), p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p); return {p: p, v: v, f: f};
}
/* Prépare un canevas : contexte et programmes compilés en parallèle, sans bloquer la page. À appeler avant creer() sur le même canevas. */
function prechauffer(canvas, opt){
  var gl = contexte(canvas, opt || {}); if (!gl) return Promise.reject(new Error("webgl2"));
  var L = [[VS, FS], [VQ, FX], [VSS, FSS], [VQ, FVO], [VQ, FVC], [VSA, FSA], [VSAS, FSS], [VQ, FQ], [VS, FSG], [VQ, FSB]], x = gl.getExtension("KHR_parallel_shader_compile"), i = 0; gl._pg = gl._pg || new Map();
  return new Promise(function(ok){
    function suite(){
      if (gl.isContextLost()) return ok(); if (x && i){ var q = gl._pg.get(L[i - 1][0] + L[i - 1][1]); if (q && !gl.getProgramParameter(q.p, x.COMPLETION_STATUS_KHR)) return setTimeout(suite, 12); }
      if (i >= L.length) return ok(); var c = L[i][0] + L[i][1]; if (!gl._pg.has(c)) gl._pg.set(c, lancerProg(gl, L[i][0], L[i][1])); i++; setTimeout(suite, 0);
    } suite();
  });
}
function contexte(canvas, opt){ return canvas.getContext("webgl2", {antialias: false, alpha: !!opt.transparent, premultipliedAlpha: true, powerPreference: "high-performance", preserveDrawingBuffer: !!opt.capture}); }
function prog(gl, vs, fs){
  var pret = gl._pg && gl._pg.get(vs + fs) || lancerProg(gl, vs, fs), p = pret.p; if (pret.fini) return pret.fini;
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) [pret.v, pret.f].forEach(function(o){ if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error("shader : " + gl.getShaderInfoLog(o)); });
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("programme : " + gl.getProgramInfoLog(p));
  var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (var i = 0; i < n; i++){ var inf = gl.getActiveUniform(p, i), nm = inf.name.replace(/\[0\]$/, ""); u[nm] = gl.getUniformLocation(p, nm); }
  return pret.fini = {p: p, u: u};
}

/* ---------- Styles de rendu ----------
   planche : les couleurs des planches 2D (muscle rouge, os et tendons ivoire, encre) ; mono : la même chose en noir et
   blanc ; papier : planche claire pour l'impression ; epure : traits seuls. Couleurs en hexadécimal. */
var STYLES = {
  /* Planche (rendu peint) : rouge du muscle, ivoire des os et des tendons ; ombres violacées, lumière chaude,
     translucidité rouge, contre-jours bleu acier et ambre. */
  /* Planche : sculpture anatomique. Muscle éclairé #a32920, ombre bleu-ardoise #1b2230, tendons et os ivoire mat #e8e0ce ;
     fibres en relief ; une clé à 45° liée à la caméra et un contre-jour fin. */
  planche: {muscle: "#a32920", tendon: "#e8e0ce", os: "#d8c29a", cart: "#b9c0c2", conj: "#e3dac6", peau: "#c9b8a6",
    shade: [.12, .05, .055], ombre: "#1b2230", core: "#dc9a80", rim: "#ffcfb8", spec: "#fff1e6", sel: "#ffffff", ink: "#07090d", fx: 1, coreK: 0,
    bg0: "#16171b", bg1: "#000000", ao: .62, aoT: [.42, .36, .37], pool: .62, fib: 1, lux: [1, 1, 1, 1], grade: [0, 0],
    paint: [1, 0, 0, 1], liC: [1, 1, 1], rim1: "#d6e0ee", peint: 1,
    /* Lumière (linéaire) : x exposition, k clé, f débouchage, ciel / sol, r contre-jour, v voile froid de l'ombre ;
       at / ab : rugosité du reflet le long / en travers des fibres ; s : force du reflet. */
    lum: {x: .92, k: [1.12, 1.03, .94], f: [.07, .09, .13], ciel: [.085, .095, .12], sol: [.04, .03, .03], r: [.3, .36, .46], v: [.0025, .0045, .01], at: .24, ab: .52, s: 3}},
  mono: {muscle: "#7d7a77", tendon: "#e9e6df", os: "#d9d4ca", cart: "#a4a7a8", conj: "#e3e0d8", peau: "#9a9794",
    shade: [.4, .4, .42], core: "#f2f2f2", rim: "#f2f2f2", spec: "#ffffff", sel: "#ff453a", ink: "#050505", fx: 1,
    bg0: "#141416", bg1: "#000000", ao: .62, fib: 1, lux: [1, 0, 1, .7], grade: [.8, 1]},
  /* Nuit : monochrome sombre sur noir total, pour l'ouverture de l'accueil. */
  nuit: {muscle: "#57524d", tendon: "#a39d94", os: "#b4a589", cart: "#636668", conj: "#918b83", peau: "#555555",
    shade: [.12, .11, .14], core: "#e2d9cc", rim: "#f7f4ee", spec: "#ffffff", sel: "#ff453a", ink: "#000000", fx: 1,
    bg0: "#000000", bg1: "#000000", ao: .9, aoT: [.2, .18, .24], key: [-.6, .82, .3], rimK: .92, coreK: .46, pool: .14, fib: .9, lux: [.7, 0, 1.25, .8], grade: [.7, .4],
    paint: [1, 0, 0, .8], liC: [1.08, 1, .9], ombre: "#101218", rim1: "#d6e0ee", peint: 1,
    lum: {x: 1, k: [2.7, 2.5, 2.25], f: [.03, .035, .05], ciel: [.035, .038, .05], sol: [.014, .011, .011], r: [.55, .6, .7], v: [.002, .003, .006], at: .3, ab: .55, s: 2.4}},
  abysse: {muscle: "#3a3633", tendon: "#6f6961", os: "#7f715b", cart: "#4b4e50", conj: "#66605a", peau: "#444444",
    shade: [.08, .075, .1], core: "#c4b9ab", rim: "#f6f2ea", spec: "#ffffff", sel: "#ff453a", ink: "#000000", fx: 1,
    bg0: "#000000", bg1: "#000000", ao: .95, aoT: [.12, .1, .14], key: [-.55, .85, .25], rimK: 1, coreK: .36, pool: .1, fib: .95, lux: [.6, 0, 1.45, .5], grade: [.7, .2],
    paint: [1, 0, 0, .9], liC: [1.06, 1, .92], ombre: "#090b10", rim1: "#d6e0ee", peint: 1,
    lum: {x: 1, k: [4.2, 3.9, 3.5], f: [.025, .03, .045], ciel: [.03, .033, .045], sol: [.012, .01, .01], r: [.7, .76, .9], v: [.0015, .0025, .005], at: .28, ab: .5, s: 2.8}},
  neutre2d: {muscle: "#808080", tendon: "#808080", os: "#808080", cart: "#808080", conj: "#808080", peau: "#808080",
    shade: [.2, .1, .09], core: "#e2765c", rim: "#ffcfb8", spec: "#fff1e6", sel: "#808080", ink: "#808080", fx: 1, coreK: .22,
    bg0: "#808080", bg1: "#808080", ao: .72, aoT: [.46, .34, .32], pool: 1, fib: 0, lux: [1, 1, 1, 1], grade: [0, 0],
    paint: [1, 1, .6, .8], brush: [6, 30, .32, .22], liC: [1.02, .99, .95], sss: "#c2381a", fill: [.05, .06, .08], rim1: "#b9c3d4", rim2: "#ffc09a", peint: 0},
  /* Papier (cartes à imprimer) : le même rendu, en planche claire d'illustration : lumière enveloppante, ombres portées
     légères, contours d'encre fins entre les structures, fond blanc, rien de trop sombre (encre, lisibilité des noms). */
  papier: {muscle: "#c63a2e", tendon: "#f1e9d8", os: "#e6d4b0", cart: "#c6cfd1", conj: "#f0e8d6", peau: "#d9c9b8",
    shade: [.64, .52, .55], core: "#f07a68", rim: "#ffffff", spec: "#ffffff", sel: "#1d1d1f", ink: "#2a1c1b", fx: 1,
    bg0: "#ffffff", bg1: "#ffffff", ao: .4, aoT: [.62, .55, .55], pool: 1, clair: 1, fib: .8, paint: [1, 0, 0, 0], peint: 0, ombre: "#3a2a2a",
    lum: {x: 1.15, k: [1.05, 1.02, .97], f: [.2, .2, .22], ciel: [.34, .34, .36], sol: [.2, .18, .18], r: [0, 0, 0], v: [0, 0, 0], at: .3, ab: .55, s: 1.2}},
  /* Cinéma : clair-obscur à l'encre, sur le corps dessiné comme sur l'anatomie profonde. Réglé par eng.cine({...}). */
  cine: {muscle: "#ffffff", tendon: "#ffffff", os: "#ffffff", cart: "#ffffff", conj: "#ffffff", peau: "#ffffff", shade: [0, 0, 0], core: "#ffffff", rim: "#ffffff", spec: "#ffffff", sel: "#ffffff", ink: "#000000", fx: 1,
    bg0: "#000000", bg1: "#000000", ao: 0, paint: [1, 0, 0, 1], schema: {r: 1, w: 1}, cine: 1},
  epure: {muscle: "#000000", tendon: "#000000", os: "#000000", cart: "#000000", conj: "#000000", peau: "#000000",
    shade: [1, 1, 1], core: "#000000", rim: "#000000", spec: "#000000", sel: "#ff453a", ink: "#ecebe7", fx: 0,
    bg0: "#101012", bg1: "#050505", ao: 0, clean: 1}
};

function creer(canvas, data, opt){
  opt = opt || {};
  var gl = contexte(canvas, opt);
  if (!gl) throw new Error("webgl2");
  var M = data.meta, ELS = M.els, NE = ELS.length, NS = M.seg.length;
  /* Pièces écartées pour de bon (les cartilages du nez) : jamais affichées, jamais cadrées. */
  ELS.forEach(function(e){ e.ex = opt.exclure && opt.exclure(e) ? 1 : 0; });
  var P1 = prog(gl, VS, FS), P2 = prog(gl, VQ, FQ), P3 = prog(gl, VQ, FX), P4 = prog(gl, VSS, FSS), P5 = prog(gl, VS, FSG), P6 = prog(gl, VSA, FSA), P7 = prog(gl, VSAS, FSS), P8 = prog(gl, VQ, FSB);
  /* Carte d'ombre de la clé (4096² sur ordinateur, 2048² sur téléphone), comparaison matérielle filtrée. */
  var SMW = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048, opt.ombre || (Math.min(screen.width || 1e4, screen.height || 1e4) < 600 ? 2048 : 4096));
  var shTex = gl.createTexture(), shFbo = gl.createFramebuffer(), mLVP = new Float32Array(16), mLV = new Float32Array(16), mLP = new Float32Array(16), shOK = false;
  gl.bindTexture(gl.TEXTURE_2D, shTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SMW, SMW, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  gl.bindFramebuffer(gl.FRAMEBUFFER, shFbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  var shPret = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  /* Cinéma : sa propre carte d'ombre, fine (2048²), créée au premier besoin. */
  var SMC = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048, 2048), shTexC = null, shFboC = null, ombreCine = false;
  function carteCine(){
    if (shTexC) return; shTexC = gl.createTexture(); shFboC = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, shTexC); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SMC, SMC, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function(q){ gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, shFboC); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTexC, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /* Tampons. */
  var vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  var vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  /* aNT.w (position le long de l'axe) est lu comme un octet signé normalisé : on le ramène à 0..127. */
  (function(){ var u = data.vb; if (u._fix) return; for (var k = 11; k < u.length; k += 16) u[k] = u[k] >> 1; u._fix = 1; })();
  gl.bufferData(gl.ARRAY_BUFFER, data.vb, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 16, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.UNSIGNED_SHORT, false, 16, 6);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.BYTE, true, 16, 8);
  gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.UNSIGNED_BYTE, false, 16, 12);
  gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 2, gl.UNSIGNED_BYTE, true, 16, 14);
  var fbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, fbuf); gl.bufferData(gl.ARRAY_BUFFER, filets(data, M, ELS), gl.STATIC_DRAW); gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 2, gl.FLOAT, false, 0, 0);
  var ibo = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.ib, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  var qvao = gl.createVertexArray(); gl.bindVertexArray(qvao); var qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);

  /* Texture d'état : ligne 0 (présence, mise en avant, estompage), ligne 1 (couleur, type). Deux jeux : l'état
     affiché et l'état précédent, pour les fondus enchaînés. */
  var TW = 1024, stCur = new Uint8Array(TW * 2 * 4), stPrev = new Uint8Array(TW * 2 * 4), stTex = gl.createTexture();
  /* Repère de chaque muscle, au repos : axe des fibres (déjà calculé par la préparation du modèle), direction en travers
     des fibres (deuxième axe principal), centre. Les faisceaux sont parallèles à l'axe, tous les 7 mm (au plus serré). */
  var frTex = gl.createTexture(), FR = new Float32Array(TW * 3 * 4);
  (function(){
    var dv = new DataView(data.vb.buffer, data.vb.byteOffset, data.vb.byteLength), mn = M.min, ext = M.ext;
    ELS.forEach(function(e, k){
      if (e.o){ var q0 = (2 * TW + k) * 4; FR[q0] = e.o[0]; FR[q0 + 1] = e.o[1]; FR[q0 + 2] = e.o[2]; }
      if (e.c !== 1 || !e.x || !e.o) return;
      var a = e.x, c = e.o, v0 = e.v[0], n = e.v[1], pas = Math.max(1, Math.floor(n / 500)), C = [0, 0, 0, 0, 0, 0];
      for (var v = v0; v < v0 + n; v += pas){
        var o = v * 16, x = dv.getUint16(o, true) / 65535 * ext + mn[0] - c[0], y = dv.getUint16(o + 2, true) / 65535 * ext + mn[1] - c[1], z = dv.getUint16(o + 4, true) / 65535 * ext + mn[2] - c[2];
        var t = x * a[0] + y * a[1] + z * a[2]; x -= t * a[0]; y -= t * a[1]; z -= t * a[2];
        C[0] += x * x; C[1] += x * y; C[2] += x * z; C[3] += y * y; C[4] += y * z; C[5] += z * z;
      }
      var u = Math.abs(a[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
      for (var it = 0; it < 40; it++){
        var w = [C[0] * u[0] + C[1] * u[1] + C[2] * u[2], C[1] * u[0] + C[3] * u[1] + C[4] * u[2], C[2] * u[0] + C[4] * u[1] + C[5] * u[2]];
        var d = w[0] * a[0] + w[1] * a[1] + w[2] * a[2]; w = [w[0] - d * a[0], w[1] - d * a[1], w[2] - d * a[2]];
        var l = Math.hypot(w[0], w[1], w[2]); if (l < 1e-12) break; u = [w[0] / l, w[1] / l, w[2] / l];
      }
      var q = k * 4; FR[q] = a[0]; FR[q + 1] = a[1]; FR[q + 2] = a[2]; FR[q + 3] = .007;
      q = (TW + k) * 4; FR[q] = u[0]; FR[q + 1] = u[1]; FR[q + 2] = u[2];
      q = (2 * TW + k) * 4; FR[q] = c[0]; FR[q + 1] = c[1]; FR[q + 2] = c[2]; FR[q + 3] = 1;
    });
  })();
  gl.bindTexture(gl.TEXTURE_2D, frTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, TW, 3, 0, gl.RGBA, gl.FLOAT, FR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.bindTexture(gl.TEXTURE_2D, stTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, TW, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, stCur); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

  function tex2d(t, fmt, f, ty, w, h, filt){
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, f, ty, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  /* Cibles : scène multi-échantillonnée (MSAA) résolue dans fbo (couleur, auxiliaire, profondeur), puis deux images
     composées (actuelle et précédente) avant l'anticrénelage final. */
  var MAXS = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) || 0), MSKO = false, SAMPLES = MAXS;
  var msFbo = gl.createFramebuffer(), msC = gl.createRenderbuffer(), msA = gl.createRenderbuffer(), msD = gl.createRenderbuffer();
  var fbo = gl.createFramebuffer(), tC = gl.createTexture(), tA = gl.createTexture(), tD = gl.createTexture();
  var fboF = gl.createFramebuffer(), tF = gl.createTexture(), fboP = gl.createFramebuffer(), tP = gl.createTexture(), FW = 0, FH = 0;
  function cible(w, h){
    if (w === FW && h === FH) return; FW = w; FH = h;
    /* Grande image (téléphone en pleine densité) : 2 échantillons suffisent et ménagent la mémoire. */
    /* Multi-échantillonnage : 4 jusqu'à 6,6 Mpx, 2 jusqu'à 11 Mpx ; au-delà, la densité suffit (anticrénelage final seul). */
    SAMPLES = MSKO ? 0 : Math.min(MAXS, w * h > 11e6 ? 0 : w * h > 6.6e6 ? 2 : 4);
    tex2d(tC, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, w, h, gl.LINEAR); tex2d(tA, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, w, h, gl.NEAREST); tex2d(tD, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, w, h, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tC, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, tA, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tD, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    if (SAMPLES > 1){
      [[msC, gl.RGBA8], [msA, gl.RGBA8], [msD, gl.DEPTH_COMPONENT24]].forEach(function(r){ gl.bindRenderbuffer(gl.RENDERBUFFER, r[0]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, SAMPLES, r[1], w, h); });
      gl.bindFramebuffer(gl.FRAMEBUFFER, msFbo);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, msC); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.RENDERBUFFER, msA); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, msD);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE){ SAMPLES = 0; MSKO = true; }
    }
    [[fboF, tF], [fboP, tP]].forEach(function(p){ tex2d(p[1], gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, w, h, gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, p[0]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, p[1], 0); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  /* Résolution du multi-échantillonnage : chaque attache, puis la profondeur. */
  function resoudre(w, h){
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msFbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbo);
    gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.readBuffer(gl.COLOR_ATTACHMENT1); gl.drawBuffers([gl.NONE, gl.COLOR_ATTACHMENT1]); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
    if (gl.getError() !== gl.NO_ERROR){ SAMPLES = 0; MSKO = true; FW = 0; }
  }
  /* Cible de désignation : 1 pixel. */
  var pfbo = gl.createFramebuffer(), pC = gl.createTexture(), pA = gl.createTexture(), pD = gl.createRenderbuffer();
  [pC, pA].forEach(function(t){ tex2d(t, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, 1, 1, gl.NEAREST); });
  gl.bindRenderbuffer(gl.RENDERBUFFER, pD); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, 1, 1);
  gl.bindFramebuffer(gl.FRAMEBUFFER, pfbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pC, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, pA, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, pD); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  /* ---------- État ---------- */
  var S = {
    couche: opt.couche || 1, style: STYLES[opt.style] ? opt.style : "planche", sel: null,
    a: new Uint8Array(NE), aP: new Uint8Array(NE), styleP: null, xf: 1, xfD: .6, vide: false,
    hl: new Float32Array(NE), thl: new Float32Array(NE), dm: new Float32Array(NE), tdm: new Float32Array(NE),
    cam: {yaw: 0, pitch: 0, dist: 4.6, tx: 0, ty: .86, tz: 0}, camA: null, vyaw: 0, flotte: 0, tFl: 0, dY: 0, dP: 0,
    q: [], q0: [], q1: [], tr: [0, 0, 0], tr0: [0, 0, 0], tr1: [0, 0, 0], poseT: 1, poseD: 1,
    marge: {l: 0, r: 0, t: 0, b: 0}, raf: 0, last: 0, mort: false,
    paper: "#0b0b0c", spot: null, lim: null, d0: 0, gr: new Float32Array(NE).fill(1), grR: new Float32Array(NE), grT: 0,
    /* Éclairage : directions relatives à la vue (x à droite, y en haut, z vers la caméra) et cap de la vue. Sans
       éclairage réglé, les lumières suivent la caméra. */
    rig: null, rigA: null,
    ech: 1, moy: 0, bouge: false, direct: false,
    gh: 0, ghT: 0, ghP: new Uint8Array(NE)
  };
  var RIG0 = {k: [-.55, .72, .42], f: [.72, -.1, .68], r1: [.78, .28, -.56], r2: [-.72, .3, -.6], y: 0, p: 0};
  function nrm(v){ var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  /* Une direction de l'éclairage, dans le repère de la caméra : tournée du cap de l'éclairage, puis ramenée par la vue. */
  function dirVue(v, R){
    if (!R || R.suit) return nrm(v);
    var cy = Math.cos(R.y), sy = Math.sin(R.y), cp = Math.cos(R.p || 0), sp = Math.sin(R.p || 0);
    var y1 = v[1] * cp + v[2] * sp, z1 = -v[1] * sp + v[2] * cp, x = v[0] * cy + z1 * sy, z = -v[0] * sy + z1 * cy, y = y1;
    return nrm([mV[0] * x + mV[4] * y + mV[8] * z, mV[1] * x + mV[5] * y + mV[9] * z, mV[2] * x + mV[6] * y + mV[10] * z]);
  }
  /* Bornes de la caméra autour de la vue choisie : écart de cap et d'inclinaison (radians), zoom relatif au cadrage. */
  function borner(){
    var L = S.lim; if (!L) return;
    if (L.yh != null){ var d = ((S.cam.yaw - L.y + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI, dc = Math.max(-L.yh, Math.min(L.yh, d)); S.cam.yaw += dc - d; }
    if (L.ph != null) S.cam.pitch = Math.max(L.p - L.ph, Math.min(L.p + L.ph, S.cam.pitch));
    if (L.z && S.d0) S.cam.dist = Math.max(S.d0 * L.z[0], Math.min(S.d0 * L.z[1], S.cam.dist));
  }
  for (var i = 0; i < NS; i++){ S.q.push([0, 0, 0, 1]); S.q0.push([0, 0, 0, 1]); S.q1.push([0, 0, 0, 1]); }
  var BM = new Float32Array(NS * 16), bm = []; for (i = 0; i < NS; i++) bm.push(BM.subarray(i * 16, i * 16 + 16));
  var mV = new Float32Array(16), mP = new Float32Array(16), mVP = new Float32Array(16), mT = new Float32Array(16);
  var REGI = {}; M.reg.forEach(function(r, k){ REGI[r] = k; });
  /* Accompagnement en bout de chaîne (retard cinématique) : avant-bras et jambes partent un peu après le reste, poignets
     et mains, pieds davantage ; chacun garde toute la durée du geste, donc arrive aussi après (le poignet suit l'avant-
     bras, puis se pose) : aucun segment n'est accéléré pour rattraper. */
  var RETARD = M.seg.map(function(n){ return /^(main|pied)/.test(n) ? .2 : /^(avantbras|jambe)/.test(n) ? .08 : 0; });
  var POSE_FIN = 1 + Math.max.apply(null, RETARD.concat([0]));
  /* Pour chaque main, l'avant-bras qui la porte (sa traînée dépend de l'ampleur du geste). */
  var MAINS = M.seg.map(function(n){ var m = /^main([LR])$/.exec(n); return m ? M.seg.indexOf("avantbras" + m[1]) : -1; });
  var FOV = (opt.objectif || 22) * Math.PI / 180;       /* 22° ; une planche se dessine presque sans perspective (3°) */
  var segEl = new Uint8Array(NE); (function(){ var u = data.vb; ELS.forEach(function(e, k){ var c = new Uint16Array(NS), a = e.v[0], b = a + e.v[1], st = Math.max(1, Math.floor(e.v[1] / 60)); for (var v = a; v < b; v += st) c[u[v * 16 + 12]]++; var best = 0; for (var s = 1; s < NS; s++) if (c[s] > c[best]) best = s; segEl[k] = best; }); })();

  if (M.fus && S.style === "detail" && S.couche < 2) S.style = "schema";
  function BLO(){ return M.blocs || M.fus && S.couche < 2; }
  function visible(e){ if (e.ex || e.l < S.couche || M.fus && (S.couche < 2) !== !!e.bl) return false; if (e.sch) return true; return S.filtre ? S.filtre(e) : true; }
  /* Fondu enchaîné : l'image d'avant (présence et couleurs) est gardée, puis la nouvelle la remplace en douceur. */
  function avant(duree){
    if (S.xf >= .5 || S.styleP == null){ S.aP.set(S.a); stPrev.set(stCur.subarray(TW * 4, TW * 8), TW * 4); S.styleP = S.style; S.xf = 0; }
    S.xfD = duree == null ? .6 : duree; if (!S.xfD) S.xf = 1;
  }
  function cibles(duree){
    var ch = false, k;
    for (k = 0; k < NE; k++){ var v = visible(ELS[k]) ? 1 : 0; if (v !== S.a[k]){ ch = true; break; } }
    if (!ch) return;
    S.xf = 1;
    for (k = 0; k < NE; k++) S.a[k] = visible(ELS[k]) ? 1 : 0;
    boucle();
  }
  /* Schéma : numéro de cellule de chaque pièce, familles, couleurs. */
  var SCH = window.ATLAS.Schema, CODE = new Uint8Array(NE), schCol = new Float32Array(128 * 3), schOmb = new Float32Array(128 * 3), ABD = SCH ? SCH.IDX.abdos * 2 : 0;
  if (SCH) ELS.forEach(function(e, k){ var g = M.blocs || e.bl ? e.g : SCH.cellule(e, M.seg[segEl[k]]); CODE[k] = g ? SCH.IDX[g] * 2 + (e.s === "L" ? 1 : 0) : 0; });
  /* Familles : 1 blanc (os, cou, bassin : aucun trait entre eux), 2 main et pied, 4 et plus : muscles d'une même masse. */
  var FAMI = new Float32Array(64); if (SCH) SCH.G.forEach(function(g, k){ var n = g[0]; FAMI[k + 1] = /^(os|cou|bassin|pied)$/.test(n) ? 1 : /^main$/.test(n) ? 2 : n === "coupe" ? 60 : /^pec/.test(n) ? 4 : /^trap/.test(n) ? 5 : /^ep_/.test(n) ? 6 : /^(tibia|fib)$/.test(n) ? 7 : /^(abdos|ext)$/.test(n) ? 3 : /^(dorsal|lomb)$/.test(n) ? 9 : 10 + k; });
  function palette(o){
    o = o || {}; var P = SCH.PAL[o.jour ? "jour" : "nuit"], r = o.roles || {}, i; function met(c, q){ var a = hex(q[0]), b = hex(q[1]); for (var j = 0; j < 3; j++){ schCol[c * 3 + j] = a[j]; schOmb[c * 3 + j] = b[j]; } }
    SCH.G.forEach(function(g, k){ [0, 1].forEach(function(sd){ var ro = r[g[0]] || g[0] === "trap_f" && r.trap_h || g[0] === "rhomb" && r.trap_m; if (o.uni && sd === 1 && ro !== "T") ro = null; var q = g[0] === "coupe" ? P.coupe : g[0] === "cheveux" ? P.chev : o.fond && o.fond(g[0]) || (ro ? P[ro] : P.corps); met((k + 1) * 2 + sd, q); }); });
    for (i = 0; i < 8; i++) met(104 + i, [0, 1, 2].length && r.abdos ? P[r.abdos] : o.fond && o.fond("abdos") || P.corps); for (i = 0; i < 8; i++) met(120 + i, P.fer[i]); S.schInk = hex(P.ink); boucle();
  }
  /* Corps détaillé : chaque muscle garde son contour ; les voisins prennent des tons différents d'une même gamme. */
  var CD = new Uint8Array(NE), detCol = new Float32Array(128 * 3), detOmb = new Float32Array(128 * 3), DET = {sel: null, grp: null, jour: false};
  var HAUT = /frontal|occipital|pariétal|temporal|sphéno|ethmo|zygo|maxill|mandibule|nasal|palatin|lacrymal|vomer|cornet|incisive|canine|molaire/i;
  function codesDetail(){
    for (var k = 0; k < NE; k++){ var e = ELS[k], on = DET.sel && DET.sel(e, k); if (e.sch || e.r0 === 0 && e.c > 2 && HAUT.test(e.fr || e.n)){ var ts = S.couche < 2; CD[k] = e.sch ? (ts && e.sch === 1 ? 98 : 0) : (ts ? 0 : 88 + k % 10); continue; } var n = 0, i, q = (e.a || e.n || "") + (e.s || ""); for (i = 0; i < q.length; i++) n = (n * 31 + q.charCodeAt(i)) % 9973;
      CD[k] = e.a === "droit_abdomen" && !DET.grp ? 118 + (e.s === "L" ? 1 : 0) : on ? 100 + n % 3 : e.c === 1 ? (DET.grp ? 1 + DET.grp(e) * 3 + n % 3 : 1 + n % 24) : e.c === 2 ? 74 + n % 8 : e.c === 3 ? 82 + n % 6 : 88 + n % 12; }
    return CD;
  }
  function detail(o){
    Object.assign(DET, o); var J = DET.jour, est = !!DET.sel, i, R = J ? ["#d8402f", "#cd3425", "#e0503f", "#c42d20"] : ["#cf3426", "#bd2a1e", "#dc4534", "#ab2318"], gris = J ? ["#e6ddd9", "#ded4cf", "#ebe3df", "#d8cdc8"] : ["#4d4244", "#443a3c", "#564a4c", "#3d3335"];
    function met(c, a, k){ a = hex(a); for (var j = 0; j < 3; j++){ detCol[c * 3 + j] = a[j]; detOmb[c * 3 + j] = a[j] * (k || (J ? .82 : .62)); } }
    for (i = 1; i <= 60; i++) met(i, DET.grp && (!est || DET.doux) ? DET.gcol[Math.floor((i - 1) / 3)] || "#888888" : est ? gris[i % 4] : R[i % 4]);
    for (i = 61; i <= 73; i++) met(i, est && !DET.doux ? (J ? "#f1ebe8" : "#6a5e5f") : (i % 2 ? "#f2e8da" : "#e8dccb"), J ? .86 : .70);
    for (i = 74; i < 100; i++) met(i, est && !DET.doux ? (J ? "#f4efec" : "#635759") : i < 82 ? "#e9deca" : i < 88 ? "#e2d8c6" : (i % 2 ? "#efe4d0" : "#e6d9c2"), J ? .86 : .68);
    met(98, est ? (J ? "#e6ddd9" : "#4a4042") : J ? "#f3ebe4" : "#eadfd4", J ? .88 : .74);
    for (i = 100; i < 104; i++) met(i, J ? "#ee2013" : "#ff2a1c", .74);
    for (i = 104; i < 112; i++) met(i, est ? (DET.sel({a: "droit_abdomen", c: 1}, -1) ? "#ff2a1c" : gris[i % 4]) : R[(i >> 1) % 2 + (i & 1 ? 1 : 0)], est ? .74 : 0);
    met(112, "#dd9ca2", 1); met(113, "#e6abaf", 1); met(114, "#efe3cf", 1); met(115, "#f6ecd6", 1);
    for (i = 0; i < 8; i++) met(120 + i, SCH.PAL[J ? "jour" : "nuit"].fer[i][0]); S.schInk = hex(SCH.PAL[J ? "jour" : "nuit"].ink); boucle();
  }
  if (SCH) detail({});
  function couleursDans(buf, style){
    var st = STYLES[style] || STYLES.planche, cols = [hex(st.peau), hex(st.muscle), hex(st.conj), hex(st.cart), hex(st.os)], tys = [.2, 1, .6, .5, .4];
    if (st.schema){ var TB = st.schema.d || st.cine && !BLO() ? codesDetail() : CODE; for (var k2 = 0; k2 < NE; k2++) buf[(TW + k2) * 4] = TB[k2]; return; }
    for (var k = 0; k < NE; k++){
      var e = ELS[k], c = (S.teinte && S.teinte(e, k, style)) || cols[e.c], o = (TW + k) * 4;
      /* Légère variation d'une pièce à l'autre : deux muscles voisins ne se confondent pas. */
      var j = st.clean ? 1 : .955 + .09 * ((k * .61803) % 1);
      buf[o] = Math.min(255, c[0] * j * 255); buf[o + 1] = Math.min(255, c[1] * j * 255); buf[o + 2] = Math.min(255, c[2] * j * 255); buf[o + 3] = tys[e.c] * 255;
    }
  }
  function selection(){
    var any = false, k;
    for (k = 0; k < NE; k++){ var on = S.sel && S.sel(ELS[k], k) ? 1 : 0; S.thl[k] = on; if (on) any = true; }
    for (k = 0; k < NE; k++) S.tdm[k] = any && !S.thl[k] && S.estomper ? 1 : 0;
    boucle();
  }

  /* ---------- Coupes ----------
     Plans nets : {id, n (normale au repos, vers ce qu'on garde), p (point du plan), os (segment qui le porte), g (masque des groupes),
     r (rayon où la face de coupe se voit), fuite (chemin parcouru par le plan pour entrer, en mètres)}. */
  var GRP = M.seg.map(function(n){ var c = /R$/.test(n) ? 0 : 1; return /^(bras|avantbras|main|doigts|phal|pouce)/.test(n) ? 1 + c : /^(cuisse|jambe|pied)/.test(n) ? 3 + c : 0; }); while (GRP.length < 25) GRP.push(0);
  /* Pré-calcul unique (< 4 ms) des normales moyennes au repos et du groupe de coupe de chaque pièce. */
  var normEl = new Float32Array(NE * 3), grpEl = new Uint8Array(NE);
  (function(){
    var u = data.vb, dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
    ELS.forEach(function(e, i){
      grpEl[i] = 1 << (GRP[segEl[i]] || 0);
      var sx = 0, sy = 0, sz = 0, n = 0, pas = Math.max(1, Math.floor(e.v[1] / 64));
      for (var v = e.v[0]; v < e.v[0] + e.v[1]; v += pas){
        var o = v * 16; sx += dv.getInt8(o + 8) / 127; sy += dv.getInt8(o + 9) / 127; sz += dv.getInt8(o + 10) / 127; n++;
      }
      if (n){ normEl[i * 3] = sx / n; normEl[i * 3 + 1] = sy / n; normEl[i * 3 + 2] = sz / n; }
    });
  })();
  S.coup = []; var P1c = null, P4c = null;
  function coupes(L, duree){
    L = L || []; var par = {}; S.coup.forEach(function(c){ par[c.id] = c; });
    var N = L.map(function(o){ var a = par[o.id], c = Object.assign({}, o, {k: a ? a.k : 0, v: 1, m: 1}); if (!duree) c.k = 1; else if (a){ c.n0 = nde(a); c.p0 = pde(a); c.m = 0; } return c; }), ids = {}; N.forEach(function(c){ ids[c.id] = 1; });
    if (duree) S.coup.forEach(function(c){ if (!ids[c.id] && c.k > 0){ c.v = 0; N.push(c); } });
    S.coup = N.slice(0, 12); S.coupD = duree || 1; boucle();
  }
  function nde(c){ if (c.m >= 1 || !c.n0) return c.n; var e = easeIO(c.m), n = [0, 1, 2].map(function(i){ return c.n0[i] + (c.n[i] - c.n0[i]) * e; }), l = Math.hypot(n[0], n[1], n[2]) || 1; return [n[0] / l, n[1] / l, n[2] / l]; }
  function pde(c){ if (c.m >= 1 || !c.p0) return c.p; var e = easeIO(c.m); return [0, 1, 2].map(function(i){ return c.p0[i] + (c.p[i] - c.p0[i]) * e; }); }
  function planCoupe(c){ var e = c.k < .5 ? 4 * c.k * c.k * c.k : 1 - Math.pow(-2 * c.k + 2, 3) / 2, f = (1 - e) * (c.fuite || 1), n = nde(c), p = pde(c); return {n: n, p: [p[0] - n[0] * f, p[1] - n[1] * f, p[2] - n[2] * f]}; }
  function garde(L, g, x, y, z){ for (var i = 0; i < L.length; i++){ var c = L[i]; if (c.g & g && !(g === 1 && (c.cx || 0) * x < 0) && c.n[0] * (x - c.p[0]) + c.n[1] * (y - c.p[1]) + c.n[2] * (z - c.p[2]) < 0) return false; } return true; }
  function poserCoupes(u, om){
    var n = S.coup.length, A1 = new Float32Array(48), A2 = new Float32Array(48), A3 = new Float32Array(48), mk = new Int32Array(12), cs = new Float32Array(12);
    S.coup.forEach(function(c, i){ cs[i] = c.cx || 0;
      var q = planCoupe(c), n0 = q.n, p = q.p, m = bm[M.seg.indexOf(c.os)] || bm[0]; A1.set([n0[0], n0[1], n0[2], n0[0] * p[0] + n0[1] * p[1] + n0[2] * p[2]], i * 4); mk[i] = c.g; if (om) return;
      function dir(d, w){ var o = [0, 1, 2].map(function(j){ return m[j] * d[0] + m[4 + j] * d[1] + m[8 + j] * d[2] + w * m[12 + j]; }); return [0, 1, 2].map(function(j){ return mV[j] * o[0] + mV[4 + j] * o[1] + mV[8 + j] * o[2] + w * mV[12 + j]; }); }
      var nv = dir(n0, 0), pv = dir(p, 1); A2.set([nv[0], nv[1], nv[2], nv[0] * pv[0] + nv[1] * pv[1] + nv[2] * pv[2]], i * 4); A3.set([pv[0], pv[1], pv[2], c.r || 9], i * 4);
    });
    gl.uniform1i(u.uCn, n); gl.uniform1iv(u.uCm, mk); gl.uniform4fv(u.uCp, A1); gl.uniform1fv(u.uCs, cs); gl.uniform1iv(u.uGrp, GRP);
    if (!om){ gl.uniform4fv(u.uCv, A2); gl.uniform4fv(u.uCc, A3); gl.uniform1f(u.uCo, S.ortho ? 1 : 0); }
  }
  /* Vers où regarde une pièce, une fois posée (< 0,05 ms grâce à normEl et e.o pré-calculés). */
  function orientation(pose, garder){
    var mats = [], tmp = new Float32Array(16), s, S1 = [0, 0, 0], P1_ = [0, 0, 0], n = 0, os = -1;
    for (s = 0; s < NS; s++){ var m0 = new Float32Array(16); mPivot(tmp, (pose && pose.q && pose.q[M.seg[s]]) || [0, 0, 0, 1], M.pivot[s], s === 0 && pose && pose.t ? pose.t : null); if (M.parent[s] < 0) m0.set(tmp); else mul(m0, mats[M.parent[s]], tmp); mats.push(m0); }
    ELS.forEach(function(e, i){
      if (e.ex || !garder(e, i)) return;
      os = segEl[i]; var m = mats[os], w = Math.max(1, e.v[1]), nx = normEl[i * 3], ny = normEl[i * 3 + 1], nz = normEl[i * 3 + 2], c = e.o || [(e.b[0] + e.b[3]) / 2, (e.b[1] + e.b[4]) / 2, (e.b[2] + e.b[5]) / 2];
      for (var j = 0; j < 3; j++){
        S1[j] += (m[j] * nx + m[4 + j] * ny + m[8 + j] * nz) * w;
        P1_[j] += (m[j] * c[0] + m[4 + j] * c[1] + m[8 + j] * c[2] + m[12 + j]) * w;
      }
      n += w;
    });
    if (!n) return null; var r = [S1[0] / n, S1[1] / n, S1[2] / n]; if (Math.hypot(r[0], r[1], r[2]) > .28) return nrm(r);
    var g = GRP[os], ch = -1, pv = [0, 0, -.02]; if (g){ for (s = 0; s < NS; s++) if (M.parent[s] === os) ch = s; var c0 = [P1_[0] / n, P1_[1] / n, P1_[2] / n], A0 = [0, 1, 2].map(function(j){ var p = M.pivot[os], q = mats[os]; return q[j] * p[0] + q[4 + j] * p[1] + q[8 + j] * p[2] + q[12 + j]; }), B0 = ch < 0 ? A0 : [0, 1, 2].map(function(j){ var p = M.pivot[ch], q = mats[os]; return q[j] * p[0] + q[4 + j] * p[1] + q[8 + j] * p[2] + q[12 + j]; }), d = [B0[0] - A0[0], B0[1] - A0[1], B0[2] - A0[2]], l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1, t = ((c0[0] - A0[0]) * d[0] + (c0[1] - A0[1]) * d[1] + (c0[2] - A0[2]) * d[2]) / l2; pv = [A0[0] + d[0] * t, A0[1] + d[1] * t, A0[2] + d[2] * t]; return nrm([c0[0] - pv[0], c0[1] - pv[1], c0[2] - pv[2]]); }
    return nrm([P1_[0] / n * .5, 0, P1_[2] / n + .03]);
  }
  /* Cadrage rapide (< 1 ms) : test des 8 coins de l'AABB e.b contre les plans de coupe, et échantillonnage borné à 48 sommets seulement si un plan traverse la pièce. */
  function cadreCoupe(L, pose, yaw, pitch, serre, mg, garder){
    var mats = [], tmp = new Float32Array(16), s; for (s = 0; s < NS; s++){ var m0 = new Float32Array(16); mPivot(tmp, (pose && pose.q && pose.q[M.seg[s]]) || [0, 0, 0, 1], M.pivot[s], s === 0 && pose && pose.t ? pose.t : null); if (M.parent[s] < 0) m0.set(tmp); else mul(m0, mats[M.parent[s]], tmp); mats.push(m0); }
    var u = data.vb, dv = new DataView(u.buffer, u.byteOffset, u.byteLength), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), R0 = cy, R2 = -sy, H0 = -sy * sp, H1 = cp, H2 = -cy * sp, Z0 = sy * cp, Z1 = sp, Z2 = cy * cp, a0 = 1e9, a1 = 1e9, a2 = 1e9, b0 = -1e9, b1 = -1e9, b2 = -1e9, bl = M.blocs || M.fus;
    L = L || [];
    function pousser(qx, qy, qz){
      var X = qx * R0 + qz * R2, Y = qx * H0 + qy * H1 + qz * H2, W = qx * Z0 + qy * Z1 + qz * Z2;
      if (X < a0) a0 = X; if (X > b0) b0 = X; if (Y < a1) a1 = Y; if (Y > b1) b1 = Y; if (W < a2) a2 = W; if (W > b2) b2 = W;
    }
    ELS.forEach(function(e, i){
      if (e.ex || (garder ? !garder(e, i) : bl && !M.blocs && !e.bl)) return;
      var bb = e.b, gm = grpEl[i], mt = mats[segEl[i]], dedans = 0, cx, cy2, cz, c;
      if (!L.length) dedans = 8;
      else {
        for (c = 0; c < 8; c++){
          cx = bb[c & 1 ? 3 : 0]; cy2 = bb[c & 2 ? 4 : 1]; cz = bb[c & 4 ? 5 : 2];
          if (garde(L, gm, cx, cy2, cz)) dedans++;
        }
      }
      if (dedans === 8 && !garder){
        for (c = 0; c < 8; c++){
          cx = bb[c & 1 ? 3 : 0]; cy2 = bb[c & 2 ? 4 : 1]; cz = bb[c & 4 ? 5 : 2];
          pousser(mt[0] * cx + mt[4] * cy2 + mt[8] * cz + mt[12], mt[1] * cx + mt[5] * cy2 + mt[9] * cz + mt[13], mt[2] * cx + mt[6] * cy2 + mt[10] * cz + mt[14]);
        }
        return;
      }
      if (dedans === 0 && e.o && !garde(L, gm, e.o[0], e.o[1], e.o[2])) return;
      var pas = Math.max(3, Math.floor(e.v[1] / 48));
      for (var v = e.v[0]; v < e.v[0] + e.v[1]; v += pas){
        var o = v * 16, x = dv.getUint16(o, true) / 65535 * M.ext + M.min[0], y = dv.getUint16(o + 2, true) / 65535 * M.ext + M.min[1], z = dv.getUint16(o + 4, true) / 65535 * M.ext + M.min[2], w = u[o + 14] / 255, i0 = u[o + 12], i1 = u[o + 13], g = GRP[w >= .5 ? i0 : i1];
        if (L.length && !garde(L, 1 << g, x, y, z)) continue;
        var mA = mats[i0], mB = mats[i1], qx = (mA[0] * x + mA[4] * y + mA[8] * z + mA[12]) * w, qy = (mA[1] * x + mA[5] * y + mA[9] * z + mA[13]) * w, qz = (mA[2] * x + mA[6] * y + mA[10] * z + mA[14]) * w;
        if (w < 1){ var w1 = 1 - w; qx += (mB[0] * x + mB[4] * y + mB[8] * z + mB[12]) * w1; qy += (mB[1] * x + mB[5] * y + mB[9] * z + mB[13]) * w1; qz += (mB[2] * x + mB[6] * y + mB[10] * z + mB[14]) * w1; }
        pousser(qx, qy, qz);
      }
    });
    if (a0 > 1e8) return null; var g0 = mg || S.marge, w1 = dimW(), h1 = dimH(), fw = Math.max(.2, 1 - (g0.l + g0.r) / w1), fh = Math.max(.2, 1 - (g0.t + g0.b) / h1), t = Math.tan(FOV / 2), cc = [(a0 + b0) / 2, (a1 + b1) / 2, (a2 + b2) / 2], ex = (b0 - a0) / 2, ey = (b1 - a1) / 2;
    return {yaw: yaw, pitch: pitch, dist: Math.max(ey * (serre || 1.04) / (t * fh), ex * (serre || 1.04) / (t * (w1 / h1) * fw)) + (b2 - a2) * .30, tx: R0 * cc[0] + H0 * cc[1] + Z0 * cc[2], ty: H1 * cc[1] + Z1 * cc[2], tz: R2 * cc[0] + H2 * cc[1] + Z2 * cc[2], ex: ex, ey: ey, X: [a0, b0], Y: [a1, b1]};
  }

  /* ---------- Pose ---------- */
  function matrices(){
    for (var s = 0; s < NS; s++){
      mPivot(mT, S.q[s], M.pivot[s], s === 0 ? S.tr : null);
      if (M.parent[s] < 0) bm[s].set(mT); else mul(bm[s], bm[M.parent[s]], mT);
    }
  }
  matrices();
  function boitePosee(pose, garde, lim){
    var mats = [], tmp = new Float32Array(16), s, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], n = 0;
    for (s = 0; s < NS; s++){
      var m = new Float32Array(16); mPivot(tmp, (pose && pose.q && pose.q[M.seg[s]]) || [0, 0, 0, 1], M.pivot[s], s === 0 && pose && pose.t ? pose.t : null);
      if (M.parent[s] < 0) m.set(tmp); else mul(m, mats[M.parent[s]], tmp); mats.push(m);
    }
    ELS.forEach(function(e, k){
      if (e.c === 0 || e.ex || (garde && !garde(e, k))) return;
      var lo = [e.b[0], e.b[1], e.b[2]], hi = [e.b[3], e.b[4], e.b[5]], c;
      if (lim) for (c = 0; c < 3; c++){ lo[c] = Math.max(lo[c], lim[0][c]); hi[c] = Math.min(hi[c], lim[1][c]); if (lo[c] > hi[c]) return; }
      var mt = mats[segEl[k]];
      for (var i = 0; i < 8; i++){
        var x = i & 1 ? hi[0] : lo[0], y = i & 2 ? hi[1] : lo[1], z = i & 4 ? hi[2] : lo[2];
        var px = mt[0] * x + mt[4] * y + mt[8] * z + mt[12], py = mt[1] * x + mt[5] * y + mt[9] * z + mt[13], pz = mt[2] * x + mt[6] * y + mt[10] * z + mt[14];
        if (px < a[0]) a[0] = px; if (py < a[1]) a[1] = py; if (pz < a[2]) a[2] = pz; if (px > b[0]) b[0] = px; if (py > b[1]) b[1] = py; if (pz > b[2]) b[2] = pz;
      }
      n++;
    });
    return n ? [a, b] : null;
  }
  function poser(pose, duree){
    for (var s = 0; s < NS; s++){ S.q0[s] = S.q[s].slice(); S.q1[s] = (pose && pose.q && pose.q[M.seg[s]]) || [0, 0, 0, 1]; }
    S.tr0 = S.tr.slice(); S.tr1 = (pose && pose.t) || [0, 0, 0];
    S.poseT = 0; S.poseD = duree == null ? 1.4 : duree; if (!S.poseD){ S.poseT = POSE_FIN; for (s = 0; s < NS; s++) S.q[s] = S.q1[s].slice(); S.tr = S.tr1.slice(); matrices(); }
    boucle();
  }

  /* ---------- Caméra ----------
     Mouvements de caméra lents et enveloppés (accélération puis freinage), avec un léger recul au milieu des grands
     déplacements, comme un travelling. */
  function easeIO(t){ t = t < 0 ? 0 : t > 1 ? 1 : t; return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function camVers(c, duree){
    var from = {yaw: S.cam.yaw, pitch: S.cam.pitch, dist: S.cam.dist, tx: S.cam.tx, ty: S.cam.ty, tz: S.cam.tz}, to = Object.assign({}, from, c);
    var dy = to.yaw - from.yaw; dy = ((dy + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; to.yaw = from.yaw + dy;
    if (!duree){ Object.assign(S.cam, to); S.camA = null; boucle(); return; }
    var saut = Math.min(1, Math.abs(dy) / 1.4 + Math.hypot(to.tx - from.tx, to.ty - from.ty) / .6);
    S.camA = {a: from, b: to, t: 0, d: duree, arc: saut * .16 * Math.max(from.dist, to.dist)}; S.vyaw = 0; boucle();
  }
  function boite(region, cote){
    var a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], n = 0, bit = region ? 1 << REGI[region] : 0;
    ELS.forEach(function(e){
      if (e.c === 0 || e.ex) return;
      if (region){ if (e.r0 !== REGI[region] && !(e.c === 4 && (e.r & bit))) return; if (/bras|main|cuisse|jambe/.test(region) && e.s && e.s !== cote) return; }
      for (var c = 0; c < 3; c++){ if (e.b[c] < a[c]) a[c] = e.b[c]; if (e.b[c + 3] > b[c]) b[c] = e.b[c + 3]; } n++;
    });
    return n ? [a, b] : [[-.35, 0, -.2], [.35, 1.72, .2]];
  }
  function dimW(){ return S.capW || canvas.clientWidth || 1; }
  function dimH(){ return S.capH || canvas.clientHeight || 1; }
  function cadrer(bb, yaw, pitch, duree, serre){
    var w = dimW(), h = dimH(), mg = S.marge, fw = Math.max(.2, 1 - (mg.l + mg.r) / w), fh = Math.max(.2, 1 - (mg.t + mg.b) / h);
    var cx = (bb[0][0] + bb[1][0]) / 2, cy = (bb[0][1] + bb[1][1]) / 2, cz = (bb[0][2] + bb[1][2]) / 2;
    var ex = (bb[1][0] - bb[0][0]) / 2, ey = (bb[1][1] - bb[0][1]) / 2, ez = (bb[1][2] - bb[0][2]) / 2;
    var hw = Math.abs(Math.cos(yaw)) * ex + Math.abs(Math.sin(yaw)) * ez, hh = ey * Math.cos(pitch) + Math.hypot(ex, ez) * Math.abs(Math.sin(pitch));
    var k = serre || 1.06, t = Math.tan(FOV / 2), dv = hh * k / (t * fh), dh = hw * k / (t * (w / h) * fw);
    S.d0 = Math.max(dv, dh) + Math.hypot(ex, ez) * .3;
    camVers({yaw: yaw, pitch: pitch, dist: S.d0, tx: cx, ty: cy, tz: cz}, duree);
  }
  function camMat(pw, ph, pick){
    /* Vue orthographique (ombres des planches 2D) : le cadre en mètres c = [x0, x1, y0, y1], de face ou de dos. */
    if (S.ortho){
      var oc = S.ortho.c, ox = (oc[0] + oc[1]) / 2, oy = (oc[2] + oc[3]) / 2;
      lookAt(mV, [ox, oy, S.ortho.dos ? -3 : 3], [ox, oy, 0]);
      S.near = .5; S.far = 6;
      mP.fill(0); mP[0] = 2 / (oc[1] - oc[0]); mP[5] = 2 / (oc[3] - oc[2]); mP[10] = -2 / (S.far - S.near); mP[14] = -(S.far + S.near) / (S.far - S.near); mP[15] = 1;
      mul(mVP, mP, mV); return;
    }
    var c = S.cam, yaw = c.yaw + S.dY, pit = c.pitch + S.dP, cp = Math.cos(pit), d = c.dist + (S.dArc || 0);
    var eye = [c.tx + Math.sin(yaw) * cp * d, c.ty + Math.sin(pit) * d, c.tz + Math.cos(yaw) * cp * d];
    lookAt(mV, eye, [c.tx, c.ty, c.tz]);
    var w = dimW(), h = dimH(), mg = S.marge;
    var sx = (mg.l - mg.r) / w, sy = (mg.b - mg.t) / h;
    S.near = Math.max(.05, d - 2.4); S.far = d + 2.4;
    persp(mP, FOV, pw / ph, S.near, S.far, sx, sy);
    if (pick){ var pm = mT; ident(pm); pm[0] = pw; pm[5] = ph; pm[12] = -pick[0] * pw; pm[13] = -pick[1] * ph; mul(mP, pm, mP); }
    mul(mVP, mP, mV);
  }

  /* ---------- Accessoires ----------
     acc = {p: Float32Array (x y z nx ny nz noeud matiere), n, m: Float32Array(32 * 16)}. Les nœuds bougent avec le geste. */
  var ACC = null, avao = null, avbo = null;
  function accessoires(a){
    if (!a){ ACC = null; boucle(); return; }
    if (!avao){ avao = gl.createVertexArray(); avbo = gl.createBuffer(); gl.bindVertexArray(avao); gl.bindBuffer(gl.ARRAY_BUFFER, avbo); [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(function(q){ gl.enableVertexAttribArray(q[0]); gl.vertexAttribPointer(q[0], q[1], gl.FLOAT, false, 32, q[2]); }); gl.bindVertexArray(null); }
    gl.bindBuffer(gl.ARRAY_BUFFER, avbo); gl.bufferData(gl.ARRAY_BUFFER, a.p, gl.STATIC_DRAW); ACC = a; boucle();
  }
  var MATS = [["#232327", .55], ["#101012", .9], ["#b9bac0", .22], ["#d8201a", .5], ["#060607", .35], ["#3a3a40", .45], ["#0c0b0c", .97], ["#e9e6df", .6]];
  function dessinerAcc(st){
    if (!ACC || st.clean) return;
    var u = P6.u, L = st.lum || {}, R = rigDe(st), kk = cle(st), ma = S.mats || MATS, i;
    gl.useProgram(P6.p); gl.bindVertexArray(avao);
    gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniformMatrix4fv(u.uV, false, mV); gl.uniformMatrix4fv(u.uK, false, ACC.m);
    gl.uniform3fv(u.uLk, dirVue(kk, R)); gl.uniform3fv(u.uLr1, dirVue(R ? R.r1 : RIG0.r1, R));
    gl.uniform3fv(u.uKeyI, L.k || [1, 1, 1]); gl.uniform3fv(u.uSkyI, L.ciel || [.08, .09, .12]); gl.uniform3fv(u.uGndI, L.sol || [.03, .03, .03]); gl.uniform3fv(u.uRimI, L.r || [.4, .4, .5]);
    gl.uniform1f(u.uSch, st.cine ? 2 : st.schema ? 1 : 0); gl.uniform3fv(u.uLf, dirVue(R ? R.f : RIG0.f, R)); gl.uniform1f(u.uExp, L.x || 1); var c = [], r = []; for (i = 0; i < 8; i++){ c = c.concat(hex(ma[i][0])); r.push(ma[i][1]); } gl.uniform3fv(u.uMat, c); gl.uniform1fv(u.uRug, r);
    var ti = S.tint || [1, 1, 1, 0]; gl.uniform4f(u.uTint, ti[0], ti[1], ti[2], ti[3]);
    gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, ombreCine ? shTexC : shTex); gl.uniform1i(u.uSh, 6); gl.activeTexture(gl.TEXTURE0);
    gl.uniformMatrix4fv(u.uLVP, false, mLVP); gl.uniform4f(u.uShP, S.shOff || 0, .0008, 1 / (ombreCine ? SMC : SMW), shOK ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, ACC.n); gl.bindVertexArray(null);
  }
  /* Fantôme : les pièces (muscles) des plans retirés, en verre, par-dessus l'image composée. */
  var gfbo = null, gT, gD, GW = 0, GH = 0;
  function fantome(pw, ph, fboOut){
    var a = S.gh; if (!(a > .004)) return;
    var w = Math.max(2, pw >> 1), h = Math.max(2, ph >> 1), k, any = false, P = S.ghP;
    for (k = 0; k < NE; k++) if (P[k]){ any = true; break; } if (!any) return;
    if (!gfbo){ gfbo = gl.createFramebuffer(); gT = gl.createTexture(); gD = gl.createRenderbuffer(); }
    if (GW !== w || GH !== h){ GW = w; GH = h; tex2d(gT, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, w, h, gl.LINEAR); gl.bindRenderbuffer(gl.RENDERBUFFER, gD); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, gfbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gT, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, gD); }
    var buf = new Uint8Array(TW * 2 * 4); buf.set(stCur); etat2(buf, P);
    gl.bindFramebuffer(gl.FRAMEBUFFER, gfbo); gl.viewport(0, 0, w, h); gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.DEPTH, 0, [1]);
    var u = P5.u; gl.useProgram(P5.p); gl.bindVertexArray(vao); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, stTex); gl.uniform1i(u.uState, 0); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, frTex); gl.uniform1i(u.uFr, 5); gl.activeTexture(gl.TEXTURE0);
    gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniformMatrix4fv(u.uV, false, mV); gl.uniformMatrix4fv(u.uB, false, BM); gl.uniform3fv(u.uMin, M.min); gl.uniform1f(u.uExt, M.ext);
    var gc = hex(S.ghC || "#ff5a4e"); gl.uniform4f(u.uGh, gc[0], gc[1], gc[2], a);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); dessiner(P); gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fboOut); gl.viewport(0, 0, pw, ph); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(P8.p); gl.bindVertexArray(qvao); gl.bindTexture(gl.TEXTURE_2D, gT); gl.uniform1i(P8.u.uC, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.disable(gl.BLEND);
  }
  function etat2(buf, pres){ for (var k = 0; k < NE; k++){ var o = k * 4; buf[o] = pres[k] ? 255 : 0; buf[o + 1] = 0; buf[o + 2] = 0; buf[o + 3] = 255; } gl.bindTexture(gl.TEXTURE_2D, stTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TW, 2, gl.RGBA, gl.UNSIGNED_BYTE, buf); }

  /* ---------- Dessin ---------- */
  function etat(buf, pres, style){ var sc0 = !!(STYLES[style] || {}).schema;
    for (var k = 0; k < NE; k++){ var o = k * 4, g = S.gr[k]; buf[o] = pres[k] && g > .001 && (sc0 || !ELS[k].sch) ? 255 : 0; buf[o + 1] = S.hl[k] * 255; buf[o + 2] = S.dm[k] * 255; buf[o + 3] = Math.round(g * 255); }
    gl.bindTexture(gl.TEXTURE_2D, stTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TW, 2, gl.RGBA, gl.UNSIGNED_BYTE, buf);
  }
  /* Dessin : la lumière vient toujours du haut, un peu à gauche de la vue ; les ombres portées tombent sous les volumes. */
  var CLE = [-.40, .84, .50];
  function cle(st){ var R = S.rig; if (st.cine) return R ? R.k : CI0.k; return BLO() && st.schema ? (S.cleDessin || CLE) : R ? R.k : (st.key ? [st.key[0], st.key[1], st.key[2]] : RIG0.k); }
  function rigDe(st){ if (st.cine) return S.rig; return BLO() && st.schema ? null : S.rig; }
  function scene(pick, style, pres){
    var st = STYLES[style] || STYLES.planche, cu = S.coup.length > 0; if (cu && !P1c) P1c = prog(gl, avecCoupe(VS), avecCoupe(FS)); var PG = cu ? P1c : P1, u = PG.u;
    gl.useProgram(PG.p); gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, stTex); gl.uniform1i(u.uState, 0);
    gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniformMatrix4fv(u.uV, false, mV); gl.uniformMatrix4fv(u.uB, false, BM);
    gl.uniform3fv(u.uMin, M.min); gl.uniform1f(u.uExt, M.ext); gl.uniform1f(u.uPick, pick ? 1 : 0); gl.uniform1f(u.uPickTd, pick && S.pickTd ? 1 : 0);
    gl.uniform3fv(u.uTendon, hex(st.tendon)); gl.uniform3fv(u.uSel, hex(st.sel)); gl.uniform3fv(u.uShade, st.shade); gl.uniform3fv(u.uCore, hex(st.core));
    gl.uniform3fv(u.uRimC, hex(st.rim)); gl.uniform3fv(u.uSpecC, hex(st.spec)); gl.uniform3fv(u.uPaper, hex(st.clean ? "#000000" : S.paper));
    gl.uniform4f(u.uFx, st.coreK || 0, 1, st.clean ? 1 : 0, st.fx);
    var kl = st.key || [-.5, .6, .62]; gl.uniform4f(u.uKey, kl[0], kl[1], kl[2], st.rimK != null ? st.rimK : .5);
    var lx = st.lux || [0, 0, 0, 0]; gl.uniform4f(u.uLux, lx[0], lx[1], lx[2], lx[3]);
    var ti = S.tint || [1, 1, 1, 0]; gl.uniform4f(u.uTint, ti[0], ti[1], ti[2], pick ? 0 : ti[3]);
    var R = rigDe(st), kk = cle(st);
    gl.uniform3fv(u.uLk, dirVue(kk, R)); gl.uniform3fv(u.uLf, dirVue(R ? R.f : RIG0.f, R)); gl.uniform3fv(u.uLr1, dirVue(R ? R.r1 : RIG0.r1, R)); gl.uniform3fv(u.uLr2, dirVue(R ? R.r2 : RIG0.r2, R));
    var br = st.brush || [10, 50, .5, .26]; gl.uniform4f(u.uBr, br[0], br[1], br[2], br[3]);
    var pa = st.paint || [0, 0, 0, 0], rf = R && R.i != null ? R.i : 1; gl.uniform4f(u.uPaint, pa[0], pick ? 0 : pa[1], pa[2], pa[3] * rf);
    gl.uniform3fv(u.uLiC, st.liC || [1, 1, 1]); gl.uniform3fv(u.uSssC, hex(st.sss || "#000000").map(function(x){ return x * .5; })); gl.uniform3fv(u.uFillC, st.fill || [0, 0, 0]);
    gl.uniform3fv(u.uRim1C, hex(st.rim1 || "#000000").map(function(x){ return x * .55; })); gl.uniform3fv(u.uRim2C, hex(st.rim2 || "#000000").map(function(x){ return x * .4; }));
    gl.uniform3fv(u.uOmbreC, hex(st.ombre || "#1b2230")); gl.uniform3fv(u.uInkF, hex(st.ink || "#000000")); gl.uniform1f(u.uPxS, S.pxs || 1);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, frTex); gl.uniform1i(u.uFr, 5); gl.uniform1f(u.uFib, pick ? 0 : (st.fib || 0)); var ec = st.cine ? [8, BLO() ? 250 : 118, BLO() ? 0 : 1, BLO() ? -1 : 0] : BLO() ? [7, 0, 0, -1] : st.schema ? [st.schema.d ? 6 : 5, st.schema.d ? 118 : ABD, st.schema.d ? 0 : -.16, st.schema.d ? 250 : SCH.IDX.main * 2] : st.eco || [0, .004, 0, 0]; gl.uniform4f(u.uEco, pick ? 0 : ec[0], ec[1], ec[2], ec[3]); gl.uniform3fv(u.uEcoA, hex(st.ecoA || "#c65a4c")); gl.uniform3fv(u.uEcoB, hex(st.ecoB || "#8d1f1a")); gl.activeTexture(gl.TEXTURE0);
    if (cu) poserCoupes(u);
    gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, ombreCine ? shTexC : shTex); gl.uniform1i(u.uSh, 6); gl.activeTexture(gl.TEXTURE0);
    gl.uniformMatrix4fv(u.uLVP, false, mLVP); gl.uniform4f(u.uShP, S.shOff || 0, ombreCine ? .0018 : .0011, 1 / SMW, !pick && shOK ? 1 : 0); gl.uniform1f(u.uShR, S.shR || .002);
    if (u.uRapide != null) gl.uniform1f(u.uRapide, S.interagit && !S.capW ? 1 : 0);
    var L = st.lum || {}, ex = L.x != null ? L.x : 1;
    gl.uniform3fv(u.uKeyI, L.k || [1.05, 1, .94]); gl.uniform3fv(u.uFillI, L.f || [.07, .085, .12]); gl.uniform3fv(u.uSkyI, L.ciel || [.085, .095, .12]); gl.uniform3fv(u.uGndI, L.sol || [.035, .028, .028]);
    gl.uniform3fv(u.uRimI, L.r || [.55, .62, .75]); gl.uniform3fv(u.uShLift, L.v || [.0025, .004, .009]); gl.uniform4f(u.uLum, ex, L.at || .2, L.ab || .45, L.s != null ? L.s : .55);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    dessiner(pres);
    gl.bindVertexArray(null);
  }
  function dessiner(pres){
    var a = -1, b = -1;
    for (var k = 0; k <= NE; k++){
      var on = k < NE && pres[k];
      if (on){ if (a < 0) a = ELS[k].i[0]; b = ELS[k].i[0] + ELS[k].i[1]; }
      else if (a >= 0){ gl.drawElements(gl.TRIANGLES, b - a, gl.UNSIGNED_INT, a * 4); a = -1; }
    }
  }
  /* Carte d'ombre : la clé (direction de la vue ramenée dans le monde) regarde la zone cadrée en projection
     orthographique, juste assez large pour la couvrir (résolution maximale en gros plan). */
  function passeOmbre(style, pres){
    var st = STYLES[style] || STYLES.planche; shOK = false;
    if (!shPret || !st.paint || st.clean) return;
    var R = rigDe(st), kk = cle(st), kv = dirVue(kk, R);
    var kw = nrm([mV[0] * kv[0] + mV[1] * kv[1] + mV[2] * kv[2], mV[4] * kv[0] + mV[5] * kv[1] + mV[6] * kv[2], mV[8] * kv[0] + mV[9] * kv[1] + mV[10] * kv[2]]);
    var c, r;
    if (S.ortho){ var oc = S.ortho.c; c = [(oc[0] + oc[1]) / 2, (oc[2] + oc[3]) / 2, 0]; r = Math.max(oc[1] - oc[0], oc[3] - oc[2]) * .62; }
    else { c = [S.cam.tx, S.cam.ty, S.cam.tz]; r = Math.max(.22, Math.min(1.3, (S.cam.dist + (S.dArc || 0)) * Math.tan(FOV / 2) * Math.max(1, dimW() / dimH()) * 1.3)); }
    var D = 3, eye = [c[0] + kw[0] * D, c[1] + kw[1] * D, c[2] + kw[2] * D];
    if (Math.abs(kw[1]) > .98) eye[2] += .01;
    lookAt(mLV, eye, c);
    var n = D - 1.7, f = D + 1.7; mLP.fill(0); mLP[0] = 1 / r; mLP[5] = 1 / r; mLP[10] = -2 / (f - n); mLP[14] = -(f + n) / (f - n); mLP[15] = 1;
    mul(mLVP, mLP, mLV); ombreCine = !!st.cine; if (ombreCine) carteCine(); var TO = ombreCine ? SMC : SMW; S.shOff = 2 * r / TO * 2.6 + (ombreCine ? .0040 : 0); S.shR = (S.ci && S.ci.flou || .0045) / (2 * r);
    if (S.coup.length && !P4c) P4c = prog(gl, avecCoupe(VSS), FSSC); var P4_ = S.coup.length ? P4c : P4, u = P4_.u; gl.useProgram(P4_.p); gl.bindVertexArray(vao); if (S.coup.length) poserCoupes(u, 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ombreCine ? shFboC : shFbo); gl.viewport(0, 0, TO, TO); gl.clearBufferfv(gl.DEPTH, 0, [1]);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, stTex); gl.uniform1i(u.uState, 0);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, frTex); gl.uniform1i(u.uFr, 5); gl.activeTexture(gl.TEXTURE0);
    gl.uniformMatrix4fv(u.uLVP, false, mLVP); gl.uniformMatrix4fv(u.uB, false, BM); gl.uniform3fv(u.uMin, M.min); gl.uniform1f(u.uExt, M.ext);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 4);
    /* mains: 0 : les doigts ne jettent pas d'ombre découpée sur la cuisse. */
    dessiner(S.ci && S.ci.mains === 0 && st.cine ? Array.prototype.map.call(pres, function(v, k){ return ELS[k].g === "main" ? 0 : v; }) : pres);
    if (ACC){ gl.useProgram(P7.p); gl.bindVertexArray(avao); gl.uniformMatrix4fv(P7.u.uLVP, false, mLVP); gl.uniformMatrix4fv(P7.u.uK, false, ACC.m); gl.drawArrays(gl.TRIANGLES, 0, ACC.n); }
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindVertexArray(null);
    shOK = true;
  }
  /* Une image complète d'un état (présence, couleurs, style) composée dans fboOut. */
  function image1(pw, ph, sc, style, pres, buf, fboOut, xf){
    var st = STYLES[style] || STYLES.planche;
    etat(buf, pres, style);
    var ms = SAMPLES > 1 && !st.schema;
    if (!S.vide && (!st.schema || st.cine || BLO() && S.ombres !== false)) { ciseaux(pw, ph, 0); passeOmbre(style, pres); ciseaux(pw, ph, 1); } else shOK = false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms ? msFbo : fbo); gl.viewport(0, 0, pw, ph);
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]); gl.clearBufferfv(gl.DEPTH, 0, [1]);
    if (!S.vide){ scene(false, style, pres); dessinerAcc(st); }
    if (ms) resoudre(pw, ph);
    if (st.schema){ schema(pw, ph, sc, st, fboOut); return; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fboOut); gl.viewport(0, 0, pw, ph); gl.disable(gl.DEPTH_TEST);
    var u = P2.u; gl.useProgram(P2.p); gl.bindVertexArray(qvao);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tC); gl.uniform1i(u.uC, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tA); gl.uniform1i(u.uA, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tD); gl.uniform1i(u.uD, 2);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tP); gl.uniform1i(u.uPrev, 3);
    gl.uniform2f(u.uPx, 1 / pw, 1 / ph); gl.uniform2f(u.uRes, pw, ph);
    gl.uniform4f(u.uCam, S.near, S.far, S.ortho ? 1 : 0, 0); gl.uniform4f(u.uP, sc, st.clean ? 1 : 0, opt.transparent ? 1 : 0, st.ao);
    gl.uniform3fv(u.uBg0, hex(S.capW && st.clair ? "#ffffff" : st.bg0)); gl.uniform3fv(u.uBg1, hex(S.capW && st.clair ? "#ffffff" : st.bg1)); gl.uniform3fv(u.uInk, hex(st.ink));
    var w = dimW(), h = dimH(), mg = S.marge, sp = S.spot || {};
    gl.uniform4f(u.uSpot, sp.x != null ? sp.x : .5 + (mg.l - mg.r) / w / 2, sp.y != null ? sp.y : .52 + (mg.b - mg.t) / h / 2, sp.r || .42, st.pool != null ? st.pool : .6);
    gl.uniform1f(u.uXf, xf);
    var gr = S.capW ? [0, 0] : (st.grade || [0, 0]); gl.uniform4f(u.uGr, gr[0], gr[1], 0, 0);
    gl.uniform3fv(u.uAoT, st.aoT || [0, 0, 0]); gl.uniform4f(u.uPeint, st.peint || 0, 0, 0, 0);
    /* Traits proportionnés à la taille du corps à l'écran : quand on dézoome, ils s'affinent au lieu d'empâter le
       dessin ; ils ne descendent jamais sous un pixel de l'écran. */
    /* Traits d'une épaisseur constante à l'écran (moins d'un point) : le dessin garde le même niveau de détail à tout zoom. */
    gl.uniform1f(u.uLw, Math.max(1, sc * (st.clean ? .95 : .8)));
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
  }
  /* Schéma : 1) vote de voisinage, qui arrondit les formes et avale les miettes ; 2) aplats et trait d'épaisseur constante. */
  var P9 = null, P10 = null, sF = null, sT = null, sW = 0, sH = 0;
  var P11 = null;
  function blocs(pw, ph, sc, st, fboOut){
    if (!P11) P11 = prog(gl, VQ, FV3); var u = P11.u, taille = S.ortho ? ph / (S.ortho.c[3] - S.ortho.c[2]) : ph / (2 * Math.tan(FOV / 2) * S.cam.dist);
    if (S.modele) passeCreux(pw, ph, taille);
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(qvao); gl.useProgram(P11.p); gl.bindFramebuffer(gl.FRAMEBUFFER, fboOut); gl.viewport(0, 0, pw, ph); if (S.modele){ gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, oT); } gl.uniform1i(u.uAo, 3); var kd = dirVue(S.cleDessin || CLE, null); gl.uniform3f(u.uMo, kd[0], kd[1], S.modele || 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tA); gl.uniform1i(u.uA, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tC); gl.uniform1i(u.uF, 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tD); gl.uniform1i(u.uD, 2); gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(u.uPx, 1 / pw, 1 / ph); gl.uniform4f(u.uCam, S.near, S.far, S.ortho ? 1 : 0, S.ortho ? 3 : S.cam.dist + (S.dArc || 0));
    var HALO = 0; /* aucun liseré clair autour des silhouettes, nulle part (demande du client) */
    var w = Math.min(4.6 * sc, Math.max(Math.min(1.4, .7 + taille / 260) * sc, taille * .0066)) * (S.traitK || 1); gl.uniform3f(u.uW, Math.max(1.15, w), Math.max(1, w * .70), Math.max(.8, .6 * sc, w * .38)); gl.uniform1f(u.uH, taille); gl.uniform1fv(u.uFam, FAMI); gl.uniform3i(u.uMain, SCH.IDX.main, SCH.IDX.adduc, SCH.IDX.cheveux); gl.uniform4f(u.uX, HALO * w * .85, S.fondSombre != null ? S.fondSombre : .20, S.modele ? .62 : .68, SCH.IDX.tete); gl.uniform3fv(u.uHal, hex(S.haloC || "#f7f1ec")); gl.uniform3fv(u.uBl, [].concat([].slice.call(schCol, SCH.IDX.os * 6, SCH.IDX.os * 6 + 3), [].slice.call(schOmb, SCH.IDX.os * 6, SCH.IDX.os * 6 + 3)));
    gl.uniform3fv(u.uC, schCol); gl.uniform3fv(u.uO, schOmb); gl.uniform3fv(u.uInk, S.schInk || [0, 0, 0]); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
  }
  /* Cinéma : les creux (demi-définition), puis la mise en tons. */
  var CI0 = {k: [-.80, .62, .18], f: [.86, -.05, .35], r: [.80, .30, -.52], kI: 1, fI: .13, rI: 1, seuil: .24, bord: .035, demi: .38, creux: .55, rond: 1.25, grain: .30, lampe: [1, 1, 1], contre: null, noir: [0, 0, 0], teinte: 0, contour: 0, encre: 1, eclat: .55, centre: null, rayon: 0, doux: .5, flou: .0045, fin: .011};
  /* En clair-obscur, le dentelé, les obliques et la bande blanche forment une seule surface : pas de zigzag sur le flanc. */
  function flanc(){ return BLO() && !(S.ci && S.ci.teinte > .3) ? [SCH.IDX.oblique, SCH.IDX.dentele, SCH.IDX.os] : [-1, -1, -1]; }
  var P12 = null, P13 = null, oF = null, oT = null, oW = 0, oH = 0;
  function passeCreux(pw, ph, taille){
    if (!P12){ P12 = prog(gl, VQ, FVO); oF = gl.createFramebuffer(); oT = gl.createTexture(); } var kAO = !S.interagit && !TEL_M ? 1 : .75, w2 = Math.max(2, Math.round(pw * kAO)), h2 = Math.max(2, Math.round(ph * kAO)), u = P12.u;
    if (oW !== w2 || oH !== h2){ oW = w2; oH = h2; tex2d(oT, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, w2, h2, gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, oF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, oT, 0); }
    function tx(n, t, l){ gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(l, n); }
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(qvao); gl.useProgram(P12.p); gl.bindFramebuffer(gl.FRAMEBUFFER, oF); gl.viewport(0, 0, w2, h2); ciseaux(pw, ph, kAO);
    tx(0, tA, u.uA); tx(1, tD, u.uD); gl.uniform2f(u.uPx, 1 / w2, 1 / h2); gl.uniform4f(u.uCam, S.near, S.far, S.ortho ? 1 : 0, 0); gl.uniform1f(u.uH, taille * kAO); gl.uniform3iv(u.uFl, STYLES[S.style] && STYLES[S.style].cine ? flanc() : [-1, -1, -1]); gl.drawArrays(gl.TRIANGLES, 0, 3); ciseaux(pw, ph, 1);
  }
  function cine(pw, ph, sc, fboOut){
    var C = Object.assign({}, CI0, S.ci || {}), taille = S.ortho ? ph / (S.ortho.c[3] - S.ortho.c[2]) : ph / (2 * Math.tan(FOV / 2) * S.cam.dist), u; passeCreux(pw, ph, taille); if (!P13) P13 = prog(gl, VQ, FVC);
    function tx(n, t, l){ gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(l, n); }
    u = P13.u; gl.useProgram(P13.p); gl.bindFramebuffer(gl.FRAMEBUFFER, fboOut); gl.viewport(0, 0, pw, ph); tx(0, tA, u.uA); tx(1, tC, u.uF); tx(2, tD, u.uD); tx(3, oT, u.uAo); gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(u.uPx, 1 / pw, 1 / ph); gl.uniform4f(u.uCam, S.near, S.far, S.ortho ? 1 : 0, 0); gl.uniform4f(u.uK, C.kI, C.fI, C.rI, C.seuil); gl.uniform4f(u.uT, C.bord, C.demi, C.creux, C.grain); gl.uniform4f(u.uM, C.teinte, C.contour, C.encre, C.eclat);
    var po = [0, 0, 0, 0]; if (C.rayon > 0){ var w = C.centre || [S.cam.tx, S.cam.ty, S.cam.tz], cw = mVP[3] * w[0] + mVP[7] * w[1] + mVP[11] * w[2] + mVP[15]; po = [((mVP[0] * w[0] + mVP[4] * w[1] + mVP[8] * w[2] + mVP[12]) / cw * .5 + .5) * pw, ((mVP[1] * w[0] + mVP[5] * w[1] + mVP[9] * w[2] + mVP[13]) / cw * .5 + .5) * ph, C.rayon * taille, C.doux]; } gl.uniform4fv(u.uPo, po);
    gl.uniform2f(u.uRo, C.role || 0, C.amb || 0); gl.uniform3fv(u.uLa, C.lampe); gl.uniform3fv(u.uLr, C.contre || C.lampe); gl.uniform3fv(u.uN, C.noir); gl.uniform1f(u.uGe, S.capW || !C.vif ? 0 : Math.floor(performance.now() / 83) % 61); gl.uniform1f(u.uSc, sc); gl.uniform1i(u.uTe, SCH.IDX.tete); gl.uniform3iv(u.uFl, flanc()); gl.uniform1i(u.uFc, S.coup.length ? SCH.IDX.coupe * 2 : 0); var lv = dirVue(C.k, S.rig), lr = dirVue(C.r, S.rig), ll = Math.hypot(lr[0], lr[1]) || 1; gl.uniform2f(u.uRd, lr[0] / ll * taille * C.fin, lr[1] / ll * taille * C.fin); gl.uniform3f(u.uLv, lv[0], lv[1], C.rond);
    gl.uniform1f(u.uW, Math.max(1.1, Math.min(3.4 * sc, taille * .0042)) * (S.traitK || 1) * (BLO() ? 1 : .7)); gl.uniform1f(u.uLis, BLO() ? Math.max(1.5, taille * .0065) : Math.max(1, taille * .0022));
    if (u.uRapide != null) gl.uniform1f(u.uRapide, S.interagit && !S.capW ? 1 : 0);
    gl.uniform3fv(u.uC, BLO() ? schCol : detCol); gl.uniform3fv(u.uO, BLO() ? schOmb : detOmb); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
  }
  function schema(pw, ph, sc, st, fboOut){
    if (st.cine) return cine(pw, ph, sc, fboOut);
    if (BLO()) return blocs(pw, ph, sc, st, fboOut);
    if (!P9){ P9 = prog(gl, VQ, FV1); P10 = prog(gl, VQ, FV2); sF = [gl.createFramebuffer(), gl.createFramebuffer()]; sT = [gl.createTexture(), gl.createTexture()]; }
    if (sW !== pw || sH !== ph){ sW = pw; sH = ph; sT.forEach(function(t, i){ tex2d(t, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, pw, ph, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, sF[i]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); }); }
    var u = P9.u, taille = S.ortho ? ph / (S.ortho.c[3] - S.ortho.c[2]) : ph / (2 * Math.tan(FOV / 2) * S.cam.dist), src = tA; gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(qvao); gl.activeTexture(gl.TEXTURE0);
    gl.useProgram(P9.p); gl.uniform1i(u.uA, 0); gl.uniform2f(u.uPx, 1 / pw, 1 / ph);
    for (var i = 0; i < 2; i++){ gl.bindFramebuffer(gl.FRAMEBUFFER, sF[i]); gl.viewport(0, 0, pw, ph); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform1f(u.uR, Math.max(1.2, taille * (i ? .0062 : .0095) * (st.schema.r || 1))); gl.drawArrays(gl.TRIANGLES, 0, 3); src = sT[i]; }
    u = P10.u; gl.useProgram(P10.p); gl.bindFramebuffer(gl.FRAMEBUFFER, fboOut); gl.uniform1i(u.uA, 0); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform2f(u.uPx, 1 / pw, 1 / ph);
    gl.uniform1f(u.uW, Math.max(1, S.trait != null ? S.trait * sc : Math.min(4.4 * sc, Math.max(1.5 * sc, taille * .0062 * (st.schema.w || 1))))); gl.uniform1f(u.uD, st.schema.d ? 1 : 0); gl.uniform3fv(u.uC, st.schema.d ? detCol : schCol); gl.uniform3fv(u.uO, st.schema.d ? detOmb : schOmb); gl.uniform3fv(u.uInk, S.schInk || [0, 0, 0]);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
  }
  /* Ne peindre qu'une bande de l'image (vue d'ensemble de la planche : une figure sur trois) : S.bande = [gauche, largeur] en points. */
  function ciseaux(pw, ph, k){ if (!S.bande) return; if (!k){ gl.disable(gl.SCISSOR_TEST); return; } var e = pw / dimW() * k; gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.max(0, Math.floor(S.bande[0] * e) - 2), 0, Math.ceil(S.bande[1] * e) + 4, Math.ceil(ph * k)); }
  var TEL_M = Math.min(screen.width || 1e4, screen.height || 1e4) < 860, SUR = TEL_M ? 1.25 : 1.5, PALIERS = [.85, 1], TMAX = Math.min(8192, gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096);
  function rendre(){
    /* Au repos, une seule image en pleine définition ; en mouvement, l'œil ne voit pas le détail : deux points par pixel suffisent, le doigt est suivi sans retard. */
    var dpr = Math.min(window.devicePixelRatio || 1, opt.dprMax || 3), sc = Math.max(1, dpr), w = dimW(), h = dimH(), mouv = S.bouge || S.interagit;
    if (!S.capW) sc = S.interagit ? Math.min(sc, 1.7) * S.ech : mouv ? Math.min(sc * 1.25, TEL_M ? 2 : 2.25) : sc * SUR;
    var pxMax = mouv ? (TEL_M ? 3e6 : 6.5e6) : (TEL_M ? 7.5e6 : 16e6);
    while (w * h * sc * sc > pxMax || Math.max(w, h) * sc > TMAX) sc *= .96;
    var pw = Math.max(2, Math.round(w * sc)), ph = Math.max(2, Math.round(h * sc));
    if (S.capW){ pw = S.capW; ph = S.capH; sc = Math.max(1, pw / 900); }
    S.pxs = sc;
    if (canvas.width !== pw || canvas.height !== ph){ canvas.width = pw; canvas.height = ph; }
    cible(pw, ph); camMat(pw, ph); ciseaux(pw, ph, 1);
    couleursDans(stCur, S.style);
    var fondu = S.xf < 1 && !S.capW;
    if (fondu){ image1(pw, ph, sc, S.styleP, S.aP, stPrev, fboP, 1); }
    image1(pw, ph, sc, S.style, S.a, stCur, fboF, fondu ? easeIO(S.xf) : 1);
    ciseaux(pw, ph, 0); fantome(pw, ph, fboF); ciseaux(pw, ph, 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, pw, ph);
    var u = P3.u; gl.useProgram(P3.p); gl.bindVertexArray(qvao);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tF); gl.uniform1i(u.uC, 0);
    gl.uniform2f(u.uPx, 1 / pw, 1 / ph);
    var st = STYLES[S.style] || STYLES.planche;
    gl.uniform4f(u.uF, st.clean || S.capW || opt.transparent ? 0 : .38, 0, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
    ciseaux(pw, ph, 0);
    if (opt.apresRendu) opt.apresRendu();
  }

  /* ---------- Animation ---------- */
  function pas(dt){
    var actif = false, k, v;
    S.grT += dt;
    if (S.gh !== S.ghT){ var dg = dt * .9; S.gh = S.ghT > S.gh ? Math.min(S.ghT, S.gh + dg) : Math.max(S.ghT, S.gh - dg); actif = true; }
    for (k = 0; k < NE; k++) if (S.gr[k] < 1){ var tg = (S.grT - S.grR[k]) / .32; S.gr[k] = tg <= 0 ? 0 : tg >= 1 ? 1 : Math.max(.002, 1 - Math.pow(1 - tg, 3)); actif = true; }
    for (k = 0; k < NE; k++){
      if (S.hl[k] !== S.thl[k]){ v = S.hl[k] + (S.thl[k] > S.hl[k] ? 1 : -1) * dt * 4; S.hl[k] = S.thl[k] > S.hl[k] ? Math.min(S.thl[k], v) : Math.max(S.thl[k], v); actif = true; }
      if (S.dm[k] !== S.tdm[k]){ v = S.dm[k] + (S.tdm[k] > S.dm[k] ? 1 : -1) * dt * 3.2; S.dm[k] = S.tdm[k] > S.dm[k] ? Math.min(S.tdm[k], v) : Math.max(S.tdm[k], v); actif = true; }
    }
    if (S.xf < 1){ S.xf = Math.min(1, S.xf + dt / S.xfD); actif = true; }
    S.dArc = 0;
    if (S.camA){
      var ca = S.camA; ca.t += dt / ca.d; var e = easeIO(ca.t);
      ["yaw", "pitch", "dist", "tx", "ty", "tz"].forEach(function(p){ S.cam[p] = ca.a[p] + (ca.b[p] - ca.a[p]) * e; });
      S.dArc = Math.sin(Math.PI * Math.min(1, ca.t)) * ca.arc;
      if (ca.t >= 1){ S.camA = null; S.dArc = 0; } actif = true;
    } else if (Math.abs(S.vyaw) > 1e-4){ S.cam.yaw += S.vyaw * dt; S.vyaw *= Math.pow(.04, dt); actif = true; }
    /* Respiration de la caméra (accueil) : une oscillation très lente, quand rien d'autre ne bouge. */
    if (S.flotte){ S.tFl += dt; var amp = Math.min(1, S.tFl / 2) * S.flotte; S.dY = Math.sin(S.tFl * .36) * amp; S.dP = Math.sin(S.tFl * .23 + 1) * amp * .25; actif = true; }
    else if (S.dY || S.dP){ S.dY *= Math.pow(.02, dt); S.dP *= Math.pow(.02, dt); if (Math.abs(S.dY) < 1e-4) S.dY = S.dP = 0; actif = true; }
    if (S.coup.length){ var cd = dt / S.coupD, fini = false; S.coup.forEach(function(c){ var k1 = c.v ? Math.min(1, c.k + cd) : Math.max(0, c.k - cd); if (k1 !== c.k){ c.k = k1; actif = true; } if (c.m < 1){ c.m = Math.min(1, c.m + cd); actif = true; } if (!c.v && !c.k) fini = true; }); if (fini){ S.coup = S.coup.filter(function(c){ return c.v || c.k; }); actif = true; } }
    if (S.rigA){
      var ra = S.rigA; ra.t += dt / ra.d; var re = easeIO(Math.max(0, ra.t)), R0 = ra.a, R1 = ra.b, R = {};
      ["k", "f", "r1", "r2"].forEach(function(n){ R[n] = nrm([R0[n][0] + (R1[n][0] - R0[n][0]) * re, R0[n][1] + (R1[n][1] - R0[n][1]) * re, R0[n][2] + (R1[n][2] - R0[n][2]) * re]); });
      var dyr = ((R1.y - R0.y + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      R.y = R0.y + dyr * re; R.p = (R0.p || 0) + ((R1.p || 0) - (R0.p || 0)) * re; R.i = (R0.i != null ? R0.i : 1) + ((R1.i != null ? R1.i : 1) - (R0.i != null ? R0.i : 1)) * re;
      R.suit = R1.suit; S.rig = R; if (ra.t >= 1){ S.rig = R1; S.rigA = null; } actif = true;
    }
    if (S.poseT < POSE_FIN){
      S.poseT = Math.min(POSE_FIN, S.poseT + dt / S.poseD); var pe = easeIO(S.poseT);
      for (var s = 0; s < NS; s++){
        var lg = RETARD[s], ps = lg ? easeIO(S.poseT - lg) : pe; S.q[s] = qSlerp(S.q0[s], S.q1[s], ps);
        if (MAINS[s] >= 0){
          var qa = S.q0[MAINS[s]], qb = S.q1[MAINS[s]], dq = Math.abs(qa[0] * qb[0] + qa[1] * qb[1] + qa[2] * qb[2] + qa[3] * qb[3]), ang = 2 * Math.acos(Math.min(1, dq)) * 180 / Math.PI;
          var tr = Math.sin(Math.PI * Math.max(0, Math.min(1, (S.poseT - .08) / (POSE_FIN - .08)))), amp = Math.min(22, 4 + ang * .45);
          if (amp > 4.5) S.q[s] = qMul(S.q[s], qAxe(1, 0, 0, amp * tr));
        }
      }
      for (k = 0; k < 3; k++) S.tr[k] = S.tr0[k] + (S.tr1[k] - S.tr0[k]) * pe;
      matrices(); actif = true;
    }
    return actif;
  }
  function image(t){
    S.raf = 0; if (S.mort) return;
    var dt = Math.min(.12, S.last ? (t - S.last) / 1000 : .016); S.last = t;
    var actif = pas(dt), continu = S.ticAct && t - S.ticAct < 120; S.ticAct = t;
    var brut = continu && S.tPrec ? t - S.tPrec : 0; S.tPrec = t;
    if (brut > 4 && brut < 200){ S.moy = S.moy ? S.moy * .85 + brut * .15 : brut; var np = PALIERS.indexOf(S.ech); S.nIm = (S.nIm || 0) + 1; if (S.moy > 30 && np > 0 && S.nIm > 10){ S.ech = PALIERS[np - 1]; S.nIm = 0; S.moy = 0; } else if (S.moy && S.moy < 13 && np < PALIERS.length - 1 && S.nIm > 80){ S.ech = PALIERS[np + 1]; S.nIm = 0; S.moy = 0; } }
    var net = !actif && !S.direct && !S.interagit;
    if (net && S.bouge){ clearTimeout(S.tNet); S.tNet = setTimeout(function(){ if (!S.interagit && !S.raf){ S.bouge = false; boucle(); } }, 120); }
    else if (!net){ clearTimeout(S.tNet); S.bouge = true; }
    S.direct = false;
    if (!S.pause) rendre();
    if (opt.surImage) opt.surImage(actif);
    /* Une seule image demandée à la fois, même si surImage en a déjà demandé une (sinon les boucles se multiplient). */
    if (actif && !S.pause) boucle(); else if (!S.raf) S.last = 0;
  }
  function boucle(){ if (!S.raf && !S.mort && !S.pause) S.raf = requestAnimationFrame(image); }

  /* ---------- Désignation ---------- */
  function viser(x, y){
    var w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, nx = x / w * 2 - 1, ny = 1 - y / h * 2;
    camMat(canvas.width, canvas.height, [nx, ny]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, pfbo); gl.viewport(0, 0, 1, 1); gl.clearBufferfv(gl.COLOR, 0, [1, 1, 0, 1]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]); gl.clearBufferfv(gl.DEPTH, 0, [1]);
    etat(stCur, S.a); scene(true, S.style, S.a);
    var px = new Uint8Array(4); gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    /* Normale de la surface touchée : repère de la caméra, ramenée dans celui du monde (rotation inverse de la vue). */
    var pn = new Uint8Array(4); gl.readBuffer(gl.COLOR_ATTACHMENT1); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pn);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    S.nVise = null;
    if (px[2] < 128) return -1; var id = px[0] + px[1] * 256;
    if (pn[3] > 128){ var a = pn[0] / 127.5 - 1, b = pn[1] / 127.5 - 1, c = pn[2] / 127.5 - 1; S.nVise = [mV[0] * a + mV[1] * b + mV[2] * c, mV[4] * a + mV[5] * b + mV[6] * c, mV[8] * a + mV[9] * b + mV[10] * c]; }
    return id < NE ? id : -1;
  }
  /* Ancres des légendes : pour chaque pièce visible, le pixel de la pièce le plus proche du centre de sa surface
     visible, et la taille de cette surface. Coordonnées de 0 à 1. */
  var dernierPlan = null, afbo = null, aC, aA, aD, AW = 0, AH = 0;
  function ancres(w, h){
    if (!afbo){ afbo = gl.createFramebuffer(); aC = gl.createTexture(); aA = gl.createTexture(); aD = gl.createRenderbuffer(); }
    if (w !== AW || h !== AH){
      AW = w; AH = h;
      [aC, aA].forEach(function(t){ tex2d(t, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, w, h, gl.NEAREST); });
      gl.bindRenderbuffer(gl.RENDERBUFFER, aD); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, afbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, aC, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, aA, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, aD); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    }
    camMat(w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, afbo); gl.viewport(0, 0, w, h); gl.clearBufferfv(gl.COLOR, 0, [1, 1, 0, 1]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]); gl.clearBufferfv(gl.DEPTH, 0, [1]);
    etat(stCur, S.a); scene(true, S.style, S.a);
    var px = new Uint8Array(w * h * 4); gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    dernierPlan = px;
    var sx = new Float32Array(NE), sy = new Float32Array(NE), n = new Uint32Array(NE), x, y, id, o;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++){ o = (y * w + x) * 4; if (px[o + 2] < 128) continue; id = px[o] + px[o + 1] * 256; if (id >= NE) continue; sx[id] += x; sy[id] += y; n[id]++; }
    var bd = new Float32Array(NE).fill(1e9), bx = new Float32Array(NE), by = new Float32Array(NE);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++){ o = (y * w + x) * 4; if (px[o + 2] < 128) continue; id = px[o] + px[o + 1] * 256; if (id >= NE) continue; var dx = x - sx[id] / n[id], dy = y - sy[id] / n[id], d = dx * dx + dy * dy; if (d < bd[id]){ bd[id] = d; bx[id] = x; by[id] = y; } }
    var out = []; for (id = 0; id < NE; id++) if (n[id]) out.push({k: id, x: (bx[id] + .5) / w, y: 1 - (by[id] + .5) / h, n: n[id] / (w * h)});
    return out;
  }
  /* Point de la pièce k, dans le repère de son os, qui se projette aujourd'hui en (px, py), à la profondeur de la pièce. */
  function ancrer(k, px, py){
    var a = projeter(k), m = bm[segEl[k]], o = ELS[k].o, E = .05; if (!a) return null;
    function loc(d){ return [0, 1, 2].map(function(j){ return o[j] + m[j * 4] * d[0] + m[j * 4 + 1] * d[1] + m[j * 4 + 2] * d[2]; }); }
    var R = [mV[0], mV[4], mV[8]], H = [mV[1], mV[5], mV[9]], ex = projeter(k, loc(R.map(function(v){ return v * E; }))), ey = projeter(k, loc(H.map(function(v){ return v * E; })));
    var dx = (px - a.x) / (ex.x - a.x) * E, dy = (py - a.y) / (ey.y - a.y) * E; return loc([0, 1, 2].map(function(j){ return R[j] * dx + H[j] * dy; }));
  }
  /* Quelle pièce est visible à chaque pixel (0 : aucune ; 65535 : une face de coupe ; sinon numéro + 1), en w × h, première ligne en haut. */
  function plan(w, h){ ancres(w, h); var r = new Uint16Array(w * h); for (var y = 0; y < h; y++) for (var x = 0; x < w; x++){ var o = ((h - 1 - y) * w + x) * 4; if (dernierPlan[o + 2] >= 128) r[y * w + x] = dernierPlan[o] + dernierPlan[o + 1] * 256 + 1; else if (dernierPlan[o + 2] > 40) r[y * w + x] = 65535; } return r; }
  /* Relevé unique : ancres + silhouette en une seule passe WebGL et un seul readPixels. */
  function releve(w, h, W, H){
    var an = ancres(w, h), p0 = W / w, S0 = {x0: 1e9, x1: -1e9, g: [], d: [], p: H / h}, x, y;
    for (y = 0; y < h; y++){
      var a = 1e9, b = -1e9, row = (h - 1 - y) * w;
      for (x = 0; x < w; x++){ var o = (row + x) * 4; if (dernierPlan[o + 2] > 40){ if (a > 1e8) a = x * p0; b = (x + 1) * p0; } }
      S0.g.push(a); S0.d.push(b); if (a < S0.x0) S0.x0 = a; if (b > S0.x1) S0.x1 = b;
    }
    return {an: an, s: S0};
  }
  function projeter(k, pt){
    var e = ELS[k], p = pt || e.o, m = bm[segEl[k]];
    var x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], z = m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14];
    camMat(canvas.width, canvas.height);
    var cw = mVP[3] * x + mVP[7] * y + mVP[11] * z + mVP[15]; if (cw <= 0) return null;
    var cx = (mVP[0] * x + mVP[4] * y + mVP[8] * z + mVP[12]) / cw, cy = (mVP[1] * x + mVP[5] * y + mVP[9] * z + mVP[13]) / cw;
    return {x: (cx * .5 + .5) * (canvas.clientWidth || 1), y: (1 - (cy * .5 + .5)) * (canvas.clientHeight || 1), z: cw};
  }

  for (i = 0; i < NE; i++) S.a[i] = visible(ELS[i]) ? 1 : 0;
  couleursDans(stCur, S.style);

  var api = {
    meta: M, els: ELS, etat: S, styles: STYLES,
    couche: function(n, duree, pop){
      S.couche = Math.max(1, Math.min(7, n)); if (M.fus && (S.style === "detail" || S.style === "schema")){ S.style = S.couche < 2 ? "schema" : "detail"; S.xf = 1; } cibles(duree);
      /* Les muscles du plan qui devient la surface surgissent l'un après l'autre, du haut vers le bas. */
      if (pop){ S.grT = 0; ELS.forEach(function(e, k){ if (e.c === 1 && !e.ex && e.l === S.couche && S.a[k]){ S.gr[k] = 0; S.grR[k] = Math.max(0, Math.min(1, (1.85 - (e.o ? e.o[1] : 1)) / 1.85)) * .3; } }); boucle(); }
    },
    filtre: function(fn, duree){ S.filtre = fn || null; cibles(duree); },
    fusion: !!M.fus,
    style: function(s){ s = STYLES[s] ? s : "planche"; if (M.fus && (s === "detail" || s === "schema")) s = S.couche < 2 ? "schema" : "detail"; if (s === S.style) return; S.style = s; S.xf = 1; boucle(); },
    theme: function(o){ Object.assign(S, o); boucle(); },
    selection: function(fn, estomper){ S.sel = fn || null; S.estomper = !!estomper; selection(); },
    palette: palette, detail: detail, trait: function(w){ S.trait = w; boucle(); }, centres: function(){ return CODE; },
    teinte: function(fn){ S.teinte = fn || null; boucle(); },
    /* Apparition depuis le noir : l'image précédente est vide. */
    depuisNoir: function(duree){ S.aP.fill(0); S.styleP = S.style; S.xf = 0; S.xfD = duree || .9; boucle(); },
    /* Fantôme des plans retirés : force de 0 (rien) à 1. */
    fantome: function(fn, a, coul){ if (fn) for (var k = 0; k < NE; k++) S.ghP[k] = !ELS[k].ex && fn(ELS[k], k) ? 1 : 0; S.ghT = fn ? a : 0; if (coul) S.ghC = coul; boucle(); },
    accessoires: accessoires, noeuds: function(){ boucle(); }, matieres: function(m){ S.mats = m || null; boucle(); },
    /* Pose imposée d'un coup (geste d'un exercice) : quaternions par segment, translation du bassin. */
    poseDirecte: function(q, t){ for (var s = 0; s < NS; s++){ var v = q[M.seg[s]] || [0, 0, 0, 1]; S.q[s] = v; S.q0[s] = v; S.q1[s] = v; } S.tr = t.slice(); S.tr0 = t.slice(); S.tr1 = t.slice(); S.poseT = POSE_FIN; S.direct = true; matrices(); boucle(); },
    viser: viser, projeter: projeter, ancrer: ancrer, plan: plan, ancres: ancres, releve: releve, boitePosee: boitePosee, actif: function(){ return !!S.raf; }, boite: boite, cadrer: cadrer, camVers: camVers, poser: poser,
    tourner: function(d, vitesse){ S.camA = null; S.cam.yaw += d; if (vitesse != null) S.vyaw = vitesse; borner(); boucle(); },
    incliner: function(d){ S.camA = null; S.cam.pitch = Math.max(-.6, Math.min(.75, S.cam.pitch + d)); borner(); boucle(); },
    zoomer: function(f, min, max){ S.camA = null; S.cam.dist = Math.max(min || .35, Math.min(max || 7, S.cam.dist * f)); borner(); boucle(); },
    /* Vise une caméra calculée par cadreCoupe et en fait la distance de référence du zoom. */
    viserCam: function(c, duree){ S.d0 = c.dist; camVers({yaw: c.yaw, pitch: c.pitch, dist: c.dist, tx: c.tx, ty: c.ty, tz: c.tz}, duree); },
    limites: function(l){ S.lim = l || null; },
    /* Animation pilotée de l'extérieur (défilement de l'accueil) : caméra calculée sans l'animer, réglée d'un coup,
       pose intermédiaire entre deux poses. */
    camPour: function(bb, yaw, pitch, serre, mg){
      var g = S.marge; S.marge = mg || g; var w = dimW(), h = dimH(), m = S.marge, fw = Math.max(.2, 1 - (m.l + m.r) / w), fh = Math.max(.2, 1 - (m.t + m.b) / h);
      var cx = (bb[0][0] + bb[1][0]) / 2, cy = (bb[0][1] + bb[1][1]) / 2, cz = (bb[0][2] + bb[1][2]) / 2, ex = (bb[1][0] - bb[0][0]) / 2, ey = (bb[1][1] - bb[0][1]) / 2, ez = (bb[1][2] - bb[0][2]) / 2;
      var hw = Math.abs(Math.cos(yaw)) * ex + Math.abs(Math.sin(yaw)) * ez, hh = ey * Math.cos(pitch) + Math.hypot(ex, ez) * Math.abs(Math.sin(pitch));
      var k = serre || 1.06, t = Math.tan(FOV / 2), dv = hh * k / (t * fh), dh = hw * k / (t * (w / h) * fw);
      S.marge = g;
      return {yaw: yaw, pitch: pitch, dist: Math.max(dv, dh) + Math.hypot(ex, ez) * .3, tx: cx, ty: cy, tz: cz};
    },
    regler: function(c, mg){ S.camA = null; S.direct = true; Object.assign(S.cam, c); if (mg) Object.assign(S.marge, mg); boucle(); },
    poserMelange: function(pa, pb, t){
      for (var s = 0; s < NS; s++){ var a = (pa && pa.q && pa.q[M.seg[s]]) || [0, 0, 0, 1], b = (pb && pb.q && pb.q[M.seg[s]]) || [0, 0, 0, 1]; S.q[s] = qSlerp(a, b, t); S.q0[s] = S.q1[s] = S.q[s]; }
      var ta = (pa && pa.t) || [0, 0, 0], tb = (pb && pb.t) || [0, 0, 0]; for (var k = 0; k < 3; k++) S.tr[k] = S.tr0[k] = S.tr1[k] = ta[k] + (tb[k] - ta[k]) * t;
      S.poseT = POSE_FIN; matrices(); boucle();
    },
    normaleVisee: function(){ return S.nVise || null; },
    /* Image des identifiants, vue orthographique de face ou de dos, cadre en mètres c = [x0, x1, y0, y1] : rouge et vert,
       le numéro de la pièce ; bleu, 255 (153 sur les parties tendineuses) ; 0 : rien. Lignes du bas vers le haut. */
    idImage: function(w, h, o){
      var fb = gl.createFramebuffer(), tc = gl.createTexture(), ta = gl.createTexture(), rd = gl.createRenderbuffer();
      tex2d(tc, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, w, h, gl.NEAREST); tex2d(ta, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, w, h, gl.NEAREST);
      gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tc, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, ta, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      var c = o.c, cx = (c[0] + c[1]) / 2, cy = (c[2] + c[3]) / 2, dos = o.vue === "dos";
      lookAt(mV, [cx, cy, dos ? -10 : 10], [cx, cy, 0]);
      mP.fill(0); mP[0] = 2 / (c[1] - c[0]); mP[5] = 2 / (c[3] - c[2]); mP[10] = -2 / 18; mP[14] = -20 / 18; mP[15] = 1;
      mul(mVP, mP, mV);
      gl.viewport(0, 0, w, h); gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]); gl.clearBufferfv(gl.DEPTH, 0, [1]);
      S.pickTd = true; etat(stCur, S.a); scene(true, S.style, S.a); S.pickTd = false;
      var px = new Uint8Array(w * h * 4); gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(tc); gl.deleteTexture(ta); gl.deleteRenderbuffer(rd);
      return px;
    },
    segMats: function(){ return bm.map(function(m){ return Array.prototype.slice.call(m); }); },
    segDe: function(k){ return segEl[k]; },
    /* Mélange de deux rendus (accueil : de « nuit » à « abysse ») ; t de 0 à 1. */
    melange: function(a, b, t){
      var A0 = STYLES[a], B0 = STYLES[b]; if (!A0 || !B0) return;
      var m = STYLES._mix || (STYLES._mix = {}), mh = function(x, y){ var p = hex(x), q = hex(y), c = function(i){ var v = Math.round((p[i] + (q[i] - p[i]) * t) * 255); return (v < 16 ? "0" : "") + v.toString(16); }; return "#" + c(0) + c(1) + c(2); };
      Object.keys(A0).concat(Object.keys(B0)).forEach(function(k){
        var x = k in A0 ? A0[k] : B0[k], y = k in B0 ? B0[k] : x;
        if (typeof x === "number") m[k] = x + (y - x) * t;
        else if (typeof x === "string" && x[0] === "#") m[k] = mh(x, y);
        else if (Array.isArray(x)) m[k] = x.map(function(v, i){ var w = y[i] != null ? y[i] : v; return v + (w - v) * t; });
        else if (x && typeof x === "object" && y && typeof y === "object"){ var o = {}; Object.keys(x).forEach(function(j){ var a = x[j], b = y[j] != null ? y[j] : a; o[j] = Array.isArray(a) ? a.map(function(v, i){ return v + ((b[i] != null ? b[i] : v) - v) * t; }) : typeof a === "number" ? a + (b - a) * t : a; }); m[k] = o; }
        else m[k] = t < .5 ? x : y;
      });
      S.style = "_mix"; S.xf = 1; boucle();
    },
    /* Éclairage de la vue : o = {k, f, r1, r2 (directions relatives à la vue), y (cap, radians), p, i (contre-jours)} ;
       il glisse depuis l'éclairage actuel pendant « duree » secondes, après « retard » (négatif : déjà commencé). */
    eclairage: function(o, duree, retard){
      if (!o){ S.rig = null; S.rigA = null; boucle(); return; }
      var b = {k: nrm(o.k || RIG0.k), f: nrm(o.f || RIG0.f), r1: nrm(o.r1 || RIG0.r1), r2: nrm(o.r2 || RIG0.r2), y: o.y || 0, p: o.p || 0, i: o.i != null ? o.i : 1, suit: !!o.suit};
      if (!duree || !S.rig){ S.rig = b; S.rigA = null; boucle(); return; }
      S.rigA = {a: S.rig, b: b, t: -(retard || 0) / duree, d: duree}; boucle();
    },
    /* Lumière du style « cine ». o (tout est facultatif) : k, f, r (directions de la clé, du débouchage, du contre-jour : x à droite, y en haut, z vers
       la caméra), y (cap, en radians : la lumière tient au décor ; absent : elle suit la caméra), kI, fI, rI (forces), seuil (part d'ombre, -1 à 1),
       bord, demi, creux, rond, grain, lampe [r, v, b], contre [r, v, b], noir [r, v, b], teinte (0 à 1 : ombre colorée), contour (0 ou 1 : trait autour, pour le jour),
       encre, eclat, centre [x, y, z] et rayon (m) de la tache de lumière. role (0 à 1 : lumière gardée à l'ombre par les muscles rouges), amb (la même, pour tout le reste). eng.cine(null) : réglage de base. */
    cine: function(o){
      if (!o){ S.ci = null; S.rig = null; S.rigA = null; boucle(); return; }
      S.ci = Object.assign({}, S.ci || {}, o); var C = Object.assign({}, CI0, S.ci); S.rigA = null; S.rig = {k: nrm(C.k), f: nrm(C.f), r1: nrm(C.r), r2: nrm(C.r), y: C.y || 0, p: 0, i: 1, suit: C.y == null}; boucle();
    },
    teinteLumiere: function(rgb, a){ S.tint = a > 0 ? [rgb[0], rgb[1], rgb[2], a] : null; boucle(); },
    flotter: function(amp){ S.flotte = amp || 0; if (amp) S.tFl = 0; boucle(); },
    pause: function(on){ S.pause = !!on; if (!on){ S.last = 0; boucle(); } else if (S.raf){ cancelAnimationFrame(S.raf); S.raf = 0; } },
    projecteur: function(p){ S.spot = p || null; boucle(); },
    /* Coupes nettes (voir plus haut) ; « zone » ne sert plus : gardée sans effet pour les anciens appels. */
    coupes: coupes, cadreCoupe: cadreCoupe, orientation: orientation, zone: function(){},
    marges: function(m){ Object.assign(S.marge, m); boucle(); },
    redessiner: function(){ boucle(); },
    planche: function(o){
      var g = {cam: Object.assign({}, S.cam), marge: Object.assign({}, S.marge), style: S.style, camA: S.camA, hl: S.hl.slice(), dm: S.dm.slice(), dY: S.dY, dP: S.dP, xf: S.xf};
      S.capW = o.w; S.capH = o.h; S.marge = o.marge || {l: 0, r: 0, t: 0, b: 0}; S.style = o.style || "papier"; if (M.fus && (S.style === "detail" || S.style === "schema")) S.style = S.couche < 2 ? "schema" : "detail"; S.camA = null; S.hl.fill(0); S.dm.fill(0); S.dY = S.dP = 0; S.xf = 1;
      cadrer(o.bb, o.yaw, o.pitch || 0, 0, o.serre || 1.08);
      rendre();
      var url = canvas.toDataURL(o.type || "image/png", o.q || .9), an = o.ancres === false ? [] : ancres(Math.round(o.w / 3), Math.round(o.h / 3));
      S.capW = S.capH = 0; Object.assign(S.cam, g.cam); S.marge = g.marge; S.style = g.style; S.camA = g.camA; S.hl.set(g.hl); S.dm.set(g.dm); S.dY = g.dY; S.dP = g.dP; S.xf = g.xf;
      rendre();
      return {url: url, ancres: an};
    },
    rendreMaintenant: function(){ pas(0); rendre(); },
    /* Ombres d'une planche 2D : le corps posé, rendu en vue orthographique (cadre c, vue « face » ou « dos ») dans le
       style donné, pixels RVBA lus du bas vers le haut. */
    ombre2d: function(w, h, o){
      var g = {style: S.style, rig: S.rig, rigA: S.rigA, hl: S.hl.slice(), dm: S.dm.slice(), xf: S.xf, tint: S.tint};
      S.capW = w; S.capH = h; S.ortho = {c: o.c, dos: o.vue === "dos"}; S.style = o.style || "planche"; S.hl.fill(0); S.dm.fill(0); S.xf = 1; S.rig = o.rig || null; S.rigA = null; S.tint = null;
      rendre();
      var px = new Uint8Array(w * h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      S.ortho = null; S.capW = S.capH = 0; S.style = g.style; S.rig = g.rig; S.rigA = g.rigA; S.hl.set(g.hl); S.dm.set(g.dm); S.xf = g.xf; S.tint = g.tint;
      return px;
    },
    pas: function(dt){ var a = pas(dt); rendre(); return a; },
    echantillons: function(){ return SAMPLES; },
    /* Mise en veille : toutes les textures d'image sont réduites à 2×2 pour libérer la VRAM (notamment sur Safari iOS). */
    veille: function(){
      S.pause = true; if (S.raf){ cancelAnimationFrame(S.raf); S.raf = 0; } clearTimeout(S.tNet);
      canvas.width = canvas.height = 2; cible(2, 2);
      if (oT){ oW = oH = 2; tex2d(oT, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, 2, 2, gl.LINEAR); }
      if (sT){ sW = sH = 2; sT.forEach(function(t){ tex2d(t, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, 2, 2, gl.NEAREST); }); }
      if (aC){ AW = AH = 2; [aC, aA].forEach(function(t){ tex2d(t, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, 2, 2, gl.NEAREST); }); gl.bindRenderbuffer(gl.RENDERBUFFER, aD); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, 2, 2); }
      if (gT){ GW = GH = 2; tex2d(gT, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, 2, 2, gl.LINEAR); gl.bindRenderbuffer(gl.RENDERBUFFER, gD); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, 2, 2); }
    },
    reveil: function(){ S.pause = false; S.last = 0; boucle(); },
    detruire: function(){ S.mort = true; if (S.raf) cancelAnimationFrame(S.raf); var ext = gl.getExtension("WEBGL_lose_context"); if (ext) ext.loseContext(); },
    q: {axe: qAxe, mul: qMul}
  };
  boucle();
  return api;
}

/* ---------- Doigts ----------
   Le modèle porte la main d'un seul bloc : trois segments sont ajoutés par main (doigts, bout des doigts, pouce) pour
   pouvoir fermer le poing sur une poignée. */
function doigts(D){
  if (D._dg) return D._dg; if (D.meta.seg.indexOf("doigtsL") >= 0) return D;
  var M = D.meta, vb = new Uint8Array(D.vb), dv = new DataView(vb.buffer), mn = M.min, ex = M.ext;
  if (D.vb._fix) vb._fix = 1;
  var seg = M.seg.slice(), par = M.parent.slice(), piv = M.pivot.map(function(p){ return p.slice(); }), IDX = {};
  function st(a, b, x){ x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  ["L", "R"].forEach(function(c){
    var im = seg.indexOf("main" + c), P = piv[im], s = c === "L" ? 1 : -1, d = function(x, y, z){ return [P[0] + s * x, P[1] + y, P[2] + z]; };
    seg.push("doigts" + c); par.push(im); piv.push(d(0, -.086, .024));
    seg.push("phal" + c); par.push(seg.length - 2); piv.push(d(0, -.121, .046));
    seg.push("pouce" + c); par.push(im); piv.push(d(.020, -.024, .022));
    IDX[im] = {P: P, s: s, d: seg.length - 3, p: seg.length - 2, t: seg.length - 1};
  });
  /* Les longs muscles de l'avant-bras deviennent des tendons avant le poignet : ivoire sur le dos de la main, comme sur une vraie pièce. */
  if (!M.blocs) M.els.forEach(function(e){
    if (e.c !== 1 || e.r0 !== 2 || e.b[4] < .95 || !e.s) return; var P = piv[seg.indexOf("main" + e.s)];
    for (var v = e.v[0]; v < e.v[0] + e.v[1]; v++){ var y = dv.getUint16(v * 16 + 2, true) / 65535 * ex + mn[1] - P[1], td = 1 - st(.015, .075, y); if (td * 255 > vb[v * 16 + 15]) vb[v * 16 + 15] = Math.round(td * 255); }
  });
  if (!M.blocs) for (var v = 0; v < M.nv; v++){
    var o = v * 16, b0 = vb[o + 12], w0 = vb[o + 14] / 255, b1 = vb[o + 13], I = IDX[b0] || (w0 < .5 ? IDX[b1] : null); if (!I) continue;
    var x = (dv.getUint16(o, true) / 65535 * ex + mn[0] - I.P[0]) * I.s, y = dv.getUint16(o + 2, true) / 65535 * ex + mn[1] - I.P[1], z = dv.getUint16(o + 4, true) / 65535 * ex + mn[2] - I.P[2];
    /* Pouce : proximité de son axe (base du 1er métacarpien vers la pulpe). */
    var ax = [.018, -.022, .018], ay = [.053, -.086, .049], dx = [ay[0] - ax[0], ay[1] - ax[1], ay[2] - ax[2]], l2 = dx[0] * dx[0] + dx[1] * dx[1] + dx[2] * dx[2], t = ((x - ax[0]) * dx[0] + (y - ax[1]) * dx[1] + (z - ax[2]) * dx[2]) / l2;
    var tc = Math.max(0, Math.min(1.2, t)), dist = Math.hypot(x - ax[0] - dx[0] * tc, y - ax[1] - dx[1] * tc, z - ax[2] - dx[2] * tc);
    var wt = st(.18, .55, t) * (1 - st(.012, .019, dist)) * st(.020, .034, x + (-y - .05) * -.10);
    if (wt > .02){ vb[o + 12] = I.t; vb[o + 13] = b0 === I.t ? b0 : (IDX[b0] ? b0 : b1); vb[o + 14] = Math.round(wt * 255); continue; }
    var yk = -.090 - (x - .037) * .17, yp = -.125 + Math.max(0, -x - .012) * .55;
    var a = st(yk + .007, yk - .007, y), b = st(yp + .006, yp - .006, y);
    if (a < .02) continue;
    if (b > .02){ vb[o + 12] = I.p; vb[o + 13] = I.d; vb[o + 14] = Math.round(b * 255); }
    else { vb[o + 12] = I.d; vb[o + 13] = IDX[b0] ? b0 : b1; vb[o + 14] = Math.round(a * 255); }
  }
  D._dg = {meta: Object.assign({}, M, {seg: seg, parent: par, pivot: piv}), vb: vb, ib: D.ib};
  return D._dg;
}
A.C3D = {prechauffer: prechauffer, lireModele: lireModele, doigts: doigts, mul: mul, charger: charger, creer: creer, STYLES: STYLES, qAxe: qAxe, qMul: qMul};
})();
