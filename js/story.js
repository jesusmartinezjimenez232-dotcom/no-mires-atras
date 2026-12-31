// =====================================================================
//  NO MIRES ATRÁS — js/story.js
//  Guion: eventos de cada zona, sustos, persecuciones, la secuencia de
//  la Sala de espejos y las cinemáticas de los dos finales.
// =====================================================================
import * as THREE from 'three';
import { DIFF } from './constants.js';

export class Story {
  constructor(game) {
    this.game = game; this.timers = []; this.onUpdate = null; this.zoneId = null; this.chase = null; this.cine = null;
    this.scareCd = 0; this.steps = 0; this.childWalk = 0; this.childWalkTarget = 0;
  }

  reset() { this.timers = []; this.onUpdate = null; this.zoneId = null; this.chase = null; this.cine = null; this.scareCd = 0; this.steps = 0; }
  after(sec, fn) { this.timers.push({ t: sec, fn }); }

  update(dt) {
    for (let i = this.timers.length - 1; i >= 0; i--) { const tm = this.timers[i]; tm.t -= dt; if (tm.t <= 0) { this.timers.splice(i, 1); try { tm.fn(); } catch (e) { console.error(e); } } }
    this.scareCd = Math.max(0, this.scareCd - dt);
    if (this.onUpdate) { try { this.onUpdate(dt); } catch (e) { console.error(e); } }
  }

  // ---- Eventos pseudoaleatorios de terror psicológico (controlados) ----
  onFootstep() {
    const g = this.game; this.steps++; if (this.scareCd > 0 || this.chase || g.mode !== 'playing') return;
    if (g.enemy.state !== 'OCULTO') return;
    if (Math.random() < 0.035) {
      this.scareCd = 26 + Math.random() * 16; const r = Math.random(); const zone = g.zone;
      if (r < 0.24) { g.audio.play('whisper', { vol: 0.75, dur: 2.2 }); if (Math.random() < 0.5) g.say(['...no mires...', '...detrás de ti...', '...Daniel...', '...la puerta...'][Math.floor(Math.random() * 4)], 3); }
      else if (r < 0.45) { g.audio.play('slam3', { vol: 0.35, delay: 0.2 }); g.say('Tres golpes secos, en alguna pared. Cerca.', 3.5); }
      else if (r < 0.62) { g.audio.play('enemyStep', { vol: 0.5, delay: 0.1 }); g.audio.play('enemyStep', { vol: 0.4, delay: 0.7 }); g.say('Pasos detrás de ti. No son tuyos.', 3.5); }
      else if (r < 0.8) { zone.flickerAll(1.0); g.audio.play('flicker', { vol: 0.6 }); g.say('Las luces parpadean. Por un instante, todo pesa más.', 3.5); }
      else if (r < 0.92) { const ds = zone.doors.filter((d) => !d.locked && Math.abs(d.angle) < 0.05); if (ds.length) { const d = ds[Math.floor(Math.random() * ds.length)]; d.close(); g.say('Una puerta se cierra a lo lejos.', 3.5); } }
      else { g.audio.play('thud', { vol: 0.5, delay: 0.3 }); g.say('Algo pesado cae en el piso de arriba. O de abajo.', 3.5); }
    }
  }

  // ==================================================================
  //  Entrada de zona
  // ==================================================================
  enterZone(id, opts = {}) {
    const g = this.game; this.timers = []; this.onUpdate = null; this.zoneId = id; this.chase = null; this.cine = null;
    const first = !g.flag('vis_' + id); if (first) g.setFlag('vis_' + id, true);
    const zone = g.zone;
    if (id === 'z1') this._z1(zone, opts);
    else if (id === 'z2') this._z2(zone, opts);
    else if (id === 'z3') this._z3(zone, opts);
    else if (id === 'z4') this._z4(zone, opts);
    else if (id === 'z5') this._z5(zone, opts);
  }

