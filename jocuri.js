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

  // Reclama pusă din admin: o poză sau un text cu link, fără urmărire
  function reclama(unde) {
    var r = (window.DON_MIHAI || {}).reclama; if (!r || !r.pornita || !bun(r.link) || !(r.text || r.poza)) return;
    unde.append(el("aside", { "class": "reclama", "aria-label": "Reclamă" }, [el("small", { text: "Reclamă" }), el("a", { href: r.link, target: "_blank", rel: "sponsored noopener" }, [r.poza ? el("img", { src: poza(r.poza), alt: r.text || "Reclamă" }) : null, r.text ? el("span", { text: r.text }) : null])]));
  }

  if (L.length) document.querySelectorAll("[data-jocuri]").forEach(function (x) { x.hidden = false; });

  var ul = document.getElementById("lista-jocuri");
  if (ul) {
    L.slice(0, +ul.getAttribute("data-cate") || 999).forEach(function (j) {
      ul.append(el("li", {}, [el("a", { href: "jocuri/" + encodeURIComponent(j.id) }, [
        el("img", { src: poza(j.poza), alt: "", width: 1200, height: 675, loading: "lazy" }),
        el("span", {}, [el("strong", { text: j.nume }), el("span", { text: j.scurt || "" }), pe(j).length ? el("small", { text: pe(j).join(", ") }) : null])])]));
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
  var info = el("div", { "class": "joc-info" }, [el("h1", { text: j.nume }), el("p", { "class": "mare", text: j.scurt || "" }), butoane.children.length ? butoane : el("p", { "class": "curand", text: "Descărcarea apare în curând." }),
    j.versiune || j.data ? el("p", { "class": "mic", text: [j.versiune ? "Versiunea " + j.versiune : "", j.data ? (j.versiune ? "actualizat pe " : "Actualizat pe ") + new Date(j.data + "T12:00").toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" }) : ""].filter(Boolean).join(", ") }) : null]);
  M.append(el("div", { "class": "joc-sus" }, [cadru, info]));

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
