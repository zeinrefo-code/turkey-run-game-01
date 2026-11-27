// Everything the eye sees, drawn with the canvas alone: an autumn farmyard
// that slides into the barn and then the kitchen, a plump turkey mid-escape,
// the farmer hot on its tail, and the screens around the run.
import {
  DUCK_H, GOAL_M, GROUND_Y, HEIGHT, STAGES, TURKEY_H, TURKEY_W, TURKEY_X, WIDTH,
} from './config.js';
import { KIND_CRATE, KIND_FENCE, KIND_HAY, KIND_KNIFE, KIND_OVEN, KIND_POT } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mix = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${mix[0]},${mix[1]},${mix[2]})`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function sky(stage, progress) {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    const from = STAGES[stage].sky[0];
    const to = STAGES[stage].sky[1];
    const next = STAGES[Math.min(stage + 1, STAGES.length - 1)];
    g.addColorStop(0, lerpColor(from, next.sky[0], progress * 0.6));
    g.addColorStop(1, lerpColor(to, next.sky[1], progress * 0.6));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WIDTH, GROUND_Y);
    // Low autumn sun.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(1080, 110, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,243,196,0.35)';
    ctx.beginPath();
    ctx.arc(1080, 110, 70, 0, Math.PI * 2);
    ctx.fill();
  }

  function clouds(scrolled) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    const spots = [[200, 90], [620, 60], [980, 150], [420, 170]];
    for (const [x, y] of spots) {
      const cx = ((x - scrolled * 0.08) % 1400 + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.ellipse(cx, y, 70, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 40, y + 6, 50, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function hills(stage, scrolled) {
    ctx.fillStyle = STAGES[stage].hill;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= WIDTH; x += 40) {
      const wx = x + scrolled * 0.25;
      ctx.lineTo(x, GROUND_Y - 60 - Math.sin(wx * 0.004) * 34 - Math.sin(wx * 0.011) * 14);
    }
    ctx.lineTo(WIDTH, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    // Distant trees and, per stage, a farmhouse, a barn or the kitchen roof.
    ctx.fillStyle = '#7a4a21';
    for (let i = 0; i < 6; i += 1) {
      const tx = ((i * 260 - scrolled * 0.35) % 1500 + 1500) % 1500 - 100;
      ctx.fillRect(tx, GROUND_Y - 118, 10, 58);
      ctx.beginPath();
      ctx.arc(tx + 5, GROUND_Y - 130, 34, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 0) {
      ctx.fillStyle = '#f4ead8';
      ctx.fillRect(880, GROUND_Y - 190, 220, 130);
      ctx.fillStyle = '#a33d2a';
      ctx.beginPath();
      ctx.moveTo(860, GROUND_Y - 190);
      ctx.lineTo(990, GROUND_Y - 250);
      ctx.lineTo(1120, GROUND_Y - 190);
      ctx.closePath();
      ctx.fill();
    } else if (stage === 1) {
      ctx.fillStyle = '#8a3b26';
      ctx.fillRect(860, GROUND_Y - 200, 240, 140);
      ctx.fillStyle = '#5d2417';
      ctx.beginPath();
      ctx.moveTo(850, GROUND_Y - 200);
      ctx.lineTo(980, GROUND_Y - 268);
      ctx.lineTo(1110, GROUND_Y - 200);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f4ead8';
      ctx.beginPath();
      ctx.arc(980, GROUND_Y - 150, 34, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#6b4a2f';
      ctx.fillRect(840, GROUND_Y - 210, 280, 150);
      ctx.fillStyle = '#3d2a1a';
      ctx.fillRect(880, GROUND_Y - 260, 40, 60);
      ctx.fillRect(1020, GROUND_Y - 260, 40, 60);
      ctx.fillStyle = '#ffcf5c';
      for (let i = 0; i < 3; i += 1) ctx.fillRect(880 + i * 80, GROUND_Y - 170, 44, 54);
    }
  }

  function ground(scrolled) {
    ctx.fillStyle = '#8a5a24';
    ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
    ctx.fillStyle = '#a06c2f';
    ctx.fillRect(0, GROUND_Y, WIDTH, 10);
    ctx.fillStyle = '#7a4a1c';
    for (let i = 0; i < 40; i += 1) {
      const x = ((i * 173 - scrolled) % 1400 + 1400) % 1400 - 60;
      ctx.fillRect(x, GROUND_Y + 26 + (i % 3) * 26, 26, 4);
    }
    ctx.strokeStyle = '#5f7a2e';
    ctx.lineWidth = 3;
    for (let i = 0; i < 24; i += 1) {
      const x = ((i * 211 - scrolled * 1.0) % 1400 + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x - 4, GROUND_Y - 12);
      ctx.moveTo(x + 6, GROUND_Y);
      ctx.lineTo(x + 10, GROUND_Y - 10);
      ctx.stroke();
    }
  }

  function drawTurkey(x, yTop, h, phase, ducking, invuln, blinkOn) {
    if (invuln > 0 && !blinkOn) return;
    const hgt = h;
    const y = yTop + hgt;
    const legSwing = Math.sin(phase) * 10;
    const bodyY = y - (ducking ? 26 : 34);
    ctx.save();
    ctx.translate(x, 0);
    // Legs.
    ctx.strokeStyle = '#e8a33d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(18, bodyY + 16);
    ctx.lineTo(18 + legSwing, y - 2);
    ctx.moveTo(38, bodyY + 16);
    ctx.lineTo(38 - legSwing, y - 2);
    ctx.stroke();
    // Tail feathers fanned behind.
    ctx.fillStyle = '#8a5a2b';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(6, bodyY + 2);
      ctx.rotate(-0.5 + i * 0.32);
      ctx.beginPath();
      ctx.ellipse(-16, -14, 9, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#c98a3d';
    for (let i = -1; i <= 1; i += 1) {
      ctx.save();
      ctx.translate(6, bodyY + 2);
      ctx.rotate(-0.35 + i * 0.35);
      ctx.beginPath();
      ctx.ellipse(-13, -12, 6, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(28, bodyY, 30, ducking ? 20 : 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a06c2f';
    ctx.beginPath();
    ctx.ellipse(28, bodyY + 4, 22, ducking ? 14 : 18, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#5d3a17';
    ctx.beginPath();
    ctx.ellipse(24, bodyY - 2 + Math.sin(phase * 2) * 2, 16, 9, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Neck and head.
    const headX = 56;
    const headY = bodyY - (ducking ? 22 : 38);
    ctx.strokeStyle = '#c96a3d';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(48, bodyY - 14);
    ctx.lineTo(headX - 2, headY + 6);
    ctx.stroke();
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath();
    ctx.arc(headX, headY, 12, 0, Math.PI * 2);
    ctx.fill();
    // Beak, wattle, eye.
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.moveTo(headX + 10, headY - 2);
    ctx.lineTo(headX + 24, headY + 3);
    ctx.lineTo(headX + 10, headY + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d94f3d';
    ctx.beginPath();
    ctx.ellipse(headX + 12, headY + 10, 4, 7, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(headX + 4, headY - 3, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFarmer(x, yTop, phase) {
    const y = yTop + 92;
    const legSwing = Math.sin(phase) * 12;
    ctx.save();
    ctx.translate(x, 0);
    ctx.strokeStyle = '#3a2c1c';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(20, y - 46);
    ctx.lineTo(20 + legSwing, y - 2);
    ctx.moveTo(40, y - 46);
    ctx.lineTo(40 - legSwing, y - 2);
    ctx.stroke();
    // Overalls.
    ctx.fillStyle = '#3d6ea5';
    ctx.fillRect(8, y - 84, 46, 42);
    ctx.fillStyle = '#c94f3d';
    ctx.fillRect(8, y - 84, 46, 16);
    // Arms reaching forward, one holding a pitchfork.
    ctx.strokeStyle = '#e8b88a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(48, y - 76);
    ctx.lineTo(72, y - 60);
    ctx.stroke();
    ctx.strokeStyle = '#8a6a3d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(66, y - 92);
    ctx.lineTo(80, y - 40);
    ctx.stroke();
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(80 + i * 5, y - 40);
      ctx.lineTo(84 + i * 5, y - 56);
      ctx.stroke();
    }
    // Head with straw hat and angry moustache.
    ctx.fillStyle = '#e8b88a';
    ctx.beginPath();
    ctx.arc(30, y - 96, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c95c';
    ctx.beginPath();
    ctx.ellipse(30, y - 106, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(18, y - 122, 24, 16);
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(24, y - 88, 14, 4);
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(24, y - 100, 2.4, 0, Math.PI * 2);
    ctx.arc(36, y - 100, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawObstacle(ob) {
    ctx.save();
    if (ob.kind === KIND_FENCE) {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(ob.x, ob.y + 8, ob.w, 12);
      ctx.fillRect(ob.x, ob.y + 38, ob.w, 12);
      ctx.fillStyle = '#6b4420';
      ctx.fillRect(ob.x + 2, ob.y, 6, ob.h);
      ctx.fillRect(ob.x + ob.w - 8, ob.y, 6, ob.h);
    } else if (ob.kind === KIND_HAY) {
      ctx.fillStyle = '#d9a53d';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a87c22';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2 - 8, ob.h / 2 - 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (ob.kind === KIND_CRATE) {
      ctx.fillStyle = '#a8763e';
      ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
      ctx.strokeStyle = '#7a5222';
      ctx.lineWidth = 4;
      ctx.strokeRect(ob.x + 2, ob.y + 2, ob.w - 4, ob.h - 4);
      ctx.beginPath();
      ctx.moveTo(ob.x, ob.y);
      ctx.lineTo(ob.x + ob.w, ob.y + ob.h);
      ctx.moveTo(ob.x + ob.w, ob.y);
      ctx.lineTo(ob.x, ob.y + ob.h);
      ctx.stroke();
    } else if (ob.kind === KIND_OVEN) {
      ctx.fillStyle = '#4a4a52';
      ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
      ctx.fillStyle = '#2c2c34';
      ctx.fillRect(ob.x + 10, ob.y + 14, ob.w - 20, 44);
      ctx.fillStyle = '#ff8c3d';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, ob.y + 36, 22, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd23d';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, ob.y + 36, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c0c0c8';
      ctx.fillRect(ob.x + 12, ob.y + ob.h - 22, ob.w - 24, 10);
    } else if (ob.kind === KIND_POT) {
      ctx.fillStyle = '#5a5a66';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h - 8, ob.w / 2, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(ob.x + 4, ob.y + 10, ob.w - 8, ob.h - 18);
      ctx.fillStyle = '#7a7a88';
      ctx.fillRect(ob.x, ob.y, ob.w, 12);
      ctx.fillStyle = '#e8e0c8';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, ob.y + 8, ob.w / 2 - 10, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (ob.kind === KIND_KNIFE) {
      const top = ob.y + Math.sin(ob.swing) * 10;
      ctx.strokeStyle = '#3d2a1a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ob.x + ob.w / 2, 0);
      ctx.lineTo(ob.x + ob.w / 2, top + 10);
      ctx.stroke();
      // Hanging carving knife, blade down.
      ctx.fillStyle = '#4a2c14';
      ctx.fillRect(ob.x + 4, top, ob.w - 8, 34);
      ctx.fillStyle = '#d8d8e0';
      ctx.beginPath();
      ctx.moveTo(ob.x + 2, top + 34);
      ctx.lineTo(ob.x + ob.w - 2, top + 34);
      ctx.lineTo(ob.x + ob.w / 2, top + ob.h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f4f4f8';
      ctx.beginPath();
      ctx.moveTo(ob.x + 6, top + 38);
      ctx.lineTo(ob.x + ob.w / 2, top + ob.h - 8);
      ctx.lineTo(ob.x + ob.w / 2, top + 44);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCorn(corn) {
    const bob = Math.sin(corn.bob) * 3;
    ctx.save();
    ctx.translate(corn.x, corn.y + bob);
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 9, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a93d';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.arc(i * 5, -2, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5f9e3d';
    ctx.beginPath();
    ctx.moveTo(-12, 4);
    ctx.lineTo(-20, 12);
    ctx.lineTo(-8, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function hud(state) {
    ctx.fillStyle = 'rgba(30,18,8,0.55)';
    ctx.fillRect(16, 14, 420, 86);
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${state.score}`, 30, 48);
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(`${Math.floor(state.distanceM)} m / ${GOAL_M} m  ·  ${STAGES[state.stageIndex].name}`, 30, 78);
    // Lives as hearts.
    for (let i = 0; i < 3; i += 1) {
      const x = 470 + i * 44;
      ctx.fillStyle = i < state.lives ? '#e84f5c' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(x, 40, 13, 0, Math.PI * 2);
      ctx.arc(x + 20, 40, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 8, 46);
      ctx.lineTo(x + 28, 46);
      ctx.lineTo(x + 10, 66);
      ctx.closePath();
      ctx.fill();
    }
    // Escape progress bar.
    ctx.fillStyle = 'rgba(30,18,8,0.55)';
    ctx.fillRect(WIDTH - 316, 14, 300, 34);
    ctx.fillStyle = '#3d6b2e';
    ctx.fillRect(WIDTH - 306, 24, 280 * Math.min(1, state.distanceM / GOAL_M), 14);
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌲 FOREST GATE', WIDTH - 166, 36);
    ctx.textAlign = 'left';
    // Farmer closing in?
    if (state.farmerGap < 70 && !state.over) {
      ctx.fillStyle = '#ff5c3d';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ THE FARMER IS RIGHT BEHIND YOU!', WIDTH / 2, 140);
      ctx.textAlign = 'left';
    }
  }

  function panel(title, lines, accent) {
    ctx.fillStyle = 'rgba(28,16,6,0.78)';
    const w = 760;
    const h = 150 + lines.length * 44;
    const x = (WIDTH - w) / 2;
    const y = (HEIGHT - h) / 2 - 20;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = accent;
    ctx.font = 'bold 54px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, WIDTH / 2, y + 82);
    ctx.fillStyle = '#fff3c4';
    ctx.font = '24px system-ui, sans-serif';
    lines.forEach((line, i) => ctx.fillText(line, WIDTH / 2, y + 132 + i * 44));
    ctx.textAlign = 'left';
  }

  function draw(state, screen, best) {
    const stage = state.stageIndex;
    const progress = Math.min(1, (state.distanceM - STAGES[stage].from) / 340);
    sky(stage, progress);
    clouds(state.scrolled);
    hills(stage, state.scrolled);
    ground(state.scrolled);
    const blinkOn = Math.floor(state.time * 12) % 2 === 0;

    if (screen === SCREEN_TITLE) {
      drawTurkey(560, GROUND_Y - TURKEY_H, TURKEY_H, state.player.runPhase, false, 0, true);
      drawFarmer(380, GROUND_Y - 92, state.player.runPhase);
      ctx.fillStyle = 'rgba(28,16,6,0.45)';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.fillStyle = '#ffcf5c';
      ctx.font = 'bold 92px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GOBBLE DASH', WIDTH / 2, 190);
      ctx.fillStyle = '#fff3c4';
      ctx.font = 'bold 34px system-ui, sans-serif';
      ctx.fillText("The turkey's great Thanksgiving escape", WIDTH / 2, 246);
      ctx.font = '24px system-ui, sans-serif';
      ctx.fillText('Outrun the farmer · Jump the fences · Duck the carving knife', WIDTH / 2, 300);
      ctx.fillText('Dodge the oven — reach the forest gate at 1000 m!', WIDTH / 2, 336);
      ctx.fillStyle = '#ffcf5c';
      ctx.font = 'bold 28px system-ui, sans-serif';
      ctx.fillText('SPACE / CLICK to jump  ·  ↓ to duck  ·  P pause  ·  M mute', WIDTH / 2, 420);
      ctx.fillStyle = '#fff3c4';
      ctx.font = '22px system-ui, sans-serif';
      ctx.fillText('Press SPACE or click to start', WIDTH / 2, 470);
      if (best > 0) ctx.fillText(`Best score: ${best}`, WIDTH / 2, 510);
      ctx.textAlign = 'left';
      return;
    }

    for (const corn of state.corns) drawCorn(corn);
    for (const ob of state.obstacles) drawObstacle(ob);
    const farmerX = TURKEY_X - state.farmerGap - 84;
    drawFarmer(farmerX, GROUND_Y - 92, state.player.runPhase);
    const p = state.player;
    drawTurkey(p.x, p.y, p.ducking ? DUCK_H : TURKEY_H, p.runPhase, p.ducking, p.invuln, blinkOn);
    // Forest gate at the end of the track.
    if (state.distanceM > GOAL_M - 120) {
      const gateX = WIDTH - (GOAL_M - state.distanceM) * 12 - 40;
      ctx.fillStyle = '#2e5d2a';
      ctx.fillRect(gateX, GROUND_Y - 190, 26, 190);
      ctx.fillRect(gateX + 150, GROUND_Y - 190, 26, 190);
      ctx.fillStyle = '#3d7a35';
      ctx.fillRect(gateX, GROUND_Y - 210, 202, 26);
      ctx.fillStyle = '#fff3c4';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FOREST', gateX + 100, GROUND_Y - 186);
      ctx.textAlign = 'left';
    }
    hud(state);

    if (screen === SCREEN_PAUSED) {
      panel('PAUSED', ['Press P or SPACE to keep running'], '#ffcf5c');
    } else if (screen === SCREEN_OVER) {
      if (state.escaped) {
        panel('ESCAPED! 🎉', [
          `The turkey made it to the forest — ${Math.floor(state.distanceM)} m, score ${state.score}`,
          `Best score: ${best}`,
          'Press R or SPACE to run again',
        ], '#7ddc5c');
      } else {
        panel('CAUGHT! 🍗', [
          'The farmer got his Thanksgiving dinner…',
          `${Math.floor(state.distanceM)} m escaped · score ${state.score} · best ${best}`,
          'Press R or SPACE to try again',
        ], '#ff5c3d');
      }
    }
  }

  return { draw };
}
