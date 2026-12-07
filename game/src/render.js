// The Last Lighthouse — renderer: every pixel is painted from code.
// Canvas 1280x720 logical, scaled to the window. No images, no assets.
import {
  DIALOGUE_BOX, FIELD, FLOOR_Y, HOTSPOTS, ITEMS, ITEM_ORDER, PALETTE, SCENE_NAMES,
  STRIP_H, TIDE_DEADLINE, choiceRect, stripSlotRect,
} from './config.js';
import { ENDING, ENDING_TITLE } from './story.js';

export const SCREEN_PLAY = 'play';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapText(text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  function vgrad(x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [at, color] of stops) g.addColorStop(at, color);
    return g;
  }

  // --- painted backgrounds -------------------------------------------------
  function drawLampRoom(state, t, rand) {
    // Stone walls, arched storm windows, plank floor.
    ctx.fillStyle = vgrad(0, 0, 0, FIELD.height, [[0, PALETTE.stoneDark], [1, PALETTE.stone]]);
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(0, FLOOR_Y, FIELD.width, FIELD.height - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let y = FLOOR_Y + 28; y < FIELD.height; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke();
    }
    // Storm windows left and right of the lamp.
    for (const wx of [120, 1010]) drawStormWindow(wx, 90, 150, 190, state, t, rand);
    // Stairs doorway (bottom-left).
    ctx.fillStyle = '#171225';
    rr(55, 410, 115, 230, 50); ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 4; rr(55, 410, 115, 230, 50); ctx.stroke();
    ctx.fillStyle = '#0d0a18';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(70, 560 - i * 22, 85, 12);
    // Desk + logbook (right).
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(950, 500, 180, 60);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(950, 500, 180, 10);
    ctx.fillStyle = PALETTE.paper;
    ctx.save(); ctx.translate(1040, 490); ctx.rotate(-0.06);
    ctx.fillRect(-55, -18, 110, 36);
    ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 1;
    for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.moveTo(-45, -8 + i * 9); ctx.lineTo(45, -8 + i * 9); ctx.stroke(); }
    ctx.restore();
    // Drawer cabinet (left).
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(170, 470, 150, 110);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(178, 478, 134, 44);
    ctx.fillRect(178, 528, 134, 44);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(245, 500, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(245, 550, 6, 0, Math.PI * 2); ctx.fill();
    // The great lamp: brass housing, lens, base, gauge.
    drawGreatLamp(state, t);
    // Lens crank wheel (right of the lamp).
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(815, 355, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(815, 355, 10, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      const a = (i * Math.PI) / 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(815, 355);
      ctx.lineTo(815 + Math.cos(a) * 34, 355 + Math.sin(a) * 34);
      ctx.stroke();
    }
  }

  function drawStormWindow(x, y, w, h, state, t, rand) {
    ctx.save();
    rr(x, y, w, h, 40); ctx.clip();
    ctx.fillStyle = vgrad(x, y, x, y + h, [[0, PALETTE.skyTop], [0.6, PALETTE.skyMid], [1, PALETTE.sea]]);
    ctx.fillRect(x, y, w, h);
    // Sea at the bottom of the window, waves rolling with time.
    ctx.fillStyle = PALETTE.sea;
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.68);
    for (let px = 0; px <= w; px += 10) {
      ctx.lineTo(x + px, y + h * 0.68 + Math.sin(px * 0.08 + t * 1.4) * 4);
    }
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    // The Meridian's lights on the horizon (a threat you can see).
    ctx.fillStyle = '#0a0f1e';
    ctx.fillRect(x + w * 0.42, y + h * 0.52, w * 0.2, 10);
    ctx.fillStyle = PALETTE.amber;
    ctx.fillRect(x + w * 0.47, y + h * 0.5, 3, 3);
    ctx.fillRect(x + w * 0.55, y + h * 0.5, 3, 3);
    // Rain streaks (seeded, so a fixed time gives a fixed frame).
    ctx.strokeStyle = 'rgba(200,220,255,0.35)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 14; i += 1) {
      const rx = x + ((rand[i * 2] * w + t * 40) % w);
      const ry = y + ((rand[i * 2 + 1] * h + t * 260) % h);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 14); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 5;
    rr(x, y, w, h, 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  }

  function drawGreatLamp(state, t) {
    const lit = state.flags.lampLit;
    const cx = 640;
    const cy = 210;
    // Beam first (behind the lamp housing) when lit: a slow rotating wedge.
    if (lit) {
      const angle = -0.5 + Math.sin(t * 0.35) * 0.45;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const beam = ctx.createLinearGradient(0, 0, 620, 0);
      beam.addColorStop(0, 'rgba(255,207,110,0.55)');
      beam.addColorStop(1, 'rgba(255,207,110,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(620, -70);
      ctx.lineTo(620, 70);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // Ambient glow over the whole room.
      const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 420);
      glow.addColorStop(0, 'rgba(255,207,110,0.28)');
      glow.addColorStop(1, 'rgba(255,207,110,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    // Brass housing.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 105, cy - 130, 210, 26);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(cx - 95, cy - 118, 190, 12);
    // Brackets joining the top bar to the lens ring.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 108, cy - 106, 12, 18);
    ctx.fillRect(cx + 96, cy - 106, 12, 18);
    // Lens: dark glass when dead, burning amber when lit.
    const lens = ctx.createRadialGradient(cx - 20, cy - 20, 8, cx, cy, 95);
    if (lit) {
      lens.addColorStop(0, '#fff3c4');
      lens.addColorStop(0.5, PALETTE.amberHot);
      lens.addColorStop(1, '#c47f1a');
    } else {
      lens.addColorStop(0, '#3a4157');
      lens.addColorStop(1, '#141824');
    }
    ctx.fillStyle = lens;
    ctx.beginPath(); ctx.arc(cx, cy, 88, 0, Math.PI * 2); ctx.fill();
    // Lens prisms.
    ctx.strokeStyle = lit ? 'rgba(255,240,190,0.8)' : 'rgba(160,180,220,0.25)';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath(); ctx.arc(cx, cy, 30 + Math.abs(i) * 20, -0.9, 0.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 30 + Math.abs(i) * 20, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
    }
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx, cy, 92, 0, Math.PI * 2); ctx.stroke();
    // Base + oil gauge.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 70, cy + 92, 140, 60);
    ctx.fillStyle = '#1c2436';
    ctx.fillRect(600, 345, 80, 65);
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3;
    ctx.strokeRect(600, 345, 80, 65);
    const level = state.flags.oilFilled ? 1 : 0;
    ctx.fillStyle = PALETTE.amber;
    ctx.fillRect(606, 345 + 53 - level * 53, 68, level * 53);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 640, 330);
  }

  function drawStudy(state, t, rand) {
    ctx.fillStyle = vgrad(0, 0, 0, FIELD.height, [[0, '#4a3220'], [1, '#33241a']]);
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(0, FLOOR_Y, FIELD.width, FIELD.height - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    for (let y = FLOOR_Y + 28; y < FIELD.height; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke();
    }
    // Fireplace (left of centre) with a living fire.
    ctx.fillStyle = '#2c2940';
    ctx.fillRect(330, 250, 190, 310);
    // Wooden mantel above the fireplace.
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(320, 238, 210, 16);
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 2;
    ctx.strokeRect(320, 238, 210, 16);
    ctx.fillStyle = '#14101f';
    ctx.fillRect(360, 330, 130, 230);
    const flick = 0.75 + Math.sin(t * 7) * 0.12 + Math.sin(t * 13) * 0.08;
    const fire = ctx.createRadialGradient(425, 480, 8, 425, 480, 110);
    fire.addColorStop(0, `rgba(255,190,80,${0.85 * flick})`);
    fire.addColorStop(0.5, `rgba(220,90,30,${0.5 * flick})`);
    fire.addColorStop(1, 'rgba(220,90,30,0)');
    ctx.fillStyle = fire;
    ctx.beginPath(); ctx.arc(425, 480, 110, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(425, 400);
    ctx.quadraticCurveTo(455, 460, 445, 510);
    ctx.quadraticCurveTo(425, 530, 405, 510);
    ctx.quadraticCurveTo(395, 460, 425, 400);
    ctx.fill();
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(350, 540, 150, 20);
    // Bookshelf (left wall) with coloured spines.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(85, 175, 165, 290);
    const spineColors = ['#7a3b2e', '#2e5a7a', '#5a7a2e', '#7a6a2e', '#4a2e5a', '#8a4a2e'];
    for (let shelf = 0; shelf < 3; shelf += 1) {
      for (let b = 0; b < 8; b += 1) {
        ctx.fillStyle = spineColors[(shelf * 8 + b) % spineColors.length];
        ctx.fillRect(93 + b * 19, 190 + shelf * 92, 15, 72);
      }
    }
    // Tide chart on the wall.
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(690, 135, 190, 135);
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 4;
    ctx.strokeRect(690, 135, 190, 135);
    ctx.strokeStyle = '#2e5a7a'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(700, 230);
    for (let px = 0; px <= 170; px += 10) {
      ctx.lineTo(700 + px, 230 - Math.sin(px * 0.09) * 28 - px * 0.12);
    }
    ctx.stroke();
    ctx.fillStyle = '#8a2a1a';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('04:00', 700, 165);
    ctx.fillStyle = '#2a2118';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Meridian — past the rocks', 700, 258);
    // Oil-store door (right) with a brass padlock while locked.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(1030, 250, 130, 310);
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 4;
    ctx.strokeRect(1030, 250, 130, 310);
    if (state.flags.oilStoreOpen) {
      ctx.fillStyle = '#0d0a18';
      ctx.fillRect(1042, 262, 106, 286);
      ctx.fillStyle = '#8a4a2e';
      ctx.fillRect(1062, 420, 66, 84);
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(1090, 400, 12, 24);
    } else {
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath(); ctx.arc(1095, 400, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.brassDark;
      ctx.fillRect(1087, 400, 16, 22);
    }
    // Window with the Meridian (top-right).
    drawStormWindow(1035, 85, 125, 145, state, t, rand);
    // Doors: up to the Lamp Room (left), out to the Boathouse (right).
    for (const dx of [55, 1185]) {
      ctx.fillStyle = '#171225';
      rr(dx, 410, dx === 55 ? 115 : 90, 230, 40); ctx.fill();
      ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 4;
      rr(dx, 410, dx === 55 ? 115 : 90, 230, 40); ctx.stroke();
    }
  }

  function drawBoathouse(state, t, rand) {
    ctx.fillStyle = vgrad(0, 0, 0, FIELD.height, [[0, '#3a2a1c'], [1, '#241a12']]);
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Wall planks: vertical seams break the brown void.
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 2;
    for (let px = 64; px < FIELD.width; px += 64) {
      ctx.beginPath(); ctx.moveTo(px, 36); ctx.lineTo(px, FLOOR_Y); ctx.stroke();
    }
    // Roof beams (lighter, so they read against the wall).
    ctx.strokeStyle = '#6a4a2c'; ctx.lineWidth = 12;
    for (const bx of [200, 560, 920]) {
      ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx + 120, 120); ctx.stroke();
    }
    // Round moon window: a second focal light in the room.
    ctx.save();
    ctx.beginPath(); ctx.arc(880, 115, 55, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = vgrad(880, 60, 880, 170, [[0, PALETTE.skyTop], [1, PALETTE.sea]]);
    ctx.fillRect(825, 60, 110, 110);
    ctx.fillStyle = '#f2ead8';
    ctx.beginPath(); ctx.arc(898, 92, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(825, 140, 110, 30);
    ctx.restore();
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(880, 115, 55, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(880, 60); ctx.lineTo(880, 170); ctx.stroke();
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(0, FLOOR_Y, FIELD.width, FIELD.height - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let y = FLOOR_Y + 28; y < FIELD.height; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke();
    }
    // Water sloshing at the slip (bottom-right).
    ctx.fillStyle = PALETTE.sea;
    ctx.beginPath();
    ctx.moveTo(760, 640);
    for (let px = 0; px <= 520; px += 12) {
      ctx.lineTo(760 + px, 640 + Math.sin(px * 0.05 + t * 1.8) * 5);
    }
    ctx.lineTo(1280, 720); ctx.lineTo(760, 720); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(180,220,255,0.4)';
    ctx.lineWidth = 2;
    for (let w = 0; w < 3; w += 1) {
      ctx.beginPath();
      for (let px = 0; px <= 480; px += 12) {
        const yy = 655 + w * 18 + Math.sin(px * 0.05 + t * 1.8 + w) * 4;
        if (px === 0) ctx.moveTo(780, yy); else ctx.lineTo(780 + px, yy);
      }
      ctx.stroke();
    }
    // Rowboat (left), lighter wood so it reads against the dark floor.
    ctx.fillStyle = '#7a4a28';
    ctx.beginPath();
    ctx.moveTo(110, 440); ctx.lineTo(380, 440); ctx.lineTo(350, 530); ctx.lineTo(140, 530);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, 440); ctx.lineTo(380, 440); ctx.lineTo(350, 530); ctx.lineTo(140, 530);
    ctx.closePath(); ctx.stroke();
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(180, 460, 130, 12);
    ctx.fillRect(210, 490, 70, 10);
    // Barrel with hoops (mid-floor).
    ctx.fillStyle = '#6a3d22';
    ctx.fillRect(420, 470, 70, 80);
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(420, 490); ctx.lineTo(490, 490); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(420, 530); ctx.lineTo(490, 530); ctx.stroke();
    // Coiled rope (right of the board).
    ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 4;
    for (let r = 8; r <= 24; r += 8) {
      ctx.beginPath(); ctx.arc(940, 528, r, 0, Math.PI * 2); ctx.stroke();
    }
    // Hanging lantern (left-top); warm when the lamp burns again.
    ctx.strokeStyle = '#1a120a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(332, 85); ctx.lineTo(332, 110); ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(312, 110, 40, 12);
    ctx.fillStyle = state.flags.lampLit ? '#ffd27a' : '#2a3348';
    ctx.fillRect(316, 122, 32, 44);
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2;
    ctx.strokeRect(316, 122, 32, 44);
    if (state.flags.lampLit) {
      const lg = ctx.createRadialGradient(332, 144, 4, 332, 144, 70);
      lg.addColorStop(0, 'rgba(255,210,122,0.5)');
      lg.addColorStop(1, 'rgba(255,210,122,0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(332, 144, 70, 0, Math.PI * 2); ctx.fill();
    }
    // Tide bell (right-top) on its rope.
    ctx.strokeStyle = '#1a120a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(1122, 115); ctx.lineTo(1122, 150); ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(1102, 150); ctx.lineTo(1142, 150); ctx.lineTo(1136, 195);
    ctx.quadraticCurveTo(1122, 205, 1108, 195); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(1122, 205, 5, 0, Math.PI * 2); ctx.fill();
    // Fishing net (right) with a dried fish until taken.
    ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath(); ctx.moveTo(985 + i * 32, 460); ctx.lineTo(975 + i * 36, 570); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(975 + i * 36, 460); ctx.lineTo(985 + i * 32, 570); ctx.stroke();
    }
    if (!state.flags.fishTaken) drawIcon('fish', 1057, 505, 1.4);
    // Loose board on the floor (lifts open once Pip is fed).
    ctx.fillStyle = state.flags.boardOpen ? '#1a120a' : PALETTE.woodLight;
    if (state.flags.boardOpen) {
      ctx.fillRect(555, 485, 180, 50);
      ctx.fillStyle = PALETTE.paper;
      ctx.save(); ctx.translate(645, 510); ctx.rotate(-0.15);
      ctx.fillRect(-34, -8, 68, 16);
      ctx.restore();
    } else {
      ctx.fillRect(550, 480, 190, 60);
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 2;
      ctx.strokeRect(550, 480, 190, 60);
    }
    // Door back to the Study (left).
    ctx.fillStyle = '#171225';
    rr(55, 410, 115, 230, 40); ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 4;
    rr(55, 410, 115, 230, 40); ctx.stroke();
  }

  // --- characters ----------------------------------------------------------
  function drawWren(x, facing, t, walking) {
    const bob = walking ? Math.sin(t * 12) * 3 : Math.sin(t * 2) * 1;
    const base = FLOOR_Y;
    ctx.save();
    ctx.translate(x, base + bob);
    ctx.scale(facing, 1);
    // Raincoat: yellow, flared.
    ctx.fillStyle = PALETTE.wrenYellow;
    ctx.beginPath();
    ctx.moveTo(-26, 0); ctx.lineTo(-16, -110); ctx.lineTo(16, -110); ctx.lineTo(26, 0);
    ctx.closePath(); ctx.fill();
    // Red scarf, fluttering.
    ctx.fillStyle = PALETTE.wrenScarf;
    ctx.fillRect(-14, -108, 30, 12);
    ctx.beginPath();
    ctx.moveTo(-14, -102);
    ctx.quadraticCurveTo(-34, -96 + Math.sin(t * 5) * 4, -30, -88);
    ctx.lineTo(-12, -96);
    ctx.closePath(); ctx.fill();
    // Head: hood + face + dark bun.
    ctx.fillStyle = PALETTE.wrenYellow;
    ctx.beginPath(); ctx.arc(0, -128, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath(); ctx.arc(6, -126, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath(); ctx.arc(-6, -146, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a120a';
    ctx.beginPath(); ctx.arc(10, -128, 2, 0, Math.PI * 2); ctx.fill();
    // Legs + boots.
    ctx.fillStyle = '#2a2118';
    const step = walking ? Math.sin(t * 12) * 8 : 0;
    ctx.fillRect(-14 + step, -26, 10, 26);
    ctx.fillRect(4 - step, -26, 10, 26);
    ctx.restore();
  }

  function drawMarlowe(t) {
    const x = 500;
    const base = FLOOR_Y;
    const sway = Math.sin(t * 1.2) * 2;
    ctx.save();
    ctx.translate(x + sway, base);
    // Navy keeper's coat, long.
    ctx.fillStyle = PALETTE.navy;
    ctx.beginPath();
    ctx.moveTo(-34, 0); ctx.lineTo(-24, -150); ctx.lineTo(24, -150); ctx.lineTo(34, 0);
    ctx.closePath(); ctx.fill();
    // Brass buttons.
    ctx.fillStyle = PALETTE.brass;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath(); ctx.arc(0, -130 + i * 26, 4, 0, Math.PI * 2); ctx.fill();
    }
    // Face + white beard.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath(); ctx.arc(0, -168, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.beard;
    ctx.beginPath();
    ctx.moveTo(-14, -158); ctx.lineTo(14, -158); ctx.lineTo(4, -118); ctx.lineTo(-4, -118);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a120a';
    ctx.beginPath(); ctx.arc(-6, -170, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -170, 2, 0, Math.PI * 2); ctx.fill();
    // Keeper's cap.
    ctx.fillStyle = PALETTE.navy;
    ctx.beginPath(); ctx.arc(0, -182, 16, Math.PI, 0); ctx.fill();
    ctx.fillRect(-18, -184, 36, 6);
    ctx.restore();
  }

  function drawPip(state, t) {
    let x = 870;
    let y = 215;
    if (state.pipFlying) {
      const k = Math.min(state.pipTimer / 1.6, 1);
      y = 215 - Math.sin(k * Math.PI) * 130;
      x = 870 + k * 60;
    } else if (state.flags.pipFed) {
      y = 215 + Math.sin(t * 2) * 3;
    }
    ctx.save();
    ctx.translate(x, y);
    // Body: white, grey wing, orange beak.
    ctx.fillStyle = PALETTE.gullWhite;
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.gullGrey;
    const wing = state.pipFlying ? -18 - Math.sin(t * 14) * 10 : -6;
    ctx.beginPath(); ctx.ellipse(-4, wing, 20, 8, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.gullWhite;
    ctx.beginPath(); ctx.arc(22, -12, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e07b2a';
    ctx.beginPath(); ctx.moveTo(30, -14); ctx.lineTo(40, -11); ctx.lineTo(30, -8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a120a';
    ctx.beginPath(); ctx.arc(24, -14, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // --- hotspot markers -----------------------------------------------------
  function drawMarkers(state, t, hover) {
    const hotspots = HOTSPOTS[state.scene];
    const pulse = 0.55 + Math.sin(t * 3) * 0.25;
    for (const h of hotspots) {
      const cx = h.x + h.w / 2;
      const cy = h.y + h.h / 2;
      const isHover = hover && hover.id === h.id;
      const boosted = state.glowBoost && state.glowBoost.has(h.id);
      const alpha = isHover ? 0.95 : boosted ? 0.85 : pulse * 0.6;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = PALETTE.glow;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 12); ctx.lineTo(cx + 9, cy); ctx.lineTo(cx, cy + 12); ctx.lineTo(cx - 9, cy);
      ctx.closePath(); ctx.fill();
      if (isHover || boosted) {
        ctx.globalAlpha = isHover ? 0.9 : 0.5;
        ctx.strokeStyle = PALETTE.glow;
        ctx.lineWidth = 2;
        rr(h.x, h.y, h.w, h.h, 12);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // --- inventory icons -----------------------------------------------------
  function drawIcon(icon, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.lineWidth = 2;
    if (icon === 'key') {
      ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(-8, 0, 8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(18, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(12, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, 7); ctx.stroke();
    } else if (icon === 'can') {
      ctx.fillStyle = '#8a4a2e';
      ctx.fillRect(-12, -8, 22, 20);
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath(); ctx.moveTo(10, -4); ctx.lineTo(20, -12); ctx.lineTo(20, -6); ctx.lineTo(10, 2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = PALETTE.brass;
      ctx.beginPath(); ctx.arc(-12, 2, 6, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    } else if (icon === 'wick') {
      ctx.fillStyle = '#f2ead8';
      rr(-14, -6, 28, 12, 6); ctx.fill();
      ctx.strokeStyle = '#b09a6a';
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.quadraticCurveTo(24, -8, 22, 4); ctx.stroke();
    } else if (icon === 'flint') {
      ctx.fillStyle = '#6a6a72';
      ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(-6, -10); ctx.lineTo(8, -12); ctx.lineTo(14, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd27a';
      ctx.beginPath(); ctx.moveTo(18, -14); ctx.lineTo(20, -6); ctx.lineTo(26, -10); ctx.lineTo(21, -4); ctx.lineTo(24, 2); ctx.lineTo(17, -2); ctx.lineTo(12, -8); ctx.closePath(); ctx.fill();
    } else if (icon === 'fish') {
      ctx.fillStyle = '#c8ccd4';
      ctx.beginPath(); ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-22, -7); ctx.lineTo(-22, 7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1a120a';
      ctx.beginPath(); ctx.arc(8, -1, 1.6, 0, Math.PI * 2); ctx.fill();
    } else if (icon === 'chart') {
      ctx.fillStyle = PALETTE.paper;
      ctx.fillRect(-12, -10, 24, 20);
      ctx.strokeStyle = '#2e5a7a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-9, 4);
      ctx.quadraticCurveTo(-2, -8, 4, -2);
      ctx.quadraticCurveTo(8, 2, 10, -6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // --- HUD, dialogue, strip, ending ---------------------------------------
  function drawHud(state) {
    ctx.fillStyle = 'rgba(10,14,28,0.85)';
    ctx.fillRect(0, 0, FIELD.width, 36);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('THE LAST LIGHTHOUSE', 16, 24);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Tide ${TIDE_DEADLINE} — the Meridian passes the rocks`, FIELD.width / 2, 24);
    ctx.textAlign = 'right';
    ctx.fillText(SCENE_NAMES[state.scene], FIELD.width - 16, 24);
  }

  function drawDialogue(d, hoverChoice) {
    if (!d.active) return;
    const box = DIALOGUE_BOX;
    ctx.fillStyle = 'rgba(12,16,32,0.94)';
    rr(box.x, box.y, box.w, box.h, 10); ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 2;
    rr(box.x, box.y, box.w, box.h, 10); ctx.stroke();
    ctx.fillStyle = PALETTE.amber;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(d.speaker, box.x + 18, box.y + 26);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = '18px Georgia, serif';
    const lines = wrapText(d.text, d.choices ? 850 : 1140);
    lines.slice(0, 3).forEach((line, i) => {
      ctx.fillText(line, box.x + 18, box.y + 54 + i * 24);
    });
    if (d.choices) {
      d.choices.forEach((choice, i) => {
        const r = choiceRect(i);
        ctx.fillStyle = hoverChoice === i ? '#3a2f18' : '#1a2036';
        rr(r.x, r.y, r.w, r.h, 8); ctx.fill();
        ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 1.5;
        rr(r.x, r.y, r.w, r.h, 8); ctx.stroke();
        ctx.fillStyle = PALETTE.hudText;
        ctx.font = '14px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.fillText(choice.label, r.x + 12, r.y + 22);
      });
    } else if (!d.typing && d.text) {
      ctx.fillStyle = 'rgba(232,220,192,0.7)';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('click to continue ▼', box.x + box.w - 14, box.y + box.h - 10);
    }
  }

  function drawStrip(state) {
    ctx.fillStyle = 'rgba(10,14,28,0.92)';
    ctx.fillRect(0, FIELD.height - STRIP_H, FIELD.width, STRIP_H);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(0, FIELD.height - STRIP_H, FIELD.width, 2);
    for (let i = 0; i < ITEM_ORDER.length; i += 1) {
      const item = ITEM_ORDER[i];
      const r = stripSlotRect(i);
      const owned = state.inventory.includes(item);
      const selected = state.selected === item;
      ctx.fillStyle = selected ? '#3a2f18' : '#1a2036';
      rr(r.x, r.y, r.w, r.h, 8); ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.amber : PALETTE.brassDark;
      ctx.lineWidth = selected ? 3 : 1.5;
      rr(r.x, r.y, r.w, r.h, 8); ctx.stroke();
      if (owned) {
        drawIcon(ITEMS[item].icon, r.x + r.w / 2, r.y + 20, 1.1);
        ctx.fillStyle = selected ? PALETTE.amberHot : PALETTE.hudText;
        ctx.font = '11px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(ITEMS[item].name, r.x + r.w / 2, r.y + 46);
      } else {
        ctx.fillStyle = 'rgba(232,220,192,0.25)';
        ctx.font = '18px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('·', r.x + r.w / 2, r.y + 30);
      }
    }
  }

  function drawHoverLabel(input) {
    if (!input.hoverLabel || !input.mouse) return;
    ctx.font = '14px Georgia, serif';
    const w = ctx.measureText(input.hoverLabel).width + 20;
    let x = Math.min(input.mouse.x + 16, FIELD.width - w - 8);
    let y = Math.max(input.mouse.y - 34, 44);
    ctx.fillStyle = 'rgba(12,16,32,0.9)';
    rr(x, y, w, 26, 6); ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 1;
    rr(x, y, w, 26, 6); ctx.stroke();
    ctx.fillStyle = PALETTE.hudText;
    ctx.textAlign = 'left';
    ctx.fillText(input.hoverLabel, x + 10, y + 18);
  }

  function drawEnding(state, d) {
    if (!state.flags.won || d.active) return;
    ctx.fillStyle = 'rgba(8,10,20,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ENDING_TITLE, FIELD.width / 2, 300);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = '20px Georgia, serif';
    const lines = wrapText(ENDING, 760);
    lines.forEach((line, i) => {
      ctx.fillText(line, FIELD.width / 2, 350 + i * 30);
    });
    ctx.fillStyle = 'rgba(232,220,192,0.6)';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('— The Last Lighthouse —', FIELD.width / 2, 350 + lines.length * 30 + 30);
  }

  function draw(state, d, input, t, rand) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    if (state.scene === 'lamp') drawLampRoom(state, t, rand);
    else if (state.scene === 'study') drawStudy(state, t, rand);
    else drawBoathouse(state, t, rand);
    drawMarkers(state, t, input ? input.hover : null);
    if (state.scene === 'study') drawMarlowe(t);
    if (state.scene === 'boathouse') drawPip(state, t);
    const walking = state.wren.targetX !== null;
    drawWren(state.wren.x, state.wren.facing, t, walking);
    drawHud(state);
    drawDialogue(d, input ? input.hoverChoice : -1);
    drawStrip(state);
    if (input) drawHoverLabel(input);
    drawEnding(state, d);
  }

  return { draw };
}

