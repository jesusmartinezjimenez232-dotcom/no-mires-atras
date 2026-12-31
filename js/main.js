// =====================================================================
//  NO MIRES ATRÁS — js/main.js
//  Arranque, máquina de estados, entrada (teclado/ratón/Pointer Lock),
//  guardado, cambio de zona, muerte y finales. Loop principal.
// =====================================================================
import * as THREE from 'three';
import { EYE, YAW, DIFF, RUN, WALK, SAVE_KEY, ITEMS, OPTS_KEY, DEFAULT_OPTS } from './constants.js';
import { SaveManager } from './save.js';
import { Inventory } from './inventory.js';
import { AudioEngine } from './audio.js';
import { buildWorld } from './world.js';
import { Engine } from './engine.js';
import { Player } from './player.js';
import { Enemy } from './enemy.js';
import { Interactions } from './interactions.js';
import { Puzzles } from './puzzles.js';
import { Story } from './story.js';
import { UI } from './ui.js';
import { DOC_BY_ID, DOC_TOTAL } from './docs.js';

const $ = (id) => document.getElementById(id);

class Game {
  constructor() {
    this.canvas = $('view');
    this.save = new SaveManager(); this.opts = this.save.loadOpts();
    this.docTotal = DOC_TOTAL;
    this.engine = new Engine(this.canvas);
    this.engine.setQuality(this.opts.quality);
    this.audio = new AudioEngine(); this.audio.vol = { master: this.opts.master, music: this.opts.music, sfx: this.opts.sfx };
    this.inv = new Inventory();
    this.world = buildWorld(this.audio);
    for (const z of this.world.zones) this.engine.scene.add(z.group);
    this.player = new Player(this, this.engine.camera);
    this.enemy = new Enemy(this); this.engine.scene.add(this.enemy.group);
    this.ui = new UI(this); this.puzzles = new Puzzles(this); this.story = new Story(this); this.interactions = new Interactions(this);
    this.mode = 'menu'; this.zone = null; this.state = this.freshState();
    this.clock = new THREE.Clock(); this.menuT = 0; this.fear = 0; this.battT = 0; this.tensionT = 0; this._busy = false; this._last = 0;
    this.locked = false; this.hadLock = false; this.lockAvailable = typeof this.canvas.requestPointerLock === 'function';
    this.bindUI(); this.bindInput();
    this.showMenuScene();
    this.ui.showMenu(this.save.hasGame(), this.save.getEndings().length);
    this.ui.loading(false); this.ui.fade(0, 900);
    window.__game = this;
    this.loop();
  }

  // ---------------- Estado ----------------
  freshState() { return { started: false, zoneId: 'z1', flags: {}, objective: '', checkpoint: null, deaths: 0, time: 0, inv: { items: {}, docs: [] } }; }
  flag(name) { return this.state.flags[name]; }
  setFlag(name, val) { this.state.flags[name] = val; }
  eyeY() { return this.engine.camera.position.y; }
  setMode(m) { this.mode = m; }
  objective(text) { this.state.objective = text || ''; this.ui.setObjective(text); }
  say(text, dur = 5) { this.ui.say(text, dur); }
  after(sec, fn) { this.story.after(sec, fn); }
  stats() { const t = Math.round(this.state.time), m = Math.floor(t / 60), s = t % 60; return { docs: this.inv.docs.length, total: DOC_TOTAL, deaths: this.state.deaths, time: `${m} min ${String(s).padStart(2, '0')} s` }; }

  // ---------------- Guardado ----------------
  saveGame(auto = false) {
    this.state.inv = this.inv.serialize();
    const ok = this.save.saveGame(this.state);
    if (!auto) this.ui.toast(ok ? 'Progreso guardado.' : 'No se ha podido guardar en este navegador.');
    return ok;
  }
  loadState(st) {
    this.state = Object.assign(this.freshState(), st); this.state.flags = st.flags || {}; this.state.inv = st.inv || { items: {}, docs: [] };
    this.inv.restore(this.state.inv); this.player.battery = 100; this.player.lightOn = true; this.player.autoT = 0;
  }

