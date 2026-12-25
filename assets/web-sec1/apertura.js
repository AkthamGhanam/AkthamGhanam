(function () {
  var raiz = document.querySelector(".apertura");
  var escena = raiz && raiz.querySelector(".apertura-escena");
  if (!raiz || !escena) return;

  var mock = escena.querySelector(".mock");
  var url = escena.querySelector(".mock-url");
  var nav = escena.querySelectorAll(".w-nav > *");
  var lineas = escena.querySelectorAll(".w-txt i");
  var img = escena.querySelector(".w-img");
  var btn = escena.querySelector(".w-btn");
  var cards = escena.querySelectorAll(".w-cards i");
  var cur = escena.querySelector(".cur");
  var onda = escena.querySelector(".onda");
  var texto = "tuempresa.com";
  var reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var visible = false;
  var raf = 0;
  var inicio = 0;
  var ciclo = 6200;

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function suave(t) { return 1 - Math.pow(1 - t, 3); }
  function tramo(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  function pintarFinal() {
    mock.style.opacity = "1";
    mock.style.transform = "translate3d(0,0,0)";
    url.textContent = texto;
    nav.forEach(function (el) { el.style.opacity = "1"; el.style.transform = "none"; });
    lineas.forEach(function (el) { el.style.transform = "scaleX(1)"; });
    img.style.clipPath = "inset(0 0 0 0)";
    btn.style.transform = "scale(1)";
    btn.style.opacity = "1";
    cards.forEach(function (el) { el.style.opacity = "1"; el.style.transform = "none"; });
    cur.style.opacity = "1";
    cur.style.transform = "translate3d(0,0,0)";
    onda.style.opacity = "0";
    onda.style.transform = "scale(1)";
  }

  function pintar(t) {
    var entra = suave(tramo(t, 0, 0.16));
    mock.style.opacity = String(entra);
    mock.style.transform = "translate3d(0," + ((1 - entra) * 18).toFixed(2) + "%,0)";

    var letras = Math.round(tramo(t, 0.08, 0.24) * texto.length);
    url.textContent = texto.slice(0, letras);

    nav.forEach(function (el, i) {
      var p = suave(tramo(t, 0.16 + i * 0.012, 0.26 + i * 0.012));
      el.style.opacity = String(p);
      el.style.transform = "translate3d(0," + ((1 - p) * -8).toFixed(2) + "px,0)";
    });

    lineas.forEach(function (el, i) {
      var p = suave(tramo(t, 0.24 + i * 0.02, 0.38 + i * 0.02));
      el.style.transform = "scaleX(" + p.toFixed(3) + ")";
    });

    var foto = suave(tramo(t, 0.3, 0.46));
    img.style.clipPath = "inset(0 0 " + ((1 - foto) * 100).toFixed(2) + "% 0)";

    var boton = tramo(t, 0.4, 0.52);
    var escala = boton <= 0 ? 0 : 1 + Math.sin(boton * Math.PI) * 0.12 * (1 - boton);
    if (boton >= 1) escala = 1;
    btn.style.opacity = boton > 0 ? "1" : "0";
    btn.style.transform = "scale(" + (boton <= 0 ? 0 : escala).toFixed(3) + ")";

    cards.forEach(function (el, i) {
      var p = suave(tramo(t, 0.48 + i * 0.02, 0.62 + i * 0.02));
      el.style.opacity = String(p);
      el.style.transform = "translate3d(0," + ((1 - p) * 30).toFixed(2) + "px,0)";
    });

    var cursor = suave(tramo(t, 0.58, 0.74));
    cur.style.opacity = String(cursor);
    cur.style.transform = "translate3d(" + ((1 - cursor) * 9).toFixed(2) + "em," + ((1 - cursor) * 7).toFixed(2) + "em,0)";

    var click = tramo(t, 0.76, 0.8);
    var pulso = click > 0 && click < 1 ? 1 - Math.sin(click * Math.PI) * 0.08 : 1;
    if (t >= 0.74) btn.style.transform = "scale(" + pulso.toFixed(3) + ")";

    var ondaP = tramo(t, 0.76, 0.92);
    onda.style.opacity = String(ondaP > 0 && ondaP < 1 ? (1 - ondaP) * 0.8 : 0);
    onda.style.transform = "scale(" + (0.7 + ondaP * 1.5).toFixed(3) + ")";

    if (t > 0.94) {
      var salida = tramo(t, 0.94, 1);
      mock.style.opacity = String(1 - salida * 0.15);
    }
  }

  function cuadro(ahora) {
    raf = 0;
    if (!visible || reducido) return;
    if (!inicio) inicio = ahora;
    var t = ((ahora - inicio) % ciclo) / ciclo;
    pintar(t);
    raf = requestAnimationFrame(cuadro);
  }

  function arrancar() {
    if (reducido || raf || !visible) return;
    inicio = 0;
    raf = requestAnimationFrame(cuadro);
  }

  function parar() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  pintarFinal();
  if (reducido) return;

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entradas) {
      visible = entradas[0] && entradas[0].isIntersecting;
      if (visible) arrancar();
      else parar();
    }, { threshold: 0.08 }).observe(raiz);
  } else {
    visible = true;
    arrancar();
  }
})();
