// =====================================================================
//  NO MIRES ATRÁS — js/world.js
//  Construye las seis zonas a partir de los datos de maps.js:
//  suelos, techos, muros (InstancedMesh), puertas animadas con colisión,
//  luces con parpadeo, muebles, notas, objetos y elementos especiales.
// =====================================================================
import * as THREE from 'three';
import { CELL, WALL_H, DOOR_H } from './constants.js';
import { ZONES } from './maps.js';
import { createMaterials } from './textures.js';
import { addProp, addCollider, COLLIDER } from './props.js';
import { DOC_BY_ID } from './docs.js';
import { ITEMS } from './constants.js';

const OPEN_ANGLE = 1.75;

// ---------------------------------------------------------------------
//  Puerta
// ---------------------------------------------------------------------
export class Door {
  constructor(zone, def) {
    this.zone = zone; this.id = def.id; this.name = def.name || 'Puerta';
    this.kind = def.kind || 'normal'; this.key = def.key || null; this.code = def.code || null;
    this.locked = this.kind !== 'normal';
    this.state = 'closed'; this.angle = 0; this.target = 0; this.openDir = 1;
    this.horizontal = def.dir === 'z'; // dir 'z' -> la hoja corre a lo largo de X
    const c = this.horizontal ? { x: zone.wx(def.x), z: zone.wz(def.z + 1) } : { x: zone.wx(def.x + 1), z: zone.wz(def.z) };
    this.cx = c.x; this.cz = c.z;
    this.center = new THREE.Vector3(c.x, DOOR_H / 2, c.z);
    if (this.horizontal) this.rect = { x0: c.x - 1.0, x1: c.x + 1.0, z0: c.z - 0.14, z1: c.z + 0.14 };
    else this.rect = { x0: c.x - 0.14, x1: c.x + 0.14, z0: c.z - 1.0, z1: c.z + 1.0 };

    const M = zone.M;
    const g = new THREE.Group(); g.position.set(c.x, 0, c.z); if (!this.horizontal) g.rotation.y = Math.PI / 2;
    zone.group.add(g); this.group = g;
    // Marco: jambas y dintel
    for (const sx of [-0.93, 0.93]) { const j = new THREE.Mesh(new THREE.BoxGeometry(0.14, DOOR_H, 0.3), M.woodDark); j.position.set(sx, DOOR_H / 2, 0); j.castShadow = true; j.receiveShadow = true; g.add(j); }
    const lin = new THREE.Mesh(new THREE.BoxGeometry(2.0, WALL_H - DOOR_H, 0.3), M.wall); lin.position.set(0, DOOR_H + (WALL_H - DOOR_H) / 2, 0); g.add(lin);
    // Hoja con bisagra
    this.pivot = new THREE.Group(); this.pivot.position.set(-0.86, 0, 0); g.add(this.pivot);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.72, DOOR_H - 0.06, 0.08), M.wood); leaf.position.set(0.86, (DOOR_H - 0.06) / 2, 0); leaf.castShadow = true; leaf.receiveShadow = true; this.pivot.add(leaf);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.22, DOOR_H - 0.7, 0.1), M.woodDark); panel.position.set(0.86, DOOR_H / 2 - 0.02, 0); this.pivot.add(panel);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), this.locked ? M.iron : M.brass); knob.position.set(1.52, 1.02, 0.08); this.pivot.add(knob);
    const knob2 = knob.clone(); knob2.position.z = -0.08; this.pivot.add(knob2); this.knobMat = knob.material;
    if (this.kind === 'wheels') { // ruedas del candado visibles
      for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 12), M.brass); w.rotation.z = Math.PI / 2; w.position.set(0.86, 1.05 + (i - 1) * 0.18, 0.1); this.pivot.add(w); }
    }
  }
  isBlocking() { return this.angle < 1.15; }
  update(dt) {
    const tgt = this.target * OPEN_ANGLE;
    if (Math.abs(this.angle - tgt) > 0.001) {
      const sp = 2.6 * dt; this.angle += Math.max(-sp, Math.min(sp, tgt - this.angle));
      this.pivot.rotation.y = -this.angle;
    }
    if (this.state === 'opening' && Math.abs(this.angle - OPEN_ANGLE) < 0.01) this.state = 'open';
    if (this.state === 'closing' && this.angle < 0.01) this.state = 'closed';
  }
  open(silent = false) { if (this.target === 1) return; this.target = 1; this.state = 'opening'; if (!silent) this.zone.sfx('doorOpen', { vol: 0.8 }); }
  close(silent = false) { if (this.target === 0) return; this.target = 0; this.state = 'closing'; if (!silent) this.zone.sfx('doorClose', { vol: 0.8 }); }
  slam() { this.angle = 0; this.target = 0; this.state = 'closed'; this.pivot.rotation.y = 0; this.zone.sfx('slam', { vol: 1 }); }
  unlock() { this.locked = false; this.knobMat = this.zone.M.brass; }
  prompt() {
    if (this.locked) {
      if (this.kind === 'key') return `Abrir «${this.name}» con llave`;
      if (this.kind === 'code') return `Probar el código de «${this.name}»`;
      if (this.kind === 'wheels') return `Examinar el candado de «${this.name}»`;
      if (this.kind === 'power') return `«${this.name}»: sin corriente (0/3 fusibles)`;
    }
    return (this.state === 'open' || this.state === 'opening') ? `Cerrar «${this.name}»` : `Abrir «${this.name}»`;
  }
}

