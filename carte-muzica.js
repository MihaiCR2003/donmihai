/* Muzica din carte: pornește la prima atingere și cântă încet, cât se citește.
   Telefoanele nu lasă nicio pagină să cânte înainte ca vizitatorul să atingă ecranul. */
(function () {
  "use strict";
  var AC = window.AudioContext || window.webkitAudioContext, buton = document.getElementById("sunet"), text = document.getElementById("sunet-text");
  if (!AC || !buton) return;
  var TARE = 0.6, ctx, g, muzica, pornit = false, gesturi = ["click", "touchend", "keydown"];
  var citeste = function (d, k) { try { return d().getItem(k); } catch (e) { return null; } };
  var scrie = function (d, k, v) { try { d().setItem(k, v); } catch (e) {} };
  var local = function () { return localStorage; }, sesiune = function () { return sessionStorage; };
  function volum(v, s) { var t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + s); }
  // Cine a pornit singur sunetul îl aude și cu telefonul pe silențios; altfel silențiosul rămâne silențios
  function sesiuneAudio() { try { if (navigator.audioSession) navigator.audioSession.type = citeste(local, "dm-sunet") === "1" ? "playback" : "ambient"; } catch (e) {} }
  function arata() { buton.setAttribute("aria-pressed", pornit); text.textContent = pornit ? "Oprește muzica" : "Pornește muzica"; }
  function porneste() {
    sesiuneAudio();
    if (!ctx) {
      ctx = new AC(); g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination);
      muzica = new Audio("sunet/muzica.mp3"); muzica.loop = true;
      var de = parseFloat(citeste(sesiune, "dm-muzica")) || 0;
      if (de) muzica.addEventListener("loadedmetadata", function () { if (de < muzica.duration) muzica.currentTime = de; }, { once: true });
      ctx.createMediaElementSource(muzica).connect(g);
    }
    ctx.resume(); pornit = true;
    var p = muzica.play();
    (p || Promise.resolve()).then(function () { if (pornit) { gata(); volum(TARE, 2); arata(); } }, function () { if (!muzica.paused) return; pornit = false; arata(); });
  }
  function opreste() { pornit = false; volum(0, 0.4); arata(); setTimeout(function () { if (!pornit) muzica.pause(); }, 500); }
  function laGest(e) {
    if (pornit || (e.target.closest && e.target.closest("#sunet, header"))) return;
    porneste();
  }
  function gata() { gesturi.forEach(function (x) { document.removeEventListener(x, laGest); }); }
  buton.hidden = false; arata();
  buton.addEventListener("click", function () {
    gata(); scrie(local, "dm-sunet", pornit ? "0" : "1");
    if (pornit) opreste(); else porneste();
  });
  if (citeste(local, "dm-sunet") !== "0") gesturi.forEach(function (x) { document.addEventListener(x, laGest); });
  document.addEventListener("visibilitychange", function () {
    if (!ctx) return;
    if (document.hidden) { muzica.pause(); ctx.suspend(); } else if (pornit) { ctx.resume(); var p = muzica.play(); if (p) p.catch(function () { pornit = false; arata(); }); }
  });
  addEventListener("pagehide", function () { if (muzica) scrie(sesiune, "dm-muzica", muzica.currentTime || 0); });
})();
