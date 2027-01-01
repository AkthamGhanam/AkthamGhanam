const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileMq = window.matchMedia('(max-width: 900px)');

const escena = document.getElementById('escena');
const pin = document.getElementById('pin');
const canvas = document.getElementById('globo');
const heroCopy = document.getElementById('heroCopy');
const faseEl = document.getElementById('fase');
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
const servicios = document.getElementById('servicios');
const serviciosPin = document.getElementById('serviciosPin');
const lienzoServicio = document.getElementById('lienzoServicio');
const piezas = Array.from(document.querySelectorAll('.servicio'));

const medidas = {
  w: 0,
  h: 0,
  dpr: 1,
  radio: 0,
  servicioW: 0,
  servicioH: 0
};

const CIUDADES = [
  { id: 'ccs', nombre: 'Caracas', lat: 10.4806, lon: -66.9036 },
  { id: 'vlc', nombre: 'Valencia', lat: 10.1620, lon: -68.0077 },
  { id: 'mcb', nombre: 'Maracaibo', lat: 10.6666, lon: -71.6125 },
  { id: 'bqt', nombre: 'Barquisimeto', lat: 10.0678, lon: -69.3228 },
  { id: 'bla', nombre: 'Barcelona', lat: 10.1360, lon: -64.6860 },
  { id: 'cgy', nombre: 'Ciudad Guayana', lat: 8.3510, lon: -62.6410 },
  { id: 'mrd', nombre: 'Mérida', lat: 8.5890, lon: -71.1440 },
  { id: 'scr', nombre: 'San Cristóbal', lat: 7.7660, lon: -72.2250 },
  { id: 'mtr', nombre: 'Maturín', lat: 9.7457, lon: -63.1832 },
  { id: 'pfg', nombre: 'Punto Fijo', lat: 11.6915, lon: -70.1990 }
];

const ENLACES = [
  ['mcb', 'bqt'], ['bqt', 'vlc'], ['vlc', 'ccs'], ['ccs', 'bla'],
  ['bla', 'mtr'], ['mtr', 'cgy'], ['bqt', 'mrd'], ['mrd', 'scr'],
  ['mcb', 'pfg'], ['ccs', 'cgy']
];

let progresoGlobo = reduce ? 1 : 0;
let progresoServicio = reduce ? 1 : 0;
let piezaActiva = 0;
let globoListo = false;
let globoVisible = true;
let servicioVisible = false;
let renderer = null;
let scene = null;
let camera = null;
let tierra = null;
let atmosfera = null;
let grupoArcos = null;
let grupoSistema = null;
let grupoCosta = null;
let pulsos = [];
let flujos = [];
let nodosSistema = [];
let textura = null;
let costaDatos = null;
let rafGlobo = 0;
let rafServicio = 0;
let reloj = 0;
let servicioCtx = null;
let THREE = null;
let ultimoGlobo = 0;
let ultimoServicio = 0;
let globoPedido = false;
let globoIniciando = false;
let costaPedida = false;
let extremosArco = [];
let tubosArco = [];
let radioArcos = 0;
let vecFoco = null;
let vecDir = null;
let vecFrente = null;

function esMovil() {
  return mobileMq.matches || window.innerWidth < 800;
}

function dprMax() {
  return esMovil() ? 1.5 : 2;
}

function medir() {
  const w = Math.max(1, pin.clientWidth);
  const h = Math.max(1, pin.clientHeight);
  medidas.w = w;
  medidas.h = h;
  medidas.dpr = Math.min(window.devicePixelRatio || 1, dprMax());
  medidas.radio = Math.min(w, h);
  if (lienzoServicio) {
    const caja = lienzoServicio.parentElement;
    medidas.servicioW = Math.max(1, caja.clientWidth);
    medidas.servicioH = Math.max(1, caja.clientHeight);
  }
}

function aplicarTamanoCanvas() {
  if (!renderer) return;
  renderer.setPixelRatio(medidas.dpr);
  renderer.setSize(medidas.w, medidas.h, false);
  camera.aspect = medidas.w / medidas.h;
  camera.fov = esMovil() ? 56 : 36;
  camera.updateProjectionMatrix();
}

