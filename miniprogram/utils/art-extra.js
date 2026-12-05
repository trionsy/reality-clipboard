(function (root, factory) {
  const RC_CONFIG = root.RC_CONFIG || (typeof require === 'function' ? require('./config.js') : null);
  const U = root.U || (typeof require === 'function' ? require('./util.js') : null);
  const Art = root.Art || (typeof require === 'function' ? require('./art.js') : null);
  const api = factory(RC_CONFIG, U, Art);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.ArtExtra = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (RC_CONFIG, U, Art) {
  const { INK } = RC_CONFIG;
  const {
    rr, line, label, tape, blob, drawDogEar, townBackdrop, morph, FONT,
    paperPanel, extrudeRight, glossSphere, woodGrain, drawAmbientDust, ct
  } = Art;

  // ---------- 第四关：下雨不带伞 ----------
  function drawPoster(ctx, t = 0) {
    const p = { x: 58, y: 104, w: 128, h: 152 };
    paperPanel(ctx, p.x, p.y, p.w, p.h, INK.white, '#F5ECD8', 3, true);
    tape(ctx, p.x + p.w / 2 - 22, p.y - 7, 44, 14, -2);

    const sg = ctx.createLinearGradient(0, p.y + 10, 0, p.y + 92);
    sg.addColorStop(0, '#CEE6E0');
    sg.addColorStop(1, '#F6E8BE');
    ctx.fillStyle = sg;
    ctx.fillRect(p.x + 8, p.y + 10, p.w - 16, p.h - 42);

    const seaG = ctx.createLinearGradient(0, p.y + 92, 0, p.y + 120);
    seaG.addColorStop(0, INK.tealLight);
    seaG.addColorStop(1, INK.tealDark);
    ctx.fillStyle = seaG;
    ctx.fillRect(p.x + 8, p.y + 92, p.w - 16, 28);
    // Shimmer wave
    ctx.strokeStyle = 'rgba(255,253,246,.45)';
    ctx.lineWidth = 1.4;
    line(ctx, p.x + 22, p.y + 104, p.x + 56, p.y + 104);
    line(ctx, p.x + 68, p.y + 111, p.x + 102, p.y + 111);

    // Radiant Sun (Source R(108, 134, 58, 58))
    const sx = 137, sy = 163;
    ctx.save();
    const g = ctx.createRadialGradient(sx, sy, 6, sx, sy, 38);
    g.addColorStop(0, 'rgba(255,224,132,.7)');
    g.addColorStop(1, 'rgba(227,180,72,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(sx, sy, 38, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.ochre;
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 + t * 0.25;
      line(ctx, sx + Math.cos(a) * 20, sy + Math.sin(a) * 20, sx + Math.cos(a) * 26.5, sy + Math.sin(a) * 26.5);
    }
    glossSphere(ctx, sx, sy, 17, '#FFF3B0', INK.gold, INK.ochreDark);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(sx, sy, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    label(ctx, ct('sunCoast'), p.x + p.w / 2, p.y + p.h - 11, 12.5, INK.outline, 'center', 'alphabetic', true);
  }

  function drawFlowerbed(ctx) {
    extrudeRight(ctx, 164, 344, 134, 52, 8, 4, INK.clayDark);
    paperPanel(ctx, 164, 344, 134, 52, INK.clayLight, INK.clay, 2, true);
    paperPanel(ctx, 158, 336, 146, 12, '#E09C7C', INK.clay, 2, false);

    // Mushroom Stem
    paperPanel(ctx, 221, 296, 20, 42, INK.white, '#E5DCC5', 5, false);

    // 3D Shaded Mushroom Cap (Source R(188, 250, 86, 54))
    ctx.fillStyle = '#EFE3C6';
    ctx.beginPath(); ctx.ellipse(231, 296, 40, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.8; ctx.stroke();

    const mg = ctx.createRadialGradient(218, 272, 6, 231, 290, 46);
    mg.addColorStop(0, INK.appleLight);
    mg.addColorStop(0.65, INK.apple);
    mg.addColorStop(1, INK.appleDark);
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(231, 296, 40, 10, 0, 0, Math.PI);
    ctx.arc(231, 296, 40, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = INK.white;
    [[208, 282, 5.8], [226, 268, 7.2], [250, 280, 5.8], [239, 288, 3.6]].forEach(([x, y, r]) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    });

    // Grass tufts
    ctx.strokeStyle = INK.teal;
    ctx.lineWidth = 2.2;
    [[174, 336], [186, 336], [274, 336], [286, 336]].forEach(([gx, gy]) => {
      line(ctx, gx, gy, gx - 4, gy - 10);
      line(ctx, gx, gy, gx + 4, gy - 9);
    });
  }

  function drawShelter(ctx) {
    extrudeRight(ctx, 682, 224, 180, 14, 8, 4, INK.slateDark);
    paperPanel(ctx, 682, 224, 180, 14, INK.slateLight, INK.slate, 2, true);
    paperPanel(ctx, 692, 238, 10, 158, INK.slateLight, INK.slateDark, 1, false);
    paperPanel(ctx, 844, 238, 10, 158, INK.slateLight, INK.slateDark, 1, false);

    // Reflective glass back panel
    const gl = ctx.createLinearGradient(702, 238, 844, 368);
    gl.addColorStop(0, 'rgba(230,245,242,.62)');
    gl.addColorStop(1, 'rgba(186,216,212,.42)');
    ctx.fillStyle = gl;
    ctx.fillRect(702, 238, 142, 130);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.8;
    ctx.strokeRect(702, 238, 142, 130);
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 5;
    line(ctx, 720, 354, 774, 254);

    // Bus totem sign
    glossSphere(ctx, 736, 292, 18.5, INK.tealLight, INK.teal, INK.tealDark);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(736, 292, 18.5, 0, Math.PI * 2); ctx.stroke();
    label(ctx, ct('bus'), 736, 296, 11, INK.white, 'center', 'alphabetic', true);

    // Bench
    paperPanel(ctx, 764, 344, 68, 11, INK.ochreLight, INK.ochreDark, 2, true);
    ctx.fillStyle = INK.slateDark;
    ctx.fillRect(772, 355, 6, 41);
    ctx.fillRect(818, 355, 6, 41);
  }

  function drawStorm(ctx, lv, t) {
    const clear = lv.cut && lv.cut.sunClear ? lv.cut.sunClear : 0;
    const canopy = lv.cut && lv.cut.canopy ? lv.cut.canopy : 0;
    const alpha = 1 - clear;
    if (alpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = alpha;
      // Soft rainy atmospheric veil
      const veil = ctx.createLinearGradient(0, 150, 0, 396);
      veil.addColorStop(0, 'rgba(62,78,96,.18)');
      veil.addColorStop(1, 'rgba(62,78,96,.04)');
      ctx.fillStyle = veil;
      ctx.fillRect(354, 150, 276, canopy >= 1 ? 74 : 246);

      // Slanted rain streaks
      ctx.strokeStyle = 'rgba(72,102,130,.62)';
      ctx.lineWidth = 1.7;
      for (let i = 0; i < 34; i++) {
        const rx = 362 + ((i * 27 + t * 55) % 262);
        const ry = 172 + ((i * 43 + t * 290) % 220);
        if (canopy >= 1 && ry > 218) continue;
        line(ctx, rx, ry, rx - 5.5, ry + 15);
      }

      // Layered 2.5D Storm Clouds
      ctx.fillStyle = '#384654';
      blob(ctx, [[418, 142, 36], [466, 124, 44], [524, 128, 42], [574, 142, 34]]);
      ctx.fillStyle = '#536577';
      blob(ctx, [[414, 134, 35], [462, 116, 44], [520, 120, 42], [572, 136, 33], [490, 144, 36]]);
      ctx.fillStyle = '#40505F';
      ctx.fillRect(390, 144, 200, 24);

      // Expanding puddle ripples
      ctx.strokeStyle = 'rgba(70,98,125,.52)';
      ctx.lineWidth = 1.6;
      const rip = (t * 1.4) % 1;
      ctx.beginPath(); ctx.ellipse(492, 405, 24 + rip * 22, 4 + rip * 2.5, 0, 0, Math.PI * 2); ctx.stroke();
      const rip2 = (t * 1.4 + 0.5) % 1;
      ctx.beginPath(); ctx.ellipse(445, 412, 14 + rip2 * 16, 3 + rip2 * 1.8, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    if (clear > 0.05) {
      ctx.save();
      ctx.globalAlpha = clear;
      const cx = 492, cy = 396;
      [
        [182, 'rgba(218,86,68,.46)'],
        [170, 'rgba(232,178,64,.48)'],
        [158, 'rgba(82,168,128,.46)'],
        [146, 'rgba(66,138,176,.44)']
      ].forEach(([rad, col]) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(cx, cy, rad, Math.PI, 0); ctx.stroke();
      });
      ctx.restore();
    }
  }

  function drawL4(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    townBackdrop(ctx, 396, 22, t);

    const gw = ctx.createLinearGradient(0, 396, 0, 520);
    gw.addColorStop(0, '#EBDDC0');
    gw.addColorStop(1, '#DAC8A2');
    ctx.fillStyle = gw;
    ctx.fillRect(20, 396, 920, 124);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    ctx.lineWidth = 2;
    line(ctx, 20, 396, 940, 396);

    objs.push({ kind: 'poster', rect: { x: 58, y: 104, w: 128, h: 152 } });
    drawPoster(ctx, t);

    objs.push({ kind: 'flowerbed', rect: { x: 164, y: 250, w: 134, h: 146 } });
    drawFlowerbed(ctx);

    objs.push({ kind: 'shelter', rect: { x: 674, y: 212, w: 194, h: 184 } });
    drawShelter(ctx);

    objs.push({ kind: 'storm', rect: { x: 356, y: 78, w: 274, h: 114 } });
    drawStorm(ctx, lv, t);
  }

  function drawL4Mech(ctx, lv, t) {
    const cut = lv.cut;
    if (cut.umbrellaFly != null && cut.umbrellaFly < 1 && lv.cutScrap) {
      const w = lv.walker;
      morph(ctx, lv.cutScrap, { x: w.x - 30, y: w.y - 84, w: 64, h: 36 }, cut.umbrellaFly, 1);
    }
    if (cut.sunFly != null) {
      const p = cut.sunFly;
      if (p < 1 && lv.cutScrap) {
        morph(ctx, lv.cutScrap, { x: 462, y: 92, w: 62, h: 62 }, p, 1);
      } else {
        const sx = 493, sy = 123;
        ctx.save();
        const sg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 66);
        sg.addColorStop(0, 'rgba(255,224,132,.65)');
        sg.addColorStop(1, 'rgba(255,224,132,0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(sx, sy, 66, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = INK.ochre;
        ctx.lineWidth = 3;
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6 + t * 0.45;
          line(ctx, sx + Math.cos(a) * 26, sy + Math.sin(a) * 26, sx + Math.cos(a) * 36, sy + Math.sin(a) * 36);
        }
        glossSphere(ctx, sx, sy, 22, '#FFF5BC', INK.gold, INK.ochreDark);
        ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(sx, sy, 22, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
    if (cut.canopy != null) {
      const p = cut.canopy;
      if (p < 1 && lv.cutScrap) {
        morph(ctx, lv.cutScrap, { x: 330, y: 224, w: 360, h: 16 }, p, 1);
      } else {
        paperPanel(ctx, 330, 224, 360, 14, INK.slateLight, INK.slateDark, 2, true);
        paperPanel(ctx, 346, 238, 8, 158, INK.clayLight, INK.clayDark, 1, false);
        paperPanel(ctx, 666, 238, 8, 158, INK.clayLight, INK.clayDark, 1, false);
      }
    }
  }

  // ---------- 第五关：睡大觉的橘猫 ----------
  function drawFishSign(ctx) {
    const r = { x: 52, y: 118, w: 134, h: 74 };
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2.2;
    line(ctx, r.x + 28, r.y - 18, r.x + 28, r.y);
    line(ctx, r.x + r.w - 28, r.y - 18, r.x + r.w - 28, r.y);
    extrudeRight(ctx, r.x, r.y, r.w, r.h, 5, 4, '#9B6540');
    paperPanel(ctx, r.x, r.y, r.w, r.h, '#DA9E74', '#BA7C52', 6, true);
    woodGrain(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 4);

    // Roasted Wooden Fish (Source R(62, 128, 114, 54))
    const fg = ctx.createLinearGradient(76, 138, 148, 172);
    fg.addColorStop(0, '#F5CB68');
    fg.addColorStop(1, '#C4882A');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.ellipse(112, 155, 36, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(146, 155); ctx.lineTo(168, 140); ctx.lineTo(164, 155); ctx.lineTo(168, 170);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK.outline;
    ctx.beginPath(); ctx.arc(92, 151, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#734427'; ctx.lineWidth = 1.8;
    line(ctx, 108, 144, 108, 166);
    line(ctx, 120, 143, 120, 167);
  }

  function drawAlarmClock(ctx, x, y, ring = 0) {
    ctx.save();
    ctx.translate(x, y);
    if (ring > 0) ctx.rotate(Math.sin(ring * 55) * 0.16);
    // Brass feet
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 3;
    line(ctx, -11, 18, -15, 24);
    line(ctx, 11, 18, 15, 24);
    // Twin glossy bells
    glossSphere(ctx, -16, -18, 8.5, '#F28B7E', INK.apple, INK.appleDark);
    glossSphere(ctx, 16, -18, 8.5, '#F28B7E', INK.apple, INK.appleDark);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-16, -18, 8.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(16, -18, 8.5, 0, Math.PI * 2); ctx.stroke();
    // Top hammer
    line(ctx, 0, -21, 0, -27);
    line(ctx, -4, -27, 4, -27);

    // Body & face
    glossSphere(ctx, 0, 0, 21.5, '#EC7669', INK.apple, INK.appleDark);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 21.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = INK.white;
    ctx.beginPath(); ctx.arc(0, 0, 15.5, 0, Math.PI * 2); ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    line(ctx, 0, 0, 0, -9);
    line(ctx, 0, 0, 7.5, 3);
    ctx.fillStyle = INK.gold;
    ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawCat(ctx, lv, t) {
    const cx = lv.catX ?? 516;
    const cy = lv.catY ?? 404;
    const st = lv.catState || 'sleep';
    const dir = lv.catDir ?? 1;

    ctx.save();
    ctx.translate(cx, cy);
    if (dir < 0) ctx.scale(-1, 1);

    ctx.fillStyle = 'rgba(36,28,20,.18)';
    ctx.beginPath();
    ctx.ellipse(0, -2, st === 'sleep' ? 88 : 58, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const furG = ctx.createRadialGradient(-16, -54, 12, 0, -34, 82);
    furG.addColorStop(0, '#F6A866');
    furG.addColorStop(0.65, INK.cat);
    furG.addColorStop(1, INK.catDark);

    if (st === 'sleep') {
      const br = Math.sin(t * 2.1) * 3.2;
      // Plush curling tail
      ctx.strokeStyle = INK.cat;
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(64, -18);
      ctx.quadraticCurveTo(98, -24 + Math.sin(t * 2) * 8, 84, -52);
      ctx.stroke();
      ctx.strokeStyle = INK.catDark;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(84, -52, 4, 0, Math.PI * 2); ctx.stroke();

      // Plump shaded body
      ctx.fillStyle = furG;
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(6, -34, 73, 36 + br * 0.45, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Cream belly highlight
      ctx.fillStyle = 'rgba(255,244,218,.42)';
      ctx.beginPath(); ctx.ellipse(10, -14, 48, 12, 0, 0, Math.PI * 2); ctx.fill();
      // Tabby stripes
      ctx.fillStyle = INK.catDark;
      [-20, 4, 28].forEach(sx => {
        ctx.beginPath(); ctx.ellipse(sx, -56, 7.5, 13, 0.2, 0, Math.PI * 2); ctx.fill();
      });

      // Ears with soft pink inner triangles
      ctx.fillStyle = INK.cat;
      ctx.beginPath(); ctx.moveTo(-64, -46); ctx.lineTo(-70, -78); ctx.lineTo(-46, -60); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-34, -60); ctx.lineTo(-22, -79); ctx.lineTo(-16, -48); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F2B1A8';
      ctx.beginPath(); ctx.moveTo(-61, -50); ctx.lineTo(-65, -69); ctx.lineTo(-50, -58); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-31, -58); ctx.lineTo(-23, -70); ctx.lineTo(-20, -52); ctx.closePath(); ctx.fill();

      // Head
      ctx.fillStyle = furG;
      ctx.beginPath(); ctx.ellipse(-44, -36, 31, 26.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Rosy cheeks
      ctx.fillStyle = 'rgba(235,120,104,.35)';
      ctx.beginPath(); ctx.ellipse(-59, -29, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-29, -29, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
      // Sleeping eyes
      ctx.strokeStyle = INK.outline; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(-54, -36, 6, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(-34, -36, 6, 0.2, Math.PI - 0.2); ctx.stroke();
      // Pink nose & whiskers
      ctx.fillStyle = '#E88A82';
      ctx.beginPath(); ctx.arc(-44, -29, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(41,40,33,.6)'; ctx.lineWidth = 1.2;
      line(ctx, -64, -31, -82, -34); line(ctx, -64, -27, -82, -25);
      line(ctx, -24, -31, -6, -34); line(ctx, -24, -27, -6, -25);
      ctx.restore();

      const zt = (t * 0.9) % 1;
      ctx.save();
      ctx.globalAlpha = 1 - zt;
      label(ctx, 'Z', cx - 64, cy - 84 - zt * 24, 18, INK.slate, 'center', 'alphabetic', true);
      label(ctx, 'z', cx - 46, cy - 96 - zt * 28, 14, INK.slate, 'center', 'alphabetic', true);
      ctx.restore();
    } else {
      const bounce = st === 'walkToBowl' ? Math.abs(Math.sin(t * 14)) * 3.5 : 0;
      ctx.translate(0, -bounce);
      ctx.strokeStyle = INK.cat;
      ctx.lineWidth = 11.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(40, -28);
      ctx.quadraticCurveTo(64, -56, 56, -74 + Math.sin(t * 4) * 6);
      ctx.stroke();

      ctx.fillStyle = furG;
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 2;
      rr(ctx, -40, -52, 82, 38, 18); ctx.fill(); ctx.stroke();
      ctx.fillRect(-30, -18, 12, 18); ctx.fillRect(18, -18, 12, 18);
      ctx.strokeRect(-30, -18, 12, 18); ctx.strokeRect(18, -18, 12, 18);

      ctx.beginPath(); ctx.moveTo(-48, -62); ctx.lineTo(-54, -90); ctx.lineTo(-32, -74); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-22, -74); ctx.lineTo(-10, -90); ctx.lineTo(-6, -62); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-32, -56, 22.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (st === 'eating') {
        ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(-40, -57, 4.5, Math.PI, 0); ctx.stroke();
        ctx.beginPath(); ctx.arc(-24, -57, 4.5, Math.PI, 0); ctx.stroke();
      } else {
        ctx.fillStyle = INK.outline;
        ctx.beginPath(); ctx.arc(-40, -58, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-24, -58, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = INK.white;
        ctx.beginPath(); ctx.arc(-39, -59, 1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-23, -59, 1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#E88A82';
      ctx.beginPath(); ctx.arc(-32, -51, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawL5(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    townBackdrop(ctx, 404, 41, t);

    paperPanel(ctx, 20, 72, 290, 332, '#F4E9CE', '#E8D9B8', 2, false);

    // High Arch Gate Platform (Right)
    extrudeRight(ctx, 674, 216, 174, 188, 12, 5, INK.clayDark);
    paperPanel(ctx, 674, 216, 174, 188, INK.clayLight, INK.clay, 2, true);
    paperPanel(ctx, 664, 204, 194, 14, INK.slateLight, INK.slateDark, 2, true);
    ctx.fillStyle = INK.teal;
    rr(ctx, 712, 290, 64, 114, 28); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();

    // Ground
    const gw = ctx.createLinearGradient(0, 404, 0, 520);
    gw.addColorStop(0, '#EFE2C4'); gw.addColorStop(1, '#DECBA6');
    ctx.fillStyle = gw;
    ctx.fillRect(20, 404, 920, 116);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    line(ctx, 20, 404, 940, 404);

    // Window & Alarm Clock
    const wg = ctx.createLinearGradient(222, 154, 314, 236);
    wg.addColorStop(0, '#627C88'); wg.addColorStop(1, '#3A4D56');
    ctx.fillStyle = wg;
    ctx.fillRect(222, 154, 92, 82);
    ctx.strokeStyle = INK.white; ctx.lineWidth = 4;
    ctx.strokeRect(222, 154, 92, 82);
    paperPanel(ctx, 214, 232, 108, 12, '#DA9E74', '#B5774B', 2, true);
    objs.push({ kind: 'clock', rect: { x: 238, y: 166, w: 60, h: 62 } });
    drawAlarmClock(ctx, 268, 204, 0);

    objs.push({ kind: 'fishSign', rect: { x: 52, y: 118, w: 134, h: 74 } });
    drawFishSign(ctx);

    // Ceramic Cat Bowl
    objs.push({ kind: 'bowl', rect: { x: 134, y: 372, w: 80, h: 32 } });
    ctx.fillStyle = INK.white;
    ctx.beginPath();
    ctx.moveTo(140, 382); ctx.lineTo(208, 382); ctx.lineTo(198, 404); ctx.lineTo(150, 404);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, ct('meow'), 174, 398, 12.5, INK.apple, 'center', 'alphabetic', true);

    // Empty Parcel Box (Source R(38, 330, 74, 72))
    objs.push({ kind: 'catBox', rect: { x: 38, y: 330, w: 74, h: 72 } });
    extrudeRight(ctx, 42, 348, 66, 54, 6, 3, '#A87A4B');
    paperPanel(ctx, 42, 348, 66, 54, '#DBAE7A', '#C3925D', 2, true);
    ctx.fillStyle = '#E6BF92';
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(42, 348); ctx.lineTo(34, 332); ctx.lineTo(68, 336); ctx.lineTo(75, 348); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(108, 348); ctx.lineTo(116, 332); ctx.lineTo(82, 336); ctx.lineTo(75, 348); ctx.closePath(); ctx.fill(); ctx.stroke();
    label(ctx, ct('parcel'), 75, 381, 13, INK.outline, 'center', 'alphabetic', true);

    if (lv.catState !== 'inBox') {
      objs.push({ kind: 'cat', rect: { x: 412, y: 268, w: 204, h: 136 } });
      drawCat(ctx, lv, t);
    }
    drawAmbientDust(ctx, t, 'day');
  }

  function drawL5Mech(ctx, lv, t) {
    const cut = lv.cut;
    if (cut.fishFly != null) {
      const p = cut.fishFly;
      if (p < 1 && lv.cutScrap) morph(ctx, lv.cutScrap, { x: 142, y: 356, w: 64, h: 32 }, p, 1);
      else {
        ctx.fillStyle = INK.ochre;
        ctx.beginPath(); ctx.ellipse(174, 378, 28, 10, -0.1, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,253,246,.85)'; ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          const sx = 158 + i * 16;
          line(ctx, sx, 362, sx + Math.sin(t * 4 + i) * 4, 344);
        }
      }
    }
    if (cut.alarmRing != null) {
      const ax = 486, ay = 282;
      if (cut.alarmFly != null && cut.alarmFly < 1 && lv.cutScrap) {
        morph(ctx, lv.cutScrap, { x: ax - 24, y: ay - 24, w: 48, h: 48 }, cut.alarmFly, 1);
      } else {
        drawAlarmClock(ctx, ax, ay, cut.alarmRing);
        if (cut.alarmRing > 0) {
          ctx.save();
          ctx.strokeStyle = INK.apple; ctx.lineWidth = 2.2;
          const r = 28 + ((t * 40) % 18);
          ctx.beginPath(); ctx.arc(ax, ay, r, -0.6, 0.6); ctx.stroke();
          ctx.beginPath(); ctx.arc(ax, ay, r, Math.PI - 0.6, Math.PI + 0.6); ctx.stroke();
          label(ctx, ct('ring'), ax, ay - 36, 15, INK.apple, 'center', 'alphabetic', true);
          ctx.restore();
        }
      }
    }
    if (cut.boxFly != null) {
      const bp = cut.boxPos || { x: 760, y: 204 };
      const target = { x: bp.x - 36, y: bp.y - 54, w: 72, h: 54 };
      if (cut.boxFly < 1 && lv.cutScrap) {
        morph(ctx, lv.cutScrap, target, cut.boxFly, 1);
      } else {
        ctx.save();
        if (lv.catState === 'inBox') {
          ctx.strokeStyle = INK.cat; ctx.lineWidth = 10; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(bp.x + 28, bp.y - 26);
          ctx.quadraticCurveTo(bp.x + 50, bp.y - 52, bp.x + 42, bp.y - 68 + Math.sin(t * 4) * 5);
          ctx.stroke();
          ctx.fillStyle = INK.cat; ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(bp.x - 20, bp.y - 56); ctx.lineTo(bp.x - 24, bp.y - 78); ctx.lineTo(bp.x - 6, bp.y - 64); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(bp.x + 6, bp.y - 64); ctx.lineTo(bp.x + 24, bp.y - 78); ctx.lineTo(bp.x + 20, bp.y - 56); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(bp.x, bp.y - 52, 24, 19, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = INK.outline;
          ctx.beginPath(); ctx.arc(bp.x - 9, bp.y - 52, 4, 0.2, Math.PI - 0.2); ctx.stroke();
          ctx.beginPath(); ctx.arc(bp.x + 9, bp.y - 52, 4, 0.2, Math.PI - 0.2); ctx.stroke();
        }
        paperPanel(ctx, target.x, target.y + 8, target.w, target.h - 8, '#DBAE7A', '#C3925D', 2, true);
        label(ctx, ct('parcel'), bp.x, bp.y - 16, 13, INK.outline, 'center', 'alphabetic', true);
        ctx.restore();
      }
    }
  }

  // ---------- 第六关：方向反了！ ----------
  function drawL6(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    const bg = ctx.createLinearGradient(0, 56, 0, 408);
    bg.addColorStop(0, '#F2EAD4'); bg.addColorStop(1, '#E5DAC0');
    ctx.fillStyle = bg;
    ctx.fillRect(20, 56, 920, 352);
    ctx.strokeStyle = 'rgba(76,57,37,.09)';
    ctx.lineWidth = 1;
    for (let x = 60; x < 920; x += 80) line(ctx, x, 56, x, 408);

    const gw = ctx.createLinearGradient(0, 408, 0, 520);
    gw.addColorStop(0, '#E3D3B3'); gw.addColorStop(1, '#D3C09A');
    ctx.fillStyle = gw;
    ctx.fillRect(20, 408, 920, 112);
    ctx.strokeStyle = 'rgba(76,57,37,.24)'; ctx.lineWidth = 2;
    line(ctx, 20, 408, 940, 408);

    // Overhead Lightbox Arrow Sign (Source R(64, 118, 166, 54))
    objs.push({ kind: 'signBoard', rect: { x: 54, y: 108, w: 186, h: 74 } });
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2.4;
    line(ctx, 84, 56, 84, 108); line(ctx, 210, 56, 210, 108);
    paperPanel(ctx, 54, 108, 186, 74, INK.white, '#EAE3CF', 6, true);
    paperPanel(ctx, 64, 118, 166, 54, INK.ochreLight, INK.ochre, 3, false);
    ctx.fillStyle = INK.outline;
    for (let i = 0; i < 3; i++) {
      const ax = 90 + i * 48, ay = 145;
      ctx.beginPath();
      ctx.moveTo(ax, ay); ctx.lineTo(ax + 16, ay - 12); ctx.lineTo(ax + 16, ay - 5);
      ctx.lineTo(ax + 32, ay - 5); ctx.lineTo(ax + 32, ay + 5);
      ctx.lineTo(ax + 16, ay + 5); ctx.lineTo(ax + 16, ay + 12);
      ctx.closePath(); ctx.fill();
    }

    // Workbench & Vintage Tape Deck
    objs.push({ kind: 'desk', rect: { x: 64, y: 240, w: 232, h: 168 } });
    paperPanel(ctx, 80, 304, 14, 104, INK.clay, INK.clayDark, 1, false);
    paperPanel(ctx, 266, 304, 14, 104, INK.clay, INK.clayDark, 1, false);
    paperPanel(ctx, 64, 290, 232, 15, '#DC9F73', '#B8784D', 3, true);
    woodGrain(ctx, 68, 291, 224, 12, 2);

    paperPanel(ctx, 76, 226, 212, 64, INK.slateLight, INK.slateDark, 7, true);
    const paused = lv.cut && lv.cut.beltPaused;
    [114, 150].forEach(rx => {
      ctx.fillStyle = INK.white;
      ctx.beginPath(); ctx.arc(rx, 258, 12.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.save();
      ctx.translate(rx, 258);
      if (!paused) ctx.rotate(t * 2.8);
      line(ctx, -6.5, 0, 6.5, 0);
      line(ctx, 0, -6.5, 0, 6.5);
      ctx.restore();
    });
    // Pause key (Source R(180, 246, 56, 44))
    paperPanel(ctx, 180, 246, 56, 44, INK.ochreLight, INK.ochreDark, 5, false);
    ctx.fillStyle = INK.outline;
    ctx.fillRect(198, 256, 7, 24);
    ctx.fillRect(211, 256, 7, 24);
    // Eject key (Source R(240, 244, 42, 46))
    paperPanel(ctx, 240, 244, 42, 46, INK.tealLight, INK.tealDark, 5, false);
    ctx.fillStyle = INK.white;
    ctx.beginPath();
    ctx.moveTo(261, 254); ctx.lineTo(250, 268); ctx.lineTo(272, 268); ctx.closePath();
    ctx.fill();
    ctx.fillRect(250, 272, 22, 5);

    // Industrial Conveyor Belt
    const dir = lv.cut && lv.cut.beltDir != null ? lv.cut.beltDir : -1;
    objs.push({ kind: 'belt', rect: { x: 334, y: 344, w: 316, h: 64 } });
    paperPanel(ctx, 366, 388, 16, 20, INK.clay, INK.clayDark, 1, false);
    paperPanel(ctx, 602, 388, 16, 20, INK.clay, INK.clayDark, 1, false);
    paperPanel(ctx, 334, 344, 316, 44, INK.slateLight, INK.slateDark, 22, true);

    const speed = dir === 0 ? 0 : dir * 50;
    const off = ((t * speed) % 44 + 44) % 44;
    ctx.save();
    ctx.beginPath(); rr(ctx, 344, 350, 296, 32, 16); ctx.clip();
    ctx.strokeStyle = dir > 0 ? INK.goldBright : INK.white;
    ctx.lineWidth = 2.6;
    if (dir !== 0) {
      for (let x = 330 + off; x < 660; x += 44) {
        ctx.beginPath();
        if (dir < 0) { ctx.moveTo(x + 8, 358); ctx.lineTo(x, 366); ctx.lineTo(x + 8, 374); }
        else { ctx.moveTo(x - 8, 358); ctx.lineTo(x, 366); ctx.lineTo(x - 8, 374); }
        ctx.stroke();
      }
    } else {
      label(ctx, ct('paused'), 492, 367, 15, INK.goldBright, 'center', 'middle', true);
    }
    ctx.restore();

    [356, 628].forEach(gx => {
      ctx.save();
      ctx.translate(gx, 366);
      ctx.rotate(dir === 0 ? 0 : t * dir * 2.8);
      ctx.fillStyle = INK.paper;
      ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.6; ctx.stroke();
      line(ctx, -5, 0, 5, 0); line(ctx, 0, -5, 0, 5);
      ctx.restore();
    });
    glossSphere(ctx, 348, 348, 5, '#FFF', dir > 0 ? INK.tealLight : dir === 0 ? INK.ochre : INK.apple, INK.outline);

    if (dir !== 0) {
      const boxOff = ((t * dir * 50) % 120 + 120) % 120;
      for (let bx = 372 + boxOff; bx < 612; bx += 120) {
        paperPanel(ctx, bx, 324, 24, 20, '#DCAC7A', '#B88450', 2, true);
      }
    }

    // Exit Door
    objs.push({ kind: 'exitDoor', rect: { x: 694, y: 224, w: 156, h: 184 } });
    extrudeRight(ctx, 704, 240, 120, 168, 10, 5, INK.tealDark);
    paperPanel(ctx, 704, 240, 120, 168, INK.tealLight, INK.teal, 6, true);
    paperPanel(ctx, 722, 258, 84, 30, INK.white, '#F2EBD8', 3, false);
    label(ctx, ct('exitPort'), 764, 274, 15, INK.outline, 'center', 'middle', true);
    drawAmbientDust(ctx, t, 'workshop');
  }

  function drawL6Mech(ctx, lv) {
    const cut = lv.cut;
    if (cut.beltFlip != null && cut.beltFlip < 1 && lv.cutScrap) {
      morph(ctx, lv.cutScrap, { x: 410, y: 344, w: 164, h: 44 }, cut.beltFlip, 1 - cut.beltFlip * 0.5);
    }
    if (cut.pauseStamp != null && cut.pauseStamp < 1 && lv.cutScrap) {
      morph(ctx, lv.cutScrap, { x: 464, y: 344, w: 56, h: 44 }, cut.pauseStamp, 1);
    }
    if (cut.ejectPad != null) {
      if (cut.ejectPad < 1 && lv.cutScrap) {
        morph(ctx, lv.cutScrap, { x: 292, y: 382, w: 40, h: 26 }, cut.ejectPad, 1);
      } else {
        const lift = cut.ejectSpring ? Math.sin(cut.ejectSpring * Math.PI) * 18 : 0;
        ctx.save();
        ctx.strokeStyle = INK.outline; ctx.lineWidth = 2.5;
        line(ctx, 304, 408, 312, 396 - lift);
        line(ctx, 320, 408, 312, 396 - lift);
        paperPanel(ctx, 290, 386 - lift, 44, 14, INK.tealLight, INK.tealDark, 4, true);
        ctx.restore();
      }
    }
  }

  // ---------- 第七关：美术馆的夜 ----------
  function drawL7(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    const ng = ctx.createLinearGradient(0, 56, 0, 412);
    ng.addColorStop(0, '#1B2838'); ng.addColorStop(1, '#2D3E52');
    ctx.fillStyle = ng;
    ctx.fillRect(20, 56, 920, 356);

    // Volumetric Track Spotlights
    [124, 276, 382, 760].forEach(lx => {
      const g = ctx.createLinearGradient(lx, 56, lx, 400);
      g.addColorStop(0, 'rgba(255,244,208,.24)');
      g.addColorStop(1, 'rgba(255,244,208,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(lx - 16, 56); ctx.lineTo(lx + 16, 56);
      ctx.lineTo(lx + 92, 412); ctx.lineTo(lx - 92, 412);
      ctx.closePath(); ctx.fill();
    });

    // Warm Oak Gallery Parquet Floor
    const fl = ctx.createLinearGradient(0, 412, 0, 520);
    fl.addColorStop(0, '#D4BE96'); fl.addColorStop(1, '#B89F74');
    ctx.fillStyle = fl;
    ctx.fillRect(20, 412, 920, 108);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    line(ctx, 20, 412, 940, 412);
    [124, 276, 760].forEach(lx => {
      ctx.fillStyle = 'rgba(255,250,224,.18)';
      ctx.beginPath(); ctx.ellipse(lx, 416, 66, 8, 0, 0, Math.PI * 2); ctx.fill();
    });

    // Painting 1: 90° Door (Source R(66, 132, 116, 78))
    objs.push({ kind: 'frame1', rect: { x: 56, y: 122, w: 136, h: 98 } });
    paperPanel(ctx, 56, 122, 136, 98, INK.goldBright, '#B78829', 3, true);
    ctx.fillStyle = INK.paper;
    ctx.fillRect(66, 132, 116, 78);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.6; ctx.strokeRect(66, 132, 116, 78);
    ctx.fillStyle = INK.clay;
    ctx.beginPath();
    ctx.moveTo(170, 146); ctx.lineTo(106, 146);
    ctx.arc(106, 171, 25, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(170, 196); ctx.closePath(); ctx.fill(); ctx.stroke();
    glossSphere(ctx, 148, 184, 3.8, '#FFF4BA', INK.gold, INK.ochreDark);
    label(ctx, ct('doorArt'), 124, 240, 12.5, INK.white, 'center');

    // Painting 2: Black Hole (Source R(234, 166, 84, 84))
    objs.push({ kind: 'frame2', rect: { x: 224, y: 156, w: 104, h: 104 } });
    paperPanel(ctx, 224, 156, 104, 104, INK.goldBright, '#B78829', 3, true);
    ctx.fillStyle = INK.paper;
    ctx.fillRect(234, 166, 84, 84);
    ctx.strokeRect(234, 166, 84, 84);
    const hg = ctx.createRadialGradient(276, 208, 4, 276, 208, 28);
    hg.addColorStop(0, '#0D0E10'); hg.addColorStop(1, '#31373E');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(276, 208, 28, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.slateLight; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(276, 208, 22, 0.3 + t * 0.4, 2.5 + t * 0.4); ctx.stroke();
    label(ctx, ct('holeArt'), 276, 280, 12.5, INK.white, 'center');

    // Painting 3: Ghost (Source R(346, 122, 72, 76))
    objs.push({ kind: 'frame3', rect: { x: 340, y: 114, w: 84, h: 92 } });
    paperPanel(ctx, 340, 114, 84, 92, INK.goldBright, '#B78829', 3, true);
    ctx.fillStyle = INK.nightDeep;
    ctx.fillRect(346, 122, 72, 76);
    ctx.strokeRect(346, 122, 72, 76);
    ctx.save();
    ctx.shadowColor = 'rgba(255,253,246,.55)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = INK.white;
    ctx.beginPath();
    ctx.arc(382, 152, 16, Math.PI, 0);
    ctx.lineTo(398, 182); ctx.lineTo(390, 176); ctx.lineTo(382, 183); ctx.lineTo(374, 176); ctx.lineTo(366, 182);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = INK.outline;
    ctx.beginPath(); ctx.arc(377, 152, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(387, 152, 2.2, 0, Math.PI * 2); ctx.fill();
    label(ctx, ct('ghostArt'), 382, 226, 12.5, INK.white, 'center');

    // Center Gallery Divider Wall
    objs.push({ kind: 'gallery_wall', rect: { x: 444, y: 88, w: 86, h: 324 } });
    extrudeRight(ctx, 444, 88, 86, 324, 10, 5, INK.clayDark);
    paperPanel(ctx, 444, 88, 86, 324, INK.clayLight, INK.clay, 2, true);
    paperPanel(ctx, 460, 114, 54, 24, INK.white, '#ECE4D2', 3, false);
    label(ctx, ct('areaB'), 487, 127, 12, INK.outline, 'center', 'middle', true);

    // Right Goal Pedestal
    objs.push({ kind: 'goal', rect: { x: 696, y: 250, w: 160, h: 162 } });
    paperPanel(ctx, 712, 260, 96, 110, INK.white, '#EFE7D4', 4, true);
    ctx.fillStyle = INK.teal;
    ctx.fillRect(722, 270, 76, 90);
    label(ctx, ct('galleryExit'), 760, 320, 17, INK.white, 'center', 'alphabetic', true);
    ctx.fillStyle = INK.gold;
    ctx.fillRect(686, 372, 6, 40); ctx.fillRect(796, 372, 6, 40);
    ctx.strokeStyle = INK.apple; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(689, 382); ctx.quadraticCurveTo(742, 398, 799, 382); ctx.stroke();
    drawAmbientDust(ctx, t, 'gallery');
  }

  function drawL7Mech(ctx, lv) {
    const cut = lv.cut;
    if (cut.doorOpen != null) {
      const p = cut.doorOpen;
      const dx = 456, dy = 312, dw = 62, dh = 100;
      ctx.save();
      const lg = ctx.createLinearGradient(dx, dy, dx, dy + dh);
      lg.addColorStop(0, '#FFF2C4'); lg.addColorStop(1, '#F1CE7C');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(dx, dy + dh); ctx.lineTo(dx, dy + 28);
      ctx.arc(dx + dw / 2, dy + 28, dw / 2, Math.PI, 0);
      ctx.lineTo(dx + dw, dy + dh); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();

      ctx.fillStyle = INK.clay;
      ctx.beginPath();
      const openW = dw * (1 - p * 0.78);
      ctx.moveTo(dx, dy + dh); ctx.lineTo(dx, dy + 28);
      ctx.lineTo(dx + openW, dy + 28 - p * 8);
      ctx.lineTo(dx + openW, dy + dh - p * 6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (cut.holeOpen != null) {
      const p = cut.holeOpen;
      [386, 588].forEach(hx => {
        ctx.save();
        ctx.fillStyle = INK.outline;
        ctx.beginPath(); ctx.ellipse(hx, 412, 26 * p, 9.5 * p, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = INK.slateLight; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      });
    }
    if (cut.ghostFly != null && cut.ghostFly < 1 && lv.cutScrap) {
      const w = lv.walker;
      morph(ctx, lv.cutScrap, { x: w.x - 22, y: w.y - 52, w: 44, h: 52 }, cut.ghostFly, 1);
    }
  }

  // ---------- 第八关：撕裂的草稿纸 ----------
  function drawL8(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    // Emerald Self-Healing Cutting Mat underneath the torn gap
    const mg = ctx.createLinearGradient(320, 56, 642, 520);
    mg.addColorStop(0, '#274E43'); mg.addColorStop(1, '#1A3830');
    ctx.fillStyle = mg;
    ctx.fillRect(320, 56, 322, 464);
    ctx.strokeStyle = INK.matLine; ctx.lineWidth = 1;
    for (let x = 336; x < 640; x += 24) line(ctx, x, 56, x, 520);
    for (let y = 72; y < 520; y += 24) line(ctx, 320, y, 642, y);

    // Left Torn Paper Island with 3D drop shadow onto mat
    ctx.save();
    ctx.shadowColor = 'rgba(10,20,16,.42)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 6;
    ctx.fillStyle = INK.paper;
    ctx.beginPath();
    ctx.moveTo(20, 56); ctx.lineTo(318, 56);
    for (let y = 86; y <= 500; y += 34) ctx.lineTo(318 + ((y / 34) % 2 ? 12 : -6), y);
    ctx.lineTo(318, 520); ctx.lineTo(20, 520); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,253,246,.9)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#E5D5B2';
    ctx.fillRect(20, 376, 296, 144);
    ctx.strokeStyle = 'rgba(76,57,37,.22)'; ctx.lineWidth = 2;
    line(ctx, 20, 376, 316, 376);
    objs.push({ kind: 'leftIsland', rect: { x: 20, y: 376, w: 300, h: 144 } });

    // Handwritten Sticky Note (Source R(66, 134, 170, 96))
    paperPanel(ctx, 66, 134, 170, 96, INK.white, '#F5ECD8', 3, true);
    tape(ctx, 126, 126, 48, 15, -3);
    drawDogEar(ctx, 236, 230, 10);
    label(ctx, ct('draftNote1'), 80, 166, 15, INK.apple, 'left', 'alphabetic', true);
    label(ctx, ct('draftNote2'), 80, 192, 13, INK.outline);
    label(ctx, ct('draftNote3'), 80, 212, 13, INK.outline);

    // Right Torn Paper Island
    ctx.save();
    ctx.shadowColor = 'rgba(10,20,16,.42)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = -6;
    ctx.fillStyle = INK.paper;
    ctx.beginPath();
    ctx.moveTo(940, 56); ctx.lineTo(646, 56);
    for (let y = 86; y <= 500; y += 34) ctx.lineTo(646 + ((y / 34) % 2 ? -10 : 8), y);
    ctx.lineTo(646, 520); ctx.lineTo(940, 520); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,253,246,.9)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#E5D5B2';
    ctx.fillRect(646, 376, 294, 144);
    ctx.strokeStyle = 'rgba(76,57,37,.22)'; ctx.lineWidth = 2;
    line(ctx, 646, 376, 940, 376);
    objs.push({ kind: 'rightIsland', rect: { x: 642, y: 376, w: 298, h: 144 } });
    objs.push({ kind: 'voidGap', rect: { x: 320, y: 56, w: 322, h: 464 } });

    // Golden Trophy on Pedestal
    objs.push({ kind: 'trophy', rect: { x: 714, y: 286, w: 56, h: 90 } });
    paperPanel(ctx, 720, 352, 44, 24, INK.clayLight, INK.clayDark, 2, true);
    ctx.save();
    ctx.shadowColor = 'rgba(227,180,72,.5)';
    ctx.shadowBlur = 10;
    const cupG = ctx.createLinearGradient(724, 300, 760, 330);
    cupG.addColorStop(0, INK.goldBright); cupG.addColorStop(1, INK.ochreDark);
    ctx.fillStyle = cupG;
    ctx.beginPath();
    ctx.moveTo(722, 300); ctx.lineTo(762, 300); ctx.lineTo(754, 330); ctx.lineTo(730, 330);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillRect(738, 330, 8, 16);
    ctx.fillRect(730, 344, 24, 8);
    ctx.strokeRect(730, 344, 24, 8);
    ctx.restore();
    drawAmbientDust(ctx, t, 'workshop');
  }

  function drawL8Mech(ctx, lv) {
    const cut = lv.cut;
    if (cut.rulerBridge != null) {
      const p = cut.rulerBridge;
      const target = { x: 306, y: 374, w: 350, h: 24 };
      if (p < 1 && lv.cutScrap) morph(ctx, lv.cutScrap, target, p, 1);
      else if (lv.cutScrap) {
        ctx.save();
        ctx.shadowColor = 'rgba(42,33,25,.32)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
        ctx.drawImage(lv.cutScrap.bmp, target.x, target.y, target.w, target.h);
        ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.6;
        ctx.strokeRect(target.x + 0.5, target.y + 0.5, target.w - 1, target.h - 1);
        ctx.restore();
      }
    }
    if (cut.walkerDrop != null && cut.walkerDrop < 1 && lv.cutScrap) {
      const dp = lv.cut.dropTarget || { x: lv.def.goalX - 18, y: lv.def.goalY - 46, w: 36, h: 46 };
      morph(ctx, lv.cutScrap, dp, cut.walkerDrop, 1);
    }
    if (cut.patchNote != null) {
      const target = { x: 304, y: 346, w: 354, h: 78 };
      if (cut.patchNote < 1 && lv.cutScrap) morph(ctx, lv.cutScrap, target, cut.patchNote, 1);
      else if (lv.cutScrap) {
        ctx.save();
        ctx.shadowColor = 'rgba(42,33,25,.3)'; ctx.shadowBlur = 9; ctx.shadowOffsetY = 4;
        ctx.fillStyle = INK.white;
        ctx.fillRect(target.x - 4, target.y - 4, target.w + 8, target.h + 8);
        ctx.restore();
        ctx.drawImage(lv.cutScrap.bmp, target.x, target.y, target.w, target.h);
        ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.6;
        ctx.strokeRect(target.x + 0.5, target.y + 0.5, target.w - 1, target.h - 1);
        tape(ctx, target.x - 10, target.y + 18, 36, 14, -22);
        tape(ctx, target.x + target.w - 26, target.y + 18, 36, 14, 22);
      }
    }
  }

  // ---------- 粒子层 ----------
  function drawParticles(ctx, fx) {
    if (!fx || !fx.length) return;
    fx.forEach(p => {
      const a = U.clamp(1 - p.t / p.dur, 0, 1);
      if (a <= 0) return;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot || 0);
      if (p.kind === 'heart') {
        ctx.fillStyle = INK.apple;
        ctx.font = '15px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText('♥', 0, 0);
      } else if (p.kind === 'ring') {
        ctx.strokeStyle = p.color || INK.white;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (0.4 + 0.9 * (p.t / p.dur)), 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'spark') {
        ctx.fillStyle = p.color || INK.goldBright;
        ctx.beginPath();
        ctx.moveTo(0, -p.size); ctx.lineTo(p.size * 0.42, 0);
        ctx.lineTo(0, p.size); ctx.lineTo(-p.size * 0.42, 0);
        ctx.closePath(); ctx.fill();
      } else if (p.kind === 'feather') {
        ctx.fillStyle = INK.white;
        ctx.strokeStyle = INK.outline; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(0, 0, p.size * 0.9, p.size * 0.35, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = p.color || INK.ochre;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      }
      ctx.restore();
    });
  }

  const api = {
    drawLevelBase: (ctx, lv, t) => {
      const id = lv.def.id;
      if (id === 4) drawL4(ctx, lv, t);
      else if (id === 5) drawL5(ctx, lv, t);
      else if (id === 6) drawL6(ctx, lv, t);
      else if (id === 7) drawL7(ctx, lv, t);
      else if (id === 8) drawL8(ctx, lv, t);
    },
    drawMechanisms: (ctx, lv, t) => {
      const id = lv.def.id;
      if (id === 4) drawL4Mech(ctx, lv, t);
      else if (id === 5) drawL5Mech(ctx, lv, t);
      else if (id === 6) drawL6Mech(ctx, lv, t);
      else if (id === 7) drawL7Mech(ctx, lv, t);
      else if (id === 8) drawL8Mech(ctx, lv, t);
    },
    drawParticles
  };
  if (Art && Art.setExtras) Art.setExtras(api, null);
  return api;
});