  // ---------------- Mundo: reinicio y cambio de zona ----------------
  resetWorldState() {
    this.enemy.hide();
    for (const z of this.world.zones) {
      for (const d of z.doors) { d.locked = d.kind !== 'normal'; d.target = 0; d.angle = 0; d.state = 'closed'; d.pivot.rotation.y = 0; }
      for (const it of z.interactables) if (it.kind === 'item') { it.enabled = true; if (it.object) it.object.visible = true; }
      for (const r of z.rooms) { r.said = false; r.wasInside = false; if (z.resetRoom) z.resetRoom(r); }
      for (const t of z.triggers) t.done = false;
      z.power = false; z.setLightsLevel(1);
    }
  }

  enterZone(id, opts = {}) {
    if (this._busy) return; this._busy = true; const zone = this.world.zone(id); if (!zone) { this._busy = false; return; }
    this.setMode('transition'); this.ui.setPrompt(null); this.player.keys.clear();
    this.ui.fade(1, 420);
    setTimeout(() => {
      this.zone = this.world.show(id); this.engine.setAtmosphere(zone.def);
      zone.applyState(this.state);
      this.state.zoneId = id;
      const sp = opts.spawn || zone.def.spawn;
      this.player.reset(zone.wx(sp.x), zone.wz(sp.z), sp.yaw || 0);
      this.player.spot.visible = this.player.lightOn && this.player.battery > 0;
      this.state.checkpoint = { zoneId: id, x: sp.x, z: sp.z, yaw: sp.yaw || 0 };
      this.audio.setZone(zone.def.audio || id); this.audio.setTension(0); this.audio.setSilence(false); this.audio.play('doorClose', { vol: 0.45 });
      this.enemy.hide();
      this.setMode('playing'); this.ui.showHUD(); this.ui.setCinematic(false);
      this.ui.fade(0, 750);
      this.ui.showZoneTitle(zone.def);
      this.story.enterZone(id, opts);
      if (opts.text) this.say(opts.text, 5.5);
      this.ui.setObjective(this.state.objective); this.ui.setBattery(this.player.battery, this.player.lightOn);
      this._busy = false;
      this.saveGame(true);
    }, 440);
  }

  showMenuScene() {
    const z = this.world.zone('z1'); this.zone = this.world.show('z1'); this.engine.setAtmosphere(z.def);
    z.setLightsLevel(1); z.flickerAll(0); this.player.spot.visible = false; this.audio.setZone('menu'); this.audio.setSilence(false);
    this.engine.postfx.fear = 0; this.engine.postfx.fade = 0; this.fear = 0; this.menuT = 0;
  }

  // ---------------- Flujo de partida ----------------
  startNew() {
    this.audio.init(); this.story.reset(); this.resetWorldState(); this.loadState(this.freshState()); this.inv.reset([]); this.state.started = true;
    this.player.battery = 100; this.player.lightOn = true; this.ui.hideMenu(); this.ui.hide('ending'); this.ui.hide('credits'); this.ui.hide('options');
    if (this.locked) document.exitPointerLock();
    this.enterZone('z1');
  }
  continueGame() {
    this.audio.init(); const st = this.save.loadGame(); if (!st) { this.ui.toast('No hay partida guardada.'); return; }
    this.story.reset(); this.resetWorldState(); this.loadState(st); this.state.started = true; this.ui.hideMenu(); this.ui.hide('ending');
    if (this.locked) document.exitPointerLock();
    this.enterZone(st.zoneId || 'z1', { fromSave: true });
  }
  toMenu() {
    if (this.state.started) this.saveGame(true);
    for (const id of ['pause', 'death', 'ending', 'reader', 'inventory', 'keypad', 'wheels', 'choice', 'options', 'credits', 'click-to-play']) this.ui.hide(id);
    this.puzzles.active = null; this.enemy.hide(); this.story.reset(); this.ui.setCinematic(false); this.ui.hideHud(); this.player.keys.clear(); this.ui.clearSay();
    this._busy = false; this.setMode('menu'); this.showMenuScene(); this.ui.showMenu(this.save.hasGame(), this.save.getEndings().length);
    if (this.locked) document.exitPointerLock();
  }

  pause() {
    if (this.mode !== 'playing') return; this.setMode('paused'); this.player.keys.clear(); this.ui.setPrompt(null); this.ui.showPause(); this.audio.play('ui');
    if (this.locked) document.exitPointerLock();
  }
  resume() {
    if (this.mode !== 'paused') return; this.ui.hide('pause'); this.setMode('playing'); this.audio.play('ui'); this.requestLock();
  }

