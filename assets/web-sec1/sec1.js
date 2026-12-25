(function () {
  var raiz = document.documentElement;
  raiz.classList.add("js");
  var burger = document.getElementById("burger");
  var menu = document.getElementById("menu");
  var abierto = false;

  function cerrar(devolver) {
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
      if (abierto) { cerrar(); return; }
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
      if (e.key === "Escape") { cerrar(true); return; }
      if (e.key !== "Tab") return;
      var foco = [burger].concat(Array.prototype.slice.call(menu.querySelectorAll("a")));
      var i = foco.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); foco[foco.length - 1].focus(); }
      else if (!e.shiftKey && (i < 0 || i === foco.length - 1)) { e.preventDefault(); foco[i < 0 ? 1 : 0].focus(); }
    });
    matchMedia("(min-width:901px)").addEventListener("change", function (e) {
      if (e.matches) cerrar();
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { cerrar(); });
    });
  }
})();
