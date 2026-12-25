(function () {
  var root = document.querySelector(".sec-torama");
  if (!root || !window.Scene) return;
  var reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hero = root.querySelector(".hero");
  var arrive = root.querySelector(".arrive");
  var flash = root.querySelector(".flash");
  var cache = { top: 0, span: 1 };
  var ticking = false;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function medir() {
    var top = 0;
    var el = root;
    while (el) { top += el.offsetTop; el = el.offsetParent; }
    cache.top = top;
    cache.span = Math.max(1, root.offsetHeight - innerHeight);
  }
  function update() {
    ticking = false;
    var p = reducido ? 0 : clamp((scrollY - cache.top) / cache.span, 0, 1);
    window.Scene.target = p;
    window.Scene.dayTarget = 0;
    if (reducido && window.Scene.render) window.Scene.render();
  }
  function pedir() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  window.Scene.onFrame = function (p) {
    if (reducido) {
      hero.style.opacity = "1";
      hero.style.visibility = "visible";
      hero.style.transform = "none";
      arrive.style.opacity = "0";
      arrive.style.visibility = "hidden";
      flash.style.opacity = "0";
      return;
    }
    var h = 1 - smooth(0.012, 0.085, p);
    hero.style.opacity = h.toFixed(3);
    hero.style.visibility = h < 0.01 ? "hidden" : "visible";
    hero.style.transform = "translate3d(0," + (-p * 260).toFixed(1) + "px,0)";
    var a = smooth(0.69, 0.83, p);
    arrive.style.opacity = a.toFixed(3);
    arrive.style.transform = "scale(" + (0.35 + 0.65 * a).toFixed(3) + ")";
    arrive.style.visibility = a < 0.01 ? "hidden" : "visible";
    var f = Math.exp(-Math.pow((p - 0.7) / 0.04, 2)) * 0.8;
    flash.style.opacity = f < 0.005 ? "0" : f.toFixed(3);
  };

  addEventListener("scroll", pedir, { passive: true });
  var resizeT = 0;
  addEventListener("resize", function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () { medir(); pedir(); }, 120);
  }, { passive: true });
  medir();
  pedir();
})();
