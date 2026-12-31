(function () {
  var doc = document;
  var root = doc.documentElement;
  var escena = doc.getElementById("escena");
  var pin = doc.getElementById("escenaPin");
  var canvas = doc.getElementById("globo");
  var copy = doc.getElementById("escenaCopy");
  var interior = doc.getElementById("interior");
  var cierre = doc.getElementById("cierre");
  var fig = interior ? interior.querySelector(".serv-fig") : null;
  var mock = interior ? interior.querySelector(".mock") : null;
  var burger = doc.getElementById("burger");
  var menu = doc.getElementById("menu");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var coarse = matchMedia("(pointer: coarse)").matches;
  var ctx = canvas && canvas.getContext ? canvas.getContext("2d", { alpha: false }) : null;

  var medidas = { top: 0, alto: 1, vista: 1, w: 1, h: 1, dpr: 1, hx: 0.68, hy: 0.52, hr: 180 };
  var progreso = 0;
  var visible = true;
  var raf = 0;
  var t0 = 0;
  var menuAbierto = false;
  var resizeTimer = 0;
  var piezas = null;
  var particulas = [];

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
  function azar(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function cachear() {
    medidas.vista = window.innerHeight || 1;
    medidas.w = pin ? pin.clientWidth : window.innerWidth;
    medidas.h = pin ? pin.clientHeight : medidas.vista;
    medidas.top = escena ? escena.offsetTop : 0;
    medidas.alto = escena ? Math.max(1, escena.offsetHeight - medidas.vista) : 1;
    var movil = medidas.w < 700 || coarse;
    medidas.dpr = Math.min(window.devicePixelRatio || 1, movil ? 1.5 : 2);
    if (canvas && ctx) {
      var cssW = canvas.clientWidth || medidas.w;
      var cssH = canvas.clientHeight || medidas.h;
      medidas.w = cssW;
      medidas.h = cssH;
      canvas.width = Math.max(1, Math.round(cssW * medidas.dpr));
      canvas.height = Math.max(1, Math.round(cssH * medidas.dpr));
      var escalaX = canvas.width / cssW;
      var escalaY = canvas.height / cssH;
      var escala = Math.min(escalaX, escalaY);
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
    }
    if (fig && pin) {
      var caja = fig.getBoundingClientRect();
      var base = pin.getBoundingClientRect();
      medidas.hx = caja.left - base.left + caja.width * 0.5;
      medidas.hy = caja.top - base.top + caja.height * 0.48;
      medidas.hr = Math.max(caja.width, caja.height) * 0.62;
    } else {
      medidas.hx = medidas.w * (movil ? 0.5 : 0.68);
      medidas.hy = medidas.h * (movil ? 0.66 : 0.52);
      medidas.hr = Math.min(medidas.w, medidas.h) * 0.34;
    }
    sembrar();
    recogerPiezas();
  }

  function sembrar() {
    var n = medidas.w < 700 ? 16 : 36;
    var i;
    particulas = [];
    for (i = 0; i < n; i++) {
      particulas.push({
        x: azar(i + 1) * 2 - 1,
        y: azar(i + 8) * 2 - 1,
        z: azar(i + 17),
        s: 0.55 + azar(i + 29) * 0.9
      });
    }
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

  function profundidad(puntos) {
    var i;
    var suma = 0;
    var n = 0;
    for (i = 0; i < puntos.length; i++) {
      if (!puntos[i]) continue;
      suma += puntos[i].z;
      n++;
    }
    return n ? suma / n : 0;
  }

  function puntosOrbita(radio, incl, nodo, giro, tilt, cx, cy, focal, cam, radioPx, lado) {
    var pasos = medidas.w < 700 ? 84 : 128;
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

  function puntoMalla(p, cx, cy, focal, cam, continuo) {
    if (cam - p.z < 0.14) return null;
    if (!continuo && p.z < 0.02) return null;
    return proyectar(p, cx, cy, focal, cam);
  }

  function alfaTope(y, alpha) {
    if (!medidas.tope || y >= 96) return alpha;
    return Math.min(alpha, 0.25);
  }

  function trazarCurvaTope(puntos, rgb, alpha, grosor) {
    var i;
    for (i = 1; i < puntos.length; i++) {
      var a = puntos[i - 1];
      var b = puntos[i];
      if (!a || !b) continue;
      var alfa = alfaTope((a.y + b.y) * 0.5, alpha);
      if (alfa <= 0.01) continue;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = "rgba(" + rgb + "," + alfa + ")";
      ctx.lineWidth = grosor;
      ctx.lineCap = "round";
      ctx.stroke();
    }
  }

  function dibujarMeridianos(giro, tilt, cx, cy, focal, cam, alpha, escala, grosor, tono, continuo, tope) {
    var m;
    var k;
    var radio = escala || 1;
    var trazo = grosor || 1;
    var rgb = tono || "155,214,127";
    var pasosMer = continuo ? 72 : 36;
    var pasosPar = continuo ? 96 : 48;
    var alfaAtras = continuo ? alpha * 0.38 : alpha;
    for (m = 0; m < 10; m++) {
      var lon = (m / 10) * Math.PI * 2;
      var pts = [];
      var ptsAtras = [];
      for (k = 0; k <= pasosMer; k++) {
        var lat = -Math.PI / 2 + (k / pasosMer) * Math.PI;
        var p = rotar(Math.cos(lat) * Math.cos(lon) * radio, Math.sin(lat) * radio, Math.cos(lat) * Math.sin(lon) * radio, giro, tilt);
        var q = puntoMalla(p, cx, cy, focal, cam, continuo);
          pts.push(q);
        if (continuo) ptsAtras.push(null);
      }
      if (tope) trazarCurvaTope(pts, rgb, alpha, trazo);
      else trazarCurva(pts, "rgba(" + rgb + "," + alpha + ")", trazo);
    }
    for (m = 1; m < 7; m++) {
      var lat2 = -Math.PI / 2 + (m / 7) * Math.PI;
      var pts2 = [];
      var pts2Atras = [];
      for (k = 0; k <= pasosPar; k++) {
        var lon2 = (k / pasosPar) * Math.PI * 2;
        var p2 = rotar(Math.cos(lat2) * Math.cos(lon2) * radio, Math.sin(lat2) * radio, Math.cos(lat2) * Math.sin(lon2) * radio, giro, tilt);
        var q2 = puntoMalla(p2, cx, cy, focal, cam, continuo);
          pts2.push(q2);
        if (continuo) pts2Atras.push(null);
      }
      if (tope) trazarCurvaTope(pts2, rgb, alpha, trazo);
      else trazarCurva(pts2, "rgba(" + rgb + "," + alpha + ")", trazo);
    }
  }

  function trazarOrbita(puntos, color, grosor) {
    var m = /rgba\((\d+),(\d+),(\d+),([0-9.]+)\)/.exec(color);
    if (!m) {
      trazarCurva(puntos, color, grosor);
      return;
    }
    var i;
    var base = parseFloat(m[4]);
    for (i = 1; i < puntos.length; i++) {
      var a = puntos[i - 1];
      var b = puntos[i];
      if (!a || !b) continue;
      var y = (a.y + b.y) * 0.5;
      var alfa = base;
      alfa = alfaTope(y, base);
      if (alfa <= 0.01) continue;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = "rgba(" + m[1] + "," + m[2] + "," + m[3] + "," + alfa + ")";
      ctx.lineWidth = grosor;
      ctx.lineCap = "round";
      ctx.stroke();
    }
  }

  function destinoBarra() {
    if (!interior || !pin) return;
    var graf = interior.querySelector(".s-graf");
    var barra = interior.querySelector(".s-graf i:nth-child(7)");
    if (!graf || !barra) return;
    var base = pin.getBoundingClientRect();
    var caja = graf.getBoundingClientRect();
    var marca = barra.getBoundingClientRect();
    if (caja.width < 2) return;
    medidas.hx = marca.left - base.left + marca.width * 0.5;
    medidas.hy = caja.top - base.top + caja.height * 0.58;
    medidas.hr = Math.max(marca.width * 2.4, 28);
  }

  function dibujarParticulas(tiempo, avance, alpha, cx, cy) {
    if (alpha <= 0.01) return;
    var i;
    var w = medidas.w;
    var h = medidas.h;
    var vel = 0.00018 + avance * 0.00115;
    for (i = 0; i < particulas.length; i++) {
      var pt = particulas[i];
      var z = (pt.z + tiempo * vel * pt.s) % 1;
      var cerca = 0.18 + z * 0.82;
      var px = cx + pt.x * w * 0.62 * cerca;
      var py = cy + pt.y * h * 0.62 * cerca;
      var r = (0.9 + z * 2.1) * pt.s;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(155,214,127," + (alpha * (0.22 + z * 0.5)) + ")";
      ctx.fill();
    }
  }

  function dibujarAtmosfera(cx, cy, radio, cruce, alpha) {
    if (alpha <= 0.01) return;
    var w = medidas.w;
    var h = medidas.h;
    var x = lerp(cx - radio * 0.2, w * 0.82, cruce);
    var y = lerp(cy - radio * 0.15, h * 0.28, cruce);
    var g = ctx.createRadialGradient(x, y, radio * 0.08, x, y, radio * (1.15 + cruce * 1.4));
    g.addColorStop(0, "rgba(155,214,127," + (0.34 * alpha) + ")");
    g.addColorStop(0.38, "rgba(85,178,55," + (0.12 * alpha) + ")");
    g.addColorStop(1, "rgba(9,9,9,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.beginPath();
    ctx.arc(cx, cy, radio * (1.02 + cruce * 0.35), -0.9 + cruce * 1.6, 1.15 + cruce * 1.6);
    ctx.strokeStyle = "rgba(155,214,127," + (0.55 * alpha) + ")";
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }

  function dibujarNucleo(cx, cy, radio, alpha) {
    if (alpha <= 0.01 || radio <= 1) return;
    var g = ctx.createRadialGradient(cx, cy, radio * 0.08, cx, cy, radio);
    g.addColorStop(0, "rgba(85,178,55," + (0.55 * alpha) + ")");
    g.addColorStop(0.42, "rgba(25,81,10," + (0.28 * alpha) + ")");
    g.addColorStop(1, "rgba(9,9,9,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, radio, 0, Math.PI * 2);
    ctx.fill();
  }

  function estiloOrbita(pts, atras, fade) {
    var z = (profundidad(pts) + 1) * 0.5;
    var grosor = atras ? lerp(0.7, 1.15, z) : lerp(1.35, 2.25, z);
    var alpha = (atras ? lerp(0.16, 0.36, z) : lerp(0.58, 0.94, z)) * fade;
    var tono = atras ? "85,178,55" : "155,214,127";
    return { grosor: grosor, color: "rgba(" + tono + "," + alpha + ")" };
  }

  function dibujarPlaneta(tiempo, p) {
    if (!ctx) return;
    var w = medidas.w;
    var h = medidas.h;
    var inm = expoOut(rango(p, 0.06, 0.34));
    var velo = rango(p, 0.32, 0.4);
    var dentro = rango(p, 0.36, 0.52);
    var salidaOrbita = expoOut(rango(p, 0.46, 0.53));
    var nucleoT = rango(p, 0.46, 0.66);
    var abre = rango(p, 0.48, 0.74);
    var negro = rango(p, 0.86, 0.96);
    var cerrado = !reduce && p >= 0.96;
    medidas.tope = p > 0.16;
    var giro = reduce ? 0.7 : tiempo * 0.00042;
    var tilt = 0.42;
    var movil = w < 700;
    var lado = Math.min(w, h);
    var radioPx = lado * (movil ? 0.33 : 0.29);
    var cam = lerp(3.15, 1.22, inm);
    var focal = radioPx * 3.15;
    var cx = movil ? w * 0.5 : w * 0.68;
    var cy = movil ? lerp(h * 0.36, h * 0.5, inm) : h * 0.38;
    var i;
    var orbitas = [
      { r: 1.22, incl: 1.18, nodo: 0.15 },
      { r: 1.36, incl: 0.62, nodo: 1.05 },
      { r: 1.5, incl: 1.42, nodo: 2.1 },
      { r: 1.64, incl: 0.28, nodo: 0.55 },
      { r: 1.8, incl: 0.98, nodo: 2.7 },
      { r: 1.96, incl: 1.55, nodo: 1.6 }
    ];

    ctx.fillStyle = cerrado ? "#000000" : "#090909";
    ctx.fillRect(0, 0, w, h);
    if (cerrado) {
      ocultarCierre(true);
      return;
    }
    ocultarCierre(false);

    var radioVista = radioPx * (3.15 / Math.max(cam, 1.22));
    var fadeOrbita = (1 - salidaOrbita) * (1 - expoOut(negro));
    var abreMer = expoOut(rango(p, 0.2, 0.5));

    if (fadeOrbita > 0.01 && dentro < 1) {
      var escalaSalida = 1 + salidaOrbita * 1.85;
      for (i = 0; i < orbitas.length; i++) {
        var o = orbitas[i];
        var atrasPts = puntosOrbita(o.r * escalaSalida, o.incl, o.nodo, giro, tilt, cx, cy, focal, cam, radioVista, "atras");
        var atrasEst = estiloOrbita(atrasPts, true, fadeOrbita * (1 - dentro * 0.35));
        if (movil && inm > 0.2) atrasEst.color = "rgba(85,178,55,0)";
        trazarOrbita(atrasPts, atrasEst.color, atrasEst.grosor);
      }
    }

    if (dentro < 1) {
      var cuerpo = 1 - dentro;
      ctx.globalAlpha = cuerpo;
      var g = ctx.createRadialGradient(cx - radioVista * 0.38, cy - radioVista * 0.42, radioVista * 0.05, cx, cy, radioVista);
      g.addColorStop(0, "#2f7a22");
      g.addColorStop(0.28, "#164612");
      g.addColorStop(0.62, "#0a1a0a");
      g.addColorStop(1, "#030503");
      ctx.beginPath();
      ctx.arc(cx, cy, radioVista, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radioVista, 0, Math.PI * 2);
      ctx.clip();
      var sombra = ctx.createRadialGradient(cx - radioVista * 0.42, cy - radioVista * 0.46, radioVista * 0.08, cx + radioVista * 0.28, cy + radioVista * 0.34, radioVista * 1.18);
      sombra.addColorStop(0, "rgba(0,0,0,0)");
      sombra.addColorStop(0.42, "rgba(0,0,0,0.12)");
      sombra.addColorStop(0.72, "rgba(0,0,0,0.62)");
      sombra.addColorStop(1, "rgba(0,0,0,0.94)");
      ctx.fillStyle = sombra;
      ctx.fillRect(cx - radioVista, cy - radioVista, radioVista * 2, radioVista * 2);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cy, radioVista, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(155,214,127,0.92)";
      ctx.lineWidth = 2.1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, radioVista + 5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(155,214,127,0.22)";
      ctx.lineWidth = 7;
      ctx.stroke();

      dibujarMeridianos(giro, tilt, cx, cy, focal, cam, 0.3 * cuerpo, 1);
      ctx.globalAlpha = 1;

      if (fadeOrbita > 0.01) {
        var escalaFrente = 1 + salidaOrbita * 1.85;
        for (i = 0; i < orbitas.length; i++) {
          var o2 = orbitas[i];
          var frentePts = puntosOrbita(o2.r * escalaFrente, o2.incl, o2.nodo, giro, tilt, cx, cy, focal, cam, radioVista, "delante");
          var frenteEst = estiloOrbita(frentePts, false, fadeOrbita);
          if (movil && inm > 0.2) frenteEst.color = "rgba(155,214,127,0)";
          trazarOrbita(frentePts, frenteEst.color, frenteEst.grosor);
        }
      }
    }

    if (inm > 0.02 && nucleoT < 1) {
      var capa = (1 - nucleoT) * (1 - expoOut(salidaOrbita)) * (1 - expoOut(negro));
      if (abreMer > 0 && !movil) {
        ctx.globalAlpha = capa;
        dibujarMeridianos(giro + abreMer * 0.35, tilt, w * 0.5, h * 0.5, focal * (1.1 + abreMer), 1.55, 0.42 * capa, 1.2 + abreMer * 1.7, 1, "155,214,127", false, true);
        ctx.globalAlpha = 1;
      }
      dibujarParticulas(tiempo, inm, 1 * capa, w * 0.5, movil ? h * 0.5 : h * 0.48);
      dibujarAtmosfera(cx, cy, radioVista, rango(p, 0.18, 0.48), capa);
    }

    if (velo > 0 && nucleoT < 0.85) {
      ctx.fillStyle = "rgba(7,16,9," + (velo * 0.72 * (1 - nucleoT)) + ")";
      ctx.fillRect(0, 0, w, h);
    }

    if (movil && inm > 0.2 && nucleoT < 1) {
      var capaMovil = (1 - nucleoT) * (1 - expoOut(salidaOrbita)) * (1 - expoOut(negro));
      var fondo = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.04, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.62);
      fondo.addColorStop(0, "rgba(12,38,14," + (0.72 * capaMovil) + ")");
      fondo.addColorStop(0.55, "rgba(9,26,12," + (0.62 * capaMovil) + ")");
      fondo.addColorStop(1, "rgba(8,18,10," + (0.5 * capaMovil) + ")");
      ctx.fillStyle = fondo;
      ctx.fillRect(0, 0, w, h);
      dibujarAtmosfera(cx, cy, Math.max(radioVista, h * 0.42), rango(p, 0.18, 0.48), capaMovil * 0.85);
      if (abreMer > 0) {
        var acerca = expoOut(rango(p, 0.08, 0.4));
        dibujarMeridianos(giro + abreMer * 0.35, tilt, w * 0.5, h * 0.5, focal * (1.02 + acerca * 0.35), lerp(3.15, 2.55, acerca), 0.9 * capaMovil, lerp(1.02, 1.8, acerca), 1.8, "155,214,127", true, true);
      }
      dibujarParticulas(tiempo, inm, capaMovil, w * 0.5, h * 0.5);
    }

    if (dentro > 0.2 && fadeOrbita > 0.01) {
      var paso = dentro;
      for (i = 0; i < orbitas.length; i++) {
        var o3 = orbitas[i];
        var escalaInt = (1.55 + paso * 2.2) * (1 + salidaOrbita * 1.7);
        var intPts = puntosOrbita(o3.r * escalaInt, o3.incl, o3.nodo + paso * 0.8, giro + paso * 0.35, tilt, w * 0.5, h * 0.5, focal * (0.92 + paso), 2.02, 0, "todo");
        var intEst = estiloOrbita(intPts, i % 2 === 0, fadeOrbita * (1 - nucleoT));
        if (movil) {
          intEst.color = "rgba(155,214,127,0)";
        }
        trazarOrbita(intPts, intEst.color, intEst.grosor);
      }
    }

    if (!cerrado) {
      var veloTop = ctx.createLinearGradient(0, 0, 0, 112);
      veloTop.addColorStop(0, "rgba(9,9,9,0.94)");
      veloTop.addColorStop(0.72, "rgba(9,9,9,0.78)");
      veloTop.addColorStop(1, "rgba(9,9,9,0)");
      ctx.fillStyle = veloTop;
      ctx.fillRect(0, 0, w, 112);
    }

    if (nucleoT > 0 && nucleoT < 1) {
      destinoBarra();
      var escalaN = lerp(1, 0.35, nucleoT);
      var nx = lerp(w * 0.5, medidas.hx, nucleoT);
      var ny = lerp(h * 0.48, medidas.hy, nucleoT);
      var nr = lerp(lado * 0.46, medidas.hr, nucleoT) * escalaN;
      var funde = 1 - rango(nucleoT, 0.78, 1);
      dibujarNucleo(nx, ny, nr, (0.95 - nucleoT * 0.2) * funde * (1 - expoOut(negro)));
    }

    if (reduce) {
      if (copy) {
        copy.style.opacity = "1";
        copy.style.transform = "none";
      }
      if (interior) {
        interior.style.opacity = "1";
        interior.style.pointerEvents = "auto";
      }
      if (piezas) animarApartados(1);
      return;
    }

    if (copy) {
      var copyOut = rango(p, 0.14, 0.34);
      copy.style.opacity = String(1 - expoOut(copyOut));
      copy.style.transform = "translate3d(0," + (-copyOut * 28) + "px,0)";
    }
    var salida = 1 - expoOut(negro);
    if (interior) {
      var entra = rango(p, 0.48, 0.6);
      var suave = entra * entra * (3 - 2 * entra);
      interior.style.opacity = String(suave * salida);
      interior.style.pointerEvents = p > 0.6 && negro < 0.4 ? "auto" : "none";
    }
    if (canvas) canvas.style.opacity = String(salida);
    if (cierre) cierre.style.opacity = String(expoOut(negro));
    var nav = doc.querySelector(".top");
    var burg = burger;
    if (nav) nav.style.opacity = String(salida);
    if (burg) burg.style.opacity = String(salida);

    if (piezas) animarApartados(abre);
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
    aplicar(mock, Math.max(mockT, u > 0 ? 0.2 : 0), "translate3d(0," + ((1 - mockT) * 18) + "%,0)");

    var i;
    for (i = 0; i < piezas.lado.length; i++) {
      var lt = expoOut(rango(u, i * 0.012, 0.22 + i * 0.012));
      aplicar(piezas.lado[i], Math.max(lt, u > 0 ? 0.35 : 0), "translate3d(" + ((1 - lt) * -14) + "px,0,0)");
    }
    for (i = 0; i < piezas.kpis.length; i++) {
      var kt = expoOut(rango(u, i * 0.02, 0.26 + i * 0.02));
      aplicar(piezas.kpis[i], Math.max(kt, u > 0 ? 0.4 : 0), "translate3d(0," + ((1 - kt) * 16) + "px,0)");
    }
    for (i = 0; i < piezas.barras.length; i++) {
      var bt = expoOut(rango(u, i * 0.018, 0.4 + i * 0.018));
      piezas.barras[i].style.opacity = "1";
      piezas.barras[i].style.transform = "scaleY(" + (0.1 + bt * 0.9) + ")";
    }
    for (i = 0; i < piezas.filas.length; i++) {
      var ft = expoOut(rango(u, 0.02 + i * 0.03, 0.28 + i * 0.03));
      aplicar(piezas.filas[i], Math.max(ft, u > 0 ? 0.35 : 0), "translate3d(" + ((1 - ft) * 18) + "px,0,0)");
    }
    for (i = 0; i < piezas.pills.length; i++) {
      var pt = rango(u, 0.55 + i * 0.08, 0.7 + i * 0.08);
      piezas.pills[i].style.opacity = String(pt);
    }
    if (piezas.barras.length > 6) {
      var brillo = rango(u, 0.28, 0.62);
      piezas.barras[6].style.boxShadow = brillo > 0.01 ? "0 0 " + Math.round(8 + brillo * 22) + "px rgba(155,214,127," + (0.25 + brillo * 0.6) + ")" : "none";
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