function latLonAVec3(lat, lon, radio) {
  const phi = (90 - lat) * Math.PI / 180;
  const theta = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(
    -radio * Math.sin(phi) * Math.cos(theta),
    radio * Math.cos(phi),
    radio * Math.sin(phi) * Math.sin(theta)
  );
}

function curvaArco(a, b, altura) {
  const medio = a.clone().add(b).multiplyScalar(0.5);
  medio.normalize().multiplyScalar(1 + altura);
  return new THREE.QuadraticBezierCurve3(a, medio, b);
}

function ciudadPorId(id) {
  for (let i = 0; i < CIUDADES.length; i++) {
    if (CIUDADES[i].id === id) return CIUDADES[i];
  }
  return CIUDADES[0];
}

function rutaTextura() {
  if (!esMovil() && medidas.w >= 900) return '../assets/sistemas-cinematico/tierra-4k.webp';
  if ((window.devicePixelRatio || 1) >= 2) return '../assets/sistemas-cinematico/tierra-2k.webp';
  return '../assets/sistemas-cinematico/tierra-1k.webp';
}

function crearAtmosfera() {
  const segs = esMovil() ? 36 : 56;
  const geo = new THREE.SphereGeometry(1.085, segs, segs);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color('#7dceb8') }
    },
    vertexShader: [
      'varying vec3 vNormal;',
      'void main(){',
      '  vNormal = normalize(normalMatrix * normal);',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform vec3 uColor;',
      'varying vec3 vNormal;',
      'void main(){',
      '  float f = pow(0.78 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.1);',
      '  gl_FragColor = vec4(uColor, 1.0) * f * 0.95;',
      '}'
    ].join('\n')
  });
  return new THREE.Mesh(geo, mat);
}

function materialTierra(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: tex },
      uSun: { value: new THREE.Vector3(-1.7, 0.45, 1.85).normalize() }
    },
    vertexShader: [
      'varying vec2 vUv;',
      'varying vec3 vNormal;',
      'varying vec3 vView;',
      'void main(){',
      '  vUv = uv;',
      '  vNormal = normalize(normalMatrix * normal);',
      '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
      '  vView = -mv.xyz;',
      '  gl_Position = projectionMatrix * mv;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform sampler2D uMap;',
      'uniform vec3 uSun;',
      'varying vec2 vUv;',
      'varying vec3 vNormal;',
      'varying vec3 vView;',
      'void main(){',
      '  vec3 n = normalize(vNormal);',
      '  vec3 vista = normalize(vView);',
      '  vec3 sol = normalize(uSun);',
      '  vec3 muestra = texture2D(uMap, vUv).rgb;',
      '  vec3 albedo = pow(muestra, vec3(2.2));',
      '  float ndl = dot(n, sol);',
      '  float dia = smoothstep(-0.12, 0.32, ndl);',
      '  float luz = 0.34 + dia * 0.98;',
      '  float oceano = smoothstep(0.04, 0.22, muestra.b - muestra.r);',
      '  vec3 medio = normalize(sol + vista);',
      '  float spec = pow(max(dot(n, medio), 0.0), 48.0) * oceano * dia * 0.62;',
      '  vec3 color = albedo * luz + vec3(spec);',
      '  color = pow(color, vec3(1.0 / 2.2));',
      '  gl_FragColor = vec4(color, 1.0);',
      '}'
    ].join('\n')
  });
}

function materialArco() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color('#9BD67F') },
      uOpacity: { value: 0.95 }
    },
    vertexShader: [
      'varying vec2 vUv;',
      'void main(){',
      '  vUv = uv;',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform vec3 uColor;',
      'uniform float uOpacity;',
      'varying vec2 vUv;',
      'void main(){',
      '  float fade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);',
      '  gl_FragColor = vec4(uColor, uOpacity * fade);',
      '}'
    ].join('\n')
  });
}

