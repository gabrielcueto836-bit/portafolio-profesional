/* =========================================
   PORTAFOLIO PERSONAL - script.js

   ÍNDICE
   1. Utilidades
   2. Precarga y transición entre páginas
   3. Cursor personalizado
   4. Encabezado, menú móvil y barra de progreso
   5. Animaciones al hacer scroll (reveal, contadores, texto)
   6. Efectos de tarjetas (inclinación y luz)
   7. Botones magnéticos
   8. Líneas interactivas del hero (canvas)
   9. Palabras que cambian en el hero
   10. Panel del compañero
   11. Traductor (Google Translate)
   12. Botón "volver arriba"
   ========================================= */

(function () {
    "use strict";

    var html = document.documentElement;
    var body = document.body;

    /* ---------- 1. UTILIDADES ---------- */
    var reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var conMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    function $(selector, contexto) {
        return (contexto || document).querySelector(selector);
    }

    function $$(selector, contexto) {
        return Array.prototype.slice.call((contexto || document).querySelectorAll(selector));
    }

    function localStorage_get(clave) {
        try { return localStorage.getItem(clave); } catch (e) { return null; }
    }

    function guardar(clave, valor) {
        try { sessionStorage.setItem(clave, valor); } catch (e) { /* sin almacenamiento: no pasa nada */ }
    }


    /* ---------- 2. PRECARGA Y TRANSICIÓN ENTRE PÁGINAS ---------- */
    var cortina = $(".cortina");

    function iniciarPagina() {
        if (html.classList.contains("listo")) return;
        html.classList.add("listo");
        guardar("visto", "1");

        // Lo que ya está en pantalla aparece de inmediato (botones del hero, etc.)
        $$(".reveal").forEach(function (el) {
            if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("visible");
        });
    }

    function precarga() {
        var precargaEl = $(".precarga");
        var yaVisto = html.classList.contains("volvio");

        // Si ya visitó el sitio en esta sesión, solo esperamos la cortina
        if (!precargaEl || yaVisto) {
            setTimeout(iniciarPagina, yaVisto ? 450 : 0);
            return;
        }

        var numero = $(".precarga-num", precargaEl);
        var barra = $(".precarga-barra", precargaEl);
        var inicio = null;
        var duracion = reducido ? 200 : 1700;

        function paso(t) {
            if (inicio === null) inicio = t;
            var p = Math.min((t - inicio) / duracion, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            var valor = Math.round(eased * 100);
            numero.textContent = valor;
            barra.style.transform = "scaleX(" + eased + ")";
            if (p < 1) {
                requestAnimationFrame(paso);
            } else {
                setTimeout(iniciarPagina, 250);
            }
        }
        requestAnimationFrame(paso);
    }

    // Al hacer clic en un enlace interno la cortina tapa la pantalla y luego cambia de página
    document.addEventListener("click", function (e) {
        var a = e.target.closest ? e.target.closest("a") : null;
        if (!a || !cortina) return;
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        if (a.target === "_blank" || a.hasAttribute("download")) return;

        var href = a.getAttribute("href");
        if (!href || href.charAt(0) === "#" || /^(mailto:|tel:)/.test(href)) return;
        if (a.origin !== window.location.origin) return;
        // Misma página: dejamos que el navegador haga lo suyo
        if (a.pathname === window.location.pathname && !a.search) return;

        e.preventDefault();
        guardar("visto", "1");
        body.classList.remove("menu-abierto", "bloqueado");
        cortina.classList.add("entra");
        setTimeout(function () { window.location.href = a.href; }, reducido ? 0 : 600);
    });

    // Si vuelve con el botón "atrás", quitamos la cortina
    window.addEventListener("pageshow", function (e) {
        if (e.persisted && cortina) {
            cortina.classList.remove("entra");
            html.classList.add("listo");
        }
    });

    precarga();


    /* ---------- 3. CURSOR PERSONALIZADO ---------- */
    (function cursor() {
        if (!conMouse) return;
        var punto = $(".cursor-punto");
        var aro = $(".cursor-aro");
        if (!punto || !aro) return;

        var x = 0, y = 0, ax = 0, ay = 0;

        window.addEventListener("pointermove", function (e) {
            x = e.clientX;
            y = e.clientY;
            body.classList.add("cursor-activo");
            punto.style.transform = "translate(" + x + "px," + y + "px)";
        });

        document.addEventListener("mouseleave", function () { body.classList.remove("cursor-activo"); });

        function seguir() {
            ax += (x - ax) * 0.16;
            ay += (y - ay) * 0.16;
            aro.style.transform = "translate(" + ax + "px," + ay + "px)";
            requestAnimationFrame(seguir);
        }
        seguir();

        // El aro crece sobre enlaces y botones; muestra "VER" sobre fotos
        document.addEventListener("pointerover", function (e) {
            var el = e.target.closest ? e.target.closest("a, button, summary, [data-cursor]") : null;
            aro.classList.remove("sobre-enlace", "sobre-ver");
            aro.textContent = "";
            if (!el) return;
            if (el.hasAttribute("data-cursor")) {
                aro.classList.add("sobre-ver");
                aro.textContent = el.getAttribute("data-cursor");
            } else {
                aro.classList.add("sobre-enlace");
            }
        });

        window.addEventListener("pointerdown", function () { aro.classList.add("presionado"); });
        window.addEventListener("pointerup", function () { aro.classList.remove("presionado"); });
    })();


    /* ---------- 4. ENCABEZADO, MENÚ MÓVIL Y PROGRESO ---------- */
    (function encabezado() {
        var header = $(".site-header");
        var barra = $(".progreso");
        var btnMenu = $(".btn-menu");
        var ultimo = 0;

        function alScroll() {
            var y = window.scrollY || 0;
            var max = document.documentElement.scrollHeight - window.innerHeight;
            if (barra) barra.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";

            // Se esconde al bajar y reaparece al subir
            if (header && !body.classList.contains("menu-abierto")) {
                header.classList.toggle("oculto", y > ultimo && y > 220);
            }
            ultimo = y;
        }
        window.addEventListener("scroll", alScroll, { passive: true });
        alScroll();

        if (btnMenu) {
            btnMenu.addEventListener("click", function () {
                var abierto = body.classList.toggle("menu-abierto");
                body.classList.toggle("bloqueado", abierto);
                btnMenu.setAttribute("aria-expanded", abierto ? "true" : "false");
                if (header) header.classList.remove("oculto");
            });
        }
    })();


    /* ---------- 5. ANIMACIONES AL HACER SCROLL ---------- */
    (function scrollAnimaciones() {
        // 5.1 Aparición de elementos (.reveal) y titulares (.linea)
        var objetivos = $$(".reveal, .linea:not(.hero-linea)");

        if (!("IntersectionObserver" in window) || reducido) {
            objetivos.forEach(function (el) { el.classList.add("visible"); });
        } else {
            var obs = new IntersectionObserver(function (entradas) {
                entradas.forEach(function (en) {
                    if (en.isIntersecting) {
                        en.target.classList.add("visible");
                        obs.unobserve(en.target);
                    }
                });
            }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
            objetivos.forEach(function (el) { obs.observe(el); });
        }

        // 5.2 Contadores (data-contar="3")
        var contadores = $$("[data-contar]");
        function contar(el) {
            var meta = parseInt(el.getAttribute("data-contar"), 10) || 0;
            var inicio = null;
            var dur = reducido ? 1 : 1600;
            function paso(t) {
                if (inicio === null) inicio = t;
                var p = Math.min((t - inicio) / dur, 1);
                el.textContent = Math.round((1 - Math.pow(1 - p, 4)) * meta);
                if (p < 1) requestAnimationFrame(paso);
            }
            requestAnimationFrame(paso);
        }
        if ("IntersectionObserver" in window) {
            var obsC = new IntersectionObserver(function (entradas) {
                entradas.forEach(function (en) {
                    if (en.isIntersecting) { contar(en.target); obsC.unobserve(en.target); }
                });
            }, { threshold: 0.6 });
            contadores.forEach(function (el) { obsC.observe(el); });
        } else {
            contadores.forEach(function (el) { el.textContent = el.getAttribute("data-contar"); });
        }

        // 5.3 Texto que se ilumina al hacer scroll (.scrub): mueve la variable --p
        var scrubs = $$(".scrub");

        function actualizarScrub() {
            var vh = window.innerHeight;
            scrubs.forEach(function (el) {
                var r = el.getBoundingClientRect();
                var progreso = (vh * 0.85 - r.top) / (r.height + vh * 0.45);
                progreso = Math.max(0, Math.min(1, progreso));
                if (reducido) progreso = 1;
                // de 0 a 114% para que el último renglón también quede completo
                el.style.setProperty("--p", (progreso * 114).toFixed(1) + "%");
            });
        }
        if (scrubs.length) {
            window.addEventListener("scroll", actualizarScrub, { passive: true });
            window.addEventListener("resize", actualizarScrub);
            actualizarScrub();
        }
    })();


    /* ---------- 6. EFECTOS DE TARJETAS ---------- */
    (function tarjetas() {
        if (!conMouse || reducido) return;

        $$(".servicio, .galeria-item").forEach(function (el) {
            el.addEventListener("pointermove", function (e) {
                var r = el.getBoundingClientRect();
                var px = (e.clientX - r.left) / r.width;
                var py = (e.clientY - r.top) / r.height;
                el.style.setProperty("--ry", ((px - 0.5) * 8).toFixed(2) + "deg");
                el.style.setProperty("--rx", ((0.5 - py) * 8).toFixed(2) + "deg");
                el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
                el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
            });
            el.addEventListener("pointerleave", function () {
                el.style.setProperty("--rx", "0deg");
                el.style.setProperty("--ry", "0deg");
            });
        });
    })();


    /* ---------- 7. BOTONES MAGNÉTICOS ---------- */
    (function magnetico() {
        if (!conMouse || reducido) return;

        $$(".btn, .btn-subir, .cta-flecha").forEach(function (el) {
            el.addEventListener("pointermove", function (e) {
                var r = el.getBoundingClientRect();
                var dx = e.clientX - (r.left + r.width / 2);
                var dy = e.clientY - (r.top + r.height / 2);
                el.style.transform = "translate(" + dx * 0.25 + "px," + dy * 0.35 + "px)";
            });
            el.addEventListener("pointerleave", function () {
                el.style.transform = "";
            });
        });
    })();


    /* ---------- 8. LÍNEAS INTERACTIVAS DEL HERO ---------- */
    (function lineas() {
        var canvas = $("#lineas");
        if (!canvas || !canvas.getContext) return;

        var ctx = canvas.getContext("2d");
        var hero = canvas.parentElement;
        var ESPACIO_Y = 26;
        var ESPACIO_X = 14;
        var W = 0, H = 0, filas = [];
        var mouse = { x: -9999, y: -9999 };
        var mantener = false;
        var visible = true;
        var raf = null;

        function medir() {
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            var r = canvas.getBoundingClientRect();
            W = r.width;
            H = r.height;
            canvas.width = W * dpr;
            canvas.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            filas = [];
            var nFilas = Math.ceil(H / ESPACIO_Y) + 1;
            var nPuntos = Math.ceil(W / ESPACIO_X) + 1;
            for (var i = 0; i < nFilas; i++) {
                var fila = [];
                for (var j = 0; j < nPuntos; j++) {
                    fila.push({ x: j * ESPACIO_X, y: i * ESPACIO_Y, ox: 0, oy: 0 });
                }
                filas.push(fila);
            }
        }

        function dibujar(t) {
            ctx.clearRect(0, 0, W, H);
            var radio = mantener ? 280 : 150;
            var fuerza = mantener ? 95 : 38;

            for (var i = 0; i < filas.length; i++) {
                var fila = filas[i];
                var cerca = false;
                ctx.beginPath();

                for (var j = 0; j < fila.length; j++) {
                    var p = fila[j];
                    var dx = p.x - mouse.x;
                    var dy = p.y - mouse.y;
                    var d = Math.sqrt(dx * dx + dy * dy) || 1;
                    var tx = 0;
                    var ty = Math.sin(p.x * 0.008 + i * 0.35 + t * 0.0009) * 3; // ondulación suave

                    if (d < radio) {
                        var f = Math.pow(1 - d / radio, 2) * fuerza;
                        tx += (dx / d) * f;
                        ty += (dy / d) * f;
                        cerca = true;
                    }

                    p.ox += (tx - p.ox) * 0.12;
                    p.oy += (ty - p.oy) * 0.12;

                    if (j === 0) ctx.moveTo(p.x + p.ox, p.y + p.oy);
                    else ctx.lineTo(p.x + p.ox, p.y + p.oy);
                }

                ctx.strokeStyle = cerca ? "rgba(198,255,61,0.85)" : "rgba(255,255,255,0.09)";
                ctx.lineWidth = cerca ? 1.4 : 1;
                ctx.stroke();
            }
        }

        function bucle(t) {
            if (visible) dibujar(t);
            raf = requestAnimationFrame(bucle);
        }

        function posicion(e) {
            var r = canvas.getBoundingClientRect();
            mouse.x = e.clientX - r.left;
            mouse.y = e.clientY - r.top;
        }

        hero.addEventListener("pointermove", posicion);
        hero.addEventListener("pointerdown", function (e) {
            if (e.target.closest("a, button")) return;
            posicion(e);
            mantener = true;
        });
        window.addEventListener("pointerup", function () { mantener = false; });
        hero.addEventListener("pointerleave", function () { mouse.x = mouse.y = -9999; mantener = false; });

        if ("IntersectionObserver" in window) {
            new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(hero);
        }

        window.addEventListener("resize", medir);
        medir();

        if (reducido) {
            dibujar(0);
        } else {
            raf = requestAnimationFrame(bucle);
        }
    })();


    /* ---------- 9. PALABRAS QUE CAMBIAN EN EL HERO ---------- */
    (function rotador() {
        var el = $(".rotador");
        if (!el || reducido) return;

        var enIngles = localStorage_get("idioma") === "en";
        var palabras = (el.getAttribute(enIngles ? "data-en" : "data-palabras") || "").split("|");
        if (palabras.length < 2) return;
        var i = 0;

        setInterval(function () {
            el.classList.add("cambia");
            setTimeout(function () {
                i = (i + 1) % palabras.length;
                el.textContent = palabras[i];
                el.classList.remove("cambia");
            }, 350);
        }, 2600);
    })();


    /* ---------- 10. PANEL DEL COMPAÑERO ---------- */
    (function panel() {
        var cajon = $(".cajon");
        if (!cajon) return;

        var abrir = $$("[data-abrir-companero]");
        var cerrar = $$("[data-cerrar-companero]");
        var cerrarBtn = $(".cajon-cerrar");
        var ultimoFoco = null;

        function abrirPanel() {
            ultimoFoco = document.activeElement;
            body.classList.add("cajon-abierto", "bloqueado");
            cajon.setAttribute("aria-hidden", "false");
            abrir.forEach(function (b) { b.setAttribute("aria-expanded", "true"); });
            setTimeout(function () { cerrarBtn.focus(); }, 300);
        }

        function cerrarPanel() {
            body.classList.remove("cajon-abierto", "bloqueado");
            cajon.setAttribute("aria-hidden", "true");
            abrir.forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
            if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
        }

        abrir.forEach(function (b) { b.addEventListener("click", abrirPanel); });
        cerrar.forEach(function (b) { b.addEventListener("click", cerrarPanel); });

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && body.classList.contains("cajon-abierto")) cerrarPanel();
        });
    })();


    /* ---------- 11. TRADUCTOR (Google Translate: español <-> inglés) ---------- */
    (function traductor() {
        var btn = $(".btn-idioma");
        if (!btn) return;

        var enIngles = localStorage_get("idioma") === "en";
        var host = window.location.hostname;

        function ponerCookie(valor, caduca) {
            var extra = caduca ? ";expires=Thu, 01 Jan 1970 00:00:00 UTC" : "";
            document.cookie = "googtrans=" + valor + ";path=/" + extra;
            if (host) {
                document.cookie = "googtrans=" + valor + ";path=/;domain=" + host + extra;
                document.cookie = "googtrans=" + valor + ";path=/;domain=." + host + extra;
            }
        }

        function actualizarBoton() {
            btn.textContent = enIngles ? "ES" : "EN";
            btn.setAttribute("aria-pressed", enIngles ? "true" : "false");
            btn.setAttribute("aria-label", enIngles ? "Cambiar a español" : "Translate to English");
        }

        // Carga el widget de Google y lo deja en inglés
        function cargarGoogle() {
            window.googleTranslateElementInit = function () {
                new window.google.translate.TranslateElement(
                    { pageLanguage: "es", includedLanguages: "en,es", autoDisplay: false },
                    "google_translate_element"
                );
                // Si la cookie no funcionó (por ejemplo al abrir el archivo directo), forzamos el idioma
                var intentos = 0;
                var espera = setInterval(function () {
                    var combo = $(".goog-te-combo");
                    intentos++;
                    if (combo) {
                        clearInterval(espera);
                        if (combo.value !== "en") {
                            combo.value = "en";
                            combo.dispatchEvent(new Event("change"));
                        }
                    } else if (intentos > 50) {
                        clearInterval(espera);
                    }
                }, 200);
            };
            var s = document.createElement("script");
            s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
            s.async = true;
            document.head.appendChild(s);
        }

        btn.addEventListener("click", function () {
            if (enIngles) {
                try { localStorage.removeItem("idioma"); } catch (e) {}
                ponerCookie("", true);
            } else {
                try { localStorage.setItem("idioma", "en"); } catch (e) {}
                ponerCookie("/es/en", false);
            }
            guardar("visto", "1");
            window.location.reload();
        });

        actualizarBoton();
        if (enIngles) {
            ponerCookie("/es/en", false);
            cargarGoogle();
        }
    })();


    /* ---------- 12. VOLVER ARRIBA ---------- */
    var subir = $(".btn-subir");
    if (subir) {
        subir.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: reducido ? "auto" : "smooth" });
        });
    }
})();