// =====================================================================
//  NO MIRES ATRÁS — js/engine.js
//  Renderizador, escena, cámara, niebla y calidad gráfica.
// =====================================================================
import * as THREE from 'three';
import { QUALITY, EYE } from './constants.js';
import { PostFX } from './postfx.js';

export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.12;
    this.renderer.setClearColor(0x05080a, 1);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x05090b);
    this.scene.fog = new THREE.FogExp2(0x05090b, 0.05);
    this.camera = new THREE.PerspectiveCamera(72, 1, 0.05, 140);
    this.camera.rotation.order = 'YXZ';
    this.camera.position.set(0, EYE, 0);
    this.scene.add(this.camera);
    this.quality = 'media'; this.pixelRatio = 1;
    this.postfx = new PostFX(this.renderer);
    this.time = 0;
    this.resize();
  }

  resize() {
    const w = window.innerWidth || 1280, h = window.innerHeight || 720;
    this.width = w; this.height = h;
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.postfx.setSize(w * this.renderer.getPixelRatio(), h * this.renderer.getPixelRatio());
  }

  /** Aplica una calidad: sombras, postprocesado, resolución y tamaño de sombra. */
  setQuality(q) {
    const c = QUALITY[q] || QUALITY.media; this.quality = QUALITY[q] ? q : 'media';
    this.renderer.shadowMap.enabled = c.shadows;
    this.renderer.shadowMap.autoUpdate = c.shadows;
    this.postfx.enabled = c.post;
    this.pixelRatio = Math.min(c.pr, (window.devicePixelRatio || 1) * c.pr);
    this.resize();
    this.shadowSize = c.shadowSize;
    // las luces con sombra (linterna) se ajustan desde el jugador
    this.scene.traverse((o) => { if (o.isLight && o.shadow && o.shadow.mapSize) { o.shadow.mapSize.set(c.shadowSize, c.shadowSize); if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } } });
    return c;
  }

  /** Cielo / niebla de la zona activa. */
  setAtmosphere(def) {
    const col = def.fogColor == null ? 0x05090b : def.fogColor;
    this.scene.fog.color.setHex(col); this.scene.fog.density = def.fogI == null ? 0.05 : def.fogI;
    this.scene.background = new THREE.Color(col);
  }

  render() { this.postfx.render(this.scene, this.camera, this.time); }
}
