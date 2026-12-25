(function () {
  var root = document.querySelector(".sec-pelusos");
  if (!root) return;
  var reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var stage = root.querySelector(".stage");
  var h1 = root.querySelector("#h1");
  var disp = root.querySelector("#typeDisplace");
  var photo = root.querySelector("#hphoto");
  var shade = root.querySelector("#hshade");
  var steam = root.querySelector("#steam");
  var cin = root.querySelector("#cin");
  var bridge = root.querySelector("#bridge");
  var copy = root.querySelector("#hcopy");
  var fadeA = [root.querySelector(".hero-copy p:not(.titulo-hero)"), root.querySelector(".actions")];
  var fadeB = [root.querySelector(".hero-note"), root.querySelector(".seal"), root.querySelector(".hero-bottom")];

  root.querySelectorAll("#h1 > span").forEach(function (line) {
    var texto = line.textContent;
    line.textContent = "";
    Array.prototype.forEach.call(texto, function (ch) {
      var s = document.createElement("span");
      s.className = "l";
      s.textContent = ch === " " ? "\u00a0" : ch;
      line.appendChild(s);
    });
  });
  var letters = Array.prototype.slice.call(root.querySelectorAll("#h1 .l"));

  function clamp(n, a, b) { return n < a ? a : n > b ? b : n; }
  function mix(a, b, t) { return a + (b - a) * t; }

  var cache = { top: 0, span: 1, w: 1, h: 1, vw: 1920 };
  function medir() {
    var top = 0;
    var el = root;
    while (el) { top += el.offsetTop; el = el.offsetParent; }
    cache.top = top;
    cache.h = stage.offsetHeight;
    cache.w = stage.offsetWidth;
    cache.span = Math.max(1, root.offsetHeight - cache.h);
    cache.vw = 1080 * cache.w / Math.max(1, cache.h);
  }

  var lobeCache = {};
  function lobes(VW) {
    var k = Math.round(VW);
    if (lobeCache[k]) return lobeCache[k];
    var n = Math.max(4, Math.round(VW / 215));
    var s = VW / n;
    var sc = Math.min(1, VW / 1920 * 2.1);
    lobeCache[k] = Array.from({ length: n }, function (_, f) {
      return { x: s * (f + 0.5), w: (75 + (f * 37) % 53) * sc, h: 180 + (f * 113) % 190 };
    });
    return lobeCache[k];
  }

  function createLiquid() {
    var canvas = document.createElement("canvas");
    canvas.className = "liquid-gl";
    canvas.setAttribute("aria-hidden", "true");
    stage.insertBefore(canvas, cin);
    var gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false, depth: false, stencil: false });
    if (!gl) { canvas.remove(); return null; }
    var vs = "attribute vec2 position;varying vec2 vUV;void main(){vUV=position*.5+.5;gl_Position=vec4(position,0.,1.);}";
    var fs = "precision mediump float;varying vec2 vUV;uniform float progress;uniform float clock;uniform float vw;uniform float cover;uniform vec4 dropX;uniform vec4 dropD;uniform sampler2D surface;uniform sampler2D silhouette;float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}void main(){vec2 p=vec2(vUV.x*vw,(1.-vUV.y)*1080.);float q=clamp((progress-.08)/.78,0.,1.);if(q<.001){gl_FragColor=vec4(0.);return;}float base=mix(-530.,1170.,q),stretch=sin(q*3.14159)*.65+.45;vec4 data=texture2D(silhouette,vec2(vUV.x,.5));float h=(data.r*65280.+data.g*255.)/65535.*2600.-600.;float der=(data.b*65280.+data.a*255.)/65535.*40.-20.;float d=(p.y-h)/sqrt(1.+der*der);for(int i=0;i<4;i++){float f=float(i);float phase=fract(clock*.11+f*.21);float x=dropX[i]+sin(clock*.8+f)*14.;float y=base+dropD[i]*stretch+35.+phase*72.;float rx=13.+sin(phase*3.14159)*12.;float ry=28.+sin(phase*3.14159)*20.;float drop=(length((p-vec2(x,y))/vec2(rx,ry))-1.)*rx;if(q>.12&&q<.93)d=smin(d,drop,25.);}vec2 uv=vec2(vUV.x,1.-vUV.y);if(cover<1.)uv.x=(uv.x-.5)*cover+.5;else uv.y=(uv.y-.5)/cover+.5;uv+=vec2(sin(clock*.17)*.005,sin(clock*.23)*.004);vec3 tex=texture2D(surface,uv).rgb;float bevel=exp(-abs(d)*.047);vec3 normal=normalize(vec3(-der*.32,-.56,1.));float spec=pow(max(0.,dot(normal,normalize(vec3(-.25,-.65,1.)))),12.)*bevel;vec3 color=tex*(1.-bevel*.19)+vec3(1.,.73,.25)*spec*.6;float alpha=1.-smoothstep(-1.8,1.8,d);if(d>0.){float shadow=.24*exp(-d*.085);color=mix(vec3(.21,.08,.0),color,alpha);alpha=max(alpha,shadow);}gl_FragColor=vec4(color,alpha);}";
    function shader(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    try {
      var prog = gl.createProgram();
      gl.attachShader(prog, shader(gl.VERTEX_SHADER, vs));
      gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      var pos = gl.getAttribLocation(prog, "position");
      gl.enableVertexAttribArray(pos);
      gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
      function param() {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      }
      var tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 176, 0, 255]));
      param();
      var texAspect = 16 / 9;
      var img = new Image();
      img.onload = function () {
        texAspect = img.naturalWidth / img.naturalHeight;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      };
      img.src = innerWidth <= 680 ? "/assets/web-sec1/pelusos/queso-s.jpg" : "/assets/web-sec1/pelusos/queso.jpg";
      var U = function (n) { return gl.getUniformLocation(prog, n); };
      var uP = U("progress"), uT = U("clock"), uVW = U("vw"), uC = U("cover"), uDX = U("dropX"), uDD = U("dropD");
      gl.uniform1i(U("surface"), 0);
      gl.uniform1i(U("silhouette"), 1);
      var edge = gl.createTexture();
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, edge);
      param();
      gl.activeTexture(gl.TEXTURE0);
      var boundary = new Uint8Array(512 * 4);
      function size() {
        canvas.width = Math.min(1280, Math.round(cache.w));
        canvas.height = Math.max(1, Math.round(canvas.width * cache.h / Math.max(1, cache.w)));
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      size();
      return {
        canvas: canvas,
        size: size,
        render: function (progress, time) {
          var L = lobes(cache.vw);
          var q = clamp((progress - 0.08) / 0.78, 0, 1);
          var base = -530 + q * 1700;
          var stretch = Math.sin(q * Math.PI) * 0.65 + 0.45;
          for (var i = 0; i < 512; i++) {
            var px = i / 511 * cache.vw;
            var h = base + Math.sin(px * 0.008 + time * 0.7) * 8;
            var der = Math.cos(px * 0.008 + time * 0.7) * 0.064;
            for (var f = 0; f < L.length; f++) {
              var l = L[f];
              var x = l.x + Math.sin(time * 0.5 + f * 1.7) * 11;
              var dx = (px - x) / l.w;
              var v = l.h * stretch * Math.exp(-dx * dx * dx * dx * 0.7) * (1 + Math.sin(time * 0.85 + f) * 0.035);
              h += v;
              der += v * (-2.8 * dx * dx * dx / l.w);
            }
            var H = Math.round(clamp((h + 600) / 2600, 0, 1) * 65535);
            var S = Math.round(clamp((der + 20) / 40, 0, 1) * 65535);
            boundary[i * 4] = H >> 8;
            boundary[i * 4 + 1] = H & 255;
            boundary[i * 4 + 2] = S >> 8;
            boundary[i * 4 + 3] = S & 255;
          }
          var D = [1, 3, 5, 7].map(function (i) { return L[i % L.length]; });
          gl.uniform4f(uDX, D[0].x, D[1].x, D[2].x, D[3].x);
          gl.uniform4f(uDD, D[0].h, D[1].h, D[2].h, D[3].h);
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, edge);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 512, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, boundary);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.uniform1f(uP, progress);
          gl.uniform1f(uT, time);
          gl.uniform1f(uVW, cache.vw);
          gl.uniform1f(uC, (cache.w / Math.max(1, cache.h)) / texAspect);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
      };
    } catch (err) {
      canvas.remove();
      return null;
    }
  }

  var gpu = null;
  var svgLiquid = null;
  var liquidoPedido = false;
  function prepararLiquido() {
    if (liquidoPedido || reducido) return;
    liquidoPedido = true;
    var queso = root.querySelector("#quesoTex");
    if (queso) queso.setAttribute("href", innerWidth <= 680 ? "/assets/web-sec1/pelusos/queso-s.jpg" : "/assets/web-sec1/pelusos/queso.jpg");
    gpu = createLiquid();
    if (gpu) gpu.size();
    if (!gpu) montarSvg();
  }
  function montarSvg() {
  if (!gpu && !reducido) {
    var svg = root.querySelector("#liquidSvg");
    svg.hidden = false;
    var body = root.querySelector("#liquidBody");
    var edgeP = root.querySelector("#liquidEdge");
    var drops = root.querySelector("#liquidDrops");
    var blobs = Array.from({ length: 6 }, function () {
      var e = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
      drops.appendChild(e);
      return e;
    });
    svgLiquid = function (p, t) {
      var VW = Math.round(cache.vw);
      var L = lobes(VW);
      svg.setAttribute("viewBox", "0 0 " + VW + " 1080");
      var q = clamp((p - 0.08) / 0.78, 0, 1);
      var base = mix(-530, 1170, q);
      var grow = Math.sin(q * Math.PI) * 0.65 + 0.45;
      var pts = [];
      for (var x = -90; x <= VW + 90; x += 25) {
        var y = base + Math.sin(x * 0.008 + t * 0.7) * 8;
        L.forEach(function (l, k) {
          var dx = (x - (l.x + Math.sin(t * 0.5 + k * 1.7) * 11)) / l.w;
          y += l.h * grow * Math.exp(-(dx * dx * dx * dx) * 0.7) * (1 + Math.sin(t * 0.85 + k) * 0.035);
        });
        pts.push([x, y]);
      }
      var d = "M" + pts[0][0] + " " + pts[0][1];
      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)];
        d += " C" + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + " " + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + " " + (c[0] - (e[0] - b[0]) / 6).toFixed(1) + " " + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + " " + c[0] + " " + c[1].toFixed(1);
      }
      body.setAttribute("d", d + " L" + (VW + 90) + " -650 L-90 -650Z");
      edgeP.setAttribute("d", d);
      blobs.forEach(function (c, i) {
        var l = L[(i * 2 + 1) % L.length];
        var cyc = (t * 0.11 + i * 0.21) % 1;
        c.setAttribute("cx", l.x + Math.sin(t * 0.8 + i) * 18);
        c.setAttribute("cy", base + l.h * grow + 38 + cyc * 65);
        c.setAttribute("rx", 12 + Math.sin(cyc * Math.PI) * 13);
        c.setAttribute("ry", 26 + Math.sin(cyc * Math.PI) * 23);
        c.style.opacity = q > 0.12 && q < 0.93 ? Math.sin(cyc * Math.PI) * 0.75 : 0;
      });
    };
  }
  }

  var prev = -1;
  function compose(p) {
    if (Math.abs(p - prev) < 0.0002) return;
    prev = p;
    var melt = reducido ? 0 : clamp(p / 0.28, 0, 1);
    var ease = melt * melt;
    copy.style.visibility = melt >= 1 ? "hidden" : "visible";
    letters.forEach(function (el, i) {
      var s = clamp((melt - i * 0.016) / 0.8, 0, 1);
      el.style.transform = "translate3d(0," + (s * s * (220 + (i % 4) * 50)).toFixed(2) + "px,0) scaleY(" + (1 + s * 0.65).toFixed(3) + ")";
      el.style.opacity = String(1 - Math.pow(s, 1.45));
    });
    h1.classList.toggle("melting", ease > 0.002);
    if (disp) disp.setAttribute("scale", (ease * 50).toFixed(1));
    fadeA.forEach(function (el) {
      if (!el) return;
      el.style.transform = "translateY(" + (melt * 70).toFixed(1) + "px)";
      el.style.opacity = String(1 - clamp(melt * 1.7, 0, 1));
    });
    fadeB.forEach(function (el) {
      if (!el) return;
      el.style.opacity = String(1 - clamp(p / 0.16, 0, 1));
      el.style.translate = "0 " + (p * 150).toFixed(1) + "px";
    });
    steam.style.opacity = String(1 - clamp(p / 0.2, 0, 1));
    shade.style.opacity = String(1 - clamp(p / 0.35, 0, 1) * 0.7);
    photo.style.transform = "scale(" + (1.04 + p * 0.22).toFixed(4) + ") translateY(" + (-p * 3).toFixed(2) + "%)";
    var t = clamp((p - 0.74) / 0.12, 0, 1);
    var tf = 1 - clamp((p - 0.975) / 0.025, 0, 1);
    cin.style.opacity = String(t * tf);
    cin.style.transform = "translateY(" + ((1 - t) * 45).toFixed(1) + "px) scale(" + (0.96 + t * 0.04).toFixed(4) + ")";
    bridge.style.opacity = String(clamp((p - 0.9) / 0.095, 0, 1));
  }

  var visible = false;
  var scrollP = 0;
  var shown = 0;
  var last = performance.now();
  var raf = 0;
  function progreso() {
    return clamp((scrollY - cache.top) / cache.span, 0, 1);
  }
  function tick(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    var dt = Math.min(0.06, (now - last) / 1000);
    last = now;
    scrollP = progreso();
    shown = mix(shown, scrollP, 1 - Math.exp(-dt * 6));
    if (Math.abs(shown - scrollP) < 0.0004) shown = scrollP;
    compose(shown);
    if (!reducido && shown > 0.07) {
      if (gpu) gpu.render(shown, now / 1000);
      else if (svgLiquid) svgLiquid(shown, now / 1000);
    }
    raf = requestAnimationFrame(tick);
  }
  function arrancar() {
    if (raf || !visible || reducido) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  medir();
  compose(0);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      if (entries[0] && entries[0].isIntersecting) prepararLiquido();
    }, { rootMargin: "800px 0px" }).observe(root);
  } else prepararLiquido();
  new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    if (visible) {
      prepararLiquido();
      arrancar();
    }
  }, { rootMargin: "200px" }).observe(root);

  var resizeT = 0;
  addEventListener("resize", function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () {
      medir();
      if (gpu) gpu.size();
      prev = -1;
      compose(progreso());
    }, 120);
  }, { passive: true });
  addEventListener("load", medir);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
})();
