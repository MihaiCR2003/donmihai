(function () {
  "use strict";
  var date = window.DON_MIHAI || {};
  var $ = function (id) { return document.getElementById(id); };

  // O săptămână din carnet: fiecare om o singură dată, cu suma adunată, cea mai mare prima.
  // Un rând poate fi doar numele sau { nume, suma }.
  var mic = function (n) { return n.toLocaleLowerCase("ro"); };
  var aduna = function (a, b) { return Math.round((a + b) * 100) / 100; };
  var bani = function (x) { return x ? x.toLocaleString("ro-RO", { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 }) + (x === 1 ? "\u00a0leu" : x % 1 || (x % 100 > 0 && x % 100 < 20) ? "\u00a0lei" : "\u00a0de\u00a0lei") : ""; };
  function saptamana(k) {
    var l = (date.donatori || {})[k], r = [], dupa = {};
    (Array.isArray(l) ? l : []).forEach(function (x) {
      var n = String((x && x.nume) || (typeof x === "string" ? x : "")).trim().replace(/\s+/g, " "), v = Number(x && x.suma) || 0;
      if (!n) return;
      if (dupa[mic(n)]) dupa[mic(n)].suma = aduna(dupa[mic(n)].suma, v);
      else r.push(dupa[mic(n)] = { nume: n, suma: v });
    });
    return r.sort(function (p, q) { return q.suma - p.suma; });
  }

  // Pagina cu toți susținătorii: fiecare nume o singură dată, cu totalul lui; cei noi primii
  if ($("toti")) {
    var toti = [], stiut = {};
    Object.keys(date.donatori || {}).sort().forEach(function (k) {
      saptamana(k).forEach(function (x) {
        var t = stiut[mic(x.nume)], p = k.split("-");
        if (!t) toti.push(t = stiut[mic(x.nume)] = { nume: x.nume, suma: 0, luna: new Date(p[0], p[1] - 1, p[2]).toLocaleDateString("ro-RO", { month: "long", year: "numeric" }) });
        t.suma = aduna(t.suma, x.suma); t.ultima = k;
      });
    });
    toti.sort(function (p, q) { return p.ultima < q.ultima ? 1 : p.ultima > q.ultima ? -1 : q.suma - p.suma; });
    toti.forEach(function (t) {
      var li = document.createElement("li"), a = document.createElement("span"), b = document.createElement("span");
      a.className = "nume"; a.textContent = t.nume;
      b.className = "luna"; b.textContent = "din " + t.luna;
      var c = document.createElement("strong"); c.className = "suma"; c.textContent = bani(t.suma);
      li.appendChild(a); li.appendChild(b); li.appendChild(c); $("toti").appendChild(li);
    });
    if (toti.length) {
      $("gol").hidden = true; $("toti").hidden = false;
      $("cati").textContent = toti.length === 1 ? "Un nume în carnet" : toti.length + (toti.length % 100 > 0 && toti.length % 100 < 20 ? "" : " de") + " nume în carnet";
    }
    return;
  }

  // Părțile ascunse din pagina de admin
  var ascuns = function (x) { return Array.isArray(date.ascunse) && date.ascunse.indexOf(x) >= 0; };
  if (ascuns("special")) $("special").hidden = true;
  if (ascuns("personaje")) document.querySelector(".familia").hidden = true;

  // Vizitele de până acum, de la GoatCounter; dacă nu răspunde, rândul rămâne ascuns
  if (window.fetch && !ascuns("vizite")) fetch("https://donmihai.goatcounter.com/counter/TOTAL.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    var n = Number(String(d.count).replace(/\D/g, ""));
    if (!n) return;
    var c = document.createElement("strong"), v = $("vizite"), z = n % 100;
    c.textContent = n.toLocaleString("ro-RO"); v.appendChild(c);
    v.appendChild(document.createTextNode(n === 1 ? " vizită până acum" : (z > 0 && z < 20 ? "" : " de") + " vizite până acum"));
    v.hidden = false;
  }).catch(function () {});

  // Când pornește episodul special, muzica paginii se oprește
  if ($("film")) $("film").addEventListener("play", function () { var b = $("sunet"); if (b && b.getAttribute("aria-pressed") === "true") b.click(); if (b) b.style.visibility = "hidden"; });
  if ($("film")) $("film").addEventListener("pause", function () { var b = $("sunet"); if (b) b.style.visibility = ""; });

  // Episodul special pornește singur când ajungi la el și se oprește când treci mai departe.
  // Browserele permit pornirea automată numai fără sunet; dacă sunetul paginii e deja pornit, încercăm cu sunet.
  (function () {
    var film = $("film"), bs = $("film-sunet");
    if (!film || !bs || !window.IntersectionObserver) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData)) return;
    var vazut = false, oprit = false, euOpresc = false;
    var arata = function () { bs.hidden = !(film.muted && !film.paused); };
    var porneste = function () {
      if (!vazut || oprit || !film.paused) return;
      var b = $("sunet"), alAlt = film.dataset.pornit;
      if (!alAlt) film.muted = !(b && b.getAttribute("aria-pressed") === "true");
      var p = film.play();
      if (p) p.then(function () { film.dataset.pornit = "1"; if (!vazut) { euOpresc = true; film.pause(); } }, function () {
        if (film.muted || !vazut) return;
        film.muted = true; var q = film.play(); if (q) q.then(function () { film.dataset.pornit = "1"; }, function () {});
      });
    };
    film.addEventListener("play", function () { oprit = false; arata(); });
    film.addEventListener("pause", function () { if (!euOpresc) oprit = true; euOpresc = false; arata(); });
    film.addEventListener("volumechange", arata);
    bs.addEventListener("click", function () { film.muted = false; if (film.currentTime < 20) film.currentTime = 0; film.play(); });
    new IntersectionObserver(function (e) {
      vazut = e[e.length - 1].intersectionRatio >= 0.5;
      if (vazut) porneste(); else if (!film.paused) { euOpresc = true; film.pause(); }
    }, { threshold: [0, 0.5] }).observe(film);
  })();

  // Indiciul săptămânii, scris din pagina de admin
  var ind = String(date.indiciu || "").trim();
  if (ind && !ascuns("indiciu")) { $("indiciu-text").textContent = ind; $("bilet").hidden = false; }

  // Butonul de Revolut
  var nume = String(date.revolut || "").trim().replace(/^@/, "").replace(/^(https?:\/\/)?(www\.)?revolut\.me\//i, "").replace(/\/+$/, "");
  if (/^[a-z0-9_.-]+$/i.test(nume)) {
    $("revolut").href = "https://revolut.me/" + nume;
    $("revolut").hidden = false;
    $("revolut-lipsa").hidden = true;
  }

  // Săptămâna curentă, de luni până duminică
  var azi = new Date();
  var luni = new Date(azi.getFullYear(), azi.getMonth(), azi.getDate() - (azi.getDay() + 6) % 7);
  var zile = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  var cheie = function (d) {
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  };
  var text = function (d) { return d.toLocaleDateString("ro-RO", { day: "numeric", month: "long" }); };
  var lista = function (d) { return saptamana(cheie(d)).slice(0, 3); };

  $("saptamana").textContent = text(luni) + " – " + text(zile(luni, 6));
  var locuri = $("top").querySelectorAll(".nume");
  lista(luni).forEach(function (x, i) {
    locuri[i].textContent = x.nume;
    if (x.nume.length > 13) locuri[i].classList.add("lung");
    if (x.suma) { var c = document.createElement("strong"); c.className = "suma"; c.textContent = bani(x.suma); locuri[i].parentNode.appendChild(c); }
    locuri[i].classList.remove("liber");
  });

  var trecut = lista(zile(luni, -7));
  if (trecut.length) {
    $("trecut-nume").textContent = trecut.map(function (x) { return x.nume + (x.suma ? " (" + bani(x.suma) + ")" : ""); }).join(", ");
    $("trecut").hidden = false;
  }
})();
