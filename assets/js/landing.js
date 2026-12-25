(function () {
  var raiz = document.documentElement;
  var reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tactil = matchMedia("(pointer: coarse)").matches;
  var fino = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var lenis = null;

  function qs(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function qsa(sel, ctx) {
    return [].slice.call((ctx || document).querySelectorAll(sel));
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
    if (lenis) lenis.start();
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
      if (lenis) lenis.stop();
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

  qsa('a[href^="#"]').forEach(function (enlace) {
    enlace.addEventListener("click", function (e) {
      var id = enlace.getAttribute("href");
      var dest = id && id.length > 1 ? qs(id) : null;
      if (!dest) return;
      e.preventDefault();
      cerrarMenu();
      var top = dest.id === "inicio" ? 0 : Math.max(0, dest.getBoundingClientRect().top + scrollY);
      if (lenis) lenis.scrollTo(top, { duration: 1.2 });
      else scrollTo({ top: top, behavior: reducido ? "auto" : "smooth" });
      if (!dest.hasAttribute("tabindex")) dest.setAttribute("tabindex", "-1");
      dest.focus({ preventScroll: true });
    });
  });

  if (!reducido) {
    var revelar = qsa("[data-reveal]");
    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
          if (!entrada.isIntersecting) return;
          entrada.target.classList.add("visto");
          obs.unobserve(entrada.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
      revelar.forEach(function (el) { obs.observe(el); });
    } else {
      revelar.forEach(function (el) { el.classList.add("visto"); });
    }

    var fondo = qs("#heroBg");
    var capaA = qs("[data-parallax='a']");
    var capaB = qs("[data-parallax='b']");
    var ticking = false;
    function profundidad() {
      ticking = false;
      var y = Math.max(0, Math.min(scrollY, innerHeight));
      if (fondo) fondo.style.transform = "translate3d(0," + (y * 0.12).toFixed(2) + "px,0)";
      if (capaA) capaA.style.transform = "translate3d(0," + (y * 0.06).toFixed(2) + "px,0)";
      if (capaB) capaB.style.transform = "translate3d(0," + (y * -0.04).toFixed(2) + "px,0)";
    }
    addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(profundidad);
    }, { passive: true });
    profundidad();

    if (fino && qs(".hero")) {
      qs(".hero").addEventListener("mousemove", function (e) {
        var x = (e.clientX / innerWidth - 0.5) * 12;
        var y = (e.clientY / innerHeight - 0.5) * 8;
        if (capaA) capaA.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0)";
      });
    }
  } else {
    qsa("[data-reveal]").forEach(function (el) { el.classList.add("visto"); });
  }

  if (window.Lenis && !reducido && !tactil) {
    try {
      lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 0.95 });
      function raf(t) {
        lenis.raf(t);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    } catch (err) {
      lenis = null;
    }
  }
})();
