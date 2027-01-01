/* Adresa curată, fără .html, și pentru linkurile vechi */
try { if (/^https?:/.test(location.protocol) && /\.html$/.test(location.pathname)) history.replaceState(history.state, "", location.pathname.replace(/(index)?\.html$/, "") + location.search + location.hash); } catch (e) {}
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var REPO = "https://api.github.com/repos/MihaiCR2003/donmihai/", FISIER = "contents/donatii.js";
  var cheie = "", sha = "", date = null, salvat = "", titluri = {};
  var acum = new Date(), azi = new Date(acum.getFullYear(), acum.getMonth(), acum.getDate()), LUNI = zi(azi, -((azi.getDay() + 6) % 7)), luni = LUNI;

  /* ——— Unelte mici ——— */
  function el(t, a, copii) {
    var e = document.createElement(t);
    Object.keys(a || {}).forEach(function (n) { if (n === "text") e.textContent = a[n]; else if (n.slice(0, 2) === "on") e[n] = a[n]; else if (a[n] === true) e.setAttribute(n, ""); else if (a[n] !== false && a[n] != null) e.setAttribute(n, a[n]); });
    (copii || []).forEach(function (c) { e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function k(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function dinK(x) { var p = x.split("-"); return new Date(p[0], p[1] - 1, p[2]); }
  function zi(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function scurt(d) { return d.toLocaleDateString("ro-RO", { day: "numeric", month: "long" }); }
  function mic(n) { return n.toLocaleLowerCase("ro"); }
  function aduna(a, b) { return Math.round((a + b) * 100) / 100; }
  function cuDe(n) { return n % 1 || (n % 100 > 0 && n % 100 < 20) ? "\u00a0" : "\u00a0de\u00a0"; }
  function nr(n, unul, multe) { return n.toLocaleString("ro-RO") + (n === 1 ? "\u00a0" + unul : (n ? cuDe(n) : "\u00a0") + multe); }
  function bani(x) { return x.toLocaleString("ro-RO", { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 }) + (x === 1 ? "\u00a0leu" : (x ? cuDe(x) : "\u00a0") + "lei"); }
  function cand(t) {
    var d = new Date(t), z = new Date(d.getFullYear(), d.getMonth(), d.getDate()), ora = d.toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" });
    return (z >= azi ? "azi" : +z === +zi(azi, -1) ? "ieri" : scurt(d)) + ", la " + ora;
  }
  function mesaj(t, rau) {
    var m = $($("panou").hidden ? "mesaj-intrare" : "mesaj");
    $("mesaj").hidden = $("mesaj-intrare").hidden = true;
    m.textContent = t; m.className = "mesaj" + (rau ? " rau" : ""); m.hidden = !t;
    if (t && rau) m.scrollIntoView({ block: "center" });
  }

  /* ——— GitHub ——— */
  function api(cale, metoda, corp, faraCheie) {
    var h = { Accept: "application/vnd.github+json" };
    if (!faraCheie) h.Authorization = "Bearer " + cheie;
    return fetch(REPO + cale, { method: metoda || "GET", cache: "no-store", headers: h, body: corp ? JSON.stringify(corp) : undefined }).then(function (r) {
      if (r.ok) return r.json();
      var er = new Error({
        401: "Cheia nu e bună sau a expirat. Fă una nouă: deschide „Nu ai cheie sau nu mai merge?”.",
        403: "Cheia nu are voie să scrie. Fă una nouă și verifică să scrie Contents: Read and write.",
        404: "Cheia nu ajunge la site. Fă una nouă și alege donmihai la Only select repositories.",
        409: "Datele au fost schimbate între timp din altă parte. Reîncarcă pagina și scrie din nou modificarea.",
        422: "GitHub nu a primit modificarea. Reîncarcă pagina și încearcă din nou."
      }[r.status] || "GitHub a răspuns cu eroarea " + r.status + ". Încearcă din nou.");
      er.cod = r.status; throw er;
    }, function () { throw new Error("Nu ajung la GitHub. Verifică internetul."); });
  }
  function citeste(b64) {
    var oct = Uint8Array.from(atob(b64.replace(/\s/g, "")), function (c) { return c.charCodeAt(0); });
    var t = new TextDecoder().decode(oct), i = t.indexOf("window.DON_MIHAI"), d;
    try { d = JSON.parse(t.slice(t.indexOf("{", i), t.lastIndexOf("}") + 1)); }
    catch (e) { throw new Error("Fișierul donatii.js are o greșeală de scriere (o virgulă sau ghilimele). Repară-l pe GitHub."); }
    // Totul adus la aceeași formă, orice versiune ar fi
    var don = {};
    Object.keys(d.donatori && typeof d.donatori === "object" ? d.donatori : {}).forEach(function (x) {
      var r = [];
      (Array.isArray(d.donatori[x]) ? d.donatori[x] : []).forEach(function (o) {
        var n = String((o && o.nume) || (typeof o === "string" ? o : "")).trim(), v = Number(o && o.suma) || 0, e = gaseste(r, n);
        if (n) { if (e) e.suma = aduna(e.suma, v); else r.push({ nume: n, suma: v }); }
      });
      don[x] = r.sort(dupaSuma);
    });
    d.donatori = don;
    d.teme_oprite = Array.isArray(d.teme_oprite) ? d.teme_oprite : []; d.ascunse = Array.isArray(d.ascunse) ? d.ascunse : [];
    if (d.efect === "oprit") { d.efect = ""; d.teme_oprite = TEME.map(function (t) { return t[0]; }); }
    ["revolut", "indiciu", "efect", "banda"].forEach(function (x) { d[x] = d[x] || ""; });
    return d;
  }
  function text() {
    var c = JSON.parse(JSON.stringify(date));
    Object.keys(c.donatori).forEach(function (x) { if (!c.donatori[x].length) delete c.donatori[x]; });
    c.indiciu = c.indiciu.trim().replace(/\s+/g, " "); c.banda = c.banda.trim().replace(/\s+/g, " ");
    return JSON.stringify(c, null, 2);
  }
  function verifica() {
    var s = text() !== salvat;
    if (s) { $("stare").textContent = "Ai modificări nesalvate"; $("salveaza").hidden = $("renunta").hidden = false; $("salveaza").disabled = false; }
    $("salvare").hidden = !s; if (s) mesaj("");
    acasa();
  }

  /* ——— Filele ——— */
  var FILE = ["acasa", "statistici", "sustinatori", "site", "setari"], fila = "";
  function deschide(f, spre) {
    if (FILE.indexOf(f) < 0) f = "acasa";
    if (f !== fila) {
      fila = f;
      document.querySelectorAll("[data-pagina]").forEach(function (s) { s.hidden = s.getAttribute("data-pagina") !== f; });
      document.querySelectorAll("[data-fila]").forEach(function (a) { if (a.getAttribute("data-fila") === f) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
      mesaj(""); scrollTo(0, 0);
      if (f === "statistici") { vizite(); donatii(); }
      if (f === "setari") istoric();
    }
    if (spre) { $(spre).scrollIntoView({ block: "center" }); $(spre).focus(); }
  }
  addEventListener("hashchange", function () { if (date) deschide(location.hash.slice(1)); });
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-spre]"); if (!a) return;
    e.preventDefault(); var f = a.getAttribute("href").slice(1); history.pushState(null, "", "#" + f); deschide(f, a.getAttribute("data-spre"));
  });

  /* ——— Acasă ——— */
  var probleme = {};
  function rezolva(id, titlu, explicatie, link) {
    if (titlu) probleme[id] = [titlu, explicatie, link]; else delete probleme[id];
    var u = $("de-rezolvat"); u.textContent = "";
    Object.keys(probleme).forEach(function (x) { var p = probleme[x]; u.appendChild(el("li", {}, [el("b", { text: p[0] }), p[1] + " "].concat(p[2] ? [el("a", p[2])] : []))); });
    u.hidden = !u.children.length;
  }
  function oameni() {
    var r = {}, l = [];
    Object.keys(date.donatori).sort().forEach(function (x) { date.donatori[x].forEach(function (o) {
      var e = r[mic(o.nume)]; if (!e) l.push(e = r[mic(o.nume)] = { nume: o.nume, suma: 0, sapt: 0 });
      e.suma = aduna(e.suma, o.suma); e.sapt++;
    }); });
    return l.sort(dupaSuma);
  }
  function peSapt(x) { return (date.donatori[x] || []).reduce(function (t, o) { return aduna(t, o.suma); }, 0); }
  function acasa() {
    var l = date.donatori[k(LUNI)] || [], t = tema();
    $("a-don").textContent = bani(peSapt(k(LUNI))); $("a-oameni").textContent = oameni().length;
    $("s-tema").textContent = t ? numeTema(t) + (date.efect ? ", pusă de tine" : ", după dată") : "Fără temă";
    $("s-ind").textContent = date.ascunse.indexOf("indiciu") >= 0 ? "Ascuns" : date.indiciu || "Niciun indiciu";
    $("s-pana").textContent = titluri[date.cartePana] || (date.cartePana ? "Episodul " + date.cartePana : "Ultimul episod");
    $("s-top").textContent = l[0] ? l[0].nume + (l[0].suma ? ", " + bani(l[0].suma) : "") : "Liber săptămâna asta";
    rezolva("revolut", date.revolut ? "" : "Lipsește linkul de Revolut.", "Fără el, butonul de susținere nu apare pe site.", { href: "#setari", "data-spre": "rev", text: "Scrie-l în Setări" });
  }

  /* ——— Publicarea: ce face GitHub cu ultima salvare ——— */
  var ceas = 0;
  function publicare(asteptat, incercari) {
    clearTimeout(ceas);
    var p = $("publicare"), pune = function (cls, t) { p.className = "starea " + cls; p.textContent = t; };
    return api("actions/runs?per_page=1", "GET", null, true).then(function (d) {
      var r = (d.workflow_runs || [])[0]; if (!r) throw 0;
      var alta = asteptat && r.head_sha !== asteptat, min = (Date.now() - new Date(r.created_at)) / 60000;
      if (r.status === "completed" && !alta) {
        rezolva("publicare", "");
        if (r.conclusion === "success") { pune("bine", "Site-ul e la zi. Ultima publicare: " + cand(r.updated_at) + "."); if (asteptat) gata("Gata, e pe site."); }
        else { pune("rau", "Ultima publicare nu a mers."); rezolva("publicare", "Ultima publicare nu a mers.", "Salvează din nou o modificare. Dacă tot nu merge, spune-i lui Claude.", ""); if (asteptat) gata("Salvat, dar publicarea nu a mers."); }
        return;
      }
      pune("merge", "Se publică acum pe site…");
      if (!alta && min > 10) { rezolva("publicare", "Publicarea stă la coadă de " + nr(Math.round(min), "minut", "minute") + ".", "Întârzie GitHub, nu ai greșit nimic. Nu opri publicarea.", ""); if (asteptat) gata("Salvat. GitHub întârzie publicarea."); return; }
      if ((incercari || 0) < 16) ceas = setTimeout(function () { publicare(asteptat, (incercari || 0) + 1); }, 15000);
      else if (asteptat) gata("Salvat. Apare pe site în câteva minute.");
    }).catch(function () { pune("", "Nu pot afla acum starea publicării."); if (asteptat) gata("Salvat. Apare pe site în câteva minute."); });
  }
  function gata(t) {
    if (text() !== salvat) return;
    $("stare").textContent = t; $("salveaza").hidden = $("renunta").hidden = true; $("salvare").hidden = false;
    setTimeout(function () { if (text() === salvat) $("salvare").hidden = true; }, 6000);
  }

  /* ——— Graficele: o singură serie, cu cifra la atingere și tabel dedesubt ——— */
  function grafic(unde, R, spune, eticheta) {
    var max = Math.max.apply(null, R.map(function (r) { return r.v; })), cutie = $(unde), sp = el("p", { "class": "spune", "aria-live": "polite" }), col = el("div", { "class": "coloane" }), jos = el("div", { "class": "zile", "aria-hidden": "true" }), rar = Math.ceil(R.length / 7);
    function alege(i) { sp.textContent = R[i].lung + ": " + spune(R[i].v); [].forEach.call(col.children, function (b, j) { b.className = i === j ? "ales" : ""; }); }
    R.forEach(function (r, i) {
      var b = el("i"), q = el("button", { type: "button", "aria-label": r.lung + ": " + spune(r.v), onclick: function () { alege(i); }, onmouseenter: function () { alege(i); }, onfocus: function () { alege(i); } }, [b]);
      b.style.height = (max ? r.v / max * 100 : 0) + "%"; col.appendChild(q);
      jos.appendChild(el("span", { text: (R.length - 1 - i) % rar ? "" : r.scurt }));
    });
    cutie.textContent = "";
    cutie.appendChild(el("div", { "class": "grafic" }, [sp, el("div", { "class": "plansa-g" }, [el("span", { "class": "varf", text: max ? spune(max) : "" }), col, jos]),
      el("details", {}, [el("summary", { text: "Vezi cifrele" }), el("table", {}, [el("thead", {}, [el("tr", {}, [el("th", { scope: "col", text: eticheta }), el("th", { scope: "col", text: "Cât" })])]), el("tbody", {}, R.slice().reverse().map(function (r) { return el("tr", {}, [el("td", { text: r.lung }), el("td", { text: spune(r.v) })]); }))])])]));
    alege(R.length - 1);
  }

  /* ——— Vizitele, de la GoatCounter ——— */
  var tinute = {}, PAGINI = [["/", "Prima pagină"], ["/carte.html", "Cartea"], ["/sustinatori.html", "Susținătorii"]];
  function numara(cale, start) {
    var u = encodeURIComponent(cale) + ".json" + (start ? "?start=" + start : "");
    return tinute[u] || (tinute[u] = fetch("https://donmihai.goatcounter.com/counter/" + u).then(function (r) {
      if (r.status === 404) return { count: "0" };
      if (!r.ok) { var e = new Error("vizite"); e.cod = r.status; throw e; }
      return r.json();
    }).then(function (d) { return Number(String(d.count).replace(/\D/g, "")) || 0; }).catch(function (e) { delete tinute[u]; throw e; }));
  }
  // Pe rând, câte patru, ca să nu supărăm serverul
  function peRand(l, fa) {
    var rez = [], i = 0;
    function urm() { if (i >= l.length) return Promise.resolve(); var n = i++; return fa(l[n]).then(function (v) { rez[n] = v; return urm(); }); }
    return Promise.all([urm(), urm(), urm(), urm()]).then(function () { return rez; });
  }
  function inchise(e) {
    // când e închis, GoatCounter refuză fără explicație, iar browserul spune doar că nu s-a putut
    var oprit = !e || !e.cod || e.cod === 403;
    $("fara-vizite").hidden = !oprit; $("cu-vizite").hidden = true;
    if (!oprit) mesaj("Nu pot citi vizitele acum. Încearcă din nou peste câteva minute.", true);
  }
  function viziteAcasa() {
    // cifrele de la o dată încoace; „azi” e de la data de azi
    Promise.all([numara("TOTAL", k(azi)), numara("TOTAL", k(zi(azi, -6)))]).then(function (v) {
      $("a-azi").textContent = v[0].toLocaleString("ro-RO"); $("a-sapt").textContent = Math.max(v[1], v[0]).toLocaleString("ro-RO"); rezolva("vizite", "");
    }).catch(function (e) {
      $("a-azi").textContent = $("a-sapt").textContent = "–";
      if (!e.cod || e.cod === 403) rezolva("vizite", "Vizitele nu se pot citi încă.", "De obicei lipsește bifa „Allow adding visitor counts on your website” din GoatCounter.", { href: "https://donmihai.goatcounter.com/settings/main", target: "_blank", rel: "noopener noreferrer", text: "Deschide setările" });
    });
  }
  function vizite() {
    var n = +$("perioada").value, Z = [];
    for (var i = n - 1; i >= 0; i--) Z.push(zi(azi, -i));
    $("v-eticheta").textContent = "În " + (n < 20 ? n + " zile" : n + " de zile");
    numara("TOTAL").then(function (tot) {
      $("fara-vizite").hidden = true; $("cu-vizite").hidden = false; $("v-total").textContent = tot.toLocaleString("ro-RO");
      return peRand(Z, function (d) { return numara("TOTAL", k(d)); });
    }).then(function (deLa) {
      if (+$("perioada").value !== n) return;
      // fiecare cifră e „de la ziua asta încoace”; diferența dintre două zile e o singură zi
      var R = Z.map(function (d, i) { return { v: Math.max(0, deLa[i] - (i + 1 < n ? deLa[i + 1] : 0)), lung: +d === +azi ? "Azi, " + scurt(d) : scurt(d), scurt: d.getDate() + "." + (d.getMonth() + 1) }; });
      var top = R.reduce(function (a, b) { return b.v > a.v ? b : a; });
      $("v-perioada").textContent = deLa[0].toLocaleString("ro-RO");
      $("v-varf").textContent = top.v ? top.v.toLocaleString("ro-RO") : "–"; if (top.v) $("v-varf").appendChild(el("small", { text: top.lung }));
      grafic("g-vizite", R, function (v) { return nr(v, "vizită", "vizite"); }, "Ziua");
      return peRand(PAGINI, function (p) { return numara(p[0], k(Z[0])); });
    }).then(function (c) {
      if (!c) return;
      var max = Math.max.apply(null, c) || 1, ol = $("pagini"); ol.textContent = "";
      PAGINI.map(function (p, i) { return [p[1], c[i]]; }).sort(function (a, b) { return b[1] - a[1]; }).forEach(function (p) { var b = el("i"); b.style.width = p[1] / max * 100 + "%"; ol.appendChild(el("li", {}, [el("span", { text: p[0] }), b, el("strong", { text: p[1].toLocaleString("ro-RO") })])); });
    }).catch(inchise);
  }
  $("perioada").onchange = vizite;

  function donatii() {
    var o = oameni(), tot = o.reduce(function (t, x) { return aduna(t, x.suma); }, 0), R = [], top = null;
    Object.keys(date.donatori).forEach(function (x) { var v = peSapt(x); if (v && (!top || v > top[1])) top = [x, v]; });
    for (var i = 7; i >= 0; i--) { var d = zi(LUNI, -7 * i); R.push({ v: peSapt(k(d)), lung: i ? scurt(d) + " – " + scurt(zi(d, 6)) : "Săptămâna asta", scurt: d.getDate() + "." + (d.getMonth() + 1) }); }
    $("d-total").textContent = bani(tot); $("d-media").textContent = o.length ? bani(aduna(tot / o.length, 0)) : "–";
    $("d-varf").textContent = top ? bani(top[1]) : "–"; if (top) $("d-varf").appendChild(el("small", { text: "din " + scurt(dinK(top[0])) }));
    grafic("g-donatii", R, bani, "Săptămâna");
  }

  /* ——— Susținători ——— */
  function dupaSuma(a, b) { return b.suma - a.suma; }
  function gaseste(l, n) { return l.filter(function (x) { return mic(x.nume) === mic(n); })[0]; }
  function lista() { return date.donatori[k(luni)] || (date.donatori[k(luni)] = []); }
  function suma(t) { return Number(t.trim().replace(/lei|leu|ron|\s/gi, "").replace(",", ".")); }
  function sumaGresita(c) { mesaj("Scrie suma ca număr, de exemplu 5 sau 7,50.", true); c.focus(); }
  function sustinatori() {
    var l = lista(), ol = $("nume");
    $("sapt").textContent = (+luni === +LUNI ? "Săptămâna asta: " : "") + scurt(luni) + " – " + scurt(zi(luni, 6));
    ol.textContent = ""; $("gol").hidden = l.length > 0; ol.hidden = $("jos-sapt").hidden = !l.length;
    $("tot-sapt").textContent = "Săptămâna are " + bani(peSapt(k(luni)));
    l.forEach(function (o, i) {
      var li = el("li"); ol.appendChild(li);
      li.appendChild(el("span", { "class": "cine", text: (i + 1) + ". " + o.nume }, [el("small", { text: (o.suma ? bani(o.suma) : "fără sumă") + (i < 3 ? ", în top" : "") })]));
      li.appendChild(el("span", { "class": "unelte" }, [
        el("button", { type: "button", text: "Modifică", "aria-label": "Modifică: " + o.nume, onclick: function () { modifica(li, l, o); } }),
        el("button", { type: "button", text: "Șterge", "aria-label": "Șterge: " + o.nume, onclick: function () { l.splice(l.indexOf(o), 1); schimba(); } })]));
    });
    var t = $("toti-oamenii"), s = $("stiute"); t.textContent = s.textContent = "";
    oameni().forEach(function (o) { t.appendChild(el("tr", {}, [el("td", { text: o.nume }), el("td", { text: o.sapt }), el("td", { text: bani(o.suma) })])); s.appendChild(el("option", { value: o.nume })); });
    if (!t.children.length) t.appendChild(el("tr", {}, [el("td", { colspan: 3, text: "Încă niciun nume" })]));
  }
  function schimba() { sustinatori(); verifica(); }
  function modifica(li, l, o) {
    var n = el("input", { value: o.nume, maxlength: 30, "aria-label": "Nume", required: true, autocomplete: "off" }), s = el("input", { value: String(o.suma).replace(".", ","), inputmode: "decimal", maxlength: 8, "aria-label": "Suma în lei", required: true, autocomplete: "off" });
    li.textContent = "";
    li.appendChild(el("form", { onsubmit: function (e) {
      e.preventDefault(); var nou = n.value.trim().replace(/\s+/g, " "), v = suma(s.value), alt = gaseste(l, nou);
      if (!nou) return; if (!(v > 0)) { sumaGresita(s); return; }
      if (alt && alt !== o) { alt.suma = aduna(alt.suma, v); l.splice(l.indexOf(o), 1); } else { o.nume = nou; o.suma = aduna(0, v); }
      l.sort(dupaSuma); schimba();
    } }, [n, s, el("button", { "class": "mic-buton", text: "Gata" }), el("button", { type: "button", "class": "ca-link", text: "Renunță", onclick: sustinatori })]));
    n.focus();
  }
  $("adauga").onsubmit = function (e) {
    e.preventDefault();
    var n = $("nou").value.trim().replace(/\s+/g, " "), s = suma($("suma").value), l = lista(), o = gaseste(l, n);
    if (!n) return; if (!(s > 0)) { sumaGresita($("suma")); return; }
    if (o) o.suma = aduna(o.suma, s); else { var v = gaseste(oameni(), n); l.push({ nume: v ? v.nume : n, suma: aduna(0, s) }); }
    l.sort(dupaSuma); $("nou").value = $("suma").value = ""; schimba(); $("nou").focus();
  };
  $("inapoi").onclick = function () { luni = zi(luni, -7); sustinatori(); };
  $("inainte").onclick = function () { luni = zi(luni, 7); sustinatori(); };
  $("copiaza").onclick = function () {
    var b = this, t = lista().slice(0, 3).map(function (o, i) { return (i + 1) + ". " + o.nume + (o.suma ? ", " + bani(o.suma).replace(/\u00a0/g, " ") : ""); }).join("\n");
    navigator.clipboard.writeText(t).then(function () { b.textContent = "Copiat"; setTimeout(function () { b.textContent = "Copiază top 3 pentru video"; }, 2000); }, function () { mesaj("Nu am putut copia. Selectează numele din listă.", true); });
  };

  /* ——— Site: indiciu, carte, părți vizibile, teme ——— */
  var PARTI = [["special", "Episodul special", "Videoul de Anul Nou, sub poza cu Mihai"], ["indiciu", "Indiciul săptămânii", "Biletul de lângă carte"], ["personaje", "Cine e cine", "Portretele care vorbesc"], ["vizite", "Numărul de vizite", "Sub butoanele de la început"]];
  var TEME = [["revelion", "Revelion", "Artificii, ninsoare și zăpadă pe rame", "27 decembrie – 3 ianuarie"], ["iarna", "Iarnă", "Ninsoare, zăpadă și țurțuri pe rame", "Decembrie – februarie"], ["primavara", "Primăvară", "Petale și crengi înflorite pe rame", "Martie – mai"], ["vara", "Vară", "Licurici și ghirlande cu becuri pe rame", "Iunie – august"], ["toamna", "Toamnă", "Frunze și dovleci pe rame", "Septembrie – noiembrie"]];
  function numeTema(t) { return TEME.filter(function (x) { return x[0] === t; })[0][1]; }
  function tema() {
    var z = (azi.getMonth() + 1) * 100 + azi.getDate(), t = z >= 1227 || z <= 103 ? "revelion" : z >= 1201 || z < 301 ? "iarna" : z < 601 ? "primavara" : z < 901 ? "vara" : "toamna", o = date.teme_oprite;
    return date.efect || (o.indexOf(t) < 0 ? t : t === "revelion" && o.indexOf("iarna") < 0 ? "iarna" : "");
  }
  // Un rând cu comutator; „oprite” e lista în care stau cele oprite
  function rand(id, t, oprite, dupa, fapte) {
    var merge = oprite.indexOf(t[0]) < 0;
    return el("li", { "class": (merge ? "" : "oprita ") + (date.efect === t[0] ? "acum" : "") }, [
      el("input", { type: "checkbox", role: "switch", "class": "comutator", id: id, checked: merge, onchange: function () { if (merge) oprite.push(t[0]); else oprite.splice(oprite.indexOf(t[0]), 1); dupa(!merge); verifica(); $(id).focus(); } }),
      el("label", { "for": id }, [el("b", { text: t[1] }), el("small", { text: t[2] + (t[3] ? ". " + t[3] + "." : "") })])].concat(fapte ? [el("span", { "class": "fapte" }, fapte)] : []));
  }
  function parti() { $("parti").textContent = ""; PARTI.forEach(function (p) { $("parti").appendChild(rand("parte-" + p[0], p, date.ascunse, parti)); }); }
  function teme() {
    var o = date.teme_oprite, t = tema(); $("teme").textContent = "";
    $("tema-acum").textContent = t ? "Acum: " + numeTema(t) + (date.efect ? ", pusă de tine." : ", după dată.") : "Acum: fără temă.";
    TEME.forEach(function (x) {
      var pusa = date.efect === x[0];
      $("teme").appendChild(rand("tema-" + x[0], x, o, function (merge) { if (!merge && date.efect === x[0]) date.efect = ""; teme(); }, [
        el("button", { type: "button", "class": "mic-buton", id: "acum-" + x[0], text: pusa ? "Scoate" : "Pune acum", "aria-label": (pusa ? "Scoate tema: " : "Pune acum tema: ") + x[1], onclick: function () { if (pusa) date.efect = ""; else { date.efect = x[0]; if (o.indexOf(x[0]) >= 0) o.splice(o.indexOf(x[0]), 1); } teme(); verifica(); $("acum-" + x[0]).focus(); } }),
        el("a", { href: "./?anotimp=" + x[0], target: "_blank", rel: "noopener", text: "Vezi", "aria-label": "Vezi tema " + x[1] + " într-o filă nouă" })]));
    });
  }
  function litere() { $("cate-litere").textContent = $("ind").value.length; }
  $("ind").oninput = function () { date.indiciu = this.value; litere(); verifica(); };
  $("banda").oninput = function () { date.banda = this.value; verifica(); };
  $("pana").onchange = function () { date.cartePana = +this.value; verifica(); };
  $("rev").oninput = function () { date.revolut = this.value.trim().replace(/^@/, "").replace(/^(https?:\/\/)?(www\.)?revolut\.me\//i, "").replace(/\/+$/, ""); verifica(); };
  function episoade() {
    return fetch("carte.html", { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      new DOMParser().parseFromString(t, "text/html").querySelectorAll("#foi article").forEach(function (x) { titluri[+x.getAttribute("data-n")] = "Sezonul " + x.getAttribute("data-sez") + ", ep. " + x.getAttribute("data-ep") + ": " + x.querySelector("h2").textContent; });
    }).catch(function () { if (date.cartePana) titluri[date.cartePana] = "Episodul " + date.cartePana; });
  }

  /* ——— Setări: salvările dinainte ——— */
  function istoric() {
    var ol = $("istoric");
    api("commits?per_page=8&path=donatii.js").then(function (l) {
      ol.textContent = "";
      l.forEach(function (c, i) {
        var t = c.commit.message.split("\n")[0]; if (t === "Actualizare carnet") t = "Salvare din admin";
        var b = el("button", { type: "button", "class": "mic-buton", text: "Adu înapoi", "aria-label": "Adu înapoi versiunea de " + cand(c.commit.author.date), onclick: function () {
          b.disabled = true;
          api(FISIER + "?ref=" + c.sha).then(function (r) { date = citeste(r.content); arata(); mesaj(text() === salvat ? "Versiunea asta e la fel cu cea de acum." : "Am adus versiunea de " + cand(c.commit.author.date) + ". Verific-o, apoi apasă „Salvează pe site”."); }).catch(function (e) { mesaj(e.message, true); }).then(function () { b.disabled = false; });
        } });
        ol.appendChild(el("li", {}, [el("span", {}, [el("b", { text: cand(c.commit.author.date) }), el("small", { text: t })]), i ? b : el("span", { text: "Cea de acum" })]));
      });
    }).catch(function () { ol.textContent = ""; ol.appendChild(el("li", { text: "Nu pot citi salvările acum. Reîncarcă pagina." })); });
  }

  /* ——— Salvarea ——— */
  function ceSaSchimbat() {
    var v = JSON.parse(salvat), n = JSON.parse(text()), r = [];
    [["donatori", "susținători"], ["indiciu", "indiciu"], ["cartePana", "carte"], ["ascunse", "ce se vede"], ["teme_oprite", "teme"], ["efect", "teme"], ["banda", "banda"], ["revolut", "Revolut"]].forEach(function (x) { if (JSON.stringify(v[x[0]]) !== JSON.stringify(n[x[0]]) && r.indexOf(x[1]) < 0) r.push(x[1]); });
    return "Admin: " + (r.join(", ") || "actualizare");
  }
  $("salveaza").onclick = function () {
    if (date.revolut && !/^[a-z0-9_.-]+$/i.test(date.revolut)) { history.pushState(null, "", "#setari"); deschide("setari", "rev"); mesaj("Numele Revolut nu pare corect. Scrie doar partea de după revolut.me/", true); return; }
    var t = text(), s = "", b = this;
    new TextEncoder().encode("/* Se completează din pagina de admin. */\nwindow.DON_MIHAI = " + t + ";\n").forEach(function (o) { s += String.fromCharCode(o); });
    b.disabled = true; $("renunta").hidden = true; $("stare").textContent = "Salvez…"; mesaj("");
    api(FISIER, "PUT", { message: ceSaSchimbat(), content: btoa(s), sha: sha }).then(function (x) {
      sha = x.content.sha; salvat = t; verifica();
      if (text() === salvat) { $("salvare").hidden = false; $("salveaza").hidden = $("renunta").hidden = true; $("stare").textContent = "Salvat. Se publică pe site…"; }
      publicare(x.commit && x.commit.sha, 0);
    }).catch(function (e) { b.disabled = false; $("renunta").hidden = false; $("stare").textContent = "Nu s-a salvat"; mesaj(e.message, true); });
  };
  $("renunta").onclick = function () { date = JSON.parse(salvat); arata(); };

  /* ——— Intrarea ——— */
  function arata() {
    $("rev").value = date.revolut; $("ind").value = date.indiciu; $("banda").value = date.banda; litere();
    var s = $("pana"), chei = Object.keys(titluri).map(Number).sort(function (a, b) { return a - b; }); s.textContent = "";
    chei.forEach(function (n) { s.appendChild(el("option", { value: n, text: titluri[n] })); });
    s.value = Math.min(date.cartePana || 999, chei[chei.length - 1]);
    parti(); teme(); sustinatori(); verifica(); if (fila === "statistici") donatii();
  }
  function intra() {
    mesaj("Mă conectez…");
    return api(FISIER).then(function (r) { date = citeste(r.content); sha = r.sha; salvat = text(); return episoade(); }).then(function () {
      var h = acum.getHours(); $("salut").textContent = (h < 11 && h > 4 ? "Bună dimineața" : h > 17 || h < 5 ? "Bună seara" : "Bună ziua") + ", Mihai";
      mesaj(""); $("usa").hidden = true; $("panou").hidden = false;
      var tinut = false; try { tinut = !!localStorage.getItem("dm-admin"); } catch (e) {}
      $("unde-cheia").textContent = tinut ? "Cheia e ținută minte pe acest dispozitiv." : "Cheia se uită singură când închizi fila.";
      arata(); deschide(location.hash.slice(1)); publicare(); viziteAcasa();
    }).catch(function (e) { $("buton-intra").disabled = false; if (e.cod) $("cum-cheia").open = true; if (e.cod === 401) uita(); mesaj(e.message, true); });
  }
  function uita() { [sessionStorage, localStorage].forEach(function (s) { try { s.removeItem("dm-admin"); } catch (e) {} }); cheie = ""; $("cheie").value = ""; }
  $("intrare").onsubmit = function (e) {
    e.preventDefault();
    // la copiere pe telefon se prind uneori spații, rânduri noi sau alt text
    var brut = $("cheie").value.replace(/[\s\u200b-\u200d\u2060\ufeff]/g, ""), gasit = /(github_pat_|gh[a-z]_)[A-Za-z0-9_]+/.exec(brut);
    if (!gasit) { mesaj("Asta nu pare o cheie. Cheia începe cu github_pat_. Copiaz-o din nou de pe GitHub.", true); return; }
    cheie = gasit[0]; $("buton-intra").disabled = true;
    try { ($("tine").checked ? localStorage : sessionStorage).setItem("dm-admin", JSON.stringify(["", cheie])); } catch (x) {}
    intra();
  };
  $("iesi").onclick = function () { if (text() !== salvat && !confirm("Ai modificări nesalvate. Ieși oricum?")) return; date = null; uita(); location.replace(location.pathname); };
  addEventListener("beforeunload", function (e) { if (date && text() !== salvat) e.preventDefault(); });

  var tinut = null;
  try { tinut = JSON.parse(localStorage.getItem("dm-admin") || sessionStorage.getItem("dm-admin")); } catch (e) {}
  if (tinut) { cheie = tinut[1]; intra(); }
})();
