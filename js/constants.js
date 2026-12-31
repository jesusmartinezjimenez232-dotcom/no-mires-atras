// =====================================================================
//  NO MIRES ATRÁS — js/constants.js
//  Constantes compartidas: medidas, velocidades, objetos, dificultad, opciones.
// =====================================================================

// Medidas del mundo (1 celda = 2 m)
export const CELL = 2;
export const WALL_H = 3.0;
export const DOOR_H = 2.3;
export const EYE = 1.62;          // altura de los ojos

export const WALK = 3.1;          // m/s andando
export const RUN = 5.0;           // m/s corriendo

export const PR = 0.28;           // radio del jugador

// Claves de localStorage
export const SAVE_KEY = 'nma_save_v2';
export const OPTS_KEY = 'nma_opts_v2';
export const ENDINGS_KEY = 'nma_endings_v2';

// Orientaciones (el jugador mira hacia -Z cuando yaw = 0)
export const YAW = { N: 0, W: Math.PI / 2, S: Math.PI, E: -Math.PI / 2 };

// Códigos de los puzles
export const CODES = { farmacia: '0312', ruedas: '471' };

// Objetos del inventario
export const ITEMS = {
  pila: { name: 'Pila de linterna', desc: 'Recarga la linterna. Pulsa R (o «Usar») para cambiarla.' },
  fusible: { name: 'Fusible', desc: 'Uno de los tres fusibles del sótano. Van en la caja de la sala de calderas.' },
  llave_este: { name: 'Llave del ala este', desc: 'Llave de hierro, fría. Abre la puerta del ala este y el almacén del pasillo.' },
  llave_sotano: { name: 'Llave del sótano', desc: 'Etiqueta de cartón: «Sótano — sólo personal».' },
  llave_prohibida: { name: 'Llave del ala prohibida', desc: 'Llave dorada. Alguien la guardó en el Archivo, entre los informes que no debían leerse.' },
  osito: { name: 'Osito de Iván', desc: 'Le falta una oreja. Lo estrujó una noche de marzo, hace mucho tiempo.' },
};

// Dificultades: velocidad del enemigo, gasto de batería y alcance de la persecución
export const DIFF = {
  facil: { label: 'Fácil', enemy: 2.4, drain: 0.45, desc: 'La entidad tarda en alcanzarte.' },
  normal: { label: 'Normal', enemy: 3.2, drain: 0.8, desc: 'Equilibrado.' },
  dificil: { label: 'Difícil', enemy: 3.9, drain: 1.1, desc: 'Corre. De verdad.' },
};

// Opciones por defecto
export const DEFAULT_OPTS = { master: 0.8, music: 0.65, sfx: 0.9, sens: 1, quality: 'media', difficulty: 'normal', fullscreen: false };

// Calidad gráfica: sombras, postprocesado, resolución y tamaño de sombra
export const QUALITY = {
  baja: { shadows: false, post: false, pr: 0.85, shadowSize: 512 },
  media: { shadows: true, post: true, pr: 1.2, shadowSize: 1024 },
  alta: { shadows: true, post: true, pr: 1.75, shadowSize: 2048 },
};
