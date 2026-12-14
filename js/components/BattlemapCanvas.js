import React, { useEffect, useRef } from 'react';
import { parseImageUrl } from '../utils.js';

// Battlemap em canvas unico.
// Coordenadas do mundo = pixels naturais da imagem do mapa (mesmo formato
// ja salvo no Firestore: tokens/desenhos/paredes/fog nao mudam de formato).
// A camera continua sendo { x, y, scale } com o mapa centralizado na tela:
// tela = centroDoContainer + camera + mundo * scale - tamanhoDoMapa/2 * scale.

export const STATUS_ICONS = {
  poisoned: '\u2620\uFE0F', bleeding: '\uD83E\uDE78', shielded: '\uD83D\uDEE1\uFE0F', dead: '\uD83D\uDC80', stunned: '\uD83D\uDCAB', prone: '\u2B07\uFE0F',
  invisible: '\uD83D\uDC7B', blessed: '\u2728', cursed: '\uD83D\uDD2E',
  burning: '\uD83D\uDD25', frozen: '\u2744\uFE0F',
};

const imageCache = new Map();
function getImage(rawUrl, onLoad) { const url = parseImageUrl(rawUrl);
  if (!url) return null;
  let img = imageCache.get(url);
  if (!img) {
    img = new Image();
    img.onload = () => onLoad && onLoad();
    img.onerror = () => { imageCache.delete(url); };
    img.src = url;
    imageCache.set(url, img);
  }
  return img.complete && img.naturalWidth ? img : null;
}

export function distanceLabel(px, gs) {
  const squares = px / (gs || 50);
  const feet = Math.round(squares * 5);
  const meters = (squares * 1.5).toFixed(1).replace('.', ',');
  const sq = Number.isInteger(Math.round(squares * 10) / 10)
    ? String(Math.round(squares)) : squares.toFixed(1).replace('.', ',');
  return `${sq} quad \u00B7 ${feet} ft \u00B7 ${meters} m`;
}

export function tokenSizePx(token, gs) {
  const size = Number(token?.size) || 1;
  return Math.max(16, size * (gs || 50));
}