function crearArcos() {
  const grupo = new THREE.Group();
  const pares = [
    [[10.48, -66.90], [40.71, -74.00]],
    [[10.48, -66.90], [40.42, -3.70]],
    [[10.16, -68.00], [25.76, -80.19]],
    [[10.67, -71.61], [19.43, -99.13]],
    [[8.35, -62.64], [-23.55, -46.63]],
    [[10.48, -66.90], [51.51, -0.13]],
    [[10.07, -69.32], [4.71, -74.07]]
  ];
  pares.forEach(function (par, i) {
    const a = latLonAVec3(par[0][0], par[0][1], 1.012);
    const b = latLonAVec3(par[1][0], par[1][1], 1.012);
    const curva = curvaArco(a, b, 0.16 + (i % 3) * 0.035);
    const tubo = new THREE.Mesh(
      new THREE.TubeGeometry(curva, esMovil() ? 28 : 48, 0.00115, 4, false),
      materialArco()
    );
    grupo.add(tubo);
    tubosArco.push({ mesh: tubo, curva: curva });
    const origen = new THREE.Mesh(
      new THREE.SphereGeometry(1, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x9BD67F })
    );
    origen.position.copy(a);
    const destino = origen.clone();
    destino.position.copy(b);
    grupo.add(origen, destino);
    extremosArco.push(origen, destino);
    const pulso = new THREE.Mesh(
      new THREE.SphereGeometry(1, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xE7F6DC })
    );
    grupo.add(pulso);
    pulsos.push({ mesh: pulso, curva: curva, fase: i * 0.14 });
  });
  return grupo;
}

function crearSistema() {
  const grupo = new THREE.Group();
  const matNodo = new THREE.MeshBasicMaterial({ color: 0xE7F6DC });
  const matHalo = new THREE.MeshBasicMaterial({
    color: 0x9BD67F,
    transparent: true,
    opacity: 0.28,
    depthWrite: false
  });
  CIUDADES.forEach(function (ciudad) {
    const p = latLonAVec3(ciudad.lat, ciudad.lon, 1.014);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 12), matHalo);
    const nodo = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 12), matNodo);
    halo.position.copy(p);
    nodo.position.copy(p);
    grupo.add(halo, nodo);
    nodosSistema.push({ halo: halo, nodo: nodo });
  });
  const matFlujo = new THREE.MeshBasicMaterial({
    color: 0x509E2F,
    transparent: true,
    opacity: 0.92
  });
  ENLACES.forEach(function (par, i) {
    const aCiudad = ciudadPorId(par[0]);
    const bCiudad = ciudadPorId(par[1]);
    const a = latLonAVec3(aCiudad.lat, aCiudad.lon, 1.016);
    const b = latLonAVec3(bCiudad.lat, bCiudad.lon, 1.016);
    const curva = curvaArco(a, b, 0.018);
    grupo.add(new THREE.Mesh(
      new THREE.TubeGeometry(curva, esMovil() ? 18 : 28, 0.0007, 4, false),
      matFlujo
    ));
    const bola = new THREE.Mesh(
      new THREE.SphereGeometry(1, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x9BD67F })
    );
    grupo.add(bola);
    flujos.push({ mesh: bola, curva: curva, fase: i * 0.11 });
  });
  grupo.visible = false;
  return grupo;
}

function anillosDe(geom) {
  const salida = [];
  if (!geom) return salida;
  if (geom.type === 'Polygon') {
    geom.coordinates.forEach(function (anillo) { salida.push(anillo); });
  } else if (geom.type === 'MultiPolygon') {
    geom.coordinates.forEach(function (poly) {
      poly.forEach(function (anillo) { salida.push(anillo); });
    });
  }
  return salida;
}