  _z1(zone, opts) {
    const g = this.game;
    if (!g.flag('z1_done')) {
      g.objective('Despierta y averigua dónde estás.');
      if (opts.retry) { g.setFlag('z1_done', true); return; }
      this.after(0.8, () => g.say('Frío. Suelo de baldosas. Huele a lejía y a algo quemado.', 5));
      this.after(6.0, () => g.say('No recuerdas cómo has llegado aquí. Ni siquiera recuerdas tu nombre.', 5));
      this.after(11.2, () => g.say('Solo una orden que no sabes de quién es: no mires atrás.', 5));
      this.after(16.4, () => { g.objective('Explora la Admisión y la sala de curas. Consigue la llave del ala este.'); g.say('WASD moverse · Ratón mirar · Shift correr · F linterna · E interactuar · I inventario · Esc pausa.', 9); });
      g.setFlag('z1_done', true);
    }
    this.onUpdate = () => {
      const c = zone.cellOf(g.player.pos.x, g.player.pos.z);
      if (!g.flag('z1_hint') && c.cx >= 6) { g.setFlag('z1_hint', true); g.say('La puerta del ala este está al fondo, a la derecha. La habitación 3, a la izquierda, guarda algo útil.', 6); }
    };
  }

  _z2(zone, opts) {
    const g = this.game;
    g.objective('Consigue la llave del sótano. La farmacia está al fondo, a la derecha.');
    if (opts.retry) return;
    this.after(1.2, () => g.say('Tres habitaciones a cada lado. La 43 está al fondo, a la izquierda. La farmacia, a la derecha.', 5));
    this.after(7.2, () => g.say('La puerta de la farmacia tiene un teclado. El código estará en algún papel.', 5));
    this.onUpdate = () => {
      const p = g.player.pos, c = zone.cellOf(p.x, p.z);
      if (!g.flag('z2_scare43') && c.cx >= 4 && c.cx <= 8 && c.cz >= 7 && c.cz <= 9 && p.x > zone.wx(5.2)) {
        g.setFlag('z2_scare43', true); const d = zone.doorById.hab43; if (d) d.slam(); zone.flickerAll(1.0);
        this.after(0.9, () => g.say('La puerta se cierra de golpe a tu espalda. Desde dentro.', 4));
        this.after(1.3, () => g.audio.play('slam3', { vol: 0.85 }));
        this.after(5.4, () => g.say('Al otro lado, alguien golpea tres veces. Luego, nada.', 4.5));
      }
      if (g.flag('took_llave_sotano') && !g.flag('z2_app')) {
        g.setFlag('z2_app', true);
        this.after(0.4, () => {
          g.audio.play('whisper', { vol: 0.8, dur: 2 });
          g.say('Al fondo del pasillo hay alguien de pie. Muy alto. Quieto.', 5);
          g.enemy.spawn(zone, 18.4, 5, { mode: 'apparition', life: 20, vanishDist: 4.6, stare: 2.6, onVanish: () => { g.say('Cuando vuelves a mirar, el pasillo está vacío.', 4); g.audio.play('whoosh', { vol: 0.5, dur: 0.5 }); } });
        });
      }
    };
  }

  _z3(zone, opts) {
    const g = this.game, powered = !!g.flag('z3_power');
    g.objective(powered ? 'Recupera la llave del ala prohibida en el Archivo.' : 'Restaura la corriente: reúne 3 fusibles y colócalos en la caja de la sala de calderas.');
    this.after(1.0, () => g.say('El sótano huele a humedad y a hierro. Solo tienes la linterna.', 5));
    if (!powered) this.after(7.5, () => g.say('La caja de fusibles está en la sala de calderas (a la derecha). Hay fusibles en la lavandería, el depósito y la propia caldera.', 6));
    this.onUpdate = () => {
      const c = zone.cellOf(g.player.pos.x, g.player.pos.z);
      if (!g.flag('z3_power') && !g.flag('z3_boxhint') && c.cx >= 11 && c.cx <= 13 && c.cz >= 4 && c.cz <= 6) { g.setFlag('z3_boxhint', true); g.say('La caja de fusibles tiene tres huecos vacíos. Te faltan fusibles.', 4.5); }
      if (this.chase && c.cx >= 12 && c.cz >= 8) { this.chase = null; g.enemy.vanish(); }
    };
    // Si la corriente ya está restaurada y la persecución quedó a medias, se retoma desde el principio del pasillo
    if (powered && !g.flag('z3_chase_done')) this.after(2.6, () => this.startZ3Chase(2));
  }

