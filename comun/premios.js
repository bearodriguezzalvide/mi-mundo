/* Códigos de premio compartidos entre las tareas y «Mi mundo».
 *
 * Cada código lleva dentro qué tarea se hizo, el ejercicio, la nota, el tamaño
 * de la ronda y el día, más una comprobación. Son 9 letras (ABC-DEF-GHJ) de un
 * alfabeto sin letras que se confunden. No es criptografía de verdad: basta para
 * que no se puedan inventar a mano, no para resistir a alguien que lea este archivo.
 *
 * Para añadir una tarea nueva: darle un número libre en TAREAS y llamar a
 * PREMIOS.crearCodigo(...) al terminar; PREMIOS.tarjeta(codigo) pinta el premio.
 */
(function (global) {
  "use strict";

  const LETRAS = "ABCDEFGHJKMNPRSTUXYZ"; // 20 letras: sin I, L, O, Q, V ni W
  const LARGO = 9;
  const SECRETO = 0x5eab1a7a;
  const DIA_CERO = Date.UTC(2026, 8, 1); // 01/09/2026; los días caben en 10 bits (hasta junio de 2029)
  const MAX_VALOR = 2 ** 38;             // 27 bits de datos + 11 de comprobación

  // Los números son parte del código: no cambiar los que ya existen.
  // ruta: desde la carpeta web/; la portada usa esta lista para enlazar las tareas.
  const TAREAS = {
    1: { id: "lengua-persona-numero", nombre: "Persona y número", asignatura: "Lengua", tipo: "practica", icono: "🐸",
         ruta: "tareas/lengua/persona-y-numero.html" },
    2: { id: "ingles-sports-circuit", nombre: "Sports & PE Spelling Circuit", asignatura: "Inglés", tipo: "circuito", ejercicios: 13, icono: "🏃",
         ruta: "tareas/ingles/sports-pe-circuit.html" },
    3: { id: "cono-unit3-plants", nombre: "How do plants live? (Unit 3)", asignatura: "Cono", tipo: "practica", icono: "🌱",
         ruta: "tareas/cono/science-notebook-unit3.html" }
  };

  const ITEM_BONUS = 15;          // en los circuitos: premio por completarlo entero
  const TOPE_DIARIO = 3;          // rondas de práctica que cobran por tarea y día
  const PRACTICA = [2, 4, 7, 10]; // monedas por 0, 1, 2 o 3 estrellas en una ronda corta
  const TAMANOS = [1, 1.5, 2];    // ronda corta, media y larga (10, 15 y 20 preguntas en Lengua)
  const CIRCUITO = [3, 3, 4, 5];  // nivel 1 bronce, 2 plata, 3 oro
  const BONUS = 20;

  /* ---------- Empaquetado ---------- */
  // tarea 5 bits | item 4 | nivel 2 | tamaño 2 | día 10 | azar 4  = 27 bits
  function empaquetar(p) {
    return (((((p.tarea * 16 + p.item) * 4 + p.nivel) * 4 + p.tam) * 1024 + p.dia) * 16 + p.azar) >>> 0;
  }
  function desempaquetar(n) {
    const azar = n % 16; n = Math.floor(n / 16);
    const dia = n % 1024; n = Math.floor(n / 1024);
    const tam = n % 4; n = Math.floor(n / 4);
    const nivel = n % 4; n = Math.floor(n / 4);
    const item = n % 16; n = Math.floor(n / 16);
    return { tarea: n, item, nivel, tam, dia, azar };
  }

  function mezcla(x, sal) {
    let h = (x ^ SECRETO ^ Math.imul(sal, 0x9e3779b1)) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }

  function codificar(datos) {
    const comprobacion = mezcla(datos, 1) & 0x7ff;
    const cifrado = (datos ^ (mezcla(comprobacion, 2) & 0x7ffffff)) >>> 0;
    let valor = cifrado * 2048 + comprobacion;
    let texto = "";
    for (let i = 0; i < LARGO; i++) { texto = LETRAS[valor % 20] + texto; valor = Math.floor(valor / 20); }
    return texto;
  }

  function decodificar(texto) {
    let valor = 0;
    for (const c of texto) valor = valor * 20 + LETRAS.indexOf(c);
    if (valor >= MAX_VALOR) return null;
    const comprobacion = valor % 2048;
    const datos = (Math.floor(valor / 2048) ^ (mezcla(comprobacion, 2) & 0x7ffffff)) >>> 0;
    return (mezcla(datos, 1) & 0x7ff) === comprobacion ? datos : null;
  }

  /* ---------- Fechas ---------- */
  function diaDe(fecha) {
    return Math.round((Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) - DIA_CERO) / 86400000);
  }
  function hoy() { return diaDe(new Date()); }
  function fechaDe(dia) {
    const d = new Date(DIA_CERO + dia * 86400000);
    return String(d.getUTCDate()).padStart(2, "0") + "/" + String(d.getUTCMonth() + 1).padStart(2, "0") + "/" + d.getUTCFullYear();
  }

  /* ---------- API ---------- */
  function normalizar(texto) { return String(texto || "").toUpperCase().replace(/[^A-Z]/g, ""); }
  function formatear(codigo) { return codigo.slice(0, 3) + "-" + codigo.slice(3, 6) + "-" + codigo.slice(6, 9); }

  // Recuerda los códigos dados hoy en este dispositivo para no repetir el mismo
  // si sale dos veces la misma nota en la misma tarea.
  function emitidosHoy(dia) {
    let e = null;
    try { e = JSON.parse(localStorage.getItem("premios-emitidos")); } catch (err) { e = null; }
    return e && e.dia === dia && Array.isArray(e.datos) ? e : { dia, datos: [] };
  }

  function crearCodigo(o) {
    const base = { tarea: o.tarea, item: o.item || 0, nivel: o.nivel || 0, tam: o.tam || 0, dia: Math.max(0, Math.min(1023, hoy())) };
    if (!TAREAS[base.tarea]) throw new Error("Tarea sin registrar en premios.js: " + base.tarea);
    const usados = typeof localStorage !== "undefined" ? emitidosHoy(base.dia) : { dia: base.dia, datos: [] };
    const libres = [];
    for (let a = 0; a < 16; a++) if (!usados.datos.includes(empaquetar({ ...base, azar: a }))) libres.push(a);
    const azar = libres.length ? libres[Math.floor(Math.random() * libres.length)] : Math.floor(Math.random() * 16);
    const datos = empaquetar({ ...base, azar });
    usados.datos.push(datos);
    try { localStorage.setItem("premios-emitidos", JSON.stringify(usados)); } catch (err) { /* sin memoria, da igual */ }
    return codificar(datos);
  }

  function leerCodigo(texto) {
    const codigo = normalizar(texto);
    if (codigo.length !== LARGO) return { ok: false, motivo: "El código tiene 9 letras. ¡Revísalo!" };
    if ([...codigo].some((c) => !LETRAS.includes(c))) return { ok: false, motivo: "Ese código tiene letras que no existen en los códigos de premio." };
    const datos = decodificar(codigo);
    if (datos === null) return { ok: false, motivo: "Ese código no es válido. Revisa que esté bien copiado." };
    const p = desempaquetar(datos);
    const tarea = TAREAS[p.tarea];
    if (!tarea) return { ok: false, motivo: "Ese código no es válido. Revisa que esté bien copiado." };
    return { ok: true, codigo, ...p, info: tarea, fecha: fechaDe(p.dia) };
  }

  // Monedas que vale un código por sí solo; el juego aplica después los topes.
  function valorBase(p) {
    const t = TAREAS[p.tarea];
    if (t.tipo === "circuito") return p.item === ITEM_BONUS ? BONUS : CIRCUITO[p.nivel];
    return Math.round(PRACTICA[p.nivel] * (TAMANOS[p.tam] || 1));
  }

  /* ---------- Tarjeta de premio para las tareas ---------- */
  const SCRIPT = typeof document !== "undefined" ? document.currentScript : null;
  const URL_JUEGO = SCRIPT && SCRIPT.src ? new URL("../juego/index.html", SCRIPT.src).href : null;

  const CSS = `
  .premio { font-family: inherit; background: #fff6d6; color: #3d2c00; border: 3px dashed #f0b429; border-radius: 18px;
            padding: 16px 18px; margin: 16px 0; text-align: center; }
  .premio-titulo { font-weight: 800; font-size: 1.05em; margin: 0 0 6px; }
  .premio-codigo { font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace; font-size: 1.9em; font-weight: 800;
                   letter-spacing: .12em; margin: 4px 0; user-select: all; -webkit-user-select: all; }
  .premio-texto { margin: 4px 0 10px; font-size: .9em; color: #6b5300; }
  .premio-ir { display: inline-block; background: #f0b429; color: #3d2c00; font-weight: 800; text-decoration: none;
               padding: 10px 18px; border-radius: 14px; box-shadow: 0 4px 0 #c48a0f; }
  .premio-ir:active { transform: translateY(2px); box-shadow: 0 2px 0 #c48a0f; }
  .premio.compacto { display: flex; align-items: center; gap: 12px; padding: 8px 14px; margin: 8px 0; text-align: left; flex-wrap: wrap; }
  .premio.compacto .premio-titulo { margin: 0; font-size: .95em; flex: 1 1 140px; }
  .premio.compacto .premio-codigo { font-size: 1.25em; margin: 0; }
  .premio.compacto .premio-ir { padding: 6px 12px; font-size: .9em; }`;

  function ponerEstilos() {
    if (document.getElementById("premio-estilos")) return;
    const s = document.createElement("style");
    s.id = "premio-estilos";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function tarjeta(codigo, o) {
    o = o || {};
    ponerEstilos();
    const div = document.createElement("div");
    div.className = "premio" + (o.compacto ? " compacto" : "");
    const titulo = document.createElement("p");
    titulo.className = "premio-titulo";
    titulo.textContent = o.titulo || "🎁 ¡Has ganado un código de premio!";
    const cod = document.createElement("div");
    cod.className = "premio-codigo";
    cod.textContent = formatear(codigo);
    div.append(titulo, cod);
    if (!o.compacto) {
      const texto = document.createElement("p");
      texto.className = "premio-texto";
      texto.textContent = o.texto || "Escríbelo en Mi mundo para cobrar tus monedas.";
      div.appendChild(texto);
    }
    if (URL_JUEGO) {
      const a = document.createElement("a");
      a.className = "premio-ir";
      a.href = URL_JUEGO + "#codigo=" + codigo;
      a.textContent = o.compacto ? "Cobrar 🪙" : "Ir a Mi mundo a cobrarlo 🪙";
      div.appendChild(a);
    }
    return div;
  }

  const PREMIOS = {
    TAREAS, ITEM_BONUS, TOPE_DIARIO,
    crearCodigo, leerCodigo, valorBase, normalizar, formatear, hoy, fechaDe, tarjeta,
    _interno: { empaquetar, desempaquetar, codificar, decodificar, LETRAS }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = PREMIOS;
  else global.PREMIOS = PREMIOS;
})(typeof window !== "undefined" ? window : globalThis);
