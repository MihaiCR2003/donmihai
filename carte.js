/* Cartea care se răsfoiește. Textele sunt în carte.html, câte un <article> pentru fiecare episod. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var D = window.DON_MIHAI || {}, foi = $("foi"), carte = $("carte");
  var pana = parseInt(D.cartePana, 10) || 999;
  var ep = [].slice.call(foi.querySelectorAll("article")).filter(function (a) { return +a.getAttribute("data-n") <= pana; });
  var lin = matchMedia("(prefers-reduced-motion: reduce)").matches, ingusta = matchMedia("(max-width:819px)");
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var simplu = function (s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };

  /* Foile: 0 = prima pagină cu cuprinsul, apoi episoadele, apoi indiciul */
  function prima() {
    var st = el("div", "fata coperta-int"), dr = el("div", "fata cuprins");
    st.appendChild(el("p", "titlu-carte", "Cartea lui Don Mihai"));
    st.appendChild(el("p", "scris", "Tot ce s-a întâmplat, așa cum a fost."));
    [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (s) {
      var l = ep.filter(function (a) { return a.getAttribute("data-sez") == s; });
      if (!l.length) return;
      dr.appendChild(el("h2", "", "Sezonul " + s));
      var ol = el("ol");
      l.forEach(function (a) {
        var li = el("li"), k = el("a", "", a.querySelector("h2").textContent);
        k.href = "#" + a.id; li.value = a.getAttribute("data-ep"); li.appendChild(k); ol.appendChild(li);
      });
      dr.appendChild(ol);
    });
    return [st, dr];
  }
  // „mi-a” și „s-a” rămân întregi, nu se rup la capăt de rând
  function legat(e) { var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/(\S)-(?=\S)/g, "$1-\u2060"); }
  function episod(a) {
    var st = el("div", "fata poza"), dr = el("div", "fata text");
    var f = a.querySelector("figure").cloneNode(true); f.querySelector("img").loading = "eager";
    st.appendChild(f); dr.appendChild(a.querySelector(".scrisa").cloneNode(true));
    legat(st); legat(dr);
    return [st, dr];
  }
  function indiciu() {
    var st = el("div", "fata coperta-int"), dr = el("div", "fata text");
    st.appendChild(el("p", "titlu-carte", "Pagina următoare nu e scrisă încă"));
    var s = el("div", "scrisa"); dr.appendChild(s);
    s.appendChild(el("p", "unde-e", "Doar aici, în fiecare săptămână"));
    s.appendChild(el("h2", "", "Indiciul săptămânii"));
    s.appendChild(el("p", "scris indiciul", String(D.indiciu || "").trim() || "Încă nu e niciun indiciu. Mai treci pe aici."));
    return [st, dr];
  }
  var nr = ep.length + 2;
  function fa(i) { var p = i === 0 ? prima() : i > ep.length ? indiciu() : episod(ep[i - 1]); return p; }

  var acum = 0, ocupat = false;
  var st = el("div", "jum stanga"), dr = el("div", "jum dreapta");
  carte.appendChild(st); carte.appendChild(dr);
  function pune(j, x) { j.textContent = ""; x.forEach(function (y) { j.appendChild(y); }); }
  function arata(i) {
    var p = fa(i); acum = i;
    if (ingusta.matches) { pune(st, []); pune(dr, p); } else { pune(st, [p[0]]); pune(dr, [p[1]]); }
    stare();
  }
  function stare() {
    $("inapoi").disabled = acum === 0; $("inainte").disabled = acum === nr - 1;
    $("pagina").textContent = acum === 0 ? ep.length + (ep.length % 100 > 0 && ep.length % 100 < 20 ? "" : " de") + " pagini" : acum > ep.length ? "Ultima pagină" : "Pagina " + acum + " din " + ep.length;
    [acum - 1, acum + 1].forEach(function (i) { if (i > 0 && i <= ep.length) new Image().src = ep[i - 1].querySelector("img").getAttribute("src"); });
    try { localStorage.setItem("dm-pagina", acum); } catch (e) {}
    var h = acum === 0 ? "" : acum > ep.length ? "#indiciu" : "#" + ep[acum - 1].id;
    try { if (location.hash !== h) history.replaceState(null, "", location.pathname + location.search + h); } catch (e) {}
  }
  function mergi(i) {
    if (ocupat || i === acum || i < 0 || i >= nr) return;
    if (lin || !carte.animate) return arata(i);
    ocupat = true;
    var inainte = i > acum, m = ingusta.matches, vechi = fa(acum), nou = fa(i);
    var foaie = el("div", "foaie" + (m || inainte ? " din-dreapta" : " din-stanga")), f = el("div", "parte fatza"), s = el("div", "parte spate");
    foaie.appendChild(f); foaie.appendChild(s);
    if (m) {
      if (inainte) { vechi.forEach(function (x) { f.appendChild(x); }); pune(dr, nou); }
      else nou.forEach(function (x) { f.appendChild(x); });
      foaie.style.minHeight = dr.offsetHeight + "px";
    } else if (inainte) { f.appendChild(vechi[1]); s.appendChild(nou[0]); pune(dr, [nou[1]]); }
    else { f.appendChild(vechi[0]); s.appendChild(nou[1]); pune(st, [nou[0]]); }
    carte.appendChild(foaie);
    var c = m ? (inainte ? [0, -105] : [-105, 0]) : inainte ? [0, -180] : [0, 180];
    var a = foaie.animate([{ transform: "rotateY(" + c[0] + "deg)" }, { transform: "rotateY(" + c[1] + "deg)" }], { duration: m ? 520 : 800, easing: "cubic-bezier(.45,.05,.3,1)", fill: "forwards" });
    a.onfinish = function () { arata(i); foaie.remove(); ocupat = false; if (carte.getBoundingClientRect().top < 0) carte.scrollIntoView(); };
  }

  function dinAdresa() {
    var h = location.hash.slice(1);
    if (h === "indiciu") return nr - 1;
    var i = ep.map(function (a) { return a.id; }).indexOf(h);
    return i < 0 ? -1 : i + 1;
  }
  foi.hidden = true; carte.hidden = false; $("butoane-carte").hidden = false;
  arata(Math.max(0, dinAdresa()));
  $("inapoi").onclick = function () { mergi(acum - 1); };
  $("inainte").onclick = function () { mergi(acum + 1); };
  $("cuprins").onclick = function () { mergi(0); };
  addEventListener("hashchange", function () { var i = dinAdresa(); if (i >= 0) mergi(i); });
  addEventListener("keydown", function (e) {
    if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === "ArrowRight") mergi(acum + 1); else if (e.key === "ArrowLeft") mergi(acum - 1);
  });
  (ingusta.addEventListener ? ingusta.addEventListener("change", function () { arata(acum); }) : 0);
  var x0 = null, y0 = 0;
  carte.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  carte.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.6) mergi(acum + (dx < 0 ? 1 : -1));
  }, { passive: true });
  carte.addEventListener("click", function (e) {
    var leg = e.target.closest('a[href^="#ep-"]');
    if (leg) { e.preventDefault(); return mergi(ep.map(function (x) { return "#" + x.id; }).indexOf(leg.getAttribute("href")) + 1); }
    if (e.target.closest("a") || acum === 0 || ingusta.matches || String(getSelection())) return;
    var r = carte.getBoundingClientRect(); mergi(acum + (e.clientX > r.left + r.width / 2 ? 1 : -1));
  });

  // „brutarie” găsește și „brutăria”: ultima literă a cuvintelor lungi nu contează
  var rad = function (c) { return c.length > 4 ? c.slice(0, -1) : c; };

  /* Căutarea: merge și fără diacritice, și cu „ep 12” sau „sezonul 2 ep 3” */
  function cauta(q) {
    var g = $("gasite"), s = simplu(q).trim(); g.textContent = ""; g.hidden = !s;
    if (!s) return;
    var sz = /s(?:ez(?:onul)?)?\.? ?(\d+)/.exec(s), e = /ep(?:isodul)?\.? ?(\d+)/.exec(s), r = [];
    if (e) r = ep.filter(function (a) { return sz ? a.getAttribute("data-sez") == sz[1] && a.getAttribute("data-ep") == e[1] : a.getAttribute("data-n") == e[1] || a.getAttribute("data-ep") == e[1]; });
    else {
      var cuv = s.split(/\s+/).map(rad);
      r = ep.filter(function (a) { var t = simplu(a.textContent); return cuv.every(function (c) { return t.indexOf(c) >= 0; }); });
    }
    g.appendChild(el("p", "cate", r.length ? (r.length === 1 ? "O pagină găsită" : r.length + (r.length > 19 ? " de" : "") + " pagini găsite") + " pentru „" + q.trim() + "”" : "Nimic despre „" + q.trim() + "”. Încearcă un nume sau un loc, de exemplu Radu sau brutăria."));
    var ul = el("ul");
    r.forEach(function (a) {
      var li = el("li"), k = el("a"); k.href = "#" + a.id;
      k.appendChild(el("strong", "", "S" + a.getAttribute("data-sez") + " ep. " + a.getAttribute("data-ep") + ": " + a.querySelector("h2").textContent));
      if (!e) {
        var t = a.querySelector(".intamplat").textContent, c0 = rad(s.split(/\s+/)[0]), i = simplu(t).indexOf(c0);
        if (i < 0) { t = a.querySelector("figcaption").textContent; i = simplu(t).indexOf(c0); }
        if (i >= 0) {
          var de = t.lastIndexOf(" ", Math.max(0, i - 34)) + 1, la = t.indexOf(" ", i + c0.length + 40); if (la < 0) la = t.length;
          var p = el("span", "", (de ? "…" : "") + t.slice(de, i)); p.appendChild(el("mark", "", t.slice(i, i + c0.length))); p.appendChild(document.createTextNode(t.slice(i + c0.length, la) + (la < t.length ? "…" : "")));
          k.appendChild(p);
        }
      }
      k.addEventListener("click", function (ev) { ev.preventDefault(); g.hidden = true; mergi(ep.indexOf(a) + 1); carte.scrollIntoView({ block: "center" }); });
      li.appendChild(k); ul.appendChild(li);
    });
    g.appendChild(ul);
  }
  var camp = $("q");
  camp.addEventListener("input", function () { cauta(camp.value); });
  camp.form.addEventListener("submit", function (e) { e.preventDefault(); cauta(camp.value); camp.blur(); });
  var qs = new URLSearchParams(location.search).get("q");
  if (qs) { camp.value = qs; cauta(qs); }
})();
