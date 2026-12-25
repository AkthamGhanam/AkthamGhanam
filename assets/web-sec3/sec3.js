(function () {
  var sec = document.querySelector(".sec3");
  var canvas = sec && sec.querySelector(".sec3-canvas");
  if (!sec || !canvas) return;

  var ctx = canvas.getContext("2d");
  var reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cache = { w: 1, h: 1, dpr: 1 };
  var tierra = [];
  var venezuela = [];
  var visible = false;
  var raf = 0;
  var origen = { lat: 10.16, lon: -68.0 };
  var destinos = [
    { lat: 40.71, lon: -74.01 },
    { lat: 19.43, lon: -99.13 },
    { lat: -34.6, lon: -58.38 },
    { lat: 40.42, lon: -3.7 },
    { lat: 51.51, lon: -0.13 },
    { lat: 25.2, lon: 55.27 },
    { lat: 35.68, lon: 139.69 },
    { lat: 1.35, lon: 103.82 },
    { lat: -33.87, lon: 151.21 }
  ];

  function medir() {
    cache.dpr = Math.min(2, window.devicePixelRatio || 1);
    cache.w = Math.max(1, canvas.clientWidth);
    cache.h = Math.max(1, canvas.clientHeight);
    canvas.width = Math.round(cache.w * cache.dpr);
    canvas.height = Math.round(cache.h * cache.dpr);
    ctx.setTransform(cache.dpr, 0, 0, cache.dpr, 0, 0);
  }

  function caja() {
    var movil = cache.w < 760;
    var ancho = movil ? cache.w * 0.98 : Math.min(cache.w * 0.7, 980);
    var alto = ancho * (134 / 348);
    var tope = cache.h * (movil ? 0.92 : 0.78);
    if (alto > tope) {
      alto = tope;
      ancho = alto * (348 / 134);
    }
    return {
      x: movil ? (cache.w - ancho) / 2 : cache.w - ancho - cache.w * 0.03,
      y: movil ? (cache.h - alto) / 2 : (cache.h - alto) / 2 + cache.h * 0.04,
      w: ancho,
      h: alto
    };
  }

  function punto(lat, lon, marco) {
    return [
      marco.x + ((lon + 168) / 348) * marco.w,
      marco.y + ((78 - lat) / 134) * marco.h
    ];
  }

  function curva(a, b) {
    var mx = (a[0] + b[0]) / 2;
    var my = (a[1] + b[1]) / 2;
    var dx = b[0] - a[0];
    var dy = b[1] - a[1];
    var largo = Math.sqrt(dx * dx + dy * dy) || 1;
    return [mx - dy / largo * largo * 0.28, my - Math.abs(dx) * 0.12 - largo * 0.06];
  }

  function enCurva(a, c, b, t) {
    var u = 1 - t;
    return [
      u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
      u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]
    ];
  }

  function dibujarMalla(marco, datos, color, radio) {
    ctx.fillStyle = color;
    for (var i = 0; i < datos.length; i += 2) {
      var p = punto(datos[i + 1], datos[i], marco);
      ctx.beginPath();
      ctx.arc(p[0], p[1], radio, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function dibujar(tiempo) {
    var w = cache.w;
    var h = cache.h;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#090909";
    ctx.fillRect(0, 0, w, h);

    var marco = caja();
    var radio = marco.w < 420 ? 0.95 : 1.2;
    dibujarMalla(marco, tierra, "rgba(250,249,246,.26)", radio);
    dibujarMalla(marco, venezuela, "rgba(155,214,127,.72)", radio + 0.35);

    var casa = punto(origen.lat, origen.lon, marco);
    var halo = ctx.createRadialGradient(casa[0], casa[1], 2, casa[0], casa[1], 46);
    halo.addColorStop(0, "rgba(155,214,127,.55)");
    halo.addColorStop(0.35, "rgba(85,178,55,.22)");
    halo.addColorStop(1, "rgba(85,178,55,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(casa[0], casa[1], 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#9BD67F";
    ctx.beginPath();
    ctx.arc(casa[0], casa[1], 3.4, 0, Math.PI * 2);
    ctx.fill();

    for (var i = 0; i < destinos.length; i++) {
      var fin = punto(destinos[i].lat, destinos[i].lon, marco);
      var ctrl = curva(casa, fin);
      ctx.strokeStyle = "rgba(155,214,127,.46)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(casa[0], casa[1]);
      ctx.quadraticCurveTo(ctrl[0], ctrl[1], fin[0], fin[1]);
      ctx.stroke();

      ctx.fillStyle = "rgba(250,249,246,.42)";
      ctx.beginPath();
      ctx.arc(fin[0], fin[1], 1.7, 0, Math.PI * 2);
      ctx.fill();

      if (reducido) continue;

      var ciclo = ((tiempo / 2800) + i * 0.11) % 1;
      var viaje = Math.min(1, ciclo / 0.72);
      var pulso = enCurva(casa, ctrl, fin, viaje);
      ctx.fillStyle = "rgba(155,214,127,.95)";
      ctx.beginPath();
      ctx.arc(pulso[0], pulso[1], 2.1, 0, Math.PI * 2);
      ctx.fill();

      if (ciclo > 0.72) {
        var llegada = (ciclo - 0.72) / 0.28;
        ctx.strokeStyle = "rgba(85,178,55," + (0.55 * (1 - llegada)).toFixed(3) + ")";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(fin[0], fin[1], 3 + llegada * 12, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function cuadro(ahora) {
    raf = 0;
    if (!visible || !tierra.length) return;
    dibujar(ahora || 0);
    if (!reducido) raf = requestAnimationFrame(cuadro);
  }

  function arrancar() {
    if (!visible || raf || !tierra.length) return;
    raf = requestAnimationFrame(cuadro);
  }

  function parar() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function cargar(datos) {
    tierra = datos.tierra || [];
    venezuela = datos.venezuela || [];
    if (visible) {
      if (reducido) dibujar(0);
      else arrancar();
    }
  }

  var pedido = false;
  function pedirTierra() {
    if (pedido) return;
    pedido = true;
    fetch("/assets/web-sec3/tierra.json").then(function (res) {
      if (!res.ok) throw new Error("tierra");
      return res.json();
    }).then(cargar).catch(function () {});
  }

  medir();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entradas) {
      if (entradas[0] && entradas[0].isIntersecting) pedirTierra();
    }, { rootMargin: "800px 0px" }).observe(sec);
  } else pedirTierra();

  addEventListener("load", function () { medir(); if (visible && tierra.length) dibujar(reducido ? 0 : performance.now()); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { medir(); });
  var espera = 0;
  addEventListener("resize", function () {
    clearTimeout(espera);
    espera = setTimeout(function () {
      medir();
      if (visible && tierra.length) dibujar(reducido ? 0 : performance.now());
    }, 120);
  }, { passive: true });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entradas) {
      visible = !!(entradas[0] && entradas[0].isIntersecting);
      if (visible) {
        if (reducido) dibujar(0);
        else arrancar();
      } else parar();
    }, { threshold: 0 }).observe(sec);
  } else {
    visible = true;
    if (reducido) dibujar(0);
    else arrancar();
  }
})();