  startZ3Chase(fromCx = 2) {
    const g = this.game, zone = g.zone; if (g.flag('z3_chase_done') || this.chase || !zone || zone.id !== 'z3') return; this.chase = true;
    const dif = DIFF[g.opts.difficulty] || DIFF.normal; g.enemy.speed = dif.enemy;
    g.audio.play('sting', { vol: 0.9 }); g.audio.setTension(1); zone.flickerAll(1.0);
    g.enemy.spawn(zone, fromCx, 2, { mode: 'stalk', stalkTime: 2.2, life: 90, chaseDist: 7.0, onVanish: () => this._z3Vanish() });
    g.say('Algo se mueve al fondo del pasillo. ¡Corre al Archivo: al final del todo, a la derecha!', 5.5);
  }
  _z3Vanish() {
    const g = this.game; this.chase = null; g.setFlag('z3_chase_done', true); g.audio.setTension(0);
    g.objective('Coge la llave del ala prohibida (Archivo) y sube la escalera.');
    this.after(0.4, () => g.say('Se ha detenido en la puerta del Archivo. No entra. Poco a poco, se deshace como humo.', 5.5));
    g.saveGame(true);
  }
  useFusebox() {
    const g = this.game; if (g.flag('z3_power')) return; const n = g.flag('z3_fuses') || 0;
    if (!g.inv.has('fusible')) { g.audio.play('locked', { vol: 0.6 }); g.say('La caja tiene tres huecos vacíos. Necesitas fusibles.', 4); return; }
    g.inv.remove('fusible', 1); g.setFlag('z3_fuses', n + 1); g.audio.play('switch', { vol: 0.9 }); g.audio.play('unlock', { vol: 0.6, delay: 0.12 });
    if (n + 1 < 3) { g.say(`Fusible colocado (${n + 1}/3).`, 3.5); g.saveGame(true); return; }
    this._z3Power();
  }
  _z3Power() {
    const g = this.game, zone = g.zone;
    g.setFlag('z3_power', true); g.setFlag('unlocked_archivo', true); zone.setPower(true);
    // Punto de control: en el pasillo, frente a la caldera (así el reintento no nace pegado a la entidad)
    g.state.checkpoint = { zoneId: 'z3', x: 12.1, z: 2.0, yaw: -Math.PI / 2 };
    g.audio.play('power', { vol: 1 }); zone.flickerAll(1.6);
    g.objective('Sube al Archivo y recupera la llave del ala prohibida.');
    g.saveGame(true);
    this.after(0.6, () => g.say('La corriente vuelve. Las luces parpadean... y algo se mueve al fondo del pasillo.', 5));
    this.after(2.8, () => this.startZ3Chase(2));
  }

