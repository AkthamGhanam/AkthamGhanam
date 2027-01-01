(function () {
  var raiz = document.documentElement;
  raiz.classList.add("js");

  var reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var burger = document.getElementById("burger");
  var menu = document.getElementById("menu");
  var abierto = false;

  function cerrarMenu(devolver) {
    if (!abierto) return;
    abierto = false;
    if (burger) {
      burger.classList.remove("on");
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Abrir menú");
    }
    if (menu) menu.classList.remove("abierto");
    raiz.classList.remove("sin-scroll");
    if (devolver && burger) burger.focus({ preventScroll: true });
  }

  if (burger && menu) {
    burger.addEventListener("click", function () {
      if (abierto) {
        cerrarMenu();
        return;
      }
      var caja = burger.getBoundingClientRect();
      menu.style.setProperty("--cx", caja.left + caja.width / 2 + "px");
      menu.style.setProperty("--cy", caja.top + caja.height / 2 + "px");
      abierto = true;
      burger.classList.add("on");
      burger.setAttribute("aria-expanded", "true");
      burger.setAttribute("aria-label", "Cerrar menú");
      menu.classList.add("abierto");
      raiz.classList.add("sin-scroll");
    });
    addEventListener("keydown", function (e) {
      if (!abierto) return;
      if (e.key === "Escape") {
        cerrarMenu(true);
        return;
      }
      if (e.key !== "Tab") return;
      var foco = [burger].concat(Array.prototype.slice.call(menu.querySelectorAll("a")));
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
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        cerrarMenu();
      });
    });
  }

  var faqs = Array.prototype.slice.call(document.querySelectorAll(".faq"));
  function cerrarFaq(item) {
    item.classList.remove("abierta");
    var btn = item.querySelector(".faq-btn");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }
  function abrirFaq(item) {
    item.classList.add("abierta");
    var btn = item.querySelector(".faq-btn");
    if (btn) btn.setAttribute("aria-expanded", "true");
  }
  faqs.forEach(function (item) {
    var btn = item.querySelector(".faq-btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var ya = item.classList.contains("abierta");
      faqs.forEach(cerrarFaq);
      if (!ya) abrirFaq(item);
    });
  });

  function numerar(ordenado) {
    var n = 1;
    document.querySelectorAll("#hojaExcel tbody tr").forEach(function (fila) {
      var celda = fila.querySelector(".col");
      if (!celda) return;
      if (fila.classList.contains("dup")) {
        celda.textContent = ordenado ? "" : fila.getAttribute("data-fila");
        return;
      }
      if (ordenado) {
        celda.textContent = String(n);
        n += 1;
      } else {
        celda.textContent = fila.getAttribute("data-fila");
      }
    });
  }

  function textoCeldas(orden) {
    document.querySelectorAll("#hojaExcel [data-caos]").forEach(function (celda) {
      celda.textContent = orden ? celda.getAttribute("data-orden") : celda.getAttribute("data-caos");
      if (celda.hasAttribute("data-orden") && celda.parentNode) {
        if (orden) {
          celda.classList.remove("err");
          if (celda.getAttribute("data-orden") === "Listo" || celda.getAttribute("data-orden") === "Enviado") {
            celda.classList.add("ok");
          }
        } else {
          celda.classList.add("err");
          celda.classList.remove("ok");
        }
      }
    });
  }

  function estadoFinal() {
    textoCeldas(true);
    var dup = document.querySelector("#hojaExcel .dup");
    if (dup) {
      dup.style.opacity = "0";
      dup.style.visibility = "hidden";
      dup.style.display = "none";
    }
    numerar(true);
    var nota = document.getElementById("notaSuelta");
    if (nota) {
      nota.style.opacity = "0";
      nota.style.visibility = "hidden";
    }
    var bot = document.getElementById("botPieza");
    var panel = document.getElementById("panelBot");
    if (bot) {
      bot.style.opacity = "1";
      bot.style.visibility = "visible";
      bot.style.left = "auto";
      bot.style.right = "6px";
      bot.style.top = "78%";
    }
    if (panel) {
      panel.style.opacity = "1";
      panel.style.visibility = "visible";
    }
    var excelFinal = document.getElementById("excelFinal");
    var papelFinal = document.getElementById("papelFinal");
    if (excelFinal) {
      excelFinal.style.opacity = "1";
      excelFinal.style.visibility = "visible";
    }
    if (papelFinal) {
      papelFinal.style.opacity = "1";
      papelFinal.style.visibility = "visible";
    }
    var pila = document.getElementById("pilaPapel");
    if (pila) {
      pila.style.opacity = "0";
      pila.style.visibility = "hidden";
    }
    var pedido = document.getElementById("estadoPedido");
    if (pedido) pedido.textContent = "En camino";
    var stock = document.getElementById("stockHarina");
    if (stock) stock.textContent = "17";
  }

  if (reducido) {
    estadoFinal();
  }

  var heroApi = null;
  var canvas = document.getElementById("heroCanvas");
  var heroStick = document.getElementById("heroStick");

  function cargarHero() {
    if (!canvas || heroApi) return;
    import("/assets/sistemas-v2/hero.js")
      .then(function (mod) {
        setTimeout(function () {
          heroApi = mod.iniciarHero({
            canvas: canvas,
            reducido: reducido,
            movil: window.innerWidth < 760,
            onFallo: function () {},
            onListo: function () {
              document.body.classList.add("webgl-listo");
            }
          });
          if (heroApi) {
            heroApi.setVisible(true);
            if (reducido) heroApi.setProgreso(0.62);
          }
        }, 0);
      })
      .catch(function () {});
  }

  if (canvas && "IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entradas) {
        if (entradas[0] && entradas[0].isIntersecting) {
          if (document.readyState === "complete") setTimeout(cargarHero, 120);
          else window.addEventListener("load", function () { setTimeout(cargarHero, 120); }, { once: true });
        }
        if (heroApi) heroApi.setVisible(!!(entradas[0] && entradas[0].isIntersecting));
      },
      { rootMargin: "200px 0px" }
    ).observe(heroStick || canvas);
  } else {
    if (document.readyState === "complete") setTimeout(cargarHero, 120);
    else window.addEventListener("load", function () { setTimeout(cargarHero, 120); }, { once: true });
  }

  var espera = 0;
  function remedir() {
    if (heroApi) heroApi.medir();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  addEventListener("resize", function () {
    clearTimeout(espera);
    espera = setTimeout(remedir, 120);
  });
  addEventListener("load", remedir);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remedir);

  if (heroStick) {
    heroStick.addEventListener(
      "pointermove",
      function (e) {
        if (!heroApi || reducido) return;
        var x = (e.clientX / window.innerWidth) * 2 - 1;
        var y = (e.clientY / window.innerHeight) * 2 - 1;
        heroApi.setPuntero(x, -y);
      },
      { passive: true }
    );
  }

  function cuandoGsap(fn) {
    if (window.gsap && window.ScrollTrigger) {
      fn();
      return;
    }
    requestAnimationFrame(function () {
      cuandoGsap(fn);
    });
  }

  cuandoGsap(function () {
    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    if (reducido) {
      if (heroApi) heroApi.setProgreso(0.62);
      return;
    }

    ScrollTrigger.create({
      trigger: "#hero",
      start: "top top",
      end: "bottom bottom",
      scrub: 0.55,
      onUpdate: function (self) {
        var p = self.progress;
        if (heroApi) heroApi.setProgreso(p);
        var copy = document.querySelector(".hero-copy");
        var hoja = document.getElementById("heroHoja");
        var salida = Math.max(0, Math.min(1, (p - 0.1) / 0.18));
        if (copy) {
          copy.style.setProperty("--salida", String(salida));
          copy.style.transform = window.innerWidth < 760
            ? "translateY(" + (-salida * 36) + "px)"
            : "translateY(calc(-46% + " + (-salida * 28) + "px))";
          if (salida > 0.98) copy.style.visibility = "hidden";
          else copy.style.visibility = "visible";
        }
        if (hoja) {
          var entra = Math.max(0, Math.min(1, (p - 0.52) / 0.14));
          hoja.style.opacity = String(Math.min(1, entra * 1.35));
          hoja.style.visibility = entra > 0.02 ? "visible" : "hidden";
          var escalaHoja = window.innerWidth < 760 ? 1 : 0.96 + entra * 0.08;
          hoja.style.transform = "scale(" + escalaHoja + ")";
        }
      }
    });

    var hojaWrap = document.getElementById("hojaWrap");
    var bot = document.getElementById("botPieza");
    var panel = document.getElementById("panelBot");
    var nota = document.getElementById("notaSuelta");
    var dup = document.querySelector("#hojaExcel .dup");
    var excelFinal = document.getElementById("excelFinal");
    var filas = Array.prototype.slice.call(document.querySelectorAll("#hojaExcel tbody tr"));

    ScrollTrigger.create({
      trigger: "#excel",
      start: "top top",
      end: "bottom bottom",
      scrub: 0.55,
      onUpdate: function (self) {
        var p = self.progress;
        var movil = window.innerWidth < 760;
        var endereza = Math.max(0, Math.min(1, (p - 0.12) / 0.28));
        var orden = p > 0.28;
        textoCeldas(orden);
        var dupOculto = false;
        var entraPanelPrev = Math.max(0, Math.min(1, (p - 0.46) / 0.14));
        if (hojaWrap) {
          var rx = movil ? 8 * (1 - endereza) : 18 * (1 - endereza);
          var ry = movil ? -3 * (1 - endereza) : -8 * (1 - endereza);
          var sc = movil
            ? (1 - entraPanelPrev * 0.28)
            : (1 - entraPanelPrev * 0.12);
          var tx = !movil ? -entraPanelPrev * 16 : 0;
          var ty = movil ? -entraPanelPrev * 16 : 0;
          hojaWrap.style.transform =
            "translate(-50%,-50%) translate(" + tx + "%," + ty + "%) scale(" + sc + ") rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
          hojaWrap.style.left = movil ? "50%" : (64 - entraPanelPrev * 16) + "%";
          hojaWrap.style.top = movil ? (58 - entraPanelPrev * 12) + "%" : "56%";
        }
        if (dup) {
          var funde = Math.max(0, Math.min(1, (p - 0.22) / 0.16));
          dup.style.opacity = String(1 - funde);
          dup.style.transform = "translateX(" + funde * -18 + "px)";
          if (funde > 0.98) {
            dup.style.visibility = "hidden";
            dup.style.display = "none";
            dupOculto = true;
          } else {
            dup.style.visibility = "visible";
            dup.style.display = "";
          }
        }
        numerar(dupOculto);
        if (nota) {
          var quita = Math.max(0, Math.min(1, (p - 0.3) / 0.12));
          nota.style.opacity = String(1 - quita);
          if (quita > 0.98) nota.style.visibility = "hidden";
          else nota.style.visibility = "visible";
        }
        filas.forEach(function (fila, i) {
          var local = Math.max(0, Math.min(1, (p - 0.18 - i * 0.012) / 0.16));
          fila.style.transform = "translateX(" + (1 - local) * 10 + "px)";
        });
        if (bot) {
          var entraBot = Math.max(0, Math.min(1, (p - 0.4) / 0.08));
          var recorre = Math.max(0, Math.min(1, (p - 0.42) / 0.32));
          bot.style.opacity = String(entraBot);
          bot.style.visibility = entraBot > 0.02 ? "visible" : "hidden";
          bot.style.left = "auto";
          bot.style.right = movil ? "5px" : "6px";
          bot.style.top = (16 + recorre * 68) + "%";
        }
        if (panel) {
          var entraPanel = Math.max(0, Math.min(1, (p - 0.48) / 0.14));
          panel.style.opacity = String(entraPanel);
          panel.style.visibility = entraPanel > 0.02 ? "visible" : "hidden";
        }
        if (excelFinal) {
          var fin = Math.max(0, Math.min(1, (p - 0.78) / 0.12));
          excelFinal.style.opacity = String(fin);
          excelFinal.style.visibility = fin > 0.02 ? "visible" : "hidden";
        }
      }
    });

    var pila = document.getElementById("pilaPapel");
    var libreta = document.getElementById("libreta");
    var izq = libreta && libreta.querySelector(".mitad.izq");
    var der = libreta && libreta.querySelector(".mitad.der");
    var atras = document.querySelector(".hoja-papel.atras");
    var medio = document.querySelector(".hoja-papel.medio");
    var sistema = document.getElementById("sistemaVivo");
    var papelFinal = document.getElementById("papelFinal");
    var pedido = document.getElementById("estadoPedido");
    var stock = document.getElementById("stockHarina");
    var pulso = document.getElementById("pulsoUnion");
    var mods = Array.prototype.slice.call(document.querySelectorAll("#sistemaVivo .modulo"));

    if (sistema && reducido) {
      sistema.style.opacity = "1";
      sistema.style.visibility = "visible";
    }

    ScrollTrigger.create({
      trigger: "#papel",
      start: "top top",
      end: "bottom bottom",
      scrub: 0.55,
      onUpdate: function (self) {
        var p = self.progress;
        var movil = window.innerWidth < 760;
        var corte = Math.max(0, Math.min(1, (p - 0.18) / 0.24));
        var orden = Math.max(0, Math.min(1, (p - 0.42) / 0.32));
        var salePapel = Math.min(1, Math.max(corte, orden) * 1.15);
        if (izq) {
          izq.style.transform = movil
            ? "translateY(" + -corte * 28 + "%) rotate(" + -corte * 3 + "deg)"
            : "translateX(" + -corte * 92 + "%) rotate(" + -corte * 3 + "deg)";
          var opIzq = 1 - Math.max(0, (salePapel - (movil ? 0.62 : 0.72)) / 0.28);
          izq.style.opacity = String(opIzq);
          izq.style.visibility = opIzq < 0.02 ? "hidden" : "visible";
        }
        if (der) {
          der.style.transform = movil
            ? "translateY(" + corte * 78 + "%) rotate(" + corte * 3 + "deg)"
            : "translateX(" + corte * 92 + "%) rotate(" + corte * 3 + "deg)";
          var opDer = 1 - Math.max(0, (salePapel - (movil ? 0.62 : 0.72)) / 0.28);
          der.style.opacity = String(opDer);
          der.style.visibility = opDer < 0.02 ? "hidden" : "visible";
        }
        if (atras) {
          atras.style.transform =
            "rotate(-7deg) translate(" + (-18 - Math.max(corte, orden) * 70) + "px," + (14 + Math.max(corte, orden) * 40) + "px)";
          var fuera = Math.min(1, Math.max(corte, orden) * 2.2);
          atras.style.opacity = String(1 - fuera);
          atras.style.visibility = fuera > 0.98 ? "hidden" : "visible";
        }
        if (medio) {
          medio.style.transform =
            "rotate(5deg) translate(" + (16 + corte * 20) + "px," + (8 + corte * 80) + "px)";
          var fueraMedio = Math.min(1, corte * 2.4);
          medio.style.opacity = String(1 - fueraMedio);
          medio.style.visibility = fueraMedio > 0.98 ? "hidden" : "visible";
        }
        if (pila) {
          var papelFuera = salePapel > 0.98;
          pila.style.opacity = papelFuera ? "0" : "1";
          pila.style.visibility = papelFuera ? "hidden" : "visible";
        }
        mods.forEach(function (mod, i) {
          var llega = Math.max(0, Math.min(1, (p - 0.4 - i * 0.05) / 0.18));
          mod.style.transform = "translateY(" + (1 - llega) * 28 + "px) scale(" + (0.94 + llega * 0.06) + ")";
          mod.style.opacity = "1";
        });
        if (pulso) {
          var t = (p * 4) % 1;
          pulso.style.left = (t * 100) + "%";
          pulso.style.top = "50%";
        }
        if (pedido) pedido.textContent = p > 0.82 ? "En camino" : "Preparando";
        if (stock) stock.textContent = p > 0.86 ? "17" : "18";
        if (papelFinal) {
          var fin = Math.max(0, Math.min(1, (p - 0.8) / 0.12));
          papelFinal.style.opacity = String(fin);
          papelFinal.style.visibility = fin > 0.02 ? "visible" : "hidden";
        }
        if (sistema) {
          var verSistema = Math.max(corte, orden);
          sistema.style.opacity = String(verSistema > 0.02 ? 1 : 0);
          sistema.style.visibility = verSistema > 0.02 ? "visible" : "hidden";
          sistema.style.transform = "scale(" + (1.06 - Math.min(1, verSistema) * 0.06) + ")";
        }
      }
    });

    gsap.from(".faq-bloque .ln > span", {
      yPercent: 130,
      duration: 0.9,
      stagger: 0.06,
      ease: "power3.out",
      scrollTrigger: { trigger: "#preguntas", start: "top 78%" }
    });
  });
})();
