// =====================================================================
//  NO MIRES ATRÁS — js/props.js
//  Muebles y objetos procedurales hechos con cajas, cilindros y esferas.
//  Cada constructor devuelve un THREE.Group con origen en el suelo.
//  COLLIDER: [medio ancho X, medio fondo Z] en espacio local (colisión).
//  Los muebles de pasillo (una sola celda de ancho) no llevan colisión:
//  un pasillo de 2 m no da para un mueble y el jugador a la vez.
// =====================================================================
import * as THREE from 'three';

let G = null;
const box = (w, h, d, mat, x = 0, y = 0, z = 0, parent = null) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true; (parent || G).add(m); return m;
};
const cyl = (rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 10, rx = 0, parent = null) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.rotation.x = rx;
  m.castShadow = true; m.receiveShadow = true; (parent || G).add(m); return m;
};
const sph = (r, mat, x = 0, y = 0, z = 0, parent = null, sx = 1, sy = 1, sz = 1) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz);
  m.castShadow = true; m.receiveShadow = true; (parent || G).add(m); return m;
};

export const COLLIDER = {
  bed: [0.58, 1.08], gurney: [0.46, 1.02], table: [0.68, 0.42], desk: [0.84, 0.44], chair: [0.24, 0.24],
  cabinet: [0.53, 0.27], shelf: [0.92, 0.23], crate: [0.37, 0.37], barrel: [0.34, 0.34], tank: [0.94, 0.94],
  washer: [0.42, 0.4], bench: [0.84, 0.24], wheelchair: [0.36, 0.42], lectern: [0.38, 0.32],
};

