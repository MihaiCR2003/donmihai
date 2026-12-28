(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var FISIER = "donatii.js", repo = "", cheie = "", sha = "", date = null, schimbat = false;
  var acum = new Date(), luni = new Date(acum.getFullYear(), acum.getMonth(), acum.getDate() - (acum.getDay() + 6) % 7);

  function mesaj(t, rau) { $("mesaj").textContent = t; $("mesaj").className = rau ? "rau" : ""; $("mesaj").hidden = !t; }
  function k(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function zi(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function scurt(d) { return d.toLocaleDateString("ro-RO", { day: "numeric", month: "long" }); }
  function lista() { return date.donatori[k(luni)] || []; }
  function marcheaza() { schimbat = true; $("salveaza").disabled = false; mesaj("Ai modificări nesalvate."); }

  function api(metoda, corp) {
    return fetch("https://api.github.com/repos/" + repo + "/contents/" + FISIER, {
      method: metoda, cache: "no-store",
      headers: { Authorization: "Bearer " + cheie, Accept: "application/vnd.github+json" },
      body: corp ? JSON.stringify(corp) : undefined
    }).then(function (r) {
      if (r.ok) return r.json();
      throw new Error({
        401: "Cheia nu e bună sau a expirat. Fă una nouă pe GitHub.",
        403: "Cheia nu are voie să scrie. Dă-i dreptul Contents: Read and write.",
        404: "Nu găsesc fișierul donatii.js. Verifică numele repository-ului și dacă cheia are acces la el.",
        409: "Lista a fost schimbată între timp din altă parte. Reîncarcă pagina și adaugă din nou.",
        422: "GitHub nu a primit modificarea. Reîncarcă pagina și încearcă din nou."
      }[r.status] || "GitHub a răspuns cu eroarea " + r.status + ". Încearcă din nou.");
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

  function deseneaza() {
    $("sapt").textContent = scurt(luni) + " – " + scurt(zi(luni, 6));
    var ol = $("nume"), l = lista();
    ol.textContent = ""; $("gol").hidden = l.length > 0; ol.hidden = !l.length;
    l.forEach(function (n, i) {
      var li = document.createElement("li"), s = document.createElement("span"), b = document.createElement("span");
      s.className = "nume"; s.textContent = (i + 1) + ". " + n; b.className = "unelte";
      [["↑", "Mută mai sus: " + n, i > 0, function () { l.splice(i - 1, 0, l.splice(i, 1)[0]); }],
       ["↓", "Mută mai jos: " + n, i < l.length - 1, function () { l.splice(i + 1, 0, l.splice(i, 1)[0]); }],
       ["Șterge", "Șterge: " + n, true, function () { l.splice(i, 1); }]].forEach(function (x) {
        var u = document.createElement("button");
        u.type = "button"; u.textContent = x[0]; u.setAttribute("aria-label", x[1]); u.disabled = !x[2];
        u.onclick = function () { x[3](); marcheaza(); deseneaza(); };
        b.appendChild(u);
      });
      li.appendChild(s); li.appendChild(b); ol.appendChild(li);
    });
  }

  function intra() {
    mesaj("Mă conectez…");
    return api("GET").then(function (r) {
      date = citeste(r.content); sha = r.sha;
      $("rev").value = date.revolut || ""; $("ind").value = date.indiciu || ""; $("pana").value = date.cartePana || "";
      $("intrare").hidden = true; $("panou").hidden = false; mesaj(""); deseneaza();
    }).catch(function (e) { uita(); mesaj(e.message, true); });
  }
  function uita() { [sessionStorage, localStorage].forEach(function (s) { try { s.removeItem("dm-admin"); } catch (e) {} }); cheie = ""; $("cheie").value = ""; }

  $("intrare").onsubmit = function (e) {
    e.preventDefault();
    repo = $("repo").value.trim().replace(/^https?:\/\/github\.com\//i, "").replace(/(\.git)?\/*$/, "");
    if (repo.indexOf("/") < 0) repo = "MihaiCR2003/" + repo;
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { mesaj("Scrie repository-ul așa: MihaiCR2003/donmihai", true); return; }
    cheie = $("cheie").value.trim();
    try { ($("tine").checked ? localStorage : sessionStorage).setItem("dm-admin", JSON.stringify([repo, cheie])); } catch (x) {}
    intra();
  };
  $("adauga").onsubmit = function (e) {
    e.preventDefault();
    var n = $("nou").value.trim().replace(/\s+/g, " ");
    if (!n) return;
    if (lista().some(function (x) { return x.toLocaleLowerCase("ro") === n.toLocaleLowerCase("ro"); })) { mesaj(n + " e deja în săptămâna asta. Îl poți muta mai sus cu săgeata.", true); return; }
    (date.donatori[k(luni)] = lista()).push(n);
    $("nou").value = ""; marcheaza(); deseneaza(); $("nou").focus();
  };
  $("rev").oninput = $("ind").oninput = $("pana").oninput = marcheaza;
  $("inapoi").onclick = function () { luni = zi(luni, -7); deseneaza(); };
  $("inainte").onclick = function () { luni = zi(luni, 7); deseneaza(); };
  $("salveaza").onclick = function () {
    var r = $("rev").value.trim().replace(/^@/, "").replace(/^(https?:\/\/)?(www\.)?revolut\.me\//i, "").replace(/\/+$/, "");
    if (r && !/^[a-z0-9_.-]+$/i.test(r)) { mesaj("Numele Revolut nu pare corect. Scrie doar partea de după revolut.me/", true); return; }
    date.indiciu = $("ind").value.trim().replace(/\s+/g, " "); date.cartePana = parseInt($("pana").value, 10) || 999;
    date.revolut = r; $("rev").value = r;
    Object.keys(date.donatori).forEach(function (x) { if (!date.donatori[x].length) delete date.donatori[x]; });
    $("salveaza").disabled = true; mesaj("Salvez…");
    api("PUT", { message: "Actualizare carnet", content: scrie(date), sha: sha }).then(function (x) {
      sha = x.content.sha; schimbat = false;
      mesaj("Salvat. Apare pe site în câteva minute.");
    }).catch(function (e) { $("salveaza").disabled = false; mesaj(e.message, true); });
  };
  $("iesi").onclick = function () { if (schimbat && !confirm("Ai modificări nesalvate. Ieși oricum?")) return; schimbat = false; uita(); location.reload(); };
  window.addEventListener("beforeunload", function (e) { if (schimbat) e.preventDefault(); });

  var tinut = null;
  try { tinut = JSON.parse(localStorage.getItem("dm-admin") || sessionStorage.getItem("dm-admin")); } catch (e) {}
  if (tinut) { repo = tinut[0]; cheie = tinut[1]; $("repo").value = repo; intra(); }
})();