function crearCosta(datos) {
  const grupo = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xB6F08A });
  const matBrillo = new THREE.MeshBasicMaterial({
    color: 0x9BD67F,
    transparent: true,
    opacity: 0.35,
    depthWrite: false
  });
  const features = datos && datos.features ? datos.features : [];
  features.forEach(function (feature) {
    anillosDe(feature.geometry).forEach(function (anillo) {
      if (!anillo || anillo.length < 3) return;
      const salto = esMovil() && anillo.length > 160 ? 2 : 1;
      const puntos = [];
      for (let i = 0; i < anillo.length; i += salto) {
        puntos.push(latLonAVec3(anillo[i][1], anillo[i][0], 1.01));
      }
      if (puntos.length < 3) return;
      const curva = new THREE.CatmullRomCurve3(puntos, true, 'centripetal');
      const pasos = Math.min(esMovil() ? 140 : 240, Math.max(48, puntos.length));
      grupo.add(new THREE.Mesh(new THREE.TubeGeometry(curva, pasos, 0.00105, 4, true), mat));
      grupo.add(new THREE.Mesh(new THREE.TubeGeometry(curva, pasos, 0.0021, 4, true), matBrillo));
    });
  });
  grupo.visible = false;
  return grupo;
}

function pedirCosta() {
  if (costaPedida) return;
  costaPedida = true;
  fetch('../assets/sistemas-cinematico/venezuela-admin0.json')
    .then(function (res) { return res.json(); })
    .then(function (datos) {
      costaDatos = datos;
      if (grupoSistema && THREE && !grupoCosta) {
        grupoCosta = crearCosta(datos);
        grupoSistema.add(grupoCosta);
      }
    })
    .catch(function () {
      costaPedida = false;
    });
}

function mundoPorPixel(px) {
  const dist = Math.max(0.18, camera.position.length() - 1);
  const vFov = camera.fov * Math.PI / 180;
  return px * (2 * Math.tan(vFov / 2) * dist) / Math.max(1, medidas.h);
}

function escalarSistema() {
  const nodo = mundoPorPixel(esMovil() ? 2.4 : 2.6);
  const halo = mundoPorPixel(esMovil() ? 5.2 : 5.6);
  const flujo = mundoPorPixel(1.3);
  const extremo = mundoPorPixel(1.6);
  const pulso = mundoPorPixel(2.1);
  nodosSistema.forEach(function (item) {
    item.nodo.scale.setScalar(nodo);
    item.halo.scale.setScalar(halo);
  });
  flujos.forEach(function (item) {
    item.mesh.scale.setScalar(flujo);
  });
  extremosArco.forEach(function (mesh) {
    mesh.scale.setScalar(extremo);
  });
  pulsos.forEach(function (item) {
    item.mesh.scale.setScalar(pulso);
  });
}

function ajustarGrosorArcos() {
  if (!THREE || !tubosArco.length) return;
  const radio = Math.max(0.00022, mundoPorPixel(0.9));
  if (radioArcos && Math.abs(radio - radioArcos) / radio < 0.14) return;
  radioArcos = radio;
  const pasos = esMovil() ? 28 : 48;
  tubosArco.forEach(function (item) {
    item.mesh.geometry.dispose();
    item.mesh.geometry = new THREE.TubeGeometry(item.curva, pasos, radio, 4, false);
  });
}

function distanciaInicio() {
  if (!esMovil()) return 3.02;
  const aspecto = medidas.w / Math.max(1, medidas.h);
  const fov = (camera ? camera.fov : 56) * Math.PI / 180;
  return (2.28 / 0.9) / (2 * Math.tan(fov / 2) * Math.max(0.36, aspecto));
}

function distanciaFoco() {
  if (!esMovil()) {
    const aspecto = medidas.w / Math.max(1, medidas.h);
    const anchoPais = 0.235;
    const fov = camera.fov * Math.PI / 180;
    const distSuperficie = anchoPais / (0.86 * 2 * Math.tan(fov / 2) * Math.max(0.42, aspecto));
    return 1 + Math.min(1.35, Math.max(0.42, distSuperficie));
  }
  const aspecto = medidas.w / Math.max(1, medidas.h);
  const fov = camera.fov * Math.PI / 180;
  const distSuperficie = 0.235 / (0.58 * 2 * Math.tan(fov / 2) * Math.max(0.42, aspecto));
  return 1 + Math.max(0.52, distSuperficie * 0.70);
}

