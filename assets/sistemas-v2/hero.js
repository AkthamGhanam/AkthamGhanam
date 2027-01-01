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
    bevelThickness: 0.046,
    bevelSize: 0.034,
    bevelSegments: 8,
    curveSegments: 10
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

function formaMitad(ancho, alto, radio, lado) {
  var s = new THREE.Shape();
  var x0 = lado < 0 ? -ancho : 0;
  var x1 = lado < 0 ? 0 : ancho;
  var y0 = -alto / 2;
  var y1 = alto / 2;
  var r = Math.min(radio, ancho * 0.2, alto * 0.08);
  if (lado < 0) {
    s.moveTo(x0 + r, y0);
    s.lineTo(x1, y0);
    s.lineTo(x1, y1);
    s.lineTo(x0 + r, y1);
    s.quadraticCurveTo(x0, y1, x0, y1 - r);
    s.lineTo(x0, y0 + r);
    s.quadraticCurveTo(x0, y0, x0 + r, y0);
  } else {
    s.moveTo(x0, y0);
    s.lineTo(x1 - r, y0);
    s.quadraticCurveTo(x1, y0, x1, y0 + r);
    s.lineTo(x1, y1 - r);
    s.quadraticCurveTo(x1, y1, x1 - r, y1);
    s.lineTo(x0, y1);
    s.lineTo(x0, y0);
  }
  return s;
}