  requestLock() {
    if (this.lockAvailable && !this.locked) { try { const p = this.canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* sin Pointer Lock */ } }
  }
  showClickToPlay() { if (this.lockAvailable && this.hadLock && !this.locked) this.ui.show('click-to-play'); }

  openModal() { this.setMode('modal'); this.player.keys.clear(); this.ui.setPrompt(null); if (this.locked) document.exitPointerLock(); this.audio.play('ui'); }
  closeModal() { if (this.mode !== 'modal') this.setMode('playing'); this.requestLock(); this.showClickToPlay(); }

  // ---------------- Interacción ----------------
  interact() {
    if (this.mode !== 'playing') return;
    const it = this.interactions.current;
    if (!it) { this.audio.play('click', { vol: 0.35 }); return; }
    this.interactions.use();
  }
  useDoor(door) {
    if (door.locked) {
      if (door.kind === 'key') {
        if (this.inv.has(door.key)) this.unlockDoor(door);
        else {
          this.audio.play('locked', { vol: 0.9 });
          const t = { este: 'Cerrada con llave. La llave del ala este debe de estar en la habitación 3, a la izquierda.', sotano: 'Cerrada con llave. La llave del sótano está en un cajón de la farmacia.', prohibida: 'Cerrada con llave. La llave dorada la guardan en el Archivo del sótano.' }[door.key];
          this.say(t || 'Cerrada con llave.', 4.5);
        }
      } else if (door.kind === 'code') { this.openModal(); this.puzzles.openKeypad(door); }
      else if (door.kind === 'wheels') { this.openModal(); this.puzzles.openWheels(door); }
      else if (door.kind === 'power') { this.audio.play('locked', { vol: 0.9 }); this.say('La puerta del Archivo es eléctrica: sin corriente no se abre. La caja de fusibles está en la sala de calderas.', 5); }
      return;
    }
    if (door.state === 'open' || door.state === 'opening') door.close(); else door.open();
  }
  unlockDoor(door) {
    door.unlock(); this.setFlag('unlocked_' + door.id, true); this.audio.play('unlock', { vol: 0.9 });
    if (!door.target) door.open();
    this.saveGame(true);
  }
  onPuzzleSolved(door) {
    this.unlockDoor(door);
    if (door.id === 'farmacia') this.say('El teclado se ilumina en verde. La farmacia se abre.', 4);
    else if (door.id === 'ruedas') this.say('El candado cede. La puerta de la Sala de espejos se abre... y algo se mueve al fondo del pasillo.', 5);
    if (door.id === 'ruedas') this.story.onWheelsOpen();
  }
  pickItem(it) {
    if (it.enabled === false) return; it.enabled = false; if (it.object) it.object.visible = false;
    this.inv.add(it.itemId, 1); this.setFlag('took_' + it.id, true);
    this.audio.play('pickup', { vol: 0.9 });
    const name = (ITEMS[it.itemId] && ITEMS[it.itemId].name) || it.itemId;
    this.say(`Has cogido: ${name}.`, 3.2); this.saveGame(true);
  }
  readDoc(docId) {
    const doc = DOC_BY_ID[docId]; if (!doc) return;
    const isNew = this.inv.addDoc(docId);
    this.setMode('reading'); this.player.keys.clear(); this.ui.setPrompt(null); this.audio.play('paper', { vol: 0.9 });
    this.ui.showReader(doc, this.inv.docs.indexOf(docId) + 1, DOC_TOTAL, isNew);
    if (this.locked) document.exitPointerLock();
    this.saveGame(true);
  }
  closeReader() { if (this.mode !== 'reading') return; this.ui.hide('reader'); this.setMode('playing'); this.showClickToPlay(); this.audio.play('ui'); }
  openInventory() { if (this.mode !== 'playing') return; this.setMode('inventory'); this.player.keys.clear(); this.ui.setPrompt(null); this.ui.showInventory(); this.audio.play('ui'); if (this.locked) document.exitPointerLock(); }
  closeInventory(silent = false) { if (this.mode !== 'inventory') return; this.ui.hide('inventory'); this.setMode('playing'); if (!silent) { this.audio.play('ui'); this.showClickToPlay(); } }
  useInventoryItem(id) { if (id === 'pila') { this.player.reload(); if (this.mode === 'inventory') this.ui.buildInventory(); } }

