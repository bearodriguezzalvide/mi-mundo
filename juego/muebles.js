/* Casa de «Mi mundo»: catálogo de muebles, habitaciones y su dibujo en SVG.
 *
 * Cada habitación es una escena de 800 × 500: pared de 0 a 346 y suelo de 346 a 500.
 * Cada objeto se dibuja con el origen en el centro de su base (0, 0) y crece hacia arriba (y negativa).
 * zona: "suelo" se apoya en el suelo, "fondo" va debajo de todo (alfombras), "pared" se cuelga
 * y "libre" (cosas pequeñas) puede ir en cualquier sitio, también encima de una mesa.
 */
(function (global) {
  "use strict";

  const { oscuro, claro } = AVATAR;
  const T = (c, w) => `fill="${c}" stroke="${oscuro(c, 0.42)}" stroke-width="${w || 2.4}" stroke-linejoin="round"`;
  const linea = (c, w) => `stroke="${c}" stroke-width="${w || 2.4}" fill="none" stroke-linecap="round"`;

  const MADERA = "#DDA56B", MADERA_OSC = "#B9824F", BLANCO = "#FFFFFF", GRIS = "#B9C0C8", VERDE = "#6CC36E";
  const ROJO = "#F25C61", AMARILLO = "#FFD44F", AZUL = "#4D95FA";

  // Palo con contorno: primero la línea oscura gruesa y encima la de color
  const palo = (d, c, w) => `<path d="${d}" ${linea(oscuro(c, 0.42), w + 3)}/><path d="${d}" ${linea(c, w)}/>`;

  function ventana(x, y, w, h, cortina) {
    const cx = x + w / 2, cy = y + h / 2;
    return `<rect x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" rx="10" ${T(BLANCO)}/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#BFE6FF"/>` +
      `<path d="M${x + 12},${y + h - 16} Q${x + w * 0.35},${y + h * 0.45} ${x + w - 10},${y + h - 22}" ${linea("#E6F6FF", 10)} opacity=".8"/>` +
      `<path d="M${cx},${y} L${cx},${y + h} M${x},${cy} L${x + w},${cy}" ${linea(BLANCO, 7)}/>` +
      `<rect x="${x - 16}" y="${y + h + 6}" width="${w + 32}" height="12" rx="5" ${T(BLANCO)}/>` +
      (cortina ? `<path d="M${x - 22},${y - 16} L${x + 24},${y - 16} Q${x + 10},${y + h * 0.5} ${x + 22},${y + h + 4} L${x - 22},${y + h + 4} Z" ${T(cortina)}/>` +
        `<path d="M${x + w + 22},${y - 16} L${x + w - 24},${y - 16} Q${x + w - 10},${y + h * 0.5} ${x + w - 22},${y + h + 4} L${x + w + 22},${y + h + 4} Z" ${T(cortina)}/>` +
        `<rect x="${x - 30}" y="${y - 24}" width="${w + 60}" height="9" rx="4.5" ${T(MADERA)}/>` : "");
  }

  /* ---------- Objetos ---------- */
  // w y h: tamaño aproximado, para la miniatura, el recuadro de selección y los límites al arrastrar
  const OBJETOS = {
    // Dormitorio
    cama: { w: 244, h: 152, color: "#FF8AC0", dibujar: (c) =>
      `<rect x="-112" y="-32" width="12" height="32" rx="4" ${T(MADERA_OSC)}/><rect x="100" y="-32" width="12" height="32" rx="4" ${T(MADERA_OSC)}/>` +
      `<rect x="-122" y="-150" width="28" height="134" rx="12" ${T(MADERA)}/>` +
      `<rect x="-118" y="-62" width="236" height="34" rx="8" ${T(MADERA)}/>` +
      `<rect x="-108" y="-86" width="216" height="28" rx="12" ${T(BLANCO)}/>` +
      `<ellipse cx="-72" cy="-92" rx="28" ry="14" ${T(BLANCO)}/>` +
      `<path d="M-48,-90 Q-48,-100 -38,-100 L104,-100 Q114,-100 114,-90 L114,-56 L-48,-56 Z" ${T(c)}/>` +
      `<path d="M-40,-80 L106,-80" ${linea(claro(c, 0.45), 5)}/>` +
      `<rect x="96" y="-114" width="24" height="86" rx="10" ${T(MADERA)}/>` },
    mesilla: { w: 82, h: 84, color: "#FAFAF7", dibujar: (c) =>
      `<rect x="-30" y="-12" width="8" height="12" rx="2" ${T(MADERA_OSC)}/><rect x="22" y="-12" width="8" height="12" rx="2" ${T(MADERA_OSC)}/>` +
      `<rect x="-36" y="-74" width="72" height="64" rx="8" ${T(c)}/><rect x="-40" y="-82" width="80" height="10" rx="4" ${T(MADERA)}/>` +
      `<rect x="-28" y="-66" width="56" height="22" rx="5" ${T(claro(c, 0.2), 1.8)}/><rect x="-28" y="-38" width="56" height="22" rx="5" ${T(claro(c, 0.2), 1.8)}/>` +
      `<circle cx="0" cy="-55" r="3.5" ${T(AMARILLO, 1.5)}/><circle cx="0" cy="-27" r="3.5" ${T(AMARILLO, 1.5)}/>` },
    lampara: { w: 52, h: 84, color: "#FFD44F", zona: "libre", dibujar: (c) =>
      `<ellipse cx="0" cy="-5" rx="17" ry="5" ${T("#E8E1D9")}/><rect x="-3" y="-48" width="6" height="42" ${T("#E8E1D9", 1.8)}/>` +
      `<path d="M-25,-44 L25,-44 L16,-82 L-16,-82 Z" ${T(c)}/><path d="M-20,-52 L20,-52" ${linea(claro(c, 0.4), 3)}/>` },
    alfombra: { w: 244, h: 46, color: "#9D70FA", zona: "fondo", dibujar: (c) =>
      `<ellipse cx="0" cy="-22" rx="120" ry="22" ${T(c)}/><ellipse cx="0" cy="-22" rx="94" ry="15" fill="${claro(c, 0.35)}"/>` +
      `<ellipse cx="0" cy="-22" rx="66" ry="10" fill="${c}"/>` },
    armario: { w: 142, h: 224, color: "#6FDCC0", dibujar: (c) =>
      `<rect x="-58" y="-12" width="12" height="12" rx="3" ${T(MADERA_OSC)}/><rect x="46" y="-12" width="12" height="12" rx="3" ${T(MADERA_OSC)}/>` +
      `<rect x="-64" y="-214" width="128" height="204" rx="10" ${T(c)}/><rect x="-70" y="-224" width="140" height="16" rx="6" ${T(oscuro(c, 0.08))}/>` +
      `<path d="M0,-206 L0,-18" ${linea(oscuro(c, 0.42), 2.4)}/>` +
      [-54, 8].map((x) => `<rect x="${x}" y="-196" width="46" height="82" rx="6" ${T(claro(c, 0.18), 1.6)}/><rect x="${x}" y="-102" width="46" height="76" rx="6" ${T(claro(c, 0.18), 1.6)}/>`).join("") +
      `<circle cx="-9" cy="-108" r="4" ${T(AMARILLO, 1.5)}/><circle cx="9" cy="-108" r="4" ${T(AMARILLO, 1.5)}/>` },
    estanteria: { w: 144, h: 70, color: "#FF8AC0", zona: "pared", dibujar: (c) =>
      `<rect x="-60" y="-58" width="14" height="46" rx="2" ${T(ROJO, 1.8)}/><rect x="-44" y="-52" width="12" height="40" rx="2" ${T(AZUL, 1.8)}/>` +
      `<rect x="-30" y="-62" width="16" height="50" rx="2" ${T(AMARILLO, 1.8)}/><rect x="-12" y="-50" width="12" height="38" rx="2" transform="rotate(12 -6 -12)" ${T(VERDE, 1.8)}/>` +
      `<path d="M30,-34 L54,-34 L50,-12 L34,-12 Z" ${T(c, 1.8)}/><ellipse cx="36" cy="-44" rx="6" ry="12" transform="rotate(-25 36 -44)" ${T(VERDE, 1.6)}/>` +
      `<ellipse cx="48" cy="-44" rx="6" ry="12" transform="rotate(25 48 -44)" ${T(VERDE, 1.6)}/>` +
      `<rect x="-72" y="-14" width="144" height="12" rx="4" ${T(MADERA)}/><path d="M-56,-2 L-56,10 L-44,-2 M56,-2 L56,10 L44,-2" ${linea(MADERA_OSC, 3)}/>` },
    peluche: { w: 64, h: 76, color: "#C98E5A", zona: "libre", dibujar: (c) =>
      `<ellipse cx="-15" cy="-7" rx="10" ry="7" ${T(c)}/><ellipse cx="15" cy="-7" rx="10" ry="7" ${T(c)}/>` +
      `<ellipse cx="0" cy="-24" rx="22" ry="20" ${T(c)}/><ellipse cx="0" cy="-22" rx="12" ry="11" fill="${claro(c, 0.35)}"/>` +
      `<ellipse cx="-22" cy="-30" rx="7" ry="10" transform="rotate(25 -22 -30)" ${T(c)}/><ellipse cx="22" cy="-30" rx="7" ry="10" transform="rotate(-25 22 -30)" ${T(c)}/>` +
      `<circle cx="-14" cy="-68" r="7" ${T(c)}/><circle cx="14" cy="-68" r="7" ${T(c)}/><circle cx="-14" cy="-68" r="3.5" fill="${claro(c, 0.35)}"/><circle cx="14" cy="-68" r="3.5" fill="${claro(c, 0.35)}"/>` +
      `<circle cx="0" cy="-54" r="18" ${T(c)}/><ellipse cx="0" cy="-48" rx="8" ry="6" fill="${claro(c, 0.4)}"/>` +
      `<ellipse cx="0" cy="-51" rx="3" ry="2.2" fill="#3A2522"/><circle cx="-7" cy="-58" r="2.4" fill="#3A2522"/><circle cx="7" cy="-58" r="2.4" fill="#3A2522"/>` },

    // Salón
    sofa: { w: 232, h: 108, color: "#4D95FA", dibujar: (c) =>
      `<rect x="-96" y="-14" width="12" height="14" rx="3" ${T(MADERA_OSC)}/><rect x="84" y="-14" width="12" height="14" rx="3" ${T(MADERA_OSC)}/>` +
      `<rect x="-106" y="-104" width="212" height="64" rx="22" ${T(c)}/>` +
      `<rect x="-94" y="-96" width="88" height="46" rx="16" ${T(claro(c, 0.15), 1.8)}/><rect x="6" y="-96" width="88" height="46" rx="16" ${T(claro(c, 0.15), 1.8)}/>` +
      `<rect x="-100" y="-58" width="200" height="28" rx="10" ${T(claro(c, 0.08))}/>` +
      `<rect x="-114" y="-78" width="30" height="58" rx="14" ${T(c)}/><rect x="84" y="-78" width="30" height="58" rx="14" ${T(c)}/>` +
      `<rect x="-110" y="-34" width="220" height="22" rx="8" ${T(oscuro(c, 0.1))}/>` },
    butaca: { w: 118, h: 108, color: "#FFD44F", dibujar: (c) =>
      `<rect x="-42" y="-14" width="10" height="14" rx="3" ${T(MADERA_OSC)}/><rect x="32" y="-14" width="10" height="14" rx="3" ${T(MADERA_OSC)}/>` +
      `<rect x="-46" y="-104" width="92" height="64" rx="22" ${T(c)}/><rect x="-36" y="-94" width="72" height="44" rx="14" ${T(claro(c, 0.15), 1.8)}/>` +
      `<rect x="-42" y="-58" width="84" height="28" rx="10" ${T(claro(c, 0.08))}/>` +
      `<rect x="-58" y="-78" width="26" height="58" rx="12" ${T(c)}/><rect x="32" y="-78" width="26" height="58" rx="12" ${T(c)}/>` +
      `<rect x="-54" y="-34" width="108" height="22" rx="8" ${T(oscuro(c, 0.1))}/>` },
    mesaBaja: { w: 146, h: 54, color: MADERA, dibujar: (c) =>
      `<rect x="-62" y="-40" width="10" height="40" rx="3" ${T(oscuro(c, 0.1))}/><rect x="52" y="-40" width="10" height="40" rx="3" ${T(oscuro(c, 0.1))}/>` +
      `<rect x="-56" y="-20" width="112" height="8" rx="3" ${T(oscuro(c, 0.1), 1.8)}/><rect x="-72" y="-52" width="144" height="14" rx="6" ${T(c)}/>` },
    tele: { w: 158, h: 134, color: MADERA, dibujar: (c) =>
      `<rect x="-8" y="-60" width="16" height="18" ${T(GRIS)}/><rect x="-64" y="-134" width="128" height="78" rx="8" ${T("#3A3A42")}/>` +
      `<rect x="-56" y="-126" width="112" height="62" rx="4" fill="#5C82C2"/><path d="M-46,-118 L-22,-118 L-46,-94 Z" fill="#fff" opacity=".35"/>` +
      `<rect x="-76" y="-46" width="152" height="46" rx="8" ${T(c)}/><path d="M0,-40 L0,-6" ${linea(oscuro(c, 0.42), 2)}/>` +
      `<circle cx="-10" cy="-23" r="3" ${T(AMARILLO, 1.4)}/><circle cx="10" cy="-23" r="3" ${T(AMARILLO, 1.4)}/>` },
    planta: { w: 84, h: 138, color: "#FF9F4A", dibujar: (c) =>
      `<ellipse cx="-24" cy="-66" rx="10" ry="30" transform="rotate(-55 -24 -66)" ${T(VERDE)}/><ellipse cx="24" cy="-66" rx="10" ry="30" transform="rotate(55 24 -66)" ${T(VERDE)}/>` +
      `<ellipse cx="-16" cy="-90" rx="12" ry="36" transform="rotate(-25 -16 -90)" ${T(VERDE)}/><ellipse cx="16" cy="-90" rx="12" ry="36" transform="rotate(25 16 -90)" ${T(VERDE)}/>` +
      `<ellipse cx="0" cy="-100" rx="13" ry="38" ${T(claro(VERDE, 0.1))}/>` +
      `<path d="M-24,-44 L24,-44 L18,0 L-18,0 Z" ${T(c)}/><rect x="-28" y="-52" width="56" height="12" rx="5" ${T(oscuro(c, 0.08))}/>` },
    cuadro: { w: 112, h: 88, color: MADERA, zona: "pared", dibujar: (c) =>
      `<rect x="-55" y="-86" width="110" height="86" rx="6" ${T(c)}/><rect x="-45" y="-76" width="90" height="66" rx="3" fill="#CFEFFF"/>` +
      `<circle cx="22" cy="-58" r="10" fill="${AMARILLO}"/><path d="M-45,-10 L-45,-28 Q-20,-58 2,-30 Q20,-48 45,-26 L45,-10 Z" fill="${VERDE}"/>` +
      `<rect x="-45" y="-76" width="90" height="66" rx="3" fill="none" stroke="${oscuro(c, 0.3)}" stroke-width="2"/>` },
    lamparaPie: { w: 72, h: 202, color: "#FF8AC0", dibujar: (c) =>
      `<ellipse cx="0" cy="-5" rx="24" ry="6" ${T(GRIS)}/><rect x="-3" y="-156" width="6" height="150" ${T(GRIS, 1.8)}/>` +
      `<path d="M-34,-150 L34,-150 L24,-200 L-24,-200 Z" ${T(c)}/><path d="M-28,-160 L28,-160" ${linea(claro(c, 0.4), 3)}/>` },

    // Cocina
    nevera: { w: 102, h: 214, color: "#9FE3CF", dibujar: (c) =>
      `<rect x="-40" y="-8" width="12" height="8" rx="2" ${T(GRIS, 1.8)}/><rect x="28" y="-8" width="12" height="8" rx="2" ${T(GRIS, 1.8)}/>` +
      `<rect x="-48" y="-212" width="96" height="206" rx="18" ${T(c)}/><path d="M-48,-142 L48,-142" ${linea(oscuro(c, 0.42), 2.4)}/>` +
      `<rect x="28" y="-196" width="8" height="38" rx="4" ${T(GRIS, 1.8)}/><rect x="28" y="-130" width="8" height="44" rx="4" ${T(GRIS, 1.8)}/>` +
      `<circle cx="-22" cy="-110" r="6" ${T(ROJO, 1.6)}/><rect x="-8" y="-100" width="14" height="10" rx="2" ${T(AMARILLO, 1.6)}/><circle cx="-18" cy="-180" r="5" ${T(AZUL, 1.6)}/>` },
    horno: { w: 118, h: 130, color: "#F25C61", dibujar: (c) =>
      `<rect x="-55" y="-118" width="110" height="114" rx="10" ${T("#F4F4F0")}/><rect x="-58" y="-126" width="116" height="10" rx="4" ${T(GRIS)}/>` +
      `<ellipse cx="-26" cy="-127" rx="15" ry="4" ${T("#5A5A62", 1.6)}/><ellipse cx="26" cy="-127" rx="15" ry="4" ${T("#5A5A62", 1.6)}/>` +
      [-30, -10, 10, 30].map((x) => `<circle cx="${x}" cy="-102" r="5" ${T(c, 1.6)}/>`).join("") +
      `<rect x="-44" y="-86" width="88" height="66" rx="8" ${T(c)}/><rect x="-34" y="-74" width="68" height="40" rx="6" fill="#FFC27A" stroke="${oscuro(c, 0.42)}" stroke-width="2"/>` +
      `<rect x="-28" y="-84" width="56" height="5" rx="2.5" ${T(GRIS, 1.4)}/>` },
    mesa: { w: 178, h: 106, color: "#F25C61", dibujar: (c) =>
      `<rect x="-76" y="-70" width="12" height="70" rx="4" ${T(MADERA)}/><rect x="64" y="-70" width="12" height="70" rx="4" ${T(MADERA)}/>` +
      `<rect x="-88" y="-104" width="176" height="14" rx="6" ${T(MADERA)}/>` +
      `<path d="M-82,-100 L82,-100 L88,-66 Q0,-58 -88,-66 Z" ${T(c)}/>` +
      `<path d="M-60,-100 L-64,-64 M-20,-100 L-21,-61 M20,-100 L21,-61 M60,-100 L64,-64" ${linea(claro(c, 0.45), 3)}/>` },
    silla: { w: 68, h: 112, color: "#FFD44F", dibujar: (c) =>
      `<rect x="-28" y="-110" width="10" height="110" rx="4" ${T(MADERA)}/><rect x="18" y="-110" width="10" height="110" rx="4" ${T(MADERA)}/>` +
      `<rect x="-30" y="-106" width="60" height="30" rx="9" ${T(c)}/><rect x="-34" y="-56" width="68" height="12" rx="5" ${T(c)}/>` },
    frutero: { w: 72, h: 48, color: AZUL, zona: "libre", dibujar: (c) =>
      `<circle cx="-14" cy="-28" r="10" ${T(ROJO, 1.8)}/><circle cx="16" cy="-28" r="9" ${T(VERDE, 1.8)}/><circle cx="2" cy="-34" r="11" ${T("#FF9F4A", 1.8)}/>` +
      `<path d="M-34,-24 Q-34,0 0,0 Q34,0 34,-24 Z" ${T(c)}/><path d="M-26,-16 Q0,-10 26,-16" ${linea(claro(c, 0.45), 3)}/>` },

    // Comida
    manzana: { w: 38, h: 42, color: null, zona: "libre", dibujar: () =>
      `<path d="M0,-28 Q2,-36 5,-39" ${linea("#8A5530", 3)}/><ellipse cx="10" cy="-36" rx="7" ry="3.5" transform="rotate(-20 10 -36)" ${T(VERDE, 1.6)}/>` +
      `<path d="M0,-28 C-18,-36 -26,-14 -14,-2 C-8,4 -2,0 0,-2 C2,0 8,4 14,-2 C26,-14 18,-36 0,-28 Z" ${T(ROJO)}/>` +
      `<ellipse cx="-8" cy="-20" rx="3" ry="5.5" fill="#fff" opacity=".6"/>` },
    platano: { w: 50, h: 26, color: null, zona: "libre", dibujar: () =>
      `<path d="M-22,-16 Q-2,4 22,-16 Q25,-22 20,-21 Q2,-6 -18,-19 Z" ${T(AMARILLO)}/><path d="M-22,-16 L-25,-19 M22,-16 L25,-22" ${linea("#6E4A2A", 3)}/>` },
    pan: { w: 66, h: 30, color: null, zona: "libre", dibujar: () =>
      `<ellipse cx="0" cy="-13" rx="31" ry="12" ${T("#E0A457")}/><path d="M-16,-20 L-10,-8 M-2,-22 L4,-8 M12,-20 L18,-8" ${linea(claro("#E0A457", 0.45), 3)}/>` },
    pizza: { w: 74, h: 24, color: null, zona: "libre", dibujar: () =>
      `<ellipse cx="0" cy="-9" rx="35" ry="9" ${T(BLANCO)}/><ellipse cx="0" cy="-11" rx="28" ry="7" ${T("#F2B04A", 1.8)}/>` +
      `<ellipse cx="0" cy="-11.5" rx="23" ry="5.2" fill="#E5543F"/>` +
      [[-12, -12], [6, -10], [14, -13], [-2, -14]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="1.8" fill="#A8323A"/>`).join("") },
    tarta: { w: 76, h: 78, color: "#FF8AC0", zona: "libre", dibujar: (c) =>
      `<ellipse cx="0" cy="-5" rx="37" ry="6" ${T(BLANCO)}/><rect x="-30" y="-46" width="60" height="40" rx="6" ${T("#F7D8A8")}/>` +
      `<path d="M-31,-40 Q-31,-50 -22,-50 L22,-50 Q31,-50 31,-40 L31,-34 Q27,-27 22,-34 Q17,-26 11,-34 Q6,-27 0,-34 Q-6,-26 -11,-34 Q-17,-27 -22,-34 Q-27,-26 -31,-34 Z" ${T(c)}/>` +
      `<rect x="-3" y="-66" width="6" height="16" rx="2" ${T(AZUL, 1.6)}/><ellipse cx="0" cy="-72" rx="4" ry="6" ${T("#FFB13B", 1.4)}/>` },
    helado: { w: 36, h: 60, color: "#FF8AC0", zona: "libre", dibujar: (c) =>
      `<path d="M-14,-30 L14,-30 L0,0 Z" ${T("#E8B36B")}/><path d="M-8,-24 L6,-10 M8,-24 L-4,-10" ${linea(oscuro("#E8B36B", 0.25), 1.6)}/>` +
      `<circle cx="0" cy="-40" r="16" ${T(c)}/><path d="M-14,-34 Q-8,-28 -2,-34 Q4,-28 10,-34 Q14,-30 16,-36" ${linea(claro(c, 0.4), 3)}/>` +
      `<circle cx="4" cy="-56" r="5" ${T(ROJO, 1.6)}/>` },
    zumo: { w: 34, h: 70, color: "#FF9F4A", zona: "libre", dibujar: (c) =>
      `<path d="M4,-46 L10,-68 L18,-68" ${linea(ROJO, 3.5)}/>` +
      `<path d="M-13,-40 L13,-40 L11,-2 L-11,-2 Z" fill="${c}"/>` +
      `<path d="M-15,-52 L15,-52 L11,0 L-11,0 Z" fill="#fff" fill-opacity=".35" stroke="${GRIS}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M-9,-46 L-7,-8" ${linea("#fff", 3)} opacity=".7"/>` },

    // Baño
    banera: { w: 218, h: 132, color: "#FAFAF7", dibujar: (c) =>
      `<circle cx="-74" cy="-8" r="8" ${T(AMARILLO)}/><circle cx="74" cy="-8" r="8" ${T(AMARILLO)}/>` +
      `<path d="M-86,-96 L-86,-120 Q-86,-128 -76,-128 L-64,-128" ${linea(GRIS, 7)}/>` +
      [[-60, -104, 14], [-36, -110, 18], [-8, -106, 15], [20, -112, 18], [48, -106, 14], [72, -102, 11]]
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${T(BLANCO, 1.8)}/>`).join("") +
      `<path d="M-100,-90 L100,-90 Q100,-20 70,-14 L-70,-14 Q-100,-20 -100,-90 Z" ${T(c)}/>` +
      `<rect x="-106" y="-98" width="212" height="12" rx="6" ${T(claro(c, 0.2))}/>` },
    lavabo: { w: 90, h: 128, color: null, dibujar: () =>
      `<path d="M-14,-78 L14,-78 L18,0 L-18,0 Z" ${T(BLANCO)}/>` +
      `<path d="M-40,-100 L40,-100 Q38,-76 0,-74 Q-38,-76 -40,-100 Z" ${T(BLANCO)}/><rect x="-44" y="-106" width="88" height="9" rx="4" ${T("#E8EEF3")}/>` +
      `<path d="M0,-106 L0,-122 Q0,-127 8,-127 L14,-127" ${linea(GRIS, 6)}/>` },
    vater: { w: 72, h: 106, color: "#BFE6FF", dibujar: (c) =>
      `<rect x="-26" y="-100" width="52" height="40" rx="6" ${T(BLANCO)}/><rect x="-30" y="-106" width="60" height="9" rx="4" ${T(BLANCO)}/>` +
      `<circle cx="14" cy="-110" r="4" ${T(GRIS, 1.6)}/>` +
      `<path d="M-30,-58 L30,-58 Q30,-28 14,-20 L14,0 L-14,0 L-14,-20 Q-30,-28 -30,-58 Z" ${T(BLANCO)}/>` +
      `<ellipse cx="0" cy="-58" rx="32" ry="7" ${T(c)}/>` },
    espejo: { w: 72, h: 100, color: "#FFD44F", zona: "pared", dibujar: (c) =>
      `<ellipse cx="0" cy="-50" rx="34" ry="48" ${T(c)}/><ellipse cx="0" cy="-50" rx="26" ry="40" fill="#D9F1FF" stroke="${oscuro(c, 0.3)}" stroke-width="2"/>` +
      `<path d="M-14,-72 Q-6,-82 4,-82 M-16,-60 L-4,-74" ${linea("#fff", 4)}/>` },
    toalla: { w: 86, h: 94, color: "#6FDCC0", zona: "pared", dibujar: (c) =>
      `<path d="M-30,-88 L30,-88 L30,-14 Q0,-8 -30,-14 Z" ${T(c)}/><path d="M-30,-34 Q0,-28 30,-34 M-30,-26 Q0,-20 30,-26" ${linea(claro(c, 0.5), 3)}/>` +
      `<rect x="-42" y="-94" width="84" height="7" rx="3.5" ${T(GRIS)}/>` },

    // Jardín
    arbol: { w: 200, h: 252, color: null, dibujar: () =>
      `<path d="M-14,0 L-10,-110 L10,-110 L14,0 Z" ${T("#A66E43")}/>` +
      [[0, -190, 60], [-52, -148, 44], [52, -148, 44], [0, -128, 46]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${T(VERDE)}/>`).join("") +
      `<ellipse cx="0" cy="-160" rx="62" ry="46" fill="${VERDE}"/><path d="M-36,-200 Q-24,-222 0,-226" ${linea(claro(VERDE, 0.4), 6)}/>` +
      [[-30, -150], [24, -184], [40, -136], [-8, -126]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" ${T(ROJO, 1.6)}/>`).join("") },
    flores: { w: 84, h: 60, color: "#FF8AC0", dibujar: (c) =>
      `<path d="M-20,-14 L-20,-34 M0,-14 L0,-46 M20,-14 L20,-36" ${linea("#4FA65A", 3)}/>` +
      [[-20, -36], [0, -48], [20, -38]].map(([x, y]) => [0, 72, 144, 216, 288].map((a) => {
        const r = (a * Math.PI) / 180;
        return `<circle cx="${(x + Math.cos(r) * 7).toFixed(1)}" cy="${(y + Math.sin(r) * 7).toFixed(1)}" r="6" ${T(c, 1.6)}/>`;
      }).join("") + `<circle cx="${x}" cy="${y}" r="4.5" ${T(AMARILLO, 1.4)}/>`).join("") +
      `<ellipse cx="0" cy="-12" rx="38" ry="13" ${T(VERDE)}/>` },
    columpio: { w: 184, h: 212, color: "#F25C61", dibujar: (c) =>
      palo("M-82,0 L-60,-200 M82,0 L60,-200", MADERA, 9) + palo("M-66,-198 L66,-198", MADERA, 10) +
      `<path d="M-30,-196 L-30,-62 M30,-196 L30,-62" ${linea(GRIS, 3)}/><rect x="-40" y="-64" width="80" height="12" rx="5" ${T(c)}/>` },
    banco: { w: 166, h: 84, color: MADERA, dibujar: (c) =>
      `<rect x="-70" y="-34" width="10" height="34" rx="3" ${T(GRIS)}/><rect x="60" y="-34" width="10" height="34" rx="3" ${T(GRIS)}/>` +
      `<rect x="-66" y="-80" width="8" height="40" rx="3" ${T(GRIS)}/><rect x="58" y="-80" width="8" height="40" rx="3" ${T(GRIS)}/>` +
      `<rect x="-78" y="-82" width="156" height="12" rx="4" ${T(c)}/><rect x="-78" y="-64" width="156" height="12" rx="4" ${T(c)}/>` +
      `<rect x="-82" y="-44" width="164" height="12" rx="4" ${T(c)}/>` },

    // Mascotas
    gato: { w: 76, h: 82, color: "#FF9F4A", pelaje: true, dibujar: (c) =>
      `<path d="M18,-10 Q44,-12 38,-40 Q36,-50 30,-46" ${linea(oscuro(c, 0.42), 11)}/><path d="M18,-10 Q44,-12 38,-40 Q36,-50 30,-46" ${linea(c, 7)}/>` +
      `<ellipse cx="0" cy="-24" rx="24" ry="22" ${T(c)}/><ellipse cx="0" cy="-20" rx="12" ry="14" fill="${claro(c, 0.45)}"/>` +
      `<ellipse cx="-11" cy="-4" rx="8" ry="5" ${T(claro(c, 0.45), 1.8)}/><ellipse cx="11" cy="-4" rx="8" ry="5" ${T(claro(c, 0.45), 1.8)}/>` +
      `<path d="M-19,-62 L-16,-82 L-3,-70 Z M19,-62 L16,-82 L3,-70 Z" ${T(c)}/><path d="M-15,-68 L-14,-77 L-8,-71 Z M15,-68 L14,-77 L8,-71 Z" fill="#FFB3CF"/>` +
      `<circle cx="0" cy="-58" r="20" ${T(c)}/>` +
      `<ellipse cx="-8" cy="-60" rx="4" ry="5" fill="#2B3A2A"/><ellipse cx="8" cy="-60" rx="4" ry="5" fill="#2B3A2A"/>` +
      `<circle cx="-6.5" cy="-62" r="1.5" fill="#fff"/><circle cx="9.5" cy="-62" r="1.5" fill="#fff"/>` +
      `<path d="M-2.5,-52 L2.5,-52 L0,-49 Z" fill="#FF8AA8"/><path d="M-8,-50 L-24,-53 M-8,-48 L-24,-46 M8,-50 L24,-53 M8,-48 L24,-46" ${linea(oscuro(c, 0.42), 1.4)}/>` },
    perro: { w: 92, h: 90, color: "#C98E5A", pelaje: true, dibujar: (c) =>
      `<path d="M22,-16 Q40,-22 40,-42" ${linea(oscuro(c, 0.42), 11)}/><path d="M22,-16 Q40,-22 40,-42" ${linea(c, 7)}/>` +
      `<ellipse cx="0" cy="-26" rx="28" ry="24" ${T(c)}/><ellipse cx="0" cy="-22" rx="14" ry="15" fill="${claro(c, 0.45)}"/>` +
      `<ellipse cx="-13" cy="-4" rx="10" ry="6" ${T(claro(c, 0.45), 1.8)}/><ellipse cx="13" cy="-4" rx="10" ry="6" ${T(claro(c, 0.45), 1.8)}/>` +
      `<circle cx="0" cy="-62" r="22" ${T(c)}/>` +
      `<ellipse cx="-22" cy="-62" rx="9" ry="17" transform="rotate(20 -22 -62)" ${T(oscuro(c, 0.2))}/><ellipse cx="22" cy="-62" rx="9" ry="17" transform="rotate(-20 22 -62)" ${T(oscuro(c, 0.2))}/>` +
      `<ellipse cx="0" cy="-53" rx="12" ry="9" fill="${claro(c, 0.45)}"/>` +
      `<ellipse cx="0" cy="-57" rx="5" ry="3.5" fill="#2B2321"/><path d="M0,-53 L0,-49 M-5,-49 Q0,-45 5,-49" ${linea("#2B2321", 1.8)}/>` +
      `<path d="M-3,-47 Q0,-40 3,-47 Z" fill="#FF8AA8"/>` +
      `<ellipse cx="-8" cy="-67" rx="3.6" ry="4.4" fill="#2B2321"/><ellipse cx="8" cy="-67" rx="3.6" ry="4.4" fill="#2B2321"/>` +
      `<circle cx="-6.8" cy="-68.6" r="1.3" fill="#fff"/><circle cx="9.2" cy="-68.6" r="1.3" fill="#fff"/>` }
  };

  const CATS = [
    { id: "habitaciones", nombre: "Habitaciones", icono: "🚪" },
    { id: "dormitorio", nombre: "Dormitorio", icono: "🛏️" },
    { id: "salon", nombre: "Salón", icono: "🛋️" },
    { id: "cocina", nombre: "Cocina", icono: "🍳" },
    { id: "comida", nombre: "Comida", icono: "🍎" },
    { id: "bano", nombre: "Baño", icono: "🛁" },
    { id: "jardin", nombre: "Jardín", icono: "🌳" },
    { id: "mascotas", nombre: "Mascotas", icono: "🐾" }
  ];

  // [id, nombre, categoría, precio]
  const LISTA = [
    ["cama", "Cama", "dormitorio", 30], ["mesilla", "Mesilla", "dormitorio", 15], ["lampara", "Lámpara", "dormitorio", 12],
    ["alfombra", "Alfombra", "dormitorio", 15], ["armario", "Armario", "dormitorio", 35], ["estanteria", "Estantería", "dormitorio", 20],
    ["peluche", "Osito", "dormitorio", 10],
    ["sofa", "Sofá", "salon", 35], ["butaca", "Butaca", "salon", 25], ["mesaBaja", "Mesa baja", "salon", 20], ["tele", "Tele", "salon", 30],
    ["planta", "Planta", "salon", 12], ["cuadro", "Cuadro", "salon", 12], ["lamparaPie", "Lámpara de pie", "salon", 18],
    ["nevera", "Nevera", "cocina", 30], ["horno", "Cocina y horno", "cocina", 30], ["mesa", "Mesa", "cocina", 25], ["silla", "Silla", "cocina", 12],
    ["frutero", "Frutero", "cocina", 10],
    ["manzana", "Manzana", "comida", 8], ["platano", "Plátano", "comida", 8], ["pan", "Pan", "comida", 8], ["pizza", "Pizza", "comida", 10],
    ["tarta", "Tarta", "comida", 12], ["helado", "Helado", "comida", 8], ["zumo", "Zumo", "comida", 8],
    ["banera", "Bañera", "bano", 35], ["lavabo", "Lavabo", "bano", 25], ["vater", "Váter", "bano", 25], ["espejo", "Espejo", "bano", 15],
    ["toalla", "Toalla", "bano", 10],
    ["arbol", "Árbol", "jardin", 30], ["flores", "Flores", "jardin", 10], ["columpio", "Columpio", "jardin", 35], ["banco", "Banco", "jardin", 20],
    ["gato", "Gatito", "mascotas", 40], ["perro", "Perrito", "mascotas", 40]
  ].map(([id, nombre, cat, precio]) => Object.assign({ id, nombre, cat, precio, zona: "suelo" }, OBJETOS[id]));
  const POR_ID = Object.fromEntries(LISTA.map((m) => [m.id, m]));

  /* ---------- Habitaciones ---------- */
  const HABITACIONES = [
    { tipo: "dormitorio", nombre: "Dormitorio", articulo: "el", icono: "🛏️", precio: 0, pared: "lila", suelo: "madera" },
    { tipo: "salon", nombre: "Salón", articulo: "el", icono: "🛋️", precio: 90, pared: "amarillo", suelo: "maderaOsc" },
    { tipo: "cocina", nombre: "Cocina", articulo: "la", icono: "🍳", precio: 90, pared: "menta", suelo: "crema" },
    { tipo: "bano", nombre: "Baño", articulo: "el", icono: "🛁", precio: 90, pared: "cielo", suelo: "azul" },
    { tipo: "jardin", nombre: "Jardín", articulo: "el", icono: "🌳", precio: 90, pared: null, suelo: null }
  ];
  const HAB = Object.fromEntries(HABITACIONES.map((h) => [h.tipo, h]));

  const PAREDES = [
    { id: "lila", color: "#E9DDFB" }, { id: "rosa", color: "#FBDDE8" }, { id: "menta", color: "#D7F3E7" }, { id: "cielo", color: "#D8ECFB" },
    { id: "amarillo", color: "#FFF1C9" }, { id: "melocoton", color: "#FFE0CC" }, { id: "blanco", color: "#F7F5F2" }, { id: "gris", color: "#E3E6EA" }
  ];
  const PAPELES = [{ id: "liso", nombre: "Liso" }, { id: "rayas", nombre: "Rayas" }, { id: "lunares", nombre: "Lunares" }, { id: "corazones", nombre: "Corazones" }];
  const SUELOS = [
    { id: "madera", color: "#E6BC8A" }, { id: "maderaOsc", color: "#C98E5A" }, { id: "nogal", color: "#8F5E3B" }, { id: "crema", color: "#F1E3C8" },
    { id: "gris", color: "#C9CED6" }, { id: "rosa", color: "#F6C6D3" }, { id: "azul", color: "#B9D6F2" }, { id: "menta", color: "#BFE6D3" }
  ];
  const buscar = (lista, id) => (lista.find((x) => x.id === id) || lista[0]).color;

  function papel(tipo, base, id) {
    const c = oscuro(base, 0.06);
    const dibujo = {
      rayas: `<rect x="0" y="0" width="20" height="40" fill="${c}"/>`,
      lunares: `<circle cx="10" cy="10" r="4" fill="${c}"/><circle cx="30" cy="30" r="4" fill="${c}"/>`,
      corazones: `<path d="M20,28 C10,20 10,12 15,11 C18,10 20,13 20,15 C20,13 22,10 25,11 C30,12 30,20 20,28 Z" fill="${c}"/>`
    }[tipo];
    if (!dibujo) return "";
    return `<pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse">${dibujo}</pattern><rect x="0" y="0" width="800" height="346" fill="url(#${id})"/>`;
  }

  function suelo(tipo, base) {
    const l = oscuro(base, 0.14);
    if (tipo === "cocina" || tipo === "bano") {
      let s = "";
      for (let x = 0; x <= 800; x += 80) s += `M${x},350 L${x},500 `;
      return `<path d="${s}M0,398 L800,398 M0,450 L800,450" stroke="${l}" stroke-width="2"/>`;
    }
    let s = "M0,384 L800,384 M0,424 L800,424 M0,466 L800,466 ";
    [[350, 384, 0], [384, 424, 90], [424, 466, 40], [466, 500, 130]].forEach(([y1, y2, d]) => {
      for (let x = d; x < 800; x += 180) s += `M${x},${y1} L${x},${y2} `;
    });
    return `<path d="${s}" stroke="${l}" stroke-width="2"/>`;
  }

  function fondo(h, id) {
    if (h.tipo === "jardin") {
      let valla = "";
      for (let x = 14; x < 800; x += 56) valla += `<path d="M${x - 9},346 L${x - 9},290 L${x},278 L${x + 9},290 L${x + 9},346 Z" ${T(BLANCO, 2)}/>`;
      return `<defs><linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9DCFF"/><stop offset="1" stop-color="#E6F6FF"/></linearGradient></defs>` +
        `<rect x="0" y="0" width="800" height="350" fill="url(#${id}c)"/><circle cx="690" cy="82" r="40" ${T(AMARILLO)}/>` +
        [[170, 92], [450, 62]].map(([x, y]) => `<g ${T(BLANCO, 2)}><ellipse cx="${x}" cy="${y}" rx="50" ry="20"/><circle cx="${x - 18}" cy="${y - 12}" r="20"/><circle cx="${x + 14}" cy="${y - 16}" r="24"/></g>` +
          `<ellipse cx="${x}" cy="${y}" rx="48" ry="18" fill="${BLANCO}"/>`).join("") +
        `<path d="M0,320 Q200,240 400,310 T800,290 L800,350 L0,350 Z" fill="#B5E39C"/>` +
        `<rect x="0" y="300" width="800" height="12" fill="${BLANCO}" stroke="${oscuro(BLANCO, 0.42)}" stroke-width="2"/>` + valla +
        `<rect x="0" y="340" width="800" height="160" fill="#8FD17A"/>` +
        [[60, 400], [210, 460], [380, 390], [520, 470], [690, 420]].map(([x, y]) => `<path d="M${x},${y} l-6,-12 M${x},${y} l0,-14 M${x},${y} l6,-12" ${linea("#6BB85A", 3)}/>`).join("");
    }
    const info = HAB[h.tipo];
    const pared = buscar(PAREDES, h.pared || info.pared), sueloC = buscar(SUELOS, h.suelo || info.suelo);
    let s = `<rect x="0" y="0" width="800" height="346" fill="${pared}"/>` + papel(h.papel, pared, id + "p");
    if (h.tipo === "cocina") {
      let azulejos = "";
      for (let x = 0; x <= 800; x += 40) azulejos += `M${x},196 L${x},336 `;
      for (let y = 196; y <= 336; y += 35) azulejos += `M0,${y} L800,${y} `;
      s += `<rect x="0" y="196" width="800" height="140" fill="#fff" opacity=".6"/><path d="${azulejos}" stroke="${oscuro(pared, 0.12)}" stroke-width="2"/>`;
      s += ventana(520, 54, 150, 110, null);
    } else if (h.tipo === "bano") {
      let azulejos = "";
      for (let x = 0; x <= 800; x += 46) azulejos += `M${x},170 L${x},336 `;
      for (let y = 170; y <= 336; y += 46) azulejos += `M0,${y} L800,${y} `;
      s += `<rect x="0" y="170" width="800" height="166" fill="#fff" opacity=".55"/><path d="${azulejos}" stroke="${oscuro(pared, 0.12)}" stroke-width="2"/>`;
      s += `<circle cx="660" cy="96" r="50" ${T(BLANCO)}/><circle cx="660" cy="96" r="40" fill="#BFE6FF"/><path d="M640,116 Q650,86 680,80" ${linea("#E6F6FF", 8)}/>`;
    } else if (h.tipo === "salon") {
      s += ventana(300, 52, 220, 150, "#FF9F4A");
    } else {
      s += ventana(130, 62, 150, 130, "#FF8AC0");
    }
    s += `<rect x="0" y="346" width="800" height="154" fill="${sueloC}"/>` + suelo(h.tipo, sueloC);
    s += `<rect x="-4" y="334" width="808" height="14" rx="3" ${T(BLANCO, 2)}/>`;
    return s;
  }

  /* ---------- Dibujo de objetos ---------- */
  function dibujarObjeto(m, color, flip) {
    const c = color || m.color || "#cccccc";
    return flip ? `<g transform="scale(-1 1)">${m.dibujar(c)}</g>` : m.dibujar(c);
  }

  function cajaDe(m) { return { x: -m.w / 2, y: -m.h, w: m.w, h: m.h }; }

  function miniatura(id, color) {
    const m = POR_ID[id], b = cajaDe(m), pad = 10;
    const lado = Math.max(b.w, b.h) + pad * 2; // cuadrada para que todas las tarjetas se vean igual
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-lado / 2} ${b.y - (lado - b.h) / 2} ${lado} ${lado}" role="img" aria-label="${m.nombre}">` +
      dibujarObjeto(m, color) + "</svg>";
  }

  let contador = 0;
  function miniaturaHabitacion(tipo) {
    const h = { tipo, pared: HAB[tipo].pared, suelo: HAB[tipo].suelo, papel: "liso" };
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" role="img" aria-label="${HAB[tipo].nombre}">${fondo(h, "mh" + ++contador)}</svg>`;
  }

  // Límites al arrastrar, según la zona: (x, y) es el centro de la base
  function limites(m) {
    const medio = m.w / 2;
    const y = { suelo: [360, 496], fondo: [372, 496], pared: [m.h + 14, 330], libre: [m.h + 14, 496] }[m.zona] || [360, 496];
    return { x: [medio, 800 - medio], y };
  }

  function nuevaHabitacion(tipo) {
    const h = HAB[tipo];
    return { tipo, pared: h.pared, papel: "liso", suelo: h.suelo, objetos: [], avatar: { x: 250, y: 488 } };
  }

  global.MUEBLES = {
    CATS, LISTA, HABITACIONES, PAREDES, PAPELES, SUELOS,
    item: (id) => POR_ID[id], habitacion: (tipo) => HAB[tipo],
    dibujarObjeto, cajaDe, miniatura, miniaturaHabitacion, fondo, limites, nuevaHabitacion
  };
})(window);
