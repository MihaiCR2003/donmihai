// Anotimpurile: banda cu text și efectele de pe fundal. Se aleg singure după dată sau din pagina de admin.
(function () {
  "use strict";
  var D = window.DON_MIHAI || {}, azi = new Date(), zi = (azi.getMonth() + 1) * 100 + azi.getDate();
  var TEXT = {
    revelion: "An Nou Fericit!",
    iarna: "Iarnă grea în oraș. Familia stă aproape.",
    primavara: "A venit primăvara. Orașul se trezește.",
    vara: "Vară fierbinte. Nopțile sunt ale familiei.",
    toamna: "Cad frunzele. Cine cade după ele?"
  };
  var dupaData = zi >= 1227 || zi <= 103 ? "revelion" : zi >= 1201 || zi < 301 ? "iarna" : zi < 601 ? "primavara" : zi < 901 ? "vara" : "toamna";
  var cerut = (/[?&]anotimp=([a-z]+)/.exec(location.search) || [])[1];
  // Temele oprite din admin se sar; fără Revelion, rămâne iarna
  var oprite = Array.isArray(D.teme_oprite) ? D.teme_oprite : [], merge = function (t) { return oprite.indexOf(t) < 0; };
  var alZilei = merge(dupaData) ? dupaData : dupaData === "revelion" && merge("iarna") ? "iarna" : "";
  var ales = TEXT[cerut] ? cerut : D.efect === "oprit" ? "" : TEXT[D.efect] && merge(D.efect) ? D.efect : alZilei;
  var linistit = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var carte = document.body.classList.contains("pag-carte");

  /* Banda */
  var spus = String(D.banda || "").trim() || TEXT[ales || dupaData], bara = document.querySelector(".bara"), inchisa = "";
  try { inchisa = sessionStorage.getItem("dm-banda") || ""; } catch (e) {}
  if (bara && (ales || D.banda) && inchisa !== spus) {
    var b = document.createElement("div"), sir = document.createElement("div"), x = document.createElement("button"), c = document.createElement("p");
    b.className = "banda" + (linistit ? " sta" : ""); sir.className = "banda-sir";
    c.className = "ascuns"; c.textContent = spus;
    sir.setAttribute("aria-hidden", "true");
    for (var j = 0; j < 2; j++) {
      var g = document.createElement("div");
      for (var i = 0; i < (linistit ? 1 : Math.max(4, Math.ceil(2600 / (spus.length * 11 + 60)))); i++) { var s = document.createElement("span"); s.textContent = spus; g.appendChild(s); }
      sir.appendChild(g);
      if (linistit) break;
      sir.style.animationDuration = Math.round(g.children.length * (spus.length * 11 + 60) / 45) + "s";
    }
    x.type = "button"; x.setAttribute("aria-label", "Închide banda"); x.textContent = "×";
    x.onclick = function () { b.remove(); try { sessionStorage.setItem("dm-banda", spus); } catch (e) {} };
    b.appendChild(c); b.appendChild(sir); b.appendChild(x);
    bara.parentNode.insertBefore(b, bara);
  }

  /* Ramele: pe marginea de sus a fiecărei poze stă ceva din anotimp */
  if (ales) {
    if (ales === "iarna" || ales === "revelion") [].forEach.call(document.querySelectorAll(".portret"), function (q) { q.firstElementChild.src = "img/iarna-" + q.getAttribute("data-voce") + ".webp"; });
    document.documentElement.classList.add("impodobit");
    var NS = "http://www.w3.org/2000/svg", rame = [];
    var nou = function (t, a, tata) { var e = document.createElementNS(NS, t); for (var n in a) e.setAttribute(n, a[n]); if (tata) tata.appendChild(e); return e; };
    var f = function (n) { return n.toFixed(1); };
    var loc = function (x, y, g, z, tata) { return nou("g", { transform: "translate(" + f(x) + " " + f(y) + ") rotate(" + f(g) + ") scale(" + z.toFixed(2) + ")" }, tata); };
    // Formele, desenate în jurul punctului 0,0
    var FRUNZA = "M0 0C7 -4 8 -13 0 -20C-8 -13 -7 -4 0 0Z", NERV = "M0 0V-14";
    var ARTAR = "M0 -20L4 -12L9 -15L8 -7L18 -9L15 -2L19 2L9 5L10 10L2 7L1 18L-1 18L-2 7L-10 10L-9 5L-19 2L-15 -2L-18 -9L-8 -7L-9 -15L-4 -12Z";
    var STEJAR = "M0 -20C5 -21 7 -16 5 -13C10 -13 11 -7 7 -5C12 -3 10 4 5 3C6 8 2 9 1 8L1 17L-1 17L-1 8C-2 9 -6 8 -5 3C-10 4 -12 -3 -7 -5C-11 -7 -10 -13 -5 -13C-7 -16 -5 -21 0 -20Z";
    function frunzaVerde(x, y, g, z, c, tata) { var q = loc(x, y, g, z, tata); nou("path", { d: FRUNZA, "class": "contur", fill: c }, q); nou("path", { d: NERV, "class": "nerv" }, q); }
    function floare(x, y, g, z, c, tata) {
      var q = loc(x, y, g, z, tata);
      for (var i = 0; i < 5; i++) nou("path", { d: "M0 0C-8 -4 -8 -14 -2 -14L0 -12L2 -14C8 -14 8 -4 0 0Z", transform: "rotate(" + i * 72 + ")", "class": "contur", fill: c }, q);
      nou("circle", { r: 3.4, "class": "contur", fill: "#ffd21f" }, q);
    }
    function toamnei(x, y, g, z, c, artar, tata) { var q = loc(x, y, g, z, tata); nou("path", { d: artar ? ARTAR : STEJAR, "class": "contur", fill: c }, q); nou("path", { d: "M0 -13V13", "class": "nerv" }, q); }
    function dovleac(x, y, z, tata) {
      var q = loc(x, y, 0, z, tata);
      nou("path", { d: "M-2 -22C-3 -29 1 -32 6 -33L8 -29C4 -28 3 -26 3 -22Z", "class": "contur", fill: "#5d7a3a" }, q);
      [[-13, 11, "#c95f16"], [13, 11, "#c95f16"], [-6, 11, "#e07a1f"], [6, 11, "#e07a1f"], [0, 9, "#f0922f"]].forEach(function (o) { nou("ellipse", { cx: o[0], cy: -11, rx: o[1], ry: 12.5, "class": "contur", fill: o[2] }, q); });
    }
    function floareaSoarelui(x, y, g, z, tata) {
      var q = loc(x, y, g, z, tata);
      [0, 1].forEach(function (k) { for (var i = 0; i < 12; i++) nou("path", { d: "M0 -8C5 -13 4 -21 0 -25C-4 -21 -5 -13 0 -8Z", transform: "rotate(" + (i * 30 + k * 15) + ")", "class": "contur", fill: k ? "#ffd21f" : "#eea21a" }, q); });
      nou("circle", { r: 9.5, "class": "contur", fill: "#5a3218" }, q); nou("circle", { r: 5, fill: "#7d4a22" }, q);
    }

    var RAME = {
      iarna: function (s, W, T, m, la0, scurt) {
        // sus: movile moi; jos: valuri, cu țurțuri din loc în loc
        var x = 0, y = T - 5 * m, d = "M0 " + f(T + 6 * m) + "Q-1 " + f(y) + " " + f(8 * m) + " " + f(y); x = 8 * m;
        while (x < W - 9 * m) { var p = Math.min(la0(34, 78) * m, W - 8 * m - x), sus = la0(7, 21) * m, y2 = x + p > W - 12 * m ? T - 5 * m : T - la0(4, 9) * m; d += "C" + f(x + p * 0.3) + " " + f(T - sus - 4 * m) + " " + f(x + p * 0.7) + " " + f(T - sus - 3 * m) + " " + f(x + p) + " " + f(y2); x += p; }
        d += "Q" + f(W + 1) + " " + f(T - 4 * m) + " " + f(W) + " " + f(T + 6 * m);
        var turturi = "", luciu = "", umbra = "", de_la = la0(1, 3) | 0, i = 0; x = W;
        while (x > 1) {
          var g = Math.min(la0(13, 27) * m, x), jos = T + 6 * m; if (x - g < 7 * m) g = x;
          var burta = jos + la0(5, 13) * m; d += "C" + f(x - g * 0.15) + " " + f(burta) + " " + f(x - g * 0.85) + " " + f(burta) + " " + f(x - g) + " " + f(jos);
          if (i++ % 3 !== de_la || la0(0, 1) < 0.3) { var c = x - g / 2, l = la0(12, 50) * m * (la0(0, 1) < 0.35 ? 1 : 0.6) * (scurt ? 0.3 : 1), gr = la0(3, 5) * m, v = jos + 3 * m; turturi += "M" + f(c - gr) + " " + f(v) + "Q" + f(c - gr * 0.35) + " " + f(v + l * 0.55) + " " + f(c) + " " + f(v + l + 6 * m) + "Q" + f(c + gr * 0.45) + " " + f(v + l * 0.55) + " " + f(c + gr) + " " + f(v) + "Z"; luciu += "M" + f(c - gr * 0.3) + " " + f(v + 4 * m) + "L" + f(c - gr * 0.08) + " " + f(v + l * 0.62); }
          umbra += "M" + f(x - g * 0.2) + " " + f(jos + 2 * m) + "Q" + f(x - g * 0.5) + " " + f(burta - 4 * m) + " " + f(x - g * 0.8) + " " + f(jos + 2 * m);
          x -= g;
        }
        nou("path", { d: turturi, "class": "turturi" }, s); nou("path", { d: luciu, "class": "luciu" }, s); nou("path", { d: d + "Z", "class": "nea" }, s); nou("path", { d: umbra, "class": "umbra-nea" }, s);
      },
      primavara: function (s, W, T, m, la0, scurt) {
        // o creangă înflorită, cu câteva ramuri care atârnă
        var d = "M" + f(-4 * m) + " " + f(T + 3 * m), x = 0, y = T + 3 * m, P = [], sus = 1;
        while (x < W) { var p = la0(40, 70) * m, ny = T + (sus ? -5 : 4) * m; d += "Q" + f(x + p / 2) + " " + f(y + (sus ? -6 : 6) * m) + " " + f(Math.min(x + p, W + 4 * m)) + " " + f(ny); for (var u = 0; u < 1; u += 0.22) P.push([x + p * u, y + (ny - y) * u]); x += p; y = ny; sus = !sus; }
        var fire = nou("g", {}, s);
        nou("path", { d: d, "class": "creanga-contur", "stroke-width": f(9 * m) }, s); nou("path", { d: d, "class": "creanga", "stroke-width": f(4.6 * m) }, s);
        var VERDE = ["#7fae4e", "#5f9440", "#9cc465"], ROZ = ["#ffc9d6", "#ff9fb8", "#fff1f3"];
        P.forEach(function (q, i) { if (q[0] < W) frunzaVerde(q[0], q[1], (i % 2 ? la0(120, 215) : la0(-55, 55)), la0(0.75, 1.15) * m, VERDE[i % 3], s); });
        var gol = 46 * m, cap = Math.max(2, Math.round(W / (95 * m)));
        for (var k = 0; k < cap; k++) {
          var hx = (k + la0(0.25, 0.75)) * W / cap, hl = (scurt ? la0(10, 16) : la0(26, 62)) * m, e = la0(-9, 9) * m;
          nou("path", { d: "M" + f(hx) + " " + f(T) + "Q" + f(hx + e) + " " + f(T + hl * 0.5) + " " + f(hx) + " " + f(T + hl), "class": "vrej" }, fire);
          for (var z = 0.45, n = 0; z <= 1; z += 0.27, n++) frunzaVerde(hx + e * 0.5 * (1 - z), T + hl * z, n % 2 ? 125 : 235, 0.6 * m, VERDE[n % 3], fire);
          floare(hx, T + hl, la0(0, 72), 0.62 * m, ROZ[k % 2], fire);
        }
        for (x = la0(4, 16) * m, k = 0; x < W; x += la0(0.55, 1.05) * gol, k++) { floare(x, T + la0(-7, 5) * m, la0(0, 72), la0(0.8, 1.2) * m, ROZ[k % 3], s); if (la0(0, 1) < 0.5) floare(x + 15 * m, T + la0(-2, 9) * m, la0(0, 72), la0(0.55, 0.75) * m, ROZ[(k + 1) % 3], s); }
      },
      vara: function (s, W, T, m, la0, scurt) {
        // ghirlandă cu becuri, ca la o masă de vară în curte
        var n = Math.max(1, Math.round(W / (150 * m))), p = (W - 12 * m) / n, sag = (scurt ? 4 : 30) * m, d = "", B = [], CUL = ["#ffd76a", "#ff8a5c", "#ffe9a8", "#8fd0a0"];
        for (var i = 0; i < n; i++) {
          var a = 6 * m + i * p, adanc = sag * la0(0.8, 1.15); d += "M" + f(a) + " " + f(T) + "Q" + f(a + p / 2) + " " + f(T + adanc * 2) + " " + f(a + p) + " " + f(T);
          for (var k = 0, c = Math.max(3, Math.round(p / (27 * m))); k < c; k++) { var u = (k + 0.5) / c; B.push([a + p * u, T + 4 * u * (1 - u) * adanc]); }
        }
        nou("path", { d: d, "class": "cablu" }, s);
        B.forEach(function (b, i) {
          var q = loc(b[0], b[1], la0(-9, 9), scurt ? m * 0.72 : m, s), c = CUL[i % 4];
          nou("circle", { cy: 13, r: 15, fill: c, "class": "raza", style: "animation-delay:" + f(-la0(0, 5)) + "s" }, q);
          nou("rect", { x: -3.2, y: -1, width: 6.4, height: 7, "class": "contur", fill: "#3a2f2b" }, q);
          nou("path", { d: "M-3 6C-9 11 -7 21 0 21C7 21 9 11 3 6Z", "class": "contur", fill: c }, q); nou("path", { d: "M-2.8 11.5Q-3.6 14 -2 16.5", "class": "sclipire" }, q);
        });
        for (i = 0; i <= n; i++) nou("circle", { cx: f(6 * m + i * p), cy: f(T), r: f(3.6 * m), "class": "contur", fill: "#e3a63a" }, s);
        [[13 * m, -1], [W - 13 * m, 1]].forEach(function (c, i) {
          if (i && W < 260) return;
          frunzaVerde(c[0], T + 2 * m, c[1] * 100, 1.35 * m, "#5f9440", s); frunzaVerde(c[0], T + 2 * m, c[1] * 160, 1.35 * m, "#7fae4e", s); frunzaVerde(c[0], T + 2 * m, -c[1] * 75, 1.35 * m, "#7fae4e", s);
          floareaSoarelui(c[0], T, la0(0, 30), (i ? 0.75 : 0.95) * m, s);
        });
      },
      toamna: function (s, W, T, m, la0, scurt) {
        // frunze strânse grămadă pe ramă, câteva gata să cadă
        var CUL = ["#c8641e", "#e3a63a", "#a8401c", "#d9822b", "#8f5a24"], k = 0, x;
        for (x = la0(6, 20) * m; x < W; x += la0(34, 66) * m) { var l = (scurt ? la0(6, 10) : la0(16, 46)) * m; nou("path", { d: "M" + f(x) + " " + f(T) + "V" + f(T + l), "class": "vrej" }, s); toamnei(x, T + l + 9 * m, la0(150, 210), la0(0.5, 0.75) * m, CUL[k++ % 5], k % 2, s); }
        for (x = 0; x <= W; x += la0(11, 17) * m) toamnei(x, T + la0(1, 8) * m, la0(0, 360), la0(0.75, 1.05) * m, CUL[k++ % 5], k % 3, s);
        for (x = 5 * m; x <= W - 4 * m; x += la0(13, 20) * m) toamnei(x, T - la0(4, 11) * m, la0(-70, 70), la0(0.8, 1.15) * m, CUL[(k++ * 3) % 5], k % 3, s);
        if (W > 330) dovleac(W - 72 * m, T + 7 * m, 0.95 * m, s);
        dovleac(W - 31 * m, T + 9 * m, 1.3 * m, s);
        [-96, -52, -8].forEach(function (q) { toamnei(W + q * m, T + 7 * m, la0(-50, 50), 0.7 * m, CUL[k++ % 2], 1, s); });
      }
    };
    RAME.revelion = RAME.iarna;

    var deseneaza = function (r) {
      var el = r.el, w = el.offsetWidth; if (!w || !el.offsetParent) return;
      var s = r.svg, sam = r.nr * 7919 + 13, la0 = function (a, z) { sam = (sam * 16807) % 2147483647; return a + (sam / 2147483647) * (z - a); };
      var m = Math.max(0.62, Math.min(1.25, w / 300)), o = 6, T = 24 * m, W = w + 2 * o, J = 78 * m;
      if (r.w !== w) {
        r.w = w; s.textContent = ""; s.setAttribute("width", W); s.setAttribute("height", T + J); s.setAttribute("viewBox", "0 0 " + f(W) + " " + f(T + J));
        RAME[ales](s, W, T, m, la0, el.classList.contains("carnet"));
      }
      s.style.left = el.offsetLeft - o + "px"; s.style.top = el.offsetTop - T + "px";
    };
    var pune = function (el) {
      if (el.zapada || !el.offsetParent) return; el.zapada = 1;
      var s = nou("svg", { "class": "podoaba", "aria-hidden": "true" }); el.insertAdjacentElement("afterend", s); rame.push({ el: el, svg: s, nr: rame.length + 1 }); deseneaza(rame[rame.length - 1]);
    };
    var toate = function () { [].forEach.call(document.querySelectorAll(".portret,.special video,.cadru,.plansa figure,.carnet,.poza figure img"), pune); rame = rame.filter(function (r) { return r.el.isConnected; }); rame.forEach(deseneaza); };
    toate(); addEventListener("load", toate);
    var asteapta = 0, iar = function () { cancelAnimationFrame(asteapta); asteapta = requestAnimationFrame(toate); };
    addEventListener("resize", iar);
    if (window.ResizeObserver) new ResizeObserver(iar).observe(document.body);
    var cartea = document.getElementById("carte");
    if (cartea && window.MutationObserver) new MutationObserver(function () { [].forEach.call(cartea.querySelectorAll(".poza figure img"), pune); }).observe(cartea, { childList: true, subtree: true });
  }

  /* Efectele */
  if (!ales || linistit) return;
  var p = document.createElement("canvas"), k = p.getContext("2d");
  if (!k) return;
  p.className = "anotimp"; p.setAttribute("aria-hidden", "true"); document.body.appendChild(p);
  var L, H, R, bucati = [], scantei = [], urmator = 0.6, t0 = 0, cadru = 0, tarie = 1;
  var la = function (a, z) { return a + Math.random() * (z - a); }, din = function (l) { return l[Math.floor(Math.random() * l.length)]; };
  var CULORI = { primavara: ["#ffd7de", "#f7b5c4", "#fff0f0"], toamna: ["#c8641e", "#e3a63a", "#a8401c", "#8f6a2a"], revelion: ["#ffd21f", "#fff3c4", "#ff6b5a", "#f6ece2", "#e3a63a"] };

  function marime() {
    R = Math.min(window.devicePixelRatio || 1, 1.5); L = document.documentElement.clientWidth; H = window.innerHeight;
    p.width = Math.round(L * R); p.height = Math.round(H * R); k.setTransform(R, 0, 0, R, 0, 0);
    if (spate) { FL = foto.clientWidth; FH = foto.clientHeight; spate.width = Math.round(FL * R); spate.height = Math.round(FH * R); ks.setTransform(R, 0, 0, R, 0, 0); }
    var n = { revelion: 70, iarna: 150, primavara: 42, vara: 44, toamna: 32 }[ales] * Math.max(0.5, Math.min(1.3, L * H / 1000000)) * (carte ? 0.5 : 1);
    while (bucati.length < n) bucati.push(noua(true));
    bucati.length = Math.round(n);
  }
  function noua(oriunde) {
    var b = { x: la(0, L), y: oriunde ? la(0, H) : -20, f: la(0, 6.28), a: la(0, 6.28), d: la(0.35, 1) };
    if (ales === "vara") { b.y = oriunde ? la(H * 0.1, H) : H + 10; b.r = la(1.8, 3.6); b.vy = -la(5, 16); }
    else if (ales === "primavara") { b.r = la(7, 12); b.vy = la(22, 48); b.c = din(CULORI.primavara); }
    else if (ales === "toamna") { b.r = la(11, 20); b.vy = la(30, 62); b.c = din(CULORI.toamna); }
    else { b.r = la(1, 4.2) * (ales === "revelion" ? 0.8 : 1); b.vy = 14 + b.r * la(11, 17); }
    return b;
  }
  // Pe prima pagină, artificiile se văd în spatele lui Mihai, între el și perete
  var foto = document.getElementById("intro-foto"), om = foto && foto.querySelector(".om"), spate, ks, FL, FH;
  if (ales === "revelion" && om) {
    spate = document.createElement("canvas"); spate.className = "artificii"; spate.setAttribute("aria-hidden", "true");
    foto.insertBefore(spate, om); ks = spate.getContext("2d");
  }
  function foc() {
    var in_spate = ks && (L < 820 || Math.random() < 0.6), mic = L < 820, n = mic ? 46 : 64, v = la(mic ? 150 : 220, mic ? 230 : 360), c = din(CULORI.revelion), c2 = din(CULORI.revelion);
    var x = in_spate ? din([la(0.12, 0.28), la(0.74, 0.92)]) * FL : la(L * 0.06, L * (ks ? 0.42 : 0.94)), y = in_spate ? la(0.1, 0.34) * FH : la(H * 0.2, H * 0.34);
    for (var i = 0; i < n; i++) { var u = i / n * 12.566, q = v * (i < n / 2 ? la(0.9, 1) : la(0.4, 0.6)); scantei.push({ s: in_spate, x: x, y: y, vx: Math.cos(u) * q, vy: Math.sin(u) * q, t: 0, z: la(1.2, 2), c: i < n / 2 ? c : c2 }); }
  }
  function artificii() { foc(); if (Math.random() < 0.4) setTimeout(foc, 260); }
  function petala(b) { k.beginPath(); k.moveTo(0, -b.r); k.quadraticCurveTo(b.r, -b.r * 0.2, 0, b.r); k.quadraticCurveTo(-b.r, -b.r * 0.2, 0, -b.r); k.fill(); }
  function frunza(b) {
    var r = b.r; k.beginPath(); k.moveTo(0, -r); k.quadraticCurveTo(r * 0.95, -r * 0.3, 0, r * 0.8); k.quadraticCurveTo(-r * 0.95, -r * 0.3, 0, -r); k.fill();
    k.strokeStyle = "#1c1413"; k.lineWidth = 1.3; k.stroke(); k.beginPath(); k.moveTo(0, -r * 0.6); k.lineTo(0, r * 1.2); k.stroke();
  }
  function pas(t) {
    cadru = requestAnimationFrame(pas);
    var dt = Math.min(0.05, (t - t0) / 1000 || 0.016); t0 = t; var s = t / 1000;
    // La început se văd bine, apoi se liniștesc, ca textul să rămână ușor de citit
    var tinta = carte ? 0.55 : window.scrollY < H * 0.7 ? 1 : 0.5; tarie += (tinta - tarie) * Math.min(1, dt * 3);
    k.clearRect(0, 0, L, H);
    bucati.forEach(function (b, i) {
      var vant = Math.sin(s * 0.25) * 10;
      b.y += b.vy * dt; b.x += (Math.sin(s * 0.9 + b.f) * (ales === "iarna" || ales === "revelion" ? 11 : 24) + vant) * dt;
      if (b.y > H + 22 || b.y < -30 || b.x < -30 || b.x > L + 30) { bucati[i] = noua(false); return; }
      if (ales === "vara") {
        var l = Math.max(0, Math.sin(s * 1.4 * b.d + b.f)) * tarie;
        k.fillStyle = "#ffd76a"; k.globalAlpha = l * 0.16; k.beginPath(); k.arc(b.x, b.y, b.r * 4.5, 0, 6.29); k.fill();
        k.globalAlpha = l * 0.95; k.beginPath(); k.arc(b.x, b.y, b.r, 0, 6.29); k.fill();
      } else if (ales === "primavara" || ales === "toamna") {
        k.save(); k.globalAlpha = tarie * (0.55 + b.d * 0.4); k.translate(b.x, b.y); k.rotate(b.a + s * b.d * 0.9); k.scale(0.35 + 0.65 * Math.abs(Math.cos(s * 1.2 * b.d + b.f)), 1);
        k.fillStyle = b.c; (ales === "toamna" ? frunza : petala)(b); k.restore();
      } else { k.globalAlpha = tarie * (0.35 + b.d * 0.55); k.fillStyle = "#fff"; k.beginPath(); k.arc(b.x, b.y, b.r, 0, 6.29); k.fill(); }
    });
    if (ales === "revelion") {
      if ((urmator -= dt) < 0 && !carte && window.scrollY < H * 0.7) { artificii(); urmator = la(1.3, 2.6); }
      scantei = scantei.filter(function (q) { return (q.t += dt) < q.z; });
      if (spate) ks.clearRect(0, 0, FL, FH);
      [k, ks].forEach(function (z) { if (z) { z.lineCap = "round"; z.lineWidth = 2.8; } });
      scantei.forEach(function (q) {
        q.vx *= 1 - 1.5 * dt; q.vy = q.vy * (1 - 1.5 * dt) + 42 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
        var z = q.s ? ks : k;
        z.globalAlpha = Math.pow(1 - q.t / q.z, 0.9) * tarie; z.strokeStyle = q.c; z.beginPath(); z.moveTo(q.x, q.y); z.lineTo(q.x - q.vx * 0.11, q.y - q.vy * 0.11); z.stroke();
      });
    }
    k.globalAlpha = 1;
  }
  function porneste() { cancelAnimationFrame(cadru); if (!document.hidden) { t0 = performance.now(); cadru = requestAnimationFrame(pas); } }
  marime(); porneste();
  addEventListener("resize", marime); document.addEventListener("visibilitychange", porneste);
})();
