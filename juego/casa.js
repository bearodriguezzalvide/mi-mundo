/* Pantallas de la casa de muñecas y de la tienda de «Mi mundo».
 * Usa las utilidades de interfaz que app.js deja en window.UI.
 */
(function (global) {
  "use strict";

  let sel = null;    // uid del objeto seleccionado
  let panel = null;  // "baul" | "pared" | "suelo" | null
  let entrada = "";  // animación al cambiar de habitación
  let vistaEl = null;
  let catTienda = "habitaciones";

  const MADERA = "#DDA56B";
  const AVATAR_LIM = { x: [70, 730], y: [384, 498] };
  const limita = (v, [a, b]) => Math.min(b, Math.max(a, v));

  /* ---------- Escena ---------- */
  function svgEscena(i) {
    const E = ESTADO.datos, hab = ESTADO.habitacion(i);
    const objs = hab.objetos.map((o) => ({ o, m: MUEBLES.item(o.id) })).filter((x) => x.m);
    const pinta = ({ o, m }) => `<g class="obj" data-uid="${o.uid}" transform="translate(${o.x} ${o.y})">` +
      MUEBLES.dibujarObjeto(m, o.color, o.flip) +
      (sel === o.uid ? `<rect x="${-m.w / 2 - 8}" y="${-m.h - 8}" width="${m.w + 16}" height="${m.h + 16}" rx="14" fill="none" stroke="#7c5cff" stroke-width="4" stroke-dasharray="10 8"/>` : "") +
      "</g>";
    const porY = (a, b) => a.o.y - b.o.y;
    const yo = { o: hab.avatar, avatar: true };
    const suelo = objs.filter((x) => x.m.zona === "suelo").concat([yo]).sort(porY);

    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" class="escena-svg" role="img" aria-label="${MUEBLES.habitacion(hab.tipo).nombre}">` +
      MUEBLES.fondo(hab, "f" + i);
    s += objs.filter((x) => x.m.zona === "pared").map(pinta).join("");
    s += objs.filter((x) => x.m.zona === "fondo").sort(porY).map(pinta).join("");
    s += suelo.map((x) => x.avatar
      ? `<g class="obj" data-uid="avatar" transform="translate(${hab.avatar.x} ${hab.avatar.y})">` +
        AVATAR.dibujar(E.avatar, { attrs: 'x="-80" y="-222" width="160" height="228"', etiqueta: "Tu personaje" }) + "</g>"
      : pinta(x)).join("");
    s += objs.filter((x) => x.m.zona === "libre").sort(porY).map(pinta).join("");
    return s + "</svg>";
  }

  function pintarCasa(el) {
    vistaEl = el || vistaEl;
    const { h } = UI;
    const E = ESTADO.datos;
    const total = E.casa.habitaciones.length;
    const i = Math.min(E.casa.actual, total - 1);
    const info = MUEBLES.habitacion(ESTADO.habitacion(i).tipo);

    const flecha = (paso, texto, etiqueta) => h("button", { class: "flecha", "aria-label": etiqueta, disabled: total < 2, onclick: () => cambiarHab(paso) }, texto);
    const marco = h("div", { class: "marco-escena " + entrada });
    entrada = "";
    const escena = h("div", { class: "escena" }, marco);
    const barra = h("div", { class: "casa-barra" });
    vistaEl.replaceChildren(h("div", { class: "casa" },
      h("div", { class: "casa-cab" },
        flecha(-1, "◀", "Habitación anterior"),
        h("div", { class: "hab-titulo" }, h("span", {}, `${info.icono} ${info.nombre}`),
          h("div", { class: "puntos" }, E.casa.habitaciones.map((x, k) => h("span", { class: k === i ? "activo" : null })))),
        flecha(1, "▶", "Habitación siguiente")),
      escena, barra));

    function redibujar() {
      marco.innerHTML = svgEscena(i);
      conectarArrastre(marco.firstChild, i, redibujar);
      pintarBarra(barra, i, redibujar);
    }
    redibujar();
  }

  function cambiarHab(paso) {
    const total = ESTADO.datos.casa.habitaciones.length;
    if (total < 2) return;
    sel = null; panel = null;
    entrada = paso > 0 ? "desde-dcha" : "desde-izq";
    ESTADO.irAHabitacion((ESTADO.datos.casa.actual + paso + total) % total);
    pintarCasa();
  }

  /* ---------- Arrastrar, tocar y deslizar ---------- */
  function conectarArrastre(svg, i, redibujar) {
    let d = null;
    const punto = (e) => {
      const p = svg.createSVGPoint();
      p.x = e.clientX; p.y = e.clientY;
      return p.matrixTransform(svg.getScreenCTM().inverse());
    };

    svg.addEventListener("pointerdown", (e) => {
      const g = e.target.closest("[data-uid]");
      const p = punto(e);
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* sin captura también funciona */ }
      e.preventDefault();
      if (!g) { d = { fondo: true, x0: p.x, y0: p.y }; return; }
      const hab = ESTADO.habitacion(i);
      const avatar = g.dataset.uid === "avatar";
      const uid = avatar ? "avatar" : Number(g.dataset.uid);
      const pos = avatar ? hab.avatar : hab.objetos.find((o) => o.uid === uid);
      if (!pos) return;
      const lim = avatar ? AVATAR_LIM : MUEBLES.limites(MUEBLES.item(pos.id));
      d = { g, uid, avatar, x0: p.x, y0: p.y, ox: pos.x, oy: pos.y, nx: pos.x, ny: pos.y, lim, movido: false };
      g.parentNode.appendChild(g); // encima de todo mientras se arrastra
    });

    svg.addEventListener("pointermove", (e) => {
      if (!d || d.fondo) return;
      const p = punto(e), dx = p.x - d.x0, dy = p.y - d.y0;
      if (!d.movido && Math.hypot(dx, dy) < 6) return;
      d.movido = true;
      d.nx = Math.round(limita(d.ox + dx, d.lim.x));
      d.ny = Math.round(limita(d.oy + dy, d.lim.y));
      d.g.setAttribute("transform", `translate(${d.nx} ${d.ny})`);
    });

    const soltar = (e) => {
      if (!d) return;
      const a = d; d = null;
      if (a.fondo) {
        const p = punto(e), dx = p.x - a.x0, dy = p.y - a.y0;
        if (Math.abs(dx) > 140 && Math.abs(dy) < 110) return cambiarHab(dx < 0 ? 1 : -1);
        if (sel !== null || panel) { sel = null; panel = null; redibujar(); }
        return;
      }
      if (a.movido) {
        if (a.avatar) ESTADO.cambiarHabitacion(i, { avatar: { x: a.nx, y: a.ny } });
        else { ESTADO.cambiarObjeto(i, a.uid, { x: a.nx, y: a.ny }); sel = a.uid; }
      } else if (!a.avatar) {
        sel = sel === a.uid ? null : a.uid;
        panel = null;
      }
      redibujar();
    };
    svg.addEventListener("pointerup", soltar);
    svg.addEventListener("pointercancel", () => { d = null; redibujar(); });
  }

  /* ---------- Barra de herramientas ---------- */
  function pintarBarra(barra, i, redibujar) {
    const { h } = UI;
    const hab = ESTADO.habitacion(i);
    const cerrar = h("button", { class: "btn suave", onclick: () => { sel = null; panel = null; redibujar(); } }, "✔ Listo");
    const muestras = (lista, actual, alElegir) => h("div", { class: "colores" }, lista.map((c) => h("button", {
      class: "color" + (actual === c.id ? " elegida" : ""), style: `background:${c.color}`, "aria-label": c.nombre || c.id, onclick: () => alElegir(c) })));

    // Objeto seleccionado: color, girar, al baúl
    const o = sel !== null && hab.objetos.find((x) => x.uid === sel);
    if (o) {
      const m = MUEBLES.item(o.id);
      const hijos = [h("p", { class: "barra-titulo" }, m.nombre)];
      if (m.color) {
        const base = m.pelaje ? AVATAR.COLORES_PELO : [{ id: "madera", color: MADERA }].concat(AVATAR.COLORES_ROPA);
        const lista = [{ id: "original", color: m.color }].concat(base.filter((c) => c.color !== m.color));
        hijos.push(muestras(lista.map((c) => ({ id: c.color, color: c.color })), o.color || m.color,
          (c) => { ESTADO.cambiarObjeto(i, o.uid, { color: c.color === m.color ? null : c.color }); redibujar(); }));
      }
      hijos.push(h("div", { class: "fila-botones" },
        h("button", { class: "btn suave", onclick: () => { ESTADO.cambiarObjeto(i, o.uid, { flip: !o.flip }); redibujar(); } }, "↔️ Girar"),
        h("button", { class: "btn suave", onclick: () => { ESTADO.guardarEnBaul(i, o.uid); sel = null; redibujar(); UI.aviso(`${m.nombre}: al baúl 🧺`); } }, "🧺 Al baúl"),
        cerrar));
      return barra.replaceChildren(...hijos);
    }
    sel = null;

    if (panel === "baul") {
      const cosas = ESTADO.baul();
      if (!cosas.length) {
        return barra.replaceChildren(h("p", { class: "barra-titulo" }, "Tu baúl está vacío. ¡Compra cosas en la tienda!"),
          h("div", { class: "fila-botones" }, h("button", { class: "btn oro", onclick: () => UI.irA("tienda") }, "🛍️ Ir a la tienda"), cerrar));
      }
      return barra.replaceChildren(h("p", { class: "barra-titulo" }, "🧺 Toca una cosa para ponerla aquí"),
        h("div", { class: "baul-lista" }, cosas.map(({ m, n }) => {
          const b = h("button", { class: "baul-item", "aria-label": m.nombre, onclick: () => {
            const nuevo = ESTADO.colocar(i, m.id);
            if (nuevo) { sel = nuevo.uid; panel = null; redibujar(); }
          } });
          b.innerHTML = MUEBLES.miniatura(m.id);
          b.append(h("span", {}, m.nombre));
          if (n > 1) b.append(h("span", { class: "cuenta" }, "×" + n));
          return b;
        })), cerrar);
    }

    if (panel === "pared") {
      return barra.replaceChildren(h("p", { class: "barra-titulo" }, "🎨 Color de la pared"),
        muestras(MUEBLES.PAREDES, hab.pared, (c) => { ESTADO.cambiarHabitacion(i, { pared: c.id }); redibujar(); }),
        h("div", { class: "fila-botones" }, MUEBLES.PAPELES.map((p) => h("button", {
          class: "interruptor" + (hab.papel === p.id ? " elegida" : ""), onclick: () => { ESTADO.cambiarHabitacion(i, { papel: p.id }); redibujar(); } }, p.nombre)), cerrar));
    }
    if (panel === "suelo") {
      return barra.replaceChildren(h("p", { class: "barra-titulo" }, "Color del suelo"),
        muestras(MUEBLES.SUELOS, hab.suelo, (c) => { ESTADO.cambiarHabitacion(i, { suelo: c.id }); redibujar(); }), cerrar);
    }

    const enBaul = ESTADO.baul().reduce((n, x) => n + x.n, 0);
    const abrir = (p) => () => { panel = p; redibujar(); };
    barra.replaceChildren(h("div", { class: "fila-botones" },
      h("button", { class: "btn", onclick: abrir("baul") }, `🧺 Baúl${enBaul ? ` (${enBaul})` : ""}`),
      hab.tipo !== "jardin" ? h("button", { class: "btn suave", onclick: abrir("pared") }, "🎨 Pared") : null,
      hab.tipo !== "jardin" ? h("button", { class: "btn suave", onclick: abrir("suelo") }, "🟫 Suelo") : null,
      h("button", { class: "btn oro", onclick: () => UI.irA("tienda") }, "🛍️ Tienda")),
      h("p", { class: "nota" }, "Arrastra las cosas para moverlas. Toca una para cambiarla de color o girarla. Desliza para cambiar de habitación."));
  }

  /* ---------- Tienda ---------- */
  function pintarTienda(el) {
    vistaEl = el || vistaEl;
    const { h, MONEDA } = UI;
    const monedas = ESTADO.datos.monedas;
    const cats = h("div", { class: "cats", role: "tablist" }, MUEBLES.CATS.map((c) => h("button", {
      class: c.id === catTienda ? "activo" : null, role: "tab", "aria-selected": String(c.id === catTienda),
      onclick: () => { catTienda = c.id; pintarTienda(); } }, h("span", {}, c.icono), c.nombre)));

    const botonPrecio = (precio, alComprar) => [
      h("button", { class: "btn oro", disabled: monedas < precio, onclick: alComprar, html: `${MONEDA} ${precio}` }),
      monedas < precio ? h("span", { class: "falta" }, `Te faltan ${precio - monedas}`) : null];

    let tarjetas;
    if (catTienda === "habitaciones") {
      tarjetas = MUEBLES.HABITACIONES.filter((x) => x.precio > 0).map((x) => {
        const t = h("div", { class: "producto hab" });
        t.innerHTML = MUEBLES.miniaturaHabitacion(x.tipo);
        t.append(h("span", { class: "nombre" }, `${x.icono} ${x.nombre}`));
        if (ESTADO.tieneHabitacion(x.tipo)) {
          t.append(h("span", { class: "tienes" }, "✔ Ya es tuya"), h("button", { class: "btn suave", onclick: () => {
            ESTADO.irAHabitacion(ESTADO.datos.casa.habitaciones.findIndex((k) => k.tipo === x.tipo)); UI.irA("casa"); } }, "Ir"));
        } else t.append(...botonPrecio(x.precio, () => confirmarHabitacion(x)).filter(Boolean));
        return t;
      });
    } else {
      tarjetas = MUEBLES.LISTA.filter((m) => m.cat === catTienda).map((m) => {
        const t = h("div", { class: "producto" });
        t.innerHTML = MUEBLES.miniatura(m.id);
        const n = ESTADO.datos.muebles[m.id] || 0;
        t.append(h("span", { class: "nombre" }, m.nombre), h("span", { class: "tienes" }, n ? `Tienes ${n}` : " "),
          ...botonPrecio(m.precio, () => comprarMueble(m)).filter(Boolean));
        return t;
      });
    }
    const productos = h("div", { class: "productos" }, tarjetas);
    vistaEl.replaceChildren(h("div", { class: "tienda" }, cats, productos));
  }

  function comprarMueble(m) {
    const { h } = UI;
    const r = ESTADO.comprarMueble(m.id);
    if (!r.ok) return UI.aviso(`Te faltan ${r.falta} monedas`);
    UI.pintarSaldo(true);
    UI.lluvia(8, "⭐");
    const dibujo = h("div", { class: "dibujo-compra", html: MUEBLES.miniatura(m.id) });
    UI.ventana([h("h2", {}, `¡${m.nombre}: es tuyo! 🎉`), dibujo,
      h("p", {}, "¿Dónde lo pones?"),
      h("div", { class: "acciones" },
        ESTADO.datos.casa.habitaciones.map((hab, k) => {
          const info = MUEBLES.habitacion(hab.tipo);
          return h("button", { class: "btn", onclick: () => {
            const o = ESTADO.colocar(k, m.id);
            ESTADO.irAHabitacion(k);
            sel = o ? o.uid : null; panel = null;
            UI.cerrarVentana();
            UI.irA("casa");
          } }, `${info.icono} ${info.nombre}`);
        }),
        h("button", { class: "btn suave", onclick: () => { UI.cerrarVentana(); pintarTienda(); } }, "🧺 Al baúl"))]);
  }

  function confirmarHabitacion(x) {
    const { h, conMoneda } = UI;
    const dibujo = h("div", { class: "dibujo-compra hab", html: MUEBLES.miniaturaHabitacion(x.tipo) });
    UI.ventana([h("h2", {}, `${x.icono} ¿Comprar ${x.articulo} ${x.nombre.toLowerCase()}?`),
      dibujo,
      h("div", { class: "acciones" },
        h("button", { class: "btn suave", onclick: UI.cerrarVentana }, "Todavía no"),
        h("button", { class: "btn oro", onclick: () => {
          const r = ESTADO.comprarHabitacion(x.tipo);
          UI.cerrarVentana();
          if (!r.ok) return UI.aviso(r.falta ? `Te faltan ${r.falta} monedas` : "Esa habitación ya es tuya");
          UI.pintarSaldo(true);
          UI.lluvia(18);
          sel = null; panel = null; entrada = "desde-dcha";
          UI.irA("casa");
          UI.aviso(`¡Nueva habitación: ${x.nombre}! 🎉`);
        } }, conMoneda(`Comprar por ${x.precio}`)))]);
  }

  global.CASA = { pintarCasa, pintarTienda, reiniciar() { sel = null; panel = null; } };
})(window);
