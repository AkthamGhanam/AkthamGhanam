import { initRings } from "./rings.js";

(function () {
  var root = document.querySelector(".sec-bytes");
  if (!root) return;
  var hero = root.querySelector(".hero");
  var canvas = root.querySelector(".hero-canvas");
  if (!hero || !canvas) return;
  var reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cache = { top: 0, heroH: 1, flight: 1 };
  function medir() {
    var top = 0;
    var el = root;
    while (el) { top += el.offsetTop; el = el.offsetParent; }
    cache.top = top;
    cache.heroH = Math.max(1, hero.offsetHeight);
    cache.flight = Math.max(1, root.offsetHeight - cache.heroH);
  }
  function progreso() {
    var y = scrollY - cache.top;
    return {
      flight: Math.max(0, Math.min(1, y / cache.flight)),
      covered: y >= cache.heroH + cache.flight
    };
  }
  medir();
  if (!reducido) {
    addEventListener("scroll", function () {
      hero.style.setProperty("--hp", progreso().flight.toFixed(4));
    }, { passive: true });
  }
  var anillos = false;
  function arrancarAnillos() {
    if (anillos) return;
    anillos = true;
    initRings(canvas, { reducedMotion: reducido, getProgress: progreso });
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      if (entries[0] && entries[0].isIntersecting) arrancarAnillos();
    }, { rootMargin: "800px 0px" }).observe(root);
  } else arrancarAnillos();
  var resizeT = 0;
  addEventListener("resize", function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(medir, 120);
  }, { passive: true });
  addEventListener("load", medir);
})();
