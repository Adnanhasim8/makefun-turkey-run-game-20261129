// render.js — every pixel of Turkey Run, drawn in canvas: the turkey, Farmer Jed,
// the 5 Hazards, the 12 Feast Foods, the 7 Escape Zones, the HUD, and all 4 screens.
import { FOODS, GROUND_Y, HAZARDS, LANE_X, TUNING, VIEW, ZONES, farmerMood, zoneFor } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTurkey(ctx, x, y, scale, opts) {
  const o = opts || {};
  const bob = o.bob || 0;
  const blink = o.blink ? 0.4 : 1;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  if (o.invulnerable && Math.floor(o.time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  // Tail feather fan
  ctx.fillStyle = '#8d5a2b';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(0, -18);
    ctx.rotate(i * 0.42);
    ctx.beginPath(); ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c97b2d';
    ctx.beginPath(); ctx.ellipse(0, -26, 5, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8d5a2b';
    ctx.restore();
  }
  // Body
  ctx.fillStyle = '#6b4226';
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 28, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8d5a2b';
  ctx.beginPath(); ctx.ellipse(4, -4, 26, 20, 0, 0, Math.PI * 2); ctx.fill();
  // Wing
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath(); ctx.ellipse(-6, 2, 18, 12, -0.4, 0, Math.PI * 2); ctx.fill();
  // Head
  ctx.fillStyle = '#a47148';
  ctx.beginPath(); ctx.arc(26, -30, 15, 0, Math.PI * 2); ctx.fill();
  // Beak + wattle
  ctx.fillStyle = '#f4a259';
  ctx.beginPath(); ctx.moveTo(38, -32); ctx.lineTo(52, -28); ctx.lineTo(38, -24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d62828';
  ctx.beginPath(); ctx.ellipse(34, -18, 4, 8, 0.3, 0, Math.PI * 2); ctx.fill();
  // Eye
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(30, -34, 5 * blink, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(31, -34, 2.5, 0, Math.PI * 2); ctx.fill();
  // Legs
  ctx.strokeStyle = '#f4a259'; ctx.lineWidth = 4;
  const step = Math.sin((o.time || 0) * 14) * 6;
  ctx.beginPath(); ctx.moveTo(-8, 26); ctx.lineTo(-8 + step, 40); ctx.moveTo(8, 26); ctx.lineTo(8 - step, 40); ctx.stroke();
  if (o.dashing) {
    ctx.strokeStyle = 'rgba(255,210,63,0.8)'; ctx.lineWidth = 5;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath(); ctx.moveTo(-40 - i * 16, -10 + i * 8); ctx.lineTo(-70 - i * 16, -10 + i * 8); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawFarmer(ctx, x, y, scale, mood, time, opts) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const sway = Math.sin(time * 6) * 3;
  // Overalls + shirt
  ctx.fillStyle = '#2b50aa';
  roundRect(ctx, -22, -58, 44, 62, 8); ctx.fill();
  ctx.fillStyle = '#d62828';
  roundRect(ctx, -22, -58, 44, 22, 8); ctx.fill();
  ctx.fillStyle = '#2b50aa';
  ctx.fillRect(-22, -40, 8, 26); ctx.fillRect(14, -40, 8, 26);
  // Head + straw hat
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath(); ctx.arc(0, -72, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4d35e';
  ctx.beginPath(); ctx.ellipse(0, -84, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -84, 16, Math.PI, 0); ctx.fill();
  // Angry eyes + moustache
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(-6, -74, 2.5, 0, Math.PI * 2); ctx.arc(6, -74, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath(); ctx.ellipse(0, -64, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
  // Pitchfork, raised and waving
  ctx.save();
  ctx.translate(26, -20 + sway);
  ctx.rotate(0.25);
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(0, -58); ctx.stroke();
  ctx.strokeStyle = '#c0c8d0'; ctx.lineWidth = 3;
  for (const dx of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(dx, -58); ctx.lineTo(dx, -74); ctx.stroke(); }
  ctx.restore();
  // Legs running
  ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 6;
  const step = Math.sin(time * 12) * 8;
  ctx.beginPath(); ctx.moveTo(-10, 2); ctx.lineTo(-10 + step, 26); ctx.moveTo(10, 2); ctx.lineTo(10 - step, 26); ctx.stroke();
  ctx.restore();
  // Mood bubble (skipped on end screens, where the card carries the text)
  if (opts && opts.noBubble) { ctx.restore(); return; }
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRect(ctx, x - 90, y - 170, 190, 44, 10); ctx.fill();
  ctx.fillStyle = mood.colour;
  ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(mood.name, x + 5, y - 152);
  ctx.fillStyle = '#333';
  ctx.font = '13px sans-serif';
  ctx.fillText(mood.taunt, x + 5, y - 134);
}

function drawHazard(ctx, ob, time) {
  const x = LANE_X[ob.lane];
  const y = ob.y;
  const h = HAZARDS[ob.kind];
  ctx.save();
  if (ob.kind === 'knife') {
    ctx.save();
    ctx.translate(x, y - 30);
    ctx.rotate(0.15 + Math.sin(time * 3 + ob.wobble) * 0.05);
    ctx.fillStyle = '#e8edf2';
    ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(14, 10); ctx.lineTo(-14, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8d5a2b';
    roundRect(ctx, -9, 10, 18, 34, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(-4, -40, 4, 40);
    ctx.restore();
    ctx.fillStyle = '#d62828';
    ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('CARVING KNIFE — JUMP!', x, y + 78);
  } else if (ob.kind === 'oven') {
    ctx.translate(x, y - 40);
    ctx.fillStyle = '#3d2b26';
    roundRect(ctx, -55, -50, 110, 100, 10); ctx.fill();
    ctx.fillStyle = '#ff5400';
    ctx.beginPath(); ctx.ellipse(0, 10, 34, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.ellipse(0, 12, 20, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c0c8d0';
    ctx.fillRect(-40, -40, 80, 8);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('OVEN', 0, -24);
    ctx.fillStyle = '#d62828';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('OVEN BLAST — JUMP!', 0, 118);
  } else if (ob.kind === 'pumpkin') {
    const spin = time * 4 + ob.wobble;
    ctx.save();
    ctx.translate(x, y - 20);
    ctx.rotate(Math.sin(spin) * 0.2);
    ctx.fillStyle = '#ff7b00';
    ctx.beginPath(); ctx.ellipse(0, 0, 42, 38, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c96a2e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 38, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(-6, -8); ctx.lineTo(-10, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(6, -8); ctx.lineTo(14, -8); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(16, 10); ctx.lineTo(8, 18); ctx.lineTo(-8, 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#588157';
    ctx.fillRect(-3, -46, 6, 12);
    ctx.restore();
    ctx.fillStyle = '#d62828';
    ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ROLLING PUMPKIN — SWITCH LANE!', x, y + 78);
  } else if (ob.kind === 'net') {
    ctx.translate(x, y - 30);
    ctx.strokeStyle = '#a47148'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, 48, 52, 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath(); ctx.moveTo(i * 18, -48); ctx.lineTo(i * 18, 48); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-48, i * 18); ctx.lineTo(48, i * 18); ctx.stroke();
    }
    ctx.fillStyle = '#d62828';
    ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText("FARMER'S NET — DASH (SPACE)!", 0, 108);
  } else if (ob.kind === 'slick') {
    ctx.translate(x, y);
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath(); ctx.ellipse(0, 0, 58, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a9713a';
    ctx.beginPath(); ctx.ellipse(-12, -3, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d62828';
    ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('GRAVY SLICK — SWITCH LANE!', 0, 44);
  }
  ctx.restore();
}

function drawFood(ctx, ob, time) {
  const x = LANE_X[ob.lane];
  const y = ob.y + Math.sin(time * 3 + ob.lane) * 4;
  const food = FOODS.find((f) => f.id === ob.foodId) || FOODS[0];
  ctx.save();
  ctx.translate(x, y - 20);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = food.colour;
  ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(food.emoji, 0, 1);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif';
  ctx.fillText(food.label.toUpperCase(), 0, 40);
  ctx.restore();
}

function drawScenery(ctx, zone, time, distance) {
  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, zone.sky);
  sky.addColorStop(1, '#f7ede2');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, 560);
  // Sun + clouds
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(1120, 90, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy, s] of [[220, 90, 1], [520, 60, 0.8], [820, 120, 1.1]]) {
    ctx.beginPath();
    ctx.ellipse(cx + ((time * 6) % 1400) - 700, cy, 60 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant hills / rooftops by zone
  ctx.fillStyle = zone.accent;
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 5; i += 1) {
    const hx = ((i * 320 - distance * 0.6) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath(); ctx.ellipse(hx, 560, 220, 70, 0, Math.PI, 0); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Ground
  ctx.fillStyle = zone.ground;
  ctx.fillRect(0, 560, VIEW.width, 240);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, 560, VIEW.width, 8);
  // Lane guides
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 4;
  ctx.setLineDash([26, 22]);
  for (const x of [520, 760]) {
    ctx.beginPath(); ctx.moveTo(x, 570); ctx.lineTo(x, 800); ctx.stroke();
  }
  ctx.setLineDash([]);
  // Scrolling ground texture: leaves / hay / tiles by zone
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (let i = 0; i < 24; i += 1) {
    const gx = ((i * 137 - distance * 3) % 1400 + 1400) % 1400 - 60;
    const gy = 590 + ((i * 53) % 190);
    ctx.beginPath(); ctx.ellipse(gx, gy, 10, 5, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  // Zone dressing on the verges
  ctx.font = '34px sans-serif'; ctx.textAlign = 'center';
  const leftEmoji = ['🌾', '🌽', '🎃', '🌾', '🥕', '🍳', '🌲'][ZONES.indexOf(zone)] || '🍂';
  const rightEmoji = ['🏠', '🌽', '🎃', '🐄', '🥕', '🔥', '🌲'][ZONES.indexOf(zone)] || '🍂';
  ctx.fillText(leftEmoji, 90, 620);
  ctx.fillText(rightEmoji, 1190, 620);
  ctx.fillText(leftEmoji, 150, 740);
  ctx.fillText(rightEmoji, 1130, 740);
}

function drawHud(ctx, world) {
  const p = world.player;
  // Top bar
  ctx.fillStyle = 'rgba(43,26,14,0.88)';
  roundRect(ctx, 16, 12, 1248, 92, 14); ctx.fill();
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 36, 50);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`DISTANCE ${Math.floor(world.distance)} m / 3000 m`, 36, 82);
  // Feathers (lives)
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText('FEATHERS', 560, 42);
  for (let i = 0; i < TUNING.featherLives; i += 1) {
    ctx.font = '28px sans-serif';
    ctx.fillText(i < world.feathers ? '🪶' : '·', 560 + i * 34, 78);
  }
  // Foods collected
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`FEAST ${world.collected.size}/12`, 800, 42);
  ctx.font = '16px sans-serif'; ctx.fillStyle = '#ffd23f';
  ctx.fillText(`foods eaten: ${world.foodsEaten}`, 800, 78);
  // Zone
  ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText(world.zone().name, 1060, 42);
  ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
  ctx.fillText(`zone ${world.zoneIndex + 1} of 7`, 1060, 78);
  // Farmer gap bar
  const mood = farmerMood(world.gap);
  ctx.fillStyle = 'rgba(43,26,14,0.88)';
  roundRect(ctx, 16, 112, 1248, 46, 12); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif';
  ctx.fillText('FARMER JED', 36, 142);
  const barX = 180, barW = 700;
  ctx.fillStyle = '#3d2b26';
  roundRect(ctx, barX, 122, barW, 24, 8); ctx.fill();
  const frac = Math.max(0, Math.min(1, world.gap / 40));
  ctx.fillStyle = mood.colour;
  roundRect(ctx, barX, 122, barW * frac, 24, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 17px sans-serif';
  ctx.fillText(`${Math.max(0, world.gap).toFixed(1)} m behind — ${mood.name}`, 900, 142);
  // Dash meter
  const dashFrac = p.dashCooldown <= 0 ? 1 : 1 - p.dashCooldown / TUNING.dashCooldown;
  ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif';
  ctx.fillText('GOBBLE BURST [SPACE]', 36, 190);
  ctx.fillStyle = '#3d2b26';
  roundRect(ctx, 240, 176, 220, 18, 8); ctx.fill();
  ctx.fillStyle = dashFrac >= 1 ? '#ffd23f' : '#e07a3f';
  roundRect(ctx, 240, 176, 220 * dashFrac, 18, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText(dashFrac >= 1 ? 'READY!' : 'recharging…', 472, 190);
  // Toast message
  if (world.messageTimer > 0 && world.message) {
    ctx.fillStyle = 'rgba(43,26,14,0.85)';
    const w = ctx.measureText(world.message).width + 36;
    roundRect(ctx, (VIEW.width - w) / 2, 210, w, 40, 10); ctx.fill();
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(world.message, VIEW.width / 2, 238);
    ctx.textAlign = 'left';
  }
}

function drawMouseButtons(ctx, screen) {
  if (screen !== SCREEN_PLAY) return;
  const btns = [
    { id: 'left', label: '◀', x: 24, y: 700, w: 84, h: 64 },
    { id: 'right', label: '▶', x: 120, y: 700, w: 84, h: 64 },
    { id: 'jump', label: 'JUMP', x: 1060, y: 700, w: 100, h: 64 },
    { id: 'dash', label: 'DASH', x: 1170, y: 700, w: 86, h: 64 },
  ];
  ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center';
  for (const b of btns) {
    ctx.fillStyle = 'rgba(43,26,14,0.75)';
    roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2;
    roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 40);
  }
  ctx.textAlign = 'left';
}
export function mouseButtons() {
  return [
    { id: 'left', x: 24, y: 700, w: 84, h: 64 },
    { id: 'right', x: 120, y: 700, w: 84, h: 64 },
    { id: 'jump', x: 1060, y: 700, w: 100, h: 64 },
    { id: 'dash', x: 1170, y: 700, w: 86, h: 64 },
  ];
}

function drawTitle(ctx, best, time) {
  ctx.fillStyle = '#2b1a0e';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawScenery(ctx, ZONES[0], time, 0);
  // Big title card
  ctx.fillStyle = 'rgba(43,26,14,0.92)';
  roundRect(ctx, 190, 60, 900, 300, 20); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4;
  roundRect(ctx, 190, 60, 900, 300, 20); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('🦃 TURKEY RUN 🦃', 640, 140);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('7 Zones  ·  12 Dishes  ·  1 Great Escape', 640, 190);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#f7ede2';
  ctx.fillText('Thanksgiving is coming. Farmer Jed has the oven hot and the', 640, 232);
  ctx.fillText('carving knife out. Run 3,000 m to Freedom Woods — or dinner.', 640, 262);
  ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 19px sans-serif';
  ctx.fillText('Farmer Jed chases in 4 moods · 5 hazards · 3 feathers · Gobble Burst dash', 640, 302);
  ctx.fillText('Collect all 12 Feast Foods for the FULL FEAST bonus (+500)', 640, 332);
  // Turkey + farmer on the card's lawn
  drawTurkey(ctx, 480, 520, 1.5, { time, bob: Math.sin(time * 3) * 4 });
  drawFarmer(ctx, 830, 560, 1.1, farmerMood(8), time);
  // How to play
  ctx.fillStyle = 'rgba(43,26,14,0.92)';
  roundRect(ctx, 190, 600, 900, 128, 14); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText('HOW TO PLAY — keyboard or mouse', 640, 630);
  ctx.font = '18px sans-serif'; ctx.fillStyle = '#f7ede2';
  ctx.fillText('← → / A D switch lane   ·   ↑ / W jump the knife & oven   ·   SPACE Gobble Burst through the net', 640, 660);
  ctx.fillText('Eat feast foods to push Farmer Jed back. 3 hits or a closed gap = CAUGHT. 3,000 m = ESCAPED.', 640, 688);
  if (best > 0) {
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 19px sans-serif';
    ctx.fillText(`BEST SCORE: ${best}`, 640, 716);
  }
  // Start button
  ctx.fillStyle = '#d62828';
  roundRect(ctx, 520, 736, 240, 52, 12); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 26px sans-serif';
  ctx.fillText('▶  START RUN', 640, 771);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, world, best, time) {
  const escaped = world.escaped;
  ctx.fillStyle = escaped ? 'rgba(47,82,51,0.94)' : 'rgba(120,20,20,0.94)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawScenery(ctx, escaped ? ZONES[6] : ZONES[5], time, world.distance);
  ctx.fillStyle = 'rgba(20,12,6,0.88)';
  roundRect(ctx, 240, 90, 800, 470, 20); ctx.fill();
  ctx.strokeStyle = escaped ? '#7fb069' : '#ef8354'; ctx.lineWidth = 4;
  roundRect(ctx, 240, 90, 800, 470, 20); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#a7f3a7' : '#ffb4a2';
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText(escaped ? '🦃 ESCAPED!' : '😱 CAUGHT!', 640, 180);
  ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
  ctx.fillText(
    escaped
      ? 'The turkey reached Freedom Woods — no Thanksgiving dinner this year!'
      : 'Farmer Jed got his turkey. The oven was already hot…',
    640, 224);
  ctx.font = 'bold 26px sans-serif'; ctx.fillStyle = '#ffd23f';
  ctx.fillText(`SCORE ${Math.floor(world.score)}   ·   DISTANCE ${Math.floor(world.distance)} m`, 640, 280);
  ctx.font = '20px sans-serif'; ctx.fillStyle = '#f7ede2';
  ctx.fillText(`Feast foods: ${world.collected.size}/12 types, ${world.foodsEaten} eaten  ·  Near misses: ${world.nearMisses}`, 640, 316);
  ctx.fillText(`Hazards dodged: ${world.hazardsDodged}  ·  Gobble Bursts: ${world.dashesUsed}  ·  Feathers left: ${world.feathers}`, 640, 346);
  ctx.fillText(`Reached zone ${world.zoneIndex + 1} of 7 — ${world.zone().name}`, 640, 376);
  ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`BEST SCORE: ${Math.max(best, Math.floor(world.score))}`, 640, 412);
  if (escaped) drawTurkey(ctx, 640, 532, 1.0, { time, bob: Math.sin(time * 3) * 4 });
  else drawFarmer(ctx, 640, 532, 1.0, farmerMood(2), time, { noBubble: true });
  // Restart button
  ctx.fillStyle = '#d62828';
  roundRect(ctx, 500, 590, 280, 54, 12); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 26px sans-serif';
  ctx.fillText('↻  RUN AGAIN  (R)', 640, 626);
  ctx.font = '18px sans-serif'; ctx.fillStyle = '#f7ede2';
  ctx.fillText('Click RUN AGAIN or press R — same farm, fresh legs.', 640, 668);
  ctx.textAlign = 'left';
}

export function render(ctx, screen, world, best, time, paused) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (screen === SCREEN_TITLE) { drawTitle(ctx, best, time); return; }
  const zone = zoneFor(world.distance);
  drawScenery(ctx, zone, time, world.distance);
  // Farmer Jed runs in from the left, closer when the gap is small.
  const farmerX = 150 - Math.min(120, world.gap * 3);
  drawFarmer(ctx, farmerX, 660, 0.9, farmerMood(world.gap), time);
  // Obstacles, far ones first
  const sorted = [...world.obstacles].sort((a, b) => a.y - b.y);
  for (const ob of sorted) {
    if (ob.kind === 'food') drawFood(ctx, ob, time);
    else drawHazard(ctx, ob, time);
  }
  drawTurkey(ctx, world.player.x, world.player.y, 1.0, {
    time, bob: world.player.jumping ? 0 : Math.sin(time * 10) * 3,
    invulnerable: world.player.invulnerable > 0, dashing: world.player.dashing > 0,
  });
  drawHud(ctx, world);
  drawMouseButtons(ctx, screen);
  if (screen === SCREEN_OVER) drawEnd(ctx, world, best, time);
  if (paused && screen === SCREEN_PLAY) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 52px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED — press P', 640, 400);
    ctx.textAlign = 'left';
  }
}