export function tokenAtPoint(tokens, wx, wy, gs) {
  const list = [...(tokens || [])].reverse();
  for (const t of list) {
    const s = tokenSizePx(t, gs);
    const cx = (t.x || 0) + s / 2;
    const cy = (t.y || 0) + s / 2;
    if (Math.hypot(wx - cx, wy - cy) <= s / 2 + 4) return t;
  }
  return null;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - x1) * dx + (py - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export function wallAtPoint(walls, wx, wy, tol = 12) {
  const list = [...(walls || [])].reverse();
  for (const w of list) {
    if (distToSegment(wx, wy, w.startX, w.startY, w.endX, w.endY) <= tol) return w;
  }
  return null;
}

export function drawingAtPoint(drawings, wx, wy, gs) {
  const list = [...(drawings || [])].reverse();
  for (const d of list) {
    if (d.shape === 'freehand' && Array.isArray(d.points)) {
      for (let i = 1; i < d.points.length; i++) {
        const a = d.points[i - 1], b = d.points[i];
        if (distToSegment(wx, wy, a.x, a.y, b.x, b.y) <= Math.max(10, (d.width || 3) + 6)) return d;
      }
    } else if (d.shape === 'circle') {
      const r = Math.hypot(d.endX - d.startX, d.endY - d.startY);
      if (Math.hypot(wx - d.startX, wy - d.startY) <= r) return d;
    } else if (d.shape === 'cube') {
      const side = Math.max(Math.abs(d.endX - d.startX), Math.abs(d.endY - d.startY));
      const x = d.endX < d.startX ? d.startX - side : d.startX;
      const y = d.endY < d.startY ? d.startY - side : d.startY;
      if (wx >= x && wx <= x + side && wy >= y && wy <= y + side) return d;
    } else if (d.shape === 'cone') {
      const len = Math.hypot(d.endX - d.startX, d.endY - d.startY);
      if (Math.hypot(wx - d.startX, wy - d.startY) <= len) return d;
    } else if (distToSegment(wx, wy, d.startX, d.startY, d.endX, d.endY) <= 14) return d;
  }
  return null;
}

function segmentsIntersect(x1, y1, x2, y2, x3, y3, x4, y4) {
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (!den) return false;
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
  const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / den;
  return t > 0 && t < 1 && u > 0 && u < 1;
}

// Paredes que bloqueiam visão: parede comum sempre; porta so fechada.
export function blockingWalls(walls) {
  return (walls || []).filter((w) => !(w.isDoor && w.open));
}

function hexToRgba(hex, alpha) {
  if (!hex || hex[0] !== '#') return `rgba(239,68,68,${alpha})`;
  let h = hex.slice(1);
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

function badge(ctx, x, y, text, scale) {
  const fs = Math.max(11, 13 / scale);
  ctx.font = `bold ${fs}px sans-serif`;
  const w = ctx.measureText(text).width + 14 / scale;
  const h = fs + 10 / scale;
  ctx.fillStyle = 'rgba(0,0,0,0.78)';
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1 / scale;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5 / scale);
}

function drawShape(ctx, d, gs, scale, preview) {
  const color = d.color || '#ef4444';
  ctx.save();
  if (preview) ctx.setLineDash([8 / scale, 6 / scale]);
  ctx.strokeStyle = color;
  ctx.fillStyle = hexToRgba(color, 0.28);
  ctx.lineWidth = Math.max(2 / scale, (d.width || 3) / scale);
  const dx = d.endX - d.startX, dy = d.endY - d.startY;
  const len = Math.hypot(dx, dy);
  if (d.shape === 'freehand' && Array.isArray(d.points) && d.points.length > 1) {
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1.5 / scale, (d.width || 4) / scale);
    ctx.beginPath();
    ctx.moveTo(d.points[0].x, d.points[0].y);
    for (const p of d.points.slice(1)) ctx.lineTo(p.x, p.y);
    ctx.stroke();
  } else if (d.shape === 'circle') {
    ctx.beginPath(); ctx.arc(d.startX, d.startY, len, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    badge(ctx, d.startX, d.startY - len - 14 / scale, distanceLabel(len, gs), scale);
  } else if (d.shape === 'cone') {
    const ang = Math.atan2(dy, dx);
    const half = Math.atan(0.5);
    ctx.beginPath();
    ctx.moveTo(d.startX, d.startY);
    ctx.arc(d.startX, d.startY, len, ang - half, ang + half);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    badge(ctx, d.endX, d.endY - 14 / scale, distanceLabel(len, gs), scale);
  } else if (d.shape === 'cube') {
    const side = Math.max(Math.abs(dx), Math.abs(dy));
    const x = dx < 0 ? d.startX - side : d.startX;
    const y = dy < 0 ? d.startY - side : d.startY;
    ctx.beginPath(); ctx.rect(x, y, side, side); ctx.fill(); ctx.stroke();
    const off = side * 0.18;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + off, y - off);
    ctx.lineTo(x + side + off, y - off); ctx.lineTo(x + side, y);
    ctx.moveTo(x + side, y); ctx.lineTo(x + side + off, y - off);
    ctx.lineTo(x + side + off, y + side - off); ctx.lineTo(x + side, y + side);
    ctx.stroke();
    badge(ctx, x + side / 2, y - 16 / scale, distanceLabel(side, gs), scale);
  } else {
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(4 / scale, (d.width || 6) / scale);
    ctx.beginPath(); ctx.moveTo(d.startX, d.startY); ctx.lineTo(d.endX, d.endY); ctx.stroke();
    if (len > 4) badge(ctx, (d.startX + d.endX) / 2, (d.startY + d.endY) / 2 - 16 / scale, distanceLabel(len, gs), scale);
  }
  ctx.restore();
}

function drawGrid(ctx, map, gs, gridType) {
  const W = map.width || 2000, H = map.height || 2000;
  const ox = map.gridOffsetX || 0, oy = map.gridOffsetY || 0;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (gridType === 'hex') {
    const r = gs / Math.sqrt(3);
    const w = Math.sqrt(3) * r, h = 1.5 * r;
    for (let row = -1; row * h < H + h; row++) {
      for (let col = -1; col * w < W + w; col++) {
        const cx = ox + col * w + (row % 2 ? w / 2 : 0);
        const cy = oy + row * h;
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k + Math.PI / 6;
          const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a);
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }
    }
  } else {
    for (let x = ox % gs; x <= W; x += gs) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = oy % gs; y <= H; y += gs) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  }
  ctx.stroke();
  ctx.restore();
}

