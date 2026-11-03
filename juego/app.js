/* Pantallas de «Mi mundo»: editor de personaje, canje de códigos y modo padres. */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "html") e.innerHTML = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k);
    return e;
  }

  const MONEDA = `<svg class="moneda" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#F5B82E"/>` +
    `<circle cx="20" cy="20" r="13.5" fill="#FFD45C" stroke="#E09E12" stroke-width="2"/>` +
    `<path d="M20 11.5l2.6 5.4 5.9.7-4.4 4 1.2 5.8-5.3-3-5.3 3 1.2-5.8-4.4-4 5.9-.7z" fill="#F5B82E"/></svg>`;
  const conMoneda = (texto) => h("span", { html: MONEDA + " " + texto });

  const vistaEl = $("vista");
  let vista = "yo";

  /* ---------- Cabecera ---------- */
  function pintarSaldo(animar) {
    const s = $("saldo");
    s.innerHTML = MONEDA + `<span>${ESTADO.datos.monedas}</span>`;
    if (animar) { s.classList.remove("salta"); void s.offsetWidth; s.classList.add("salta"); }
  }
  function pintarTitulo() {
    const n = ESTADO.datos.avatar.nombre.trim();
    $("titulo").textContent = n ? `El mundo de ${n}` : "Mi mundo";
  }
  function avisoGuardado() {
    let a = document.querySelector(".sin-guardar");
    if (ESTADO.puedeGuardar) { if (a) a.remove(); return; }
    if (!a) document.body.append(h("div", { class: "sin-guardar" }, "⚠️ Este navegador no deja guardar la partida"));
  }

  /* ---------- Editor de personaje ---------- */
  const CATS = [
    { id: "cara", icono: "🙂", nombre: "Cara" },
    { id: "ojos", icono: "👀", nombre: "Ojos" },
    { id: "boca", icono: "👄", nombre: "Boca" },
    { id: "pelo", icono: "💇", nombre: "Pelo" },
    { id: "ropa", icono: "👕", nombre: "Ropa" },
    { id: "complemento", icono: "🎀", nombre: "Extras" }
  ];
  const NOMBRE_CAT = { cara: "Cara", ojos: "Ojos", boca: "Boca", pelo: "Pelo", arriba: "Ropa", abajo: "Ropa", calzado: "Zapatos", complemento: "Extra" };

  const ui = { cat: "cara", prueba: null };
  let refs = null;

  // Lo que se ve: el personaje guardado más lo que se esté probando
  function cfgVista() {
    const a = Object.assign({}, ESTADO.datos.avatar);
    if (ui.prueba) a[ui.prueba.cat] = ui.prueba.id;
    return a;
  }

  function pintarYo() {
    const figura = h("div", { class: "figura" });
    const nombre = h("div", { class: "nombre-pj" });
    const probador = h("div", { class: "probador oculto" });
    const opciones = h("div", { class: "opciones" });
    const cats = h("div", { class: "cats", role: "tablist" }, CATS.map((c) =>
      h("button", { class: c.id === ui.cat ? "activo" : null, role: "tab", "aria-selected": String(c.id === ui.cat),
        onclick: () => { ui.cat = c.id; ui.prueba = null; pintarYo(); } }, h("span", {}, c.icono), c.nombre)));
    vistaEl.replaceChildren(h("div", { class: "editor" },
      h("div", { class: "escenario" }, figura, nombre, probador),
      h("div", { class: "panel" }, cats, opciones)));
    refs = { figura, nombre, probador, opciones };
    refrescar(false);
  }

  function refrescar(animar) {
    if (!refs) return;
    refs.figura.innerHTML = AVATAR.dibujar(cfgVista(), { etiqueta: "Tu personaje", sombra: true });
    if (animar) { refs.figura.classList.remove("entra"); void refs.figura.offsetWidth; refs.figura.classList.add("entra"); }
    refs.nombre.textContent = ESTADO.datos.avatar.nombre;
    const arriba = refs.opciones.scrollTop;
    refs.opciones.replaceChildren(...contenidoCat(ui.cat));
    refs.opciones.scrollTop = arriba;
    pintarProbador();
  }

  function cambiar(campo, valor) {
    ESTADO.ponerAvatar(Object.assign({}, ESTADO.datos.avatar, { [campo]: valor }));
    refrescar(true);
  }

  function elegir(cat, p) {
    if (ESTADO.tiene(cat, p.id)) { ui.prueba = null; cambiar(cat, p.id); }
    else { ui.prueba = { cat, id: p.id, nombre: p.nombre, precio: p.precio }; refrescar(true); }
  }

  function rejilla(cat, vistaMini) {
    const cfg = cfgVista();
    const base = Object.assign({}, ESTADO.datos.avatar);
    if (cat === "abajo" && base.arriba === "vestido") base.arriba = "camiseta"; // si no, todas las miniaturas serían iguales
    return h("div", { class: "rejilla" }, AVATAR.PARTES[cat].map((p) => {
      const probando = ui.prueba && ui.prueba.cat === cat && ui.prueba.id === p.id;
      const b = h("button", { class: "op" + (cfg[cat] === p.id ? " elegida" : "") + (probando ? " probando" : ""),
        "aria-label": p.nombre, onclick: () => elegir(cat, p) });
      b.innerHTML = AVATAR.dibujar(Object.assign({}, base, { [cat]: p.id }), { vista: vistaMini, etiqueta: p.nombre });
      b.append(h("span", {}, p.nombre));
      if (!ESTADO.tiene(cat, p.id)) b.append(h("span", { class: "precio", html: MONEDA + p.precio }));
      return b;
    }));
  }

  function colores(campo, lista) {
    const actual = ESTADO.datos.avatar[campo];
    return h("div", { class: "colores" }, lista.map((c) => h("button", {
      class: "color" + (actual === c.id ? " elegida" : ""), style: `background:${c.color}`, "aria-label": c.nombre || c.id,
      onclick: () => cambiar(campo, c.id) })));
  }

  function interruptor(campo, texto) {
    const on = !!ESTADO.datos.avatar[campo];
    return h("button", { class: "interruptor" + (on ? " elegida" : ""), "aria-pressed": String(on),
      onclick: () => cambiar(campo, !on) }, (on ? "✔ " : "") + texto);
  }

  function contenidoCat(cat) {
    const t = (texto) => h("h3", {}, texto);
    const a = ESTADO.datos.avatar;
    switch (cat) {
      case "cara": {
        const campo = h("input", { class: "campo-nombre", value: a.nombre, maxlength: 16, placeholder: "Escribe su nombre",
          autocomplete: "off", "aria-label": "Nombre del personaje",
          oninput: () => {
            ESTADO.ponerAvatar(Object.assign({}, ESTADO.datos.avatar, { nombre: campo.value }));
            refs.nombre.textContent = campo.value;
            pintarTitulo();
          } });
        return [t("¿Cómo se llama tu personaje?"), campo, t("Piel"), colores("piel", AVATAR.PIELES),
          t("Forma de la cara"), rejilla("cara", "cara"),
          t("Detalles"), h("div", { class: "interruptores" }, interruptor("coloretes", "Coloretes"), interruptor("pecas", "Pecas"))];
      }
      case "ojos": return [t("Ojos"), rejilla("ojos", "cara"), t("Color de ojos"), colores("colorOjos", AVATAR.COLORES_OJOS)];
      case "boca": return [t("Boca"), rejilla("boca", "cara")];
      case "pelo": return [t("Peinado"), rejilla("pelo", "pelo"), t("Color del pelo"), colores("colorPelo", AVATAR.COLORES_PELO)];
      case "ropa": {
        const vestido = cfgVista().arriba === "vestido";
        return [t("Arriba"), rejilla("arriba", "cuerpo"), colores("colorArriba", AVATAR.COLORES_ROPA),
          t("Abajo"), vestido ? h("p", { class: "nota" }, "Con el vestido no se ve la ropa de abajo.") : null,
          rejilla("abajo", "cuerpo"), colores("colorAbajo", AVATAR.COLORES_ROPA),
          t("Zapatos"), rejilla("calzado", "cuerpo"), colores("colorCalzado", AVATAR.COLORES_ROPA)].filter(Boolean);
      }
      case "complemento": return [t("Extras"), rejilla("complemento", "pelo"), t("Color"), colores("colorComplemento", AVATAR.COLORES_ROPA),
        h("p", { class: "nota" }, "La corona siempre es dorada. 👑")];
    }
    return [];
  }

  function pintarProbador() {
    const pr = refs.probador, p = ui.prueba;
    pr.classList.toggle("oculto", !p);
    if (!p) return;
    const monedas = ESTADO.datos.monedas;
    const comprar = h("button", { class: "btn oro", disabled: monedas < p.precio, onclick: () => {
      const r = ESTADO.comprar(p.cat, p.id, `${NOMBRE_CAT[p.cat]}: ${p.nombre}`);
      if (!r.ok) return;
      ui.prueba = null;
      cambiar(p.cat, p.id);
      pintarSaldo(true);
      lluvia(8, "⭐");
      aviso(`¡${p.nombre}: es tuyo! 🎉`);
    } }, conMoneda(`Comprar por ${p.precio}`));
    pr.replaceChildren(...[
      h("p", {}, `Te estás probando: ${p.nombre}`),
      comprar,
      h("button", { class: "btn suave", onclick: () => { ui.prueba = null; refrescar(true); } }, "Quitar"),
      monedas < p.precio ? h("p", { class: "falta" }, `Te faltan ${p.precio - monedas} monedas. ¡Haz una tarea y cobra tu código!`) : null].filter(Boolean));
  }

  function irA(v) {
    vista = v;
    ui.prueba = null;
    refs = null;
    document.querySelectorAll("#nav button").forEach((b) => b.classList.toggle("activo", b.dataset.vista === v));
    if (v === "yo") pintarYo();
    if (v === "casa") CASA.pintarCasa(vistaEl);
    if (v === "tienda") CASA.pintarTienda(vistaEl);
  }

  /* ---------- Ventanas ---------- */
  let veloActual = null;
  function ventana(nodos, o) {
    o = o || {};
    cerrarVentana();
    const v = h("div", { class: "ventana" + (o.ancha ? " ancha" : "") + (o.clase ? " " + o.clase : ""), role: "dialog", "aria-modal": "true" }, nodos);
    const velo = h("div", { class: "velo", onclick: (e) => { if (e.target === velo && !o.fija) cerrarVentana(); } }, v);
    document.body.append(velo);
    veloActual = velo;
    return v;
  }
  function cerrarVentana() { if (veloActual) { veloActual.remove(); veloActual = null; } }

  function lluvia(n, emoji) {
    const caja = h("div", { class: "lluvia", "aria-hidden": "true" });
    for (let i = 0; i < n; i++) {
      const m = emoji ? h("span", { style: "position:absolute;top:-50px;font-size:30px;animation:cae 1.6s ease-in forwards" }, emoji) : h("span", { html: MONEDA });
      const el = emoji ? m : m.firstChild;
      el.style.left = Math.random() * 94 + "%";
      el.style.animationDelay = (Math.random() * 0.6).toFixed(2) + "s";
      caja.append(el);
    }
    document.body.append(caja);
    setTimeout(() => caja.remove(), 2600);
  }

  function aviso(texto) {
    const a = h("div", { class: "aviso", style: "position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--cab) + env(safe-area-inset-top) + 6px);z-index:25;font-weight:700;box-shadow:0 6px 18px rgba(0,0,0,.15)" }, texto);
    document.body.append(a);
    setTimeout(() => a.remove(), 2400);
  }

  /* ---------- Canjear código ---------- */
  const conGuiones = (v) => v.match(/.{1,3}/g)?.join("-") || "";

  function abrirCodigo(inicial) {
    const campo = h("input", { class: "campo-codigo", maxlength: 11, placeholder: "ABC-DEF-GHJ", autocomplete: "off", autocorrect: "off",
      autocapitalize: "characters", spellcheck: "false", enterkeyhint: "go", "aria-label": "Código de premio" });
    campo.value = conGuiones(PREMIOS.normalizar(inicial).slice(0, 9));
    campo.addEventListener("input", () => { campo.value = conGuiones(PREMIOS.normalizar(campo.value).slice(0, 9)); error.textContent = ""; });
    campo.addEventListener("keydown", (e) => { if (e.key === "Enter") cobrar(); });
    const error = h("p", { class: "error", role: "alert" });
    function cobrar() {
      const r = ESTADO.canjear(campo.value);
      if (!r.ok) { error.textContent = r.motivo; return; }
      mostrarGanancia(r);
    }
    ventana([h("h2", {}, "🎁 Cobrar un código"),
      h("p", {}, "Escribe el código que te dio la tarea."),
      campo, error,
      h("div", { class: "acciones" },
        h("button", { class: "btn suave", onclick: cerrarVentana }, "Cancelar"),
        h("button", { class: "btn oro", onclick: cobrar }, conMoneda("Cobrar")))]);
    if (!inicial) setTimeout(() => campo.focus(), 50);
  }

  function mostrarGanancia(r) {
    ventana([h("h2", {}, r.monedas ? "¡Bien hecho! 🎉" : "Código cobrado"),
      h("div", { class: "ganancia", html: `+${r.monedas} ${MONEDA}` }),
      h("p", {}, `${r.asignatura} · ${r.texto}`),
      r.aviso ? h("p", { class: "aviso" }, r.aviso) : null,
      h("div", { class: "acciones" },
        h("button", { class: "btn suave", onclick: () => abrirCodigo("") }, "Otro código"),
        h("button", { class: "btn", onclick: cerrarVentana }, "¡Genial!"))]);
    pintarSaldo(true);
    if (r.monedas) lluvia(Math.min(18, r.monedas + 4));
    actualizarVista();
  }

  /* ---------- Modo padres ---------- */
  function campoPin(etiqueta) {
    return h("input", { class: "campo-pin", type: "password", inputmode: "numeric", pattern: "[0-9]*", maxlength: 4, autocomplete: "off", "aria-label": etiqueta });
  }

  function abrirPadres() {
    if (!ESTADO.tienePin()) return crearPin(false);
    const pin = campoPin("PIN"), error = h("p", { class: "error", role: "alert" });
    const entrar = () => { if (ESTADO.pinCorrecto(pin.value)) panelPadres(); else { error.textContent = "PIN incorrecto"; pin.value = ""; } };
    pin.addEventListener("keydown", (e) => { if (e.key === "Enter") entrar(); });
    pin.addEventListener("input", () => { if (pin.value.length === 4) entrar(); });
    ventana([h("h2", {}, "🔒 Modo padres"), h("p", {}, "Escribe el PIN."), pin, error,
      h("div", { class: "acciones" }, h("button", { class: "btn suave", onclick: cerrarVentana }, "Cancelar"), h("button", { class: "btn", onclick: entrar }, "Entrar"))]);
    setTimeout(() => pin.focus(), 50);
  }

  function crearPin(cambio) {
    const a = campoPin("PIN nuevo"), b = campoPin("Repite el PIN"), error = h("p", { class: "error", role: "alert" });
    const guardar = () => {
      if (!/^\d{4}$/.test(a.value)) { error.textContent = "El PIN tiene que tener 4 números."; return; }
      if (a.value !== b.value) { error.textContent = "Los dos PIN no coinciden."; return; }
      ESTADO.ponerPin(a.value);
      panelPadres();
    };
    ventana([h("h2", {}, cambio ? "Cambiar el PIN" : "👪 Crea el PIN de padres"),
      h("p", {}, "Con este PIN entraréis al historial, a la copia de seguridad y a los ajustes de monedas."),
      h("p", {}, a), h("p", {}, b), error,
      h("div", { class: "acciones" }, h("button", { class: "btn suave", onclick: cambio ? panelPadres : cerrarVentana }, "Cancelar"), h("button", { class: "btn", onclick: guardar }, "Guardar PIN"))]);
    setTimeout(() => a.focus(), 50);
  }

  function panelPadres() {
    const E = ESTADO.datos;
    const cantidad = h("input", { type: "number", min: 1, max: 999, value: 10, "aria-label": "Monedas" });
    const motivo = h("input", { type: "text", placeholder: "Motivo (opcional)", maxlength: 60, "aria-label": "Motivo" });
    const ajustar = (signo) => {
      const n = Math.round(Number(cantidad.value));
      if (!(n > 0)) return;
      ESTADO.ajustar(signo * n, motivo.value.trim() || (signo > 0 ? "Monedas extra de padres" : "Monedas quitadas por padres"));
      pintarSaldo(true); actualizarVista(); panelPadres();
    };

    const resumen = Object.entries(PREMIOS.TAREAS).map(([num, t]) => {
      const cods = Object.values(E.codigos).filter((c) => c.tarea === Number(num));
      const total = cods.reduce((s, c) => s + c.monedas, 0);
      const ultimo = cods.reduce((m, c) => Math.max(m, c.en), 0);
      return h("tr", {}, h("td", {}, `${t.asignatura} · ${t.nombre}`), h("td", {}, `${cods.length} códigos`),
        h("td", { class: "num" }, `${total} 🪙`), h("td", {}, ultimo ? `último: ${ESTADO.fecha(ultimo)}` : "—"));
    });

    const filas = E.movimientos.slice(0, 120).map((m) => h("tr", {},
      h("td", {}, ESTADO.fecha(m.en, true)),
      h("td", {}, m.texto + (m.codigo ? ` (${PREMIOS.formatear(m.codigo)})` : "")),
      h("td", { class: "num " + (m.monedas > 0 ? "pos" : m.monedas < 0 ? "neg" : "") }, (m.monedas > 0 ? "+" : "") + m.monedas)));

    const archivo = h("input", { type: "file", accept: "application/json,.json", class: "oculto" });
    const avisoCopia = h("p", { class: "error", role: "alert" });
    archivo.addEventListener("change", () => {
      const f = archivo.files[0];
      if (!f) return;
      f.text().then((txt) => {
        if (!ESTADO.importar(txt)) { avisoCopia.textContent = "Ese archivo no es una copia de Mi mundo."; return; }
        pintarSaldo(true); pintarTitulo(); irA(vista); panelPadres(); aviso("Copia cargada ✔");
      });
    });

    ventana([h("h2", {}, "👪 Modo padres"),
      h("p", { html: `Saldo actual: <b>${E.monedas}</b> monedas.` }),

      h("section", {}, h("h3", {}, "Ajustar monedas"),
        h("div", { class: "fila" }, cantidad, motivo,
          h("button", { class: "btn", onclick: () => ajustar(1) }, "Sumar"),
          h("button", { class: "btn suave", onclick: () => ajustar(-1) }, "Quitar"))),

      h("section", {}, h("h3", {}, "Resumen por tarea"), h("table", {}, h("tbody", {}, resumen))),

      h("section", {}, h("h3", {}, "Historial"),
        h("div", { class: "historial" }, filas.length ? h("table", {}, h("tbody", {}, filas)) : h("p", { class: "nota" }, "Todavía no hay movimientos."))),

      h("section", {}, h("h3", {}, "Copia de seguridad"),
        h("p", { class: "nota" }, "Descargad una copia de vez en cuando. Sirve para recuperar la partida o pasarla a otro dispositivo."),
        h("div", { class: "fila" },
          h("button", { class: "btn", onclick: descargarCopia }, "Descargar copia"),
          h("button", { class: "btn suave", onclick: () => archivo.click() }, "Cargar copia"), archivo),
        avisoCopia),

      h("section", {}, h("h3", {}, "PIN y partida"),
        h("div", { class: "fila" },
          h("button", { class: "btn suave", onclick: () => crearPin(true) }, "Cambiar PIN"),
          h("button", { class: "btn peligro", onclick: confirmarBorrado }, "Borrar la partida"))),

      h("div", { class: "acciones" }, h("button", { class: "btn", onclick: cerrarVentana }, "Cerrar modo padres"))
    ], { ancha: true, clase: "padres" });
  }

  function descargarCopia() {
    const hoy = ESTADO.fecha(Date.now()).replace(/\//g, "-");
    const url = URL.createObjectURL(new Blob([ESTADO.exportar()], { type: "application/json" }));
    const a = h("a", { href: url, download: `mi-mundo-copia-${hoy}.json` });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function confirmarBorrado() {
    const campo = h("input", { type: "text", class: "campo-codigo", placeholder: "BORRAR", autocapitalize: "characters", "aria-label": "Escribe BORRAR" });
    ventana([h("h2", {}, "¿Borrar la partida?"),
      h("p", {}, "Se perderán las monedas, las compras, el personaje y el historial. Si no tenéis copia, no se puede deshacer."),
      h("p", {}, "Escribe BORRAR para confirmar."), campo,
      h("div", { class: "acciones" },
        h("button", { class: "btn suave", onclick: panelPadres }, "Cancelar"),
        h("button", { class: "btn peligro", onclick: () => {
          if (campo.value.trim().toUpperCase() !== "BORRAR") return;
          ESTADO.reiniciar(); CASA.reiniciar(); cerrarVentana(); pintarSaldo(); pintarTitulo(); irA("yo"); bienvenida();
        } }, "Borrar"))], { clase: "padres" });
  }

  /* ---------- Bienvenida ---------- */
  function bienvenida(despues) {
    const mini = h("div", { style: "height:180px", html: AVATAR.dibujar(ESTADO.datos.avatar, { etiqueta: "Tu personaje" }) });
    mini.firstChild.style.height = "100%";
    ventana([h("h2", {}, "¡Hola! 👋"), mini,
      h("p", {}, "Este es tu mundo. Aquí puedes crear tu personaje y decorar tu casa. ¡Ya tienes un dormitorio con cama!"),
      h("p", {}, "Cuando termines una tarea te darán un código de premio. Escríbelo en «🎁 Código» para ganar monedas."),
      h("p", { class: "aviso" }, `¡Te regalamos ${15} monedas para empezar!`),
      h("div", { class: "acciones" }, h("button", { class: "btn oro", onclick: () => {
        ESTADO.datos.bienvenida = true; ESTADO.guardar(); cerrarVentana(); lluvia(15); if (despues) despues();
      } }, "¡A jugar!"))], { fija: true });
  }

  // Tras cambiar el saldo, la vista actual puede tener botones de compra que ya no valen
  function actualizarVista() {
    if (vista === "yo" && refs) refrescar(false);
    if (vista === "tienda") CASA.pintarTienda(vistaEl);
  }

  /* ---------- Arranque ---------- */
  window.UI = { h, MONEDA, conMoneda, ventana, cerrarVentana, aviso, lluvia, pintarSaldo, irA };

  $("btn-codigo").addEventListener("click", () => abrirCodigo(""));
  $("btn-padres").addEventListener("click", abrirPadres);
  document.querySelectorAll("#nav button").forEach((b) => b.addEventListener("click", () => irA(b.dataset.vista)));

  pintarSaldo();
  pintarTitulo();
  irA("yo");
  avisoGuardado();

  // Las tareas enlazan aquí con #codigo=XXXXXXXXX para no tener que copiarlo a mano
  const enlace = /codigo=([A-Za-z-]+)/.exec(location.hash);
  if (enlace) history.replaceState(null, "", location.pathname + location.search);
  const codigoPendiente = enlace ? () => abrirCodigo(enlace[1]) : null;
  if (!ESTADO.datos.bienvenida) bienvenida(codigoPendiente);
  else if (codigoPendiente) codigoPendiente();
})();
