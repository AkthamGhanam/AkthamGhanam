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

  function numerar() {
    document.querySelectorAll("#hojaExcel tbody tr").forEach(function (fila) {
      var celda = fila.querySelector(".col");
      if (!celda) return;
      celda.textContent = fila.getAttribute("data-fila");
    });
  }

  function pintarCelda(celda, orden) {
    if (!celda.hasAttribute("data-caos")) return;
    var t = typeof orden === "number" ? orden : (orden ? 1 : 0);
    var caos = celda.querySelector(".v-caos");
    var listo = celda.querySelector(".v-orden");
    var sale = Math.max(0, Math.min(1, t / 0.48));
    var entra = Math.max(0, Math.min(1, (t - 0.52) / 0.48));
    if (caos) caos.style.opacity = String(1 - sale);
    if (listo) listo.style.opacity = String(entra);
    if (t > 0.55) {
      celda.classList.remove("err");
      if (celda.getAttribute("data-orden") === "Listo" || celda.getAttribute("data-orden") === "Enviado") {
        celda.classList.add("ok");
      }
    } else {
      celda.classList.add("err");
      celda.classList.remove("ok");
    }
  }

  function textoCeldas(orden) {
    document.querySelectorAll("#hojaExcel [data-caos]").forEach(function (celda) {
      pintarCelda(celda, orden);
    });
  }

  function enderezarFila(fila, listo) {
    var t = typeof listo === "number" ? listo : (listo ? 1 : 0);
    fila.querySelectorAll("td").forEach(function (celda, j) {
      var giro = (j % 2 ? 2.4 : -2.2) * (1 - t);
      celda.style.transform = "rotate(" + giro + "deg)";
    });
  }

  function colocarExcelMovil(conjunto, reserva) {
    var titulo = document.getElementById("titulo-excel");
    var stick = conjunto && conjunto.parentElement;
    if (!conjunto || !titulo || !stick) return;
    var cajaTitulo = titulo.getBoundingClientRect();
    var cajaStick = stick.getBoundingClientRect();
    var minimo = cajaTitulo.bottom - cajaStick.top + 36;
    conjunto.style.left = "50%";
    conjunto.style.top = "0px";
    conjunto.style.transform = "translateX(-50%)";
    var alto = conjunto.getBoundingClientRect().height;
    var suelo = cajaStick.height - 18 - (reserva || 0);
    var centrado = minimo + Math.max(0, (suelo - minimo - alto) / 2);
    var top = Math.max(minimo, centrado);
    if (top + alto > suelo) top = Math.max(minimo, suelo - alto);
    conjunto.style.top = Math.round(top) + "px";
  }

  function estadoFinal() {
    textoCeldas(true);
    numerar();
    var nota = document.getElementById("notaSuelta");
    if (nota) {
      nota.style.opacity = "0";
      nota.style.visibility = "hidden";
    }
    var panel = document.getElementById("panelBot");
    var conector = document.getElementById("conectorExcel");
    if (panel) {
      panel.style.opacity = "1";
      panel.style.visibility = "visible";
      panel.style.display = window.innerWidth < 760 ? "block" : "";
    }
    if (conector) {
      conector.style.opacity = "1";
      conector.style.visibility = "visible";
      conector.style.display = window.innerWidth < 760 ? "block" : "";
    }
    document.querySelectorAll("#hojaExcel tbody tr").forEach(function (fila) {
      enderezarFila(fila, true);
    });
    var excelFinal = document.getElementById("excelFinal");
    var papelFinal = document.getElementById("papelFinal");
    if (excelFinal) {
      excelFinal.style.opacity = "1";
      excelFinal.style.visibility = "visible";
      excelFinal.querySelectorAll("span").forEach(function (parte) {
        parte.style.opacity = "1";
        parte.style.transform = "none";
      });
    }
    if (papelFinal) {
      papelFinal.style.opacity = "1";
      papelFinal.style.visibility = "visible";
      papelFinal.querySelectorAll("span").forEach(function (parte) {
        parte.style.opacity = "1";
        parte.style.transform = "none";
      });
    }
    var pila = document.getElementById("pilaPapel");
    if (pila) {
      pila.style.opacity = "0";
      pila.style.visibility = "hidden";
    }
    var filaEstado = document.getElementById("estadoFila");
    if (filaEstado) filaEstado.textContent = "Entregado";
    pintarHistoria(1, "Entregado");
  }

  function pintarHistoria(avance, estado) {
    var tramo = document.getElementById("historiaTramo");
    if (tramo) tramo.style.transform = "scaleX(" + avance + ")";
    var alcanzado = estado === "Entregado" ? 2 : (estado === "En camino" ? 1 : 0);
    document.querySelectorAll("#historiaPedido .historia-nodo").forEach(function (nodo) {
      var vivo = nodo.querySelector(".nodo-vivo");
      if (vivo) vivo.style.opacity = Number(nodo.getAttribute("data-nodo")) <= alcanzado ? "1" : "0";
    });
    document.querySelectorAll("#historiaPedido [data-rotulo]").forEach(function (rotulo) {
      rotulo.classList.toggle("alcanzado", Number(rotulo.getAttribute("data-rotulo")) <= alcanzado);
    });
  }

  function avanceHistoria(p) {
    if (p <= 0.52) return 0.5 * Math.max(0, Math.min(1, p / 0.52));
    if (p <= 0.78) return 0.5 + 0.5 * ((p - 0.52) / 0.26);
    return 1;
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
            if (reducido) heroApi.setProgreso(0);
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
      if (heroApi) heroApi.setProgreso(0);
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
        var salida = Math.max(0, Math.min(1, (p - 0.02) / 0.16));
        if (copy) {
          copy.style.setProperty("--salida", String(salida));
          copy.style.transform = window.innerWidth < 760
            ? "translateY(" + (-salida * 36) + "px)"
            : "translateY(calc(-46% + " + (-salida * 28) + "px))";
          if (salida > 0.98) copy.style.visibility = "hidden";
          else copy.style.visibility = "visible";
        }
        if (hoja) {
          var nace = Math.max(0, Math.min(1, (p - 0.86) / 0.05));
          var enfria = Math.max(0, Math.min(1, (p - 0.93) / 0.06));
          hoja.style.opacity = String(nace);
          hoja.style.visibility = nace > 0.02 ? "visible" : "hidden";
          hoja.style.setProperty("--calor", String(1 - enfria));
          hoja.style.transform = "scale(" + (0.92 + nace * 0.08) + ")";
        }
        if (canvas) {
          var apaga = Math.max(0, Math.min(1, (p - 0.93) / 0.06));
          canvas.style.opacity = String(1 - apaga);
        }
      }
    });

    var hojaWrap = document.getElementById("hojaWrap");
    var panel = document.getElementById("panelBot");
    var conector = document.getElementById("conectorExcel");
    var ola = document.getElementById("olaLuz");
    var nota = document.getElementById("notaSuelta");
    var excelFinal = document.getElementById("excelFinal");
    var filas = Array.prototype.slice.call(document.querySelectorAll("#hojaExcel tbody tr"));
    var altoHoja = 420;
    function medirHoja() {
      var hoja = document.getElementById("hojaExcel");
      if (hoja) altoHoja = hoja.clientHeight || 420;
    }
    medirHoja();
    addEventListener("resize", medirHoja);
    filas.forEach(function (fila) { enderezarFila(fila, false); });
    textoCeldas(0);
    var conjuntoInicio = document.getElementById("conjuntoExcel");
    if (window.innerWidth < 760) {
      if (panel) {
        panel.style.display = "block";
        panel.style.opacity = "1";
        panel.style.visibility = "visible";
      }
      if (conector) {
        conector.style.display = "block";
        conector.style.opacity = "1";
        conector.style.visibility = "visible";
      }
    }
    if (conjuntoInicio && window.innerWidth < 760) colocarExcelMovil(conjuntoInicio);
    addEventListener("resize", function () {
      var conjuntoAhora = document.getElementById("conjuntoExcel");
      var movilAhora = window.innerWidth < 760;
      if (panel && movilAhora) {
        panel.style.display = "block";
        panel.style.opacity = "1";
        panel.style.visibility = "visible";
      }
      if (conector && movilAhora) {
        conector.style.display = "block";
        conector.style.opacity = "1";
        conector.style.visibility = "visible";
      }
      if (conjuntoAhora && movilAhora) colocarExcelMovil(conjuntoAhora);
    });

    ScrollTrigger.create({
      trigger: "#excel",
      start: "top top",
      end: "bottom bottom",
      scrub: 0.55,
      onUpdate: function (self) {
        var p = self.progress;
        var movil = window.innerWidth < 760;
        var endereza = Math.max(0, Math.min(1, (p - 0.08) / 0.22));
        if (hojaWrap) {
          var rx = movil ? 14 - endereza * 1.5 : 20 - endereza * 2;
          var ry = movil ? -7 + endereza * 0.6 : -13 + endereza * 1;
          hojaWrap.style.transform = "rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
        }
        var conjunto = document.getElementById("conjuntoExcel");
        if (conjunto && !movil) {
          var dock = Math.max(0, Math.min(1, (p - 0.56) / 0.12));
          var shift = dock * 188;
          conjunto.style.transform = "translate(calc(-50% - " + shift + "px), -50%)";
        }
        numerar();
        if (nota) {
          var quita = Math.max(0, Math.min(1, (p - 0.3) / 0.12));
          nota.style.opacity = String(1 - quita);
          if (quita > 0.98) nota.style.visibility = "hidden";
          else nota.style.visibility = "visible";
        }
        var olaP = Math.max(0, Math.min(1, (p - 0.16) / 0.52));
        if (ola) {
          ola.style.opacity = olaP > 0.02 && olaP < 0.98 ? "1" : "0";
          ola.style.transform = "translateY(" + (olaP * Math.max(120, altoHoja - 48)) + "px)";
        }
        filas.forEach(function (fila, i) {
          var paso = 0.18 + i * 0.048;
          var local = Math.max(0, Math.min(1, (p - paso) / 0.08));
          enderezarFila(fila, local);
          fila.querySelectorAll("[data-caos]").forEach(function (celda) {
            pintarCelda(celda, local);
          });
        });
        var entraDesde = movil ? 0 : 0.56;
        if (panel) {
          var entraPanel = movil ? 1 : Math.max(0, Math.min(1, (p - entraDesde) / 0.1));
          panel.style.opacity = String(entraPanel);
          panel.style.visibility = entraPanel > 0.02 ? "visible" : "hidden";
          if (movil) panel.style.display = "block";
        }
        if (conector) {
          var entraCon = movil ? 1 : Math.max(0, Math.min(1, (p - entraDesde) / 0.1));
          conector.style.opacity = String(entraCon);
          conector.style.visibility = entraCon > 0.02 ? "visible" : "hidden";
          if (movil) conector.style.display = "block";
        }
        var finExcel = Math.max(0, Math.min(1, (p - 0.78) / 0.1));
        if (conjunto && movil) colocarExcelMovil(conjunto, finExcel > 0.02 ? 78 : 0);
        if (excelFinal) {
          var fin = finExcel;
          var anclaExcel = document.getElementById("conjuntoExcel");
          if (anclaExcel) {
            var cajaExcel = anclaExcel.getBoundingClientRect();
            var stickExcel = excelFinal.parentElement.getBoundingClientRect();
            excelFinal.style.top = Math.round(cajaExcel.bottom - stickExcel.top + 64) + "px";
            excelFinal.style.bottom = "auto";
          }
          excelFinal.style.opacity = fin > 0.02 ? "1" : "0";
          excelFinal.style.visibility = fin > 0.02 ? "visible" : "hidden";
          excelFinal.style.transform = "translate(-50%, " + ((1 - fin) * 14) + "px)";
          excelFinal.querySelectorAll("span").forEach(function (parte, i) {
            var local = Math.max(0, Math.min(1, (fin - i * 0.28) / 0.72));
            parte.style.opacity = String(local);
            parte.style.transform = "translateY(" + ((1 - local) * 10) + "px)";
          });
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
    var filaEstado = document.getElementById("estadoFila");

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
        var salida = Math.max(0, Math.min(1, (p - (movil ? 0.04 : 0.12)) / (movil ? 0.24 : 0.34)));
        var viajePapel = movil ? 142 : 128;
        if (libreta) libreta.classList.toggle("rasgada", salida > 0.012);
        if (izq) {
          izq.style.transform = "translateX(" + (-salida * viajePapel) + "%) rotate(" + (-salida * 4) + "deg)";
          izq.style.opacity = "1";
          izq.style.visibility = salida > 0.98 ? "hidden" : "visible";
        }
        if (der) {
          der.style.transform = "translateX(" + (salida * viajePapel) + "%) rotate(" + (salida * 4) + "deg)";
          der.style.opacity = "1";
          der.style.visibility = salida > 0.98 ? "hidden" : "visible";
        }
        if (atras) {
          atras.style.transform = "rotate(-7deg) translate(" + (-18 - salida * 420) + "px," + (14 + salida * 40) + "px)";
          atras.style.opacity = "1";
          atras.style.visibility = salida > 0.35 ? "hidden" : "visible";
        }
        if (medio) {
          medio.style.transform = "rotate(5deg) translate(" + (16 + salida * 420) + "px," + (8 + salida * 36) + "px)";
          medio.style.opacity = "1";
          medio.style.visibility = salida > 0.35 ? "hidden" : "visible";
        }
        if (pila) {
          var papelFuera = salida > 0.98;
          pila.style.opacity = papelFuera ? "0" : "1";
          pila.style.visibility = papelFuera ? "hidden" : "visible";
        }
        var estado = p > 0.78 ? "Entregado" : (p > 0.52 ? "En camino" : "Preparando");
        if (filaEstado) filaEstado.textContent = estado;
        pintarHistoria(avanceHistoria(p), estado);
        if (papelFinal) {
          var fin = Math.max(0, Math.min(1, (p - 0.8) / 0.1));
          if (sistema) {
            var cajaPapel = sistema.getBoundingClientRect();
            var stickPapel = papelFinal.parentElement.getBoundingClientRect();
            papelFinal.style.top = Math.round(cajaPapel.bottom - stickPapel.top + 48) + "px";
            papelFinal.style.bottom = "auto";
          }
          papelFinal.style.opacity = fin > 0.02 ? "1" : "0";
          papelFinal.style.visibility = fin > 0.02 ? "visible" : "hidden";
          papelFinal.style.transform = "translate(-50%, " + ((1 - fin) * 14) + "px)";
          papelFinal.querySelectorAll("span").forEach(function (parte, i) {
            var local = Math.max(0, Math.min(1, (fin - i * 0.28) / 0.72));
            parte.style.opacity = String(local);
            parte.style.transform = "translateY(" + ((1 - local) * 10) + "px)";
          });
        }
        if (sistema) {
          var verSistema = Math.max(0, Math.min(1, (salida - 0.06) / 0.28));
          sistema.style.opacity = String(verSistema);
          sistema.style.visibility = verSistema > 0.02 ? "visible" : "hidden";
          sistema.style.transform = "translate(-50%, -50%) scale(" + (0.94 + verSistema * 0.06) + ")";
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