function tokenConditions(token, characters) {
  const char = (characters || []).find((c) => c && (c.id === token.characterId || c.name === token.name));
  const fromSheet = char && Array.isArray(char.conditions) ? char.conditions : null;
  if (fromSheet) return fromSheet.map((c) => ({ icon: c.icon || '\u2726', name: c.name || '', color: c.color || '#f59e0b' }));
  return (token.status || []).map((s) => ({ icon: STATUS_ICONS[s] || s, name: s, color: '#f59e0b' }));
}

function drawToken(ctx, t, scene, now, onLoad) {
  const { gs, camera, selectedTokenId, hoveredTokenId, targets, characters, turnState } = scene;
  const scale = camera.scale || 1;
  const s = tokenSizePx(t, gs);
  const cx = (t.x || 0) + s / 2, cy = (t.y || 0) + s / 2;
  const r = s / 2;
  ctx.save();
  if (t.auraRadius) {
    ctx.beginPath();
    ctx.arc(cx, cy, r + (Number(t.auraRadius) || 0) * gs, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(t.auraColor || '#f59e0b', 0.16);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(t.auraColor || '#f59e0b', 0.55);
    ctx.lineWidth = 2 / scale; ctx.stroke();
  }
  const elevation = Number(t.elevation) || 0;
  if (elevation) {
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 0.92, r * 0.8, r * 0.28, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
  }
  const isTurn = turnState && turnState.activeChar && (turnState.activeChar === t.name || turnState.activeChar === t.characterId);
  const isTarget = targets && Object.values(targets).some((v) => v === t.id || v?.tokenId === t.id);
  if (isTurn || isTarget || t.id === selectedTokenId) {
    const pulse = 3 + Math.sin(now / 220) * 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, r + pulse / scale, 0, Math.PI * 2);
    ctx.strokeStyle = isTarget ? '#ef4444' : isTurn ? '#facc15' : '#38bdf8';
    ctx.lineWidth = 3 / scale; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#1f2937'; ctx.fill();
  ctx.save(); ctx.clip();
  const img = getImage(t.imageUrl, onLoad);
  if (img) ctx.drawImage(img, cx - r, cy - r, s, s);
  else {
    ctx.fillStyle = '#374151'; ctx.fillRect(cx - r, cy - r, s, s);
    ctx.fillStyle = '#e5e7eb';
    ctx.font = `bold ${Math.max(14, r)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(t.icon || (t.name || '?').slice(0, 1).toUpperCase(), cx, cy);
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = t.id === hoveredTokenId ? '#fff' : 'rgba(0,0,0,0.85)';
  ctx.lineWidth = Math.max(2 / scale, 2); ctx.stroke();
  const hp = Number(t.hp), maxHp = Number(t.maxHp);
  if (Number.isFinite(hp) && Number.isFinite(maxHp) && maxHp > 0) {
    const pct = Math.max(0, Math.min(1, hp / maxHp));
    const bw = s, bh = Math.max(5 / scale, 5);
    const bx = cx - bw / 2, by = cy - r - bh - 4 / scale;
    ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = pct > 0.5 ? '#22c55e' : pct > 0.25 ? '#eab308' : '#ef4444';
    ctx.fillRect(bx, by, bw * pct, bh);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1 / scale;
    ctx.strokeRect(bx, by, bw, bh);
  }
  const conds = tokenConditions(t, characters).slice(0, 6);
  conds.forEach((c, i) => {
    const a = -Math.PI / 2 + i * 0.62;
    const ix = cx + Math.cos(a) * (r + 9 / scale);
    const iy = cy + Math.sin(a) * (r + 9 / scale);
    ctx.beginPath(); ctx.arc(ix, iy, 10 / scale, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.fill();
    ctx.strokeStyle = c.color; ctx.lineWidth = 1.4 / scale; ctx.stroke();
    ctx.font = `${12 / scale}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(c.icon, ix, iy + 0.5 / scale);
  });
  if (elevation) badge(ctx, cx + r * 0.72, cy - r * 0.82, `\u2191 ${elevation} ft`, scale);
  const label = t.label || t.name || '';
  if (label) {
    const fs = Math.max(9, 10 / scale);
    ctx.font = `bold ${fs}px sans-serif`;
    const w = ctx.measureText(label).width + 12 / scale;
    const y = cy + r + fs * 0.95;
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.beginPath(); ctx.roundRect(cx - w / 2, y - fs * 0.75, w, fs * 1.5, 6 / scale); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, y);
  }
  ctx.restore();
}

