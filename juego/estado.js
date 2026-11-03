/* Estado de «Mi mundo»: monedas, códigos cobrados, compras, personaje y PIN de padres.
 * Se guarda en este dispositivo (localStorage). La copia de seguridad del modo padres
 * es la forma de pasarlo a otro dispositivo o de recuperarlo.
 */
(function (global) {
  "use strict";

  const CLAVE = "mi-mundo-v1";
  const REGALO = 15;
  const MAX_MOVIMIENTOS = 400;
  const MEDALLAS = ["", "bronce", "plata", "oro"];

  function casaInicial() {
    const dormitorio = MUEBLES.nuevaHabitacion("dormitorio");
    dormitorio.objetos.push({ uid: 1, id: "cama", x: 560, y: 480, color: null, flip: false });
    return { habitaciones: [dormitorio], actual: 0 };
  }

  function nuevo() {
    return {
      v: 1,
      monedas: REGALO,
      codigos: {},
      movimientos: [{ en: Date.now(), tipo: "regalo", texto: "Regalo de bienvenida", monedas: REGALO }],
      comprados: {},
      avatar: Object.assign({}, AVATAR.INICIAL),
      casa: casaInicial(),
      muebles: { cama: 1 }, // cuántos tiene de cada uno, colocados o en el baúl
      uid: 2,
      pin: null,
      bienvenida: false
    };
  }

  function completar(e) {
    const base = nuevo();
    for (const k of Object.keys(base)) if (e[k] === undefined) e[k] = base[k];
    e.avatar = Object.assign({}, AVATAR.INICIAL, e.avatar);
    return e;
  }

  function cargar() {
    try {
      const e = JSON.parse(localStorage.getItem(CLAVE));
      if (e && e.v === 1) return completar(e);
    } catch (err) { /* partida nueva */ }
    return nuevo();
  }

  let E = cargar();
  let puedeGuardar = true;

  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(E)); puedeGuardar = true; }
    catch (err) { puedeGuardar = false; }
    return puedeGuardar;
  }

  function apuntar(tipo, texto, monedas, extra) {
    E.movimientos.unshift(Object.assign({ en: Date.now(), tipo, texto, monedas }, extra));
    if (E.movimientos.length > MAX_MOVIMIENTOS) E.movimientos.length = MAX_MOVIMIENTOS;
  }

  function fecha(ms, conHora) {
    const d = new Date(ms), dos = (n) => String(n).padStart(2, "0");
    const f = `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
    return conHora ? `${f} ${dos(d.getHours())}:${dos(d.getMinutes())}` : f;
  }

  /* ---------- Códigos ---------- */
  function describir(r) {
    const t = PREMIOS.TAREAS[r.tarea];
    if (t.tipo === "circuito") {
      return r.item === PREMIOS.ITEM_BONUS ? `${t.nombre} · ¡circuito completo!` : `${t.nombre} · estación ${r.item + 1} · medalla de ${MEDALLAS[r.nivel]}`;
    }
    return `${t.nombre} · ${r.nivel ? "⭐".repeat(r.nivel) : "0 estrellas"}`;
  }

  function canjear(texto) {
    const r = PREMIOS.leerCodigo(texto);
    if (!r.ok) return r;
    const previo = E.codigos[r.codigo];
    if (previo) return { ok: false, motivo: `Este código ya lo cobraste el ${fecha(previo.en)}.` };

    let monedas = PREMIOS.valorBase(r), aviso = "";
    const mismaTarea = Object.values(E.codigos).filter((c) => c.tarea === r.tarea);
    if (r.info.tipo === "practica") {
      const eseDia = mismaTarea.filter((c) => c.dia === r.dia).length;
      if (eseDia >= PREMIOS.TOPE_DIARIO) {
        monedas = 0;
        aviso = (r.dia === PREMIOS.hoy() ? "Hoy" : `El ${r.fecha}`) +
          ` ya cobraste ${PREMIOS.TOPE_DIARIO} rondas de «${r.info.nombre}». ¡Mañana más!`;
      }
    } else if (mismaTarea.some((c) => c.item === r.item)) {
      monedas = 0;
      aviso = r.item === PREMIOS.ITEM_BONUS ? "El bonus de este circuito ya lo cobraste." : `La estación ${r.item + 1} ya la cobraste antes.`;
    }

    E.codigos[r.codigo] = { tarea: r.tarea, item: r.item, nivel: r.nivel, tam: r.tam, dia: r.dia, monedas, en: Date.now() };
    E.monedas += monedas;
    const texto2 = describir(r);
    apuntar("codigo", texto2, monedas, { codigo: r.codigo });
    guardar();
    return { ok: true, monedas, aviso, texto: texto2, asignatura: r.info.asignatura };
  }

  /* ---------- Compras ---------- */
  const clave = (cat, id) => cat + ":" + id;
  function precio(cat, id) {
    const p = (AVATAR.PARTES[cat] || []).find((x) => x.id === id);
    return p ? p.precio : 0;
  }
  function tiene(cat, id) { return precio(cat, id) === 0 || !!E.comprados[clave(cat, id)]; }

  function comprar(cat, id, nombre) {
    const coste = precio(cat, id);
    if (tiene(cat, id)) return { ok: true };
    if (E.monedas < coste) return { ok: false, falta: coste - E.monedas };
    E.monedas -= coste;
    E.comprados[clave(cat, id)] = true;
    apuntar("compra", nombre, -coste);
    guardar();
    return { ok: true };
  }

  /* ---------- Casa ---------- */
  const habitacion = (i) => E.casa.habitaciones[i];
  const objeto = (i, uid) => habitacion(i).objetos.find((o) => o.uid === uid);

  function colocados(id) {
    return E.casa.habitaciones.reduce((n, h) => n + h.objetos.filter((o) => o.id === id).length, 0);
  }
  const enBaul = (id) => (E.muebles[id] || 0) - colocados(id);
  const baul = () => MUEBLES.LISTA.filter((m) => enBaul(m.id) > 0).map((m) => ({ m, n: enBaul(m.id) }));
  const tieneHabitacion = (tipo) => E.casa.habitaciones.some((h) => h.tipo === tipo);

  function comprarMueble(id) {
    const m = MUEBLES.item(id);
    if (E.monedas < m.precio) return { ok: false, falta: m.precio - E.monedas };
    E.monedas -= m.precio;
    E.muebles[id] = (E.muebles[id] || 0) + 1;
    apuntar("compra", `Casa: ${m.nombre}`, -m.precio);
    guardar();
    return { ok: true };
  }

  function comprarHabitacion(tipo) {
    const h = MUEBLES.habitacion(tipo);
    if (tieneHabitacion(tipo)) return { ok: false };
    if (E.monedas < h.precio) return { ok: false, falta: h.precio - E.monedas };
    E.monedas -= h.precio;
    E.casa.habitaciones.push(MUEBLES.nuevaHabitacion(tipo));
    E.casa.actual = E.casa.habitaciones.length - 1;
    apuntar("compra", `Habitación: ${h.nombre}`, -h.precio);
    guardar();
    return { ok: true };
  }

  // Saca un objeto del baúl y lo pone en el hueco más libre de la habitación (y lejos de la ventana si va en la pared)
  function colocar(i, id) {
    if (enBaul(id) <= 0) return null;
    const m = MUEBLES.item(id), lim = MUEBLES.limites(m), h = habitacion(i);
    const y = m.zona === "pared" ? 250 : 470;
    const ocupados = h.objetos.filter((o) => MUEBLES.item(o.id).zona === m.zona).map((o) => o.x);
    if (m.zona === "pared") ocupados.push(h.tipo === "salon" ? 410 : h.tipo === "dormitorio" ? 205 : 600);
    if (m.zona === "suelo") ocupados.push(h.avatar.x);
    let mejor = 400, distancia = -1;
    for (let x = Math.ceil(lim.x[0]); x <= lim.x[1]; x += 20) {
      const d = ocupados.length ? Math.min(...ocupados.map((o) => Math.abs(o - x))) : 400 - Math.abs(400 - x);
      if (d > distancia) { distancia = d; mejor = x; }
    }
    const o = { uid: E.uid++, id, x: mejor, y: Math.min(lim.y[1], Math.max(lim.y[0], y)), color: null, flip: false };
    habitacion(i).objetos.push(o);
    guardar();
    return o;
  }

  function cambiarObjeto(i, uid, cambios) {
    const o = objeto(i, uid);
    if (o) { Object.assign(o, cambios); guardar(); }
  }
  function guardarEnBaul(i, uid) {
    const h = habitacion(i);
    h.objetos = h.objetos.filter((o) => o.uid !== uid);
    guardar();
  }
  function cambiarHabitacion(i, cambios) { Object.assign(habitacion(i), cambios); guardar(); }
  function irAHabitacion(i) { E.casa.actual = i; guardar(); }

  /* ---------- Padres ---------- */
  function resumenPin(pin) {
    let h = 2166136261;
    for (const c of "mi-mundo:" + pin) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    return h.toString(36);
  }

  function ajustar(cantidad, motivo) {
    const antes = E.monedas;
    E.monedas = Math.max(0, E.monedas + cantidad);
    apuntar("ajuste", motivo || "Ajuste de padres", E.monedas - antes);
    guardar();
  }

  function importar(texto) {
    let e;
    try { e = JSON.parse(texto); } catch (err) { return false; }
    if (!e || e.v !== 1 || typeof e.monedas !== "number" || typeof e.codigos !== "object") return false;
    E = completar(e);
    guardar();
    return true;
  }

  global.ESTADO = {
    get datos() { return E; },
    get puedeGuardar() { return puedeGuardar; },
    guardar, fecha, canjear, precio, tiene, comprar, ajustar,
    habitacion, enBaul, baul, tieneHabitacion, comprarMueble, comprarHabitacion,
    colocar, cambiarObjeto, guardarEnBaul, cambiarHabitacion, irAHabitacion,
    tienePin: () => !!E.pin,
    ponerPin(pin) { E.pin = resumenPin(pin); guardar(); },
    pinCorrecto: (pin) => E.pin === resumenPin(pin),
    ponerAvatar(cfg) { E.avatar = Object.assign({}, cfg); guardar(); },
    exportar: () => JSON.stringify(E, null, 1),
    importar,
    reiniciar() { E = nuevo(); guardar(); }
  };
})(window);
