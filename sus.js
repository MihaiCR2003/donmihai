/* Adresa curată, fără .html, și pentru linkurile vechi */
try { if (/^https?:/.test(location.protocol) && /\.html$/.test(location.pathname)) history.replaceState(history.state, "", location.pathname.replace(/(index)?\.html$/, "") + location.search + location.hash); } catch (e) {}
// Butonul care te duce înapoi sus
(function () {
  "use strict";
  var b = document.createElement("button");
  b.type = "button"; b.className = "sus"; b.setAttribute("aria-label", "Înapoi sus");
  b.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 20V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="square"/></svg>';
  b.onclick = function () {
    scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    var m = document.querySelector(".marca"); if (m) m.focus({ preventScroll: true });
  };
  document.body.appendChild(b);
  var vezi = function () { b.classList.toggle("apare", scrollY > innerHeight * 0.9); };
  addEventListener("scroll", vezi, { passive: true }); addEventListener("resize", vezi); vezi();
})();
