(function () {
  var sec = document.querySelector(".sec2");
  var canvas = sec && sec.querySelector(".sec2-canvas");
  if (!sec || !canvas) return;

  var ctx = canvas.getContext("2d");
  var cuenta = sec.querySelector(".sec2-cuenta");
  var texto = sec.querySelector(".sec2-texto");
  var reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cache = { top: 0, span: 1, w: 1, h: 1, dpr: 1 };
  var visible = false;
  var raf = 0;
  var fase = 0;
  var progreso = 0;
  var copias = [
    "El local solo alcanza a quien pasa por la acera.",
    "La vitrina se acerca y se vuelve la pantalla del negocio.",
    "La página queda lista y puede recibir una consulta."
  ];

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function suave(t) { return t * t * (3 - 2 * t); }

  function medir() {
    var top = 0;
    var el = sec;
    while (el) {
      top += el.offsetTop;
      el = el.offsetParent;
    }
    cache.top = top;
    cache.span = Math.max(1, sec.offsetHeight - innerHeight);
    cache.dpr = Math.min(2, window.devicePixelRatio || 1);
    cache.w = Math.max(1, canvas.clientWidth);
    cache.h = Math.max(1, canvas.clientHeight);
    canvas.width = Math.round(cache.w * cache.dpr);
    canvas.height = Math.round(cache.h * cache.dpr);
    ctx.setTransform(cache.dpr, 0, 0, cache.dpr, 0, 0);
  }

  function aplicarTexto(p) {
    var siguiente = p < 0.33 ? 1 : p < 0.68 ? 2 : 3;
    sec.style.setProperty("--p", p.toFixed(4));
    if (siguiente === fase) return;
    fase = siguiente;
    if (cuenta) cuenta.textContent = "0" + siguiente + " / 03";
    if (texto) texto.textContent = copias[siguiente - 1];
  }

  function quad(c, pts, fill) {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    c.lineTo(pts[2], pts[3]);
    c.lineTo(pts[4], pts[5]);
    c.lineTo(pts[6], pts[7]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }

  function dibujar(p, tiempo) {
    var w = cache.w;
    var h = cache.h;
    var movil = w < 700;
    var dolly = suave(clamp((p - 0.33) / 0.35, 0, 1));
    var endereza = suave(clamp((p - 0.42) / 0.26, 0, 1));
    var noche = ctx.createLinearGradient(0, 0, 0, h);
    noche.addColorStop(0, "#07090a");
    noche.addColorStop(0.55, "#0c100e");
    noche.addColorStop(1, "#090909");
    ctx.fillStyle = noche;
    ctx.fillRect(0, 0, w, h);

    var vpX = w * (movil ? 0.62 : 0.68);
    var vpY = h * 0.42;
    var suelo = h * 0.78;
    ctx.fillStyle = "#101311";
    ctx.beginPath();
    ctx.moveTo(0, suelo);
    ctx.lineTo(w, suelo - h * 0.04);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.fill();

    ctx.strokeStyle = "rgba(250,249,246,.08)";
    ctx.lineWidth = 1;
    for (var i = 0; i < 9; i++) {
      var t = i / 8;
      var y = lerp(suelo, h, t * t);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y - h * 0.03 * (1 - t));
      ctx.stroke();
    }
    for (var k = -4; k <= 6; k++) {
      ctx.beginPath();
      ctx.moveTo(vpX + k * 18, vpY);
      ctx.lineTo(w * 0.5 + k * w * 0.16, h);
      ctx.stroke();
    }

    var zoom = 1 + dolly * (movil ? 0.42 : 0.58);
    var baseX = movil ? w * 0.1 : w * 0.4;
    var baseY = movil ? h * 0.48 : h * 0.2;
    var bw = (movil ? w * 0.78 : w * 0.42) * zoom;
    var bh = (movil ? h * 0.32 : h * 0.5) * zoom;
    var depth = (1 - endereza) * (movil ? 34 : 78);
    var skew = (1 - endereza) * (movil ? 16 : 42);

    ctx.save();
    ctx.translate(baseX + dolly * w * 0.04, baseY - dolly * h * 0.03);

    quad(ctx, [bw, 8 - skew, bw + depth, -skew * 0.2, bw + depth * 0.72, bh + 18, bw, bh + skew * 0.2], "#0e1210");
    quad(ctx, [0, 16, bw, 16 - skew, bw, bh, 0, bh + skew * 0.25], "#171c19");
    quad(ctx, [-14, 0, bw + 8, -skew - 6, bw + depth * 0.2, 18 - skew, -22, 28], "#232a26");
    quad(ctx, [-8, 22, bw - 6, 22 - skew * 0.7, bw - 10, 40 - skew * 0.5, -12, 48], "#1a3d18");
    quad(ctx, [-18, 44, bw * 0.7, 44 - skew * 0.45, bw * 0.66, 62 - skew * 0.3, -22, 68], "#214d1c");

    var wx0 = bw * 0.08;
    var wy0 = bh * 0.28;
    var wx1 = bw * 0.62;
    var wy1 = bh * 0.86;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(wx0, wy0);
    ctx.lineTo(wx1, wy0 - skew * 0.22);
    ctx.lineTo(wx1 - depth * 0.04, wy1 - skew * 0.05);
    ctx.lineTo(wx0, wy1 + skew * 0.12);
    ctx.closePath();
    ctx.clip();
    var interior = ctx.createLinearGradient(wx0, wy0, wx1, wy1);
    interior.addColorStop(0, "#ffe2b0");
    interior.addColorStop(0.55, "#ffd89b");
    interior.addColorStop(1, "#c9843a");
    ctx.fillStyle = interior;
    ctx.fillRect(wx0 - 8, wy0 - 12, wx1 - wx0 + 20, wy1 - wy0 + 24);
    ctx.fillStyle = "rgba(72,36,12,.38)";
    for (var s = 0; s < 5; s++) {
      var sy = wy0 + 18 + s * ((wy1 - wy0) / 6);
      ctx.fillRect(wx0 + 12, sy, (wx1 - wx0) * 0.46, 7);
      ctx.fillStyle = "rgba(255,216,155,.35)";
      ctx.fillRect(wx0 + 16, sy - 10, 10, 10);
      ctx.fillStyle = "rgba(72,36,12,.38)";
    }
    ctx.fillStyle = "rgba(40,22,10,.35)";
    ctx.fillRect(wx1 - (wx1 - wx0) * 0.28, wy0, (wx1 - wx0) * 0.28, wy1 - wy0);
    var lamp = 0.78 + (reducido ? 0 : Math.sin(tiempo / 680) * 0.1);
    ctx.strokeStyle = "rgba(60,32,12,.7)";
    ctx.beginPath();
    ctx.moveTo(wx0 + (wx1 - wx0) * 0.62, wy0);
    ctx.lineTo(wx0 + (wx1 - wx0) * 0.62, wy0 + 26);
    ctx.moveTo(wx0 + (wx1 - wx0) * 0.8, wy0);
    ctx.lineTo(wx0 + (wx1 - wx0) * 0.8, wy0 + 34);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,236,196," + lamp.toFixed(3) + ")";
    ctx.beginPath();
    ctx.arc(wx0 + (wx1 - wx0) * 0.62, wy0 + 32, 8, 0, Math.PI * 2);
    ctx.arc(wx0 + (wx1 - wx0) * 0.8, wy0 + 40, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "#3a433c";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx0, wy0);
    ctx.lineTo(wx1, wy0 - skew * 0.22);
    ctx.lineTo(wx1 - depth * 0.04, wy1 - skew * 0.05);
    ctx.lineTo(wx0, wy1 + skew * 0.12);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = "rgba(155,214,127," + (0.2 + endereza * 0.65).toFixed(3) + ")";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    quad(ctx, [bw * 0.68, bh * 0.4, bw * 0.9, bh * 0.4 - skew * 0.12, bw * 0.9, bh * 0.9, bw * 0.68, bh * 0.92], "#101412");
    ctx.fillStyle = "#9BD67F";
    ctx.beginPath();
    ctx.arc(bw * 0.86, bh * 0.66, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255,216,155,.95)";
    ctx.font = "600 13px 'IBM Plex Mono', monospace";
    ctx.fillText("CASA ABIERTA", 16, 14);

    if (p > 0.52) {
      var marco = clamp((p - 0.52) / 0.16, 0, 1);
      ctx.globalAlpha = marco;
      ctx.fillStyle = "#111612";
      ctx.fillRect(wx0 - 8, wy0 - 28, wx1 - wx0 + 16, 24);
      ctx.fillStyle = "#9BD67F";
      ctx.beginPath();
      ctx.arc(wx0 + 6, wy0 - 16, 3, 0, Math.PI * 2);
      ctx.arc(wx0 + 16, wy0 - 16, 3, 0, Math.PI * 2);
      ctx.arc(wx0 + 26, wy0 - 16, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.restore();

    var haz = ctx.createRadialGradient(baseX + bw * 0.28, baseY + bh * 0.7, 10, baseX + bw * 0.2, suelo + 30, bw * 0.7);
    haz.addColorStop(0, "rgba(255,180,84,.28)");
    haz.addColorStop(1, "rgba(255,180,84,0)");
    ctx.fillStyle = haz;
    ctx.fillRect(0, suelo - 20, w, h - suelo + 20);

    if (p > 0.5) {
      var trazo = clamp((p - 0.5) / 0.18, 0, 1);
      ctx.strokeStyle = "rgba(85,178,55," + (0.35 + trazo * 0.5).toFixed(3) + ")";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(w * 0.18, h * 0.2);
      ctx.lineTo(w * 0.18 + (w * 0.64) * trazo, h * 0.2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(155,214,127,.7)";
      ctx.beginPath();
      ctx.moveTo(w * 0.18, h * 0.2);
      ctx.lineTo(w * 0.18, h * 0.2 + (h * 0.5) * trazo);
      ctx.stroke();
    }
  }

  function cuadro(ahora) {
    raf = 0;
    if (!visible) return;
    if (!reducido) {
      var p = clamp((scrollY - cache.top) / cache.span, 0, 1);
      progreso = p;
    }
    aplicarTexto(progreso);
    dibujar(progreso, ahora || 0);
    if (!reducido) raf = requestAnimationFrame(cuadro);
  }

  function arrancar() {
    if (!visible || raf) return;
    raf = requestAnimationFrame(cuadro);
  }

  function parar() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  if (reducido) {
    sec.classList.add("quieto");
    progreso = 1;
  }

  medir();
  addEventListener("load", function () { medir(); if (visible) dibujar(progreso, 0); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { medir(); });
  var espera = 0;
  addEventListener("resize", function () {
    clearTimeout(espera);
    espera = setTimeout(function () {
      medir();
      dibujar(progreso, 0);
    }, 120);
  }, { passive: true });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entradas) {
      visible = !!(entradas[0] && entradas[0].isIntersecting);
      if (visible) {
        if (reducido) {
          aplicarTexto(1);
          dibujar(1, 0);
        } else arrancar();
      } else parar();
    }, { threshold: 0 }).observe(sec);
  } else {
    visible = true;
    if (reducido) { aplicarTexto(1); dibujar(1, 0); }
    else arrancar();
  }
})();
