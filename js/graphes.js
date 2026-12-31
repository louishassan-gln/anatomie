/* Le peigne : n traits, dont v pleins (niveau de preuve, css/atlas.css .niv). */
(function(){
"use strict";
var A = window.ATLAS;
(A.G = {}).peigne = function(n, v, o){ o = o || {}; return '<i class="pg ' + (o.c || "") + '" style="--n:' + n + ";--v:" + v + (o.i != null ? ";--i:" + o.i : "") + '"' + (o.a || "") + "><i></i></i>"; };
})();