function geometriaMitad(ancho, alto, d, radio, lado) {
  var geo = new THREE.ExtrudeGeometry(formaMitad(ancho, alto, radio, lado), {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.008,
    bevelSegments: 3,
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
  base.addColorStop(0, "#171b19");
  base.addColorStop(0.28, "#1c211e");
  base.addColorStop(0.52, "#1b201d");
  base.addColorStop(0.76, "#1e2320");
  base.addColorStop(1, "#171b19");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 512);
  var y;
  for (y = 0; y < 512; y += 2) {
    ctx.fillStyle = y % 6 === 0 ? "rgba(255,255,255,0.018)" : "rgba(0,0,0,0.08)";
    ctx.fillRect(0, y, 256, 1);
  }
  var tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function texturaMetalRuido() {
  var lienzo = document.createElement("canvas");
  lienzo.width = 1024;
  lienzo.height = 2048;
  var ctx = lienzo.getContext("2d");
  var base = ctx.createLinearGradient(0, 0, 1024, 0);
  base.addColorStop(0, "#171b19");
  base.addColorStop(0.28, "#1c211e");
  base.addColorStop(0.52, "#1b201d");
  base.addColorStop(0.76, "#1e2320");
  base.addColorStop(1, "#171b19");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 2048);
  var img = ctx.getImageData(0, 0, 1024, 2048);
  var i;
  for (i = 0; i < img.data.length; i += 4) {
    var n = (Math.random() - 0.5) * 10;
    img.data[i] = Math.max(0, Math.min(255, img.data[i] + n));
    img.data[i + 1] = Math.max(0, Math.min(255, img.data[i + 1] + n));
    img.data[i + 2] = Math.max(0, Math.min(255, img.data[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
  var tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  return tex;
}

function texturaBrillo() {
  var lienzo = document.createElement("canvas");
  lienzo.width = 256;
  lienzo.height = 32;
  var ctx = lienzo.getContext("2d");
  var g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, "rgba(244,247,242,0)");
  g.addColorStop(0.18, "rgba(244,247,242,0.18)");
  g.addColorStop(0.5, "rgba(255,255,252,0.42)");
  g.addColorStop(0.82, "rgba(244,247,242,0.16)");
  g.addColorStop(1, "rgba(244,247,242,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 32);
  var fade = ctx.createLinearGradient(0, 0, 0, 32);
  fade.addColorStop(0, "rgba(0,0,0,1)");
  fade.addColorStop(0.45, "rgba(0,0,0,0)");
  fade.addColorStop(1, "rgba(0,0,0,1)");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 256, 32);
  var tex = new THREE.CanvasTexture(lienzo);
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
    g.addColorStop(0.46, "rgba(186,232,158,0.18)");
    g.addColorStop(0.49, "rgba(231,248,220,0.95)");
    g.addColorStop(0.5, "rgba(255,255,248,1)");
    g.addColorStop(0.51, "rgba(231,248,220,0.95)");
    g.addColorStop(0.54, "rgba(186,232,158,0.18)");
    g.addColorStop(1, "rgba(155,214,127,0)");
  } else {
    g.addColorStop(0, "rgba(155,214,127,0)");
    g.addColorStop(0.28, "rgba(155,214,127,0.1)");
    g.addColorStop(0.5, "rgba(214,242,196,0.55)");
    g.addColorStop(0.72, "rgba(155,214,127,0.1)");
    g.addColorStop(1, "rgba(155,214,127,0)");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 512);
  var fade = ctx.createLinearGradient(0, 0, 0, 512);
  fade.addColorStop(0, "rgba(0,0,0,1)");
  fade.addColorStop(0.08, "rgba(0,0,0,0)");
  fade.addColorStop(0.92, "rgba(0,0,0,0)");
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

function texturaBloom() {
  var lienzo = document.createElement("canvas");
  lienzo.width = 256;
  lienzo.height = 256;
  var ctx = lienzo.getContext("2d");
  var halo = ctx.createRadialGradient(128, 128, 2, 128, 128, 124);
  halo.addColorStop(0, "rgba(255,255,248,0.95)");
  halo.addColorStop(0.12, "rgba(231,248,220,0.55)");
  halo.addColorStop(0.38, "rgba(155,214,127,0.16)");
  halo.addColorStop(1, "rgba(155,214,127,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 256, 256);
  var tex = new THREE.CanvasTexture(lienzo);
  tex.needsUpdate = true;
  return tex;
}

function texturaReflejo() {
  var lienzo = document.createElement("canvas");
  lienzo.width = 256;
  lienzo.height = 128;
  var ctx = lienzo.getContext("2d");
  ctx.save();
  ctx.translate(128, 46);
  ctx.scale(1.7, 0.62);
  var halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 70);
  halo.addColorStop(0, "rgba(214,242,196,0.55)");
  halo.addColorStop(0.35, "rgba(155,214,127,0.16)");
  halo.addColorStop(0.72, "rgba(155,214,127,0.04)");
  halo.addColorStop(1, "rgba(155,214,127,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(-90, -90, 180, 180);
  ctx.restore();
  var tex = new THREE.CanvasTexture(lienzo);
  tex.needsUpdate = true;
  return tex;
}

function texturaSombra() {
  var lienzo = document.createElement("canvas");
  lienzo.width = 256;
  lienzo.height = 128;
  var ctx = lienzo.getContext("2d");
  var halo = ctx.createRadialGradient(128, 70, 4, 128, 70, 120);
  halo.addColorStop(0, "rgba(0,0,0,0.7)");
  halo.addColorStop(0.42, "rgba(0,0,0,0.2)");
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
  renderer.toneMappingExposure = 1.16
  renderer.setClearColor(0x090909, 1);
  renderer.shadowMap.enabled = false;

  setTimeout(montarEscena, 0);

  function montarEscena() {
  var escena = new THREE.Scene();
  escena.fog = new THREE.Fog(0x090909, 12, 24);

  var camara = new THREE.PerspectiveCamera(28, 1, 0.06, 40);
  camara.position.set(0, 0.04, 7.2);

  var hemi = new THREE.HemisphereLight(0xd5dbd7, 0x101412, 1.2);
  escena.add(hemi);

  var principal = new THREE.DirectionalLight(0xf3f1ea, 1.7);
  principal.position.set(-1.6, 2.6, 4.6);
  escena.add(principal);

  var especular = new THREE.DirectionalLight(0xffffff, 1.7);
  especular.position.set(-2.8, 2.2, 2.8);
  escena.add(especular);

  var borde = new THREE.DirectionalLight(0x9bd67f, 5.2);
  borde.position.set(4.4, 0.25, -1.8);
  escena.add(borde);

  var relleno = new THREE.DirectionalLight(0x8f9893, 0.22);
  relleno.position.set(0.2, -1.1, 2.4);
  escena.add(relleno);

  var metal = texturaMetal();
  var metalRuido = texturaMetalRuido();
  var matGrafito = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: metal,
    metalness: 0.14,
    roughness: 0.44,
    clearcoat: 0.36,
    clearcoatRoughness: 0.3,
    envMapIntensity: 0.22
  });
  var matCanto = new THREE.MeshPhysicalMaterial({
    color: 0x121614,
    metalness: 0.7,
    roughness: 0.3,
    clearcoat: 0.55,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.7
  });
  var matLosaIzq = matGrafito.clone();
  matLosaIzq.map = metalRuido;
  matLosaIzq.onBeforeCompile = function (shader) {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <dithering_fragment>",
      "#include <dithering_fragment>\nfloat grano = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);\ngl_FragColor.rgb += (grano - 0.5) * 0.02;"
    );
  };
  matLosaIzq.customProgramCacheKey = function () { return "losa-izq-grano"; };

  var grupo = new THREE.Group();
  escena.add(grupo);

  var ancho = 1.22;
  var alto = 2.24;
  var grosor = 0.28;
  var radio = 0.02;
  var hueco = 0.008;
  var mitadAncho = ancho / 2;
  var capas = 3;
  var losas = [];
  var solido = new THREE.Mesh(geometriaLosa(ancho, alto, grosor, radio), matGrafito);
  grupo.add(solido);
  var brilloAlto = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho * 0.86, 0.028),
    new THREE.MeshBasicMaterial({
      map: texturaBrillo(),
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  brilloAlto.position.set(0, alto * 0.5 + 0.004, grosor * 0.5 + 0.052);
  grupo.add(brilloAlto);
  var i;
  for (i = 0; i < capas; i++) {
    var lado;
    for (lado = -1; lado <= 1; lado += 2) {
      var geo = geometriaMitad(mitadAncho, alto, grosor, radio, lado);
      var malla = new THREE.Mesh(geo, i === 0 ? (lado < 0 ? matLosaIzq : matGrafito) : matCanto);
      malla.position.z = -i * (grosor + 0.014);
      malla.userData.lado = lado;
      malla.userData.capa = i;
      malla.visible = false;
      grupo.add(malla);
      losas.push(malla);
    }
  }
  var fantasmas = [];
  for (i = 0; i < losas.length; i++) {
    if (losas[i].userData.capa !== 0) continue;
    var fantasma = losas[i].clone();
    fantasma.material = losas[i].material.clone();
    fantasma.material.transparent = true;
    fantasma.material.opacity = 0;
    fantasma.material.depthWrite = false;
    fantasma.visible = false;
    grupo.add(fantasma);
    fantasmas.push(fantasma);
  }

  var fisura = new THREE.Mesh(
    new THREE.PlaneGeometry(0.007, 1.62),
    new THREE.MeshBasicMaterial({
      map: texturaLuz(true),
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false
    })
  );
  var halo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.11, 1.7),
    new THREE.MeshBasicMaterial({
      map: texturaLuz(false),
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false
    })
  );
  var bloom = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.42),
    new THREE.MeshBasicMaterial({
      map: texturaBloom(),
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false
    })
  );
  grupo.add(fisura);
  grupo.add(halo);
  grupo.add(bloom);

  var luzFisura = new THREE.PointLight(0xe7f8dc, 0.22, 2.4, 2);
  luzFisura.position.set(0, 0, 0.22);
  grupo.add(luzFisura);

  var reflejo = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.42),
    new THREE.MeshBasicMaterial({
      map: texturaReflejo(),
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true
    })
  );
  reflejo.renderOrder = 3;
  escena.add(reflejo);

  var sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 0.42),
    new THREE.MeshBasicMaterial({
      map: texturaSombra(),
      transparent: true,
      opacity: 0.46,
      depthWrite: false
    })
  );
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
    renderer.toneMappingExposure = esMovilAhora ? 1.2 : 1.16;
    hemi.intensity = esMovilAhora ? 1.28 : 1.2;
    principal.intensity = esMovilAhora ? 1.85 : 1.7;
    camara.aspect = anchoC / altoC;
    camara.updateProjectionMatrix();
    var distBase = esMovilAhora ? 7.35 : 7.15;
    var altoVista = 2 * distBase * Math.tan((28 * Math.PI / 180) / 2);
    var anchoVista = altoVista * (anchoC / Math.max(1, altoC));
    var giroBase = 25 * Math.PI / 180;
    var anchoProy = ancho * Math.cos(giroBase) + grosor * Math.sin(giroBase);
    var escala = esMovilAhora
      ? (0.80 * anchoVista) / anchoProy
      : (0.64 * altoVista) / alto;
    var altoVisual = alto * 1.06;
    if (esMovilAhora) {
      var linea = document.querySelector(".hero-linea");
      var tope = linea ? linea.getBoundingClientRect().bottom + 64 : altoC * 0.34;
      var suelo = altoC - 22;
      var sombraPx = 48;
      var cabe = Math.max(80, suelo - tope - sombraPx);
      var escalaMax = (0.80 * anchoVista) / anchoProy;
      var escalaMin = (0.74 * anchoVista) / anchoProy;
      escala = escalaMax;
      var altoPx = (altoVisual * escala / altoVista) * altoC;
      if (altoPx > cabe) escala *= cabe / altoPx;
      if (escala < escalaMin) {
        var altoMin = (altoVisual * escalaMin / altoVista) * altoC;
        if (altoMin <= cabe) escala = escalaMin;
      }
    }
    grupo.scale.setScalar(escala);
    var xMundo = esMovilAhora ? 0 : 0.14 * anchoVista;
    var yMundo = 0.02;
    if (esMovilAhora) {
      var lineaMovil = document.querySelector(".hero-linea");
      var topeMovil = lineaMovil ? lineaMovil.getBoundingClientRect().bottom + 64 : altoC * 0.34;
      var altoPxMovil = (altoVisual * escala / altoVista) * altoC;
      var centroPx = topeMovil + altoPxMovil / 2;
      yMundo = (0.5 - centroPx / altoC) * altoVista;
    }
    grupo.position.set(xMundo, yMundo, 0);
    sombra.scale.set(escala * 1.05, escala, 1);
    sombra.position.set(grupo.position.x, grupo.position.y - (alto * escala) / 2 - 0.06, grupo.position.z - 0.28);
    reflejo.scale.set(escala, escala, 1);
    reflejo.position.set(grupo.position.x, grupo.position.y - (alto * escala) / 2 - 0.28 * escala, grupo.position.z - 0.02);
  }

  function aplicar(p, tiempo) {
    var abre = rango(p, 0.18, 0.42);
    var sale = rango(p, movil ? 0.5 : 0.52, movil ? 0.86 : 0.86);
    var centra = rango(p, 0.2, 0.46);
    var dolly = rango(p, movil ? 0.24 : 0.26, 0.9);
    var respira = reducido ? 0 : Math.sin((tiempo - t0) / 1800) * 0.5 + 0.5;
    var reposo = reducido ? 0 : Math.sin((tiempo - t0) / 2800) * 0.018;

    var zLejos = movil ? 7.35 : 7.15;
    var zCerca = zLejos / 6;
    camara.position.z = lerp(zLejos, zCerca, dolly);
    var miraX = movil ? 0 : lerp(0, grupo.position.x, Math.max(centra, dolly));
    var miraY = movil
      ? 0
      : lerp(0.04, grupo.position.y, centra);
    camara.position.x = miraX;
    camara.position.y = movil ? 0 : lerp(0.04, grupo.position.y, Math.max(centra, dolly));
    camara.lookAt(miraX, miraY, 0);

    var pulso = 0.7 + respira * 0.28 + abre * 0.14;
    fisura.material.opacity = clamp(pulso, 0.62, 1);
    halo.material.opacity = 0.3 + respira * 0.08 + abre * 0.06 + dolly * 0.06;
    bloom.material.opacity = 0.58 + respira * 0.08 + abre * 0.06;
    halo.scale.set(lerp(1, 1.7, abre), lerp(1, 1.06, abre), 1);
    bloom.scale.setScalar(lerp(1, 1.35, abre));
    fisura.scale.set(lerp(1, 1.35, abre), 1, 1);
    luzFisura.intensity = 0.12 + respira * 0.04 + abre * 0.08 + sale * 0.06;

    frenteZ = grosor * 0.5 + 0.05;
    fisura.position.set(0, 0, frenteZ + 0.006);
    halo.position.set(0, 0, frenteZ + 0.006);
    bloom.position.set(0, 0, frenteZ + 0.006);
    luzFisura.position.set(0, 0, frenteZ + 0.02);

    var cerrado = abre < 0.92;
    solido.visible = cerrado && dolly < 0.72;
    brilloAlto.visible = solido.visible;
    var estira = 1 + Math.sin(sale * Math.PI) * 0.22;
    var velo = reducido ? 0 : Math.sin(sale * Math.PI) * 0.2;
    for (var k = 0; k < losas.length; k++) {
      var lado = losas[k].userData.lado;
      var capa = losas[k].userData.capa;
      var base = lado * (hueco / 2);
      var viaje = Math.max(0, abre - 0.92) * (0.12 + capa * 0.02) + sale * ((movil ? 0.62 : 0.78) + capa * 0.03);
      losas[k].position.x = base + lado * viaje;
      losas[k].position.y = lado * abre * 0.012;
      losas[k].rotation.y = lado * abre * 0.08;
      losas[k].rotation.z = lado * sale * 0.015;
      losas[k].position.z = -capa * (grosor + 0.014);
      losas[k].scale.x = estira;
      var fuera = Math.abs(losas[k].position.x) > (movil ? 2.4 : 2.85) && sale > 0.92;
      losas[k].visible = !cerrado && !fuera && sale < 0.995;
    }
    for (var f = 0; f < fantasmas.length; f++) {
      var origen = null;
      for (var o = 0; o < losas.length; o++) {
        if (losas[o].userData.capa === 0 && losas[o].userData.lado === fantasmas[f].userData.lado) origen = losas[o];
      }
      if (!origen) continue;
      fantasmas[f].position.copy(origen.position);
      fantasmas[f].position.x -= origen.userData.lado * 0.09 * Math.sin(sale * Math.PI);
      fantasmas[f].rotation.copy(origen.rotation);
      fantasmas[f].scale.copy(origen.scale);
      fantasmas[f].material.opacity = velo;
      fantasmas[f].visible = origen.visible && velo > 0.02;
    }

    var luzVisible = dolly < 0.995;
    fisura.visible = luzVisible;
    halo.visible = luzVisible;
    bloom.visible = luzVisible;

    suaveX += (punteroX - suaveX) * 0.06;
    suaveY += (punteroY - suaveY) * 0.06;
    var giroCursor = reducido ? 0 : suaveX * 0.14;
    var giroScroll = reducido ? 0 : p * 0.1;
    grupo.rotation.y = lerp(0.436 + reposo + giroCursor + giroScroll, 0, Math.max(centra, dolly));
    grupo.rotation.x = reducido ? -0.04 : -0.05 + suaveY * 0.06 * (1 - dolly);
    grupo.position.z = 0;

    sombra.material.opacity = 0.4 * (1 - dolly);
    sombra.visible = dolly < 0.92;
    sombra.position.x = grupo.position.x;
    sombra.position.y = grupo.position.y - (alto * grupo.scale.y) / 2 - 0.06;
    sombra.quaternion.copy(camara.quaternion);
    reflejo.material.opacity = 0.5 * (1 - dolly) * (0.88 + respira * 0.12);
    reflejo.visible = dolly < 0.9;
    reflejo.position.x = grupo.position.x;
    reflejo.position.y = grupo.position.y - (alto * grupo.scale.y) / 2 - 0.3 * grupo.scale.y;
    reflejo.quaternion.copy(camara.quaternion);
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
