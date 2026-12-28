(function () {
  "use strict";
  var date = window.DON_MIHAI || {};
  var $ = function (id) { return document.getElementById(id); };

  // Pagina cu toți susținătorii: fiecare nume o singură dată, cei noi primii
  if ($("toti")) {
    var vazut = {}, toti = [];
    Object.keys(date.donatori || {}).sort().forEach(function (k) {
      (Array.isArray(date.donatori[k]) ? date.donatori[k] : []).forEach(function (n) {
        n = String(n || "").trim();
        var c = n.toLocaleLowerCase("ro");
        if (!n || vazut[c]) return;
        vazut[c] = true;
        var p = k.split("-");
        toti.unshift({ nume: n, luna: new Date(p[0], p[1] - 1, p[2]).toLocaleDateString("ro-RO", { month: "long", year: "numeric" }) });
      });
    });
    toti.forEach(function (t) {
      var li = document.createElement("li"), a = document.createElement("span"), b = document.createElement("span");
      a.className = "nume"; a.textContent = t.nume;
      b.className = "luna"; b.textContent = "din " + t.luna;
      li.appendChild(a); li.appendChild(b); $("toti").appendChild(li);
    });
    if (toti.length) {
      $("gol").hidden = true; $("toti").hidden = false;
      $("cati").textContent = toti.length === 1 ? "Un nume în carnet" : toti.length + (toti.length % 100 > 0 && toti.length % 100 < 20 ? "" : " de") + " nume în carnet";
    }
    return;
  }

  // Indiciul săptămânii, scris din pagina de admin
  var ind = String(date.indiciu || "").trim();
  if (ind) { $("indiciu-text").textContent = ind; $("bilet").hidden = false; }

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
  var lista = function (d) {
    var l = (date.donatori || {})[cheie(d)];
    return Array.isArray(l) ? l.filter(Boolean).slice(0, 3) : [];
  };

  $("saptamana").textContent = text(luni) + " – " + text(zile(luni, 6));
  var locuri = $("top").querySelectorAll(".nume");
  lista(luni).forEach(function (n, i) {
    locuri[i].textContent = n;
    locuri[i].classList.remove("liber");
  });

  var trecut = lista(zile(luni, -7));
  if (trecut.length) {
    $("trecut-nume").textContent = trecut.join(", ");
    $("trecut").hidden = false;
  }
})();
