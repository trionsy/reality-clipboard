(function () {
  const { INK, HUD } = RC_CONFIG;
  const { rr, line, label, tape, blob, drawDogEar, townBackdrop, morph, FONT } = Art;

  // ---------- 第四关：下雨不带伞 ----------
  function drawPoster(ctx) {
    const p = { x: 58, y: 104, w: 128, h: 152 };
    ctx.save();
    ctx.shadowColor = 'rgba(42,33,25,.2)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = INK.white;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.restore();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(p.x, p.y, p.w, p.h);
    tape(ctx, p.x + p.w / 2 - 22, p.y - 7, 44, 14, -2);

    ctx.fillStyle = '#D5E5E0';
    ctx.fillRect(p.x + 8, p.y + 10, p.w - 16, p.h - 42);
    // 海面波浪
    ctx.fillStyle = INK.teal;
    ctx.fillRect(p.x + 8, p.y + 92, p.w - 16, 28);
    // 海报里的太阳 (源区域 R(108, 134, 58, 58))
    const sx = 137, sy = 163;
    ctx.save();
    const g = ctx.createRadialGradient(sx, sy, 8, sx, sy, 36);
    g.addColorStop(0, 'rgba(223,176,74,.45)');
    g.addColorStop(1, 'rgba(223,176,74,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(sx, sy, 36, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.ochre;
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      line(ctx, sx + Math.cos(a) * 20, sy + Math.sin(a) * 20, sx + Math.cos(a) * 26, sy + Math.sin(a) * 26);
    }
    ctx.fillStyle = INK.gold;
    ctx.beginPath(); ctx.arc(sx, sy, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    label(ctx, '阳光海岸', p.x + p.w / 2, p.y + p.h - 12, 13, INK.outline, 'center');
  }

  function drawFlowerbed(ctx) {
    // 砖砌花坛
    ctx.fillStyle = INK.clay;
    ctx.fillRect(164, 344, 134, 52);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.strokeRect(164, 344, 134, 52);
    ctx.fillStyle = '#D28B6B';
    ctx.fillRect(158, 336, 146, 12);
    ctx.strokeRect(158, 336, 146, 12);

    // 蘑菇柄
    ctx.fillStyle = INK.white;
    rr(ctx, 221, 296, 20, 42, 4);
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.stroke();

    // 大蘑菇伞盖 (源区域 R(188, 250, 86, 54))
    ctx.fillStyle = INK.apple;
    ctx.beginPath();
    ctx.ellipse(231, 296, 40, 10, 0, 0, Math.PI);
    ctx.arc(231, 296, 40, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = INK.white;
    [[208, 282, 5.5], [226, 268, 7], [250, 280, 5.5], [239, 288, 3.5]].forEach(([x, y, r]) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    });
    // 草丛点缀
    ctx.strokeStyle = INK.teal;
    ctx.lineWidth = 2;
    [[174, 336], [186, 336], [274, 336], [286, 336]].forEach(([gx, gy]) => {
      line(ctx, gx, gy, gx - 3, gy - 9);
      line(ctx, gx, gy, gx + 4, gy - 8);
    });
  }

  function drawShelter(ctx) {
    ctx.fillStyle = INK.slate;
    ctx.fillRect(682, 224, 180, 14);
    ctx.fillRect(692, 238, 10, 158);
    ctx.fillRect(844, 238, 10, 158);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.strokeRect(682, 224, 180, 14);
    ctx.fillStyle = 'rgba(255,253,246,.52)';
    ctx.fillRect(702, 238, 142, 130);
    ctx.strokeRect(702, 238, 142, 130);
    // 站牌
    ctx.fillStyle = INK.teal;
    ctx.beginPath(); ctx.arc(736, 292, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.stroke();
    label(ctx, 'BUS', 736, 296, 11, INK.white, 'center');
    // 长椅
    ctx.fillStyle = INK.ochre;
    ctx.fillRect(764, 344, 68, 10);
    ctx.strokeRect(764, 344, 68, 10);
    ctx.fillRect(772, 354, 6, 42);
    ctx.fillRect(818, 354, 6, 42);
  }

  function drawStorm(ctx, lv, t) {
    const clear = lv.cut && lv.cut.sunClear ? lv.cut.sunClear : 0;
    const canopy = lv.cut && lv.cut.canopy ? lv.cut.canopy : 0;
    const alpha = 1 - clear;
    if (alpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = alpha;
      // 雨丝（雨廊上方被挡住）
      ctx.strokeStyle = 'rgba(70,95,120,.55)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 28; i++) {
        const rx = 365 + ((i * 29 + t * 50) % 256);
        const ry = 175 + ((i * 47 + t * 280) % 218);
        if (canopy >= 1 && ry > 218) continue;
        line(ctx, rx, ry, rx - 5, ry + 14);
      }
      // 乌云
      ctx.fillStyle = '#4E5D6C';
      blob(ctx, [[414, 136, 36], [462, 118, 44], [520, 122, 42], [572, 138, 34], [490, 146, 36]]);
      ctx.fillStyle = '#3C4957';
      ctx.fillRect(390, 144, 200, 26);
      // 水洼
      ctx.strokeStyle = 'rgba(70,95,120,.45)';
      ctx.lineWidth = 1.5;
      const rip = (t * 1.4) % 1;
      ctx.beginPath();
      ctx.ellipse(492, 404, 26 + rip * 18, 4 + rip * 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (clear > 0.05) {
      ctx.save();
      ctx.globalAlpha = clear;
      const cx = 492, cy = 396;
      [
        [176, 'rgba(202,73,60,.45)'],
        [164, 'rgba(214,164,55,.45)'],
        [152, 'rgba(55,124,118,.45)']
      ].forEach(([rad, col]) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, Math.PI, 0);
        ctx.stroke();
      });
      ctx.restore();
    }
  }

  function drawL4(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    townBackdrop(ctx, 396, 22);

    ctx.fillStyle = '#E5D8BC';
    ctx.fillRect(20, 396, 920, 124);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    ctx.lineWidth = 2;
    line(ctx, 20, 396, 940, 396);

    objs.push({ kind: 'poster', rect: { x: 58, y: 104, w: 128, h: 152 } });
    drawPoster(ctx);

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
        ctx.strokeStyle = INK.ochre;
        ctx.lineWidth = 3;
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6 + t * 0.4;
          line(ctx, sx + Math.cos(a) * 26, sy + Math.sin(a) * 26, sx + Math.cos(a) * 35, sy + Math.sin(a) * 35);
        }
        ctx.fillStyle = INK.gold;
        ctx.beginPath(); ctx.arc(sx, sy, 22, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = INK.outline;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }
    if (cut.canopy != null) {
      const p = cut.canopy;
      if (p < 1 && lv.cutScrap) {
        morph(ctx, lv.cutScrap, { x: 330, y: 224, w: 360, h: 16 }, p, 1);
      } else {
        ctx.save();
        ctx.fillStyle = INK.slate;
        ctx.fillRect(330, 224, 360, 14);
        ctx.strokeStyle = INK.outline;
        ctx.lineWidth = 2;
        ctx.strokeRect(330, 224, 360, 14);
        ctx.fillStyle = INK.clay;
        ctx.fillRect(346, 238, 8, 158);
        ctx.fillRect(666, 238, 8, 158);
        ctx.strokeRect(346, 238, 8, 158);
        ctx.strokeRect(666, 238, 8, 158);
        ctx.restore();
      }
    }
  }

  // ---------- 第五关：睡大觉的橘猫 ----------
  function drawFishSign(ctx) {
    const r = { x: 52, y: 118, w: 134, h: 74 };
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    line(ctx, r.x + 28, r.y - 16, r.x + 28, r.y);
    line(ctx, r.x + r.w - 28, r.y - 16, r.x + r.w - 28, r.y);
    ctx.fillStyle = '#C9906B';
    rr(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.stroke();

    // 鱼 (源 R(62, 128, 114, 54))
    ctx.fillStyle = INK.ochre;
    ctx.beginPath();
    ctx.ellipse(112, 155, 36, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(146, 155); ctx.lineTo(168, 140); ctx.lineTo(164, 155); ctx.lineTo(168, 170);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK.outline;
    ctx.beginPath(); ctx.arc(92, 151, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#734427';
    line(ctx, 108, 144, 108, 166);
    line(ctx, 120, 143, 120, 167);
  }

  function drawAlarmClock(ctx, x, y, ring = 0) {
    ctx.save();
    ctx.translate(x, y);
    if (ring > 0) ctx.rotate(Math.sin(ring * 55) * 0.16);
    ctx.fillStyle = INK.apple;
    ctx.beginPath(); ctx.arc(-16, -18, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(16, -18, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-16, -18, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(16, -18, 8, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = INK.apple;
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK.white;
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = INK.outline;
    line(ctx, 0, 0, 0, -9);
    line(ctx, 0, 0, 7, 3);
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

    // 阴影
    ctx.fillStyle = 'rgba(42,33,25,.16)';
    ctx.beginPath();
    ctx.ellipse(0, -2, st === 'sleep' ? 86 : 56, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    if (st === 'sleep') {
      const br = Math.sin(t * 2.1) * 3;
      // 尾巴
      ctx.strokeStyle = INK.cat;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(64, -18);
      ctx.quadraticCurveTo(96, -24 + Math.sin(t * 2) * 8, 84, -52);
      ctx.stroke();
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 2;

      // 身体
      ctx.fillStyle = INK.cat;
      ctx.beginPath();
      ctx.ellipse(6, -34, 72, 36 + br * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 虎斑
      ctx.fillStyle = '#B8622A';
      [-20, 4, 28].forEach(sx => {
        ctx.beginPath(); ctx.ellipse(sx, -56, 7, 13, 0.2, 0, Math.PI * 2); ctx.fill();
      });

      // 猫头
      ctx.fillStyle = INK.cat;
      ctx.beginPath();
      ctx.moveTo(-64, -46); ctx.lineTo(-70, -76); ctx.lineTo(-46, -60); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-34, -60); ctx.lineTo(-22, -78); ctx.lineTo(-16, -48); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-44, -36, 30, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // 闭眼
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(-54, -36, 6, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(-34, -36, 6, 0.2, Math.PI - 0.2); ctx.stroke();
      // 粉鼻与胡须
      ctx.fillStyle = '#E88A82';
      ctx.beginPath(); ctx.arc(-44, -29, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(41,40,33,.6)';
      ctx.lineWidth = 1.2;
      line(ctx, -64, -31, -80, -34);
      line(ctx, -64, -27, -80, -25);
      line(ctx, -24, -31, -8, -34);
      line(ctx, -24, -27, -8, -25);
      ctx.restore();

      // Zzz 气泡
      const zt = (t * 0.9) % 1;
      ctx.save();
      ctx.globalAlpha = 1 - zt;
      label(ctx, 'Z', cx - 64, cy - 84 - zt * 24, 18, INK.slate, 'center');
      label(ctx, 'z', cx - 46, cy - 96 - zt * 28, 14, INK.slate, 'center');
      ctx.restore();
    } else {
      // 清醒/走动/干饭/蹲墙姿态
      const bounce = st === 'walkToBowl' ? Math.abs(Math.sin(t * 14)) * 3 : 0;
      ctx.translate(0, -bounce);
      ctx.strokeStyle = INK.cat;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(40, -28);
      ctx.quadraticCurveTo(64, -56, 56, -74 + Math.sin(t * 4) * 6);
      ctx.stroke();

      ctx.fillStyle = INK.cat;
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 2;
      rr(ctx, -40, -52, 82, 38, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-30, -18, 12, 18);
      ctx.fillRect(18, -18, 12, 18);
      ctx.strokeRect(-30, -18, 12, 18);
      ctx.strokeRect(18, -18, 12, 18);

      // 头
      ctx.beginPath();
      ctx.moveTo(-48, -62); ctx.lineTo(-54, -90); ctx.lineTo(-32, -74); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-22, -74); ctx.lineTo(-10, -90); ctx.lineTo(-6, -62); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-32, -56, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK.outline;
      ctx.beginPath(); ctx.arc(-40, -58, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-24, -58, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E88A82';
      ctx.beginPath(); ctx.arc(-32, -51, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawL5(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    townBackdrop(ctx, 404, 41);

    // 墙面
    ctx.fillStyle = '#EFE3C9';
    ctx.fillRect(20, 72, 290, 332);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 72, 290, 332);

    // 高墙平台（右侧终点门廊）
    ctx.fillStyle = INK.clay;
    ctx.fillRect(674, 216, 174, 188);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.strokeRect(674, 216, 174, 188);
    ctx.fillStyle = INK.slate;
    ctx.fillRect(666, 204, 190, 14);
    ctx.strokeRect(666, 204, 190, 14);
    // 门洞
    ctx.fillStyle = INK.teal;
    rr(ctx, 712, 290, 64, 114, 28);
    ctx.fill();
    ctx.stroke();

    // 地面
    ctx.fillStyle = '#EADCC0';
    ctx.fillRect(20, 404, 920, 116);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    line(ctx, 20, 404, 940, 404);

    // 窗台与红闹钟
    ctx.fillStyle = INK.slate;
    ctx.fillRect(222, 154, 92, 82);
    ctx.strokeStyle = INK.white;
    ctx.lineWidth = 4;
    ctx.strokeRect(222, 154, 92, 82);
    ctx.fillStyle = '#C9906B';
    ctx.fillRect(214, 232, 108, 12);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.strokeRect(214, 232, 108, 12);
    objs.push({ kind: 'clock', rect: { x: 238, y: 166, w: 60, h: 62 } });
    drawAlarmClock(ctx, 268, 204, 0);

    objs.push({ kind: 'fishSign', rect: { x: 52, y: 118, w: 134, h: 74 } });
    drawFishSign(ctx);

    // 猫碗
    objs.push({ kind: 'bowl', rect: { x: 134, y: 372, w: 80, h: 32 } });
    ctx.fillStyle = INK.white;
    ctx.beginPath();
    ctx.moveTo(140, 382); ctx.lineTo(208, 382); ctx.lineTo(198, 404); ctx.lineTo(150, 404);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.stroke();
    label(ctx, '喵', 174, 398, 13, INK.apple, 'center');

    // 左下角空快递纸箱 (源 R(38, 330, 74, 72))
    objs.push({ kind: 'catBox', rect: { x: 38, y: 330, w: 74, h: 72 } });
    ctx.fillStyle = '#CFA16E';
    ctx.fillRect(42, 348, 66, 54);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 348, 66, 54);
    ctx.fillStyle = '#DFB686';
    ctx.beginPath(); ctx.moveTo(42, 348); ctx.lineTo(34, 332); ctx.lineTo(68, 336); ctx.lineTo(75, 348); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(108, 348); ctx.lineTo(116, 332); ctx.lineTo(82, 336); ctx.lineTo(75, 348); ctx.closePath(); ctx.fill(); ctx.stroke();
    label(ctx, '快递', 75, 381, 13, INK.outline, 'center');

    // 橘猫
    if (lv.catState !== 'inBox') {
      objs.push({ kind: 'cat', rect: { x: 412, y: 268, w: 204, h: 136 } });
      drawCat(ctx, lv, t);
    }
  }

  function drawL5Mech(ctx, lv, t) {
    const cut = lv.cut;
    if (cut.fishFly != null) {
      const p = cut.fishFly;
      if (p < 1 && lv.cutScrap) {
        morph(ctx, lv.cutScrap, { x: 142, y: 356, w: 64, h: 32 }, p, 1);
      } else {
        ctx.fillStyle = INK.ochre;
        ctx.beginPath();
        ctx.ellipse(174, 378, 28, 10, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK.outline;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        // 热气
        ctx.strokeStyle = 'rgba(255,253,246,.85)';
        ctx.lineWidth = 2;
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
          ctx.strokeStyle = INK.apple;
          ctx.lineWidth = 2;
          const r = 28 + ((t * 40) % 18);
          ctx.beginPath(); ctx.arc(ax, ay, r, -0.6, 0.6); ctx.stroke();
          ctx.beginPath(); ctx.arc(ax, ay, r, Math.PI - 0.6, Math.PI + 0.6); ctx.stroke();
          label(ctx, '叮铃铃!', ax, ay - 36, 15, INK.apple, 'center');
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
          // 箱里探出猫耳、猫脸与尾巴
          ctx.strokeStyle = INK.cat;
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(bp.x + 28, bp.y - 26);
          ctx.quadraticCurveTo(bp.x + 50, bp.y - 52, bp.x + 42, bp.y - 68 + Math.sin(t * 4) * 5);
          ctx.stroke();
          ctx.fillStyle = INK.cat;
          ctx.strokeStyle = INK.outline;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(bp.x - 20, bp.y - 56); ctx.lineTo(bp.x - 24, bp.y - 78); ctx.lineTo(bp.x - 6, bp.y - 64); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(bp.x + 6, bp.y - 64); ctx.lineTo(bp.x + 24, bp.y - 78); ctx.lineTo(bp.x + 20, bp.y - 56); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(bp.x, bp.y - 52, 24, 19, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = INK.outline;
          ctx.beginPath(); ctx.arc(bp.x - 9, bp.y - 52, 4, 0.2, Math.PI - 0.2); ctx.stroke();
          ctx.beginPath(); ctx.arc(bp.x + 9, bp.y - 52, 4, 0.2, Math.PI - 0.2); ctx.stroke();
        }
        ctx.fillStyle = '#CFA16E';
        ctx.strokeStyle = INK.outline;
        ctx.lineWidth = 2;
        ctx.fillRect(target.x, target.y + 8, target.w, target.h - 8);
        ctx.strokeRect(target.x, target.y + 8, target.w, target.h - 8);
        label(ctx, '快递', bp.x, bp.y - 16, 13, INK.outline, 'center');
        ctx.restore();
      }
    }
  }

  // ---------- 第六关：方向反了！ ----------
  function drawL6(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    // 工厂壁纸
    ctx.fillStyle = '#EDE4CE';
    ctx.fillRect(20, 56, 920, 352);
    ctx.strokeStyle = 'rgba(76,57,37,.10)';
    ctx.lineWidth = 1;
    for (let x = 60; x < 920; x += 80) line(ctx, x, 56, x, 408);

    // 地面
    ctx.fillStyle = '#E1D2B4';
    ctx.fillRect(20, 408, 920, 112);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    ctx.lineWidth = 2;
    line(ctx, 20, 408, 940, 408);

    // 顶部方向牌 (源 R(64, 118, 166, 54))
    objs.push({ kind: 'signBoard', rect: { x: 54, y: 108, w: 186, h: 74 } });
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    line(ctx, 84, 56, 84, 108);
    line(ctx, 210, 56, 210, 108);
    ctx.fillStyle = INK.white;
    rr(ctx, 54, 108, 186, 74, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK.ochre;
    ctx.fillRect(64, 118, 166, 54);
    ctx.strokeRect(64, 118, 166, 54);
    // 三个向左箭头
    ctx.fillStyle = INK.outline;
    for (let i = 0; i < 3; i++) {
      const ax = 90 + i * 48, ay = 145;
      ctx.beginPath();
      ctx.moveTo(ax, ay); ctx.lineTo(ax + 16, ay - 12); ctx.lineTo(ax + 16, ay - 5);
      ctx.lineTo(ax + 32, ay - 5); ctx.lineTo(ax + 32, ay + 5);
      ctx.lineTo(ax + 16, ay + 5); ctx.lineTo(ax + 16, ay + 12);
      ctx.closePath();
      ctx.fill();
    }

    // 工作台与磁带机 (源 pause R(180, 246, 56, 44), eject R(240, 244, 42, 46))
    objs.push({ kind: 'desk', rect: { x: 64, y: 240, w: 232, h: 168 } });
    ctx.fillStyle = '#C9906B';
    ctx.fillRect(64, 290, 232, 14);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.strokeRect(64, 290, 232, 14);
    ctx.fillStyle = INK.clay;
    ctx.fillRect(80, 304, 14, 104);
    ctx.fillRect(266, 304, 14, 104);
    ctx.strokeRect(80, 304, 14, 104);
    ctx.strokeRect(266, 304, 14, 104);

    // 磁带机
    ctx.fillStyle = INK.slate;
    rr(ctx, 76, 226, 212, 64, 6);
    ctx.fill();
    ctx.stroke();
    // 双卷轴
    const paused = lv.cut && lv.cut.beltPaused;
    [114, 150].forEach(rx => {
      ctx.fillStyle = INK.white;
      ctx.beginPath(); ctx.arc(rx, 258, 12, 0, Math.PI * 2); ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.translate(rx, 258);
      if (!paused) ctx.rotate(t * 2.5);
      line(ctx, -6, 0, 6, 0);
      line(ctx, 0, -6, 0, 6);
      ctx.restore();
    });
    // 暂停键区
    ctx.fillStyle = INK.ochre;
    rr(ctx, 180, 246, 56, 44, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK.outline;
    ctx.fillRect(198, 256, 7, 24);
    ctx.fillRect(211, 256, 7, 24);
    // 弹出键 ⏏ (源 R(240, 244, 42, 46))
    ctx.fillStyle = INK.teal;
    rr(ctx, 240, 244, 42, 46, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK.white;
    ctx.beginPath();
    ctx.moveTo(261, 254); ctx.lineTo(250, 268); ctx.lineTo(272, 268); ctx.closePath();
    ctx.fill();
    ctx.fillRect(250, 272, 22, 5);

    // 传送带
    const dir = lv.cut && lv.cut.beltDir != null ? lv.cut.beltDir : -1;
    objs.push({ kind: 'belt', rect: { x: 334, y: 344, w: 316, h: 64 } });
    ctx.fillStyle = INK.slate;
    rr(ctx, 334, 344, 316, 44, 22);
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = INK.clay;
    ctx.fillRect(366, 388, 16, 20);
    ctx.fillRect(602, 388, 16, 20);
    ctx.strokeRect(366, 388, 16, 20);
    ctx.strokeRect(602, 388, 16, 20);

    // 滚动箭头
    const speed = dir === 0 ? 0 : dir * 48;
    const off = ((t * speed) % 44 + 44) % 44;
    ctx.save();
    ctx.beginPath();
    rr(ctx, 344, 350, 296, 32, 16);
    ctx.clip();
    ctx.strokeStyle = dir > 0 ? INK.gold : INK.white;
    ctx.lineWidth = 2.5;
    if (dir !== 0) {
      for (let x = 330 + off; x < 660; x += 44) {
        ctx.beginPath();
        if (dir < 0) {
          ctx.moveTo(x + 8, 358); ctx.lineTo(x, 366); ctx.lineTo(x + 8, 374);
        } else {
          ctx.moveTo(x - 8, 358); ctx.lineTo(x, 366); ctx.lineTo(x - 8, 374);
        }
        ctx.stroke();
      }
    } else {
      label(ctx, '❚❚ PAUSED', 492, 368, 16, INK.ochre, 'center', 'middle');
    }
    ctx.restore();

    // 传送带两端齿轮与状态灯
    [356, 628].forEach(gx => {
      ctx.save();
      ctx.translate(gx, 366);
      ctx.rotate(dir === 0 ? 0 : t * dir * 2.5);
      ctx.fillStyle = INK.paper;
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
      ctx.stroke();
      line(ctx, -5, 0, 5, 0);
      line(ctx, 0, -5, 0, 5);
      ctx.restore();
    });
    ctx.fillStyle = dir > 0 ? INK.teal : dir === 0 ? INK.ochre : INK.apple;
    ctx.beginPath(); ctx.arc(348, 348, 4.5, 0, Math.PI * 2); ctx.fill();

    // 滚动小纸箱
    if (dir !== 0) {
      const boxOff = ((t * dir * 48) % 120 + 120) % 120;
      for (let bx = 372 + boxOff; bx < 612; bx += 120) {
        ctx.fillStyle = '#C9906B';
        ctx.fillRect(bx, 326, 22, 18);
        ctx.strokeStyle = INK.outline;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, 326, 22, 18);
      }
    }

    // 出口门
    objs.push({ kind: 'exitDoor', rect: { x: 694, y: 224, w: 156, h: 184 } });
    ctx.fillStyle = INK.teal;
    rr(ctx, 704, 240, 120, 168, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK.white;
    ctx.fillRect(722, 258, 84, 30);
    ctx.strokeRect(722, 258, 84, 30);
    label(ctx, '出货口', 764, 279, 16, INK.outline, 'center');
  }

  function drawL6Mech(ctx, lv) {
    const cut = lv.cut;
    if (cut.beltFlip != null && cut.beltFlip < 1 && lv.cutScrap) {
      morph(ctx, lv.cutScrap, { x: 410, y: 344, w: 164, h: 44 }, cut.beltFlip, 1 - cut.beltFlip * 0.5);
    }
    if (cut.pauseStamp != null) {
      const p = cut.pauseStamp;
      if (p < 1 && lv.cutScrap) {
        morph(ctx, lv.cutScrap, { x: 464, y: 344, w: 56, h: 44 }, p, 1);
      }
    }
    if (cut.ejectPad != null) {
      if (cut.ejectPad < 1 && lv.cutScrap) {
        morph(ctx, lv.cutScrap, { x: 292, y: 382, w: 40, h: 26 }, cut.ejectPad, 1);
      } else {
        const lift = cut.ejectSpring ? Math.sin(cut.ejectSpring * Math.PI) * 18 : 0;
        ctx.save();
        ctx.strokeStyle = INK.outline;
        ctx.lineWidth = 2.5;
        line(ctx, 304, 408, 312, 396 - lift);
        line(ctx, 320, 408, 312, 396 - lift);
        ctx.fillStyle = INK.teal;
        rr(ctx, 290, 386 - lift, 44, 14, 4);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }
  }

  // ---------- 第七关：美术馆的夜 ----------
  function drawL7(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    // 深蓝夜间展厅背景
    ctx.fillStyle = INK.night;
    ctx.fillRect(20, 56, 920, 356);
    // 射灯光束
    [124, 276, 760].forEach(lx => {
      const g = ctx.createLinearGradient(lx, 56, lx, 380);
      g.addColorStop(0, 'rgba(255,253,246,.22)');
      g.addColorStop(1, 'rgba(255,253,246,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(lx - 18, 56); ctx.lineTo(lx + 18, 56);
      ctx.lineTo(lx + 96, 412); ctx.lineTo(lx - 96, 412);
      ctx.closePath();
      ctx.fill();
    });

    // 展厅木地板
    ctx.fillStyle = '#C9B38D';
    ctx.fillRect(20, 412, 920, 108);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    line(ctx, 20, 412, 940, 412);
    // 射灯地面光斑
    [124, 276, 760].forEach(lx => {
      ctx.fillStyle = 'rgba(255,253,246,.16)';
      ctx.beginPath(); ctx.ellipse(lx, 415, 62, 7, 0, 0, Math.PI * 2); ctx.fill();
    });

    // 画作1：《90°的门》 (门拱朝左，源 R(66, 132, 116, 78))
    objs.push({ kind: 'frame1', rect: { x: 56, y: 122, w: 136, h: 98 } });
    ctx.fillStyle = INK.gold;
    ctx.fillRect(56, 122, 136, 98);
    ctx.strokeRect(56, 122, 136, 98);
    ctx.fillStyle = INK.paper;
    ctx.fillRect(66, 132, 116, 78);
    ctx.strokeRect(66, 132, 116, 78);
    // 门拱朝左（旋转+90°即直立）
    ctx.fillStyle = INK.clay;
    ctx.beginPath();
    ctx.moveTo(170, 146);
    ctx.lineTo(106, 146);
    ctx.arc(106, 171, 25, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(170, 196);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK.gold;
    ctx.beginPath(); ctx.arc(148, 184, 3.5, 0, Math.PI * 2); ctx.fill();
    label(ctx, '《90°的门》', 124, 240, 13, INK.white, 'center');

    // 画作2：《圆洞》 (源 R(234, 166, 84, 84))
    objs.push({ kind: 'frame2', rect: { x: 224, y: 156, w: 104, h: 104 } });
    ctx.fillStyle = INK.gold;
    ctx.fillRect(224, 156, 104, 104);
    ctx.strokeRect(224, 156, 104, 104);
    ctx.fillStyle = INK.paper;
    ctx.fillRect(234, 166, 84, 84);
    ctx.strokeRect(234, 166, 84, 84);
    ctx.fillStyle = INK.outline;
    ctx.beginPath(); ctx.arc(276, 208, 28, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.slate;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(276, 208, 22, 0.3, 2.5); ctx.stroke();
    label(ctx, '《圆洞》', 276, 280, 13, INK.white, 'center');

    // 画作3：《幽灵》 (源 R(346, 122, 72, 76))
    objs.push({ kind: 'frame3', rect: { x: 340, y: 114, w: 84, h: 92 } });
    ctx.fillStyle = INK.gold;
    ctx.fillRect(340, 114, 84, 92);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    ctx.strokeRect(340, 114, 84, 92);
    ctx.fillStyle = INK.night;
    ctx.fillRect(346, 122, 72, 76);
    ctx.strokeRect(346, 122, 72, 76);
    ctx.fillStyle = INK.white;
    ctx.beginPath();
    ctx.arc(382, 152, 16, Math.PI, 0);
    ctx.lineTo(398, 182); ctx.lineTo(390, 176); ctx.lineTo(382, 183); ctx.lineTo(374, 176); ctx.lineTo(366, 182);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK.outline;
    ctx.beginPath(); ctx.arc(377, 152, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(387, 152, 2.2, 0, Math.PI * 2); ctx.fill();
    label(ctx, '《幽灵》', 382, 226, 13, INK.white, 'center');

    // 隔断高墙
    objs.push({ kind: 'gallery_wall', rect: { x: 444, y: 88, w: 86, h: 324 } });
    ctx.fillStyle = INK.clay;
    ctx.fillRect(444, 88, 86, 324);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(444, 88, 86, 324);
    ctx.fillStyle = INK.white;
    ctx.fillRect(460, 114, 54, 24);
    ctx.strokeRect(460, 114, 54, 24);
    label(ctx, 'B区', 487, 131, 13, INK.outline, 'center');

    // 右侧终点台座
    objs.push({ kind: 'goal', rect: { x: 696, y: 250, w: 160, h: 162 } });
    ctx.fillStyle = INK.white;
    rr(ctx, 712, 260, 96, 110, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK.teal;
    ctx.fillRect(722, 270, 76, 90);
    label(ctx, '出口', 760, 320, 18, INK.white, 'center');
    // 丝绒围栏
    ctx.fillStyle = INK.gold;
    ctx.fillRect(686, 372, 6, 40);
    ctx.fillRect(796, 372, 6, 40);
    ctx.strokeStyle = INK.apple;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(689, 382);
    ctx.quadraticCurveTo(742, 396, 799, 382);
    ctx.stroke();
  }

  function drawL7Mech(ctx, lv) {
    const cut = lv.cut;
    if (cut.doorOpen != null) {
      const p = cut.doorOpen;
      const dx = 456, dy = 312, dw = 62, dh = 100;
      ctx.save();
      ctx.fillStyle = '#F7E7B8';
      ctx.beginPath();
      ctx.moveTo(dx, dy + dh);
      ctx.lineTo(dx, dy + 28);
      ctx.arc(dx + dw / 2, dy + 28, dw / 2, Math.PI, 0);
      ctx.lineTo(dx + dw, dy + dh);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 2;
      ctx.stroke();
      // 门扉透视旋转打开
      ctx.fillStyle = INK.clay;
      ctx.beginPath();
      const openW = dw * (1 - p * 0.78);
      ctx.moveTo(dx, dy + dh);
      ctx.lineTo(dx, dy + 28);
      ctx.lineTo(dx + openW, dy + 28 - p * 8);
      ctx.lineTo(dx + openW, dy + dh - p * 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (cut.holeOpen != null) {
      const p = cut.holeOpen;
      [386, 588].forEach(hx => {
        ctx.save();
        ctx.fillStyle = INK.outline;
        ctx.beginPath();
        ctx.ellipse(hx, 412, 26 * p, 9 * p, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK.slate;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      });
    }
    if (cut.ghostFly != null && cut.ghostFly < 1 && lv.cutScrap) {
      const w = lv.walker;
      morph(ctx, lv.cutScrap, { x: w.x - 22, y: w.y - 52, w: 44, h: 52 }, cut.ghostFly, 1);
    }
  }

  // ---------- 第八关：最后一张纸 ----------
  function drawL8(ctx, lv) {
    const objs = lv.frameObjects = [];
    // 撕裂的纸中露出底部墨绿切割垫
    ctx.fillStyle = INK.mat;
    ctx.fillRect(320, 56, 322, 464);
    ctx.strokeStyle = INK.matLine;
    ctx.lineWidth = 1;
    for (let x = 336; x < 640; x += 24) line(ctx, x, 56, x, 520);
    for (let y = 72; y < 520; y += 24) line(ctx, 320, y, 642, y);

    // 左纸岛
    ctx.save();
    ctx.fillStyle = INK.paper;
    ctx.beginPath();
    ctx.moveTo(20, 56);
    ctx.lineTo(318, 56);
    for (let y = 86; y <= 500; y += 34) {
      ctx.lineTo(318 + ((y / 34) % 2 ? 12 : -6), y);
    }
    ctx.lineTo(318, 520);
    ctx.lineTo(20, 520);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,253,246,.8)';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#E3D3B0';
    ctx.fillRect(20, 376, 296, 144);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    ctx.lineWidth = 2;
    line(ctx, 20, 376, 316, 376);
    objs.push({ kind: 'leftIsland', rect: { x: 20, y: 376, w: 300, h: 144 } });

    // 手写便签
    ctx.save();
    ctx.fillStyle = INK.white;
    ctx.fillRect(66, 134, 170, 96);
    ctx.strokeStyle = INK.headerBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(66, 134, 170, 96);
    tape(ctx, 126, 126, 48, 15, -3);
    drawDogEar(ctx, 236, 230, 10);
    label(ctx, '纸页已撕裂！', 80, 168, 16, INK.apple);
    label(ctx, '工具在上方，', 80, 194, 13, INK.outline);
    label(ctx, '或者干脆剪自己。', 80, 214, 13, INK.outline);
    ctx.restore();

    // 右纸岛
    ctx.save();
    ctx.fillStyle = INK.paper;
    ctx.beginPath();
    ctx.moveTo(940, 56);
    ctx.lineTo(646, 56);
    for (let y = 86; y <= 500; y += 34) {
      ctx.lineTo(646 + ((y / 34) % 2 ? -10 : 8), y);
    }
    ctx.lineTo(646, 520);
    ctx.lineTo(940, 520);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,253,246,.8)';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#E3D3B0';
    ctx.fillRect(646, 376, 294, 144);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    ctx.lineWidth = 2;
    line(ctx, 646, 376, 940, 376);
    objs.push({ kind: 'rightIsland', rect: { x: 642, y: 376, w: 298, h: 144 } });
    objs.push({ kind: 'voidGap', rect: { x: 320, y: 56, w: 322, h: 464 } });

    // 终点奖杯
    objs.push({ kind: 'trophy', rect: { x: 714, y: 286, w: 56, h: 90 } });
    ctx.fillStyle = INK.clay;
    ctx.fillRect(720, 352, 44, 24);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.strokeRect(720, 352, 44, 24);
    ctx.fillStyle = INK.gold;
    ctx.beginPath();
    ctx.moveTo(724, 300); ctx.lineTo(760, 300); ctx.lineTo(754, 330); ctx.lineTo(730, 330);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(738, 330, 8, 16);
    ctx.fillRect(730, 344, 24, 8);
    ctx.strokeRect(730, 344, 24, 8);
  }

  function drawL8Mech(ctx, lv) {
    const cut = lv.cut;
    if (cut.rulerBridge != null) {
      const p = cut.rulerBridge;
      const target = { x: 306, y: 374, w: 350, h: 24 };
      if (p < 1 && lv.cutScrap) {
        morph(ctx, lv.cutScrap, target, p, 1);
      } else if (lv.cutScrap) {
        ctx.save();
        ctx.shadowColor = 'rgba(42,33,25,.3)';
        ctx.shadowBlur = 7;
        ctx.shadowOffsetY = 3;
        ctx.drawImage(lv.cutScrap.bmp, target.x, target.y, target.w, target.h);
        ctx.strokeStyle = INK.outline;
        ctx.lineWidth = 1.5;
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
      if (cut.patchNote < 1 && lv.cutScrap) {
        morph(ctx, lv.cutScrap, target, cut.patchNote, 1);
      } else if (lv.cutScrap) {
        ctx.save();
        ctx.shadowColor = 'rgba(42,33,25,.28)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = INK.white;
        ctx.fillRect(target.x - 4, target.y - 4, target.w + 8, target.h + 8);
        ctx.restore();
        ctx.drawImage(lv.cutScrap.bmp, target.x, target.y, target.w, target.h);
        ctx.strokeStyle = INK.outline;
        ctx.lineWidth = 1.5;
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
        ctx.font = '14px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText('♥', 0, 0);
      } else if (p.kind === 'ring') {
        ctx.strokeStyle = p.color || INK.white;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (0.4 + 0.8 * (p.t / p.dur)), 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'spark') {
        ctx.fillStyle = p.color || INK.gold;
        ctx.beginPath();
        ctx.moveTo(0, -p.size); ctx.lineTo(p.size * 0.45, 0);
        ctx.lineTo(0, p.size); ctx.lineTo(-p.size * 0.45, 0);
        ctx.closePath(); ctx.fill();
      } else if (p.kind === 'feather') {
        ctx.fillStyle = INK.white;
        ctx.strokeStyle = INK.outline;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.9, p.size * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color || INK.ochre;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      }
      ctx.restore();
    });
  }

  window.ArtExtra = {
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
})();
