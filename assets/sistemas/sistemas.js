(function () {
  var doc = document;
  var root = doc.documentElement;
  var escena = doc.getElementById("escena");
  var pin = doc.getElementById("escenaPin");
  var canvas = doc.getElementById("globo");
  var copy = doc.getElementById("escenaCopy");
  var interior = doc.getElementById("interior");
  var cierre = doc.getElementById("cierre");
  var mock = interior ? interior.querySelector(".mock") : null;
  var burger = doc.getElementById("burger");
  var menu = doc.getElementById("menu");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var coarse = matchMedia("(pointer: coarse)").matches;
  var ctx = canvas && canvas.getContext ? canvas.getContext("2d", { alpha: false }) : null;

  var medidas = { top: 0, alto: 1, vista: 1, w: 1, h: 1, dpr: 1 };
  var progreso = 0;
  var visible = true;
  var raf = 0;
  var t0 = 0;
  var menuAbierto = false;
  var resizeTimer = 0;
  var piezas = null;

  function clamp(n, a, b) {
    return n < a ? a : n > b ? b : n;
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function expoOut(t) {
    t = clamp(t, 0, 1);
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }
  function rango(p, a, b) {
    return clamp((p - a) / (b - a), 0, 1);
  }

  function cachear() {
    medidas.vista = window.innerHeight || 1;
    medidas.w = pin ? pin.clientWidth : window.innerWidth;
    medidas.h = pin ? pin.clientHeight : medidas.vista;
    medidas.top = escena ? escena.offsetTop : 0;
    medidas.alto = escena ? Math.max(1, escena.offsetHeight - medidas.vista) : 1;
    var movil = medidas.w < 700 || coarse;
    medidas.dpr = Math.min(window.devicePixelRatio || 1, movil ? 2 : 2);
    if (canvas && ctx) {
      canvas.width = Math.max(1, Math.round(medidas.w * medidas.dpr));
      canvas.height = Math.max(1, Math.round(medidas.h * medidas.dpr));
      ctx.setTransform(medidas.dpr, 0, 0, medidas.dpr, 0, 0);
    }
    recogerPiezas();
  }

  function recogerPiezas() {
    if (!interior) return;
    piezas = {
      lado: interior.querySelectorAll(".s-lado > *"),
      kpis: interior.querySelectorAll(".s-kpis > div"),
      barras: interior.querySelectorAll(".s-graf i"),
      filas: interior.querySelectorAll(".s-filas p"),
      pills: interior.querySelectorAll(".s-filas em b")
    };
  }

  function progresoScroll() {
    return clamp((window.scrollY - medidas.top) / medidas.alto, 0, 1);
  }

  function rotar(x, y, z, ay, ax) {
    var cy = Math.cos(ay);
    var sy = Math.sin(ay);
    var x1 = x * cy + z * sy;
    var z1 = -x * sy + z * cy;
    var cxr = Math.cos(ax);
    var sx = Math.sin(ax);
    return { x: x1, y: y * cxr - z1 * sx, z: y * sx + z1 * cxr };
  }

  function proyectar(p, cx, cy, focal, cam) {
    var z = cam - p.z;
    if (z < 0.08) z = 0.08;
    var f = focal / z;
    return { x: cx + p.x * f, y: cy - p.y * f, z: p.z, f: f };
  }

  function ocultoPorGlobo(q, p, cx, cy, radioPx) {
    if (p.z >= 0) return false;
    var dx = q.x - cx;
    var dy = q.y - cy;
    return dx * dx + dy * dy < radioPx * radioPx * 0.98;
  }

  function trazarCurva(puntos, color, grosor) {
    var i;
    var started = false;
    ctx.beginPath();
    for (i = 0; i < puntos.length; i++) {
      var pt = puntos[i];
      if (!pt) {
        started = false;
        continue;
      }
      if (!started) {
        ctx.moveTo(pt.x, pt.y);
        started = true;
      } else ctx.lineTo(pt.x, pt.y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = grosor;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  function puntosOrbita(radio, incl, nodo, giro, tilt, cx, cy, focal, cam, radioPx, lado) {
    var pasos = medidas.w < 700 ? 96 : 140;
    var pts = [];
    var i;
    for (i = 0; i <= pasos; i++) {
      var t = (i / pasos) * Math.PI * 2;
      var x = Math.cos(t) * radio;
      var y = Math.sin(t) * radio * Math.cos(incl);
      var z = Math.sin(t) * radio * Math.sin(incl);
      var r = rotar(x, y, z, giro + nodo, tilt);
      var q = proyectar(r, cx, cy, focal, cam);
      var atras = r.z < 0;
      if (lado === "atras" && !atras) {
        pts.push(null);
        continue;
      }
      if (lado === "delante" && atras) {
        pts.push(null);
        continue;
      }
      if (ocultoPorGlobo(q, r, cx, cy, radioPx)) {
        pts.push(null);
        continue;
      }
      pts.push(q);
    }
    return pts;
  }

  function dibujarMeridianos(giro, tilt, cx, cy, focal, cam, radioPx, alpha) {
    var m;
    var k;
    ctx.strokeStyle = "rgba(155,214,127," + alpha + ")";
    ctx.lineWidth = 1;
    for (m = 0; m < 10; m++) {
      var lon = (m / 10) * Math.PI * 2;
      var pts = [];
      for (k = 0; k <= 40; k++) {
        var lat = -Math.PI / 2 + (k / 40) * Math.PI;
        var p = rotar(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon), giro, tilt);
        if (p.z < 0.02) {
          pts.push(null);
          continue;
        }
        pts.push(proyectar(p, cx, cy, focal, cam));
      }
      trazarCurva(pts, "rgba(155,214,127," + alpha + ")", 1);
    }
    for (m = 1; m < 7; m++) {
      var lat2 = -Math.PI / 2 + (m / 7) * Math.PI;
      var pts2 = [];
      for (k = 0; k <= 56; k++) {
        var lon2 = (k / 56) * Math.PI * 2;
        var p2 = rotar(Math.cos(lat2) * Math.cos(lon2), Math.sin(lat2), Math.cos(lat2) * Math.sin(lon2), giro, tilt);
        if (p2.z < 0.02) {
          pts2.push(null);
          continue;
        }
        pts2.push(proyectar(p2, cx, cy, focal, cam));
      }
      trazarCurva(pts2, "rgba(155,214,127," + alpha + ")", 1);
    }
    return radioPx;
  }

  function dibujarPlaneta(tiempo, p) {
    if (!ctx) return;
    var w = medidas.w;
    var h = medidas.h;
    var inm = expoOut(rango(p, 0.05, 0.42));
    var cruce = rango(p, 0.38, 0.54);
    var dentro = rango(p, 0.48, 0.62);
    var abre = rango(p, 0.56, 0.84);
    var negro = rango(p, 0.86, 0.96);
    var cerrado = !reduce && p >= 0.96;
    var giro = reduce ? 0.7 : tiempo * 0.00028;
    var tilt = 0.42;
    var movil = w < 700;
    var radioPx = Math.min(w, h) * (movil ? 0.33 : 0.29);
    var cam = lerp(3.15, 1.28, inm);
    var focal = radioPx * 3.15;
    var cx = movil ? w * 0.5 : w * 0.68;
    var cy = movil ? h * 0.36 : h * 0.38;
    var i;
    var orbitas = [
      { r: 1.22, incl: 1.18, nodo: 0.15, g: 1.7 },
      { r: 1.36, incl: 0.62, nodo: 1.05, g: 1.45 },
      { r: 1.5, incl: 1.42, nodo: 2.1, g: 1.3 },
      { r: 1.64, incl: 0.28, nodo: 0.55, g: 1.55 },
      { r: 1.8, incl: 0.98, nodo: 2.7, g: 1.25 },
      { r: 1.96, incl: 1.55, nodo: 1.6, g: 1.15 }
    ];

    ctx.fillStyle = cerrado ? "#000000" : "#090909";
    ctx.fillRect(0, 0, w, h);
    if (cerrado) {
      ocultarCierre(true);
      return;
    }
    ocultarCierre(false);

    var radioVista = radioPx * (3.15 / Math.max(cam, 1.28));

    if (cruce < 1) {
      for (i = 0; i < orbitas.length; i++) {
        var o = orbitas[i];
        trazarCurva(
          puntosOrbita(o.r, o.incl, o.nodo, giro, tilt, cx, cy, focal, cam, radioVista, "atras"),
          "rgba(85,178,55," + (0.34 * (1 - cruce)) + ")",
          o.g
        );
      }

      var g = ctx.createRadialGradient(cx - radioVista * 0.34, cy - radioVista * 0.38, radioVista * 0.06, cx, cy, radioVista);
      g.addColorStop(0, "#24631a");
      g.addColorStop(0.32, "#12310e");
      g.addColorStop(0.72, "#081208");
      g.addColorStop(1, "#030503");
      ctx.globalAlpha = 1 - cruce;
      ctx.beginPath();
      ctx.arc(cx, cy, radioVista, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, radioVista, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(155,214,127,0.7)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      dibujarMeridianos(giro, tilt, cx, cy, focal, cam, radioVista, 0.28);
      ctx.globalAlpha = 1;

      for (i = 0; i < orbitas.length; i++) {
        var o2 = orbitas[i];
        trazarCurva(
          puntosOrbita(o2.r, o2.incl, o2.nodo, giro, tilt, cx, cy, focal, cam, radioVista, "delante"),
          "rgba(155,214,127," + (0.92 * (1 - cruce * 0.2)) + ")",
          o2.g + 0.35
        );
      }
    }

    if (cruce > 0) {
      ctx.fillStyle = "rgba(9,9,9," + (cruce * 0.82) + ")";
      ctx.fillRect(0, 0, w, h);
      var paso = cruce;
      for (i = 0; i < orbitas.length; i++) {
        var o3 = orbitas[i];
        var escalaInt = 1.7 + paso * 2.6;
        trazarCurva(
          puntosOrbita(o3.r * escalaInt, o3.incl, o3.nodo + paso * 0.9, giro + paso * 0.4, tilt, w * 0.5, h * 0.5, focal * (0.9 + paso), 2.05, 0, "todo"),
          "rgba(155,214,127," + (0.78 * (1 - abre * 0.88) * (1 - negro)) + ")",
          1.8 + paso * 1.2
        );
      }
    }

    if (copy) {
      var copyOut = rango(p, 0.16, 0.38);
      copy.style.opacity = String(1 - expoOut(copyOut));
      copy.style.transform = "translate3d(0," + (-copyOut * 28) + "px,0)";
    }
    var salida = 1 - expoOut(negro);
    if (interior) {
      interior.style.opacity = String(expoOut(rango(p, 0.54, 0.64)) * salida);
      interior.style.pointerEvents = p > 0.6 && negro < 0.4 ? "auto" : "none";
    }
    if (canvas) canvas.style.opacity = String(salida * (1 - expoOut(rango(p, 0.58, 0.72)) * 0.72));
    if (cierre) cierre.style.opacity = String(expoOut(negro));
    var nav = doc.querySelector(".top");
    var burg = burger;
    if (!reduce) {
      if (nav) nav.style.opacity = String(salida);
      if (burg) burg.style.opacity = String(salida);
    }

    if (piezas) animarApartados(reduce ? 1 : abre);
  }

  function ocultarCierre(activo) {
    root.classList.toggle("cerrado", !!activo);
    if (canvas) {
      canvas.style.opacity = activo ? "0" : canvas.style.opacity;
      canvas.style.visibility = activo ? "hidden" : "visible";
    }
    if (copy) {
      if (activo) copy.style.opacity = "0";
      copy.style.visibility = activo ? "hidden" : "visible";
    }
    if (interior) {
      if (activo) {
        interior.style.opacity = "0";
        interior.style.pointerEvents = "none";
      }
      interior.style.visibility = activo ? "hidden" : "visible";
    }
    if (cierre) cierre.style.opacity = activo ? "1" : cierre.style.opacity;
    var nav = doc.querySelector(".top");
    if (nav) {
      if (activo) nav.style.opacity = "0";
      nav.style.visibility = activo ? "hidden" : "visible";
    }
    if (burger) {
      if (activo) burger.style.opacity = "0";
      burger.style.visibility = activo ? "hidden" : "visible";
    }
  }

  function aplicar(el, opacity, transform) {
    el.style.opacity = String(opacity);
    el.style.transform = transform;
  }

  function animarApartados(t) {
    if (!mock || !piezas) return;
    var u = t;
    var mockT = expoOut(rango(u, 0, 0.22));
    aplicar(mock, mockT, "translate3d(0," + ((1 - mockT) * 18) + "%,0)");

    var i;
    for (i = 0; i < piezas.lado.length; i++) {
      var lt = expoOut(rango(u, 0.1 + i * 0.012, 0.24 + i * 0.012));
      aplicar(piezas.lado[i], lt, "translate3d(" + ((1 - lt) * -14) + "px,0,0)");
    }
    for (i = 0; i < piezas.kpis.length; i++) {
      var kt = expoOut(rango(u, 0.2 + i * 0.02, 0.36 + i * 0.02));
      aplicar(piezas.kpis[i], kt, "translate3d(0," + ((1 - kt) * 16) + "px,0)");
    }
    for (i = 0; i < piezas.barras.length; i++) {
      var bt = expoOut(rango(u, 0.3 + i * 0.018, 0.58 + i * 0.018));
      piezas.barras[i].style.opacity = "1";
      piezas.barras[i].style.transform = "scaleY(" + bt + ")";
    }
    for (i = 0; i < piezas.filas.length; i++) {
      var ft = expoOut(rango(u, 0.42 + i * 0.03, 0.6 + i * 0.03));
      aplicar(piezas.filas[i], ft, "translate3d(" + ((1 - ft) * 18) + "px,0,0)");
    }
    for (i = 0; i < piezas.pills.length; i++) {
      var pt = rango(u, 0.62 + i * 0.07, 0.74 + i * 0.07);
      piezas.pills[i].style.opacity = String(pt);
    }
  }

  function frame(now) {
    raf = 0;
    if (!visible && !reduce) return;
    if (!t0) t0 = now;
    progreso = reduce ? 0 : progresoScroll();
    dibujarPlaneta(now - t0, reduce ? 0 : progreso);
    if (!reduce) raf = requestAnimationFrame(frame);
  }

  function arrancar() {
    if (raf || reduce) {
      if (reduce) dibujarPlaneta(0, 0);
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function pausar() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      cachear();
      if (reduce) dibujarPlaneta(0, 0);
    }, 80);
  }

  function cerrarMenu(devolver) {
    if (!menuAbierto) return;
    menuAbierto = false;
    burger.classList.remove("on");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Abrir menú");
    menu.classList.remove("abierto");
    root.classList.remove("sin-scroll");
    if (devolver) burger.focus({ preventScroll: true });
  }

  function abrirMenu() {
    var caja = burger.getBoundingClientRect();
    menu.style.setProperty("--cx", caja.left + caja.width / 2 + "px");
    menu.style.setProperty("--cy", caja.top + caja.height / 2 + "px");
    menuAbierto = true;
    burger.classList.add("on");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Cerrar menú");
    menu.classList.add("abierto");
    root.classList.add("sin-scroll");
  }

  if (burger && menu) {
    burger.addEventListener("click", function () {
      if (menuAbierto) cerrarMenu(false);
      else abrirMenu();
    });
    addEventListener("keydown", function (e) {
      if (!menuAbierto) return;
      if (e.key === "Escape") cerrarMenu(true);
    });
    menu.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("a")) cerrarMenu(false);
    });
  }

  cachear();
  if (reduce) {
    if (interior) {
      interior.style.opacity = "1";
      interior.style.pointerEvents = "auto";
    }
    if (copy) copy.style.opacity = "1";
    animarApartados(1);
    dibujarPlaneta(0, 0);
  } else {
    animarApartados(0);
  }

  if (canvas && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      visible = !!(entries[0] && entries[0].isIntersecting);
      if (visible) arrancar();
      else pausar();
    }, { rootMargin: "80px" });
    io.observe(escena || canvas);
  } else {
    arrancar();
  }

  addEventListener("resize", onResize);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(cachear);
  addEventListener("load", cachear);
})();
