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
let pulsos = [];
let flujos = [];
let textura = null;
let rafGlobo = 0;
let rafServicio = 0;
let reloj = 0;
let servicioCtx = null;
let THREE = null;
let ultimoGlobo = 0;
let ultimoServicio = 0;
let globoPedido = false;
let globoIniciando = false;

function esMovil() {
  return mobileMq.matches || window.innerWidth < 800;
}

function dprMax() {
  return esMovil() ? 1.25 : 2;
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

function crearAtmosfera() {
  const segs = esMovil() ? 28 : 40;
  const geo = new THREE.SphereGeometry(1.045, segs, segs);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color('#9BD67F') }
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
      '  float f = pow(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.4);',
      '  gl_FragColor = vec4(uColor, 1.0) * f * 0.55;',
      '}'
    ].join('\n')
  });
  return new THREE.Mesh(geo, mat);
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
  const matTubo = new THREE.MeshBasicMaterial({
    color: 0x509E2F,
    transparent: true,
    opacity: 0.88
  });
  pares.forEach(function (par, i) {
    const a = latLonAVec3(par[0][0], par[0][1], 1.01);
    const b = latLonAVec3(par[1][0], par[1][1], 1.01);
    const curva = curvaArco(a, b, 0.18 + (i % 3) * 0.04);
    const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, esMovil() ? 28 : 48, 0.0042, 6, false), matTubo);
    grupo.add(tubo);
    const pulso = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x9BD67F })
    );
    grupo.add(pulso);
    pulsos.push({ mesh: pulso, curva: curva, fase: i * 0.14 });
  });
  return grupo;
}

function crearSistema() {
  const grupo = new THREE.Group();
  const nodos = [
    [10.48, -66.90],
    [10.16, -68.00],
    [10.67, -71.61],
    [10.07, -69.32],
    [10.14, -64.68],
    [8.35, -62.64]
  ];
  const matNodo = new THREE.MeshBasicMaterial({ color: 0x9BD67F });
  nodos.forEach(function (n) {
    const p = latLonAVec3(n[0], n[1], 1.02);
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 12), matNodo);
    m.position.copy(p);
    grupo.add(m);
  });
  const enlaces = [[0, 1], [1, 3], [3, 2], [0, 4], [4, 5], [1, 0]];
  const matFlujo = new THREE.MeshBasicMaterial({ color: 0x509E2F, transparent: true, opacity: 0.9 });
  enlaces.forEach(function (e, i) {
    const a = latLonAVec3(nodos[e[0]][0], nodos[e[0]][1], 1.015);
    const b = latLonAVec3(nodos[e[1]][0], nodos[e[1]][1], 1.015);
    const curva = curvaArco(a, b, 0.05);
    grupo.add(new THREE.Mesh(new THREE.TubeGeometry(curva, esMovil() ? 16 : 24, 0.0036, 5, false), matFlujo));
    const bola = new THREE.Mesh(
      new THREE.SphereGeometry(0.012, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x9BD67F })
    );
    grupo.add(bola);
    flujos.push({ mesh: bola, curva: curva, fase: i * 0.17 });
  });
  grupo.visible = false;
  return grupo;
}

function aplicarProgreso(p) {
  if (!tierra) return;
  const t = Math.max(0, Math.min(1, p));
  const zoom = t;
  const cierre = esMovil() ? 0.62 : 1.14;
  camera.position.z = 3.08 - zoom * cierre;
  camera.position.y = 0.04 + zoom * 0.14;
  camera.lookAt(0, zoom * 0.10, 0);

  const idle = reduce ? 0 : reloj * 0.028;
  const destinoY = -0.50;
  const destinoX = -0.18;
  tierra.rotation.y = idle * (1 - zoom) + destinoY * zoom;
  tierra.rotation.x = destinoX * zoom;
  atmosfera.rotation.copy(tierra.rotation);
  grupoArcos.rotation.copy(tierra.rotation);
  grupoSistema.rotation.copy(tierra.rotation);

  const mezcla = Math.max(0, Math.min(1, (t - 0.42) / 0.38));
  grupoArcos.visible = mezcla < 0.98;
  grupoSistema.visible = mezcla > 0.08;
  grupoArcos.traverse(function (obj) {
    if (obj.material && obj.material.opacity !== undefined && obj.material.transparent) {
      obj.material.opacity = 0.88 * (1 - mezcla);
    }
  });
  grupoSistema.traverse(function (obj) {
    if (obj.material && obj.material.opacity !== undefined) {
      obj.material.transparent = true;
      obj.material.opacity = mezcla;
    }
  });

  if (heroCopy) {
    const fade = t < 0.12 ? 1 : Math.max(0, 1 - (t - 0.12) / 0.38);
    heroCopy.style.opacity = String(fade);
    heroCopy.style.transform = 'translateY(' + (t * -22).toFixed(1) + 'px)';
  }
  if (faseEl) {
    faseEl.textContent = t < 0.28 ? 'Órbita' : (t < 0.72 ? 'Acercamiento' : 'Venezuela');
  }
}

