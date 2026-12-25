(function () {
  var sec = document.querySelector(".sec2");
  if (!sec) return;

  var cuenta = sec.querySelector(".sec2-cuenta");
  var texto = sec.querySelector(".sec2-texto");
  var reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cache = { top: 0, span: 1 };
  var visible = false;
  var ticking = false;
  var fase = 0;
  var copias = [
    "El local vive en la calle. Quien no pasa por la acera no lo encuentra.",
    "La fachada se abre y la vitrina pasa a ser una página que se puede recorrer.",
    "El mismo negocio queda en pantalla y puede recibir una consulta desde cualquier lugar."
  ];
  var copiasMovil = [
    "El local vive en la calle. Quien no pasa por la acera no lo encuentra.",
    "La fachada se abre. La vitrina pasa a ser una página.",
    "Queda en pantalla y puede recibir consultas desde cualquier lugar."
  ];

  function medir() {
    var top = 0;
    var el = sec;
    while (el) {
      top += el.offsetTop;
      el = el.offsetParent;
    }
    cache.top = top;
    cache.span = Math.max(1, sec.offsetHeight - innerHeight);
  }

  function textos() {
    return innerWidth <= 680 ? copiasMovil : copias;
  }

  function aplicar(p) {
    sec.style.setProperty("--p", p.toFixed(4));
    var siguiente = p < 0.33 ? 1 : p < 0.68 ? 2 : 3;
    if (siguiente === fase) return;
    fase = siguiente;
    if (cuenta) cuenta.textContent = "0" + siguiente + " / 03";
    if (texto) texto.textContent = textos()[siguiente - 1];
  }

  function cuadro() {
    ticking = false;
    if (!visible || reducido) return;
    var p = (scrollY - cache.top) / cache.span;
    if (p < 0) p = 0;
    if (p > 1) p = 1;
    aplicar(p);
  }

  function pedir() {
    if (ticking || !visible || reducido) return;
    ticking = true;
    requestAnimationFrame(cuadro);
  }

  if (reducido) {
    sec.classList.add("quieto");
    aplicar(1);
    return;
  }

  medir();
  addEventListener("load", medir);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
  var espera = 0;
  addEventListener("resize", function () {
    clearTimeout(espera);
    espera = setTimeout(function () {
      medir();
      pedir();
    }, 120);
  }, { passive: true });
  addEventListener("scroll", pedir, { passive: true });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entradas) {
      visible = !!(entradas[0] && entradas[0].isIntersecting);
      if (visible) pedir();
    }, { threshold: 0 }).observe(sec);
  } else {
    visible = true;
    pedir();
  }
})();
