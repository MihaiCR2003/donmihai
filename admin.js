(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var FISIER = "donatii.js", repo = "MihaiCR2003/donmihai", cheie = "", sha = "", date = null, schimbat = false;
  var acum = new Date(), luni = new Date(acum.getFullYear(), acum.getMonth(), acum.getDate() - (acum.getDay() + 6) % 7);

  // Până intri, mesajul stă lângă butonul „Intră”; după aceea, sus
  function mesaj(t, rau) {
    var m = $($("panou").hidden ? "mesaj-intrare" : "mesaj");
    $("mesaj").hidden = $("mesaj-intrare").hidden = true;
    m.textContent = t; m.className = "mesaj" + (rau ? " rau" : ""); m.hidden = !t;
  }
  function k(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function zi(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function scurt(d) { return d.toLocaleDateString("ro-RO", { day: "numeric", month: "long" }); }
  function lista() { return date.donatori[k(luni)] || []; }
  function marcheaza() { schimbat = true; $("salveaza").disabled = false; mesaj(""); $("stare").textContent = "Ai modificări nesalvate"; }

  function api(metoda, corp) {
    return fetch("https://api.github.com/repos/" + repo + "/contents/" + FISIER, {
      method: metoda, cache: "no-store",
      headers: { Authorization: "Bearer " + cheie, Accept: "application/vnd.github+json" },
      body: corp ? JSON.stringify(corp) : undefined
    }).then(function (r) {
      if (r.ok) return r.json();
      var er = new Error({
        401: "Cheia nu e bună sau a expirat. Fă una nouă de la pasul 1.",
        403: "Cheia nu are voie să scrie. Fă una nouă și verifică să scrie Contents: Read and write.",
        404: "Cheia nu ajunge la site. Fă una nouă și alege donmihai la Only select repositories.",
        409: "Lista a fost schimbată între timp din altă parte. Reîncarcă pagina și adaugă din nou.",
        422: "GitHub nu a primit modificarea. Reîncarcă pagina și încearcă din nou."
      }[r.status] || "GitHub a răspuns cu eroarea " + r.status + ". Încearcă din nou.");
      er.cod = r.status; throw er;
    }, function () { throw new Error("Nu ajung la GitHub. Verifică internetul."); });
  }

  function citeste(b64) {
    var oct = Uint8Array.from(atob(b64.replace(/\s/g, "")), function (c) { return c.charCodeAt(0); });
    var t = new TextDecoder().decode(oct), i = t.indexOf("window.DON_MIHAI");
    try {
      var d = JSON.parse(t.slice(t.indexOf("{", i), t.lastIndexOf("}") + 1));
      if (!d.donatori || typeof d.donatori !== "object") d.donatori = {};
      return d;
    } catch (e) { throw new Error("Fișierul donatii.js are o greșeală de scriere (o virgulă sau ghilimele). Repară-l pe GitHub."); }
  }
  function scrie(d) {
    var t = "/* Se completează din pagina admin.html. */\nwindow.DON_MIHAI = " + JSON.stringify(d, null, 2) + ";\n", s = "";
    new TextEncoder().encode(t).forEach(function (o) { s += String.fromCharCode(o); });
    return btoa(s);
  }

  /* Sumele rămân doar în browserul lui Mihai: ajută la ordine și nu ajung pe site */
  var sume = {};
  try { sume = JSON.parse(localStorage.getItem("dm-sume")) || {}; } catch (e) {}
  function cheia(n) { return k(luni) + "|" + n.toLocaleLowerCase("ro"); }
  function suma(n) { return sume[cheia(n)] || 0; }
  function bani(x) { return x.toLocaleString("ro-RO", { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €"; }
  function aseaza(l, n) {
    var s = suma(n), i = l.length;
    if (s) for (i = 0; i < l.length; i++) { var alta = suma(l[i]); if (alta && alta < s) break; }
    l.splice(i, 0, n);
  }

  function deseneaza() {
    var azi = new Date(), aceasta = k(luni) === k(new Date(azi.getFullYear(), azi.getMonth(), azi.getDate() - (azi.getDay() + 6) % 7));
    $("sapt").textContent = (aceasta ? "Săptămâna asta: " : "") + scurt(luni) + " – " + scurt(zi(luni, 6));
    var ol = $("nume"), l = lista();
    ol.textContent = ""; $("gol").hidden = l.length > 0; ol.hidden = !l.length;
    l.forEach(function (n, i) {
      var li = document.createElement("li"), s = document.createElement("span"), b = document.createElement("span"), t = document.createElement("small");
      s.className = "cine"; s.textContent = (i + 1) + ". " + n; b.className = "unelte";
      t.textContent = [i < 3 ? "în top" : "", suma(n) ? bani(suma(n)) : ""].filter(Boolean).join(", "); if (t.textContent) s.appendChild(t);
      [["↑", "Mută mai sus: " + n, i > 0, function () { l.splice(i - 1, 0, l.splice(i, 1)[0]); }],
       ["↓", "Mută mai jos: " + n, i < l.length - 1, function () { l.splice(i + 1, 0, l.splice(i, 1)[0]); }],
       ["Șterge", "Șterge: " + n, true, function () { l.splice(i, 1); delete sume[cheia(n)]; }]].forEach(function (x) {
        var u = document.createElement("button");
        u.type = "button"; u.textContent = x[0]; u.setAttribute("aria-label", x[1]); u.disabled = !x[2];
        u.onclick = function () { x[3](); marcheaza(); deseneaza(); };
        b.appendChild(u);
      });
      li.appendChild(s); li.appendChild(b); ol.appendChild(li);
    });
  }

  function litere() { $("cate-litere").textContent = $("ind").value.length; }
  // Lista episoadelor vine din carte, ca să alegi după titlu
  function episoade() {
    var ales = date.cartePana || 999, s = $("pana");
    function optiune(v, t) { var o = document.createElement("option"); o.value = v; o.textContent = t; s.appendChild(o); }
    return fetch("carte.html", { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      var a = new DOMParser().parseFromString(t, "text/html").querySelectorAll("#foi article"), ultim = 0;
      if (!a.length) throw 0;
      s.textContent = "";
      a.forEach(function (x) { ultim = +x.getAttribute("data-n"); optiune(ultim, "Sezonul " + x.getAttribute("data-sez") + ", ep. " + x.getAttribute("data-ep") + ": " + x.querySelector("h2").textContent); });
      s.value = Math.min(ales, ultim);
    }).catch(function () { s.textContent = ""; optiune(ales, "Episodul " + ales); });
  }

  function intra() {
    mesaj("Mă conectez…");
    return api("GET").then(function (r) {
      date = citeste(r.content); sha = r.sha;
      $("rev").value = date.revolut || ""; $("ind").value = date.indiciu || ""; litere();
      return episoade();
    }).then(function () {
      mesaj(""); $("intrare").hidden = true; $("panou").hidden = $("legaturi").hidden = false; $("stare").textContent = "Totul e salvat"; deseneaza();
    }).catch(function (e) { $("buton-intra").disabled = false; if (e.cod === 401) uita(); mesaj(e.message, true); $("mesaj-intrare").scrollIntoView({ block: "center" }); });
  }
  function uita() { [sessionStorage, localStorage].forEach(function (s) { try { s.removeItem("dm-admin"); } catch (e) {} }); cheie = ""; $("cheie").value = ""; }

  $("intrare").onsubmit = function (e) {
    e.preventDefault();
    // la copiere pe telefon se prind uneori spații, rânduri noi sau alt text
    var brut = $("cheie").value.replace(/[\s\u200b-\u200d\u2060\ufeff]/g, ""), gasit = /(github_pat_|gh[a-z]_)[A-Za-z0-9_]+/.exec(brut);
    if (!gasit) { mesaj("Asta nu pare o cheie. Cheia începe cu github_pat_. Copiaz-o din nou de pe GitHub.", true); return; }
    cheie = gasit[0]; $("buton-intra").disabled = true;
    try { ($("tine").checked ? localStorage : sessionStorage).setItem("dm-admin", JSON.stringify([repo, cheie])); } catch (x) {}
    intra();
  };
  $("adauga").onsubmit = function (e) {
    e.preventDefault();
    var n = $("nou").value.trim().replace(/\s+/g, " ");
    if (!n) return;
    var t = $("suma").value.trim().replace(/€|\s/g, "").replace(",", "."), s = t ? Number(t) : 0;
    if (!(s >= 0) || (t && !s)) { mesaj("Scrie suma ca număr, de exemplu 5 sau 7,50.", true); $("suma").focus(); return; }
    var l = date.donatori[k(luni)] = lista(), era = l.filter(function (x) { return x.toLocaleLowerCase("ro") === n.toLocaleLowerCase("ro"); })[0];
    if (era && !s) { mesaj(era + " e deja în listă. Scrie și suma dacă a mai donat o dată.", true); return; }
    if (era) { l.splice(l.indexOf(era), 1); n = era; }
    if (s) sume[cheia(n)] = Math.round((suma(n) + s) * 100) / 100;
    aseaza(l, n);
    $("nou").value = $("suma").value = ""; marcheaza(); deseneaza(); $("nou").focus();
  };
  $("rev").oninput = $("pana").onchange = marcheaza;
  $("ind").oninput = function () { litere(); marcheaza(); };
  $("inapoi").onclick = function () { luni = zi(luni, -7); deseneaza(); };
  $("inainte").onclick = function () { luni = zi(luni, 7); deseneaza(); };
  $("salveaza").onclick = function () {
    var r = $("rev").value.trim().replace(/^@/, "").replace(/^(https?:\/\/)?(www\.)?revolut\.me\//i, "").replace(/\/+$/, "");
    if (r && !/^[a-z0-9_.-]+$/i.test(r)) { mesaj("Numele Revolut nu pare corect. Scrie doar partea de după revolut.me/", true); return; }
    date.indiciu = $("ind").value.trim().replace(/\s+/g, " "); date.cartePana = parseInt($("pana").value, 10) || date.cartePana;
    date.revolut = r; $("rev").value = r;
    Object.keys(date.donatori).forEach(function (x) { if (!date.donatori[x].length) delete date.donatori[x]; });
    $("salveaza").disabled = true; mesaj(""); $("stare").textContent = "Salvez…";
    api("PUT", { message: "Actualizare carnet", content: scrie(date), sha: sha }).then(function (x) {
      sha = x.content.sha; schimbat = false; $("stare").textContent = "Salvat. Apare pe site în câteva minute.";
      try { localStorage.setItem("dm-sume", JSON.stringify(sume)); } catch (e) {}
    }).catch(function (e) { $("salveaza").disabled = false; $("stare").textContent = "Nu s-a salvat"; mesaj(e.message, true); $("mesaj").scrollIntoView({ block: "center" }); });
  };
  $("iesi").onclick = function () { if (schimbat && !confirm("Ai modificări nesalvate. Ieși oricum?")) return; schimbat = false; uita(); location.reload(); };
  window.addEventListener("beforeunload", function (e) { if (schimbat) e.preventDefault(); });

  var tinut = null;
  try { tinut = JSON.parse(localStorage.getItem("dm-admin") || sessionStorage.getItem("dm-admin")); } catch (e) {}
  if (tinut) { cheie = tinut[1]; intra(); }
})();
