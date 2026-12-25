(function () {
  var bloque = document.querySelector(".faq-bloque");
  if (!bloque) return;
  var items = Array.prototype.slice.call(bloque.querySelectorAll(".faq"));

  function cerrar(item) {
    item.classList.remove("abierta");
    var btn = item.querySelector(".faq-btn");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function abrir(item) {
    item.classList.add("abierta");
    var btn = item.querySelector(".faq-btn");
    if (btn) btn.setAttribute("aria-expanded", "true");
  }

  items.forEach(function (item) {
    var btn = item.querySelector(".faq-btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var abierta = item.classList.contains("abierta");
      items.forEach(cerrar);
      if (!abierta) abrir(item);
    });
  });
})();