  openChoice(spec) { this.openModal(); this.ui.showChoice(spec); }

  // ---------------- Muerte y reintento ----------------
  caught() {
    if (this.mode !== 'playing') return; this.state.deaths++; this.setMode('dead'); this.player.keys.clear(); this.ui.setPrompt(null);
    this.audio.play('scream', { vol: 0.8 }); this.audio.play('hit', { vol: 0.95 }); this.audio.setTension(0);
    this.engine.postfx.fear = 1; this.ui.showDeath('Su mano se cierra sobre tu hombro. Vuelves a despertar donde no estabas.');
    if (this.locked) document.exitPointerLock();
    this.saveGame(true);
  }
  retry() {
    if (this.mode !== 'dead') return; this.ui.hide('death'); this.enemy.hide(); this.engine.postfx.fear = 0; this.fear = 0;
    const cp = this.state.checkpoint || { zoneId: 'z1', x: 1, z: 4, yaw: YAW.E };
    this.player.battery = Math.max(this.player.battery, 55); this.player.lightOn = true;
    this._busy = false; this.enterZone(cp.zoneId, { retry: true, spawn: { x: cp.x, z: cp.z, yaw: cp.yaw } });
  }

  // ---------------- Finales ----------------
  playEnding(kind) {
    if (this._endingNow) return; this._endingNow = true;
    this.setMode('transition'); this.player.keys.clear(); this.ui.setPrompt(null); this.ui.hide('choice'); this.ui.hideHud(); this.ui.clearSay();
    if (this.locked) document.exitPointerLock();
    this.enemy.hide(); this.audio.play('doorClose', { vol: 0.5 }); this.ui.fade(1, 900);
    setTimeout(() => {
      this.zone = this.world.show('z6'); this.engine.setAtmosphere(this.zone.def); this.engine.postfx.fade = 0; this.engine.postfx.fear = 0;
      this.audio.setZone('z6'); this.audio.setSilence(false); this.audio.setTension(0);
      this.setMode('cinematic'); this.ui.setCinematic(true); this.ui.showHUD();
      this.ui.fade(0, 1400);
      this.story.playEnding(kind);
      this._endingNow = false;
    }, 950);
  }
  finishEnding(kind) {
    const endings = this.save.addEnding(kind);
    this.setMode('ending'); this.ui.setCinematic(false); this.ui.hideHud(); this.ui.clearSay();
    this.audio.setSilence(false); this.audio.setZone('menu'); this.engine.postfx.fade = 0; this.engine.postfx.fear = 0;
    // se guarda de nuevo en la sala de espejos para poder probar la otra elección con CONTINUAR
    this.state.flags.z5_done = false; this.saveGame(true);
    this.ui.showEnding(kind, this.stats(), endings);
  }

  // ---------------- Bucle ----------------
  loop() { requestAnimationFrame(() => this.loop()); let dt = this.clock.getDelta(); if (dt > 0.05) dt = 0.05; if (dt <= 0) dt = 0.0001; try { this.tick(dt); } catch (e) { console.error('tick', e); } }

  tick(dt) {
    const eng = this.engine; eng.time += dt; const m = this.mode;
    if (m === 'menu' || m === 'ending') { this.updateMenuCamera(dt); this.zone.update(dt, eng.time); }
    else if (m === 'playing') {
      this.state.time += dt;
      this.player.update(dt); this.zone.update(dt, eng.time); this.interactions.update(); this.enemy.update(dt); this.story.update(dt);
      this.checkTriggers();
      this.battT -= dt; if (this.battT <= 0) { this.battT = 0.12; this.ui.setBattery(this.player.battery, this.player.lightOn); }
      this.updateFear(dt);
    } else if (m === 'cinematic') { this.zone.update(dt, eng.time); this.story.updateCine(dt); this.story.update(dt); }
    else if (m === 'transition') { this.zone.update(dt, eng.time); this.story.update(dt); }
    else if (m === 'dead') { this.engine.postfx.fear = Math.min(1, this.engine.postfx.fear + dt * 0.6); }
    else if (this.zone) { this.zone.update(dt, eng.time); }
    eng.render();
  }

