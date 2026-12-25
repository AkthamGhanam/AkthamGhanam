function iniciarSitio() {
    ! function() {
        var e = "ghanamaktham@gmail.com",
            t = "https://script.google.com/macros/s/AKfycbwtIyJGldo5HxUYfx4kVX5bYvQZwhzxn7-Ld5y4spZNzxVHI_zsEumnwhur4ru35Pe9/exec",
            o = {
                GitHub: "https://github.com/AkthamGhanam",
                YouTube: "https://www.youtube.com/@AkthamGhanam",
                Instagram: "https://www.instagram.com/aktham.abel/",
                X: "https://x.com/AkthamGhanam",
                Facebook: "https://www.facebook.com/aktham.ghanam.2025/"
            },
            r = document.documentElement,
            n = function(e, t) {
                return (t || document).querySelector(e)
            },
            a = function(e, t) {
                return [].slice.call((t || document).querySelectorAll(e))
            },
            i = matchMedia("(prefers-reduced-motion: reduce)").matches,
            s = matchMedia("(hover: hover) and (pointer: fine)").matches,
            c = matchMedia("(pointer: coarse)").matches || innerWidth < 960,
            l = window.gsap && window.ScrollTrigger ? window.gsap : null,
            u = n("#pre");
        var d = null;
        ! function() {
            var e = n("#cintaPista"),
                t = n(".cinta-ventana");
            if (e && t && !i) {
                var o = a(".cinta-grupo", e);
                if (!(o.length < 2)) {
                    var r = o[0].querySelector(".cinta-set");
                    if (r) {
                        var s = 0,
                            c = 0,
                            l = 0,
                            u = !1;
                        Promise.all(a("img", e).map(m)).then(function() {
                            return Promise.all(a(".logo-torama img", e).map(f))
                        }).then(function() {
                            p(), u = !0
                        }), requestAnimationFrame(function t(o) {
                            if (u) {
                                l || (l = o);
                                var r = Math.min(.05, (o - l) / 1e3);
                                l = o, s > 0 && (c = (c + s / 46 * r) % s, e.style.transform = "translate3d(" + -c + "px,0,0)"), requestAnimationFrame(t)
                            } else requestAnimationFrame(t)
                        });
                        var d = 0;
                        window.ResizeObserver && new ResizeObserver(h).observe(t), addEventListener("resize", h)
                    }
                }
            }

            function m(e) {
                return e.decode ? e.decode().catch(function() {}) : e.complete ? Promise.resolve() : new Promise(function(t) {
                    e.addEventListener("load", t, {
                        once: !0
                    }), e.addEventListener("error", t, {
                        once: !0
                    })
                })
            }

            function f(e) {
                return e.dataset.tinta ? Promise.resolve() : m(e).then(function() {
                    var t = document.createElement("canvas"),
                        o = t.getContext("2d");
                    if (t.width = e.naturalWidth, t.height = e.naturalHeight, t.width && t.height) {
                        o.drawImage(e, 0, 0);
                        var r, n, a, i, s, c = o.getImageData(0, 0, t.width, t.height),
                            l = c.data;
                        for (r = 0; r < l.length; r += 4) n = l[r], a = l[r + 1], i = l[r + 2], l[r + 3] < 8 || (s = Math.max(n, a, i) - Math.min(n, a, i), .2126 * n + .7152 * a + .0722 * i > 168 && s < 55 && (l[r] = 11, l[r + 1] = 12, l[r + 2] = 13));
                        return o.putImageData(c, 0, 0), e.dataset.tinta = "1", e.src = t.toDataURL("image/png"), m(e)
                    }
                })
            }

            function g() {
                return o[0].offsetWidth
            }

            function p() {
                for (; o[0].children.length > 1;) o[0].removeChild(o[0].lastElementChild);
                for (var n = 0, i = t.clientWidth, l = g(); l < i + 48 && n < 8;) {
                    var u = r.cloneNode(!0);
                    u.setAttribute("data-copia", ""), u.setAttribute("aria-hidden", "true"), a("li", u).forEach(function(e) {
                        e.tabIndex = -1
                    }), a("img", u).forEach(function(e) {
                        e.alt = ""
                    }), o[0].appendChild(u), n++, l = g()
                }
                const d = Array.from(o[0].childNodes, e => e.cloneNode(!0));
                o[1].replaceChildren(...d), a("li", o[1]).forEach(function(e) {
                    e.tabIndex = -1
                }), a("img", o[1]).forEach(function(e) {
                    e.alt = ""
                }), s = g(), e.dataset.cycle = String(s), s > 0 && (c %= s), e.style.transform = "translate3d(" + -c + "px,0,0)"
            }

            function h() {
                clearTimeout(d), d = setTimeout(function() {
                    u && p()
                }, 80)
            }
        }();
        var m = n("#isla"),
            f = n("#islaPill"),
            g = a("#islaLinks a"),
            p = n("#fab"),
            h = g.map(function(e) {
                return n(e.getAttribute("href"))
            }),
            v = n("#servicios"),
            y = n("#contacto"),
            b = -1,
            x = !1,
            w = n("#pie"),
            T = 0,
            E = 0;

        function C() {
            T = w.offsetHeight
        }

        function L() {
            w.classList.toggle("revela", T <= innerHeight)
        }

        function A(e) {
            var t = g[b];
            if (f.style.setProperty("--o", t ? "1" : "0"), t) {
                var o = e ? e.x : t.offsetLeft,
                    r = e ? e.w : t.offsetWidth;
                f.style.setProperty("--x", o + "px"), f.style.setProperty("--w", r + "px")
            }
        }

        function k() {
            x = !1;
            var e = innerHeight,
                t = v.getBoundingClientRect().top,
                o = y.getBoundingClientRect(),
                r = h.map(function(e) {
                    return e ? e.getBoundingClientRect().top : 1 / 0
                }),
                n = t < .5 * e,
                a = o.top < .6 * e,
                s = -1;
            a || r.forEach(function(t, o) {
                t < .45 * e && (s = o)
            });
            var c = s !== b,
                l = null;
            if (c) {
                var u = g[b = s];
                u && (l = {
                    x: u.offsetLeft,
                    w: u.offsetWidth
                })
            }
            m.classList.toggle("ver", n), p.classList.toggle("ver", n && !a), i || w.style.setProperty("--rev", Math.min(1, Math.max(0, (e - o.bottom) / (.7 * Math.min(T, e)))).toFixed(3)), c && (g.forEach(function(e, t) {
                t === s ? e.setAttribute("aria-current", "true") : e.removeAttribute("aria-current")
            }), A(l))
        }

        function S() {
            x || (x = !0, requestAnimationFrame(k))
        }

        function M() {
            C(), L(), A(), S()
        }
        addEventListener("scroll", S, {
            passive: !0
        }), addEventListener("resize", function() {
            clearTimeout(E), E = setTimeout(M, 80)
        }), window.ResizeObserver && new ResizeObserver(function() {
            clearTimeout(E), E = setTimeout(M, 80)
        }).observe(w), document.fonts && document.fonts.ready && document.fonts.ready.then(M), C(), L(), k(), a(".faq-btn").forEach(function(e) {
            e.addEventListener("click", function() {
                var t = e.closest(".faq"),
                    o = document.getElementById(e.getAttribute("aria-controls")),
                    r = "true" === e.getAttribute("aria-expanded");
                e.setAttribute("aria-expanded", r ? "false" : "true"), t && t.classList.toggle("abierta", !r), o && (o.setAttribute("aria-hidden", r ? "true" : "false"), "inert" in o && (o.inert = r))
            });
            var t = document.getElementById(e.getAttribute("aria-controls"));
            t && (t.setAttribute("aria-hidden", "true"), "inert" in t && (t.inert = !0))
        });
        var P = n("#burger"),
            j = n("#menu"),
            I = !1;

        function O(e) {
            I && (I = !1, P.classList.remove("on"), P.setAttribute("aria-expanded", "false"), P.setAttribute("aria-label", "Abrir menú"), j.classList.remove("abierto"), r.classList.remove("sin-scroll"), d && d.start(), e && P.focus({
                preventScroll: !0
            }))
        }
        P.addEventListener("click", function() {
            var e;
            I ? O() : (e = P.getBoundingClientRect(), j.style.setProperty("--cx", e.left + e.width / 2 + "px"), j.style.setProperty("--cy", e.top + e.height / 2 + "px"), I = !0, P.classList.add("on"), P.setAttribute("aria-expanded", "true"), P.setAttribute("aria-label", "Cerrar menú"), j.classList.add("abierto"), r.classList.add("sin-scroll"), d && d.stop())
        }), addEventListener("keydown", function(e) {
            if (I)
                if ("Escape" !== e.key) {
                    if ("Tab" === e.key) {
                        var t = [P].concat(a("a", j)),
                            o = t.indexOf(document.activeElement);
                        e.shiftKey && o <= 0 ? (e.preventDefault(), t[t.length - 1].focus()) : !e.shiftKey && (o < 0 || o === t.length - 1) && (e.preventDefault(), t[o < 0 ? 1 : 0].focus())
                    }
                } else O(!0)
        });
        var W, q = matchMedia("(min-width:901px)");
        q.addEventListener && q.addEventListener("change", function(e) {
            e.matches && O()
        }), a('a[href^="#"]').forEach(function(e) {
            e.addEventListener("click", function(t) {
                var o = e.getAttribute("href"),
                    r = o.length > 1 ? n(o) : null;
                r && (t.preventDefault(), O(), function(e, t) {
                    var o = "inicio" === e.id ? 0 : Math.max(0, e.getBoundingClientRect().top + scrollY + (t || 0));
                    d ? d.scrollTo(o, {
                        duration: 1.4,
                        easing: function(e) {
                            return 1 - Math.pow(1 - e, 4)
                        }
                    }) : scrollTo({
                        top: o,
                        behavior: i ? "auto" : "smooth"
                    })
                }(r), r.hasAttribute("tabindex") || r.setAttribute("tabindex", "-1"), r.focus({
                    preventScroll: !0
                }))
            })
        }), W = function() {
            var r, s = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
                c = "ag-borrador",
                u = ["nombre", "correo", "tel", "tema", "mensaje"],
                d = ["nombre", "correo", "tel", "mensaje"],
                m = n("#form"),
                f = n("#campos"),
                g = n("#hecho"),
                p = n("#aviso"),
                h = n("#enviar"),
                v = n("#abrirCorreo"),
                y = {},
                b = !1;

            function x(e) {
                return e.replace(/\s+/g, " ").trim()
            }

            function w() {
                return {
                    nombre: x(y.nombre.value),
                    correo: y.correo.value.trim(),
                    tel: x(y.tel.value),
                    tema: y.tema.value,
                    mensaje: y.mensaje.value.trim()
                }
            }
            u.forEach(function(e) {
                y[e] = n("#f-" + e)
            });
            var T = {
                nombre: function(e) {
                    return e.nombre.length >= 2 ? "" : "Dime cómo te llamas."
                },
                correo: function(e) {
                    return e.correo ? s.test(e.correo) ? "" : "Revisa el correo: le falta algo." : "Déjame tu correo para responderte."
                },
                tel: function(e) {
                    return !e.tel || e.tel.replace(/\D/g, "").length >= 7 ? "" : "Ese número parece incompleto."
                },
                mensaje: function(e) {
                    return e.mensaje ? "" : "Cuéntame al menos una línea."
                }
            };

            function E(e, t) {
                var o = n("#e-" + e);
                y[e].closest(".campo-f").classList.toggle("mal", !!t), y[e].setAttribute("aria-invalid", t ? "true" : "false"), o.textContent = t || "", o.hidden = !t
            }

            function A(e) {
                p.textContent = "", (e || []).forEach(function(e) {
                    p.appendChild("string" == typeof e ? document.createTextNode(e) : e)
                }), p.hidden = !e
            }

            function k(t) {
                var o = t.tema && "otra cosa" !== t.tema ? " Te escribo por " + t.tema + "." : "",
                    r = "Hola Aktham, soy " + t.nombre + "." + o + "\n\n" + t.mensaje + "\n\nCorreo: " + t.correo + (t.tel ? "\nTeléfono: " + t.tel : "");
                return "mailto:" + e + "?subject=" + encodeURIComponent("Mensaje de " + t.nombre) + "&body=" + encodeURIComponent(r)
            }

            function S(t) {
                var o = document.createElement("a");
                return o.href = k(t), o.textContent = e, o
            }

            function M(e) {
                return a("option", y.tema).some(function(t) {
                    return t.value === e
                })
            }

            function P() {
                var e = {},
                    t = !1;
                u.forEach(function(o) {
                    e[o] = y[o].value, e[o] && (t = !0)
                });
                try {
                    t ? localStorage.setItem(c, JSON.stringify(e)) : localStorage.removeItem(c)
                } catch (e) {}
            }

            function j(e) {
                b = e, h.classList.toggle("cargando", e), h.setAttribute("aria-busy", e ? "true" : "false"), n("#enviarT").textContent = e ? "Enviando…" : "Enviar mensaje"
            }

            function I(e) {
                f.hidden = e, g.hidden = !e, g.classList.remove("listo"), e && (requestAnimationFrame(function() {
                    requestAnimationFrame(function() {
                        g.classList.add("listo")
                    })
                }), l && !i && l.fromTo(g.children, {
                    y: 24,
                    opacity: 0
                }, {
                    y: 0,
                    opacity: 1,
                    duration: .8,
                    ease: "expo.out",
                    stagger: .07,
                    overwrite: !0,
                    clearProps: "transform,opacity"
                }), n("#hechoT").focus({
                    preventScroll: !0
                }))
            }

            function O(e, t) {
                var o = e.nombre.split(" ")[0];
                n("#hechoT").textContent = t ? "Solo falta darle a enviar." : "Mensaje enviado.", n("#hechoP").textContent = t ? "Se abrió tu correo con el mensaje ya escrito, " + o + ". En cuanto lo envíes, lo leo yo mismo y te respondo a " + e.correo + "." : "Gracias, " + o + ". Ya lo tengo en mi correo: lo leo yo mismo y te respondo a " + e.correo + ".", v.hidden = !t, t && (v.href = k(e)),
                    function() {
                        clearTimeout(r);
                        try {
                            localStorage.removeItem(c)
                        } catch (e) {}
                    }(), m.reset(), I(!0)
            }

            function W(e, t) {
                A(["limite" === t ? "Estoy recibiendo muchos mensajes en este momento. Inténtalo de nuevo en un minuto, o escríbeme a " : "datos" === t ? "No pude leer bien tus datos. Revísalos e inténtalo de nuevo, o escríbeme a " : "No pude enviar tu mensaje. Revisa tu conexión e inténtalo de nuevo, o escríbeme a ", S(e), "."])
            }
            m.addEventListener("input", function(e) {
                    var t = e.target && e.target.name;
                    T[t] && y[t].closest(".campo-f").classList.contains("mal") && E(t, T[t](w())), p.hidden || A(null), clearTimeout(r), r = setTimeout(P, 400)
                }), m.addEventListener("focusout", function(e) {
                    var t = e.target && e.target.name;
                    T[t] && e.target.value.trim() && E(t, T[t](w()))
                }), y.mensaje.addEventListener("keydown", function(e) {
                    "Enter" === e.key && (e.ctrlKey || e.metaKey) && (e.preventDefault(), h.click())
                }), m.addEventListener("submit", function(e) {
                    if (e.preventDefault(), !b) {
                        var o = w();
                        (function(e) {
                            var t = null;
                            return d.forEach(function(o) {
                                var r = T[o](e);
                                E(o, r), r && !t && (t = y[o])
                            }), t && t.focus(), !t
                        })(o) && (n("#f-web").value ? O(o, !1) : t ? function(e) {
                            var o = window.AbortController ? new AbortController : null,
                                r = setTimeout(function() {
                                    o && o.abort()
                                }, 15e3);
                            j(!0), A(null), fetch(t, {
                                method: "POST",
                                headers: {
                                    "Content-Type": "text/plain;charset=utf-8"
                                },
                                signal: o ? o.signal : void 0,
                                body: JSON.stringify({
                                    nombre: e.nombre,
                                    correo: e.correo,
                                    tel: e.tel,
                                    empresa: "",
                                    tema: e.tema,
                                    mensaje: e.mensaje,
                                    web: n("#f-web").value
                                })
                            }).then(function(e) {
                                if (!e.ok) throw new Error("HTTP " + e.status);
                                return e.json()
                            }).then(function(t) {
                                t && !0 === t.ok ? O(e, !1) : W(e, t && t.error)
                            }).catch(function(t) {
                                console.error("No se pudo enviar el formulario:", t), W(e, "red")
                            }).then(function() {
                                clearTimeout(r), j(!1)
                            })
                        }(o) : (location.href = k(o), O(o, !0)))
                    }
                }), n("#otro").addEventListener("click", function() {
                    I(!1), y.nombre.focus({
                        preventScroll: !0
                    })
                }),
                function() {
                    var e = null;
                    try {
                        e = JSON.parse(localStorage.getItem(c) || "null")
                    } catch (t) {
                        e = null
                    }
                    e && "object" == typeof e && u.forEach(function(t) {
                        "string" == typeof e[t] && ("tema" === t ? M(e[t]) && (y.tema.value = e[t]) : y[t].value = e[t].slice(0, y[t].maxLength > 0 ? y[t].maxLength : void 0))
                    })
                }(), a("[data-tema]").forEach(function(e) {
                    e.addEventListener("click", function() {
                        var t = e.getAttribute("data-tema");
                        M(t) && (g.hidden || I(!1), y.tema.value = t, P())
                    })
                }), a("#conCorreo,#pieCorreo").forEach(function(t) {
                    t.href = "mailto:" + e, t.textContent = e
                });
            var q = {
                    GitHub: "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22",
                    YouTube: "M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33zM9.75 15.02l5.75-3.27-5.75-3.27z",
                    Instagram: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01",
                    Facebook: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"
                },
                H = {
                    X: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"
                },
                R = "http://www.w3.org/2000/svg";

            function D(e, t, o) {
                var r = document.createElementNS(R, "svg"),
                    n = document.createElementNS(R, "path");
                return r.setAttribute("class", e), r.setAttribute("viewBox", t), r.setAttribute("aria-hidden", "true"), n.setAttribute("d", o), r.appendChild(n), r
            }
            var N = n("#pieRedes");
            N.textContent = "", Object.keys(o).forEach(function(e) {
                if (o[e]) {
                    var t = function(e, t) {
                        var o = document.createElement("li"),
                            r = document.createElement("a"),
                            n = document.createElement("b"),
                            a = document.createElement("small");
                        return r.className = "red", r.href = t, r.target = "_blank", r.rel = "noopener noreferrer", r.appendChild(H[e] ? D("red-i lleno", "0 0 24 24", H[e]) : D("red-i", "0 0 24 24", q[e] || "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71")), r.appendChild(D("red-fl", "0 0 14 14", "M3 11L11 3M5 3h6v6")), n.textContent = e, a.textContent = function(e) {
                            var t = (e.replace(/\/+$/, "").split("/").pop() || "").replace(/^@/, "");
                            return t ? "@" + t : ""
                        }(t), r.appendChild(n), r.appendChild(a), o.appendChild(r), o
                    }(e, o[e]);
                    t.style.setProperty("--k", String(N.children.length)), N.appendChild(t)
                }
            }), C(), L()
        }, window.requestIdleCallback ? requestIdleCallback(W, {
            timeout: 400
        }) : setTimeout(W, 0);
        var H = n("#heroParallax");
        if (H && !i) {
            var R = 0,
                D = 0,
                N = 0,
                z = 0,
                B = 0,
                F = 0;
            ! function e() {
                D += .12 * (R - D), z += .08 * (N - z), F += .08 * (B - F), H.style.transform = "translate3d(" + z.toFixed(2) + "px," + (D + F).toFixed(2) + "px,0)", requestAnimationFrame(e)
            }(), addEventListener("scroll", function() {
                var e = n(".hero").getBoundingClientRect().top;
                R = Math.max(0, Math.min(.08 * -e, 36))
            }, {
                passive: !0
            }), s && (n(".hero").addEventListener("mousemove", function(e) {
                N = 14 * (e.clientX / innerWidth - .5), B = 8 * (e.clientY / innerHeight - .5)
            }), n(".hero").addEventListener("mouseleave", function() {
                N = 0, B = 0
            }))
        }
        if (!l) return u && (u.style.display = "none"), void r.classList.remove("js");
        var Y = l;
        if (Y.registerPlugin(ScrollTrigger), Y.defaults({
                ease: "power3.out"
            }), window.Lenis && !i && !c) try {
            (d = new Lenis({
                duration: 1.1,
                smoothWheel: !0,
                wheelMultiplier: .95
            })).on("scroll", ScrollTrigger.update), Y.ticker.add(function(e) {
                d.raf(1e3 * e)
            }), Y.ticker.lagSmoothing(0)
        } catch (e) {
            d = null
        }

        function G(e, t, o) {
            var r = [];
            return function e(n) {
                [].slice.call(n.childNodes).forEach(function(a) {
                    if (3 === a.nodeType) {
                        var i = document.createDocumentFragment();
                        a.textContent.split(/(\s+)/).forEach(function(e) {
                            if (e)
                                if (/^\s+$/.test(e)) i.appendChild(document.createTextNode(" "));
                                else {
                                    var n = document.createElement("span");
                                    if (n.className = t, o) {
                                        var a = document.createElement("i");
                                        a.textContent = e, n.appendChild(a), r.push(a)
                                    } else n.textContent = e, r.push(n);
                                    i.appendChild(n)
                                }
                        }), n.replaceChild(i, a)
                    } else 1 !== a.nodeType || a.classList.contains("sr") || e(a)
                })
            }(e), r
        }
        var X, U;
        if (u.style.animation = "none", i) u.style.display = "none";
        else {
            var V = Y.timeline({
                paused: !0,
                defaults: {
                    ease: "expo.out"
                }
            }).from("#heroBg", {
                scale: 1.1,
                duration: 1.9,
                ease: "power2.out"
            }, 0).from(".top .wrap>*", {
                y: -22,
                opacity: 0,
                duration: 1.05,
                stagger: .08
            }, .25);
            if (location.hash.length > 1) u.style.display = "none", V.progress(1);
            else {
                var K = ["Hola", "مرحبا", "Hello", "Olá", "Bonjour", "Ciao", "Hallo", "Hola"],
                    J = n("#preWord"),
                    Z = 0,
                    $ = !1,
                    _ = n("#heroFig img"),
                    Q = !1,
                    ee = null,
                    te = null,
                    oe = function() {
                        Q = !0, ee && ee()
                    };
                _ && _.decode ? _.decode().then(oe, oe) : oe(), setTimeout(oe, 6e3), d && d.stop(), r.classList.add("sin-scroll");
                $ || ($ = !0, te = Y.timeline({
                    onComplete: function() {
                        u.style.display = "none"
                    }
                }).fromTo(J, {
                    opacity: 1,
                    y: 18
                }, {
                    opacity: 1,
                    y: 0,
                    duration: .5
                }).call(function() {
                    ! function e() {
                        ++Z < K.length && (J.textContent = K[Z], J.dir = 1 === Z ? "rtl" : "ltr", setTimeout(e, 150))
                    }()
                }, null, "+=.3").to(J, {
                    opacity: 0,
                    y: -14,
                    duration: .28,
                    ease: "power2.in"
                }, "+=1.2").fromTo("#preIso", {
                    opacity: 0,
                    scale: .86
                }, {
                    opacity: 1,
                    scale: 1,
                    duration: .5
                }, "<.12").addLabel("sale", "+=.35").call(function() {
                    Q || (te.pause(), ee = function() {
                        ee = null, te.play()
                    })
                }, null, "sale").to("#preIso", {
                    scale: .7,
                    opacity: 0,
                    duration: .55,
                    ease: "power2.in"
                }, "sale").to(u, {
                    yPercent: -100,
                    duration: 1.05,
                    ease: "power4.inOut"
                }, "sale+=.1").call(function() {
                    r.classList.remove("sin-scroll"), d && !I && d.start(), V.play()
                }, null, "sale+=.35"))
            }
        }
        ScrollTrigger.create({
                trigger: ".hoja",
                start: "top top",
                onEnter: function() {
                    n(".hero").style.visibility = "hidden"
                },
                onLeaveBack: function() {
                    n(".hero").style.visibility = ""
                }
            }), X = [function() {
                if (!i) {
                    var e = {
                        trigger: ".hoja",
                        start: "top bottom",
                        end: "top top",
                        scrub: !0
                    };
                    if (Y.fromTo("#heroBg", {
                            yPercent: 0
                        }, {
                            yPercent: -16,
                            ease: "none",
                            scrollTrigger: e
                        }), Y.fromTo("#heroVelo", {
                            opacity: 0
                        }, {
                            opacity: .6,
                            ease: "none",
                            scrollTrigger: e
                        }), innerWidth > 900 && Y.fromTo("#heroUi", {
                            yPercent: 0,
                            opacity: 1
                        }, {
                            yPercent: -16,
                            opacity: 0,
                            ease: "none",
                            scrollTrigger: {
                                trigger: ".hoja",
                                start: "top bottom",
                                end: "top 45%",
                                scrub: !0
                            }
                        }), s) {
                        var t = Y.quickTo("#heroBg", "x", {
                                duration: 1.4,
                                ease: "power3"
                            }),
                            o = Y.quickTo("#heroBg", "y", {
                                duration: 1.4,
                                ease: "power3"
                            });
                        n(".hero").addEventListener("mousemove", function(e) {
                            var r = e.clientX / innerWidth - .5,
                                n = e.clientY / innerHeight - .5;
                            t(-50 * r), o(-32 * n)
                        })
                    }
                }
                s && !i && a("[data-mag]").forEach(function(e) {
                    var t = Y.quickTo(e, "x", {
                            duration: .6,
                            ease: "power3"
                        }),
                        o = Y.quickTo(e, "y", {
                            duration: .6,
                            ease: "power3"
                        });
                    e.addEventListener("mousemove", function(r) {
                        var n = e.getBoundingClientRect();
                        t(.3 * (r.clientX - n.left - n.width / 2)), o(.4 * (r.clientY - n.top - n.height / 2))
                    }), e.addEventListener("mouseleave", function() {
                        Y.to(e, {
                            x: 0,
                            y: 0,
                            duration: 1.2,
                            ease: "elastic.out(1,.4)",
                            overwrite: !0
                        })
                    })
                }), i || (a(".hoja .band").forEach(function(e, t) {
                    0 !== t && Y.from(e, {
                        scaleX: .94,
                        transformOrigin: "50% 0",
                        ease: "none",
                        scrollTrigger: {
                            trigger: e,
                            start: "top bottom",
                            end: "top 55%",
                            scrub: .5
                        }
                    })
                }), a(".hoja .ante").forEach(function(e) {
                    Y.from(e, {
                        opacity: 0,
                        x: -22,
                        duration: 1,
                        ease: "expo.out",
                        scrollTrigger: {
                            trigger: e,
                            start: "top 90%"
                        }
                    })
                }), a("[data-split]").forEach(function(e) {
                    Y.from(G(e, "w", !0), {
                        yPercent: 118,
                        rotate: 5,
                        duration: 1.1,
                        ease: "expo.out",
                        stagger: .04,
                        scrollTrigger: {
                            trigger: e,
                            start: "top 90%"
                        }
                    })
                }), a("[data-fade]").forEach(function(e) {
                    Y.fromTo(G(e, "fw", !1), {
                        opacity: .13
                    }, {
                        opacity: 1,
                        ease: "none",
                        stagger: .5,
                        scrollTrigger: {
                            trigger: e,
                            start: "top 84%",
                            end: "bottom 55%",
                            scrub: .4
                        }
                    })
                }), Y.set("[data-rise]", {
                    opacity: 0,
                    y: 40
                }), ScrollTrigger.batch("[data-rise]", {
                    start: "top 92%",
                    once: !0,
                    onEnter: function(e) {
                        Y.to(e, {
                            y: 0,
                            opacity: 1,
                            duration: 1.05,
                            ease: "expo.out",
                            stagger: .09,
                            overwrite: !0
                        })
                    }
                }))
            }, function() {
                if (!i) {
                    var e = "top 78%";
                    Y.from(".serv", {
                        y: 60,
                        opacity: 0,
                        duration: 1.2,
                        ease: "expo.out",
                        stagger: .14,
                        scrollTrigger: {
                            trigger: "#servs",
                            start: "top 86%"
                        }
                    }), Y.timeline({
                        scrollTrigger: {
                            trigger: "#servWeb .serv-fig",
                            start: e
                        },
                        defaults: {
                            ease: "expo.out"
                        }
                    }).from("#servWeb .mock", {
                        yPercent: 18,
                        opacity: 0,
                        duration: 1
                    }).add((o = n("#servWeb .mock-url"), r = .9, a = o.textContent, s = {
                        n: 0
                    }, o.textContent = "", Y.to(s, {
                        n: a.length,
                        duration: r,
                        ease: "none",
                        onUpdate: function() {
                            o.textContent = a.slice(0, Math.round(s.n))
                        }
                    })), "-=.5").from("#servWeb .w-nav>*", {
                        y: -8,
                        opacity: 0,
                        duration: .5,
                        stagger: .05
                    }, "-=.5").from("#servWeb .w-txt i", {
                        scaleX: 0,
                        duration: .8,
                        stagger: .09
                    }, "-=.3").fromTo("#servWeb .w-img", {
                        clipPath: "inset(0% 0% 100% 0%)"
                    }, {
                        clipPath: "inset(0% 0% 0% 0%)",
                        duration: .9
                    }, "-=.7").from("#servWeb .w-btn", {
                        scale: 0,
                        duration: .6,
                        ease: "back.out(2)"
                    }, "-=.6").from("#servWeb .w-cards i", {
                        y: 30,
                        opacity: 0,
                        duration: .7,
                        stagger: .08
                    }, "-=.4").from("#servWeb .cur", {
                        x: "9em",
                        y: "7em",
                        opacity: 0,
                        duration: 1,
                        ease: "power3.inOut"
                    }, "-=.2").to("#servWeb .w-btn", {
                        scale: .92,
                        duration: .12,
                        yoyo: !0,
                        repeat: 1,
                        ease: "power1.inOut"
                    }).fromTo("#servWeb .onda", {
                        scale: .7,
                        opacity: .8
                    }, {
                        scale: 2.2,
                        opacity: 0,
                        duration: .9
                    }, "<"), Y.timeline({
                        scrollTrigger: {
                            trigger: "#servSis .serv-fig",
                            start: e
                        },
                        defaults: {
                            ease: "expo.out"
                        }
                    }).from("#servSis .mock", {
                        yPercent: 18,
                        opacity: 0,
                        duration: 1
                    }).from("#servSis .s-lado>*", {
                        x: -14,
                        opacity: 0,
                        duration: .5,
                        stagger: .05
                    }, "-=.5").from("#servSis .s-kpis>div", {
                        y: 16,
                        opacity: 0,
                        duration: .6,
                        stagger: .08
                    }, "-=.3").from("#servSis .s-graf i", {
                        scaleY: 0,
                        transformOrigin: "50% 100%",
                        duration: 1,
                        stagger: .06
                    }, "-=.3").from("#servSis .s-filas p", {
                        x: 18,
                        opacity: 0,
                        duration: .6,
                        stagger: .1
                    }, "-=.8").from("#servSis .s-filas em", {
                        backgroundColor: "#D4D4D8",
                        duration: .35,
                        stagger: .28,
                        ease: "power1.out"
                    }, "-=.1");
                    var t = "225.5 112.7";
                    Y.from(".aparte", {
                        y: 60,
                        opacity: 0,
                        duration: 1.2,
                        ease: "expo.out",
                        scrollTrigger: {
                            trigger: ".aparte",
                            start: "top 88%"
                        }
                    }), Y.timeline({
                        scrollTrigger: {
                            trigger: "#econ",
                            start: "top 80%"
                        },
                        defaults: {
                            ease: "power2.inOut"
                        }
                    }).from("#econ .eje", {
                        strokeDashoffset: 1,
                        duration: .9,
                        stagger: .12
                    }).from("#econ .costos", {
                        strokeDashoffset: 1,
                        duration: 1.1
                    }, "-=.3").from("#econ .ingresos", {
                        strokeDashoffset: 1,
                        duration: 1.3
                    }, "-=.8").from("#econ .perdida,#econ .ganancia", {
                        opacity: 0,
                        duration: .8,
                        stagger: .15
                    }, "-=.4").from("#econ .guia", {
                        opacity: 0,
                        duration: .5
                    }, "-=.6").from("#econ .punto", {
                        scale: 0,
                        svgOrigin: t,
                        duration: .6,
                        ease: "back.out(3)"
                    }, "-=.5").from("#econ text", {
                        opacity: 0,
                        y: 6,
                        duration: .6,
                        stagger: .08,
                        ease: "expo.out"
                    }, "-=.3"), Y.fromTo("#econ .halo", {
                        scale: 1,
                        opacity: .55
                    }, {
                        scale: 3,
                        opacity: 0,
                        svgOrigin: t,
                        duration: 1.8,
                        ease: "power1.out",
                        repeat: -1,
                        scrollTrigger: {
                            trigger: "#econ",
                            start: "top 60%",
                            end: "bottom top",
                            toggleActions: "play pause resume pause"
                        }
                    })
                }
                var o, r, a, s
            }, function() {
                if (!i) {
                    Y.from(".bytes", {
                        scale: .93,
                        borderRadius: "80px",
                        duration: 1.5,
                        ease: "expo.out",
                        scrollTrigger: {
                            trigger: "#bytes",
                            start: "top 86%"
                        }
                    }), Y.fromTo("#bytesMarca", {
                        yPercent: -12,
                        rotate: -8
                    }, {
                        yPercent: 26,
                        rotate: 8,
                        ease: "none",
                        scrollTrigger: {
                            trigger: "#bytes",
                            start: "top bottom",
                            end: "bottom top",
                            scrub: !0
                        }
                    }), Y.from(".bytes-top>*", {
                        y: 30,
                        opacity: 0,
                        duration: 1.1,
                        ease: "expo.out",
                        stagger: .12,
                        scrollTrigger: {
                            trigger: ".bytes-top",
                            start: "top 88%"
                        }
                    }), Y.from("#ana>*", {
                        y: 36,
                        opacity: 0,
                        duration: 1.2,
                        ease: "expo.out",
                        stagger: .12,
                        scrollTrigger: {
                            trigger: "#ana",
                            start: "top 86%"
                        }
                    }), Y.from("#bytesGrid>.tarjeta>*", {
                        y: 30,
                        opacity: 0,
                        duration: 1.1,
                        ease: "expo.out",
                        stagger: .05,
                        scrollTrigger: {
                            trigger: "#bytesGrid",
                            start: "top 90%"
                        }
                    }), Y.from("#enlace i", {
                        scaleX: 0,
                        duration: 1.6,
                        ease: "expo.inOut",
                        scrollTrigger: {
                            trigger: "#enlace",
                            start: "top 86%"
                        }
                    }), Y.from("#enlace span", {
                        opacity: 0,
                        y: 18,
                        duration: 1,
                        ease: "expo.out",
                        stagger: .5,
                        scrollTrigger: {
                            trigger: "#enlace",
                            start: "top 86%"
                        }
                    }), Y.set(".muestra", {
                        opacity: 0,
                        y: 70
                    }), ScrollTrigger.batch(".muestra", {
                        start: "top 92%",
                        once: !0,
                        onEnter: function(e) {
                            Y.to(e, {
                                y: 0,
                                opacity: 1,
                                duration: 1.2,
                                ease: "expo.out",
                                stagger: .1,
                                overwrite: !0
                            })
                        }
                    }), a(".muestra").forEach(function(e) {
                        Y.fromTo(n("img", e), {
                            scale: 1.12
                        }, {
                            scale: 1,
                            ease: "none",
                            scrollTrigger: {
                                trigger: e,
                                start: "top bottom",
                                end: "center 60%",
                                scrub: !0
                            }
                        })
                    }), Y.from(".proy", {
                        y: 36,
                        opacity: 0,
                        duration: 1.1,
                        ease: "expo.out",
                        stagger: .1,
                        scrollTrigger: {
                            trigger: "#indice",
                            start: "top 86%"
                        }
                    }), Y.from(".cifra", {
                        y: 40,
                        opacity: 0,
                        duration: 1.1,
                        ease: "expo.out",
                        stagger: .1,
                        scrollTrigger: {
                            trigger: "#cifras",
                            start: "top 86%"
                        }
                    }), a("[data-cuenta]").forEach(function(e) {
                        var t = Number(e.getAttribute("data-cuenta")),
                            o = {
                                v: Number(e.getAttribute("data-desde") || 0)
                            };
                        e.textContent = String(o.v), Y.to(o, {
                            v: t,
                            duration: 1.8,
                            ease: "power3.out",
                            scrollTrigger: {
                                trigger: "#cifras",
                                start: "top 86%",
                                once: !0
                            },
                            onUpdate: function() {
                                e.textContent = String(Math.round(o.v))
                            }
                        })
                    });
                    var e = a(".paso");

                    function t(t) {
                        e.forEach(function(o, r) {
                            o.classList.toggle("on", t > 0 && t >= r / e.length)
                        })
                    }
                    r.classList.add("mov"), t(0), Y.fromTo("#via", {
                        "--p": 0
                    }, {
                        "--p": 1,
                        ease: "none",
                        scrollTrigger: {
                            trigger: "#pasos",
                            start: "top 80%",
                            end: "bottom 55%",
                            scrub: .5,
                            onUpdate: function(e) {
                                t(e.progress)
                            }
                        }
                    })
                }
            }, function() {
                if (window.ResizeObserver) {
                    var e, t = 0;
                    new ResizeObserver(function() {
                        var o = document.documentElement.scrollHeight;
                        Math.abs(o - t) < 4 || (t = o, clearTimeout(e), e = setTimeout(function() {
                            C(), L(), ScrollTrigger.refresh()
                        }, 260))
                    }).observe(n(".hoja"))
                }
                addEventListener("load", function() {
                    ScrollTrigger.refresh()
                })
            }], U = 0,
            function e() {
                U >= X.length || (X[U++](), U < X.length && (window.requestIdleCallback ? requestIdleCallback(e, {
                    timeout: 240
                }) : setTimeout(e, 0)))
            }()
    }()
}

function arrancarSitio() {
    requestAnimationFrame(function() {
        setTimeout(iniciarSitio, 0)
    })
}
"loading" === document.readyState ? document.addEventListener("DOMContentLoaded", arrancarSitio) : arrancarSitio();