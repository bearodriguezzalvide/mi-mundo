/* El personaje de «Mi mundo»: catálogo de partes y dibujo en SVG por capas.
 *
 * Estilo chibi: cabeza enorme, cuerpo pequeño, contorno oscuro en cada pieza y ojos grandes.
 * Lienzo de 200 × 285. La cabeza se dibuja en su propio espacio (centro 100, 92) y se amplía
 * con CABEZA; el cuerpo va en coordenadas del lienzo, de 168 a 272.
 * Orden de capas: pelo de atrás → piernas → ropa de abajo → zapatos → brazos → ropa de arriba
 * → cuello y cabeza → cara → pelo de delante → complemento.
 */
(function (global) {
  "use strict";

  /* ---------- Colores ---------- */
  const PIELES = [
    { id: "p1", nombre: "Muy clara", color: "#FFE6D5" },
    { id: "p2", nombre: "Clara", color: "#FCD3B4" },
    { id: "p3", nombre: "Media", color: "#EDB98F" },
    { id: "p4", nombre: "Tostada", color: "#D29A6C" },
    { id: "p5", nombre: "Morena", color: "#A6704A" },
    { id: "p6", nombre: "Oscura", color: "#704833" }
  ];
  const COLORES_PELO = [
    { id: "negro", color: "#33292B" }, { id: "castOscuro", color: "#56372B" }, { id: "castano", color: "#80523A" },
    { id: "caramelo", color: "#BF7E45" }, { id: "rubio", color: "#F2CB6B" }, { id: "pelirrojo", color: "#D9603A" },
    { id: "rosa", color: "#FF9EC4" }, { id: "morado", color: "#A87BE8" }, { id: "azul", color: "#6AAEF5" }, { id: "menta", color: "#6ED8B5" }
  ];
  const COLORES_OJOS = [
    { id: "marron", color: "#8A5530" }, { id: "avellana", color: "#B08A3A" }, { id: "verde", color: "#3FA868" },
    { id: "azul", color: "#3D8CF0" }, { id: "gris", color: "#7F8E9C" }, { id: "morado", color: "#9161E0" }
  ];
  const COLORES_ROPA = [
    { id: "rojo", color: "#F25C61" }, { id: "naranja", color: "#FF9F4A" }, { id: "amarillo", color: "#FFD44F" },
    { id: "verde", color: "#5CC27A" }, { id: "menta", color: "#6FDCC0" }, { id: "azul", color: "#4D95FA" },
    { id: "marino", color: "#35508F" }, { id: "morado", color: "#9D70FA" }, { id: "rosa", color: "#FF8AC0" },
    { id: "blanco", color: "#FAFAF7" }, { id: "gris", color: "#A9B0B8" }, { id: "negro", color: "#3A3A42" }, { id: "vaquero", color: "#5C82C2" }
  ];

  /* ---------- Catálogo ---------- */
  // precio 0 = gratis desde el principio
  const PARTES = {
    cara: [
      { id: "redonda", nombre: "Redonda", precio: 0 },
      { id: "ovalada", nombre: "Ovalada", precio: 0 }
    ],
    ojos: [
      { id: "brillantes", nombre: "Brillantes", precio: 0 },
      { id: "redondos", nombre: "Redondos", precio: 0 },
      { id: "sonrientes", nombre: "Sonrientes", precio: 0 },
      { id: "almendrados", nombre: "Almendrados", precio: 0 },
      { id: "pestanas", nombre: "Con pestañas", precio: 10 },
      { id: "estrellas", nombre: "De estrella", precio: 12 }
    ],
    boca: [
      { id: "sonrisa", nombre: "Sonrisa", precio: 0 },
      { id: "abierta", nombre: "¡Qué risa!", precio: 0 },
      { id: "sonrisilla", nombre: "Sonrisilla", precio: 0 },
      { id: "o", nombre: "¡Oh!", precio: 0 },
      { id: "lengua", nombre: "Lengua fuera", precio: 10 },
      { id: "colmillo", nombre: "Vampirita", precio: 10 }
    ],
    pelo: [
      { id: "melena", nombre: "Melena", precio: 0 },
      { id: "corto", nombre: "Corto", precio: 0 },
      { id: "coletas", nombre: "Coletas", precio: 0 },
      { id: "mono", nombre: "Moño", precio: 0 },
      { id: "trenzas", nombre: "Trenzas", precio: 12 },
      { id: "rizos", nombre: "Rizos", precio: 12 },
      { id: "colaAlta", nombre: "Cola alta", precio: 12 },
      { id: "bob", nombre: "Media melena", precio: 12 }
    ],
    arriba: [
      { id: "camiseta", nombre: "Camiseta", precio: 0 },
      { id: "rayas", nombre: "De rayas", precio: 0 },
      { id: "estrella", nombre: "Con estrella", precio: 10 },
      { id: "sudadera", nombre: "Sudadera", precio: 12 },
      { id: "jersey", nombre: "Jersey corazón", precio: 12 },
      { id: "vestido", nombre: "Vestido", precio: 15 }
    ],
    abajo: [
      { id: "pantalon", nombre: "Pantalón", precio: 0 },
      { id: "cortos", nombre: "Pantalón corto", precio: 0 },
      { id: "falda", nombre: "Falda", precio: 10 },
      { id: "tutu", nombre: "Tutú", precio: 12 },
      { id: "peto", nombre: "Peto", precio: 12 }
    ],
    calzado: [
      { id: "deportivas", nombre: "Deportivas", precio: 0 },
      { id: "botas", nombre: "Botas", precio: 10 },
      { id: "merceditas", nombre: "Merceditas", precio: 10 }
    ],
    complemento: [
      { id: "ninguno", nombre: "Nada", precio: 0 },
      { id: "gafas", nombre: "Gafas", precio: 10 },
      { id: "lazo", nombre: "Lazo", precio: 10 },
      { id: "diadema", nombre: "Diadema", precio: 10 },
      { id: "gato", nombre: "Orejas de gato", precio: 12 },
      { id: "gorra", nombre: "Gorra", precio: 12 },
      { id: "corona", nombre: "Corona", precio: 15 }
    ]
  };

  const INICIAL = {
    nombre: "", piel: "p2", cara: "redonda", coloretes: true, pecas: false,
    ojos: "brillantes", colorOjos: "marron", boca: "sonrisa",
    pelo: "melena", colorPelo: "castano",
    arriba: "camiseta", colorArriba: "rosa", abajo: "pantalon", colorAbajo: "vaquero",
    calzado: "deportivas", colorCalzado: "blanco", complemento: "ninguno", colorComplemento: "rojo"
  };

  /* ---------- Utilidades ---------- */
  function mezclar(hex, otro, f) {
    const a = parseInt(hex.slice(1), 16), b = parseInt(otro.slice(1), 16);
    const c = (s) => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f);
    return "#" + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1);
  }
  const oscuro = (hex, f) => mezclar(hex, "#000000", f);
  const claro = (hex, f) => mezclar(hex, "#ffffff", f);
  const buscar = (lista, id) => (lista.find((x) => x.id === id) || lista[0]).color;

  // Relleno con contorno: el contorno es el mismo color, más oscuro
  const T = (c, w) => `fill="${c}" stroke="${oscuro(c, 0.42)}" stroke-width="${w || 2.2}" stroke-linejoin="round"`;
  const TC = (c) => T(c, 1.9); // dentro de la cabeza, que luego se amplía

  const CABEZA = "translate(100 108) scale(1.22) translate(-100 -92)";
  let contador = 0; // ids únicos de clipPath y degradados cuando hay varios avatares en la página

  /* ---------- Pelo (espacio de la cabeza) ---------- */
  const CAPA = "M46,104 C40,50 70,34 100,34 C130,34 160,50 154,104 C150,92 146,84 140,78 C128,84 112,82 104,72 C96,82 74,86 60,80 C54,86 50,94 46,104 Z";
  const CAPA_LISA = "M46,102 C40,50 70,34 100,34 C130,34 160,50 154,102 C150,90 146,82 140,76 C120,70 90,66 60,78 C54,84 50,92 46,102 Z";
  const brillo = (c) => `<path d="M62,56 Q76,43 93,39 M108,39 Q123,42 135,52" stroke="${claro(c, 0.5)}" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".8"/>`;
  const LAZO_PELO = "#FF6FA8";

  function trenza(x, c) {
    let s = "";
    for (let i = 0; i < 5; i++) s += `<ellipse cx="${x}" cy="${122 + i * 16}" rx="${10.5 - i * 0.6}" ry="10" ${TC(c)}/>`;
    return s + `<circle cx="${x}" cy="196" r="4.5" ${TC(LAZO_PELO)}/><path d="M${x - 6},200 Q${x},218 ${x + 6},200 Z" ${TC(c)}/>`;
  }

  const PELO = {
    melena: {
      atras: (c) => `<path d="M42,96 C36,40 164,40 158,96 L162,180 Q150,190 136,184 L64,184 Q50,190 38,180 Z" ${TC(c)}/>`,
      delante: (c) => `<path d="M44,132 C38,52 70,34 100,34 C130,34 162,52 156,132 C152,104 147,86 140,78 C128,84 112,82 104,72 C96,82 74,86 60,80 C53,88 48,106 44,132 Z" ${TC(c)}/>` + brillo(c)
    },
    corto: {
      atras: () => "",
      delante: (c) => `<path d="${CAPA}" ${TC(c)}/>` + brillo(c)
    },
    coletas: {
      atras: (c) => `<ellipse cx="38" cy="114" rx="16" ry="27" transform="rotate(18 38 114)" ${TC(c)}/>` +
        `<ellipse cx="162" cy="114" rx="16" ry="27" transform="rotate(-18 162 114)" ${TC(c)}/>`,
      delante: (c) => `<path d="${CAPA}" ${TC(c)}/>` + brillo(c) + `<circle cx="49" cy="92" r="6" ${TC(LAZO_PELO)}/><circle cx="151" cy="92" r="6" ${TC(LAZO_PELO)}/>`
    },
    mono: {
      atras: (c) => `<circle cx="100" cy="30" r="20" ${TC(c)}/><path d="M89,24 Q100,16 111,24" stroke="${claro(c, 0.5)}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
      delante: (c) => `<path d="${CAPA_LISA}" ${TC(c)}/>` + brillo(c)
    },
    trenzas: {
      atras: () => "",
      delante: (c) => `<path d="${CAPA}" ${TC(c)}/>` + brillo(c) + trenza(47, c) + trenza(153, c)
    },
    rizos: {
      atras: (c) => {
        let s = "";
        for (let a = 150; a <= 390; a += 24) {
          const r = (a * Math.PI) / 180;
          s += `<circle cx="${(100 + Math.cos(r) * 54).toFixed(1)}" cy="${(92 + Math.sin(r) * 50).toFixed(1)}" r="22" ${TC(c)}/>`;
        }
        return s + `<ellipse cx="100" cy="88" rx="58" ry="50" fill="${c}"/>`;
      },
      delante: (c) => [[58, 82, 13], [72, 66, 16], [92, 58, 17], [113, 58, 17], [132, 66, 16], [145, 82, 13], [52, 98, 9], [148, 98, 9]]
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${TC(c)}/>`).join("") +
        `<path d="M86,52 q6,-5 12,0 M108,52 q6,-5 12,0" stroke="${claro(c, 0.5)}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".8"/>`
    },
    colaAlta: {
      atras: (c) => `<path d="M112,30 C128,2 166,8 170,46 C174,80 164,116 152,136 C156,104 152,72 138,50 Z" ${TC(c)}/>` +
        `<path d="M150,22 Q166,46 162,84" stroke="${claro(c, 0.5)}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".8"/>`,
      delante: (c) => `<path d="${CAPA_LISA}" ${TC(c)}/>` + brillo(c) + `<ellipse cx="126" cy="36" rx="7" ry="5" transform="rotate(30 126 36)" ${TC(LAZO_PELO)}/>`
    },
    bob: {
      atras: (c) => `<path d="M42,92 C38,40 162,40 158,92 L160,140 Q150,148 140,142 L60,142 Q50,148 40,140 Z" ${TC(c)}/>`,
      delante: (c) => `<path d="M45,104 C40,50 70,36 100,36 C130,36 160,50 155,104 L151,104 L148,80 L52,80 L49,104 Z" ${TC(c)}/>` + brillo(c)
    }
  };

  /* ---------- Cara (espacio de la cabeza) ---------- */
  const OJO_X = [79, 121], OJO_Y = 102;
  const TINTA = "#3A2522";

  function estrella(cx, cy, r) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
      d += (i ? "L" : "M") + (cx + Math.cos(a) * rr).toFixed(1) + "," + (cy + Math.sin(a) * rr).toFixed(1);
    }
    return d + "Z";
  }

  // Línea de las pestañas de arriba, con un rabillo hacia fuera
  const pestana = (x, y, lado) => `<path d="M${x - 12},${y - 1} Q${x},${y - 22} ${x + 12},${y - 1}" stroke="${TINTA}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<path d="M${x + lado * 11},${y - 3} l${lado * 4},-4" stroke="${TINTA}" stroke-width="2.6" stroke-linecap="round"/>`;

  function ojoGrande(x, y, iris, lado) {
    return `<ellipse cx="${x}" cy="${y}" rx="11" ry="12.5" fill="#fff" stroke="${oscuro("#ffffff", 0.2)}" stroke-width="1"/>` +
      `<ellipse cx="${x}" cy="${y + 1.5}" rx="8.5" ry="10.5" fill="${iris}"/>` +
      `<ellipse cx="${x}" cy="${y + 2.5}" rx="4.2" ry="5.2" fill="#1d1416"/>` +
      `<ellipse cx="${x + 3.2}" cy="${y - 3}" rx="3.3" ry="4" fill="#fff"/><circle cx="${x - 3.4}" cy="${y + 6}" r="1.7" fill="#fff"/>` +
      pestana(x, y, lado);
  }

  const OJOS = {
    brillantes: (x, y, iris, lado) => ojoGrande(x, y, iris, lado),
    redondos: (x, y, iris) => `<ellipse cx="${x}" cy="${y + 1}" rx="7.5" ry="9" fill="${iris}" stroke="${TINTA}" stroke-width="1.6"/>` +
      `<ellipse cx="${x + 2.4}" cy="${y - 2.2}" rx="2.6" ry="3.2" fill="#fff"/><circle cx="${x - 2.4}" cy="${y + 4.5}" r="1.3" fill="#fff"/>`,
    sonrientes: (x, y) => `<path d="M${x - 9},${y + 3} Q${x},${y - 9} ${x + 9},${y + 3}" stroke="${TINTA}" stroke-width="3.8" fill="none" stroke-linecap="round"/>`,
    almendrados: (x, y, iris, lado) => `<path d="M${x - 12},${y} Q${x},${y - 13} ${x + 12},${y} Q${x},${y + 10} ${x - 12},${y} Z" fill="#fff"/>` +
      `<circle cx="${x}" cy="${y - 0.5}" r="6" fill="${iris}"/><circle cx="${x}" cy="${y}" r="3" fill="#1d1416"/><circle cx="${x + 2}" cy="${y - 2.4}" r="1.8" fill="#fff"/>` +
      `<path d="M${x - 12.5},${y} Q${x},${y - 13.5} ${x + 12.5},${y}" stroke="${TINTA}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      `<path d="M${x + lado * 12},${y - 1} l${lado * 4},-3" stroke="${TINTA}" stroke-width="2.4" stroke-linecap="round"/>`,
    pestanas: (x, y, iris, lado) => ojoGrande(x, y, iris, lado) +
      `<path d="M${x + lado * 7},${y - 11} l${lado * 2.5},-4.5 M${x + lado * 10},${y - 8} l${lado * 4},-3 M${x + lado * 3},${y - 12.5} l${lado * 1},-4.5" stroke="${TINTA}" stroke-width="2.2" stroke-linecap="round"/>`,
    estrellas: (x, y, iris, lado, plano) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="12.5" fill="#fff"/>` +
      `<path d="${estrella(x, y + 1.5, 10)}" fill="${iris}" stroke="${oscuro(plano, 0.4)}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<circle cx="${x + 2.5}" cy="${y - 2}" r="2.4" fill="#fff"/>` + pestana(x, y, lado)
  };

  const LABIO = "#9C4545", BOCA = "#9C3446", LENGUA = "#FF9EAE";
  const BOCAS = {
    sonrisa: () => `<path d="M91,120 Q100,129 109,120" stroke="${LABIO}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
    abierta: () => `<path d="M89,118 Q100,136 111,118 Z" fill="${BOCA}" stroke="${LABIO}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<ellipse cx="100" cy="127" rx="5" ry="2.8" fill="${LENGUA}"/><path d="M91,119 L109,119 Q107.5,122 100,122.4 Q92.5,122 91,119 Z" fill="#fff"/>`,
    sonrisilla: () => `<path d="M92,122 Q103,127 110,117" stroke="${LABIO}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
    o: () => `<ellipse cx="100" cy="123" rx="4.5" ry="5.5" fill="${BOCA}" stroke="${LABIO}" stroke-width="1.4"/>`,
    lengua: () => `<path d="M100,123.5 Q101,132 105.5,131 Q110,130 108,122 Z" fill="${LENGUA}" stroke="${LABIO}" stroke-width="1.2"/>` + BOCAS.sonrisa(),
    colmillo: () => BOCAS.sonrisa() + `<path d="M94.5,122.6 L98.5,124 L96.3,128.5 Z" fill="#fff" stroke="${LABIO}" stroke-width="1" stroke-linejoin="round"/>`
  };

  /* ---------- Ropa (coordenadas del lienzo) ---------- */
  const TORSO = "M74,181 Q76,170 90,169 L110,169 Q124,170 126,181 L130,222 Q100,227 70,222 Z";
  const LUZ_TORSO = "M117,171 Q124,172 125.5,181 L129.5,221.5 Q123,223.5 116,224 Q121,200 117,171 Z";
  const FALDA_VESTIDO = "M72,212 L128,212 L140,250 Q100,258 60,250 Z";

  const torso = (c) => `<path d="${TORSO}" ${T(c)}/><path d="${LUZ_TORSO}" fill="${oscuro(c, 0.1)}"/>`;
  const cuello = (c) => `<path d="M91,170 Q100,178 109,170" stroke="${oscuro(c, 0.32)}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const bajo = (c) => `<rect x="70" y="216" width="60" height="7" rx="3.5" ${T(oscuro(c, 0.1))}/>`;

  // Brazos con manga: largo = alto de la manga (0 sin manga)
  function brazos(piel, color, largo) {
    const brazo = (x, giro) => `<g transform="rotate(${giro} ${x} 174)">` +
      `<rect x="${x - 7}" y="172" width="14" height="38" rx="7" ${T(piel)}/>` +
      (largo ? `<rect x="${x - 9}" y="170" width="18" height="${largo}" rx="8" ${T(color)}/>` : "") +
      `<circle cx="${x}" cy="210" r="8" ${T(piel)}/></g>`;
    return brazo(77, 14) + brazo(123, -14);
  }

  const ARRIBA = {
    camiseta: { manga: 18, dibujar: (c) => torso(c) + cuello(c) },
    rayas: {
      manga: 18,
      dibujar: (c, id) => torso(c) + `<clipPath id="${id}"><path d="${TORSO}"/></clipPath>` +
        `<g clip-path="url(#${id})" fill="#fff" opacity=".65">` + [182, 196, 210].map((y) => `<rect x="60" y="${y}" width="80" height="6"/>`).join("") + "</g>" +
        `<path d="${TORSO}" fill="none" stroke="${oscuro(c, 0.42)}" stroke-width="2.2" stroke-linejoin="round"/>` + cuello(c)
    },
    estrella: {
      manga: 18,
      dibujar: (c) => torso(c) + cuello(c) + `<path d="${estrella(100, 196, 12)}" ${T(c === "#FFD44F" ? "#FFFFFF" : "#FFD44F", 1.6)}/>`
    },
    sudadera: {
      manga: 34,
      dibujar: (c) => torso(c) + `<ellipse cx="100" cy="172" rx="21" ry="6.5" ${T(oscuro(c, 0.15))}/>` +
        `<path d="M95,175 L94,191 M105,175 L106,191" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>` +
        `<rect x="85" y="198" width="30" height="14" rx="5" ${T(oscuro(c, 0.08), 1.6)}/>` + bajo(c)
    },
    jersey: {
      manga: 34,
      dibujar: (c) => torso(c) + cuello(c) +
        `<path d="M100,206 C89,198 89,186 95,185 C98,184 100,187 100,189 C100,187 102,184 105,185 C111,186 111,198 100,206 Z" ${T(c === "#FAFAF7" ? "#F25C61" : "#FFFFFF", 1.6)}/>` + bajo(c)
    },
    vestido: {
      manga: 16, tapaAbajo: true,
      dibujar: (c) => `<path d="${FALDA_VESTIDO}" ${T(c)}/><path d="M118,214 L136,250 Q130,252 124,253 Z" fill="${oscuro(c, 0.1)}"/>` +
        torso(c) + cuello(c) + `<rect x="71" y="209" width="58" height="6" rx="3" ${T(oscuro(c, 0.15), 1.6)}/>` +
        `<path d="M66,240 Q100,247 134,240" stroke="${claro(c, 0.4)}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    }
  };

  const CADERA = (c) => `<rect x="71" y="213" width="58" height="18" rx="5" ${T(c)}/>`;
  const ABAJO = {
    pantalon: { dibujar: (c) => `<rect x="82" y="222" width="17" height="38" rx="5" ${T(c)}/><rect x="101" y="222" width="17" height="38" rx="5" ${T(c)}/>` + CADERA(c) +
      `<path d="M100,219 L100,231" stroke="${oscuro(c, 0.3)}" stroke-width="1.5"/>` },
    cortos: { dibujar: (c) => `<rect x="81" y="222" width="18" height="16" rx="5" ${T(c)}/><rect x="101" y="222" width="18" height="16" rx="5" ${T(c)}/>` + CADERA(c) },
    falda: { dibujar: (c) => `<path d="M72,213 L128,213 L138,244 Q100,251 62,244 Z" ${T(c)}/>` +
      `<path d="M88,219 L84,246 M112,219 L116,246 M100,219 L100,248" stroke="${oscuro(c, 0.18)}" stroke-width="1.5"/>` +
      `<rect x="71" y="211" width="58" height="6" rx="3" ${T(oscuro(c, 0.15), 1.6)}/>` },
    tutu: { dibujar: (c) => {
      // Capa de tul: trapecio con el borde de abajo ondulado
      const capa = (y, w, col) => {
        const paso = (2 * w) / 8;
        let d = `M${100 - w + 8},${y - 18} L${100 + w - 8},${y - 18} L${100 + w},${y}`;
        for (let i = 0; i < 8; i++) { const x0 = 100 + w - i * paso; d += ` Q${x0 - paso / 2},${y + 10} ${x0 - paso},${y}`; }
        return `<path d="${d} Z" ${T(col, 1.8)}/>`;
      };
      return capa(240, 40, claro(c, 0.35)) + capa(233, 34, c) + `<rect x="71" y="211" width="58" height="6" rx="3" ${T(oscuro(c, 0.15), 1.6)}/>`;
    } },
    peto: {
      dibujar: (c) => ABAJO.pantalon.dibujar(c),
      encima: (c) => `<path d="M88,192 L84,172 M112,192 L116,172" stroke="${oscuro(c, 0.42)}" stroke-width="7" stroke-linecap="round"/>` +
        `<path d="M88,192 L84,172 M112,192 L116,172" stroke="${c}" stroke-width="4" stroke-linecap="round"/>` +
        `<rect x="86" y="189" width="28" height="30" rx="4" ${T(c)}/>` +
        `<circle cx="89.5" cy="193.5" r="2.4" ${T("#FFD44F", 1)}/><circle cx="110.5" cy="193.5" r="2.4" ${T("#FFD44F", 1)}/>` +
        `<rect x="93" y="199" width="14" height="10" rx="3" ${T(oscuro(c, 0.08), 1.4)}/>`
    }
  };

  const PIES = [76, 100];
  const CALZADO = {
    deportivas: (c) => PIES.map((x) => `<rect x="${x}" y="257" width="24" height="14" rx="7" ${T(c)}/>` +
      `<rect x="${x}" y="267" width="24" height="5" rx="2.5" ${T(c === "#FAFAF7" ? "#D5D9DE" : "#FFFFFF", 1.6)}/>` +
      `<path d="M${x + 8},261 l7,0 M${x + 8},264 l7,0" stroke="${oscuro(c, 0.35)}" stroke-width="1.5" stroke-linecap="round"/>`).join(""),
    botas: (c) => PIES.map((x, i) => `<rect x="${i ? 101 : 83}" y="236" width="16" height="28" rx="5" ${T(c)}/>` +
      `<rect x="${i ? 100 : 82}" y="233" width="18" height="7" rx="3" ${T(claro(c, 0.3), 1.6)}/>` +
      `<rect x="${x}" y="258" width="24" height="13" rx="6.5" ${T(c)}/><rect x="${x}" y="268" width="24" height="4" rx="2" fill="${oscuro(c, 0.35)}"/>`).join(""),
    merceditas: (c) => PIES.map((x, i) => `<rect x="${i ? 102 : 84}" y="246" width="14" height="13" rx="4" ${T("#FFFFFF", 1.6)}/>` +
      `<path d="M${x},269 Q${x},260 ${x + 11},260 L${x + 24},260 L${x + 24},271 L${x + 4},271 Q${x},271 ${x},269 Z" ${T(c)}/>` +
      `<path d="M${x + 8},263 L${x + 21},263" stroke="${oscuro(c, 0.35)}" stroke-width="2.2" stroke-linecap="round"/>`).join("")
  };

  /* ---------- Complementos (espacio de la cabeza) ---------- */
  const ORO = "#FFCB45";
  const COMPLEMENTOS = {
    ninguno: () => "",
    gafas: (c) => `<g fill="#fff" fill-opacity=".2" stroke="${c}" stroke-width="3"><circle cx="79" cy="102" r="14"/><circle cx="121" cy="102" r="14"/></g>` +
      `<path d="M93,101 Q100,97 107,101 M65,99 L52,96 M135,99 L148,96" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    lazo: (c) => `<g transform="rotate(18 132 52)"><path d="M132,52 L112,40 Q106,52 112,64 Z" ${TC(c)}/><path d="M132,52 L152,40 Q158,52 152,64 Z" ${TC(c)}/>` +
      `<circle cx="132" cy="52" r="6" ${TC(oscuro(c, 0.15))}/></g>`,
    diadema: (c) => `<path d="M48,88 C48,26 152,26 152,88" stroke="${oscuro(c, 0.42)}" stroke-width="9" fill="none" stroke-linecap="round"/>` +
      `<path d="M48,88 C48,26 152,26 152,88" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    gato: (c) => `<path d="M48,88 C48,26 152,26 152,88" stroke="${oscuro(c, 0.42)}" stroke-width="8" fill="none" stroke-linecap="round"/>` +
      `<path d="M48,88 C48,26 152,26 152,88" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      `<path d="M58,50 L56,18 L84,36 Z" ${TC(c)}/><path d="M142,50 L144,18 L116,36 Z" ${TC(c)}/>` +
      `<path d="M62,44 L61,27 L76,37 Z" fill="#FFB3CF"/><path d="M138,44 L139,27 L124,37 Z" fill="#FFB3CF"/>`,
    gorra: (c) => `<path d="M50,74 C50,18 150,18 150,74 Z" ${TC(c)}/><path d="M100,24 L100,74" stroke="${oscuro(c, 0.2)}" stroke-width="2"/>` +
      `<path d="M96,70 Q150,60 174,72 Q152,84 98,79 Z" ${TC(oscuro(c, 0.15))}/><circle cx="100" cy="23" r="4.5" ${TC(oscuro(c, 0.15))}/>`,
    corona: () => `<path d="M70,52 L66,20 L84,36 L100,14 L116,36 L134,20 L130,52 Z" ${TC(ORO)}/>` +
      `<circle cx="100" cy="40" r="5" ${TC("#F25C61")}/><circle cx="82" cy="44" r="3.5" ${TC("#4D95FA")}/><circle cx="118" cy="44" r="3.5" ${TC("#5CC27A")}/>`
  };

  /* ---------- Dibujo completo ---------- */
  // vista: "completo" | "cara" | "cuerpo" | "pelo"
  const VISTAS = { completo: "0 0 200 285", cara: "24 22 152 160", pelo: "4 0 192 250", cuerpo: "48 158 104 122" };

  function dibujar(cfg, opciones) {
    const o = opciones || {};
    const a = Object.assign({}, INICIAL, cfg);
    const piel = buscar(PIELES, a.piel), sombra = oscuro(piel, 0.1);
    const pelo = buscar(COLORES_PELO, a.colorPelo), peloOsc = oscuro(pelo, 0.42);
    const iris = buscar(COLORES_OJOS, a.colorOjos);
    const cArriba = buscar(COLORES_ROPA, a.colorArriba), cAbajo = buscar(COLORES_ROPA, a.colorAbajo);
    const cCalzado = buscar(COLORES_ROPA, a.colorCalzado), cComp = buscar(COLORES_ROPA, a.colorComplemento);
    const arriba = ARRIBA[a.arriba] || ARRIBA.camiseta, abajo = ABAJO[a.abajo] || ABAJO.pantalon;
    const p = PELO[a.pelo] || PELO.melena;
    const ovalada = a.cara === "ovalada";
    // En la cara ovalada, el pelo y los complementos se ajustan a la nueva forma
    const ajuste = ovalada ? ` transform="translate(100 92) scale(.92 1.06) translate(-100 -92)"` : "";
    const id = "av" + ++contador;

    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VISTAS[o.vista] || VISTAS.completo}"` +
      (o.clase ? ` class="${o.clase}"` : "") + (o.attrs ? " " + o.attrs : "") + ` role="img" aria-label="${o.etiqueta || "Personaje"}">`;
    // Degradado del iris: más oscuro arriba
    s += `<defs><linearGradient id="${id}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${oscuro(iris, 0.45)}"/>` +
      `<stop offset=".65" stop-color="${iris}"/><stop offset="1" stop-color="${claro(iris, 0.35)}"/></linearGradient></defs>`;
    if (o.sombra) s += `<ellipse cx="100" cy="273" rx="38" ry="5" fill="#3a2a60" opacity=".14"/>`;

    s += `<g transform="${CABEZA}"><g${ajuste}>${p.atras(pelo, peloOsc)}</g></g>`;

    // Cuerpo
    s += `<rect x="84" y="216" width="14" height="44" rx="6" ${T(piel)}/><rect x="102" y="216" width="14" height="44" rx="6" ${T(piel)}/>`;
    if (!arriba.tapaAbajo) s += abajo.dibujar(cAbajo);
    s += (CALZADO[a.calzado] || CALZADO.deportivas)(cCalzado);
    s += brazos(piel, cArriba, arriba.manga);
    s += `<rect x="92" y="156" width="16" height="20" rx="5" ${T(piel)}/>`;
    s += arriba.dibujar(cArriba, id + "r");
    if (!arriba.tapaAbajo && abajo.encima) s += abajo.encima(cAbajo);
    s += `<ellipse cx="100" cy="168" rx="9" ry="3" fill="${sombra}"/>`;

    // Cabeza
    s += `<g transform="${CABEZA}">`;
    const ex = ovalada ? 55 : 51;
    s += `<circle cx="${ex}" cy="102" r="8" ${TC(piel)}/><circle cx="${200 - ex}" cy="102" r="8" ${TC(piel)}/>`;
    s += ovalada ? `<ellipse cx="100" cy="92" rx="46" ry="52" ${TC(piel)}/>` : `<ellipse cx="100" cy="92" rx="50" ry="48" ${TC(piel)}/>`;

    // Cara
    if (a.coloretes) s += `<ellipse cx="68" cy="117" rx="8" ry="4.5" fill="#FF8FA3" opacity=".5"/><ellipse cx="132" cy="117" rx="8" ry="4.5" fill="#FF8FA3" opacity=".5"/>`;
    if (a.pecas) s += [[84, 113], [88, 116], [82, 117], [112, 116], [116, 113], [118, 117]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="${oscuro(piel, 0.35)}" opacity=".7"/>`).join("");
    const ojo = OJOS[a.ojos] || OJOS.brillantes;
    const colorIris = `url(#${id}i)`;
    s += ojo(OJO_X[0], OJO_Y, colorIris, -1, iris) + ojo(OJO_X[1], OJO_Y, colorIris, 1, iris);
    s += OJO_X.map((x) => `<path d="M${x - 7},83 Q${x},79 ${x + 7},83" stroke="${peloOsc}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join("");
    s += `<path d="M98.5,112.5 Q100,114.5 101.5,112.5" stroke="${oscuro(piel, 0.3)}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    s += (BOCAS[a.boca] || BOCAS.sonrisa)();

    s += `<g${ajuste}>${p.delante(pelo, peloOsc)}${(COMPLEMENTOS[a.complemento] || COMPLEMENTOS.ninguno)(cComp)}</g>`;
    return s + "</g></svg>";
  }

  global.AVATAR = { PARTES, PIELES, COLORES_PELO, COLORES_OJOS, COLORES_ROPA, INICIAL, dibujar, oscuro, claro };
})(window);
