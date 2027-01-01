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
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 10
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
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
  renderer.shadowMap.enabled = !movil;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  setTimeout(montarEscena, 0);

  function montarEscena() {
  var escena = new THREE.Scene();
  escena.fog = new THREE.Fog(0x090909, 11, 22);

  var camara = new THREE.PerspectiveCamera(30, 1, 0.08, 40);
  camara.position.set(movil ? 0 : -0.2, movil ? 0.04 : 0.08, movil ? 7.4 : 7.1);

  var hemi = new THREE.HemisphereLight(0xf2f4f6, 0x2a2e2c, 0.95);
  escena.add(hemi);

  var principal = new THREE.DirectionalLight(0xfff6ea, 2.6);
  principal.position.set(-3.2, 4.4, 3.6);
  principal.castShadow = !movil;
  if (!movil) {
    principal.shadow.mapSize.set(1024, 1024);
    principal.shadow.camera.near = 0.5;
    principal.shadow.camera.far = 16;
    principal.shadow.camera.left = -4;
    principal.shadow.camera.right = 4;
    principal.shadow.camera.top = 4;
    principal.shadow.camera.bottom = -4;
  }
  escena.add(principal);

  var borde = new THREE.DirectionalLight(0xd5e2ee, 1.15);
  borde.position.set(3.6, 1.2, 1.4);
  escena.add(borde);

  var relleno = new THREE.DirectionalLight(0xffffff, 0.55);
  relleno.position.set(0.2, -1.4, 3.2);
  escena.add(relleno);

  var matGrafito = new THREE.MeshPhysicalMaterial({
    color: 0x3c4240,
    metalness: 0.72,
    roughness: 0.34,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.2
  });
  var matCanto = new THREE.MeshPhysicalMaterial({
    color: 0x2c3230,
    metalness: 0.64,
    roughness: 0.48,
    clearcoat: 0.28,
    clearcoatRoughness: 0.35,
    envMapIntensity: 1
  });

  var grupo = new THREE.Group();
  escena.add(grupo);

  var ancho = 1.72;
  var alto = 2.28;
  var grosor = 0.16;
  var radio = 0.12;
  var losas = [];
  var i;
  for (i = 0; i < 5; i++) {
    var geo = geometriaLosa(ancho, alto, grosor, radio);
    var malla = new THREE.Mesh(geo, i === 0 || i === 4 ? matGrafito : matCanto);
    malla.castShadow = !movil;
    malla.receiveShadow = !movil;
    malla.position.z = (2 - i) * (grosor + 0.012);
    grupo.add(malla);
    losas.push(malla);
  }

  var ranura = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 1.62, 0.04),
    new THREE.MeshStandardMaterial({
      color: 0x0a1208,
      emissive: 0x9bd67f,
      emissiveIntensity: 0.7,
      roughness: 0.35,
      metalness: 0.1
    })
  );
  ranura.position.set(0, 0, losas[0].position.z + grosor * 0.52);
  grupo.add(ranura);

  var labioIzq = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.7, 0.05), matCanto);
  var labioDer = labioIzq.clone();
  labioIzq.position.set(-0.07, 0, ranura.position.z + 0.01);
  labioDer.position.set(0.07, 0, ranura.position.z + 0.01);
  grupo.add(labioIzq);
  grupo.add(labioDer);

  var luzVerde = new THREE.PointLight(0x9bd67f, 1.15, 2.6, 1.8);
  luzVerde.position.set(0, 0, ranura.position.z + 0.12);
  grupo.add(luzVerde);

  var suelo = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 48),
    new THREE.ShadowMaterial({ opacity: movil ? 0.18 : 0.38 })
  );
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.y = -1.28;
  suelo.receiveShadow = !movil;
  escena.add(suelo);

  var sombraFalsa = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 32),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42 })
  );
  sombraFalsa.rotation.x = -Math.PI / 2;
  sombraFalsa.position.y = -1.27;
  escena.add(sombraFalsa);

  var progreso = reducido ? 0.62 : 0;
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
    var escala = esMovilAhora ? clamp(radioVista / 520, 0.7, 0.9) : clamp(radioVista / 780, 0.92, 1.12);
    grupo.scale.setScalar(escala);
    grupo.position.set(esMovilAhora ? 0 : 1.48, esMovilAhora ? -0.78 : 0.02, 0);
    suelo.position.x = grupo.position.x;
    sombraFalsa.position.x = grupo.position.x;
  }

  function aplicar(p, tiempo) {
    var acerca = rango(p, 0.12, 0.45);
    var abre = rango(p, 0.45, 0.78);
    var dentro = rango(p, 0.78, 1);
    var reposo = reducido ? 0 : Math.sin((tiempo - t0) / 2400) * 0.035;

    var zReposo = movil ? 7.4 : 7.1;
    var zCerca = movil ? 6.45 : 6.2;
    var zAbre = movil ? 6.35 : 6.05;
    camara.position.z = lerp(lerp(zReposo, zCerca, acerca), zAbre, abre);
    camara.position.x = lerp(movil ? 0 : -0.2, 0, abre);
    camara.position.y = lerp(movil ? 0.08 : 0.1, 0.02, acerca);
    camara.lookAt(lerp(grupo.position.x * 0.72, 0, abre), movil ? lerp(-0.42, 0, acerca) : 0.02, 0);

    ranura.material.emissiveIntensity = lerp(0.9, 1.8, acerca);
    luzVerde.intensity = lerp(1.15, 2.1, acerca);
    ranura.scale.x = lerp(1, 1.7, acerca);
    labioIzq.position.x = lerp(-0.07, -0.14, acerca);
    labioDer.position.x = lerp(0.07, 0.14, acerca);

    for (var k = 0; k < losas.length; k++) {
      var signo = k - 2;
      if (movil) {
        losas[k].position.y = signo * abre * 2.15;
        losas[k].position.x = signo * abre * 0.04;
        losas[k].rotation.x = signo * abre * 0.04;
        losas[k].rotation.y = 0;
      } else {
        losas[k].position.x = signo * abre * 2.35;
        losas[k].position.y = signo * abre * 0.02;
        losas[k].rotation.y = signo * abre * 0.2;
        losas[k].rotation.x = 0;
      }
      losas[k].position.z = (2 - k) * (grosor + 0.012) - (k === 2 ? abre * 2.4 : abre * 1.1);
      var sale = Math.max(0, (dentro - 0.05) / 0.55);
      losas[k].visible = !(k === 2 && abre > 0.28) && sale < 0.98;
    }

    ranura.position.z = losas[0].position.z + grosor * 0.52;
    labioIzq.position.z = ranura.position.z + 0.01;
    labioDer.position.z = ranura.position.z + 0.01;
    luzVerde.position.z = ranura.position.z + 0.12;
    ranura.visible = abre < 0.55 && dentro < 0.2;
    labioIzq.visible = abre < 0.55 && dentro < 0.2;
    labioDer.visible = abre < 0.55 && dentro < 0.2;
    luzVerde.visible = abre < 0.7;

    suaveX += (punteroX - suaveX) * 0.06;
    suaveY += (punteroY - suaveY) * 0.06;
    grupo.rotation.y = 0.38 + reposo + suaveX * 0.105 + abre * 0.06;
    grupo.rotation.x = -0.08 + suaveY * 0.08;
    grupo.position.z = -dentro * 1.4;

    var fadeSuelo = 1 - dentro;
    suelo.material.opacity = (movil ? 0.18 : 0.38) * fadeSuelo;
    sombraFalsa.material.opacity = 0.42 * fadeSuelo;
  }

  function dibujar(tiempo) {
    aplicar(progreso, tiempo || performance.now());
    renderer.render(escena, camara);
  }

  function cuadro(ahora) {
    raf = 0;
    if (!visible) return;
    var t0 = performance.now();
    dibujar(ahora);
    if (performance.now() - t0 > 28) {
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
    entornoEscena.add(new THREE.HemisphereLight(0xffffff, 0x2a2c2b, 1.1));
    var cajaEnv = new THREE.Mesh(
      new THREE.BoxGeometry(12, 8, 12),
      new THREE.MeshStandardMaterial({ color: 0x3a3d3b, side: THREE.BackSide, roughness: 0.9 })
    );
    entornoEscena.add(cajaEnv);
    var luzEnv = new THREE.Mesh(
      new THREE.PlaneGeometry(4.5, 2.2),
      new THREE.MeshBasicMaterial({ color: 0xfff6ea })
    );
    luzEnv.position.set(-2.4, 2.6, 4);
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