  updateMenuCamera(dt) {
    this.menuT += dt; const t = this.menuT, cam = this.engine.camera; const z = this.zone;
    cam.position.set(z.wx(3.4 + 2.6 * Math.sin(t * 0.055)), 1.62 + 0.04 * Math.sin(t * 0.4), z.wz(4.0 + 0.06 * Math.sin(t * 0.2)));
    cam.rotation.set(0.015 * Math.sin(t * 0.23), -Math.PI / 2 + 0.17 * Math.sin(t * 0.07), 0);
  }

  updateFear(dt) {
    const e = this.enemy; let target = 0;
    if (e.state === 'PERSIGUIENDO') target = 0.85; else if (e.state === 'ACECHANDO') target = 0.5; else if (e.state === 'OBSERVANDO') target = 0.55;
    if (this.player.battery < 18) target = Math.max(target, 0.35);
    if (this.zone.id === 'z3' && !this.flag('z3_power')) target = Math.max(target, 0.25);
    this.fear += (target - this.fear) * Math.min(1, dt * 1.6);
    this.engine.postfx.fear = this.fear;
    this.tensionT -= dt; if (this.tensionT <= 0) { this.tensionT = 0.35; this.audio.setTension(this.fear); }
  }

  checkTriggers() {
    if (this._busy || this.mode !== 'playing') return; const c = this.zone.cellOf(this.player.pos.x, this.player.pos.z);
    for (const t of this.zone.triggers) {
      if (t.done) continue;
      if (c.cx >= t.x0 && c.cx <= t.x1 && c.cz >= t.z0 && c.cz <= t.z1) { t.done = true; this.enterZone(t.to, { text: t.text }); return; }
    }
  }