function build(type, M, o) {
  switch (type) {
    case 'bed':
      box(1.08, 0.3, 2.06, M.wood, 0, 0.3, 0); box(1.1, 0.78, 0.08, M.wood, 0, 0.72, -1.03);
      box(0.98, 0.18, 1.96, M.fabric, 0, 0.54, 0); box(0.98, 0.08, 1.2, M.blanket, o.mess ? 0.08 : 0, 0.66, 0.36);
      box(0.62, 0.12, 0.34, M.fabric, 0, 0.68, -0.74); break;
    case 'gurney':
      box(0.82, 0.07, 1.98, M.metal, 0, 0.68, 0); box(0.76, 0.1, 1.86, M.blanket, 0, 0.76, 0);
      for (const [sx, sz] of [[-0.34, -0.8], [0.34, -0.8], [-0.34, 0.8], [0.34, 0.8]]) { cyl(0.022, 0.022, 0.64, M.metal, sx, 0.36, sz, 8); cyl(0.065, 0.065, 0.05, M.black, sx, 0.06, sz, 8, Math.PI / 2); }
      break;
    case 'table':
      box(1.32, 0.06, 0.8, M.wood, 0, 0.8, 0); for (const [sx, sz] of [[-0.58, -0.32], [0.58, -0.32], [-0.58, 0.32], [0.58, 0.32]]) box(0.07, 0.8, 0.07, M.woodDark, sx, 0.4, sz); break;
    case 'desk':
      box(1.64, 0.06, 0.84, M.wood, 0, 0.8, 0); box(0.06, 0.78, 0.78, M.wood, -0.78, 0.39, 0); box(0.06, 0.78, 0.78, M.wood, 0.78, 0.39, 0);
      box(0.54, 0.24, 0.06, M.woodDark, 0.38, 0.62, 0.4); box(1.5, 0.5, 0.04, M.wood, 0, 0.52, -0.38); break;
    case 'chair':
      box(0.46, 0.06, 0.46, M.wood, 0, 0.46, 0); box(0.46, 0.54, 0.06, M.wood, 0, 0.76, -0.21);
      for (const [sx, sz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) box(0.05, 0.46, 0.05, M.woodDark, sx, 0.23, sz); break;
    case 'cabinet':
      box(1.02, 1.86, 0.46, M.wood, 0, 0.93, 0); box(0.44, 1.6, 0.02, M.woodDark, -0.25, 0.98, 0.235); box(0.44, 1.6, 0.02, M.woodDark, 0.25, 0.98, 0.235);
      sph(0.03, M.brass, -0.06, 1.0, 0.26); sph(0.03, M.brass, 0.06, 1.0, 0.26); break;
    case 'shelf':
      box(1.84, 2.1, 0.06, M.woodDark, 0, 1.05, -0.18); box(1.84, 2.1, 0.04, M.wood, 0, 1.05, 0.18);
      for (let i = 0; i < 5; i++) box(1.8, 0.05, 0.42, M.wood, 0, 0.12 + i * 0.48, 0);
      for (let i = 0; i < 7; i++) box(0.14 + Math.random() * 0.1, 0.3, 0.24, i % 2 ? M.fabric : M.woodDark, -0.75 + i * 0.24, 0.4 + (i % 5) * 0.48, 0); break;
    case 'crate':
      box(0.72, 0.72, 0.72, M.wood, 0, 0.36, 0); box(0.76, 0.07, 0.07, M.woodDark, 0, 0.58, 0.37); box(0.76, 0.07, 0.07, M.woodDark, 0, 0.16, 0.37); break;
    case 'barrel':
      cyl(0.34, 0.34, 0.96, M.metal, 0, 0.48, 0, 12); cyl(0.36, 0.36, 0.06, M.iron, 0, 0.72, 0, 12); cyl(0.36, 0.36, 0.06, M.iron, 0, 0.24, 0, 12); break;
    case 'tank':
      cyl(0.9, 0.9, 2.2, M.metal, 0, 1.1, 0, 14); cyl(0.96, 0.96, 0.12, M.iron, 0, 2.1, 0, 14); cyl(0.1, 0.1, 1.2, M.iron, 0.5, 2.7, 0, 8); break;
    case 'washer':
      box(0.82, 0.92, 0.78, M.pale, 0, 0.46, 0); cyl(0.24, 0.24, 0.05, M.glass, 0, 0.5, 0.4, 14, Math.PI / 2); box(0.7, 0.08, 0.1, M.metal, 0, 0.9, 0.36); break;
    case 'bench':
      box(1.66, 0.07, 0.44, M.wood, 0, 0.46, 0); box(1.66, 0.46, 0.06, M.wood, 0, 0.72, -0.2); for (const sx of [-0.7, 0.7]) box(0.07, 0.46, 0.4, M.iron, sx, 0.23, 0); break;
    case 'wheelchair':
      box(0.5, 0.06, 0.5, M.fabric, 0, 0.5, 0); box(0.5, 0.56, 0.06, M.fabric, 0, 0.8, -0.24);
      for (const sx of [-0.3, 0.3]) { const w = cyl(0.3, 0.3, 0.04, M.black, sx, 0.3, -0.02, 14, 0, null); w.rotation.z = Math.PI / 2; }
      box(0.5, 0.06, 0.06, M.iron, 0, 0.46, 0.25); break;
    case 'lectern':
      box(0.6, 0.08, 0.44, M.wood, 0, 1.02, 0); box(0.5, 0.88, 0.34, M.woodDark, 0, 0.52, 0); box(0.66, 0.06, 0.5, M.wood, 0, 0.04, 0); box(0.56, 0.05, 0.06, M.wood, 0, 1.1, -0.2); break;
    case 'ivstand':
      cyl(0.025, 0.025, 1.7, M.metal, 0, 0.85, 0, 6); cyl(0.2, 0.22, 0.05, M.iron, 0, 0.03, 0, 10); box(0.36, 0.03, 0.03, M.metal, 0.12, 1.68, 0); box(0.16, 0.26, 0.04, M.pale, 0.26, 1.52, 0); break;
    case 'fusebox':
      box(0.9, 0.7, 0.2, M.metal, 0, 1.45, 0); box(0.78, 0.6, 0.02, M.dark, 0, 1.45, 0.11);
      for (let i = 0; i < 3; i++) cyl(0.06, 0.06, 0.14, M.brass, -0.24 + i * 0.24, 1.45, 0.14, 10, Math.PI / 2); box(0.06, 0.2, 0.08, M.iron, 0.46, 1.45, 0.06); break;
    case 'candles':
      for (let i = 0; i < 5; i++) { const h = 0.16 + Math.random() * 0.26; const px = (Math.random() - 0.5) * 0.5, pz = (Math.random() - 0.5) * 0.5; cyl(0.035, 0.04, h, M.wax, px, h / 2, pz, 8); sph(0.028, M.flame, px, h + 0.04, pz, null, 1, 1.7, 1); }
      break;
    case 'teddy':
      sph(0.17, M.teddy, 0, 0.2, 0); sph(0.13, M.teddy, 0, 0.42, 0.02); sph(0.055, M.teddy, -0.11, 0.54, 0); sph(0.055, M.teddyLight, 0.09, 0.5, 0.02);
      sph(0.045, M.teddyLight, 0, 0.4, 0.14); sph(0.07, M.teddy, -0.17, 0.22, 0.06, null, 1, 1.4, 1); sph(0.07, M.teddy, 0.17, 0.22, 0.06, null, 1, 1.4, 1); break;
    case 'mirrorBig': {
      box(3.4, 2.5, 0.1, M.wood, 0, 1.75, 0);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(3.16, 2.26), M.mirror); p.position.set(0, 1.75, 0.056); p.receiveShadow = true; G.add(p);
      break; }
    case 'stairs':
      for (let i = 0; i < 5; i++) box(1.7, 0.18, 0.34, M.metal, 0, 0.09 + i * 0.18, -i * 0.34);
      box(1.7, 0.04, 0.04, M.metal, 0, 1.5, -0.5); box(2.0, 2.4, 0.08, M.black, 0, 1.2, -1.85); break;
    case 'gate': {
      const g = new THREE.Group(); G.add(g);
      for (let i = 0; i < 13; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.7, 0.07), M.metal); b.position.set(0, 1.35, -2.1 + i * 0.35); b.castShadow = true; g.add(b); }
      for (const y of [0.4, 1.4, 2.5]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 4.4), M.metal); b.position.set(0, y, 0); g.add(b); }
      for (const zz of [-2.3, 2.3]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.0, 0.3), M.iron); p.position.set(0, 1.5, zz); p.castShadow = true; g.add(p); }
      break; }
    case 'building':
      box(5, 7.2, 2, M.wall, 0, 3.6, 0); box(5.4, 0.3, 2.4, M.dark, 0, 7.3, 0);
      box(1.5, 2.5, 0.08, M.black, 0, 1.25, 1.02); box(0.9, 0.9, 0.06, M.glass, -1.6, 3.4, 1.02); box(0.9, 0.9, 0.06, M.glass, 1.6, 3.4, 1.02); box(1.2, 0.6, 0.1, M.dark, 0, 4.6, 1.04); break;
    case 'child':
      box(0.3, 0.62, 0.2, M.child, 0, 0.62, 0); box(0.22, 0.2, 0.2, M.child, 0, 1.05, 0); sph(0.15, M.child, 0, 1.18, 0);
      box(0.14, 0.55, 0.16, M.child, -0.22, 0.7, 0.06); box(0.14, 0.55, 0.16, M.child, 0.22, 0.7, 0.06); box(0.14, 0.42, 0.16, M.child, -0.09, 0.21, 0); box(0.14, 0.42, 0.16, M.child, 0.09, 0.21, 0); sph(0.17, M.teddy, 0.3, 0.48, 0.16); break;
    case 'daniel':
      box(0.42, 0.78, 0.26, M.dark, 0, 1.16, 0); box(0.3, 0.26, 0.3, M.dark, 0, 1.66, 0); sph(0.13, M.dark, 0, 1.68, 0);
      box(0.14, 0.8, 0.16, M.dark, -0.29, 1.14, 0); box(0.14, 0.8, 0.16, M.dark, 0.29, 1.14, 0); box(0.17, 0.78, 0.2, M.dark, -0.11, 0.39, 0); box(0.17, 0.78, 0.2, M.dark, 0.11, 0.39, 0); break;
    case 'sun':
      sph(1.5, new THREE.MeshBasicMaterial({ color: 0xffc078, fog: false }), 0, 0, 0); break;
    case 'drawing':
      box(o.w || 0.9, o.h || 0.7, 0.03, M.paper, 0, 0, 0); break;
    default:
      box(0.5, 0.5, 0.5, M.dark, 0, 0.25, 0);
  }
}

/** Construye un mueble en la escena (coordenadas de mundo) y devuelve el grupo. */
export function addProp(zone, type, x, z, rot = 0, opts = {}, y = 0) {
  G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = rot;
  build(type, zone.M, opts);
  zone.group.add(G);
  return G;
}

/** Añade el colisionador de un mueble (en mundo) a la zona. */
export function addCollider(zone, type, x, z, rot, roomId = null) {
  const col = COLLIDER[type]; if (!col) return;
  if (!roomId) {
    // Los muebles colocados en un pasillo de una sola celda no bloquean (el pasillo mide 2 m).
    const c = zone.cellOf(x, z);
    if (zone.isFloor(c.cx, c.cz)) {
      const runX = zone.isFloor(c.cx - 1, c.cz) && zone.isFloor(c.cx + 1, c.cz);
      const runZ = zone.isFloor(c.cx, c.cz - 1) && zone.isFloor(c.cx, c.cz + 1);
      if (runX !== runZ) return;
    }
  }
  const quarter = Math.abs(Math.sin(rot)) > 0.7;
  const hx = quarter ? col[1] : col[0], hz = quarter ? col[0] : col[1];
  zone.blockers.push({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, room: roomId });
}
