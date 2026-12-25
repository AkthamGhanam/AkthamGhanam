(function () {
  var root = document.querySelector(".sec-pistazie");
  if (!root) return;
  var reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var neon = root.querySelector(".neon");
  var floats = Array.prototype.map.call(root.querySelectorAll(".fl"), function (el) {
    return { el: el, d: parseFloat(el.getAttribute("data-d")) || 1 };
  });
  var cache = { top: 0, h: 1, vw: 1, vh: 1 };
  function medir() {
    var top = 0;
    var el = root;
    while (el) { top += el.offsetTop; el = el.offsetParent; }
    cache.top = top;
    cache.h = root.offsetHeight;
    cache.vw = innerWidth;
    cache.vh = innerHeight;
  }
  function encender() {
    root.classList.add("ready");
    if (neon) neon.classList.add("lit");
  }
  var espera = document.fonts && document.fonts.ready
    ? Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 1500); })])
    : Promise.resolve();
  espera.then(function () { setTimeout(encender, reducido ? 0 : 250); });

  var mx = 0, my = 0, smx = 0, smy = 0;
  var visible = false;
  var raf = 0;
  function pintar() {
    raf = 0;
    if (!visible || reducido) return;
    smx += (mx - smx) * 0.08;
    smy += (my - smy) * 0.08;
    var y = Math.max(0, scrollY - cache.top);
    floats.forEach(function (item) {
      item.el.style.transform = "translate3d(" + (smx * item.d * 26).toFixed(2) + "px," + (-y * 0.28 * item.d + smy * item.d * 18).toFixed(2) + "px,0) rotate(var(--r))";
    });
    if (Math.abs(mx - smx) > 0.002 || Math.abs(my - smy) > 0.002) pedir();
  }
  function pedir() {
    if (raf || !visible || reducido) return;
    raf = requestAnimationFrame(pintar);
  }
  if (!reducido && matchMedia("(pointer: fine)").matches) {
    addEventListener("pointermove", function (e) {
      mx = e.clientX / cache.vw - 0.5;
      my = e.clientY / cache.vh - 0.5;
      pedir();
    }, { passive: true });
  }
  addEventListener("scroll", pedir, { passive: true });
  new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    if (visible) pedir();
  }, { rootMargin: "120px" }).observe(root);
  var resizeT = 0;
  addEventListener("resize", function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(medir, 120);
  }, { passive: true });
  medir();
})();