  _z4(zone, opts) {
    const g = this.game;
    g.objective('Encuentra el candado de la puerta del fondo y abre la Sala de espejos.');
    if (!g.flag('z4_intro')) {
      g.setFlag('z4_intro', true);
      this.after(1.0, () => g.say('Aula infantil, enfermería, despacho... Aquí pasó algo, y el edificio lo repite.', 5));
      this.after(7.5, () => g.say('Si una habitación no está como la dejaste, no has entrado en otra: la anterior ya no existe. Sal y vuelve a mirar.', 6));
    }
    for (const room of zone.rooms) room.wasInside = false;
    if (g.flag('z4_wheels') && !g.flag('z4_chase_done')) this.after(2.2, () => this.startZ4Chase(4));
    this.onUpdate = () => {
      const c = zone.cellOf(g.player.pos.x, g.player.pos.z);
      for (const room of zone.rooms) {
        const inside = c.cx >= room.rect.x0 && c.cx <= room.rect.x1 && c.cz >= room.rect.z0 && c.cz <= room.rect.z1;
        if (inside && !room.wasInside && g.flag(room.flag) && !room.said) {
          room.said = true;
          this.after(0.45, () => { g.say(room.say, 5); g.audio.play('whisper', { vol: 0.6, dur: 1.8 }); zone.flickerAll(0.7); g.saveGame(true); });
        }
        if (!inside && room.wasInside && !g.flag(room.flag)) { g.setFlag(room.flag, true); zone.changeRoom(room); }
        room.wasInside = inside;
      }
      if (this.chase && c.cx >= 20) { this.chase = null; g.enemy.vanish(); }
    };
  }
  onWheelsOpen() { const g = this.game; if (g.flag('z4_chase_done') || this.chase) return; g.saveGame(true); this.after(0.5, () => this.startZ4Chase(4)); }
  startZ4Chase(fromCx = 4) {
    const g = this.game, zone = g.zone; if (g.flag('z4_chase_done') || this.chase || !zone || zone.id !== 'z4') return; this.chase = true;
    const dif = DIFF[g.opts.difficulty] || DIFF.normal; g.enemy.speed = dif.enemy;
    g.audio.play('sting', { vol: 0.9 }); g.audio.setTension(1); zone.flickerAll(1.0);
    g.enemy.spawn(zone, fromCx, 4, { mode: 'stalk', stalkTime: 2.0, life: 90, chaseDist: 8.0, onVanish: () => this._z4Vanish() });
    g.say('Al fondo del pasillo, una figura alta dobla la esquina. ¡Corre hacia la Sala de espejos!', 5.5);
  }
  _z4Vanish() {
    const g = this.game; this.chase = null; g.setFlag('z4_chase_done', true); g.audio.setTension(0);
    g.objective('Baja a la Sala de espejos.');
    this.after(0.4, () => g.say('No te ha seguido. La puerta de la Sala de espejos sigue abierta, al fondo.', 4.5));
    g.saveGame(true);
  }

  _z5(zone, opts) {
    const g = this.game;
    if (g.flag('z5_seq')) { g.objective('Acércate al espejo. Si te atreves.'); return; }
    g.objective('Entra en la Sala de espejos.');
    this.onUpdate = () => { const c = zone.cellOf(g.player.pos.x, g.player.pos.z); if (!g.flag('z5_seq') && c.cx >= 5 && c.cz >= 2 && c.cz <= 7) this._z5Start(); };
  }
  _z5Start() {
    const g = this.game, zone = g.zone; g.setFlag('z5_seq', true);
    const d = zone.doorById.entrada; if (d) d.slam(); zone.flickerAll(1.4);
    this.after(0.25, () => g.say('La puerta se cierra a tu espalda. Esta vez no hay picaporte.', 4.5));
    this.after(3.4, () => g.say('Entra. Siempre has estado aquí.', 3.5));
    this.after(6.6, () => g.audio.play('whisper', { vol: 0.9, dur: 2.4 }));
    this.after(6.8, () => { g.enemy.spawn(zone, 8.5, 2.2, { mode: 'apparition', life: 9, vanishDist: 2.2, stare: 2.0 }); g.say('No mires atrás, Daniel.', 4); });
    this.after(9.8, () => { zone.flickerAll(0.9); g.audio.play('sting', { vol: 0.3 }); });
    this.after(12.2, () => g.say('El humo. La puerta del aula. La llave dorada en tu mano.', 4.5));
    this.after(17.2, () => { g.audio.setSilence(true); g.say('(Silencio.)', 4.5); });
    this.after(22.2, () => { g.audio.setSilence(false); g.say('Tres niños. Iván, Lucía, Marco. Tú cerraste la puerta desde fuera.', 5.5); });
    this.after(28.6, () => { g.objective('Acércate al espejo. Si te atreves.'); g.say('El espejo te espera. No es una metáfora.', 4.5); g.saveGame(true); });
  }
  useMirror() {
    const g = this.game; if (g.flag('z5_done')) return; g.audio.play('glass', { vol: 0.7 });
    const has = g.inv.has('osito');
    g.openChoice({
      kicker: 'Sala de espejos', title: 'El espejo te devuelve la mirada',
      text: 'Detrás de tu reflejo hay un hombre alto con tu cara. En tu mano, la llave dorada del aula. ' + (has ? 'El osito de Iván pesa en tu bolsillo.' : 'El osito de Iván sigue en el aula, en la habitación que cambió cuando dejaste de mirarla.') + ' ¿Qué haces?',
      options: [
        { label: 'MIRAR ATRÁS', hint: 'Enfrentarte a lo que hiciste.', cb: () => { g.setFlag('z5_done', true); g.saveGame(true); g.playEnding('principal'); } },
        { label: 'ABRIR LA PUERTA DEL AULA', hint: has ? 'Devolverle a Iván lo que es suyo. (Final alternativo)' : 'Necesitas el osito de Iván. Ya no puedes volver a por él.', disabled: !has, cb: () => { g.setFlag('z5_done', true); g.saveGame(true); g.playEnding('alternativo'); } },
      ],
    });
  }