function aplicarProgreso(p) {
  if (!tierra) return;
  const t = Math.max(0, Math.min(1, p));
  const zoom = t;
  const idle = reduce ? 0 : reloj * 0.022;
  const destinoY = -0.41;
  const destinoX = -0.10;
  tierra.rotation.y = idle * (1 - zoom) + destinoY * zoom;
  tierra.rotation.x = destinoX * zoom;
  atmosfera.rotation.copy(tierra.rotation);
  grupoArcos.rotation.copy(tierra.rotation);
  grupoSistema.rotation.copy(tierra.rotation);

  const zFin = distanciaFoco();
  const z0 = distanciaInicio();
  const dist = z0 + (zFin - z0) * zoom;
  if (!vecFoco) {
    vecFoco = new THREE.Vector3();
    vecDir = new THREE.Vector3();
    vecFrente = new THREE.Vector3(0, 0.02, 1).normalize();
  }
  vecFoco.copy(latLonAVec3(7.1, -66.4, 1));
  vecFoco.applyEuler(tierra.rotation);
  vecDir.copy(vecFrente).lerp(vecFoco.clone().normalize(), zoom).normalize();
  camera.position.copy(vecDir.multiplyScalar(dist));
  camera.up.set(0, 1, 0);
  camera.lookAt(vecFoco.clone().multiplyScalar(zoom));

  const mezcla = Math.max(0, Math.min(1, (t - 0.38) / 0.34));
  grupoArcos.visible = mezcla < 0.98;
  grupoSistema.visible = mezcla > 0.04;
  if (grupoCosta) grupoCosta.visible = mezcla > 0.12;
  grupoArcos.traverse(function (obj) {
    if (obj.material && obj.material.uniforms && obj.material.uniforms.uOpacity) {
      obj.material.uniforms.uOpacity.value = 0.95 * (1 - mezcla);
    } else if (obj.material && obj.material.opacity !== undefined && obj.material.transparent) {
      obj.material.opacity = 1 - mezcla;
    }
  });
  grupoSistema.traverse(function (obj) {
    if (!obj.material || obj.material.opacity === undefined) return;
    if (obj.material.userData.base == null) obj.material.userData.base = obj.material.opacity;
    obj.material.transparent = true;
    obj.material.opacity = obj.material.userData.base * mezcla;
  });
  escalarSistema();
  ajustarGrosorArcos();

  if (heroCopy) {
    const fade = t < 0.06 ? 1 : Math.max(0, 1 - (t - 0.06) / 0.16);
    heroCopy.style.opacity = String(fade);
    heroCopy.style.transform = 'translateY(' + ((1 - fade) * -26).toFixed(1) + 'px)';
    heroCopy.style.visibility = fade <= 0.001 ? 'hidden' : 'visible';
  }
  if (faseEl) {
    faseEl.textContent = t < 0.28 ? 'Órbita' : (t < 0.7 ? 'Acercamiento' : 'Venezuela');
  }
}

function dibujarGlobo(ahora) {
  rafGlobo = 0;
  if (!globoListo || !globoVisible || document.hidden) return;
  const tAhora = ahora || 0;
  const intervalo = esMovil() ? 48 : 32;
  if (!reduce && tAhora - ultimoGlobo < intervalo) {
    rafGlobo = window.requestAnimationFrame(dibujarGlobo);
    return;
  }
  ultimoGlobo = tAhora;
  if (!reduce) reloj += 0.032;
  pulsos.forEach(function (p) {
    const u = (reloj * 0.18 + p.fase) % 1;
    p.mesh.position.copy(p.curva.getPoint(u));
  });
  flujos.forEach(function (p) {
    const u = (reloj * 0.22 + p.fase) % 1;
    p.mesh.position.copy(p.curva.getPoint(u));
  });
  aplicarProgreso(progresoGlobo);
  renderer.render(scene, camera);
  if (!reduce) rafGlobo = window.requestAnimationFrame(dibujarGlobo);
}

function pedirGlobo() {
  if (!rafGlobo && globoListo && globoVisible) {
    rafGlobo = window.requestAnimationFrame(dibujarGlobo);
  }
}