function drawFog(ctx, scene, view) {
  const { activeMap: map, gs, tokens, walls, fogCells, isGM, mode, characterName } = scene;
  const W = scene.mapSize?.w || map.width || 2000, H = scene.mapSize?.h || map.height || 2000;
  const off = document.createElement('canvas');
  off.width = Math.max(2, Math.ceil(W / 2)); off.height = Math.max(2, Math.ceil(H / 2));
  const f = off.getContext('2d');
  f.scale(0.5, 0.5);
  f.fillStyle = isGM ? 'rgba(0,0,0,0.62)' : 'rgba(0,0,0,1)';
  f.fillRect(0, 0, W, H);
  f.globalCompositeOperation = 'destination-out';
  const revealed = new Set(fogCells || []);
  f.fillStyle = '#000';
  revealed.forEach((key) => {
    const [cx, cy] = String(key).split(/[, _]/).map(Number);
    if (Number.isFinite(cx) && Number.isFinite(cy)) f.fillRect(cx * gs, cy * gs, gs, gs);
  });
  const blockers = blockingWalls(walls);
  const viewers = (tokens || []).filter((t) => {
    if (t.type === 'monster') return false;
    if (mode === 'player' && characterName && t.name !== characterName && t.characterId !== characterName) return false;
    return true;
  });
  for (const t of viewers) {
    const s = tokenSizePx(t, gs);
    const cx = (t.x || 0) + s / 2, cy = (t.y || 0) + s / 2;
    const range = (Number(t.visionRadius) || 6) * gs;
    const dark = t.visionType === 'darkvision';
    const steps = 72;
    f.beginPath();
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      let dist = range;
      const ex = cx + Math.cos(a) * range, ey = cy + Math.sin(a) * range;
      for (const w of blockers) {
        if (segmentsIntersect(cx, cy, ex, ey, w.startX, w.startY, w.endX, w.endY)) {
          const d = Math.hypot(w.startX - cx, w.startY - cy);
          const d2 = Math.hypot(w.endX - cx, w.endY - cy);
          dist = Math.min(dist, Math.max(gs * 0.6, Math.min(d, d2)));
        }
      }
      const px = cx + Math.cos(a) * dist, py = cy + Math.sin(a) * dist;
      if (i === 0) f.moveTo(px, py); else f.lineTo(px, py);
    }
    f.closePath();
    f.fillStyle = dark ? 'rgba(0,0,0,0.92)' : 'rgba(0,0,0,1)';
    f.fill();
  }
  ctx.save();
  ctx.drawImage(off, 0, 0, W, H);
  ctx.restore();
}