  // ==================================================================
  //  Cinemáticas de los finales (zona 6, patio al amanecer)
  // ==================================================================
  playEnding(kind) {
    const g = this.game; this.kind = kind; this.timers = []; this.onUpdate = null;
    const zone = g.zone, P = (cx, y, cz) => new THREE.Vector3(zone.wx(cx), y, zone.wz(cz));
    zone.special.gate.position.y = 0; zone.special.child.visible = false; zone.special.child.rotation.y = 0; zone.special.child.position.set(zone.wx(10.5), 0, zone.wz(5.6)); zone.special.daniel.visible = false;
    g.enemy.hide(); this.childWalkTarget = 0;
    let shots;
    if (kind === 'principal') {
      shots = [
        { d: 4.2, from: P(1.3, 1.65, 5.5), to: P(2.3, 1.6, 5.5), look: P(10.5, 1.5, 5.6), say: 'Amanece en el patio de Vallehondo. La verja está abierta. Nada te impide salir.' },
        { d: 4.2, from: P(2.9, 1.5, 5.5), to: P(5.0, 1.45, 5.42), look: P(10.5, 1.0, 5.6), onStart: () => { zone.special.child.visible = true; g.say('Junto a la puerta del aula hay un niño. Te da la espalda.', 4); } },
        { d: 4.4, from: P(5.6, 1.4, 5.45), to: P(8.0, 1.3, 5.5), look: P(10.5, 1.0, 5.6), say: 'Iván. Siete años. El que te llamó por tu nombre y tú bajaste la mirada.' },
        { d: 5.0, from: P(8.4, 1.32, 5.52), to: P(9.35, 1.3, 5.58), look: P(10.5, 1.05, 5.6), onStart: () => { g.say('Se gira.', 2.2); g.audio.play('whoosh', { vol: 0.5, dur: 0.8 }); this.after(1.0, () => { zone.special.child.rotation.y = Math.PI; g.audio.play('sting', { vol: 0.9 }); g.engine.postfx.fear = 0.85; }); } },
        { d: 5.4, from: P(9.3, 1.6, 5.62), to: P(10.4, 1.66, 5.62), look: P(18.0, 1.65, 5.5), onStart: () => { zone.special.child.visible = false; g.enemy.poseAt(zone, 18.0, 5.5); g.say('Y entonces lo ves. En la verja, de espaldas al amanecer, hay un hombre alto...', 5); } },
        { d: 5.8, from: P(10.6, 1.68, 5.64), to: P(12.2, 1.68, 5.64), look: P(18.0, 1.62, 5.5), say: 'Tiene tu cara. Lleva años esperándote ahí, donde no puedes verlo: en lo que no quieres recordar.' },
        { d: 4.8, from: P(12.2, 1.68, 5.64), to: P(12.2, 1.68, 5.64), look: P(18.0, 1.62, 5.5), say: '«No mires atrás», te dijeron. Pero llevas toda la noche mirando hacia delante.' },
        { d: 4.2, from: P(12.2, 1.68, 5.64), to: P(12.2, 1.68, 5.64), look: P(18.0, 1.62, 5.5), say: 'Despiertas en el pasillo. Baldosas frías. Huele a lejía. Y esta vez recuerdas su nombre.', fadeOut: true },
      ];
    } else {
      shots = [
        { d: 4.0, from: P(1.3, 1.65, 5.5), to: P(2.4, 1.6, 5.5), look: P(10.5, 1.5, 5.6), say: 'Amanece. En tu mano, el osito de Iván. Le falta una oreja.' },
        { d: 4.2, from: P(3.0, 1.5, 5.5), to: P(5.6, 1.4, 5.45), look: P(10.5, 1.0, 5.6), onStart: () => { zone.special.child.visible = true; g.say('El niño está junto a la puerta del aula. Esta vez no te da la espalda. Te mira.', 4); } },
        { d: 4.6, from: P(6.2, 1.35, 5.46), to: P(8.8, 1.25, 5.52), look: P(10.5, 1.05, 5.6), say: 'No hay rabia en su cara. Solo un cansancio muy viejo, más viejo que él.' },
        { d: 5.4, from: P(9.0, 1.25, 5.55), to: P(9.5, 1.25, 5.6), look: P(10.5, 1.1, 5.6), onStart: () => { g.say('Te arrodillas. Le pones el osito entre las manos. «Lo siento», dices. Y esta vez lo dices despierto.', 6); g.audio.play('chime', { vol: 0.4 }); } },
        { d: 5.2, from: P(9.5, 1.45, 5.6), to: P(10.6, 1.5, 5.62), look: P(15.0, 1.4, 5.6), onStart: () => { this.childWalkTarget = 0.85; g.audio.play('whoosh', { vol: 0.3, dur: 1.2 }); g.say('Iván camina hacia la verja. El hombre alto está allí de pie, inmóvil. No se acerca. Por primera vez en años, no te sigue.', 7); } },
        { d: 5.6, from: P(10.8, 1.6, 5.64), to: P(12.4, 1.62, 5.64), look: P(18.0, 1.6, 5.5), onStart: () => { this.childWalkTarget = 0.85; g.say('La verja se abre sola. El sol le atraviesa las manos como si ya no estuviera aquí.', 6); }, gate: true },
        { d: 4.8, from: P(12.4, 1.62, 5.64), to: P(12.4, 1.62, 5.64), look: P(18.0, 1.6, 5.5), onStart: () => { g.say('Tú te quedas. Sabes lo que hiciste y vas a recordarlo cada noche. Ese es el precio. Y aun así...', 6); }, fadeOut: true },
      ];
    }
    this.cine = { kind, i: 0, t: 0, shots, gate: 0, childWalk: 0, started: false };
    g.engine.camera.position.copy(shots[0].from); g.engine.camera.lookAt(shots[0].look);
  }