function iniciarGlobo() {
  if (globoListo || globoIniciando || !canvas || !THREE) return;
  globoIniciando = true;
  const segs = esMovil() ? 32 : 72;
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !esMovil(), alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x0B0B0C, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(esMovil() ? 56 : 36, 1, 0.08, 40);
  camera.position.set(0, 0.03, esMovil() ? 5.2 : 3.02);

  const loader = new THREE.TextureLoader();
  loader.load(rutaTextura(), function (tex) {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(esMovil() ? 2 : 8, renderer.capabilities.getMaxAnisotropy());
    textura = tex;
    tierra = new THREE.Mesh(new THREE.SphereGeometry(1, segs, segs), materialTierra(tex));
    atmosfera = crearAtmosfera();
    grupoArcos = crearArcos();
    grupoSistema = crearSistema();
    if (costaDatos) {
      grupoCosta = crearCosta(costaDatos);
      grupoSistema.add(grupoCosta);
    }
    scene.add(tierra, atmosfera, grupoArcos, grupoSistema);
    globoListo = true;
    medir();
    aplicarTamanoCanvas();
    aplicarProgreso(progresoGlobo);
    pedirGlobo();
    if (reduce) {
      progresoGlobo = 1;
      aplicarProgreso(1);
      renderer.render(scene, camera);
    }
  });
}

function programarGlobo() {
  const arrancar = function () {
    const cargar = function () {
      if (globoPedido) return;
      globoPedido = true;
      pedirCosta();
      import('./vendor/three.module.min.js').then(function (mod) {
        THREE = mod;
        iniciarGlobo();
      });
    };
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(cargar, { timeout: 1200 });
    } else {
      window.setTimeout(cargar, 220);
    }
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      globoVisible = entries[0].isIntersecting;
      if (globoVisible) {
        if (!globoListo) arrancar();
        else pedirGlobo();
      } else if (rafGlobo) {
        window.cancelAnimationFrame(rafGlobo);
        rafGlobo = 0;
      }
    }, { rootMargin: '120px' });
    io.observe(pin);
  } else {
    arrancar();
  }
}

function proyectarMapa(lon, lat, caja) {
  const minlon = -73.6;
  const maxlon = -59.6;
  const minlat = 0.4;
  const maxlat = 12.7;
  const x = caja.x + ((lon - minlon) / (maxlon - minlon)) * caja.w;
  const y = caja.y + ((maxlat - lat) / (maxlat - minlat)) * caja.h;
  return [x, y];
}