function drawScene(canvas, scene, now, onLoad) {
  const parent = canvas.parentElement;
  if (!parent) return;
  const rect = parent.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(rect.width)), h = Math.max(1, Math.round(rect.height));
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr; canvas.height = h * dpr;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#0b0f17'; ctx.fillRect(0, 0, w, h);
  const map = scene.activeMap || {};
  const cam = scene.camera || { x: 0, y: 0, scale: 1 };
  const scale = cam.scale || 1;
  const bgImg = getImage(map.imageUrl, onLoad); const MW = map.width || (bgImg ? bgImg.naturalWidth : 2000), MH = map.height || (bgImg ? bgImg.naturalHeight : 2000);
  ctx.translate(w / 2 + (cam.x || 0), h / 2 + (cam.y || 0));
  ctx.scale(scale, scale);
  ctx.translate(-MW / 2, -MH / 2);
  const bg = bgImg;
  if (bg) ctx.drawImage(bg, 0, 0, MW, MH);
  else { ctx.fillStyle = '#1a2233'; ctx.fillRect(0, 0, MW, MH); }
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2 / scale;
  ctx.strokeRect(0, 0, MW, MH);
  if (map.showGrid !== false) drawGrid(ctx, { ...map, width: MW, height: MH, gridOffsetX: map.offsetX, gridOffsetY: map.offsetY }, scene.gs, scene.gridType || map.gridType);
  for (const d of scene.drawings || []) drawShape(ctx, d, scene.gs, scale, false);
  if (scene.currentDraw) drawShape(ctx, scene.currentDraw, scene.gs, scale, true);
  for (const wall of scene.walls || []) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = wall.isDoor ? (wall.open ? '#22c55e' : '#f59e0b') : '#f8fafc';
    ctx.lineWidth = Math.max(4 / scale, 4);
    ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 4 / scale;
    ctx.beginPath(); ctx.moveTo(wall.startX, wall.startY); ctx.lineTo(wall.endX, wall.endY); ctx.stroke();
    if (wall.isDoor) {
      const mx = (wall.startX + wall.endX) / 2, my = (wall.startY + wall.endY) / 2;
      ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(mx, my, 11 / scale, 0, Math.PI * 2);
      ctx.fillStyle = wall.open ? '#14532d' : '#78350f'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5 / scale; ctx.stroke();
      ctx.font = `${12 / scale}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(wall.open ? '\uD83D\uDD13' : '\uD83D\uDD12', mx, my);
    }
    ctx.restore();
  }
  if (scene.currentWall) {
    const cw = scene.currentWall;
    ctx.save(); ctx.setLineDash([8 / scale, 6 / scale]);
    ctx.strokeStyle = cw.isDoor ? '#f59e0b' : '#fff'; ctx.lineWidth = 4 / scale;
    ctx.beginPath(); ctx.moveTo(cw.startX, cw.startY); ctx.lineTo(cw.endX, cw.endY); ctx.stroke();
    ctx.restore();
  }
  const sorted = [...(scene.tokens || [])].sort((a, b) => (a.y || 0) - (b.y || 0));
  for (const t of sorted) drawToken(ctx, t, scene, now, onLoad);
  if (scene.fogEnabled) drawFog(ctx, scene);
  if (scene.ruler) {
    const r = scene.ruler;
    ctx.save(); ctx.strokeStyle = '#facc15'; ctx.fillStyle = '#facc15';
    ctx.lineWidth = 3 / scale; ctx.setLineDash([10 / scale, 6 / scale]);
    ctx.beginPath(); ctx.moveTo(r.startX, r.startY); ctx.lineTo(r.endX, r.endY); ctx.stroke();
    ctx.setLineDash([]);
    for (const p of [[r.startX, r.startY], [r.endX, r.endY]]) {
      ctx.beginPath(); ctx.arc(p[0], p[1], 5 / scale, 0, Math.PI * 2); ctx.fill();
    }
    badge(ctx, (r.startX + r.endX) / 2, (r.startY + r.endY) / 2 - 18 / scale,
      distanceLabel(Math.hypot(r.endX - r.startX, r.endY - r.startY), scene.gs), scale);
    ctx.restore();
  }
  if (scene.dragInfo) {
    const d = scene.dragInfo;
    ctx.save(); ctx.strokeStyle = 'rgba(56,189,248,0.9)'; ctx.lineWidth = 2.5 / scale;
    ctx.setLineDash([7 / scale, 5 / scale]);
    ctx.beginPath(); ctx.moveTo(d.fromX, d.fromY); ctx.lineTo(d.toX, d.toY); ctx.stroke();
    ctx.setLineDash([]);
    badge(ctx, d.toX, d.toY - 34 / scale,
      distanceLabel(Math.hypot(d.toX - d.fromX, d.toY - d.fromY), scene.gs), scale);
    ctx.restore();
  }
  for (const p of scene.pings || []) {
    const age = Math.max(0, now - (p.timestamp || p.id || now));
    const phase = (age % 900) / 900;
    ctx.save();
    ctx.strokeStyle = p.color || '#facc15';
    ctx.globalAlpha = 1 - phase;
    ctx.lineWidth = 3.5 / scale;
    ctx.beginPath(); ctx.arc(p.x, p.y, (10 + phase * 42) / scale, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = p.color || '#facc15';
    ctx.beginPath(); ctx.arc(p.x, p.y, 5 / scale, 0, Math.PI * 2); ctx.fill();
    if (p.sender || p.name) badge(ctx, p.x, p.y - 30 / scale, p.sender || p.name, scale);
    ctx.restore();
  }
}

export function BattlemapCanvas({ scene }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const redraw = () => {
    if (canvasRef.current) drawScene(canvasRef.current, sceneRef.current, Date.now(), redraw);
  };
  useEffect(() => { redraw(); });
  useEffect(() => {
    const parent = canvasRef.current && canvasRef.current.parentElement;
    if (!parent || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => redraw());
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);
  const animated = (scene.pings && scene.pings.length) || scene.dragInfo || scene.ruler;
  useEffect(() => {
    if (!animated) return undefined;
    let raf;
    const loop = () => { redraw(); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [animated]);
  return React.createElement('canvas', {
    ref: canvasRef,
    'data-testid': 'battlemap-canvas',
    style: { position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' },
  });
}