  // ---------------- Entrada ----------------
  bindInput() {
    window.addEventListener('resize', () => this.engine.resize());
    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.player.keys.delete(e.code));
    document.addEventListener('mousemove', (e) => { if (this.mode === 'playing' && (this.locked || !this.lockAvailable)) this.player.onMouseMove(e.movementX || 0, e.movementY || 0); });
    document.addEventListener('mousedown', (e) => {
      if (this.mode !== 'playing') return;
      if (this.lockAvailable && !this.locked) { this.requestLock(); return; }
      if (e.button === 0) this.interact();
    });
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === this.canvas;
      if (this.locked) { this.hadLock = true; this.ui.hide('click-to-play'); }
      else if (this.mode === 'playing' && this.hadLock && !this._busy) this.pause();
    });
    document.addEventListener('pointerlockerror', () => { /* sin ratón capturado: se juega igual */ });
    window.addEventListener('pointerdown', () => this.audio.init(), { once: false, passive: true });
    window.addEventListener('blur', () => { if (this.mode === 'playing') this.pause(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.mode === 'playing') this.pause(); });
    document.addEventListener('contextmenu', (e) => { if (this.mode === 'playing') e.preventDefault(); });
  }

  onKeyDown(e) {
    const c = e.code;
    if (c === 'Tab' || c === 'Space' || c === 'ArrowUp' || c === 'ArrowDown' || c === 'ArrowLeft' || c === 'ArrowRight') { if (this.mode === 'playing' || this.mode === 'cinematic') e.preventDefault(); }
    if (this.mode === 'playing') {
      this.player.keys.add(c);
      if (c === 'KeyF') this.player.toggleLight();
      else if (c === 'KeyR') this.player.reload();
      else if (c === 'KeyE') this.interact();
      else if (c === 'KeyI' || c === 'Tab') this.openInventory();
      else if (c === 'Escape') this.pause();
    } else if (this.mode === 'paused') { if (c === 'Escape') this.resume(); }
    else if (this.mode === 'reading') { if (c === 'KeyE' || c === 'Escape' || c === 'Enter') this.closeReader(); }
    else if (this.mode === 'inventory') { if (c === 'KeyI' || c === 'Tab' || c === 'Escape') this.closeInventory(); }
    else if (this.mode === 'modal') { this.puzzles.onKey(e); }
    else if (this.mode === 'dead') { if (c === 'Enter' || c === 'KeyR') this.retry(); }
    else if (this.mode === 'ending') { if (c === 'Enter' || c === 'Escape') this.toMenu(); }
  }

  // ---------------- Botones y opciones ----------------
  bindUI() {
    $('btn-new').onclick = () => { this.audio.init(); this.audio.play('ui'); this.startNew(); };
    $('btn-continue').onclick = () => { this.audio.init(); this.audio.play('ui'); this.continueGame(); };
    $('btn-options').onclick = () => { this.audio.init(); this.audio.play('ui'); this.openOptions('menu'); };
    $('btn-credits').onclick = () => { this.audio.init(); this.audio.play('ui'); this.ui.hide('menu'); this.ui.show('credits'); };
    $('btn-credits-back').onclick = () => { this.audio.play('ui'); this.ui.hide('credits'); this.ui.show('menu'); };
    $('btn-options-back').onclick = () => { this.audio.play('ui'); this.closeOptions(); };
    $('btn-resume').onclick = () => this.resume();
    $('btn-save').onclick = () => this.saveGame(false);
    $('btn-pause-options').onclick = () => { this.audio.play('ui'); this.openOptions('pause'); };
    $('btn-pause-menu').onclick = () => this.toMenu();
    $('btn-retry').onclick = () => this.retry();
    $('btn-death-menu').onclick = () => this.toMenu();
    $('btn-ending-menu').onclick = () => this.toMenu();
    $('btn-inv-close').onclick = () => this.closeInventory();
    $('click-to-play').onclick = () => { this.ui.hide('click-to-play'); this.requestLock(); };

    const bindRange = (id, key, valId) => { const el = $(id); el.value = Math.round(this.opts[key] * 100); el.oninput = () => { this.opts[key] = el.value / 100; this.applyOpts(); }; };
    bindRange('opt-master', 'master', 'val-master'); bindRange('opt-music', 'music', 'val-music'); bindRange('opt-sfx', 'sfx', 'val-sfx'); bindRange('opt-sens', 'sens', 'val-sens');
    $('opt-quality').value = this.opts.quality; $('opt-quality').onchange = () => { this.opts.quality = $('opt-quality').value; this.applyOpts(); this.saveOpts(); this.ui.toast('Calidad gráfica: ' + this.opts.quality); };
    $('opt-difficulty').value = this.opts.difficulty; $('opt-difficulty').onchange = () => { this.opts.difficulty = $('opt-difficulty').value; this.saveOpts(); this.ui.toast('Dificultad: ' + DIFF[this.opts.difficulty].label); };
    $('opt-fs').checked = !!this.opts.fullscreen; $('opt-fs').onchange = () => { this.toggleFullscreen($('opt-fs').checked); };
    this.refreshOptLabels();
  }
  openOptions(from) { this.optionsFrom = from; this.ui.show('options'); this.ui.hide(from === 'menu' ? 'menu' : 'pause'); }
  closeOptions() { this.ui.hide('options'); if (this.optionsFrom === 'menu') this.ui.show('menu'); else this.ui.show('pause'); }
  refreshOptLabels() {
    const p = (v) => Math.round(v * 100) + '%';
    $('val-master').textContent = p(this.opts.master); $('val-music').textContent = p(this.opts.music); $('val-sfx').textContent = p(this.opts.sfx); $('val-sens').textContent = Math.round(this.opts.sens * 100) + '%';
  }
  saveOpts() { this.save.saveOpts(this.opts); }
  applyOpts() {
    this.engine.setQuality(this.opts.quality);
    this.audio.setVolumes({ master: this.opts.master, music: this.opts.music, sfx: this.opts.sfx });
    this.player.spot.shadow.mapSize.set(this.engine.shadowSize || 1024, this.engine.shadowSize || 1024);
    if (this.player.spot.shadow.map) { this.player.spot.shadow.map.dispose(); this.player.spot.shadow.map = null; }
    this.refreshOptLabels(); this.saveOpts();
  }
  toggleFullscreen(on) {
    this.opts.fullscreen = !!on; this.saveOpts();
    try {
      if (on) { const el = document.documentElement; if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); }
      else if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    } catch (e) { /* sin pantalla completa */ }
  }
}

function boot() {
  try { new Game(); }
  catch (err) {
    console.error('No se pudo iniciar el juego', err);
    const l = document.getElementById('loading'); if (l) { l.classList.remove('hidden'); l.innerHTML = '<p>No se ha podido iniciar el juego.<br>Comprueba que tienes WebGL activado y conexión a internet (las librerías se cargan desde CDN).</p><p class="small">' + String(err && err.message ? err.message : err) + '</p>'; }
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