// ---------------------------------------------------------------------
//  Malla de objetos recogibles
// ---------------------------------------------------------------------
function pickupMesh(M, type) {
  const g = new THREE.Group();
  const add = (m) => { m.castShadow = true; g.add(m); return m; };
  let mat = M.brass;
  if (type === 'pila') {
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 10), M.glass)).position.y = 0.06;
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.02, 10), mat)).position.y = 0.13;
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.02, 10), mat)).position.y = 0.01;
  } else if (type === 'fusible') {
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.1, 10), M.wax)).position.y = 0.05;
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 10), mat)).position.y = 0.11;
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 10), mat)).position.y = 0.0;
  } else if (type && type.indexOf('llave') === 0) {
    const km = type === 'llave_este' ? M.iron : mat;
    const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.013, 6, 14), km)); ring.rotation.x = Math.PI / 2; ring.position.set(-0.08, 0.025, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 0.018), km)).position.set(0.015, 0.025, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.06, 0.018), km)).position.set(0.07, 0.01, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.04, 0.018), km)).position.set(0.035, 0.015, 0);
  } else {
    // osito (mismo modelo que el mueble, a escala)
    add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), M.teddy)).position.y = 0.2;
    add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), M.teddy)).position.y = 0.42;
    add(new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), M.teddy)).position.set(-0.11, 0.54, 0);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), M.teddyLight)).position.set(0.09, 0.5, 0);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), M.teddyLight)).position.set(0, 0.4, 0.14);
  }
  return g;
}

// ---------------------------------------------------------------------
//  Zona
// ---------------------------------------------------------------------
class Zone {
  constructor(def, index, audio) {
    this.def = def; this.id = def.id; this.index = index; this.audio = audio;
    this.name = def.name; this.chapter = def.chapter || ''; this.subtitle = def.subtitle || '';
    this.rows = def.rows; this.H = def.rows.length; this.W = def.rows[0].length;
    this.ox = index * 60; // separación entre zonas en el espacio de la escena
    this.M = createMaterials();
    this.group = new THREE.Group(); this.group.position.x = this.ox; this.group.visible = false;
    this.blockers = []; this.doors = []; this.doorById = {}; this.interactables = []; this.triggers = []; this.lights = [];
    this.special = {}; this.rooms = []; this.power = false; this.doorAt = {};
    this._buildShell();
    this._buildDoors();
    this._buildLights();
    this._buildContent();
  }
  sfx(name, opts) { if (this.audio) this.audio.play(name, opts); }
  wx(i) { return this.ox + (i + 0.5) * CELL; }
  wz(k) { return (k + 0.5) * CELL; }
  isFloor(i, k) { return k >= 0 && k < this.H && i >= 0 && i < this.W && this.rows[k][i] !== '#'; }
  cellOf(x, z) { return { cx: Math.floor((x - this.ox) / CELL), cz: Math.floor(z / CELL) }; }

