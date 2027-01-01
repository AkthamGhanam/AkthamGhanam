var THREE = null;

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function suave(t) {
  return t * t * (3 - 2 * t);
}

function rango(p, a, b) {
  return suave(clamp((p - a) / (b - a), 0, 1));
}

function formaRedondeada(w, h, r) {
  var s = new THREE.Shape();
  var x = -w / 2;
  var y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function geometriaLosa(w, h, d, r) {
  var geo = new THREE.ExtrudeGeometry(formaRedondeada(w, h, r), {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 4,
    curveSegments: 8
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

function texturaMetal() {
  var lienzo = document.createElement("canvas");
  lienzo.width = 256;
  lienzo.height = 512;
  var ctx = lienzo.getContext("2d");
  var base = ctx.createLinearGradient(0, 0, 256, 0);
  base.addColorStop(0, "#6d7671");
  base.addColorStop(0.16, "#9aa39e");
  base.addColorStop(0.4, "#5c6560");
  base.addColorStop(0.68, "#7d8681");
  base.addColorStop(1, "#4a524e");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 512);
  var y;
  for (y = 0; y < 512; y += 2) {
    ctx.fillStyle = y % 6 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.03)";
    ctx.fillRect(0, y, 256, 1);
  }
  var brillo = ctx.createLinearGradient(40, 0, 150, 0);
  brillo.addColorStop(0, "rgba(255,255,255,0)");
  brillo.addColorStop(0.45, "rgba(255,255,255,0.16)");
  brillo.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = brillo;
  ctx.fillRect(0, 0, 256, 512);
  var tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function texturaLuz(nucleo) {
  var lienzo = document.createElement("canvas");
  lienzo.width = 128;
  lienzo.height = 512;
  var ctx = lienzo.getContext("2d");
  var g = ctx.createLinearGradient(0, 0, 128, 0);
  if (nucleo) {
    g.addColorStop(0, "rgba(155,214,127,0)");
    g.addColorStop(0.28, "rgba(155,214,127,0.22)");
    g.addColorStop(0.42, "rgba(214,242,196,0.95)");
    g.addColorStop(0.5, "rgba(244,255,232,1)");
    g.addColorStop(0.58, "rgba(214,242,196,0.95)");
    g.addColorStop(0.72, "rgba(155,214,127,0.22)");
    g.addColorStop(1, "rgba(155,214,127,0)");
  } else {
    g.addColorStop(0, "rgba(155,214,127,0)");
    g.addColorStop(0.22, "rgba(155,214,127,0.2)");
    g.addColorStop(0.5, "rgba(186,232,158,0.88)");
    g.addColorStop(0.78, "rgba(155,214,127,0.2)");
    g.addColorStop(1, "rgba(155,214,127,0)");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 512);
  var fade = ctx.createLinearGradient(0, 0, 0, 512);
  fade.addColorStop(0, "rgba(0,0,0,1)");
  fade.addColorStop(0.06, "rgba(0,0,0,0)");
  fade.addColorStop(0.94, "rgba(0,0,0,0)");
  fade.addColorStop(1, "rgba(0,0,0,1)");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 512);
  var tex = new THREE.CanvasTexture(lienzo);
  tex.needsUpdate = true;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

function texturaSombra() {
  var lienzo = document.createElement("canvas");
  lienzo.width = 256;
  lienzo.height = 128;
  var ctx = lienzo.getContext("2d");
  var halo = ctx.createRadialGradient(128, 64, 6, 128, 64, 118);
  halo.addColorStop(0, "rgba(0,0,0,0.62)");
  halo.addColorStop(0.38, "rgba(0,0,0,0.22)");
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 256, 128);
  var tex = new THREE.CanvasTexture(lienzo);
  tex.needsUpdate = true;
  return tex;
}

function construirHero(opciones, terminar) {
  var canvas = opciones.canvas;
  var reducido = !!opciones.reducido;
  var movil = !!opciones.movil;
  var onFallo = opciones.onFallo || function () {};

  var contexto = null;
  try {
    contexto = canvas.getContext("webgl2", { alpha: true, antialias: !movil, powerPreference: movil ? "low-power" : "high-performance" })
      || canvas.getContext("webgl", { alpha: true, antialias: !movil });
  } catch (err) {
    contexto = null;
  }
  if (!contexto) {
    onFallo();
    return null;
  }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      context: contexto,
      antialias: !movil,
      alpha: true,
      powerPreference: movil ? "low-power" : "high-performance"
    });
  } catch (err) {
    onFallo();
    return null;
  }
  if (!renderer.getContext()) {
    onFallo();
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.setClearColor(0x090909, 1);
  renderer.shadowMap.enabled = false;

  setTimeout(montarEscena, 0);

  function montarEscena() {
  var escena = new THREE.Scene();
  escena.fog = new THREE.Fog(0x090909, 12, 24);

  var camara = new THREE.PerspectiveCamera(28, 1, 0.06, 40);
  camara.position.set(0, 0.04, 7.2);

  var hemi = new THREE.HemisphereLight(0xf7f8f6, 0x2a302c, 1.15);
  escena.add(hemi);

  var principal = new THREE.DirectionalLight(0xfff7ee, 1.7);
  principal.position.set(1.6, 3.4, 5.2);
  escena.add(principal);

  var especular = new THREE.DirectionalLight(0xffffff, 0.62);
  especular.position.set(-0.8, 1.2, 5.2);
  escena.add(especular);

  var borde = new THREE.DirectionalLight(0x9bd67f, 1.15);
  borde.position.set(4.2, 0.4, 0.6);
  escena.add(borde);

  var relleno = new THREE.DirectionalLight(0xdde6e2, 0.7);
  relleno.position.set(-0.4, -1.2, 3.4);
  escena.add(relleno);

  var metal = texturaMetal();
  var matGrafito = new THREE.MeshPhysicalMaterial({
    color: 0x9aa39e,
    map: metal,
    metalness: 0.48,
    roughness: 0.42,
    clearcoat: 0.28,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.45
  });
  var matCanto = new THREE.MeshPhysicalMaterial({
    color: 0x3c4440,
    metalness: 0.82,
    roughness: 0.28,
    clearcoat: 0.7,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.2
  });

  var grupo = new THREE.Group();
  escena.add(grupo);

  var ancho = 1.06;
  var alto = 1.94;
  var grosor = 0.046;
  var radio = 0.016;
  var losas = [];
  var i;
  for (i = 0; i < 5; i++) {
    var geo = geometriaLosa(ancho, alto, grosor, radio);
    var malla = new THREE.Mesh(geo, i === 0 ? matGrafito : matCanto);
    malla.position.z = (2 - i) * (grosor + 0.008);
    grupo.add(malla);
    losas.push(malla);
  }

  var surco = new THREE.Mesh(
    new THREE.PlaneGeometry(0.028, 1.38),
    new THREE.MeshBasicMaterial({ color: 0x050605 })
  );
  var fisura = new THREE.Mesh(
    new THREE.PlaneGeometry(0.078, 1.36),
    new THREE.MeshBasicMaterial({
      map: texturaLuz(true),
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  var halo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, 1.52),
    new THREE.MeshBasicMaterial({
      map: texturaLuz(false),
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  var rim = new THREE.Mesh(
    new THREE.PlaneGeometry(0.028, alto * 0.88),
    new THREE.MeshBasicMaterial({
      color: 0x9bd67f,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  rim.rotation.y = Math.PI / 2.15;
  grupo.add(halo);
  grupo.add(surco);
  grupo.add(fisura);
  grupo.add(rim);

  var sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(1.35, 0.62),
    new THREE.MeshBasicMaterial({
      map: texturaSombra(),
      transparent: true,
      opacity: 0.46,
      depthWrite: false
    })
  );
  sombra.rotation.x = -Math.PI / 2;
  escena.add(sombra);

  var progreso = reducido ? 0 : 0;
  var punteroX = 0;
  var punteroY = 0;
  var suaveX = 0;
  var suaveY = 0;
  var visible = true;
  var raf = 0;
  var bajoCosto = false;
  var software = false;
  try {
    var glInfo = renderer.getContext();
    var extInfo = glInfo && glInfo.getExtension("WEBGL_debug_renderer_info");
    var nombreGpu = extInfo ? String(glInfo.getParameter(extInfo.UNMASKED_RENDERER_WEBGL) || "") : "";
    software = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(nombreGpu);
  } catch (errGpu) {
    software = false;
  }
  var t0 = performance.now();
  var anchoC = 1;
  var altoC = 1;
  var frenteZ = 0;

  function medir() {
    var esMovilAhora = window.innerWidth < 760;
    movil = esMovilAhora;
    var dpr = Math.min(window.devicePixelRatio || 1, esMovilAhora ? 1.5 : 2);
    anchoC = Math.max(1, canvas.clientWidth);
    altoC = Math.max(1, canvas.clientHeight);
    renderer.setPixelRatio(dpr);
    renderer.setSize(anchoC, altoC, false);
    camara.aspect = anchoC / altoC;
    camara.updateProjectionMatrix();
    var radioVista = Math.min(anchoC, altoC);
    var escala = esMovilAhora ? clamp(radioVista / 620, 0.58, 0.72) : clamp(radioVista / 820, 0.88, 1.02);
    grupo.scale.setScalar(escala);
    grupo.position.set(esMovilAhora ? 0.02 : 1.62, esMovilAhora ? -1.22 : 0.02, 0);
    sombra.scale.setScalar(escala);
    sombra.position.set(grupo.position.x, grupo.position.y - (alto * escala) / 2 - 0.03, grupo.position.z - 0.08);
  }

  function aplicar(p, tiempo) {
    var abre = rango(p, 0.1, 0.32);
    var sale = rango(p, movil ? 0.28 : 0.52, movil ? 0.48 : 0.8);
    var centra = rango(p, 0.2, 0.42);
    var dolly = rango(p, movil ? 0.52 : 0.4, 0.84);
    var respira = reducido ? 0 : Math.sin((tiempo - t0) / 1800) * 0.5 + 0.5;
    var reposo = reducido ? 0 : Math.sin((tiempo - t0) / 2800) * 0.018;

    var zLejos = movil ? 7.5 : 7.15;
    var zCerca = zLejos / 6;
    camara.position.z = lerp(zLejos, zCerca, dolly);
    var miraX = movil ? 0 : lerp(0, grupo.position.x, centra);
    var miraY = movil
      ? lerp(grupo.position.y + 0.78, grupo.position.y, Math.max(centra, dolly))
      : lerp(0.04, grupo.position.y, centra);
    camara.position.x = miraX;
    camara.position.y = movil ? miraY + 0.08 : lerp(0.04, grupo.position.y, Math.max(centra, dolly));
    camara.lookAt(miraX, miraY, 0);

    var pulso = 0.7 + respira * 0.28 + abre * 0.2;
    fisura.material.opacity = clamp(pulso, 0.62, 1);
    halo.material.opacity = 0.28 + respira * 0.16 + abre * 0.18 + dolly * 0.22;
    var boca = lerp(1, 6, dolly);
    halo.scale.set(lerp(1, 1.35, abre) * boca, lerp(1, 1.18, dolly), 1);
    fisura.scale.set(lerp(1, 1.25, abre) * boca, lerp(1, 1.12, dolly), 1);
    surco.scale.set(lerp(1, 1.2, abre), 1, 1);

    frenteZ = losas[0].position.z + grosor * 0.5 + 0.012;
    surco.position.set(0, 0, frenteZ);
    fisura.position.set(0, 0, frenteZ + 0.004);
    halo.position.set(0, 0, frenteZ - 0.006);
    rim.position.set(ancho * 0.5 + 0.004, 0, grosor * 1.6);

    for (var k = 0; k < losas.length; k++) {
      var lado = k < 2 ? -1 : 1;
      var ordenLado = k < 2 ? 2 - k : k - 1;
      var viaje = abre * ((movil ? 0.18 : 0.42) + ordenLado * 0.08) + sale * ((movil ? 3.8 : 2.8) + ordenLado * 0.45);
      losas[k].position.x = lado * viaje;
      losas[k].position.y = lado * abre * 0.015;
      losas[k].rotation.y = lado * abre * 0.08;
      losas[k].rotation.z = lado * sale * 0.025;
      losas[k].position.z = (2 - k) * (grosor + 0.003);
      var fuera = Math.abs(losas[k].position.x) > (movil ? 2.05 : 3.15);
      losas[k].visible = !fuera && dolly < 0.92;
    }

    var luzVisible = dolly < 0.98;
    fisura.visible = luzVisible;
    halo.visible = luzVisible;
    surco.visible = dolly < 0.28;
    rim.visible = abre < 0.35 && dolly < 0.16;

    suaveX += (punteroX - suaveX) * 0.06;
    suaveY += (punteroY - suaveY) * 0.06;
    var giroCursor = reducido ? 0 : suaveX * 0.14;
    var giroScroll = reducido ? 0 : p * 0.05;
    grupo.rotation.y = lerp(0.28 + reposo + giroCursor + giroScroll, 0, Math.max(centra, dolly));
    grupo.rotation.x = reducido ? -0.04 : -0.05 + suaveY * 0.06 * (1 - dolly);
    grupo.position.z = 0;

    sombra.material.opacity = 0.46 * (1 - dolly);
    sombra.visible = dolly < 0.92;
    sombra.position.x = grupo.position.x;
    sombra.position.y = grupo.position.y - (alto * grupo.scale.y) / 2 - 0.03;
  }

  function dibujar(tiempo) {
    aplicar(progreso, tiempo || performance.now());
    renderer.render(escena, camara);
  }

  function cuadro(ahora) {
    raf = 0;
    if (!visible) return;
    var inicio = performance.now();
    dibujar(ahora);
    if (performance.now() - inicio > 28) {
      bajoCosto = true;
      return;
    }
    if (!reducido && !bajoCosto && !software) raf = requestAnimationFrame(cuadro);
  }

  function arrancar() {
    if (!visible || raf) return;
    if (reducido || software || bajoCosto) {
      dibujar(performance.now());
      return;
    }
    raf = requestAnimationFrame(cuadro);
  }

  function parar() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function prepararEntorno() {
    if (movil || software) return;
    var pmrem = new THREE.PMREMGenerator(renderer);
    var entornoEscena = new THREE.Scene();
    entornoEscena.add(new THREE.HemisphereLight(0xffffff, 0x242826, 1.05));
    var cajaEnv = new THREE.Mesh(
      new THREE.BoxGeometry(12, 8, 12),
      new THREE.MeshStandardMaterial({ color: 0x343836, side: THREE.BackSide, roughness: 0.88 })
    );
    entornoEscena.add(cajaEnv);
    var luzEnv = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 1.4),
      new THREE.MeshBasicMaterial({ color: 0xfff6ea })
    );
    luzEnv.position.set(-2.2, 2.4, 4);
    entornoEscena.add(luzEnv);
    var envRT = pmrem.fromScene(entornoEscena, 0.04);
    escena.environment = envRT.texture;
    pmrem.dispose();
    if (visible) dibujar(performance.now());
  }

  medir();
  dibujar(performance.now());
  setTimeout(prepararEntorno, 0);

  terminar({
    setProgreso: function (p) {
      progreso = clamp(p, 0, 1);
      if (reducido || software || bajoCosto) dibujar(performance.now());
    },
    setPuntero: function (x, y) {
      if (reducido) return;
      punteroX = clamp(x, -1, 1);
      punteroY = clamp(y, -1, 1);
      if (software || bajoCosto) dibujar(performance.now());
    },
    medir: medir,
    setVisible: function (v) {
      visible = !!v;
      if (visible) arrancar();
      else parar();
    },
    arrancar: arrancar,
    parar: parar
  });
  }
}

export function iniciarHero(opciones) {
  var onFallo = opciones.onFallo || function () {};
  var real = null;
  var pendiente = { progreso: null, puntero: null, visible: true, medir: false };

  function aplicarPendiente() {
    if (!real) return;
    if (pendiente.medir) real.medir();
    if (pendiente.progreso !== null) real.setProgreso(pendiente.progreso);
    if (pendiente.puntero) real.setPuntero(pendiente.puntero[0], pendiente.puntero[1]);
    real.setVisible(pendiente.visible);
  }

  import("./vendor/three.sistemas.min.js")
    .then(function (mod) {
      THREE = mod;
      setTimeout(function () {
        setTimeout(function () {
          construirHero(opciones, function (api) {
            real = api;
            if (!real) {
              onFallo();
              return;
            }
            aplicarPendiente();
            if (typeof opciones.onListo === "function") opciones.onListo();
          });
        }, 0);
      }, 0);
    })
    .catch(function () {
      onFallo();
    });

  return {
    setProgreso: function (p) {
      pendiente.progreso = p;
      if (real) real.setProgreso(p);
    },
    setPuntero: function (x, y) {
      pendiente.puntero = [x, y];
      if (real) real.setPuntero(x, y);
    },
    medir: function () {
      pendiente.medir = true;
      if (real) real.medir();
    },
    setVisible: function (v) {
      pendiente.visible = !!v;
      if (real) real.setVisible(v);
    },
    arrancar: function () {
      pendiente.visible = true;
      if (real) real.arrancar();
    },
    parar: function () {
      pendiente.visible = false;
      if (real) real.parar();
    }
  };
}
