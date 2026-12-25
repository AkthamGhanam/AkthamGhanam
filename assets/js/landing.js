(function () {
  var raiz = document.documentElement;
  var reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tactil = matchMedia("(pointer: coarse)").matches;

  function qs(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function qsa(sel, ctx) {
    return [].slice.call((ctx || document).querySelectorAll(sel));
  }
  function clamp(n, a, b) {
    return n < a ? a : n > b ? b : n;
  }
  function absTop(el) {
    var t = 0;
    while (el) {
      t += el.offsetTop;
      el = el.offsetParent;
    }
    return t;
  }

  qsa(".faq-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var faq = btn.closest(".faq");
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      var abierto = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", abierto ? "false" : "true");
      if (faq) faq.classList.toggle("abierta", !abierto);
      if (panel) {
        panel.setAttribute("aria-hidden", abierto ? "true" : "false");
        if ("inert" in panel) panel.inert = abierto;
      }
    });
  });

  qsa(".faq").forEach(function (faq) {
    var btn = qs(".faq-btn", faq);
    var panel = btn ? document.getElementById(btn.getAttribute("aria-controls")) : null;
    var abierto = btn && btn.getAttribute("aria-expanded") === "true";
    faq.classList.toggle("abierta", !!abierto);
    if (panel) {
      panel.setAttribute("aria-hidden", abierto ? "false" : "true");
      if ("inert" in panel) panel.inert = !abierto;
    }
  });

  var burger = qs("#burger");
  var menu = qs("#menu");
  var abiertoMenu = false;

  function cerrarMenu(devolverFoco) {
    if (!abiertoMenu) return;
    abiertoMenu = false;
    if (burger) {
      burger.classList.remove("on");
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Abrir menú");
    }
    if (menu) menu.classList.remove("abierto");
    raiz.classList.remove("sin-scroll");
    if (devolverFoco && burger) burger.focus({ preventScroll: true });
  }

  if (burger && menu) {
    burger.addEventListener("click", function () {
      if (abiertoMenu) {
        cerrarMenu();
        return;
      }
      var caja = burger.getBoundingClientRect();
      menu.style.setProperty("--cx", caja.left + caja.width / 2 + "px");
      menu.style.setProperty("--cy", caja.top + caja.height / 2 + "px");
      abiertoMenu = true;
      burger.classList.add("on");
      burger.setAttribute("aria-expanded", "true");
      burger.setAttribute("aria-label", "Cerrar menú");
      menu.classList.add("abierto");
      raiz.classList.add("sin-scroll");
    });
    addEventListener("keydown", function (e) {
      if (!abiertoMenu) return;
      if (e.key === "Escape") {
        cerrarMenu(true);
        return;
      }
      if (e.key !== "Tab") return;
      var foco = [burger].concat(qsa("a", menu));
      var i = foco.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        foco[foco.length - 1].focus();
      } else if (!e.shiftKey && (i < 0 || i === foco.length - 1)) {
        e.preventDefault();
        foco[i < 0 ? 1 : 0].focus();
      }
    });
    matchMedia("(min-width:901px)").addEventListener("change", function (e) {
      if (e.matches) cerrarMenu();
    });
  }

  var cache = {
    vh: 0,
    vw: 0,
    heroH: 0,
    escenas: []
  };
  var cola = false;
  var resizeT = 0;

  function medir() {
    cache.vh = innerHeight;
    cache.vw = innerWidth;
    var hero = qs(".hero");
    cache.heroH = hero ? hero.offsetHeight : cache.vh;
    cache.escenas = qsa("[data-escena]").map(function (el) {
      var alto = el.offsetHeight;
      var pin = qs(".escena-pin", el) || el;
      return {
        el: el,
        tipo: el.getAttribute("data-escena"),
        top: absTop(el),
        height: alto,
        span: Math.max(1, alto - pin.offsetHeight),
        items: qsa("[data-paso]", el),
        vivos: qsa("[data-vivo]", el),
        cuenta: qs("[data-cuenta]", el),
        barra: qs("[data-barra]", el),
        excel: qs("[data-excel]", el),
        sistema: qs("[data-sistema]", el),
        fondo: qs("[data-capa-fondo]", el),
        frente: qs("[data-capa-frente]", el),
        indice: -1
      };
    });
  }

  function activar(escena, i) {
    if (escena.indice === i) return;
    escena.indice = i;
    escena.items.forEach(function (item, n) {
      var on = n === i;
      item.classList.toggle("activo", on);
      if (item.hasAttribute("aria-selected")) item.setAttribute("aria-selected", on ? "true" : "false");
    });
    escena.vivos.forEach(function (item) {
      var n = Number(item.getAttribute("data-vivo"));
      item.classList.toggle("activo", n === i);
    });
    if (escena.cuenta) {
      var total = escena.items.length || escena.vivos.length || 1;
      var actual = String(i + 1).padStart(2, "0");
      var max = String(total).padStart(2, "0");
      escena.cuenta.textContent = actual + " / " + max;
    }
  }

  function pintar() {
    cola = false;
    var y = scrollY;
    var vh = cache.vh;
    var heroP = clamp(y / Math.max(1, cache.heroH), 0, 1);
    var fondo = qs("#heroBg");
    var capaA = qs("[data-parallax='a']");
    var capaB = qs("[data-parallax='b']");
    if (!reducido) {
      if (fondo) fondo.style.transform = "translate3d(0," + (heroP * 28).toFixed(2) + "px,0)";
      if (capaA) capaA.style.transform = "translate3d(0," + (heroP * 18).toFixed(2) + "px,0) scale(" + (1 - heroP * 0.04).toFixed(3) + ")";
      if (capaB) capaB.style.transform = "translate3d(0," + (heroP * -14).toFixed(2) + "px,0)";
    }

    cache.escenas.forEach(function (escena) {
      if (y + vh < escena.top - 120 || y > escena.top + escena.height + 120) return;
      var p = clamp((y - escena.top) / escena.span, 0, 1);
      escena.el.style.setProperty("--p", p.toFixed(4));
      if (escena.barra) escena.barra.style.transform = "scaleX(" + p.toFixed(4) + ")";
      if (escena.fondo) escena.fondo.style.transform = "translate3d(0," + (p * 24).toFixed(2) + "px,0)";
      if (escena.frente) escena.frente.style.transform = "translate3d(0," + (p * -16).toFixed(2) + "px,0)";
      if (escena.excel) {
        escena.excel.style.opacity = String(1 - p);
        escena.excel.style.transform = "translate3d(" + (-p * 28).toFixed(2) + "px,0,0) scale(" + (1 - p * 0.06).toFixed(3) + ")";
      }
      if (escena.sistema) {
        escena.sistema.style.opacity = String(p);
        escena.sistema.style.transform = "translate3d(" + ((1 - p) * 28).toFixed(2) + "px,0,0) scale(" + (0.94 + p * 0.06).toFixed(3) + ")";
      }
      var n = escena.items.length || escena.vivos.length;
      if (n) activar(escena, Math.min(n - 1, Math.floor(p * n)));
    });
  }

  function pedirCuadro() {
    if (cola) return;
    cola = true;
    requestAnimationFrame(pintar);
  }

  function remedir() {
    medir();
    pedirCuadro();
  }

  function irAPaso(escenaEl, i) {
    var escena = cache.escenas.filter(function (e) { return e.el === escenaEl; })[0];
    if (!escena) return;
    var n = escena.items.length || 1;
    var dest = escena.top + ((i + 0.35) / n) * escena.span;
    scrollTo({ top: dest, behavior: reducido ? "auto" : "smooth" });
  }

  qsa("[data-escena]").forEach(function (escena) {
    qsa("[data-paso]", escena).forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        irAPaso(escena, i);
      });
      btn.addEventListener("keydown", function (e) {
        var items = qsa("[data-paso]", escena);
        var next = i;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = Math.min(items.length - 1, i + 1);
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = Math.max(0, i - 1);
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = items.length - 1;
        else return;
        e.preventDefault();
        items[next].focus();
        irAPaso(escena, next);
      });
    });
  });

  qsa('a[href^="#"]').forEach(function (enlace) {
    enlace.addEventListener("click", function (e) {
      var id = enlace.getAttribute("href");
      var dest = id && id.length > 1 ? qs(id) : null;
      if (!dest) return;
      e.preventDefault();
      cerrarMenu();
      var escena = cache.escenas.filter(function (s) { return s.el === dest || s.el.contains(dest); })[0];
      var top = dest.id === "inicio" ? 0 : (escena ? escena.top : absTop(dest));
      scrollTo({ top: top, behavior: reducido ? "auto" : "smooth" });
      if (!dest.hasAttribute("tabindex")) dest.setAttribute("tabindex", "-1");
      dest.focus({ preventScroll: true });
    });
  });

  if (reducido) {
    raiz.classList.add("rm");
    qsa("[data-reveal]").forEach(function (el) { el.classList.add("visto"); });
  } else {
    addEventListener("scroll", pedirCuadro, { passive: true });
    addEventListener("resize", function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(remedir, 120);
    }, { passive: true });
    addEventListener("load", remedir);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remedir);
    remedir();
    requestAnimationFrame(function () {
      raiz.classList.add("listo");
    });
  }

  if (tactil) raiz.classList.add("tactil");
})();