function dibujarGlobo(ahora) {
  rafGlobo = 0;
  if (!globoListo || !globoVisible || document.hidden) return;
  const tAhora = ahora || 0;
  if (!reduce && tAhora - ultimoGlobo < 32) {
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
  const segs = esMovil() ? 32 : 56;
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, alpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x0B0B0C, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20);
  camera.position.set(0, 0.08, 3.15);

  const luzAmb = new THREE.AmbientLight(0x8aa0b8, 0.28);
  const luzSol = new THREE.DirectionalLight(0xfff4de, 1.55);
  luzSol.position.set(-2.4, 0.7, 1.6);
  const luzRelleno = new THREE.DirectionalLight(0x509E2F, 0.18);
  luzRelleno.position.set(2.2, -0.4, -1.2);
  scene.add(luzAmb, luzSol, luzRelleno);

  const ruta = (esMovil() || medidas.w < 900)
    ? '../assets/sistemas-cinematico/tierra-1k.webp'
    : '../assets/sistemas-cinematico/tierra-2k.webp';
  const loader = new THREE.TextureLoader();
  loader.load(ruta, function (tex) {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    textura = tex;
    const mat = new THREE.MeshPhongMaterial({
      map: tex,
      specular: new THREE.Color(0x1a2a33),
      shininess: 12
    });
    tierra = new THREE.Mesh(new THREE.SphereGeometry(1, segs, segs), mat);
    atmosfera = crearAtmosfera();
    grupoArcos = crearArcos();
    grupoSistema = crearSistema();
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

function nodosServicio(modo, w, h) {
  if (modo === 0) {
    return [
      [0.16, 0.28], [0.36, 0.18], [0.58, 0.30], [0.80, 0.20],
      [0.26, 0.58], [0.50, 0.68], [0.74, 0.54]
    ].map(function (p) { return [p[0] * w, p[1] * h]; });
  }
  if (modo === 1) {
    return [
      [0.16, 0.50], [0.32, 0.28], [0.32, 0.72], [0.52, 0.50],
      [0.70, 0.30], [0.70, 0.70], [0.86, 0.50]
    ].map(function (p) { return [p[0] * w, p[1] * h]; });
  }
  return [
    [0.50, 0.22], [0.28, 0.42], [0.72, 0.42], [0.22, 0.70],
    [0.50, 0.62], [0.78, 0.70], [0.50, 0.84]
  ].map(function (p) { return [p[0] * w, p[1] * h]; });
}

function enlacesServicio(modo) {
  if (modo === 0) return [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 6], [2, 5]];
  if (modo === 1) return [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]];
  return [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5], [3, 6], [4, 6], [5, 6]];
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
  const g = ctx.createRadialGradient(w * 0.5, h * 0.38, 20, w * 0.5, h * 0.5, Math.min(w, h) * 0.7);
  g.addColorStop(0, '#163016');
  g.addColorStop(1, '#0B0B0C');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(155,214,127,0.10)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const modo = piezaActiva;
  const nodos = nodosServicio(modo, w, h);
  const links = enlacesServicio(modo);
  ctx.lineWidth = 1.6;
  links.forEach(function (par, i) {
    const a = nodos[par[0]];
    const b = nodos[par[1]];
    ctx.strokeStyle = '#509E2F';
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 24, b[0], b[1]);
    ctx.stroke();
    if (!reduce) {
      const u = (reloj * 0.25 + i * 0.13) % 1;
      const qx = (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * ((a[0] + b[0]) / 2) + u * u * b[0];
      const qy = (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * ((a[1] + b[1]) / 2 - 24) + u * u * b[1];
      ctx.fillStyle = '#9BD67F';
      ctx.beginPath();
      ctx.arc(qx, qy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  nodos.forEach(function (n) {
    ctx.fillStyle = 'rgba(155,214,127,0.18)';
    ctx.beginPath();
    ctx.arc(n[0], n[1], 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9BD67F';
    ctx.beginPath();
    ctx.arc(n[0], n[1], 4.2, 0, Math.PI * 2);
    ctx.fill();
  });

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
