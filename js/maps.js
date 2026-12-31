// =====================================================================
//  NO MIRES ATRÁS — js/maps.js
//  Datos de las seis zonas. Un carácter = una celda de 2 m.
//  Coordenadas de contenido en «unidades de celda»: el entero x es el
//  centro de la columna x (mundo = (x + 0.5) * 2). Una celda de índice c
//  ocupa, en esas unidades, el intervalo [c - 0.5, c + 0.5].
//  Puertas: {id, x, z, dir:'x'|'z', name, kind:'key'|'code'|'wheels'|'power', key, code}
//    dir 'x' -> entre (x,z) y (x+1,z);  dir 'z' -> entre (x,z) y (x,z+1)
//  Luces: {x,z,int,dist,color?,flicker?,power?}  (power: solo con corriente)
//  Props: {t,x,z,rot?,y?}  Notas: {doc,x,z,y?}  Objetos: {id,type,x,z,y?}
// =====================================================================
import { YAW } from './constants.js';
const E = YAW.E;
const WARM = 0xffd2a0; // color cálido por defecto de las bombillas

export const ZONES = [
  // ===================================================================
  //  ZONA 1 — PASILLO PRINCIPAL
  // ===================================================================
  {
    id: 'z1', name: 'Pasillo principal', chapter: 'I', subtitle: 'Residencia Vallehondo · ala este',
    rows: [
      '####################',
      '###.......#.....####',
      '####.#######.#######',
      '####.#######.#######',
      '#...................#',
      '#####.#######.######',
      '#####.#######.######',
      '###......##......###',
      '####################',
    ],
    spawn: { x: 1, z: 4, yaw: E },
    ambient: 0x8fa9b8, ambientI: 0.5, fogColor: 0x05090b, fogI: 0.05, audio: 'z1',
    doors: [
      { id: 'almacen', x: 13, z: 4, dir: 'z', name: 'Almacén', kind: 'key', key: 'este' },
      { id: 'salida', x: 18, z: 4, dir: 'x', name: 'Puerta del ala este', kind: 'key', key: 'este' },
    ],
    lights: [
      { x: 4, z: 4, int: 9, dist: 8, flicker: 0.1 }, { x: 9.5, z: 4, int: 8, dist: 8, flicker: 0.5, color: 0xffc890 },
      { x: 15, z: 4, int: 9, dist: 8, flicker: 0.12 },
      { x: 5, z: 2, int: 5, dist: 6, flicker: 0.15 }, { x: 13, z: 2, int: 5, dist: 6, flicker: 0.25 },
      { x: 5, z: 6, int: 4, dist: 6, flicker: 0.35 }, { x: 14, z: 6, int: 5, dist: 6 },
    ],
    props: [
      { t: 'desk', x: 5, z: 2, rot: 0 }, { t: 'chair', x: 5, z: 2.8, rot: Math.PI }, { t: 'cabinet', x: 3.4, z: 1.28, rot: 0 },
      { t: 'gurney', x: 12.5, z: 2, rot: 0 }, { t: 'cabinet', x: 14.5, z: 1.28, rot: 0 }, { t: 'ivstand', x: 13.4, z: 1.5 },
      { t: 'bed', x: 4, z: 6, rot: 0 }, { t: 'table', x: 6.6, z: 6, rot: 0 }, { t: 'chair', x: 6.6, z: 6.75, rot: 0 }, { t: 'shelf', x: 6.2, z: 7.28, rot: 0 },
      { t: 'shelf', x: 13.55, z: 5.28, rot: 0 }, { t: 'shelf', x: 15.45, z: 5.28, rot: 0 }, { t: 'crate', x: 12.1, z: 5.5, rot: 0.2 }, { t: 'crate', x: 12.1, z: 6.55, rot: -0.1 }, { t: 'barrel', x: 15.9, z: 6.5 },
      { t: 'bench', x: 8.2, z: 4.2, rot: 0 }, { t: 'wheelchair', x: 10.8, z: 4.2, rot: 0.3 }, { t: 'crate', x: 15.6, z: 4.1, rot: 0.1 },
    ],
    notes: [
      { doc: 'd01', x: 5, z: 2, y: 0.86 }, { doc: 'd02', x: 12.5, z: 2.55, y: 0.84 }, { doc: 'd03', x: 6.6, z: 6, y: 0.86 },
    ],
    items: [
      { id: 'p_adm', type: 'pila', x: 5.55, z: 2, y: 0.88 }, { id: 'p_curas', type: 'pila', x: 14.5, z: 1.28, y: 1.92 },
      { id: 'llave_este', type: 'llave_este', x: 6.2, z: 6.05, y: 0.875 }, { id: 'p_hab3', type: 'pila', x: 7.6, z: 5.5 },
      { id: 'p_alm1', type: 'pila', x: 14.2, z: 6.6 }, { id: 'p_alm2', type: 'pila', x: 13.2, z: 6.75 },
    ],
    specials: [],
    triggers: [
      { x0: 19, x1: 19, z0: 4, z1: 4, to: 'z2', text: 'Cruzas la puerta del ala este. El aire huele a polvo y a algo más.' },
    ],
  },

  // ===================================================================
  //  ZONA 2 — ALA DE HABITACIONES
  // ===================================================================
  {
    id: 'z2', name: 'Ala de habitaciones', chapter: 'II', subtitle: 'Habitaciones 41, 42 y 43 · Farmacia',
    rows: [
      '######################',
      '###......##......#####',
      '###......##......#####',
      '###......##......#####',
      '####.#######.#########',
      '#....................#',
      '####.#######.#########',
      '###......##......#####',
      '###......##......#####',
      '###......##......#####',
      '######################',
    ],
    spawn: { x: 1, z: 5, yaw: E },
    ambient: 0x8fa9b8, ambientI: 0.42, fogColor: 0x05090b, fogI: 0.05, audio: 'z2',
    doors: [
      { id: 'hab41', x: 4, z: 4, dir: 'z', name: 'Habitación 41' },
      { id: 'hab42', x: 12, z: 4, dir: 'z', name: 'Habitación 42' },
      { id: 'hab43', x: 4, z: 5, dir: 'z', name: 'Habitación 43' },
      { id: 'farmacia', x: 12, z: 5, dir: 'z', name: 'Farmacia', kind: 'code', code: '0312' },
      { id: 'sotano', x: 19, z: 5, dir: 'x', name: 'Escalera del sótano', kind: 'key', key: 'sotano' },
    ],
    lights: [
      { x: 5, z: 5, int: 9, dist: 8, flicker: 0.2 }, { x: 10, z: 5, int: 8, dist: 8, flicker: 0.5 }, { x: 15, z: 5, int: 9, dist: 8 }, { x: 18.4, z: 5, int: 7, dist: 7, flicker: 0.35 },
      { x: 6, z: 2, int: 5, dist: 6, flicker: 0.2 }, { x: 14, z: 2, int: 5, dist: 6, flicker: 0.3 },
      { x: 6, z: 8, int: 4, dist: 6, flicker: 0.4 }, { x: 14, z: 8, int: 4, dist: 6, flicker: 0.55 },
    ],
    props: [
      { t: 'bed', x: 4.2, z: 2, rot: 0 }, { t: 'table', x: 6.7, z: 2.15, rot: 0 }, { t: 'chair', x: 6.7, z: 2.9, rot: 0 }, { t: 'cabinet', x: 7.6, z: 1.28, rot: 0 },
      { t: 'bed', x: 12.2, z: 2, rot: 0 }, { t: 'table', x: 14.7, z: 2.15, rot: 0 }, { t: 'chair', x: 14.7, z: 2.9, rot: 0 }, { t: 'shelf', x: 15.3, z: 1.28, rot: 0 },
      { t: 'bed', x: 4.2, z: 8, rot: 0, mess: true }, { t: 'table', x: 6.7, z: 8.15, rot: 0 }, { t: 'chair', x: 6.7, z: 8.9, rot: 0.4 }, { t: 'shelf', x: 6.4, z: 9.28, rot: 0 },
      { t: 'cabinet', x: 13.4, z: 7.3, rot: 0 }, { t: 'cabinet', x: 14.5, z: 7.3, rot: 0 }, { t: 'cabinet', x: 15.6, z: 7.3, rot: 0 }, { t: 'shelf', x: 12.3, z: 9.28, rot: 0 }, { t: 'table', x: 14.9, z: 8.7, rot: 0 },
      { t: 'wheelchair', x: 7.4, z: 5.2, rot: 0.3 }, { t: 'bench', x: 10.4, z: 5.22, rot: 0 }, { t: 'crate', x: 15.5, z: 5.14, rot: 0.2 },
    ],
    notes: [
      { doc: 'd04', x: 6.7, z: 2.15, y: 0.86 }, { doc: 'd05', x: 14.7, z: 2.15, y: 0.86 }, { doc: 'd08', x: 12.45, z: 2.6, y: 0.73 },
      { doc: 'd06', x: 6.7, z: 8.15, y: 0.86 }, { doc: 'd07', x: 13.4, z: 7.3, y: 1.9 },
    ],
    items: [
      { id: 'p_hab41', type: 'pila', x: 3.5, z: 2.7 }, { id: 'p_hab42', type: 'pila', x: 13.2, z: 2.6 }, { id: 'p_hab43', type: 'pila', x: 7.5, z: 7.35 },
      { id: 'f_piso', type: 'fusible', x: 9.2, z: 5.15 }, { id: 'f_hab43', type: 'fusible', x: 4.5, z: 8.4, y: 0.74 }, { id: 'f_farmacia', type: 'fusible', x: 14.5, z: 7.3, y: 1.92 },
      { id: 'llave_sotano', type: 'llave_sotano', x: 15.6, z: 7.3, y: 1.93 },
      { id: 'p_pasillo1', type: 'pila', x: 17.5, z: 5.2 }, { id: 'p_pasillo2', type: 'pila', x: 2.6, z: 5.2 },
    ],
    specials: [],
    triggers: [
      { x0: 20, x1: 20, z0: 5, z1: 5, to: 'z3', text: 'Bajas al sótano. La puerta se cierra a tu espalda.' },
    ],
  },

  // ===================================================================
  //  ZONA 3 — SÓTANO
  // ===================================================================
  {
    id: 'z3', name: 'Sótano', chapter: 'III', subtitle: 'Lavandería · Calderas · Depósito · Archivo',
    rows: [
      '########################',
      '########################',
      '#.....................##',
      '####.#######.####.##..##',
      '##.....###.....#...#..##',
      '##.....###.....#...#..##',
      '##.....###.....#...#..##',
      '####################..##',
      '############..........##',
      '###########...........##',
      '########################',
    ],
    spawn: { x: 1, z: 2, yaw: E },
    ambient: 0x7d97a4, ambientI: 0.2, fogColor: 0x03060a, fogI: 0.075, audio: 'z3',
    doors: [
      { id: 'lav', x: 4, z: 3, dir: 'z', name: 'Lavandería' },
      { id: 'caldera', x: 12, z: 3, dir: 'z', name: 'Sala de calderas' },
      { id: 'deposito', x: 17, z: 3, dir: 'z', name: 'Depósito' },
      { id: 'archivo', x: 20, z: 7, dir: 'z', name: 'Archivo', kind: 'power' },
      { id: 'salida', x: 11, z: 9, dir: 'x', name: 'Escalera del ala prohibida', kind: 'key', key: 'prohibida' },
    ],
    lights: [
      { x: 12, z: 4.45, int: 4, dist: 6, color: 0xff4a30, flicker: 0.55 },
      { x: 5, z: 2, int: 8, dist: 8, power: true, flicker: 0.4 }, { x: 13, z: 2, int: 8, dist: 8, power: true, flicker: 0.15 }, { x: 21, z: 5, int: 7, dist: 8, power: true, flicker: 0.35 },
      { x: 20, z: 8.6, int: 8, dist: 8, power: true }, { x: 15.5, z: 9.35, int: 6, dist: 7, power: true, flicker: 0.25 },
      { x: 4, z: 5.6, int: 5, dist: 6, power: true, flicker: 0.25 }, { x: 12, z: 5.6, int: 4, dist: 6, power: true, flicker: 0.5 }, { x: 17.2, z: 5.2, int: 5, dist: 6, power: true, flicker: 0.3 },
    ],
    props: [
      // Lavandería
      { t: 'washer', x: 2.6, z: 4.35, rot: 0 }, { t: 'washer', x: 3.5, z: 4.35, rot: 0 }, { t: 'washer', x: 6.2, z: 6.0, rot: Math.PI }, { t: 'table', x: 3.2, z: 5.7, rot: 0 }, { t: 'shelf', x: 5.6, z: 4.3, rot: 0 },
      // Calderas
      { t: 'tank', x: 10.7, z: 5.05, rot: 0 }, { t: 'tank', x: 13.5, z: 4.95, rot: 0 }, { t: 'barrel', x: 11.4, z: 6.05 }, { t: 'crate', x: 13.7, z: 5.95, rot: 0.15 },
      // Depósito
      { t: 'shelf', x: 15.95, z: 4.28, rot: 0 }, { t: 'crate', x: 18.05, z: 4.3, rot: 0.1 }, { t: 'crate', x: 15.95, z: 5.6, rot: 0.1 }, { t: 'barrel', x: 18.08, z: 5.65 },
      // Archivo
      { t: 'shelf', x: 13, z: 8.27, rot: 0 }, { t: 'shelf', x: 15, z: 8.27, rot: 0 }, { t: 'shelf', x: 17, z: 8.27, rot: 0 }, { t: 'desk', x: 15.5, z: 9.2, rot: 0 }, { t: 'chair', x: 15.5, z: 8.6, rot: 0 }, { t: 'crate', x: 13.3, z: 9.4, rot: 0.2 },
      // Rellano de la escalera
      { t: 'stairs', x: 11, z: 9.35, rot: 0 },
      // Pasillo (dos metros de ancho: los muebles van arrimados a la pared)
      { t: 'crate', x: 6.2, z: 2.12, rot: 0.15 }, { t: 'barrel', x: 14.5, z: 2.12 }, { t: 'crate', x: 5.0, z: 2.12, rot: 0.1 },
      { t: 'crate', x: 19.92, z: 4.5, rot: 0.1 }, { t: 'barrel', x: 21.1, z: 6.2 },
    ],
    notes: [
      { doc: 'd09', x: 3.2, z: 5.7, y: 0.86 }, { doc: 'd10', x: 15.95, z: 5.6, y: 0.77 }, { doc: 'd11', x: 15.5, z: 9.2, y: 0.86 },
    ],
    items: [
      { id: 'p_lav1', type: 'pila', x: 5.6, z: 5.4 }, { id: 'p_lav2', type: 'pila', x: 6.4, z: 6.7 },
      { id: 'f_lav1', type: 'fusible', x: 3.2, z: 5.7, y: 0.88 }, { id: 'f_lav2', type: 'fusible', x: 6.0, z: 5.05 },
      { id: 'f_cal1', type: 'fusible', x: 12.0, z: 6.2 },
      { id: 'p_cal1', type: 'pila', x: 13.9, z: 5.7 }, { id: 'p_cal2', type: 'pila', x: 10.4, z: 6.5 },
      { id: 'f_dep1', type: 'fusible', x: 17.1, z: 5.05 }, { id: 'f_dep2', type: 'fusible', x: 17.6, z: 6.15 }, { id: 'p_dep1', type: 'pila', x: 18.1, z: 5.05 },
      { id: 'llave_prohibida', type: 'llave_prohibida', x: 16.2, z: 9.2, y: 0.875 },
      { id: 'p_ar1', type: 'pila', x: 19.5, z: 9.35 }, { id: 'p_ar2', type: 'pila', x: 12.4, z: 9.5 },
      { id: 'p_pas1', type: 'pila', x: 3.4, z: 2.15 }, { id: 'p_pas2', type: 'pila', x: 21.2, z: 8.2 },
    ],
    specials: [ { t: 'fusebox', x: 12, z: 4.12, y: 1.45 } ],
    triggers: [
      { x0: 11, x1: 11, z0: 9, z1: 9, to: 'z4', text: 'Subes la escalera. El aire se vuelve más frío.' },
    ],
  },

  // ===================================================================
  //  ZONA 4 — ALA PROHIBIDA (habitaciones que cambian)
  // ===================================================================
  {
    id: 'z4', name: 'Ala prohibida', chapter: 'IV', subtitle: 'Aula infantil · Enfermería · Despacho',
    rows: [
      '######################',
      '##.....##....#.....###',
      '##.....##....#.....###',
      '####.#####.#####.###..',
      '#.....................#',
      '####.#####.#####.###..',
      '######################',
    ],
    spawn: { x: 1, z: 4, yaw: E },
    ambient: 0x8fa9b8, ambientI: 0.32, fogColor: 0x060a0c, fogI: 0.062, audio: 'z4',
    doors: [
      { id: 'aula', x: 4, z: 3, dir: 'z', name: 'Aula infantil' },
      { id: 'enf', x: 10, z: 3, dir: 'z', name: 'Enfermería infantil' },
      { id: 'desp', x: 16, z: 3, dir: 'z', name: 'Despacho del director' },
      { id: 'ruedas', x: 19, z: 4, dir: 'x', name: 'Sala de espejos', kind: 'wheels', code: '471' },
    ],
    lights: [
      { x: 4, z: 4, int: 9, dist: 8, flicker: 0.2 }, { x: 9, z: 4, int: 8, dist: 8, flicker: 0.5 }, { x: 14, z: 4, int: 9, dist: 8, flicker: 0.15 }, { x: 18.2, z: 4, int: 7, dist: 8, flicker: 0.4 },
      { x: 4, z: 2, int: 5, dist: 6, flicker: 0.25 }, { x: 10.5, z: 2, int: 5, dist: 6, flicker: 0.3 }, { x: 16, z: 2, int: 5, dist: 6, flicker: 0.2 },
      { x: 20.6, z: 4.6, int: 6, dist: 7, flicker: 0.35 },
    ],
    props: [
      { t: 'bench', x: 6.5, z: 4.2, rot: 0 }, { t: 'wheelchair', x: 9.2, z: 4.22, rot: 0.25 }, { t: 'crate', x: 12.4, z: 4.12, rot: 0.1 }, { t: 'barrel', x: 13.3, z: 4.14 },
      { t: 'stairs', x: 20.5, z: 3.35, rot: 0 },
    ],
    notes: [],
    items: [
      { id: 'p_z4_1', type: 'pila', x: 5.3, z: 4.15 }, { id: 'p_z4_2', type: 'pila', x: 11.4, z: 4.15 }, { id: 'p_z4_3', type: 'pila', x: 17.2, z: 4.15 }, { id: 'p_z4_4', type: 'pila', x: 20.4, z: 5.4 },
    ],
    specials: [],
    triggers: [
      { x0: 21, x1: 21, z0: 3, z1: 5, to: 'z5', text: 'Bajas hacia la Sala de espejos. La puerta de arriba se cierra de golpe.' },
    ],
    rooms: [
      {
        id: 'aula', flag: 'z4_chg_aula', rect: { x0: 2, x1: 6, z0: 1, z1: 3 },
        base: {
          props: [ { t: 'table', x: 4, z: 2, rot: 0 }, { t: 'chair', x: 3.25, z: 2, rot: 1.1 }, { t: 'chair', x: 4.75, z: 2.15, rot: -0.5 }, { t: 'shelf', x: 5.5, z: 1.28, rot: 0 } ],
          notes: [ { doc: 'd12', x: 4, z: 2.2, y: 0.86 } ], items: [],
        },
        changed: {
          props: [ { t: 'table', x: 5, z: 2.3, rot: 0.35 }, { t: 'chair', x: 5.7, z: 2.6, rot: -0.6 }, { t: 'chair', x: 4.4, z: 2.95, rot: 0.4 }, { t: 'shelf', x: 2.7, z: 2.2, rot: Math.PI / 2 } ],
          notes: [ { doc: 'd15', x: 5, z: 2.3, y: 0.86 } ], items: [ { id: 'osito', type: 'osito', x: 3.4, z: 2.3 } ],
        },
        say: 'El aula no está como la dejaste. En el rincón, un osito de trapo te mira.',
      },
      {
        id: 'enf', flag: 'z4_chg_enf', rect: { x0: 9, x1: 12, z0: 1, z1: 3 },
        base: {
          props: [ { t: 'gurney', x: 10.2, z: 2, rot: 0 }, { t: 'cabinet', x: 11.7, z: 1.28, rot: 0 }, { t: 'chair', x: 9.4, z: 2.55, rot: 0.7 } ],
          notes: [ { doc: 'd13', x: 10.2, z: 2.55, y: 0.84 } ], items: [ { id: 'p_z4_enf', type: 'pila', x: 11.7, z: 1.28, y: 1.92 } ],
        },
        changed: {
          props: [ { t: 'gurney', x: 11.35, z: 2.2, rot: 0.12 }, { t: 'table', x: 9.7, z: 2.25, rot: 0 }, { t: 'cabinet', x: 10.4, z: 1.28, rot: 0 } ],
          notes: [ { doc: 'd16', x: 9.7, z: 2.25, y: 0.86 } ], items: [ { id: 'p_z4_enf2', type: 'pila', x: 11.8, z: 3.05 } ],
        },
        say: 'La camilla está arrimada a la pared contraria. La enfermería huele a yodo y a lluvia.',
      },
      {
        id: 'desp', flag: 'z4_chg_desp', rect: { x0: 14, x1: 18, z0: 1, z1: 3 },
        base: {
          props: [ { t: 'desk', x: 16.1, z: 1.58, rot: 0 }, { t: 'chair', x: 16.1, z: 2.28, rot: Math.PI }, { t: 'shelf', x: 13.8, z: 2.2, rot: Math.PI / 2 }, { t: 'cabinet', x: 17.9, z: 1.28, rot: 0 } ],
          notes: [ { doc: 'd14', x: 16.1, z: 1.58, y: 0.86 } ], items: [],
        },
        changed: {
          props: [ { t: 'desk', x: 16.5, z: 2.2, rot: 0.2 }, { t: 'chair', x: 15.6, z: 2.65, rot: 0.9 }, { t: 'shelf', x: 13.8, z: 2.2, rot: Math.PI / 2 }, { t: 'cabinet', x: 17.9, z: 1.28, rot: 0 }, { t: 'crate', x: 14.6, z: 2.7, rot: 0.2 } ],
          notes: [ { doc: 'd17', x: 16.5, z: 2.2, y: 0.86 } ], items: [ { id: 'p_z4_desp2', type: 'pila', x: 17.6, z: 2.75 } ],
        },
        say: 'El escritorio está girado hacia la ventana. Sobre él, un marco boca abajo y un cenicero lleno.',
      },
    ],
  },

  // ===================================================================
  //  ZONA 5 — LA VERDAD (Sala de espejos)
  // ===================================================================
  {
    id: 'z5', name: 'La verdad', chapter: 'V', subtitle: 'Sala de espejos',
    rows: [
      '##################',
      '##################',
      '####..........####',
      '####..........####',
      '####..........####',
      '#.............####',
      '####..........####',
      '####..........####',
      '##################',
    ],
    spawn: { x: 1, z: 5, yaw: E },
    ambient: 0x8fa0b8, ambientI: 0.28, fogColor: 0x07060b, fogI: 0.058, audio: 'z5',
    doors: [ { id: 'entrada', x: 3, z: 5, dir: 'x', name: 'Sala de espejos' } ],
    lights: [
      { x: 8, z: 4.6, int: 3, dist: 9, flicker: 0.25, color: 0xffcf9a },
      { x: 4.3, z: 2.3, int: 5, dist: 6, flicker: 0.4, color: 0xffb066 }, { x: 4.3, z: 7.7, int: 5, dist: 6, flicker: 0.4, color: 0xffb066 },
      { x: 13.4, z: 2.3, int: 6, dist: 7, flicker: 0.45, color: 0xffb066 }, { x: 13.4, z: 7.7, int: 6, dist: 7, flicker: 0.45, color: 0xffb066 },
      { x: 10, z: 6.5, int: 3, dist: 5, flicker: 0.3, color: 0xffc080 },
    ],
    props: [
      { t: 'mirrorBig', x: 13.84, z: 5, rot: -Math.PI / 2 },
      { t: 'chair', x: 5, z: 3, rot: -Math.PI / 2 }, { t: 'chair', x: 5, z: 5, rot: -Math.PI / 2 }, { t: 'chair', x: 5, z: 7, rot: -Math.PI / 2 },
      { t: 'chair', x: 7, z: 3, rot: -Math.PI / 2 }, { t: 'chair', x: 7, z: 5, rot: -Math.PI / 2 }, { t: 'chair', x: 7, z: 7, rot: -Math.PI / 2 },
      { t: 'chair', x: 9, z: 3, rot: -Math.PI / 2 }, { t: 'chair', x: 9, z: 5, rot: -Math.PI / 2 },
      { t: 'lectern', x: 10, z: 6.5, rot: 0.5 },
      { t: 'candles', x: 4.3, z: 2.3, y: 0.02 }, { t: 'candles', x: 4.3, z: 7.7, y: 0.02 }, { t: 'candles', x: 13.3, z: 2.3, y: 0.02 }, { t: 'candles', x: 13.3, z: 7.7, y: 0.02 },
    ],
    notes: [ { doc: 'd18', x: 10, z: 6.5, y: 1.2 } ],
    items: [],
    specials: [ { t: 'espejo', x: 13.6, z: 5, y: 1.5, radius: 3.6 } ],
    triggers: [],
  },

  // ===================================================================
  //  ZONA 6 — DESENLACE (patio al amanecer, cinemática)
  // ===================================================================
  {
    id: 'z6', name: 'Desenlace', chapter: 'VI', subtitle: 'Patio de la Residencia Vallehondo · 06:12',
    rows: [
      '####################',
      '####################',
      '####################',
      '########.....#######',
      '########.....#######',
      '#..................#',
      '#..................#',
      '####################',
    ],
    spawn: { x: 2, z: 5.6, yaw: E },
    ambient: 0x9aa3c0, ambientI: 0.62, fogColor: 0x5a4a5e, fogI: 0.022, audio: 'z6',
    doors: [],
    lights: [ { x: 18.4, z: 5.5, int: 16, dist: 16, color: 0xffa860, flicker: 0.05 }, { x: 8.5, z: 5.9, int: 8, dist: 12, color: 0xffc890 } ],
    props: [], notes: [], items: [],
    specials: [
      { t: 'gate', x: 18.0, z: 5.5 }, { t: 'building', x: 10.5, z: 4.0 }, { t: 'child', x: 10.5, z: 5.6 },
      { t: 'daniel', x: 4.5, z: 5.9 }, { t: 'sun', x: 19.4, z: 5.5, y: 2.6 },
    ],
    triggers: [],
  },
];

export const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z]));
export const ZONE_ORDER = ZONES.map((z) => z.id);
export { WARM };
