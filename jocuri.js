// Jocurile: lista, pagina fiecărui joc și linkul din meniu. Datele vin din donatii.js, completat din admin.
(function () {
  "use strict";
  var toate = (window.DON_MIHAI || {}).jocuri, L = (Array.isArray(toate) ? toate : []).filter(function (j) { return j && j.id && j.nume && !j.ascuns; });
  function el(t, a, c) { var e = document.createElement(t); Object.keys(a || {}).forEach(function (n) { if (n === "text") e.textContent = a[n]; else if (a[n] != null && a[n] !== false) e.setAttribute(n, a[n]); }); (c || []).forEach(function (x) { if (x) e.append(x); }); return e; }
  function bun(u) { return /^https:\/\//i.test(u || "") ? u : ""; }
  function poza(p) { return /^img\/jocuri\/[\w.-]+$/.test(p || "") ? p : "img/og.jpg"; }
  function marime(o) { return !o ? "" : o >= 1e9 ? (o / 1e9).toLocaleString("ro-RO", { maximumFractionDigits: 1 }) + " GB" : Math.max(1, Math.round(o / 1e6)) + " MB"; }
  function gazda(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } }
  var pe = function (j) { return (j.fisiere || []).map(function (f) { return f.pentru; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }); };

  // Descărcările le numără GitHub, la fiecare fișier. Ținem răspunsul 10 minute, ca să nu-l întrebăm la fiecare pagină
  function cate(n, unul, multe) { var z = n % 100; return n.toLocaleString("ro-RO") + "\u00a0" + (n === 1 ? unul : (n && (z === 0 || z > 19) ? "de " : "") + multe); }
  var REP = "https://api.github.com/repos/MihaiCR2003/donmihai/releases?per_page=100", fisiereGit;
  function descarcari(j) {
    if (!fisiereGit) fisiereGit = new Promise(function (da, nu) {
      try { var t = JSON.parse(sessionStorage.getItem("dm-descarcari")); if (t && Date.now() - t.cand < 6e5) return da(t.l); } catch (e) {}
      fetch(REP).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (R) {
        var l = {}; R.forEach(function (x) { (x.assets || []).forEach(function (a) { l[a.browser_download_url] = a.download_count; }); });
        try { sessionStorage.setItem("dm-descarcari", JSON.stringify({ cand: Date.now(), l: l })); } catch (e) {} da(l);
      }).catch(nu);
    });
    // și versiunile vechi ale jocului se adună
    var U = (j.fisiere || []).map(function (f) { return f.link; }).concat(j.arhiva || []).filter(function (x, i, a) { return a.indexOf(x) === i; });
    return fisiereGit.then(function (l) { return U.reduce(function (t, u) { return t + (l[u] || 0); }, 0); });
  }

  // Notele: fiecare stea e un eveniment anonim la GoatCounter (nota-joc-1 … nota-joc-5). Cifrele lui pot întârzia până la 4 ore
  var GC = "https://donmihai.goatcounter.com/counter/";
  function votul(id) { try { return JSON.parse(localStorage.getItem("dm-nota-" + id)); } catch (e) { return null; } }
  function note(id) {
    return Promise.all([1, 2, 3, 4, 5].map(function (n) {
      return fetch(GC + "nota-" + encodeURIComponent(id) + "-" + n + ".json").then(function (r) { if (r.status === 404) return { count: "0" }; if (!r.ok) throw 0; return r.json(); }).then(function (d) { return Number(String(d.count).replace(/\D/g, "")) || 0; });
    }));
  }
  function medie(N, v) {
    N = N.slice(); if (v && N[v.n - 1] <= v.erau) N[v.n - 1]++; // votul tău se vede imediat
    var c = N.reduce(function (a, b) { return a + b; }, 0); return { c: c, m: c ? N.reduce(function (a, b, i) { return a + b * (i + 1); }, 0) / c : 0 };
  }
  function cifra(m) { return m.toLocaleString("ro-RO", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  var SVG = "http://www.w3.org/2000/svg";
  function stea(plin) {
    var s = document.createElementNS(SVG, "svg"), p = document.createElementNS(SVG, "path"), q = p.cloneNode();
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    [p, q].forEach(function (x, i) { x.setAttribute("d", "M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3l-5.3-5 7.2-.9z"); x.setAttribute("class", i ? "plin" : "gol"); s.append(x); });
    q.style.clipPath = "inset(0 " + (100 - 100 * plin) + "% 0 0)"; return s;
  }
  function stele(m) { return el("span", { "class": "stele", "aria-hidden": "true" }, [0, 1, 2, 3, 4].map(function (i) { return stea(Math.max(0, Math.min(1, m - i))); })); }

  // Reclama pusă din admin: o poză sau un text cu link, fără urmărire
  function reclama(unde) {
    var r = (window.DON_MIHAI || {}).reclama; if (!r || !r.pornita || !bun(r.link) || !(r.text || r.poza)) return;
    unde.append(el("aside", { "class": "reclama", "aria-label": "Reclamă" }, [el("small", { text: "Reclamă" }), el("a", { href: r.link, target: "_blank", rel: "sponsored noopener" }, [r.poza ? el("img", { src: poza(r.poza), alt: r.text || "Reclamă" }) : null, r.text ? el("span", { text: r.text }) : null])]));
  }

  if (L.length) document.querySelectorAll("[data-jocuri]").forEach(function (x) { x.hidden = false; });

  var ul = document.getElementById("lista-jocuri");
  if (ul) {
    L.slice(0, +ul.getAttribute("data-cate") || 999).forEach(function (j) {
      var nota = el("small", { "class": "joc-cifre", hidden: "" }), desc = el("small", { hidden: "" });
      descarcari(j).then(function (n) { if (n) { desc.textContent = cate(n, "descărcare", "descărcări"); desc.hidden = false; } }).catch(function () {});
      note(j.id).then(function (N) { var x = medie(N, votul(j.id)); if (x.c) { nota.append(stele(x.m), el("span", { text: cifra(x.m) + " din 5, " + cate(x.c, "notă", "note") })); nota.hidden = false; } }).catch(function () {});
      ul.append(el("li", {}, [el("a", { href: "jocuri/" + encodeURIComponent(j.id) }, [
        el("img", { src: poza(j.poza), alt: "", width: 1200, height: 675, loading: "lazy" }),
        el("span", {}, [el("strong", { text: j.nume }), el("span", { text: j.scurt || "" }), nota, desc, pe(j).length ? el("small", { text: pe(j).join(", ") }) : null])])]));
    });
    var gol = document.getElementById("fara-jocuri"); if (gol) gol.hidden = L.length > 0;
  }

  var T = document.querySelector(".jocuri-toate"); if (T && L.length) reclama(T);

  var M = document.getElementById("joc"); if (!M) return;
  var id = document.body.getAttribute("data-joc"), j = L.filter(function (x) { return x.id === id; })[0];
  M.textContent = "";
  if (!j) { M.append(el("h1", { text: "Jocul nu e disponibil acum" }), el("p", { "class": "mare" }, [el("a", { href: "jocuri/", text: "Vezi celelalte jocuri" })])); return; }

  // Sus: videoul (sau poza) și ce îți trebuie ca să joci
  var clip = (j.clipuri || (j.video ? [{ id: j.video, inalt: j.vertical }] : [])).filter(function (c) { return /^[\w-]{11}$/.test(c.id || ""); });
  if (/^video\/jocuri\/[\w.-]+\.(mp4|webm)$/.test(j.film || "")) clip.unshift({ film: j.film, inalt: j.vertical });
  var P = (j.poze || []).map(poza), opreste = null;
  // Merge câte unul odată. Primul pornește singur, fără sunet; celelalte se încarcă doar la apăsare
  function cadruVideo(c, img, text, singur) {
    var d = el("div", { "class": "joc-video" + (c.inalt ? " vertical" : "") }), b = el("button", { type: "button", "aria-label": "Pornește: " + (c.titlu || text + ", " + j.nume) }, [el("img", { src: img, alt: "" }), el("span", { text: text })]);
    var sunet = singur ? el("button", { type: "button", "class": "joc-sunet", text: "Pornește sunetul" }) : null;
    function porneste(mut) {
      if (opreste) opreste(); opreste = function () { d.textContent = ""; d.append(b); if (sunet) sunet.hidden = true; };
      if (sunet) sunet.hidden = !mut;
      var f = c.film ? el("video", { src: c.film, controls: "", playsinline: "", poster: img }) : el("iframe", { src: "https://www.youtube-nocookie.com/embed/" + c.id + "?autoplay=1&rel=0&playsinline=1" + (mut ? "&mute=1" : ""), title: c.titlu || "Videoclip din " + j.nume, allow: "autoplay; encrypted-media; picture-in-picture; fullscreen", allowfullscreen: "", referrerpolicy: "strict-origin-when-cross-origin" });
      d.textContent = ""; if (c.film) f.muted = mut; d.append(f); if (!mut) f.focus(); if (c.film) { var p = f.play(); if (p) p.catch(function () {}); }
    }
    b.onclick = function () { porneste(false); }; d.append(b);
    if (!singur) return d;
    sunet.onclick = function () { porneste(false); }; sunet.hidden = true;
    var net = navigator.connection || {};
    if (!net.saveData && !matchMedia("(prefers-reduced-motion: reduce)").matches) porneste(true);
    return el("div", { "class": "joc-prezentare" }, [d, sunet]);
  }
  var cadru = clip.length ? cadruVideo(clip[0], poza(j.poza), "Vezi prezentarea", true) : el("div", { "class": "joc-video" }, [el("img", { src: poza(j.poza), alt: j.nume })]);
  var butoane = el("ul", { "class": "joc-fisiere" });
  (j.fisiere || []).forEach(function (f) {
    if (!bun(f.link)) return; var joaca = f.pentru === "Browser";
    butoane.append(el("li", {}, [el("a", { "class": "buton", href: f.link, rel: "noopener", target: joaca ? "_blank" : null, text: joaca ? "Joacă în browser" : "Descarcă pentru " + f.pentru }), el("small", { text: [marime(f.marime), "de pe " + gazda(f.link)].filter(Boolean).join(", ") })]));
  });
  var desc = el("p", { "class": "joc-descarcari", hidden: "" });
  descarcari(j).then(function (n) { if (n) { desc.append(el("strong", { text: n.toLocaleString("ro-RO") }), cate(n, "descărcare", "descărcări").slice(n.toLocaleString("ro-RO").length) + " până acum"); desc.hidden = false; } }).catch(function () {});

  // Nota: alegi stelele, apoi trimiți. O dată de pe fiecare telefon sau calculator
  function cutieNota() {
    var S = el("section", { "class": "joc-nota", "aria-labelledby": "t-nota" }), rez = el("p", { "class": "nota-rez", text: "Se încarcă notele…" }), jos = el("div", { role: "status" }), N = null;
    S.append(el("h2", { id: "t-nota", text: "Nota jucătorilor" }), rez, jos);
    function arata() {
      var x = medie(N, votul(j.id)); rez.textContent = "";
      if (x.c) rez.append(el("strong", { text: cifra(x.m) }), stele(x.m), el("span", { text: "din 5, " + cate(x.c, "notă", "note") }));
      else rez.textContent = "Încă nu are nicio notă. Fii primul.";
    }
    function multumim(v) { jos.textContent = ""; jos.append(el("p", { text: "Ai dat " + cate(v.n, "stea", "stele") + ". Mulțumim!" })); }
    function formular() {
      var b = el("button", { type: "submit", "class": "buton", text: "Trimite nota", disabled: "" }), sp = el("p", { "class": "mic", hidden: "" }), fs = el("fieldset", {}, [el("legend", { text: "L-ai jucat? Câte stele îi dai?" })]), rand = el("div", { "class": "alege-stele" }), ales = 0;
      function umple(n) { rand.querySelectorAll("label").forEach(function (l, i) { l.classList.toggle("da", i < n); }); }
      [1, 2, 3, 4, 5].forEach(function (n) {
        var i = el("input", { type: "radio", name: "nota", value: n, "class": "ascuns" }), l = el("label", { title: cate(n, "stea", "stele") }, [i, stea(1), el("span", { "class": "ascuns", text: cate(n, "stea", "stele") })]);
        i.onchange = function () { ales = n; umple(n); b.disabled = false; }; l.onmouseenter = function () { umple(n); }; rand.append(l);
      });
      rand.onmouseleave = function () { umple(ales); }; fs.append(rand);
      var f = el("form", {}, [fs, b, sp]); jos.append(f);
      f.onsubmit = function (e) {
        e.preventDefault(); if (!ales) return; var g = window.goatcounter, oprit = !g || !g.count ? "Nota nu s-a putut trimite. Dacă ai un blocator de reclame, oprește-l pe pagina asta și încearcă din nou." : g.filter && g.filter() ? "Pe aparatul ăsta numărătoarea e oprită, așa că nota nu s-ar pune." : "";
        if (oprit) { sp.textContent = oprit; sp.hidden = false; return; }
        g.count({ path: "nota-" + j.id + "-" + ales, title: cate(ales, "stea", "stele") + ": " + j.nume, event: true });
        var v = { n: ales, erau: N[ales - 1] }; try { localStorage.setItem("dm-nota-" + j.id, JSON.stringify(v)); } catch (x) {}
        arata(); multumim(v);
      };
    }
    note(j.id).then(function (x) { N = x; arata(); var v = votul(j.id); if (v) multumim(v); else formular(); }).catch(function () { rez.textContent = "Notele nu se pot încărca acum. Dacă ai un blocator de reclame, oprește-l pe pagina asta."; });
    return S;
  }
  var info = el("div", { "class": "joc-info" }, [el("h1", { text: j.nume }), el("p", { "class": "mare", text: j.scurt || "" }), butoane.children.length ? butoane : el("p", { "class": "curand", text: "Descărcarea apare în curând." }), desc,
    j.versiune || j.data ? el("p", { "class": "mic", text: [j.versiune ? "Versiunea " + j.versiune : "", j.data ? (j.versiune ? "actualizat pe " : "Actualizat pe ") + new Date(j.data + "T12:00").toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" }) : ""].filter(Boolean).join(", ") }) : null]);
  M.append(el("div", { "class": "joc-sus" }, [cadru, info]), cutieNota());

  if (clip.length > 1) M.append(el("section", {}, [el("h2", { text: clip.length > 2 ? "Mai multe videoclipuri" : "Încă un videoclip" }), el("ul", { "class": "joc-clipuri" }, clip.slice(1).map(function (c, i) {
    return el("li", {}, [cadruVideo(c, P.length ? P[i % P.length] : poza(j.poza), "Pornește"), c.titlu ? el("p", { text: c.titlu }) : null]);
  }))]));
  if (P.length) {
    var gal = el("ul", { "class": "joc-poze", tabindex: "0", "aria-label": "Poze din joc" }); P.forEach(function (p, i) { gal.append(el("li", {}, [el("a", { href: p, target: "_blank", rel: "noopener" }, [el("img", { src: p, alt: "Poza " + (i + 1) + " din " + j.nume, loading: "lazy" })])])); });
    M.append(el("section", {}, [el("h2", { text: "Poze din joc" }), gal]));
  }
  var texte = el("div", { "class": "joc-texte" });
  // Textele lipite cu linii și buline devin titluri și liste adevărate
  function bloc(titlu, t, lista) {
    var S = el("section", {}, [el("h2", { text: titlu })]), ul = null, n = 0;
    String(t || "").split("\n").forEach(function (x) {
      var gol = x.replace(/[━═─—_=*\-\s]+/g, ""); if (!gol) return; n++;
      var h = /^\s*[━═─]{2,}\s*(.+?)\s*[━═─]{2,}\s*$/.exec(x), p = /^\s*[•✔✓▪●*-]\s+(.+)$/.exec(x);
      if (h) { ul = null; S.append(el("h3", { text: h[1].replace(/\s+/g, " ") })); return; }
      if (!p && !lista) { ul = null; S.append(el("p", { text: x.trim().replace(/\s+/g, " ") })); return; }
      if (!ul) { ul = el("ul"); S.append(ul); } ul.append(el("li", { text: (p ? p[1] : x).trim().replace(/\s+/g, " ") }));
    });
    if (n) texte.append(S);
  }
  bloc("Despre joc", j.descriere); bloc("Cum se joacă", j.comenzi, true); bloc("De ce ai nevoie", j.cerinte, true);
  var win = pe(j).indexOf("Windows") >= 0, sume = (j.fisiere || []).filter(function (f) { return /^[a-f0-9]{64}$/.test(f.sha || ""); });
  if (win || sume.length) texte.append(el("section", {}, [el("h2", { text: "Înainte să instalezi" }),
    win ? el("p", { text: "Jocul e făcut de un singur om și nu are semnătură digitală, așa că Windows poate afișa un avertisment. Descarcă-l numai de pe pagina asta." }) : null,
    sume.length ? el("details", {}, [el("summary", { text: "Amprenta fișierului (SHA-256)" }), el("ul", {}, sume.map(function (f) { return el("li", {}, [f.pentru + ": ", el("code", { text: f.sha })]); }))]) : null]));
  if (texte.children.length) M.append(texte);
  if ((window.DON_MIHAI || {}).revolut) M.append(el("section", { "class": "joc-umar" }, [el("h2", { text: "Ți-a plăcut jocul?" }), el("p", { text: "Cine pune umărul intră în carnetul familiei și nu e uitat." }), el("p", {}, [el("a", { "class": "buton", href: "./#sustine", text: "Vezi carnetul" })])]));
  reclama(M);
})();