function dibujarSilueta(ctx, caja) {
  if (!costaDatos) return;
  ctx.save();
  ctx.beginPath();
  costaDatos.features.forEach(function (feature) {
    anillosDe(feature.geometry).forEach(function (anillo) {
      anillo.forEach(function (par, i) {
        const p = proyectarMapa(par[0], par[1], caja);
        if (i === 0) ctx.moveTo(p[0], p[1]);
        else ctx.lineTo(p[0], p[1]);
      });
      ctx.closePath();
    });
  });
  ctx.fillStyle = 'rgba(23, 54, 18, 0.92)';
  ctx.fill();
  ctx.strokeStyle = '#9BD67F';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function puntoCiudad(id, caja) {
  const c = ciudadPorId(id);
  return proyectarMapa(c.lon, c.lat, caja);
}

function etiquetaNodo(ctx, p, texto) {
  ctx.fillStyle = '#FAF9F6';
  ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(texto, p[0] + 8, p[1] - 8);
}

function dibujarNodo(ctx, p, activo) {
  ctx.fillStyle = activo ? 'rgba(155,214,127,0.22)' : 'rgba(155,214,127,0.12)';
  ctx.beginPath();
  ctx.arc(p[0], p[1], activo ? 9 : 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E7F6DC';
  ctx.beginPath();
  ctx.arc(p[0], p[1], 2.6, 0, Math.PI * 2);
  ctx.fill();
}

function dibujarServicio(ahora) {
  rafServicio = 0;
  if (!servicioCtx || !servicioVisible || document.hidden) return;
  const tAhora = ahora || 0;
  if (!reduce && tAhora - ultimoServicio < 32) {
    rafServicio = window.requestAnimationFrame(dibujarServicio);
    return;
  }
  ultimoServicio = tAhora;
  const w = medidas.servicioW;
  const h = medidas.servicioH;
  const dpr = medidas.dpr;
  if (lienzoServicio.width !== Math.round(w * dpr) || lienzoServicio.height !== Math.round(h * dpr)) {
    lienzoServicio.width = Math.round(w * dpr);
    lienzoServicio.height = Math.round(h * dpr);
  }
  const ctx = servicioCtx;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w * 0.5, h * 0.42, 20, w * 0.5, h * 0.5, Math.min(w, h) * 0.72);
  g.addColorStop(0, '#163016');
  g.addColorStop(1, '#0B0B0C');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const caja = {
    x: w * 0.08,
    y: h * 0.12,
    w: w * 0.84,
    h: h * 0.72
  };
  dibujarSilueta(ctx, caja);

  const modo = piezaActiva;
  if (modo === 0) {
    const a = puntoCiudad('mcb', caja);
    const b = puntoCiudad('ccs', caja);
    ctx.strokeStyle = 'rgba(155,214,127,0.28)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 36, b[0], b[1]);
    ctx.stroke();
    ctx.strokeStyle = '#C8F0A8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 36, b[0], b[1]);
    ctx.stroke();
    const u = reduce ? 1 : (reloj * 0.22) % 1;
    const qx = (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * ((a[0] + b[0]) / 2) + u * u * b[0];
    const qy = (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * (Math.min(a[1], b[1]) - 28) + u * u * b[1];
    ctx.fillStyle = '#E7F6DC';
    ctx.beginPath();
    ctx.arc(qx, qy, 5, 0, Math.PI * 2);
    ctx.fill();
    dibujarNodo(ctx, a, true);
    dibujarNodo(ctx, b, u > 0.92);
    etiquetaNodo(ctx, a, 'Maracaibo');
    etiquetaNodo(ctx, b, 'Caracas');
  } else if (modo === 1) {
    const a = puntoCiudad('vlc', caja);
    const b = puntoCiudad('cgy', caja);
    ctx.strokeStyle = 'rgba(80,158,47,0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
    const baseY = h * 0.86;
    ctx.strokeStyle = '#9BD67F';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = w * 0.1; x <= w * 0.9; x += 4) {
      const onda = Math.sin((x * 0.035) + reloj * 1.6) * 7 + Math.sin((x * 0.08) - reloj * 0.9) * 3;
      const y = baseY + (reduce ? 0 : onda);
      if (x === w * 0.1) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    const pulso = reduce ? 0.5 : (reloj * 0.28) % 1;
    ctx.fillStyle = '#E7F6DC';
    ctx.beginPath();
    ctx.arc(a[0] + (b[0] - a[0]) * pulso, a[1] + (b[1] - a[1]) * pulso, 3.6, 0, Math.PI * 2);
    ctx.fill();
    dibujarNodo(ctx, a, true);
    dibujarNodo(ctx, b, true);
    etiquetaNodo(ctx, a, 'Valencia');
    etiquetaNodo(ctx, b, 'Ciudad Guayana');
  } else {
    const centro = puntoCiudad('bqt', caja);
    const entrada = puntoCiudad('ccs', caja);
    const ciclo = reduce ? 0.7 : (reloj * 0.18) % 1;
    ctx.strokeStyle = '#509E2F';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(entrada[0], entrada[1]);
    ctx.lineTo(centro[0], centro[1]);
    ctx.stroke();
    if (ciclo < 0.45) {
      const u = ciclo / 0.45;
      ctx.fillStyle = '#E7F6DC';
      ctx.beginPath();
      ctx.arc(entrada[0] + (centro[0] - entrada[0]) * u, entrada[1] + (centro[1] - entrada[1]) * u, 3.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (ciclo < 0.62) {
      ctx.strokeStyle = '#9BD67F';
      ctx.beginPath();
      ctx.arc(centro[0], centro[1], 12 + (ciclo - 0.45) * 18, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const u = (ciclo - 0.62) / 0.38;
      ctx.fillStyle = '#9BD67F';
      ctx.beginPath();
      ctx.arc(centro[0] + (entrada[0] - centro[0]) * u, centro[1] + (entrada[1] - centro[1]) * u, 3.3, 0, Math.PI * 2);
      ctx.fill();
    }
    dibujarNodo(ctx, entrada, true);
    dibujarNodo(ctx, centro, ciclo >= 0.45);
    etiquetaNodo(ctx, entrada, 'Caracas');
    etiquetaNodo(ctx, centro, 'Barquisimeto');
  }

  if (!reduce) {
    reloj += 0.032;
    rafServicio = window.requestAnimationFrame(dibujarServicio);
  }
}

function pedirServicio() {
  if (!rafServicio && servicioVisible) {
    rafServicio = window.requestAnimationFrame(dibujarServicio);
  }
}

function activarPieza(i) {
  piezaActiva = i;
  piezas.forEach(function (el, idx) {
    el.classList.toggle('activo', idx === i);
  });
}

function iniciarScroll() {
  if (reduce || !window.gsap || !window.ScrollTrigger) {
    progresoGlobo = 1;
    activarPieza(2);
    return;
  }
  window.gsap.registerPlugin(window.ScrollTrigger);
  if (window.gsap.ticker && window.gsap.ticker.fps) window.gsap.ticker.fps(30);
  window.ScrollTrigger.create({
    trigger: escena,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.55,
    onUpdate: function (self) {
      progresoGlobo = self.progress;
      pedirGlobo();
    }
  });
  window.ScrollTrigger.create({
    trigger: servicios,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.4,
    onUpdate: function (self) {
      progresoServicio = self.progress;
      const i = progresoServicio < 0.34 ? 0 : (progresoServicio < 0.67 ? 1 : 2);
      if (i !== piezaActiva) activarPieza(i);
      pedirServicio();
    }
  });
}

function menuToggle(abrir) {
  const on = abrir === undefined ? !menu.classList.contains('abierto') : abrir;
  menu.classList.toggle('abierto', on);
  burger.classList.toggle('on', on);
  burger.setAttribute('aria-expanded', on ? 'true' : 'false');
  burger.setAttribute('aria-label', on ? 'Cerrar menú' : 'Abrir menú');
  document.body.classList.toggle('sin-scroll', on);
}

function iniciarMenu() {
  if (!burger || !menu) return;
  burger.addEventListener('click', function () { menuToggle(); });
  menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { menuToggle(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') menuToggle(false);
  });
}

function iniciarServicio() {
  if (!lienzoServicio) return;
  servicioCtx = lienzoServicio.getContext('2d');
  pedirCosta();
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      servicioVisible = entries[0].isIntersecting;
      if (servicioVisible) pedirServicio();
      else if (rafServicio) {
        window.cancelAnimationFrame(rafServicio);
        rafServicio = 0;
      }
    }, { rootMargin: '80px' });
    io.observe(serviciosPin);
  } else {
    servicioVisible = true;
    pedirServicio();
  }
}

let resizeTimer = 0;
function alRedimensionar() {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(function () {
    medir();
    aplicarTamanoCanvas();
    pedirGlobo();
    pedirServicio();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }, 120);
}

medir();
iniciarMenu();
iniciarServicio();
programarGlobo();

function cuandoLibs() {
  iniciarScroll();
}
if (document.readyState === 'complete') cuandoLibs();
else window.addEventListener('load', cuandoLibs);

window.addEventListener('resize', alRedimensionar);
document.addEventListener('visibilitychange', function () {
  if (document.hidden) {
    if (rafGlobo) {
      window.cancelAnimationFrame(rafGlobo);
      rafGlobo = 0;
    }
    if (rafServicio) {
      window.cancelAnimationFrame(rafServicio);
      rafServicio = 0;
    }
  } else {
    pedirGlobo();
    pedirServicio();
  }
});
if (reduce) {
  activarPieza(0);
  piezas.forEach(function (el) { el.classList.add('activo'); });
}
