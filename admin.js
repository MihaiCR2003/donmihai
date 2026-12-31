(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var FISIER = "donatii.js", repo = "MihaiCR2003/donmihai", cheie = "", sha = "", date = null, schimbat = false, aduse = false;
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
  function lista() { return date.donatori[k(luni)] || (date.donatori[k(luni)] = []); }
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
    var curat = JSON.parse(JSON.stringify(d));
    Object.keys(curat.donatori).forEach(function (x) { if (!curat.donatori[x].length) delete curat.donatori[x]; });
    var t = "/* Se completează din pagina admin.html. */\nwindow.DON_MIHAI = " + JSON.stringify(curat, null, 2) + ";\n", s = "";
    new TextEncoder().encode(t).forEach(function (o) { s += String.fromCharCode(o); });
    return btoa(s);
  }

  function mic(n) { return n.toLocaleLowerCase("ro"); }
  function aduna(a, b) { return Math.round((a + b) * 100) / 100; }
  function bani(x) { return x.toLocaleString("ro-RO", { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 }) + (x === 1 ? "\u00a0leu" : x % 1 || (x % 100 > 0 && x % 100 < 20) ? "\u00a0lei" : "\u00a0de\u00a0lei"); }
  function gaseste(l, n) { return l.filter(function (x) { return mic(x.nume) === mic(n); })[0]; }
  function ordoneaza(l) { l.sort(function (a, b) { return b.suma - a.suma; }); }
  function total(n) { var t = 0; Object.keys(date.donatori).forEach(function (x) { var o = gaseste(date.donatori[x], n); if (o) t = aduna(t, o.suma); }); return t; }
  // Rândurile vechi aveau doar numele, iar suma era ținută minte în browser. Le aducem la forma nouă.
  function aliniaza() {
    var vechi = {}, adus = false;
    try { vechi = JSON.parse(localStorage.getItem("dm-sume")) || {}; } catch (e) {}
    Object.keys(date.donatori).forEach(function (x) {
      var r = [];
      (Array.isArray(date.donatori[x]) ? date.donatori[x] : []).forEach(function (o) {
        var n = String((o && o.nume) || (typeof o === "string" ? o : "")).trim(), v = Number(o && o.suma) || 0, e = gaseste(r, n);
        if (!n) return;
        if (!v && vechi[x + "|" + mic(n)]) { v = vechi[x + "|" + mic(n)]; adus = true; }
        if (e) e.suma = aduna(e.suma, v); else r.push({ nume: n, suma: v });
      });
      ordoneaza(r); date.donatori[x] = r;
    });
    return adus;
  }

  // Temele: fiecare are un comutator; cea pusă cu mâna („Pune acum”) are întâietate față de dată
  var TEME = [["revelion", "Revelion", "27 decembrie – 3 ianuarie", "Artificii, ninsoare și zăpadă pe rame"], ["iarna", "Iarnă", "până la sfârșitul lui februarie", "Ninsoare, zăpadă și țurțuri pe rame"], ["primavara", "Primăvară", "martie – mai", "Petale și crengi înflorite pe rame"], ["vara", "Vară", "iunie – august", "Licurici și ghirlande cu becuri pe rame"], ["toamna", "Toamnă", "septembrie – noiembrie", "Frunze și dovleci pe rame"]];
  function temaZilei() {
    var a = new Date(), z = (a.getMonth() + 1) * 100 + a.getDate(), t = z >= 1227 || z <= 103 ? "revelion" : z >= 1201 || z < 301 ? "iarna" : z < 601 ? "primavara" : z < 901 ? "vara" : "toamna", o = date.teme_oprite;
    return o.indexOf(t) < 0 ? t : t === "revelion" && o.indexOf("iarna") < 0 ? "iarna" : "";
  }
  function puneTeme() {
    if (!Array.isArray(date.teme_oprite)) date.teme_oprite = [];
    if (date.efect === "oprit") { date.efect = ""; date.teme_oprite = TEME.map(function (t) { return t[0]; }); }
    var o = date.teme_oprite, acum = date.efect || temaZilei(), nume = "";
    $("teme").textContent = "";
    TEME.forEach(function (t) {
      var li = document.createElement("li"), c = document.createElement("input"), d = document.createElement("label"), n = document.createElement("b"), m = document.createElement("small"), p = document.createElement("span"), b = document.createElement("button"), v = document.createElement("a"), merge = o.indexOf(t[0]) < 0;
      if (acum === t[0]) nume = t[1];
      li.className = (date.efect === t[0] ? "acum" : "") + (merge ? "" : " oprita");
      c.type = "checkbox"; c.className = "comutator"; c.setAttribute("role", "switch"); c.id = "tema-" + t[0]; c.checked = merge;
      c.onchange = function () {
        if (c.checked) o.splice(o.indexOf(t[0]), 1); else { o.push(t[0]); if (date.efect === t[0]) date.efect = ""; }
        gata(c.id);
      };
      d.htmlFor = c.id; d.style.margin = 0; n.textContent = t[1]; m.textContent = t[3] + ". " + t[2].charAt(0).toUpperCase() + t[2].slice(1) + "."; d.appendChild(n); d.appendChild(m);
      p.className = "fapte"; b.type = "button"; b.className = "mic-buton"; b.id = "acum-" + t[0]; b.textContent = date.efect === t[0] ? "Scoate" : "Pune acum"; b.setAttribute("aria-label", b.textContent + ": " + t[1]);
      b.onclick = function () { if (date.efect === t[0]) date.efect = ""; else { date.efect = t[0]; if (!merge) o.splice(o.indexOf(t[0]), 1); } gata(b.id); };
      v.href = "./?anotimp=" + t[0]; v.target = "_blank"; v.rel = "noopener"; v.textContent = "Vezi"; v.setAttribute("aria-label", "Vezi tema " + t[1] + " într-o filă nouă");
      p.appendChild(b); p.appendChild(v); li.appendChild(c); li.appendChild(d); li.appendChild(p); $("teme").appendChild(li);
    });
    $("tema-acum").textContent = !nume ? "Acum: fără temă." : "Acum: " + nume + (date.efect ? ", pusă de tine." : ", după dată.");
    function gata(id) { puneTeme(); marcheaza(); $(id).focus(); }
  }
  function deseneaza() {
    var azi = new Date(), aceasta = k(luni) === k(new Date(azi.getFullYear(), azi.getMonth(), azi.getDate() - (azi.getDay() + 6) % 7));
    $("sapt").textContent = (aceasta ? "Săptămâna asta: " : "") + scurt(luni) + " – " + scurt(zi(luni, 6));
    var ol = $("nume"), l = lista();
    ol.textContent = ""; $("gol").hidden = l.length > 0; ol.hidden = !l.length;
    l.forEach(function (o, i) {
      var li = document.createElement("li"), s = document.createElement("span"), t = document.createElement("small"), u = document.createElement("button"), b = document.createElement("span"), tot = total(o.nume);
      s.className = "cine"; s.textContent = (i + 1) + ". " + o.nume; b.className = "unelte";
      t.textContent = (o.suma ? bani(o.suma) : "fără sumă") + (tot > o.suma ? ", " + bani(tot) + " în total" : "") + (i < 3 ? ", în top" : "");
      s.appendChild(t);
      u.type = "button"; u.textContent = "Șterge"; u.setAttribute("aria-label", "Șterge: " + o.nume);
      u.onclick = function () { l.splice(i, 1); marcheaza(); deseneaza(); };
      b.appendChild(u); li.appendChild(s); li.appendChild(b); ol.appendChild(li);
    });
    // numele știute deja, ca să le scrii la fel de fiecare dată
    var stiute = {}, d = $("stiute"); d.textContent = "";
    Object.keys(date.donatori).forEach(function (x) { date.donatori[x].forEach(function (o) {
      if (stiute[mic(o.nume)]) return;
      stiute[mic(o.nume)] = 1; var p = document.createElement("option"); p.value = o.nume; d.appendChild(p);
    }); });
  }

  // Totalul vine de la GoatCounter; dacă nu răspunde, restul paginii merge la fel
  function vizite() {
    [["v-total", ""], ["v-sapt", "?start=week"]].forEach(function (x) {
      fetch("https://donmihai.goatcounter.com/counter/TOTAL.json" + x[1]).then(function (r) {
        if (r.status === 404) return { count: "0" };
        if (!r.ok) throw 0;
        return r.json();
      }).then(function (d) { $(x[0]).textContent = Number(String(d.count).replace(/\D/g, "")).toLocaleString("ro-RO"); })
        .catch(function () { $(x[0]).textContent = "–"; $("v-nota").textContent = "Nu pot citi cifrele acum. Verifică în GoatCounter dacă e bifat „Allow adding visitor counts on your website”."; });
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
      date = citeste(r.content); sha = r.sha; aduse = aliniaza();
      $("rev").value = date.revolut || ""; $("ind").value = date.indiciu || ""; puneTeme(); $("banda").value = date.banda || ""; litere();
      return episoade();
    }).then(function () {
      mesaj(""); $("intrare").hidden = true; $("panou").hidden = $("legaturi").hidden = false; $("stare").textContent = "Totul e salvat"; deseneaza(); vizite(); if (aduse) marcheaza();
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
    var s = Number($("suma").value.trim().replace(/lei|leu|ron|\s/gi, "").replace(",", "."));
    if (!(s > 0)) { mesaj("Scrie suma ca număr, de exemplu 5 sau 7,50.", true); $("suma").focus(); return; }
    var l = lista(), o = gaseste(l, n);
    if (o) o.suma = aduna(o.suma, s);
    else {
      Object.keys(date.donatori).forEach(function (x) { var e = gaseste(date.donatori[x], n); if (e) n = e.nume; });
      l.push({ nume: n, suma: aduna(0, s) });
    }
    ordoneaza(l);
    $("nou").value = $("suma").value = ""; marcheaza(); deseneaza(); $("nou").focus();
  };
  $("rev").oninput = $("pana").onchange = $("banda").oninput = marcheaza;
  $("ind").oninput = function () { litere(); marcheaza(); };
  $("inapoi").onclick = function () { luni = zi(luni, -7); deseneaza(); };
  $("inainte").onclick = function () { luni = zi(luni, 7); deseneaza(); };
  $("salveaza").onclick = function () {
    var r = $("rev").value.trim().replace(/^@/, "").replace(/^(https?:\/\/)?(www\.)?revolut\.me\//i, "").replace(/\/+$/, "");
    if (r && !/^[a-z0-9_.-]+$/i.test(r)) { mesaj("Numele Revolut nu pare corect. Scrie doar partea de după revolut.me/", true); return; }
    date.indiciu = $("ind").value.trim().replace(/\s+/g, " "); date.cartePana = parseInt($("pana").value, 10) || date.cartePana;
    date.revolut = r; $("rev").value = r; date.banda = $("banda").value.trim().replace(/\s+/g, " ");
    $("salveaza").disabled = true; mesaj(""); $("stare").textContent = "Salvez…";
    api("PUT", { message: "Actualizare carnet", content: scrie(date), sha: sha }).then(function (x) {
      sha = x.content.sha; schimbat = false; $("stare").textContent = "Salvat. Apare pe site în câteva minute.";
      try { localStorage.removeItem("dm-sume"); } catch (e) {}
    }).catch(function (e) { $("salveaza").disabled = false; $("stare").textContent = "Nu s-a salvat"; mesaj(e.message, true); $("mesaj").scrollIntoView({ block: "center" }); });
  };
  $("iesi").onclick = function () { if (schimbat && !confirm("Ai modificări nesalvate. Ieși oricum?")) return; schimbat = false; uita(); location.reload(); };
  window.addEventListener("beforeunload", function (e) { if (schimbat) e.preventDefault(); });

  var tinut = null;
  try { tinut = JSON.parse(localStorage.getItem("dm-admin") || sessionStorage.getItem("dm-admin")); } catch (e) {}
  if (tinut) { cheie = tinut[1]; intra(); }
})();
