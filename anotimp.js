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
  var ales = TEXT[cerut] ? cerut : D.efect === "oprit" ? "" : TEXT[D.efect] ? D.efect : dupaData;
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

  /* Zăpada de pe rame: un strat pe marginea de sus a fiecărei poze, cu țurțuri */
  if (ales === "iarna" || ales === "revelion") {
    [].forEach.call(document.querySelectorAll(".portret"), function (q) { q.firstElementChild.src = "img/iarna-" + q.getAttribute("data-voce") + ".webp"; });
    document.documentElement.classList.add("ninsa");
    var NS = "http://www.w3.org/2000/svg", rame = [], nou = function (t, a, tata) { var e = document.createElementNS(NS, t); for (var n in a) e.setAttribute(n, a[n]); if (tata) tata.appendChild(e); return e; };
    var deseneaza = function (r) {
      var el = r.el, w = el.offsetWidth; if (!w || !el.offsetParent) return;
      var s = r.svg, sam = r.nr * 7919 + 13, la0 = function (a, z) { sam = (sam * 16807) % 2147483647; return a + (sam / 2147483647) * (z - a); };
      var m = Math.max(0.62, Math.min(1.25, w / 300)), o = 6, T = 24 * m, W = w + 2 * o, J = 78 * m, f = function (n) { return n.toFixed(1); };
      if (r.w !== w) {
        r.w = w; s.textContent = ""; s.setAttribute("width", W); s.setAttribute("height", T + J); s.setAttribute("viewBox", "0 0 " + f(W) + " " + f(T + J));
        // sus: movile moi; jos: valuri, cu țurțuri din loc în loc
        var x = 0, y = T - 5 * m, d = "M0 " + f(T + 6 * m) + "Q-1 " + f(y) + " " + f(8 * m) + " " + f(y); x = 8 * m;
        while (x < W - 9 * m) { var p = Math.min(la0(34, 78) * m, W - 8 * m - x), sus = la0(7, 21) * m, y2 = x + p > W - 12 * m ? T - 5 * m : T - la0(4, 9) * m; d += "C" + f(x + p * 0.3) + " " + f(T - sus - 4 * m) + " " + f(x + p * 0.7) + " " + f(T - sus - 3 * m) + " " + f(x + p) + " " + f(y2); x += p; }
        d += "Q" + f(W + 1) + " " + f(T - 4 * m) + " " + f(W) + " " + f(T + 6 * m);
        var turturi = "", luciu = "", umbra = "", de_la = la0(1, 3) | 0, i = 0; x = W;
        while (x > 1) {
          var g = Math.min(la0(13, 27) * m, x), jos = T + 6 * m; if (x - g < 7 * m) g = x;
          var burta = jos + la0(5, 13) * m; d += "C" + f(x - g * 0.15) + " " + f(burta) + " " + f(x - g * 0.85) + " " + f(burta) + " " + f(x - g) + " " + f(jos);
          if (i++ % 3 !== de_la || la0(0, 1) < 0.3) { var c = x - g / 2, l = la0(12, 50) * m * (la0(0, 1) < 0.35 ? 1 : 0.6) * (el.classList.contains("carnet") ? 0.3 : 1), gr = la0(3, 5) * m, v = jos + 3 * m; turturi += "M" + f(c - gr) + " " + f(v) + "Q" + f(c - gr * 0.35) + " " + f(v + l * 0.55) + " " + f(c) + " " + f(v + l + 6 * m) + "Q" + f(c + gr * 0.45) + " " + f(v + l * 0.55) + " " + f(c + gr) + " " + f(v) + "Z"; luciu += "M" + f(c - gr * 0.3) + " " + f(v + 4 * m) + "L" + f(c - gr * 0.08) + " " + f(v + l * 0.62); }
          umbra += "M" + f(x - g * 0.2) + " " + f(jos + 2 * m) + "Q" + f(x - g * 0.5) + " " + f(burta - 4 * m) + " " + f(x - g * 0.8) + " " + f(jos + 2 * m);
          x -= g;
        }
        nou("path", { d: turturi, "class": "turturi" }, s); nou("path", { d: luciu, "class": "luciu" }, s); nou("path", { d: d + "Z", "class": "nea" }, s); nou("path", { d: umbra, "class": "umbra-nea" }, s);
      }
      s.style.left = el.offsetLeft - o + "px"; s.style.top = el.offsetTop - T + "px";
    };
    var pune = function (el) {
      if (el.zapada || !el.offsetParent) return; el.zapada = 1;
      var s = nou("svg", { "class": "zapada", "aria-hidden": "true" }); el.insertAdjacentElement("afterend", s); rame.push({ el: el, svg: s, nr: rame.length + 1 }); deseneaza(rame[rame.length - 1]);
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
