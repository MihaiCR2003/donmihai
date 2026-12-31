/* Mișcarea la scroll. Dacă vizitatorul a cerut „mișcare redusă”, rămâne planșa simplă. */
(function () {
  "use strict";
  var strange = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var $ = function (id) { return document.getElementById(id); };

  /* Sunetul: pornește doar când apasă vizitatorul. Vocile se aud peste muzică, iar muzica se dă la o parte. */
  var AC = window.AudioContext || window.webkitAudioContext, ctx, gMuz, gPloaie, gVoce, muzica, ploaieSunet, voce, pornit = false, tampoane = {}, scenaAcum = -1, spuse = {}, faraVoce = false;
  var buton = $("sunet");
  function lin2(g, v, s) { var t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + s); }
  function pregateste() {
    if (!ctx) {
      // pe iPhone, sunetul se aude și cu telefonul pe silențios, ca la videoclipuri
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
      ctx = new AC();
      [gMuz, gPloaie, gVoce] = [0, 0, 1].map(function (v) { var g = ctx.createGain(); g.gain.value = v; g.connect(ctx.destination); return g; });
    }
    if (ctx.state !== "running") ctx.resume();
  }
  function ia(n) {
    return tampoane[n] || (tampoane[n] = fetch("sunet/" + n + ".mp3").then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function (b) { return new Promise(function (da, nu) { ctx.decodeAudioData(b, da, nu); }); })
      .catch(function () { delete tampoane[n]; return null; }));
  }
  function taci() { if (voce) { voce.onended = null; try { voce.stop(); } catch (e) {} voce = null; } if (pornit) lin2(gMuz, 1, 0.8); }
  var cerere = 0;
  function spune(n) {
    pregateste(); taci(); var eu = ++cerere;
    ia(n).then(function (b) {
      if (!b) faraVoce = true;
      if (!b || eu !== cerere) return;
      voce = ctx.createBufferSource(); voce.buffer = b; voce.connect(gVoce); voce.numai = n; voce.t0 = ctx.currentTime; voce.start();
      if (pornit) lin2(gMuz, 0.3, 0.25);
      voce.onended = function () { voce = null; if (pornit) lin2(gMuz, 1, 1.2); };
    });
  }
  function vocea(n) { return voce && voce.numai === n ? strange((ctx.currentTime - voce.t0) / voce.buffer.duration) : -1; }
  function intraScena(i) {
    if (!pornit) return;
    lin2(gPloaie, i === 1 || i === 2 ? 1.8 : 0, 0.8);
    if (i < 0) { if (voce && /^scena/.test(voce.numai)) taci(); return; }
    setTimeout(function () { if (pornit && scenaAcum === i && !spuse[i]) { spuse[i] = 1; spune(SCENE[i].voce || "scena" + (i + 1)); } }, 350);
  }
  function comuta() {
    pregateste(); pornit = !pornit;
    buton.setAttribute("aria-pressed", pornit); $("sunet-text").textContent = pornit ? "Oprește sunetul" : "Pornește sunetul";
    try { localStorage.setItem("dm-sunet", pornit ? "1" : "0"); } catch (e) {} // cartea ține minte alegerea
    if (pornit) {
      if (!muzica) {
        muzica = new Audio("sunet/muzica.mp3"); muzica.loop = true; ctx.createMediaElementSource(muzica).connect(gMuz);
        ia("ploaie").then(function (b) { if (b) { ploaieSunet = ctx.createBufferSource(); ploaieSunet.buffer = b; ploaieSunet.loop = true; ploaieSunet.connect(gPloaie); ploaieSunet.start(); } });
      }
      var p = muzica.play(); if (p) p.catch(function () {});
      lin2(gMuz, 1, 0.8); spuse = {}; intraScena(scenaAcum);
    } else {
      cerere++; if (voce) taci();
      lin2(gMuz, 0, 0.4); lin2(gPloaie, 0, 0.4);
      setTimeout(function () { if (!pornit) muzica.pause(); }, 500);
    }
  }
  if (AC && window.fetch) {
    buton.hidden = false; buton.addEventListener("click", comuta);
    document.addEventListener("visibilitychange", function () { if (!ctx) return; if (document.hidden) { if (muzica) muzica.pause(); ctx.suspend(); } else { ctx.resume(); if (pornit) muzica.play(); } });
  }

  // Cartea continuă piesa de unde a rămas aici
  addEventListener("pagehide", function () { try { if (pornit && muzica) sessionStorage.setItem("dm-muzica", muzica.currentTime || 0); } catch (e) {} });

  // Personajele răspund când le atingi
  var portrete = [].slice.call(document.querySelectorAll(".portret"));
  function inchide(b) { b.setAttribute("aria-expanded", "false"); b.nextElementSibling.hidden = true; }
  portrete.forEach(function (b) {
    b.addEventListener("click", function () {
      var era = b.getAttribute("aria-expanded") === "true";
      portrete.forEach(inchide);
      if (era) { cerere++; if (voce) taci(); return; }
      var r = b.nextElementSibling;
      r.textContent = r.getAttribute("data-replica"); r.hidden = false;
      b.setAttribute("aria-expanded", "true");
      if (AC && window.fetch) spune(b.getAttribute("data-voce"));
    });
  });
  $("indiciu").hidden = false;

  if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var lin = function (x) { return x * x * (3 - 2 * x); };
  var intre = function (a, b, q) { return a + (b - a) * q; };

  // Numele din carnet se scriu când ajungi la ele
  var top3 = $("top"); top3.classList.add("scris-anim");
  new IntersectionObserver(function (e, o) {
    if (e[0].isIntersecting) { top3.classList.add("vazut"); o.disconnect(); }
  }, { threshold: 0.35 }).observe(top3);

  // Povestea: fiecare cadru are straturi [imagine, x de la–la, y de la–la, mărime de la–la, decupaj]
  var SCENE = [
    { s: [["f-masa", 0, 0, 0, 2, 1, 1.32]], o: "50% 32%" },
    { ploaie: 1, s: [["f-arestare-bg", 3, -3, 0, 0, 1.1, 1.16], ["f-arestare-fg", -9, 4, 0, 0, 1, 1.06]] },
    { ploaie: 1, s: [["f-umbra-bg", 0, 0, 2, -2, 1.12, 1.06], ["f-umbra-fg", 6, -3, 4, 0, 0.9, 1.16]] },
    { s: [["f-radu-bg", 3, -3, 0, 0, 1.08, 1.12], ["f-radu-fg", 0, 0, 7, 0, 1, 1.13]] },
    { voce: "scena6", o: "38% 42%", s: [["f-registru", 0, 0, 0, 0, 1.02, 1.24]] },
    { voce: "scena5", s: [["f-fata-in-fata-bg", 0, 0, 0, 0, 1.18, 1.06], ["f-fata-in-fata-fg", -11, 0, 0, 0, 1.03, 1.03, "inset(0 47% 0 0)"], ["f-fata-in-fata-fg", 11, 0, 0, 0, 1.03, 1.03, "inset(0 0 0 53%)"]] },
    { voce: "scena7", o: "50% 100%", s: [["f-genti", 0, 0, 0, 0, 1.16, 1]] },
    { voce: "scena8", o: "52% 48%", s: [["f-gara", 0, 0, 0, 0, 1.02, 1.34]] }
  ];
  // Replicile din episoade, ca subtitrările din videoclipuri; * = cuvânt roșu
  var REPLICI = ["Tata murise pentru o *taxă. Cu mine se *terminase.", "Varga era după *gratii. Dar *războiul abia începea.", "Cineva ne *urmărea deja. Din *umbră.", "*Taxa se plătește mereu, băiete. Dacă nu ție, *mie.", "Tu îmi dai *cartierul vechi. Eu îți dau *pagina.", "Voi ce ați face în *locul meu?", "Trei *oameni. Trei genți. Trei *minciuni.", "Au luat *geanta. Au lăsat o *za."];
  var poveste = $("poveste"), figuri = poveste.querySelectorAll("figure");
  var el = function (t, c, p) { var x = document.createElement(t); if (c) x.className = c; if (p) p.appendChild(x); return x; };
  var pista = el("div", "pista", poveste), scena = el("div", "scena", pista), spus = el("div", "spus", scena);
  el("h2", "", spus).textContent = $("t-poveste").textContent;
  var vorbe = el("div", "vorbe", spus), cadru = el("div", "cadru", scena);
  SCENE.forEach(function (S, i) {
    S.p = el("p", "", vorbe); S.p.textContent = figuri[i].querySelector("figcaption").textContent;
    S.cuv = REPLICI[i].split(" "); S.gr = []; S.poz = []; var tot = 0;
    S.cuv.forEach(function (c, n) {
      var u = S.gr[S.gr.length - 1], inainte = n ? S.cuv[n - 1] : "";
      if (!u || u.length > 2 || /[.?!]$/.test(inainte)) S.gr.push(u = []);
      u.push(n); S.poz.push(tot); tot += c.length + 2 + (/[.?!,]$/.test(c) ? 4 : 0);
    });
    S.poz = S.poz.map(function (x) { return x / tot; });
    S.plan = el("div", "plan", cadru);
    S.plan.setAttribute("role", "img"); S.plan.setAttribute("aria-label", figuri[i].querySelector("img").alt);
    S.img = S.s.map(function (l) {
      var m = el("img", "", S.plan); m.alt = ""; m.decoding = "async";
      m.setAttribute("data-src", "img/" + l[0] + ".webp");
      if (S.o) m.style.transformOrigin = S.o;
      if (l[7]) m.style.clipPath = l[7];
      return m;
    });
  });
  var panza = el("canvas", "", cadru), cx = panza.getContext("2d"), muchie = el("div", "muchie", cadru), titlu = el("p", "titrare", cadru), ultimul = "", mers = el("div", "mers", cadru);
  titlu.setAttribute("aria-hidden", "true");
  panza.width = 400; panza.height = 500;
  pista.style.height = (SCENE.length * 74 + 60) + "vh";
  poveste.setAttribute("aria-label", "Povestea până acum"); poveste.removeAttribute("aria-labelledby");
  poveste.classList.add("film");
  new IntersectionObserver(function (e, o) {
    if (!e[0].isIntersecting) return;
    o.disconnect();
    cadru.querySelectorAll("img").forEach(function (m) { m.src = m.getAttribute("data-src"); });
  }, { rootMargin: "1200px" }).observe(pista);

  // Ploaia, desenată doar cât se vede un cadru cu ploaie
  var stropi = [], ploua = false;
  for (var k = 0; k < 80; k++) stropi.push([Math.random() * 480, Math.random() * 500, 0.6 + Math.random()]);
  function ploaie() {
    cx.clearRect(0, 0, 400, 500);
    if (!ploua) return;
    cx.strokeStyle = "rgba(210,225,240,.42)"; cx.lineWidth = 1.2; cx.beginPath();
    stropi.forEach(function (d) {
      d[1] += 11 * d[2]; d[0] -= 2.6 * d[2];
      if (d[1] > 510) { d[1] = -30; d[0] = Math.random() * 520; }
      cx.moveTo(d[0], d[1]); cx.lineTo(d[0] - 5 * d[2], d[1] + 21 * d[2]);
    });
    cx.stroke(); requestAnimationFrame(ploaie);
  }

  function titrare(i, q) {
    var S = SCENE[i], n = -1, k = "";
    if (q >= 0 && q < 1) { n = 0; while (n + 1 < S.poz.length && S.poz[n + 1] <= q) n++; k = i + "/" + n; }
    if (k === ultimul) return;
    ultimul = k; titlu.textContent = "";
    if (n < 0) return;
    S.gr.forEach(function (g) {
      if (g.indexOf(n) < 0) return;
      g.forEach(function (m) {
        var c = S.cuv[m], s = el("span", c[0] === "*" ? "rosu" : m === n ? "galben" : "", titlu);
        s.textContent = c.replace("*", ""); titlu.appendChild(document.createTextNode(" "));
      });
    });
  }

  var foto = $("intro-foto"), fundal = foto.querySelector(".fundal"), om = foto.querySelector(".om");
  var intro = document.querySelector(".intro"), text = document.querySelector(".intro-text");
  var mx = 0, my = 0, tx = 0, ty = 0, cerut = false, PAS = 0.38;

  function pune() {
    cerut = false;
    var vh = window.innerHeight, y = window.pageYOffset, ih = intro.offsetHeight, lat = window.innerWidth >= 820;
    tx += (mx - tx) * 0.12; ty += (my - ty) * 0.12;

    // Introducerea: fundalul rămâne în urmă, Don Mihai vine spre tine
    if (y < ih) {
      var q = y / ih;
      fundal.style.transform = "translate3d(" + (-tx * 9) + "px," + (q * ih * 0.16 - ty * 5) + "px,0) scale(" + (1.06 + q * 0.04) + ")";
      om.style.transform = "translate3d(" + (tx * 13) + "px," + (q * ih * 0.05 + ty * 6) + "px,0) scale(" + (1 + q * 0.16) + ")";
      text.style.transform = lat ? "translate3d(0," + (q * ih * 0.22) + "px,0)" : "";
    }

    // Povestea
    var r = pista.getBoundingClientRect(), acum = false, viu = pornit && r.top < vh && r.bottom > 0;
    if (r.top < vh && r.bottom > 0) {
      var g = strange(-r.top / (r.height - vh)), p = g * (SCENE.length - 0.35), activ = 0, taie = "";
      SCENE.forEach(function (S, i) {
        var u = p - i, w = i === 0 ? 1 : lin(strange((u + PAS) / PAS));
        var vede = w > 0 && u < 1;
        S.plan.style.visibility = vede ? "visible" : "hidden";
        if (!vede) return;
        if (w > 0.5) activ = i;
        var x = intre(118, 0, w);
        S.plan.style.clipPath = w === 1 ? "none" : "polygon(" + x + "% 0,100% 0,100% 100%," + (x - 18 * (1 - w)) + "% 100%)";
        if (w < 1) { var j = x - 18 * (1 - w); taie = "polygon(" + (x - 2) + "% 0," + x + "% 0," + j + "% 100%," + (j - 2) + "% 100%)"; }
        var c = strange((u + PAS) / (1 + PAS));
        S.s.forEach(function (l, n) {
          var e = l[7] ? 1 - Math.pow(1 - c, 2) : c;
          S.img[n].style.transform = "translate3d(" + (intre(l[1], l[2], e) + (n ? tx : -tx) * 0.7) + "%," + intre(l[3], l[4], e) + "%,0) scale(" + intre(l[5], l[6], e) + ")";
        });
      });
      SCENE.forEach(function (S, i) { S.p.className = i === activ ? "acum" : ""; });
      muchie.style.visibility = taie ? "visible" : "hidden"; if (taie) muchie.style.clipPath = taie;
      var su = p - activ, vs = vocea(SCENE[activ].voce || "scena" + (activ + 1)), prins = -r.top > -vh * 0.25 && r.bottom > vh * 0.6;
      var ss = activ ? (su + 0.12) / 0.72 : su / 0.6;
      titrare(activ, vs >= 0 ? vs : pornit && !faraVoce ? -1 : ss < 0 ? -1 : Math.min(ss, 0.999));
      if (vs >= 0) viu = true;
      if ((prins ? activ : -1) !== scenaAcum) { scenaAcum = prins ? activ : -1; intraScena(scenaAcum); }
      mers.style.transform = "scaleX(" + g + ")";
      acum = !!SCENE[activ].ploaie;
    } else if (scenaAcum !== -1) { scenaAcum = -1; intraScena(-1); }
    if (acum !== ploua) { ploua = acum; if (acum) requestAnimationFrame(ploaie); }

    buton.classList.toggle("mic", y > 160);

    // Portretele se mișcă puțin în ramele lor
    portrete.forEach(function (b, i) {
      var t = b.getBoundingClientRect();
      if (t.top > vh || t.bottom < 0) return;
      b.firstElementChild.style.transform = "translate3d(0," + (((t.top + t.height / 2) / vh - 0.5) * (i % 2 ? 13 : -13)) + "%,0) scale(1.16)";
    });
    if (viu || Math.abs(mx - tx) + Math.abs(my - ty) > 0.01) cere();
  }
  function cere() { if (!cerut) { cerut = true; requestAnimationFrame(pune); } }
  addEventListener("scroll", cere, { passive: true });
  addEventListener("resize", cere);
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) addEventListener("mousemove", function (e) {
    mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; cere();
  }, { passive: true });
  pune();
})();
