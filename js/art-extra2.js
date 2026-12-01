(function () {
  const { INK } = RC_CONFIG;
  const { rr, line, label, tape, drawDogEar, drawGap, townBackdrop, morph, FONT } = Art;

  // ---------- 第九关：尺码不对 ----------
  function drawL9(ctx, lv) {
    const objs = lv.frameObjects = [];
    townBackdrop(ctx, 408, 13);

    // 秘密花园远景（右侧）
    objs.push({ kind: 'garden', rect: { x: 664, y: 210, w: 224, h: 198 } });
    ctx.fillStyle = '#538E6B';
    ctx.beginPath(); ctx.arc(790, 326, 48, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(840, 344, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8C5B3E';
    ctx.fillRect(785, 360, 10, 48);
    // 花朵
    [[706, 396], [734, 398], [834, 396]].forEach(([fx, fy]) => {
      ctx.fillStyle = INK.apple;
      ctx.beginPath(); ctx.arc(fx, fy - 8, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK.gold;
      ctx.beginPath(); ctx.arc(fx, fy - 8, 2, 0, Math.PI * 2); ctx.fill();
    });
    // 终点花园拱门
    ctx.fillStyle = INK.white;
    rr(ctx, 704, 294, 62, 114, 28); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = INK.teal;
    rr(ctx, 714, 306, 42, 102, 20); ctx.fill();
    label(ctx, '花园', 735, 358, 14, INK.white, 'center');

    // 地面
    ctx.fillStyle = '#E5D8BC';
    ctx.fillRect(20, 408, 920, 112);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    ctx.lineWidth = 2;
    line(ctx, 20, 408, 940, 408);

    // 左侧木质工艺陈列架
    objs.push({ kind: 'shelf', rect: { x: 52, y: 132, w: 214, h: 188 } });
    ctx.fillStyle = '#EFE3C9';
    ctx.fillRect(52, 132, 214, 188);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    ctx.strokeRect(52, 132, 214, 188);
    ctx.fillStyle = '#C9906B';
    ctx.fillRect(46, 214, 226, 12);
    ctx.strokeRect(46, 214, 226, 12);
    ctx.fillRect(68, 320, 12, 88);
    ctx.fillRect(238, 320, 12, 88);
    ctx.strokeRect(68, 320, 12, 88);
    ctx.strokeRect(238, 320, 12, 88);

    // 玻璃罩 + 袖珍铜钥匙 (源 R(84, 172, 46, 36))
    ctx.fillStyle = 'rgba(213,229,224,.55)';
    rr(ctx, 76, 150, 62, 64, 28); ctx.fill();
    ctx.strokeStyle = INK.slate; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = INK.gold;
    ctx.beginPath(); ctx.arc(96, 190, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillRect(102, 187.5, 20, 5);
    ctx.strokeRect(102, 187.5, 20, 5);
    ctx.fillRect(114, 192.5, 3, 5);
    ctx.fillRect(119, 192.5, 3, 5);
    label(ctx, '袖珍钥匙', 107, 246, 12, INK.outline, 'center');

    // 小切割垫 + 迷你纸飞机 (源 R(176, 170, 56, 40))
    ctx.fillStyle = INK.mat;
    ctx.fillRect(168, 162, 72, 52);
    ctx.strokeStyle = INK.outline; ctx.strokeRect(168, 162, 72, 52);
    ctx.fillStyle = INK.white;
    ctx.beginPath();
    ctx.moveTo(182, 196); ctx.lineTo(228, 182); ctx.lineTo(188, 176); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK.teal;
    ctx.beginPath();
    ctx.moveTo(188, 192); ctx.lineTo(228, 182); ctx.lineTo(192, 202); ctx.closePath();
    ctx.fill(); ctx.stroke();
    label(ctx, '迷你纸机', 204, 246, 12, INK.outline, 'center');
    label(ctx, '微缩模型展柜', 159, 294, 14, INK.clay, 'center');

    // 中央巨型铜门
    const open = lv.cut && lv.cut.gateOpen ? lv.cut.gateOpen : 0;
    const gateY = 126 - open * 176;
    objs.push({ kind: 'giantWall', rect: { x: 472, y: 126, w: 112, h: 282 } });
    // 门框
    ctx.fillStyle = INK.slate;
    ctx.fillRect(464, 118, 128, 14);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    ctx.strokeRect(464, 118, 128, 14);
    ctx.save();
    ctx.beginPath();
    ctx.rect(470, 132, 116, 276);
    ctx.clip();
    ctx.fillStyle = '#9E7748';
    ctx.fillRect(472, gateY, 112, 282);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2.5;
    ctx.strokeRect(472, gateY, 112, 282);
    // 铆钉
    ctx.fillStyle = INK.gold;
    for (let ry = gateY + 22; ry < gateY + 270; ry += 56) {
      [486, 570].forEach(rx => {
        ctx.beginPath(); ctx.arc(rx, ry, 4, 0, Math.PI * 2); ctx.fill();
      });
    }
    // 巨型锁孔
    ctx.fillStyle = INK.outline;
    ctx.beginPath(); ctx.arc(528, gateY + 158, 16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(520, gateY + 168); ctx.lineTo(536, gateY + 168);
    ctx.lineTo(542, gateY + 208); ctx.lineTo(514, gateY + 208);
    ctx.closePath(); ctx.fill();
    // 底部迷你小门（缩小主角可钻过）
    ctx.fillStyle = '#202624';
    rr(ctx, 513, gateY + 252, 30, 30, 14); ctx.fill();
    ctx.strokeStyle = INK.gold; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, '迷你门', 528, gateY + 244, 10, INK.white, 'center');
    ctx.restore();
  }

  function drawL9Mech(ctx, lv) {
    const cut = lv.cut;
    if (cut.keyFly != null && lv.cutScrap) {
      if (cut.keyFly < 1) {
        morph(ctx, lv.cutScrap, { x: 492, y: 268, w: 72, h: 56 }, cut.keyFly, 1);
      } else {
        const ang = (cut.keyTurn || 0) * Math.PI * 0.5;
        ctx.save();
        ctx.translate(528, 286);
        ctx.rotate(ang);
        ctx.fillStyle = INK.gold;
        ctx.strokeStyle = INK.outline;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(-22, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillRect(-8, -5, 36, 10);
        ctx.strokeRect(-8, -5, 36, 10);
        ctx.restore();
      }
    }
    if (cut.planeFly != null && cut.planeFly < 1 && lv.cutScrap) {
      const w = lv.walker;
      morph(ctx, lv.cutScrap, { x: w.x - 42, y: w.y - 24, w: 84, h: 42 }, cut.planeFly, 1);
    }
    if (cut.planeTrail && cut.planeTrail.length > 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(55,124,118,.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(cut.planeTrail[0][0], cut.planeTrail[0][1]);
      for (let i = 1; i < cut.planeTrail.length; i++) {
        ctx.lineTo(cut.planeTrail[i][0], cut.planeTrail[i][1]);
      }
      ctx.stroke();
      ctx.restore();
    }
    if (cut.miniDrop != null && cut.miniDrop < 1 && lv.cutScrap) {
      morph(ctx, lv.cutScrap, { x: 436, y: 380, w: 20, h: 28 }, cut.miniDrop, 1);
    }
  }

  // ---------- 第十关：字面意思 ----------
  function drawL10(ctx, lv) {
    const objs = lv.frameObjects = [];
    townBackdrop(ctx, 408, 37);

    // 地面
    ctx.fillStyle = '#E5D8BC';
    ctx.fillRect(20, 408, 920, 112);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    ctx.lineWidth = 2;
    line(ctx, 20, 408, 940, 408);

    // 左侧活字印刷店
    objs.push({ kind: 'shop', rect: { x: 46, y: 104, w: 258, h: 236 } });
    ctx.fillStyle = '#F2E5CA';
    ctx.fillRect(46, 104, 258, 304);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    ctx.strokeRect(46, 104, 258, 304);
    ctx.fillStyle = INK.teal;
    ctx.fillRect(40, 92, 270, 26);
    ctx.strokeRect(40, 92, 270, 26);
    label(ctx, '活字印刷坊', 175, 110, 14, INK.white, 'center');

    // 活字「开」(源 R(74, 136, 70, 70))
    ctx.fillStyle = INK.white;
    ctx.fillRect(74, 136, 70, 70);
    ctx.strokeRect(74, 136, 70, 70);
    ctx.strokeStyle = INK.apple;
    ctx.strokeRect(80, 142, 58, 58);
    label(ctx, '开', 109, 173, 42, INK.apple, 'center', 'middle');

    // 活字「飞」(源 R(194, 136, 70, 70))
    ctx.fillStyle = INK.white;
    ctx.strokeStyle = INK.outline;
    ctx.fillRect(194, 136, 70, 70);
    ctx.strokeRect(194, 136, 70, 70);
    ctx.strokeStyle = INK.teal;
    ctx.strokeRect(200, 142, 58, 58);
    label(ctx, '飞', 229, 173, 42, INK.teal, 'center', 'middle');

    // 印刷柜台与活字「无」(源 R(134, 266, 70, 70))
    ctx.fillStyle = '#C9906B';
    ctx.fillRect(62, 232, 226, 16);
    ctx.strokeStyle = INK.outline;
    ctx.strokeRect(62, 232, 226, 16);
    ctx.fillStyle = INK.white;
    ctx.fillRect(134, 266, 70, 70);
    ctx.strokeRect(134, 266, 70, 70);
    ctx.strokeStyle = INK.outline;
    ctx.strokeRect(140, 272, 58, 58);
    label(ctx, '无', 169, 303, 42, INK.outline, 'center', 'middle');
    label(ctx, '字字千金 · 贴字成真', 175, 364, 13, INK.muted || '#58645a', 'center');

    // 右侧书店终点
    objs.push({ kind: 'plaza', rect: { x: 660, y: 210, w: 224, h: 198 } });
    ctx.fillStyle = '#EFE3C9';
    ctx.fillRect(686, 220, 174, 188);
    ctx.strokeStyle = INK.outline; ctx.strokeRect(686, 220, 174, 188);
    ctx.fillStyle = INK.ochre;
    ctx.fillRect(678, 206, 190, 20);
    ctx.strokeRect(678, 206, 190, 20);
    ctx.fillStyle = INK.teal;
    rr(ctx, 712, 292, 56, 116, 4); ctx.fill(); ctx.stroke();
    label(ctx, '旧书店', 773, 256, 16, INK.outline, 'center');

    // 中央铁栅栏门
    const slide = lv.cut && lv.cut.gateSlide ? lv.cut.gateSlide : 0;
    const vanish = lv.cut && lv.cut.gateVanish ? lv.cut.gateVanish : 0;
    const gateY = 132 - slide * 170;
    objs.push({ kind: 'gate', rect: { x: 456, y: 132, w: 100, h: 276 } });
    if (vanish < 0.96) {
      ctx.save();
      ctx.globalAlpha = 1 - vanish;
      ctx.beginPath();
      ctx.rect(448, 128, 116, 280);
      ctx.clip();
      ctx.fillStyle = INK.slate;
      ctx.fillRect(456, gateY, 100, 14);
      ctx.fillRect(456, gateY + 262, 100, 14);
      for (let gx = 464; gx <= 548; gx += 16) {
        ctx.fillRect(gx, gateY, 6, 276);
      }
      ctx.restore();
    }
    if (vanish >= 0.6) {
      ctx.save();
      ctx.globalAlpha = U.clamp((vanish - 0.6) / 0.4, 0, 1);
      ctx.strokeStyle = 'rgba(85,71,53,.5)';
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(456, 196, 100, 212);
      ctx.setLineDash([]);
      label(ctx, '门已不存在', 506, 296, 14, INK.apple, 'center', 'middle');
      ctx.restore();
    }

    // 顶部「此门已关」牌
    const opened = lv.cut && lv.cut.openStamp >= 1;
    ctx.fillStyle = INK.white;
    rr(ctx, 444, 140, 124, 54, 5); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, '此门已', 474, 169, 16, INK.outline, 'center', 'middle');
    ctx.fillStyle = opened ? INK.teal : INK.apple;
    ctx.fillRect(508, 148, 44, 38);
    ctx.strokeRect(508, 148, 44, 38);
    label(ctx, opened ? '开' : '关', 530, 168, 24, INK.white, 'center', 'middle');

    // 底部「止步」牌
    const flew = lv.cut && lv.cut.flyStamp >= 1;
    ctx.fillStyle = INK.ochre;
    rr(ctx, 448, 326, 116, 44, 5); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, flew ? '起飞!' : '止 步', 506, 349, 20, INK.outline, 'center', 'middle');
  }

  function drawL10Mech(ctx, lv) {
    const cut = lv.cut;
    if (cut.openStamp != null && cut.openStamp < 1 && lv.cutScrap) {
      morph(ctx, lv.cutScrap, { x: 500, y: 140, w: 56, h: 56 }, cut.openStamp, 1);
    }
    if (cut.flyStamp != null && cut.flyStamp < 1 && lv.cutScrap) {
      morph(ctx, lv.cutScrap, { x: 472, y: 322, w: 56, h: 56 }, cut.flyStamp, 1);
    }
    if (cut.noneStamp != null && cut.noneStamp < 1 && lv.cutScrap) {
      morph(ctx, lv.cutScrap, { x: 472, y: 236, w: 68, h: 68 }, cut.noneStamp, 1);
    }
  }

  // ---------- 第十一关：停电的暗巷 ----------
  function drawL11(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    // 夜间天际
    ctx.fillStyle = INK.night;
    ctx.fillRect(20, 56, 920, 352);

    // 地面
    ctx.fillStyle = '#C9B38D';
    ctx.fillRect(20, 408, 920, 112);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    line(ctx, 20, 408, 940, 408);

    // 左侧温暖咖啡角
    objs.push({ kind: 'cafe', rect: { x: 42, y: 96, w: 234, h: 312 } });
    ctx.fillStyle = '#EFE3C9';
    ctx.fillRect(42, 96, 234, 312);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    ctx.strokeRect(42, 96, 234, 312);
    // 暖窗
    ctx.fillStyle = '#F7D98B';
    ctx.fillRect(64, 128, 86, 86);
    ctx.strokeRect(64, 128, 86, 86);
    line(ctx, 107, 128, 107, 214);
    line(ctx, 64, 171, 150, 171);

    // 闪电警示贴纸 (源 R(178, 132, 66, 74))
    ctx.fillStyle = INK.white;
    ctx.fillRect(178, 132, 66, 74);
    ctx.strokeRect(178, 132, 66, 74);
    ctx.fillStyle = INK.gold;
    ctx.beginPath();
    ctx.moveTo(216, 142); ctx.lineTo(196, 172); ctx.lineTo(210, 172);
    ctx.lineTo(202, 198); ctx.lineTo(228, 164); ctx.lineTo(214, 164);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 桌与萤火虫玻璃罐 (源 R(74, 242, 68, 76))
    ctx.fillStyle = '#C9906B';
    ctx.fillRect(58, 318, 180, 14);
    ctx.strokeRect(58, 318, 180, 14);
    ctx.fillRect(74, 332, 12, 76);
    ctx.fillRect(212, 332, 12, 76);
    ctx.strokeRect(74, 332, 12, 76);
    ctx.strokeRect(212, 332, 12, 76);

    ctx.fillStyle = 'rgba(213,234,230,.85)';
    rr(ctx, 82, 254, 52, 64, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK.clay;
    ctx.fillRect(90, 246, 36, 10); ctx.strokeRect(90, 246, 36, 10);
    for (let i = 0; i < 6; i++) {
      const fx = 95 + (i % 3) * 12 + Math.sin(t * 2 + i) * 3;
      const fy = 274 + Math.floor(i / 3) * 20 + Math.cos(t * 3 + i) * 3;
      ctx.fillStyle = INK.gold;
      ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    label(ctx, '萤火虫罐', 108, 348, 12, INK.outline, 'center');

    // 右侧终点灯笼站
    objs.push({ kind: 'exitCafe', rect: { x: 674, y: 212, w: 194, h: 196 } });
    ctx.fillStyle = '#EFE3C9';
    ctx.fillRect(694, 224, 164, 184);
    ctx.strokeRect(694, 224, 164, 184);
    ctx.fillStyle = INK.teal;
    rr(ctx, 720, 294, 60, 114, 28); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK.gold;
    ctx.beginPath(); ctx.arc(750, 260, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // 中央暗巷（随光照渐变显露）
    const light = lv.cut && lv.cut.lightLevel ? lv.cut.lightLevel : 0;
    const lamps = lv.cut && lv.cut.lampsLit ? lv.cut.lampsLit : 0;
    const bright = Math.max(light, lamps / 3);
    objs.push({ kind: 'alley', rect: { x: 340, y: 82, w: 304, h: 326 } });

    ctx.fillStyle = '#253140';
    ctx.fillRect(340, 82, 304, 326);
    // 可爱猫头鹰剪影 + 小猫纸箱（亮起后可见）
    ctx.fillStyle = INK.cat;
    ctx.beginPath(); ctx.arc(540, 386, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK.clay;
    ctx.fillRect(430, 160, 44, 18);

    // 暗巷遮罩
    const veilAlpha = U.clamp(0.86 - bright * 0.78, 0.06, 0.86);
    ctx.fillStyle = 'rgba(18,24,36,' + veilAlpha.toFixed(2) + ')';
    ctx.fillRect(340, 82, 304, 326);

    // 黑暗中的两双眨眼
    if (bright < 0.5) {
      const blink = (t % 3.1) > 2.95;
      if (!blink) {
        ctx.fillStyle = INK.gold;
        ctx.beginPath(); ctx.arc(535, 382, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(545, 382, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(446, 152, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(458, 152, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 顶灯（3盏）
    [396, 492, 588].forEach((lx, idx) => {
      const on = lamps > idx;
      line(ctx, lx, 82, lx, 118);
      if (on) {
        const g = ctx.createLinearGradient(lx, 118, lx, 408);
        g.addColorStop(0, 'rgba(248,220,120,.55)');
        g.addColorStop(1, 'rgba(248,220,120,.05)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(lx - 10, 118); ctx.lineTo(lx + 10, 118);
        ctx.lineTo(lx + 68, 408); ctx.lineTo(lx - 68, 408);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = on ? INK.gold : INK.slate;
      ctx.beginPath(); ctx.arc(lx, 122, 10, Math.PI, 0); ctx.fill(); ctx.stroke();
    });

    // 配电箱 (源/目标 R(348, 244, 54, 70))
    objs.push({ kind: 'powerBox', rect: { x: 348, y: 244, w: 54, h: 70 } });
    ctx.fillStyle = '#D9D6C5';
    ctx.fillRect(348, 244, 54, 70);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    ctx.strokeRect(348, 244, 54, 70);
    ctx.fillStyle = lamps > 0 ? INK.teal : INK.apple;
    ctx.fillRect(356, 254, 38, 22);
    label(ctx, lamps > 0 ? '100%' : '0%', 375, 266, 12, INK.white, 'center', 'middle');
  }

  function drawL11Mech(ctx, lv, t) {
    const cut = lv.cut;
    if (cut.jarFly != null && cut.jarFly < 1 && lv.cutScrap) {
      morph(ctx, lv.cutScrap, { x: 462, y: 240, w: 64, h: 72 }, cut.jarFly, 1);
    }
    if (cut.lightLevel != null && cut.lightLevel > 0) {
      for (let i = 0; i < 22; i++) {
        const fx = 365 + ((i * 37 + Math.sin(t * 2 + i) * 28) % 256);
        const fy = 120 + ((i * 53 + Math.cos(t * 2.4 + i) * 24) % 260);
        ctx.save();
        ctx.globalAlpha = 0.45 + 0.5 * Math.sin(t * 5 + i);
        ctx.fillStyle = INK.gold;
        ctx.beginPath(); ctx.arc(fx, fy, 4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    if (cut.boltFly != null && cut.boltFly < 1 && lv.cutScrap) {
      morph(ctx, lv.cutScrap, { x: 356, y: 274, w: 38, h: 38 }, cut.boltFly, 1);
    }
    if (cut.windowFly != null) {
      const target = { x: 444, y: 158, w: 96, h: 96 };
      if (cut.windowFly < 1 && lv.cutScrap) {
        morph(ctx, lv.cutScrap, target, cut.windowFly, 1);
      } else {
        ctx.save();
        const g = ctx.createLinearGradient(492, 254, 492, 408);
        g.addColorStop(0, 'rgba(247,217,139,.48)');
        g.addColorStop(1, 'rgba(247,217,139,.05)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(444, 254); ctx.lineTo(540, 254);
        ctx.lineTo(598, 408); ctx.lineTo(386, 408);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#F7D98B';
        ctx.fillRect(target.x, target.y, target.w, target.h);
        ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
        ctx.strokeRect(target.x, target.y, target.w, target.h);
        line(ctx, 492, 158, 492, 254);
        line(ctx, 444, 206, 540, 206);
        ctx.restore();
      }
    }
  }

  // ---------- 第十二关：剪贴板之外 ----------
  function drawL12(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    // 深蓝星空切割垫虚空
    ctx.fillStyle = '#1D3338';
    ctx.fillRect(256, 56, 428, 464);
    ctx.strokeStyle = 'rgba(212,230,206,.12)';
    ctx.lineWidth = 1;
    for (let x = 280; x < 684; x += 24) line(ctx, x, 56, x, 520);
    for (let y = 72; y < 520; y += 24) line(ctx, 256, y, 684, y);
    // 闪烁星点
    for (let i = 0; i < 24; i++) {
      const sx = 276 + ((i * 67) % 390);
      const sy = 76 + ((i * 89) % 410);
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.55 * Math.sin(t * 2.2 + i);
      ctx.fillStyle = i % 3 === 0 ? INK.gold : INK.white;
      ctx.beginPath(); ctx.arc(sx, sy, i % 4 === 0 ? 2.4 : 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 左岸撕裂纸岛
    ctx.save();
    ctx.fillStyle = INK.paper;
    ctx.beginPath();
    ctx.moveTo(20, 56); ctx.lineTo(254, 56);
    for (let y = 86; y <= 500; y += 34) ctx.lineTo(254 + ((y / 34) % 2 ? 10 : -6), y);
    ctx.lineTo(254, 520); ctx.lineTo(20, 520); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,253,246,.8)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#E3D3B0';
    ctx.fillRect(20, 382, 234, 138);
    ctx.strokeStyle = 'rgba(76,57,37,.22)'; ctx.lineWidth = 2;
    line(ctx, 20, 382, 254, 382);
    objs.push({ kind: 'leftIsland', rect: { x: 20, y: 382, w: 236, h: 138 } });

    // 终幕便签
    ctx.fillStyle = INK.white;
    ctx.fillRect(46, 120, 178, 86);
    ctx.strokeStyle = INK.headerBorder; ctx.lineWidth = 1;
    ctx.strokeRect(46, 120, 178, 86);
    tape(ctx, 112, 112, 46, 14, -2);
    label(ctx, '终幕 · 剪贴板之外', 60, 150, 14, INK.apple);
    label(ctx, '距离太远怎么办？', 60, 174, 12.5, INK.outline);
    label(ctx, '要么粘合，要么搬家。', 60, 193, 12.5, INK.outline);

    // 金箔和纸胶带 (源 R(66, 268, 72, 54))
    ctx.fillStyle = INK.gold;
    ctx.beginPath(); ctx.ellipse(102, 295, 28, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = INK.paper;
    ctx.beginPath(); ctx.ellipse(102, 295, 11, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.stroke();
    label(ctx, '和纸胶带', 102, 336, 12, INK.outline, 'center');

    // 右岸撕裂纸岛
    ctx.save();
    ctx.fillStyle = INK.paper;
    ctx.beginPath();
    ctx.moveTo(940, 56); ctx.lineTo(686, 56);
    for (let y = 86; y <= 500; y += 34) ctx.lineTo(686 + ((y / 34) % 2 ? -10 : 8), y);
    ctx.lineTo(686, 520); ctx.lineTo(940, 520); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,253,246,.8)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#E3D3B0';
    ctx.fillRect(686, 382, 254, 138);
    ctx.strokeStyle = 'rgba(76,57,37,.22)'; ctx.lineWidth = 2;
    line(ctx, 686, 382, 940, 382);
    objs.push({ kind: 'rightIsland', rect: { x: 684, y: 382, w: 256, h: 138 } });
    objs.push({ kind: 'starVoid', rect: { x: 256, y: 56, w: 428, h: 464 } });

    // 终点凯旋门 (源 R(730, 240, 112, 142))
    const goalSrc = lv.sources.find(s => s.id === 'goal_arch');
    if (goalSrc && goalSrc.state !== 'origin') {
      drawGap(ctx, { x: 730, y: 240, w: 112, h: 142 }, '终点被搬走了');
    } else {
      objs.push({ kind: 'goalArch', rect: { x: 730, y: 240, w: 112, h: 142 } });
      ctx.fillStyle = INK.white;
      rr(ctx, 736, 248, 100, 134, 8); ctx.fill();
      ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = INK.teal;
      rr(ctx, 756, 294, 60, 88, 28); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK.gold;
      ctx.fillRect(750, 258, 72, 24); ctx.strokeRect(750, 258, 72, 24);
      label(ctx, 'GOAL', 786, 271, 13, INK.outline, 'center', 'middle');
      drawDogEar(ctx, 842, 382, 10);
    }
  }

  function drawL12Mech(ctx, lv) {
    const cut = lv.cut;
    if (cut.tapeUnroll != null) {
      const p = cut.tapeUnroll;
      const w = 470 * p;
      ctx.save();
      ctx.fillStyle = 'rgba(223,176,74,.86)';
      ctx.fillRect(236, 376, w, 20);
      ctx.strokeStyle = 'rgba(115,87,51,.5)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(236, 376, w, 20);
      if (p < 1) {
        const rx = 236 + w;
        ctx.fillStyle = INK.gold;
        ctx.beginPath(); ctx.ellipse(rx, 386, 16, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = INK.outline; ctx.stroke();
      }
      ctx.restore();
    }
    if (cut.archDrop != null && lv.cutScrap) {
      const target = cut.archTarget || { x: 134, y: 240, w: 112, h: 142 };
      if (cut.archDrop < 1) {
        morph(ctx, lv.cutScrap, target, cut.archDrop, 1);
      } else {
        ctx.save();
        ctx.shadowColor = 'rgba(42,33,25,.28)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        ctx.drawImage(lv.cutScrap.bmp, target.x, target.y, target.w, target.h);
        ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.8;
        ctx.strokeRect(target.x + 0.5, target.y + 0.5, target.w - 1, target.h - 1);
        ctx.restore();
      }
    }
    if (cut.title12Bridge != null && lv.cutScrap) {
      const target = { x: 240, y: 376, w: 460, h: 22 };
      if (cut.title12Bridge < 1) {
        morph(ctx, lv.cutScrap, target, cut.title12Bridge, 1);
      } else {
        ctx.save();
        ctx.shadowColor = 'rgba(42,33,25,.28)';
        ctx.shadowBlur = 7;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = INK.white;
        ctx.fillRect(target.x - 2, target.y - 2, target.w + 4, target.h + 4);
        ctx.restore();
        ctx.drawImage(lv.cutScrap.bmp, target.x, target.y, target.w, target.h);
        ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.5;
        ctx.strokeRect(target.x + 0.5, target.y + 0.5, target.w - 1, target.h - 1);
      }
    }
  }

  window.ArtExtra2 = {
    drawLevelBase: (ctx, lv, t) => {
      const id = lv.def.id;
      if (id === 9) drawL9(ctx, lv, t);
      else if (id === 10) drawL10(ctx, lv, t);
      else if (id === 11) drawL11(ctx, lv, t);
      else if (id === 12) drawL12(ctx, lv, t);
    },
    drawMechanisms: (ctx, lv, t) => {
      const id = lv.def.id;
      if (id === 9) drawL9Mech(ctx, lv, t);
      else if (id === 10) drawL10Mech(ctx, lv, t);
      else if (id === 11) drawL11Mech(ctx, lv, t);
      else if (id === 12) drawL12Mech(ctx, lv, t);
    }
  };
})();
