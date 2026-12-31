// =====================================================================
//  NO MIRES ATRÁS — js/textures.js
//  Texturas procedurales dibujadas en Canvas 2D (256 px, sin imágenes).
//  Paleta fría: gris azulado, negro verdoso, madera apagada y latón.
// =====================================================================
import * as THREE from 'three';

function canvasTex(w, h, draw, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeatX, repeatY);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// Ruido suave barato: manchas semitransparentes
function blotches(x, w, h, n, colors, minR, maxR, alpha) {
  for (let i = 0; i < n; i++) {
    const cx = Math.random() * w, cy = Math.random() * h, r = minR + Math.random() * (maxR - minR);
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    const col = colors[Math.floor(Math.random() * colors.length)];
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalAlpha = alpha * (0.5 + Math.random() * 0.5); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
  }
  x.globalAlpha = 1;
}

function scratches(x, w, h, n, col, alpha) {
  x.strokeStyle = col; x.lineWidth = 0.7;
  for (let i = 0; i < n; i++) {
    x.globalAlpha = alpha * Math.random();
    const px = Math.random() * w, py = Math.random() * h, a = Math.random() * Math.PI, l = 10 + Math.random() * 60;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
  }
  x.globalAlpha = 1;
}

/** Crea todos los materiales del juego una sola vez. */
export function createMaterials() {
  // --- Pared enlucida, manchada y húmeda (parte alta) ---
  const wall = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#3a4747'; x.fillRect(0, 0, w, h);
    blotches(x, w, h, 46, ['#2b3738', '#465453', '#1f2a2b', '#4d5a57'], 18, 80, 0.5);
    blotches(x, w, h, 14, ['rgba(70,60,35,0.5)', 'rgba(20,30,30,0.6)'], 10, 46, 0.5);
    for (let i = 0; i < 30; i++) { x.strokeStyle = 'rgba(15,22,22,0.25)'; x.beginPath(); let sx = Math.random() * w, sy = Math.random() * h * 0.5; x.moveTo(sx, sy); for (let k = 0; k < 5; k++) { sx += (Math.random() - 0.5) * 8; sy += 6 + Math.random() * 14; x.lineTo(sx, sy); } x.stroke(); }
    scratches(x, w, h, 40, '#0d1414', 0.35);
    x.fillStyle = 'rgba(10,14,14,0.5)'; x.fillRect(0, h - 26, w, 26);
  }, 2, 1.4);

  // --- Zócalo / azulejo clínico (parte baja) ---
  const tiles = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#16211f'; x.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = 28 + Math.floor(Math.random() * 18);
      x.fillStyle = `rgb(${v},${v + 16},${v + 12})`; x.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3);
      x.fillStyle = 'rgba(160,190,180,0.05)'; x.fillRect(i * s + 3, j * s + 3, s * 0.5, s * 0.14);
    }
    blotches(x, w, h, 18, ['#0b100f', '#4a3a1e'], 8, 40, 0.45);
  }, 2, 1);

  // --- Suelo de damero sucio ---
  const floor = canvasTex(256, 256, (x, w, h) => {
    const n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const dark = (i + j) % 2 === 0;
      x.fillStyle = dark ? '#141b1c' : '#39443f'; x.fillRect(i * s, j * s, s, s);
    }
    blotches(x, w, h, 50, ['#0b0f10', '#4a4432', '#1e2826'], 12, 60, 0.45);
    scratches(x, w, h, 60, '#0a0e0f', 0.4);
    x.strokeStyle = 'rgba(0,0,0,0.45)'; x.lineWidth = 2; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, h); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(w, i * s); x.stroke(); }
  }, 6, 6);

  // --- Techo oscuro con humedad ---
  const ceiling = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#12181a'; x.fillRect(0, 0, w, h);
    blotches(x, w, h, 30, ['#1a2224', '#0a0e10', '#2a2a20'], 20, 70, 0.5);
    x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); }
  }, 4, 4);

  // --- Madera vieja (puertas, muebles) ---
  const wood = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#3a2a1c'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${20 + Math.random() * 40},${14 + Math.random() * 24},${8 + Math.random() * 14},${0.25 + Math.random() * 0.3})`; x.lineWidth = 1 + Math.random() * 2.5; x.beginPath(); const y = Math.random() * h; x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + (Math.random() - 0.5) * 14, w * 0.6, y + (Math.random() - 0.5) * 14, w, y + (Math.random() - 0.5) * 10); x.stroke(); }
    x.strokeStyle = 'rgba(10,7,4,0.6)'; x.lineWidth = 3; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo((w / 4) * i, 0); x.lineTo((w / 4) * i, h); x.stroke(); }
  }, 1, 1);

  // --- Metal oxidado ---
  const metal = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#2a3134'; x.fillRect(0, 0, w, h);
    blotches(x, w, h, 30, ['#4a3524', '#1a2022', '#5a432c', '#202c2e'], 8, 44, 0.5);
    scratches(x, w, h, 80, '#8a9498', 0.25);
    for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(20,24,26,0.6)'; x.beginPath(); x.arc(30 + Math.random() * 190, 30 + Math.random() * 190, 1.6, 0, Math.PI * 2); x.fill(); }
  }, 1, 1);

  // --- Tela de ropa de cama ---
  const fabric = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#7b8377'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(${30 + Math.random() * 40},${34 + Math.random() * 40},${30 + Math.random() * 36},0.18)`; x.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    blotches(x, w, h, 10, ['#4b4640', '#9aa08f'], 8, 30, 0.4);
  }, 1, 1);

  // --- Papel (documentos) ---
  const paper = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#cfc4a4'; x.fillRect(0, 0, w, h);
    blotches(x, w, h, 10, ['#a89a76', '#e0d7bd'], 10, 44, 0.5);
    for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(40,30,20,0.25)'; x.fillRect(10, 14 + i * 10, 40 + Math.random() * 66, 1.4); }
  }, 1, 1);

  // --- Espejo (superficie con reflejo turbio y una silueta lejana) ---
  const mirror = canvasTex(256, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2b3a40'); g.addColorStop(0.5, '#121a1e'); g.addColorStop(1, '#243036');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.save(); x.globalAlpha = 0.22; x.fillStyle = '#0a0e10';
    // silueta alta
    x.beginPath(); x.ellipse(w * 0.5, h * 0.36, 15, 20, 0, 0, Math.PI * 2); x.fill();
    x.fillRect(w * 0.5 - 30, h * 0.43, 60, h * 0.46); x.fillRect(w * 0.5 - 44, h * 0.45, 14, h * 0.4); x.fillRect(w * 0.5 + 30, h * 0.45, 14, h * 0.4);
    x.restore();
    for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(200,220,225,${0.05 + Math.random() * 0.09})`; x.lineWidth = 1 + Math.random() * 2; const px = Math.random() * w; x.beginPath(); x.moveTo(px, 0); x.lineTo(px + 40 + Math.random() * 80, h); x.stroke(); }
    blotches(x, w, h, 12, ['#06090a', '#3e4a4c'], 14, 50, 0.4);
    x.strokeStyle = 'rgba(180,150,90,0.55)'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
  }, 1, 1);

  // --- Cielo del amanecer (zona 6) ---
  const dawn = canvasTex(256, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#161a2e'); g.addColorStop(0.45, '#4b3a58'); g.addColorStop(0.72, '#b0685a'); g.addColorStop(1, '#f0b070');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    blotches(x, w, h, 14, ['#2a2340', '#d08a6a', '#1a1a2a'], 20, 70, 0.35);
  }, 1, 1);

  // --- Suelo del patio (gravilla) ---
  const gravel = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#2a2a2c'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${30 + Math.random() * 60},${30 + Math.random() * 56},${34 + Math.random() * 56},0.6)`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    blotches(x, w, h, 16, ['#1a1c1e', '#3a3630'], 16, 50, 0.45);
  }, 5, 5);

  const std = (map, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map, roughness: 0.92, metalness: 0.02 }, o));

  const M = {
    wall: std(wall, { roughness: 0.95 }), tiles: std(tiles, { roughness: 0.7, metalness: 0.08 }),
    floor: std(floor, { roughness: 0.85 }), ceiling: std(ceiling, { roughness: 1 }),
    wood: std(wood, { roughness: 0.85 }), woodDark: std(wood, { color: 0x8a7a6a, roughness: 0.9 }),
    metal: std(metal, { roughness: 0.55, metalness: 0.55 }), fabric: std(fabric, { roughness: 1 }), blanket: std(fabric, { color: 0xd9d2c0, roughness: 1 }),
    paper: std(paper, { roughness: 1, side: THREE.DoubleSide }), mirror: std(mirror, { roughness: 0.15, metalness: 0.6 }),
    dawn: new THREE.MeshBasicMaterial({ map: dawn, fog: false }), gravel: std(gravel, { roughness: 1 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x0b1011, roughness: 1 }), black: new THREE.MeshStandardMaterial({ color: 0x030405, roughness: 1 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xb08d4a, roughness: 0.35, metalness: 0.8 }), iron: new THREE.MeshStandardMaterial({ color: 0x5c6366, roughness: 0.5, metalness: 0.7 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x1c2a30, roughness: 0.1, metalness: 0.7 }),
    wax: new THREE.MeshStandardMaterial({ color: 0xd8cfb8, roughness: 0.7 }), flame: new THREE.MeshBasicMaterial({ color: 0xffb060, fog: false }),
    bulb: new THREE.MeshBasicMaterial({ color: 0xffe0b0, fog: false }), bulbOff: new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.8 }),
    pale: new THREE.MeshStandardMaterial({ color: 0xbfc6c2, roughness: 0.8 }), child: new THREE.MeshStandardMaterial({ color: 0x0c0e12, roughness: 1 }),
    teddy: new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 1 }), teddyLight: new THREE.MeshStandardMaterial({ color: 0xb08a62, roughness: 1 }),
    red: new THREE.MeshStandardMaterial({ color: 0x6a1410, roughness: 0.6 }), green: new THREE.MeshStandardMaterial({ color: 0x1c3a2c, roughness: 0.8 }),
  };
  return M;
}
