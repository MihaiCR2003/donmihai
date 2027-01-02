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
    d.jocuri = (Array.isArray(d.jocuri) ? d.jocuri : []).filter(function (x) { return x && x.id && x.nume; });
    d.reclama = d.reclama && typeof d.reclama === "object" ? d.reclama : { pornita: false, text: "", link: "", poza: "" };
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
  var FILE = ["acasa", "statistici", "sustinatori", "jocuri", "site", "setari"], fila = "";
  function deschide(f, spre) {
    if (FILE.indexOf(f) < 0) f = "acasa";
    if (f !== fila) {
      fila = f;
      document.querySelectorAll("[data-pagina]").forEach(function (s) { s.hidden = s.getAttribute("data-pagina") !== f; });
      document.querySelectorAll("[data-fila]").forEach(function (a) { if (a.getAttribute("data-fila") === f) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
      mesaj(""); scrollTo(0, 0);
      if (f === "statistici") { vizite(); donatii(); }
      if (f === "setari") istoric();
      if (f === "jocuri") descarcari();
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
  var tinute = {}, PAGINI = [["/", "Prima pagină"], ["/carte.html", "Cartea"], ["/sustinatori.html", "Susținătorii"], ["/jocuri/", "Jocurile"]];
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

  /* ——— Jocuri ——— */
  var ciorna = null, deMutat = -1, assets = [], vazute = {}, incarca = 0, deSters = [], PENTRU = ["Windows", "Android", "Mac", "Linux", "Browser"];
  function slug(t) { return t.replace(/[șş]/gi, "s").replace(/[țţ]/gi, "t").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40); }
  function idLiber(n) { var b = slug(n) || "joc", x = b, i = 2; if (b === "index") b = x = "joc-index"; while (date.jocuri.some(function (j) { return j.id === x; })) x = b + "-" + i++; return x; }
  function sursa(p) { return vazute[p] || p; }
  function utf64(t) { var s = ""; new TextEncoder().encode(t).forEach(function (o) { s += String.fromCharCode(o); }); return btoa(s); }
  function catMB(o) { return o >= 1e9 ? (o / 1e9).toLocaleString("ro-RO", { maximumFractionDigits: 1 }) + " GB" : Math.max(1, Math.round(o / 1e6)) + " MB"; }
  // Poza e micșorată aici, în browser, apoi trimisă la GitHub
  function pozaMica(f, lat, inalt) {
    return createImageBitmap(f).catch(function () { throw new Error("Nu pot deschide poza „" + f.name + "”. Încearcă una JPG sau PNG."); }).then(function (b) {
      var c = document.createElement("canvas"), k = inalt ? Math.max(lat / b.width, inalt / b.height) : Math.min(1, lat / b.width);
      c.width = inalt ? lat : Math.round(b.width * k); c.height = inalt || Math.round(b.height * k);
      c.getContext("2d").drawImage(b, (c.width - b.width * k) / 2, (c.height - b.height * k) / 2, b.width * k, b.height * k);
      return new Promise(function (ok) { c.toBlob(ok, "image/jpeg", 0.86); });
    }).then(function (b) {
      return b.arrayBuffer().then(function (a) {
        var o = new Uint8Array(a), s = ""; for (var i = 0; i < o.length; i += 8192) s += String.fromCharCode.apply(null, o.subarray(i, i + 8192));
        return { b64: btoa(s), url: URL.createObjectURL(b) };
      });
    });
  }
  function trimitePoza(f, nume, lat, inalt) {
    return pozaMica(f, lat, inalt).then(function (p) {
      var cale = "img/jocuri/" + nume + "-" + Date.now().toString(36) + ".jpg";
      return api("contents/" + cale, "PUT", { message: "Admin: poză pentru jocuri", content: p.b64 }).then(function () { vazute[cale] = p.url; return cale; });
    });
  }
  // Mai multe poze deodată: le trimitem pe rând, dar intră pe site într-o singură publicare
  function punePoze(l) {
    var main = function () { return api("git/ref/heads/main").then(function (x) { return x.object.sha; }); };
    function pune(incercari) {
      return main().then(function (cap) {
        return api("git/commits/" + cap).then(function (c) { return api("git/trees", "POST", { base_tree: c.tree.sha, tree: l.map(function (p) { return { path: p.cale, mode: "100644", type: "blob", sha: p.sha }; }) }); })
          .then(function (t) { return api("git/commits", "POST", { message: "Admin: " + nr(l.length, "poză", "poze") + " pentru jocuri", tree: t.sha, parents: [cap] }); })
          .then(function (c) { return api("git/refs/heads/main", "PATCH", { sha: c.sha }); });
      }).catch(function (e) { if (incercari > 1 && (e.cod === 422 || e.cod === 409)) return pune(incercari - 1); throw e; });
    }
    return pune(3);
  }
  function trimitePoze(l, nume, spune) {
    var gata = [], rele = [], t = Date.now();
    return l.reduce(function (p, f, i) {
      return p.then(function () { spune(i + 1); return pozaMica(f, 1280); }).then(function (m) {
        return api("git/blobs", "POST", { content: m.b64, encoding: "base64" }).then(function (b) { var cale = "img/jocuri/" + nume + "-" + (t + i).toString(36) + ".jpg"; vazute[cale] = m.url; gata.push({ cale: cale, sha: b.sha }); });
      }, function () { rele.push(f.name); });
    }, Promise.resolve()).then(function () { return gata.length ? punePoze(gata) : null; }).then(function () { return { cai: gata.map(function (p) { return p.cale; }), rele: rele }; });
  }
  function cuPoze(camp, fa) {
    camp.onchange = function () {
      var l = [].slice.call(camp.files); if (!l.length) return; incarca++; camp.disabled = $("j-gata").disabled = true; mesaj("Trimit poza…");
      l.reduce(function (p, f) { return p.then(function () { return fa(f); }); }, Promise.resolve()).then(function () { mesaj(""); }, function (e) { mesaj(e.message, true); }).then(function () { incarca--; camp.disabled = false; $("j-gata").disabled = incarca > 0; camp.value = ""; });
    };
  }
  function poze(unde, l, scoate) { var d = $(unde); d.textContent = ""; l.forEach(function (p, i) { d.appendChild(el("figure", {}, [el("img", { src: sursa(p), alt: "" }), el("button", { type: "button", text: "Scoate", "aria-label": "Scoate poza " + (i + 1), onclick: function () { scoate(i); } })])); }); }
  function pozeJoc() {
    if (!ciorna) return;
    poze("j-poza-vezi", ciorna.poza ? [ciorna.poza] : [], function () { ciorna.poza = ""; pozeJoc(); });
    poze("j-poze-vezi", ciorna.poze, function (i) { ciorna.poze.splice(i, 1); pozeJoc(); });
  }
  cuPoze($("j-poza"), function (f) { var c = ciorna; return trimitePoza(f, slug($("j-nume").value) || "joc", 1200, 675).then(function (p) { c.poza = p; pozeJoc(); }); });
  var MAX_POZE = 30;
  $("j-poze").onchange = function () {
    var camp = this, c = ciorna, l = [].slice.call(camp.files), loc = MAX_POZE - c.poze.length, final = ""; if (!l.length) return;
    if (loc <= 0) { camp.value = ""; mesaj("Ai deja " + MAX_POZE + " de poze. Scoate una ca să pui alta.", true); return; }
    var peste = Math.max(0, l.length - loc); l = l.slice(0, loc); incarca++; camp.disabled = $("j-gata").disabled = true;
    trimitePoze(l, (slug($("j-nume").value) || "joc") + "-poza", function (i) { mesaj("Trimit poza " + i + " din " + l.length + "…"); }).then(function (x) {
      c.poze = c.poze.concat(x.cai); if (c === ciorna) pozeJoc();
      if (peste) final = "Au încăput " + nr(l.length, "poză", "poze") + ". Limita e de " + MAX_POZE + " la un joc.";
      if (x.rele.length) final += (final ? " " : "") + "Nu am putut deschide: " + x.rele.join(", ") + ". Încearcă JPG sau PNG.";
      mesaj(final, !!final);
    }, function (e) { mesaj(e.message, true); }).then(function () { incarca--; camp.disabled = false; $("j-gata").disabled = incarca > 0; camp.value = ""; });
  };

  // Videoclipul: îl verificăm aici, apoi pleacă la GitHub, cu progres
  function probaVideo(f) {
    return new Promise(function (ok, nu) {
      var v = document.createElement("video"), u = URL.createObjectURL(f), t = setTimeout(rau, 20000);
      function rau() { clearTimeout(t); URL.revokeObjectURL(u); nu(new Error("Browserul nu poate citi videoclipul. Salvează-l ca MP4 (H.264) și încearcă din nou.")); }
      v.muted = true; v.playsInline = true; v.preload = "auto"; v.onerror = rau;
      v.onloadeddata = function () { if (!v.videoWidth) { rau(); return; } v.onseeked = function () {
        clearTimeout(t); var c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext("2d").drawImage(v, 0, 0);
        c.toBlob(function (b) { ok({ url: u, vertical: v.videoHeight > v.videoWidth, cadru: b }); }, "image/jpeg", 0.9);
      }; v.currentTime = Math.min(1.5, (v.duration || 3) / 3); };
      v.src = u;
    });
  }
  // H.265 merge pe unele telefoane, dar multe browsere arată doar ecran negru
  function eH265(f) {
    var M = 3e6, b = [f.slice(0, M)].concat(f.size > M ? [f.slice(-M)] : []);
    return Promise.all(b.map(function (x) { return x.arrayBuffer(); })).then(function (l) { return l.some(function (a) { return /hvc1|hev1/.test(new TextDecoder("latin1").decode(a)); }); });
  }
  function trimiteFilm(f, cale, spune) {
    return new Promise(function (ok, nu) { var c = new FileReader(); c.onerror = function () { nu(new Error("Nu pot citi fișierul. Alege-l din nou.")); }; c.onload = function () { ok(c.result.slice(c.result.indexOf(",") + 1)); }; c.readAsDataURL(f); }).then(function (b64) {
      return new Promise(function (ok, nu) {
        var x = new XMLHttpRequest(); x.open("PUT", REPO + "contents/" + cale);
        x.setRequestHeader("Accept", "application/vnd.github+json"); x.setRequestHeader("Authorization", "Bearer " + cheie); x.setRequestHeader("Content-Type", "application/json");
        x.upload.onprogress = function (e) { if (e.lengthComputable) spune(e.loaded / e.total * 100); };
        x.onerror = function () { nu(new Error("S-a întrerupt trimiterea. Verifică internetul și alege videoul din nou.")); };
        x.onload = function () { if (x.status >= 200 && x.status < 300) ok(cale); else nu(new Error(x.status === 401 ? "Cheia nu e bună sau a expirat." : x.status === 403 || x.status === 404 ? "Cheia nu are voie să scrie. Verifică să scrie Contents: Read and write." : x.status === 409 ? "Se salva altceva în același timp. Alege videoul din nou." : "GitHub nu a primit videoul (eroarea " + x.status + "). Încearcă unul mai mic.")); };
        x.send(new Blob(['{"message":"Admin: video pentru jocuri","content":"', b64, '"}']));
      });
    });
  }
  function filmJoc() {
    var d = $("j-film-vezi"); d.textContent = ""; if (!ciorna || !ciorna.film) return;
    d.appendChild(el("video", { src: sursa(ciorna.film), controls: true, playsinline: true, preload: "metadata", "class": ciorna.vertical ? "inalt" : "" }));
    d.appendChild(el("button", { type: "button", "class": "ca-link", text: "Scoate videoul", onclick: function () { ciorna.film = ""; filmJoc(); $("j-film").focus(); } }));
  }
  $("j-film").onchange = function () {
    var camp = this, f = camp.files[0], c = ciorna; if (!f) return; mesaj("");
    var stop = !/\.(mp4|webm)$/i.test(f.name) ? "Videoul trebuie să fie MP4. Cele de pe iPhone (.mov) se convertesc întâi." : f.size > 90e6 ? "Videoul are " + catMB(f.size) + ". Merge cel mult 90 MB, deci micșorează-l sau spune-i lui Claude să o facă." : "";
    if (stop) { camp.value = ""; mesaj(stop, true); return; }
    var spune = function (p) { $("j-film-bara").value = p; $("j-film-cat").textContent = p < 99.5 ? "Trimit videoul, " + Math.floor(p) + "%" : "Aproape gata, îl scrie GitHub…"; };
    incarca++; camp.disabled = $("j-gata").disabled = true; $("j-film-stare").hidden = false; spune(0);
    eH265(f).then(function (da) { if (da) throw new Error("Videoul e în format H.265, care nu se vede în multe browsere. Exportă-l ca H.264 sau spune-i lui Claude să-l convertească."); return probaVideo(f); }).then(function (p) {
      var cale = "video/jocuri/" + (slug($("j-nume").value) || "joc") + "-" + Date.now().toString(36) + (/webm$/i.test(f.name) ? ".webm" : ".mp4");
      return trimiteFilm(f, cale, spune).then(function () {
        vazute[cale] = p.url; c.film = cale; c.vertical = p.vertical; if (c === ciorna) filmJoc();
        if (!c.poza && p.cadru) return trimitePoza(p.cadru, slug($("j-nume").value) || "joc", 1200, 675).then(function (x) { c.poza = x; pozeJoc(); });
      });
    }).catch(function (e) { mesaj(e.message, true); }).then(function () { incarca--; camp.disabled = false; $("j-gata").disabled = incarca > 0; camp.value = ""; $("j-film-stare").hidden = true; });
  };

  // Fișierele puse pe GitHub, la Releases
  function cautaFisiere() {
    return api("releases?per_page=50").then(function (l) {
      assets = []; l.forEach(function (r) { if (!r.draft) (r.assets || []).forEach(function (a) { assets.push({ nume: a.name, link: a.browser_download_url, marime: a.size, sha: String(a.digest || "").replace(/^sha256:/, ""), descarcari: a.download_count, cand: a.updated_at }); }); });
      assets.sort(function (a, b) { return a.cand < b.cand ? 1 : -1; });
    });
  }
  function descarcari() { cautaFisiere().then(jocuri, function () {}); }
  function ghiceste(n) { return /\.apk$/i.test(n) ? "Android" : /\.dmg$/i.test(n) ? "Mac" : /\.appimage$/i.test(n) ? "Linux" : "Windows"; }
  function fisiere() {
    var d = $("j-fisiere"); d.textContent = "";
    ciorna.fisiere.forEach(function (f, i) {
      var al = assets.some(function (a) { return a.link === f.link; }), strain = f.link && !al;
      var pt = el("select", { "aria-label": "Pentru ce e fișierul " + (i + 1), onchange: function () { f.pentru = this.value; } }, PENTRU.map(function (p) { return el("option", { value: p, text: p, selected: p === f.pentru }); }));
      var ce = el("select", { "aria-label": "Fișierul " + (i + 1), onchange: function () {
        var a = assets.filter(function (x) { return x.link === ce.value; })[0];
        if (a) { f.link = a.link; f.marime = a.marime; f.sha = a.sha; f.pentru = ghiceste(a.nume); f.alt = false; } else { f.alt = ce.value === "alt"; f.link = ""; f.marime = 0; f.sha = ""; } fisiere();
      } }, [el("option", { value: "", text: assets.length ? "Alege fișierul" : "Niciun fișier găsit încă" })].concat(assets.map(function (a) { return el("option", { value: a.link, text: a.nume + ", " + catMB(a.marime), selected: a.link === f.link }); }), [el("option", { value: "alt", text: "Alt link (itch.io, Google Drive…)", selected: !!(f.alt || strain) })]));
      var r = el("div", { "class": "un-fisier" }, [ce, pt, el("button", { type: "button", "class": "ca-link", text: "Scoate", "aria-label": "Scoate fișierul " + (i + 1), onclick: function () { ciorna.fisiere.splice(i, 1); fisiere(); } })]);
      if (f.alt || strain) r.appendChild(el("input", { value: f.link, placeholder: "https://", inputmode: "url", "aria-label": "Linkul fișierului " + (i + 1), oninput: function () { f.link = this.value.trim(); f.marime = 0; f.sha = ""; } }));
      d.appendChild(r);
    });
  }
  $("j-cauta").onclick = function () {
    $("j-gasite").textContent = "Caut…";
    var c = ciorna;
    cautaFisiere().then(function () {
      if (c !== ciorna) return;
      $("j-gasite").textContent = assets.length ? "Am găsit " + nr(assets.length, "fișier", "fișiere") + ". Cel mai nou e primul." : "Nu am găsit niciun fișier. Verifică pe GitHub dacă ai apăsat Publish release și dacă arhiva s-a încărcat până la capăt.";
      var gol = ciorna.fisiere.filter(function (f) { return !f.link && !f.alt; })[0], nou = assets.filter(function (a) { return !date.jocuri.concat([ciorna]).some(function (j) { return j.fisiere.some(function (f) { return f.link === a.link; }); }); })[0];
      if (gol && nou) { gol.link = nou.link; gol.marime = nou.marime; gol.sha = nou.sha; gol.pentru = ghiceste(nou.nume); }
      fisiere();
    }).catch(function (e) { $("j-gasite").textContent = e.message; });
  };
  $("j-inca").onclick = function () { ciorna.fisiere.push({ pentru: "Windows", link: "", marime: 0, sha: "" }); fisiere(); };
  function adresa() {
    var n = $("j-nume").value, id = deMutat >= 0 ? ciorna.id : n.trim() ? idLiber(n) : "…"; $("j-id").textContent = id;
    $("j-github").href = "https://github.com/MihaiCR2003/donmihai/releases/new?tag=" + encodeURIComponent((id === "…" ? "joc" : id) + "-" + Date.now().toString(36)) + "&title=" + encodeURIComponent(n || "Joc");
  }
  $("j-nume").oninput = adresa;
  // Linkurile de YouTube: câte unul pe rând, cu un nume dacă vrea
  var YT = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:shorts\/|embed\/|live\/|watch\?(?:[^#\s]*&)?v=))([\w-]{11})/;
  function clipuri(pe) {
    var d = $("j-clipuri"), L = ciorna.clipuri; d.textContent = ""; if (!L.length) L.push({ link: "", titlu: "" });
    L.forEach(function (c, i) {
      var n = i + 1, l = el("input", { inputmode: "url", autocomplete: "off", value: c.link, placeholder: "Linkul de YouTube", "aria-label": "Linkul videoclipului " + n });
      l.oninput = function () {
        var m = l.value.match(/(?:https?:\/\/|www\.)\S+?(?=https?:\/\/|[\s,;]|$)/g) || [];
        if (m.length > 1) { L.splice.apply(L, [i, 1].concat(m.map(function (x, q) { return { link: x, titlu: q ? "" : c.titlu }; }))); clipuri(i + m.length - 1); } else c.link = l.value.trim();
      };
      var t = el("input", { value: c.titlu, maxlength: 80, placeholder: "Numele lui, dacă vrei", "aria-label": "Numele videoclipului " + n }); t.oninput = function () { c.titlu = t.value; };
      var sus = el("button", { type: "button", "class": "ca-link", text: "Mută sus", "aria-label": "Mută sus videoclipul " + n, onclick: function () { L.splice(i - 1, 0, L.splice(i, 1)[0]); clipuri(i - 1); } }); sus.hidden = !i;
      var x = el("button", { type: "button", "class": "ca-link", text: "Scoate", "aria-label": "Scoate videoclipul " + n, onclick: function () { L.splice(i, 1); clipuri(Math.max(0, i - 1)); } }); x.hidden = L.length < 2 && !c.link;
      d.appendChild(el("div", { "class": "un-clip" }, [l, t, el("span", {}, [sus, x])]));
    });
    if (pe >= 0) d.children[pe].querySelector("input").focus();
  }
  $("j-clip-nou").onclick = function () { ciorna.clipuri.push({ link: "", titlu: "" }); clipuri(ciorna.clipuri.length - 1); };
  function deschideJoc(i) {
    deMutat = i; ciorna = i >= 0 ? JSON.parse(JSON.stringify(date.jocuri[i])) : { id: "", nume: "", scurt: "", descriere: "", poza: "", poze: [], film: "", clipuri: [], vertical: false, versiune: "", comenzi: "", cerinte: "", fisiere: [], ascuns: false };
    ciorna.poze = ciorna.poze || []; ciorna.fisiere = ciorna.fisiere || []; if (!ciorna.fisiere.length) ciorna.fisiere.push({ pentru: "Windows", link: "", marime: 0, sha: "" });
    ["nume", "scurt", "descriere", "versiune", "comenzi", "cerinte"].forEach(function (c) { $("j-" + c).value = ciorna[c] || ""; });
    ciorna.film = ciorna.film || ""; filmJoc();
    ciorna.clipuri = (ciorna.clipuri || (ciorna.video ? [{ id: ciorna.video, inalt: ciorna.scurt_yt || (!ciorna.film && ciorna.vertical) }] : [])).map(function (c) { return { link: (c.inalt ? "https://www.youtube.com/shorts/" : "https://youtu.be/") + c.id, titlu: c.titlu || "" }; }); clipuri();
    $("joc-titlu").textContent = i >= 0 ? "Modifică: " + ciorna.nume : "Joc nou"; $("j-gasite").textContent = "";
    $("joc-form").hidden = false; $("joc-nou").hidden = true; adresa(); pozeJoc(); fisiere(); if (!ciorna.fisiere.some(function (f) { return f.link; })) $("j-cauta").onclick(); $("joc-titlu").focus(); $("joc-titlu").scrollIntoView({ block: "start" });
  }
  function inchideJoc() { ciorna = null; $("joc-form").hidden = true; $("joc-nou").hidden = false; }
  $("joc-nou").onclick = function () { mesaj(""); deschideJoc(-1); };
  $("j-renunta").onclick = function () { mesaj(""); inchideJoc(); $("joc-nou").focus(); };
  $("joc-form").onsubmit = function (e) {
    e.preventDefault(); if (incarca) return;
    var clip = [], gresit = -1;
    ciorna.clipuri.forEach(function (c, i) { if (!c.link) return; var y = YT.exec(c.link); if (!y) { if (gresit < 0) gresit = i; return; } if (!clip.some(function (q) { return q.id === y[1]; })) clip.push({ id: y[1], inalt: /\/shorts\//.test(c.link), titlu: c.titlu.trim().replace(/\s+/g, " ") }); });
    if (gresit >= 0) { mesaj("Linkul " + (gresit + 1) + " nu duce la un videoclip de pe YouTube. Deschide videoclipul, apasă Distribuie și copiază linkul de acolo.", true); $("j-clipuri").children[gresit].querySelector("input").focus(); return; }
    var f = ciorna.fisiere.filter(function (x) { return x.link; }), rau = f.filter(function (x) { return !/^https:\/\/\S+\.\S+/i.test(x.link); })[0];
    if (rau) { mesaj("Linkul fișierului trebuie să înceapă cu https://", true); return; }
    ["nume", "scurt", "versiune"].forEach(function (c) { ciorna[c] = $("j-" + c).value.trim().replace(/\s+/g, " "); });
    ["descriere", "comenzi", "cerinte"].forEach(function (c) { ciorna[c] = $("j-" + c).value.trim(); });
    if (!ciorna.nume || !ciorna.scurt) return;
    ciorna.clipuri = clip; delete ciorna.video; delete ciorna.scurt_yt; ciorna.data = k(azi);
    ciorna.fisiere = f.map(function (x) { return { pentru: x.pentru, link: x.link, marime: x.marime || 0, sha: x.sha || "" }; });
    // fișierele înlocuite rămân la numărătoarea de descărcări
    if (deMutat >= 0) { var ar = (ciorna.arhiva || []).concat((date.jocuri[deMutat].fisiere || []).map(function (x) { return x.link; })).filter(function (x, i, a) { return x && a.indexOf(x) === i && !ciorna.fisiere.some(function (q) { return q.link === x; }); }); if (ar.length) ciorna.arhiva = ar; else delete ciorna.arhiva; }
    if (deMutat >= 0) date.jocuri[deMutat] = ciorna; else { ciorna.id = idLiber(ciorna.nume); date.jocuri.unshift(ciorna); }
    var ascuns = ciorna.ascuns; inchideJoc(); jocuri(); verifica(); $("salveaza").onclick();
    if (lucreaza) mesaj(ascuns ? "Salvez jocul. E ascuns, deci nu apare pe site până nu îl pornești." : f.length ? "Public jocul acum. În vreun minut îl vezi pe site." : "Public jocul fără fișier de descărcat. Pe site va scrie „Descărcarea apare în curând”.", !f.length && !ascuns); $("mesaj").scrollIntoView({ block: "center" });
  };
  function jocuri() {
    var u = $("jocuri"); u.textContent = "";
    date.jocuri.forEach(function (j, i) {
      var d = (j.fisiere || []).concat((j.arhiva || []).map(function (x) { return { link: x }; })).reduce(function (t, f) { var a = assets.filter(function (x) { return x.link === f.link; })[0]; return a ? t + a.descarcari : t; }, 0), c = "joc-" + j.id, are = JSON.parse(salvat).jocuri.some(function (x) { return x.id === j.id && !x.ascuns; });
      var nota = el("small", { hidden: true });
      peRand([1, 2, 3, 4, 5], function (n) { return numara("nota-" + j.id + "-" + n); }).then(function (N) { var s = N.reduce(function (a, b) { return a + b; }, 0); nota.textContent = s ? "Nota " + (N.reduce(function (a, b, q) { return a + b * (q + 1); }, 0) / s).toLocaleString("ro-RO", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " din 5, " + nr(s, "notă", "note") : "Fără note încă"; nota.hidden = false; }).catch(function () {});
      u.appendChild(el("li", { "class": j.ascuns ? "oprita" : "" }, [
        el("input", { type: "checkbox", role: "switch", "class": "comutator", id: c, checked: !j.ascuns, onchange: function () { j.ascuns = !this.checked; jocuri(); verifica(); $(c).focus(); } }),
        el("label", { "for": c }, [el("b", { text: j.nume }), el("small", { text: (j.ascuns ? "Ascuns" : "Pe site") + ((j.fisiere || []).length ? ", " + nr(d, "descărcare", "descărcări") : ", fără fișier de descărcat") }), nota]),
        el("span", { "class": "fapte" }, [
          el("button", { type: "button", "class": "mic-buton", text: "Modifică", "aria-label": "Modifică: " + j.nume, onclick: function () { mesaj(""); deschideJoc(i); } })].concat(
          i ? [el("button", { type: "button", "class": "ca-link", text: "Mută sus", "aria-label": "Mută sus: " + j.nume, onclick: function () { date.jocuri.splice(i - 1, 0, date.jocuri.splice(i, 1)[0]); jocuri(); verifica(); } })] : [],
          are ? [el("a", { href: "jocuri/" + j.id, target: "_blank", rel: "noopener", text: "Vezi" })] : [],
          [el("button", { type: "button", "class": "ca-link", text: "Șterge", "aria-label": "Șterge: " + j.nume, onclick: function () { inchideJoc(); date.jocuri.splice(i, 1); jocuri(); verifica(); } })]))]));
    });
    if (!u.children.length) u.appendChild(el("li", { "class": "lipsa", text: "Încă niciun joc." }));
  }
  // Pagina fiecărui joc e un fișier adevărat, ca să apară titlul și poza când trimiți linkul
  function paginiJocuri() {
    var vechi = {}, nou = {}, ce = [];
    JSON.parse(salvat).jocuri.forEach(function (j) { if (!j.ascuns) vechi[j.id] = j; }); date.jocuri.forEach(function (j) { if (!j.ascuns) nou[j.id] = j; });
    var semn = function (j) { return JSON.stringify([j.nume, j.scurt, j.poza]); };
    Object.keys(nou).forEach(function (id) { if (!vechi[id] || semn(vechi[id]) !== semn(nou[id])) ce.push(id); });
    Object.keys(vechi).forEach(function (id) { if (!nou[id]) ce.push(id); });
    if (!ce.length) return Promise.resolve();
    return Promise.all([fetch("sablon-joc.html", { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("Nu pot citi modelul paginii. Reîncarcă și încearcă din nou."); return r.text(); }), api("contents/jocuri")]).then(function (r) {
      var sha = {}; r[1].forEach(function (f) { sha[f.name] = f.sha; });
      return ce.reduce(function (p, id) { return p.then(function () {
        var n = id + ".html", j = nou[id];
        if (!j) return sha[n] ? api("contents/jocuri/" + n, "DELETE", { message: "Admin: scoate pagina " + id, sha: sha[n] }) : null;
        var curat = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
        var V = { NUME: curat(j.nume), SCURT: curat(j.scurt), ID: id, POZA: "https://mihaicr.ro/" + (j.poza || "img/og.jpg") };
        return api("contents/jocuri/" + n, "PUT", { message: "Admin: pagina " + id, content: utf64(r[0].replace(/\{\{(\w+)\}\}/g, function (m, c) { return c in V ? V[c] : m; })), sha: sha[n] });
      }); }, Promise.resolve());
    });
  }

  /* ——— Reclama ——— */
  function reclamaArata() {
    var r = date.reclama; $("r-pornita").checked = !!r.pornita; $("r-text").value = r.text || ""; $("r-link").value = r.link || "";
    poze("r-poza-vezi", r.poza ? [r.poza] : [], function () { r.poza = ""; reclamaArata(); verifica(); });
  }
  $("r-pornita").onchange = function () { date.reclama.pornita = this.checked; verifica(); };
  $("r-text").oninput = function () { date.reclama.text = this.value.trim(); verifica(); };
  $("r-link").oninput = function () { date.reclama.link = this.value.trim(); verifica(); };
  cuPoze($("r-poza"), function (f) { return trimitePoza(f, "reclama", 1200).then(function (p) { date.reclama.poza = p; reclamaArata(); verifica(); }); });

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
    [["donatori", "susținători"], ["jocuri", "jocuri"], ["reclama", "reclamă"], ["indiciu", "indiciu"], ["cartePana", "carte"], ["ascunse", "ce se vede"], ["teme_oprite", "teme"], ["efect", "teme"], ["banda", "banda"], ["revolut", "Revolut"]].forEach(function (x) { if (JSON.stringify(v[x[0]]) !== JSON.stringify(n[x[0]]) && r.indexOf(x[1]) < 0) r.push(x[1]); });
    return "Admin: " + (r.join(", ") || "actualizare");
  }
  // Dacă datele s-au schimbat între timp din altă parte, păstrăm și modificările de acolo, și pe cele de aici
  function imbina(baza, ei, eu) {
    var S = JSON.stringify, ob = function (x) { return x && typeof x === "object" && !Array.isArray(x); }, cuId = function (x) { return Array.isArray(x) && x.every(function (y) { return ob(y) && y.id; }); };
    if (S(eu) === S(baza)) return ei; if (S(ei) === S(baza) || S(ei) === S(eu)) return eu;
    if (ob(baza) && ob(ei) && ob(eu)) {
      var o = {}; Object.keys(Object.assign({}, eu, ei)).forEach(function (k) { var v = imbina(baza[k], ei[k], eu[k]); if (v !== undefined) o[k] = v; }); return o;
    }
    if (cuId(baza) && cuId(ei) && cuId(eu)) {
      var g = function (l, id) { return l.filter(function (x) { return x.id === id; })[0]; };
      return eu.concat(ei.filter(function (x) { return !g(eu, x.id); })).map(function (x) { return imbina(g(baza, x.id), g(ei, x.id), g(eu, x.id)); }).filter(Boolean);
    }
    if (Array.isArray(eu) || Array.isArray(ei)) { var e = new Error("Aceeași listă a fost schimbată și din altă parte. Reîncarcă pagina și scrie din nou modificarea."); e.cod = 409; throw e; }
    return eu;
  }
  function laZi() {
    return api(FISIER).then(function (x) {
      if (x.sha === sha) return;
      var ei = citeste(x.content), baza = JSON.parse(salvat), eu = date;
      ["jocuri", "reclama"].forEach(function (k) { if (ei[k] === undefined) ei[k] = baza[k]; });
      date = imbina(baza, ei, eu); var t = date; date = ei; salvat = text(); date = t; sha = x.sha; if ($("joc-form").hidden) jocuri();
    });
  }
  var lucreaza = false, iar = false;
  $("salveaza").onclick = function () {
    if (lucreaza) { iar = true; return; }
    if (date.revolut && !/^[a-z0-9_.-]+$/i.test(date.revolut)) { history.pushState(null, "", "#setari"); deschide("setari", "rev"); mesaj("Numele Revolut nu pare corect. Scrie doar partea de după revolut.me/", true); return; }
    if (!$("joc-form").hidden) { history.pushState(null, "", "#jocuri"); deschide("jocuri", "j-gata"); mesaj("Ai un joc început. Apasă „Publică jocul” sau „Renunță” la el.", true); return; }
    if (date.reclama.pornita && !/^https:\/\/\S+\.\S+/i.test(date.reclama.link)) { history.pushState(null, "", "#jocuri"); deschide("jocuri", "r-link"); mesaj("Reclama are nevoie de un link care începe cu https://", true); return; }
    if (text() === salvat) { mesaj("Nu ai schimbat nimic."); return; }
    var t, s = "", b = $("salveaza"); lucreaza = true;
    b.disabled = true; $("renunta").hidden = true; $("stare").textContent = "Salvez…"; mesaj("");
    laZi().then(function () {
      t = text(); new TextEncoder().encode("/* Se completează din pagina de admin. */\nwindow.DON_MIHAI = " + t + ";\n").forEach(function (o) { s += String.fromCharCode(o); });
      return paginiJocuri();
    }).then(function () { return api(FISIER, "PUT", { message: ceSaSchimbat(), content: btoa(s), sha: sha }); }).then(function (x) {
      var filme = function (q) { return JSON.parse(q).jocuri.map(function (j) { return j.film; }).filter(Boolean); }, inainte = filme(salvat);
      sha = x.content.sha; salvat = t; verifica(); deSters = inainte.filter(function (p) { return filme(t).indexOf(p) < 0; });
      if (text() === salvat) { $("salvare").hidden = false; $("salveaza").hidden = $("renunta").hidden = true; $("stare").textContent = "Salvat. Se publică pe site…"; }
      // întâi scoatem videoclipurile rămase fără joc, ca să nu umple site-ul
      return deSters.reduce(function (p, cale) { return p.then(function (ult) { return api("contents/video/jocuri").then(function (l) { var f = l.filter(function (q) { return q.path === cale; })[0]; return f ? api("contents/" + cale, "DELETE", { message: "Admin: scoate un video nefolosit", sha: f.sha }).then(function (y) { return y.commit.sha; }) : ult; }).catch(function () { return ult; }); }); }, Promise.resolve(x.commit && x.commit.sha)).then(function (ult) { publicare(ult, 0); });
    }).catch(function (e) { b.disabled = false; $("renunta").hidden = false; $("stare").textContent = "Nu s-a salvat"; mesaj(e.message, true); }).then(function () { lucreaza = false; if (iar) { iar = false; if (text() !== salvat) $("salveaza").onclick(); } });
  };
  $("renunta").onclick = function () { date = JSON.parse(salvat); inchideJoc(); arata(); };

  /* ——— Intrarea ——— */
  function arata() {
    $("rev").value = date.revolut; $("ind").value = date.indiciu; $("banda").value = date.banda; litere();
    var s = $("pana"), chei = Object.keys(titluri).map(Number).sort(function (a, b) { return a - b; }); s.textContent = "";
    chei.forEach(function (n) { s.appendChild(el("option", { value: n, text: titluri[n] })); });
    s.value = Math.min(date.cartePana || 999, chei[chei.length - 1]);
    parti(); teme(); sustinatori(); jocuri(); reclamaArata(); verifica(); if (fila === "statistici") donatii();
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