  updateCine(dt) {
    const c = this.cine; if (!c) return; const g = this.game, zone = g.zone, cam = g.engine.camera, shot = c.shots[c.i]; if (!shot) return;
    if (!c.started) { c.started = true; if (shot.onStart) shot.onStart(); if (shot.say) g.say(shot.say, shot.d); }
    c.t += dt; const u = Math.min(1, c.t / shot.d), e = u * u * (3 - 2 * u);
    cam.position.lerpVectors(shot.from, shot.to, e); cam.lookAt(shot.look);
    if (shot.gate) { c.gate = Math.min(1, c.gate + dt * 0.3); zone.special.gate.position.y = c.gate * 3.3; }
    c.childWalk += (this.childWalkTarget - c.childWalk) * Math.min(1, dt * 2);
    const ch = zone.special.child;
    if (ch.visible && c.childWalk > 0.01) { ch.position.x += c.childWalk * dt; ch.position.y = Math.abs(Math.sin(c.t * 7)) * 0.05; }
    if (shot.fadeOut) g.engine.postfx.fade = Math.min(1, g.engine.postfx.fade + dt * 0.26);
    if (c.t >= shot.d) {
      c.i++; c.t = 0; c.started = false;
      if (c.i >= c.shots.length) { const kind = c.kind; this.cine = null; g.finishEnding(kind); }
    }
  }
}