  // ---- Suelo, techo, muros (instanciados) ----
  _buildShell() {
    const M = this.M, W = this.W, H = this.H, L = W * CELL, D = H * CELL;
    const isOut = this.id === 'z6';
    const floorMat = isOut ? M.gravel : M.floor;
    const plane = (w, h, mat, rx, x, y, z) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); p.rotation.x = rx; p.position.set(x, y, z); p.receiveShadow = true; this.group.add(p); return p; };
    plane(L, D, floorMat, -Math.PI / 2, L / 2, 0, D / 2);
    if (!isOut) plane(L, D, M.ceiling, Math.PI / 2, L / 2, WALL_H, D / 2);
    else {
      const sky = plane(70, 34, M.dawn, 0, L / 2 + 18, 9, D / 2); sky.rotation.y = -Math.PI / 2; sky.material.fog = false; this.group.add(sky);
      this.sky = sky;
    }
    // Muros: recolectar transformaciones
    const tiles = [], plaster = [];
    const hasDoor = (i1, k1, i2, k2) => this.def.doors.some((d) => {
      if (d.dir === 'z') return d.x === i1 && d.z === k1 && i2 === i1 && k2 === k1 + 1 || d.x === i2 && d.z === k2 && i1 === i2 && k1 === k2 + 1;
      return d.x === i1 && d.z === k1 && i2 === i1 + 1 && k2 === k1 || d.x === i2 && d.z === k2 && i1 === i2 + 1 && k1 === k2;
    });
    const addSeg = (cx, cz, sx, sz) => {
      tiles.push({ x: cx, y: 1.1 / 2, z: cz, sx, sy: 1.1, sz });
      plaster.push({ x: cx, y: 1.1 + (WALL_H - 1.1) / 2, z: cz, sx, sy: WALL_H - 1.1, sz });
    };
    for (let k = 0; k < H; k++) for (let i = 0; i < W; i++) {
      if (!this.isFloor(i, k)) continue;
      const x = this.wx(i), z = this.wz(k);
      // norte (k-1)
      if (!this.isFloor(i, k - 1) && !hasDoor(i, k, i, k - 1)) addSeg(x, k * CELL - 0.12, CELL, 0.24);
      // sur (k+1)
      if (!this.isFloor(i, k + 1) && !hasDoor(i, k, i, k + 1)) addSeg(x, (k + 1) * CELL + 0.12, CELL, 0.24);
      // oeste (i-1)
      if (!this.isFloor(i - 1, k) && !hasDoor(i, k, i - 1, k)) addSeg(i * CELL - 0.12, z, 0.24, CELL);
      // este (i+1)
      if (!this.isFloor(i + 1, k) && !hasDoor(i, k, i + 1, k)) addSeg((i + 1) * CELL + 0.12, z, 0.24, CELL);
    }
    const mk = (mat, arr) => {
      const geo = new THREE.BoxGeometry(1, 1, 1);
      const im = new THREE.InstancedMesh(geo, mat, arr.length); im.castShadow = true; im.receiveShadow = true;
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
      arr.forEach((t, idx) => { p.set(t.x, t.y, t.z); s.set(t.sx, t.sy, t.sz); m4.compose(p, q, s); im.setMatrixAt(idx, m4); });
      im.instanceMatrix.needsUpdate = true; this.group.add(im); return im;
    };
    if (tiles.length) mk(M.tiles, tiles);
    if (plaster.length) mk(M.wall, plaster);
    // Zócalo superior: moldura fina no necesaria.
  }

  _buildDoors() {
    for (const def of this.def.doors) { const d = new Door(this, def); this.doors.push(d); this.doorById[d.id] = d; }
  }

  _buildLights() {
    for (const L of (this.def.lights || [])) {
      const x = this.wx(L.x), z = this.wz(L.z);
      const light = new THREE.PointLight(L.color || 0xffd2a0, L.int || 6, L.dist || 8, 2);
      light.position.set(x, 2.6, z); this.group.add(light);
      // Lámpara: casquillo y bombilla
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 6), this.M.iron); cap.position.set(x, WALL_H - 0.17, z); this.group.add(cap);
      const sh = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 10, 1, true), this.M.iron); sh.position.set(x, WALL_H - 0.42, z); this.group.add(sh);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), this.M.bulb); bulb.position.set(x, WALL_H - 0.48, z); this.group.add(bulb);
      this.lights.push({ light, bulb, base: L.int || 6, flicker: L.flicker || 0, power: !!L.power, seed: Math.random() * 100, boost: 0, drop: 0, level: 1, on: true });
    }
    const amb = new THREE.AmbientLight(this.def.ambient || 0x8fa9b8, this.def.ambientI || 0.4); this.group.add(amb); this.ambient = amb;
    if (this.id === 'z6') { const dl = new THREE.DirectionalLight(0xffb070, 2.0); dl.position.set(this.ox + 30, 6, 4); dl.target.position.set(this.ox + 10, 0, 5.5); this.group.add(dl); this.group.add(dl.target); this.dawnLight = dl; }
  }

  _buildContent() {
    const def = this.def;
    for (const p of (def.props || [])) this._prop(p, null);
    for (const n of (def.notes || [])) this._note(n, null);
    for (const it of (def.items || [])) this._item(it, null);
    for (const s of (def.specials || [])) this._special(s);
    for (const r of (def.rooms || [])) {
      const room = { ...r, changedNow: false, groups: [], blockers: [] };
      this.rooms.push(room); this._roomContent(room, 'base');
    }
    for (const t of (def.triggers || [])) this.triggers.push({ ...t, done: false });
  }

  _prop(p, roomId) {
    const x = this.wx(p.x), z = this.wz(p.z), rot = p.rot || 0, y = p.y || 0;
    const g = addProp(this, p.t, x, z, rot, p, y);
    if (y === 0 && p.t !== 'candles' && p.t !== 'drawing') addCollider(this, p.t, x, z, rot, roomId);
    if (roomId) { const r = this.rooms.find((rr) => rr.id === roomId); if (r) r.groups.push(g); }
    return g;
  }
  _note(n, roomId) {
    const x = this.wx(n.x), z = this.wz(n.z), y = n.y == null ? 0.86 : n.y;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.012, 0.3), this.M.paper); mesh.position.set(x, y, z); mesh.rotation.y = (Math.random() - 0.5) * 0.9; mesh.receiveShadow = true;
    this.group.add(mesh);
    const doc = DOC_BY_ID[n.doc];
    const it = { kind: 'note', id: 'note_' + n.doc, docId: n.doc, position: new THREE.Vector3(x, y, z), radius: 2.2, prompt: `Leer «${doc ? doc.title : n.doc}»`, room: roomId || null };
    this.interactables.push(it);
    if (roomId) { const r = this.rooms.find((rr) => rr.id === roomId); if (r) { r.groups.push(mesh); } }
    return it;
  }
  _item(it, roomId) {
    const x = this.wx(it.x), z = this.wz(it.z), y = it.y == null ? 0.04 : it.y;
    const mesh = pickupMesh(this.M, it.type); mesh.position.set(x, y, z); mesh.rotation.y = Math.random() * 6.28;
    this.group.add(mesh); it.object = mesh;
    const rec = { kind: 'item', id: it.id, itemId: it.type, position: new THREE.Vector3(x, y + 0.06, z), radius: 2.1, prompt: `Recoger «${ITEMS[it.type] ? ITEMS[it.type].name : it.type}»`, object: mesh, enabled: true, room: roomId || null };
    this.interactables.push(rec);
    if (roomId) { const r = this.rooms.find((rr) => rr.id === roomId); if (r) r.groups.push(mesh); }
    return rec;
  }
  _special(s) {
    const x = this.wx(s.x), z = this.wz(s.z);
    if (s.t === 'fusebox') { const g = addProp(this, 'fusebox', x, z, 0, {}, s.y || 1.45); this.special.fusebox = g; this.interactables.push({ kind: 'fusebox', id: 'fusebox', position: new THREE.Vector3(x, s.y || 1.45, z + 0.2), radius: 3.0, room: null }); }
    else if (s.t === 'espejo') { this.special.espejoPos = new THREE.Vector3(x, s.y || 1.5, z); this.interactables.push({ kind: 'espejo', id: 'espejo', position: new THREE.Vector3(x, s.y || 1.5, z), radius: s.radius || 3.4, room: null }); }
    else if (s.t === 'gate') { this.special.gate = addProp(this, 'gate', x, z, 0, {}); this.special.gateBase = { x, y: 0, z }; }
    else if (s.t === 'building') { this.special.building = addProp(this, 'building', x, z, 0, {}); }
    else if (s.t === 'child') { this.special.child = addProp(this, 'child', x, z, 0, {}); this.special.child.visible = false; }
    else if (s.t === 'daniel') { this.special.daniel = addProp(this, 'daniel', x, z, 0, {}); this.special.daniel.visible = false; }
    else if (s.t === 'sun') { this.special.sun = addProp(this, 'sun', x, z, 0, {}, s.y || 2.6); }
  }
  _roomContent(room, which) {
    const spec = room[which] || {};
    for (const p of (spec.props || [])) this._prop(p, room.id);
    for (const n of (spec.notes || [])) this._note(n, room.id);
    for (const it of (spec.items || [])) this._item(it, room.id);
  }
  /** Cambia una habitación del ala prohibida: quita lo de antes y pone lo de después. */
  changeRoom(room) {
    if (room.changedNow) return;
    for (const g of room.groups) this.group.remove(g);
    room.groups = [];
    this.blockers = this.blockers.filter((b) => b.room !== room.id);
    this.interactables = this.interactables.filter((it) => it.room !== room.id);
    this._roomContent(room, 'changed');
    room.changedNow = true;
  }
  /** Pinta la habitación como «cambiada» sin animación (al cargar partida). */
  forceChanged(room) { this.changeRoom(room); }

  // ---- Colisión ----
  canStand(x, z, r = 0.28) {
    const c0 = Math.floor((x - r - this.ox) / CELL), c1 = Math.floor((x + r - this.ox) / CELL), k0 = Math.floor((z - r) / CELL), k1 = Math.floor((z + r) / CELL);
    for (let k = k0; k <= k1; k++) for (let i = c0; i <= c1; i++) if (!this.isFloor(i, k)) return false;
    for (const b of this.blockers) if (x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1) return false;
    for (const d of this.doors) if (d.isBlocking()) { const q = d.rect; if (x + r > q.x0 && x - r < q.x1 && z + r > q.z0 && z - r < q.z1) return false; }
    return true;
  }
  /** Línea de visión entre dos puntos (muro o puerta cerrada la cortan). */
  losClear(x1, z1, x2, z2) {
    const dx = x2 - x1, dz = z2 - z1, dist = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(dist / 0.3));
    for (let i = 1; i < n; i++) {
      const t = i / n, x = x1 + dx * t, z = z1 + dz * t, c = this.cellOf(x, z);
      if (!this.isFloor(c.cx, c.cz)) return false;
      for (const d of this.doors) if (d.isBlocking()) { const q = d.rect; if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) return false; }
    }
    return true;
  }

  // ---- Estado según la partida guardada ----
  applyState(state) {
    const f = state.flags || {};
    for (const d of this.doors) if (f['unlocked_' + d.id]) d.unlock();
    for (const it of this.interactables) if (it.kind === 'item' && f['took_' + it.id]) { it.enabled = false; if (it.object) it.object.visible = false; }
    for (const r of this.rooms) if (f[r.flag] && !r.changedNow) this.changeRoom(r);
    if (this.id === 'z3') { this.power = !!f.z3_power; if (this.power) { const ad = this.doorById.archivo; if (ad) ad.unlock(); } }
  }

  // ---- Bucle: puertas y luces ----
  update(dt, t) {
    for (const d of this.doors) d.update(dt);
    for (const L of this.lights) {
      const active = L.power ? this.power : true;
      L.on = active;
      L.boost = Math.max(0, L.boost - dt);
      L.drop = Math.max(0, L.drop - dt);
      let k = 1;
      if (L.flicker > 0) { const n = Math.sin(t * 31 + L.seed) * Math.sin(t * 9.7 + L.seed * 1.7); k = 1 - L.flicker * (0.5 + 0.5 * n); if (L.flicker > 0.3 && Math.random() < 0.008) L.drop = 0.12 + Math.random() * 0.2; }
      if (L.boost > 0) { k = Math.random() < 0.45 ? 0.12 : 1.15; }
      if (L.drop > 0) k *= 0.15;
      L.light.intensity = active ? L.base * k * L.level : 0;
      L.bulb.material = active && k > 0.3 ? this.M.bulb : this.M.bulbOff;
    }
  }
  setPower(on) {
    this.power = on;
    if (on) { const ad = this.doorById.archivo; if (ad) ad.unlock(); }
  }
  /** Paran o encienden todas las luces de la zona (secuencias de la historia). */
  setLightsLevel(level) { for (const L of this.lights) L.level = level; }
  /** Hace parpadear todas las luces de la zona durante `sec` segundos. */
  flickerAll(sec = 1.2) { for (const L of this.lights) L.boost = Math.max(L.boost, sec); }
}

// ---------------------------------------------------------------------
//  Mundo completo
// ---------------------------------------------------------------------
export function buildWorld(audio) {
  const zones = ZONES.map((def, i) => new Zone(def, i, audio));
  return {
    zones,
    zone(id) { return zones.find((z) => z.id === id); },
    show(id) { for (const z of zones) z.group.visible = z.id === id; return zones.find((z) => z.id === id); },
  };
}
