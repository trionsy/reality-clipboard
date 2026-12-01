(function () {
  const { INK, HUD, LEVELS } = RC_CONFIG;
  const FONT = '"Songti SC","STSong","SimSun","Noto Serif SC",serif';

  // ---------- 基础画笔 ----------
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function line(ctx, x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function label(ctx, s, x, y, size, color, align = 'left', baseline = 'alphabetic') {
    ctx.fillStyle = color;
    ctx.font = size + 'px ' + FONT;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.fillText(s, x, y);
  }

  function wrapText(ctx, text, x, y, maxW, lh) {
    let cur = '';
    let cy = y;
    for (const ch of text) {
      const test = cur + ch;
      if (ctx.measureText(test).width > maxW && cur) {
        ctx.fillText(cur, x, cy);
        cur = ch;
        cy += lh;
      } else {
        cur = test;
      }
    }
    if (cur) ctx.fillText(cur, x, cy);
    return cy;
  }

  function tape(ctx, x, y, w, h, rot) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate((rot || 0) * Math.PI / 180);
    ctx.fillStyle = 'rgba(226,209,170,.84)';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = 'rgba(85,71,53,.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }

  function drawDogEar(ctx, x, y, size = 12) {
    ctx.save();
    ctx.fillStyle = '#E8D8B7';
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x, y - size);
    ctx.lineTo(x - size, y - size);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(85,71,53,.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = INK.paper;
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y - size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function blob(ctx, circles) {
    ctx.beginPath();
    for (const c of circles) {
      ctx.moveTo(c[0] + c[2], c[1]);
      ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2);
    }
    ctx.fill();
  }

  // ---------- 纸张底 ----------
  let grainCanvas = null;
  function grainTile() {
    if (grainCanvas) return grainCanvas;
    const c = document.createElement('canvas');
    c.width = 240; c.height = 240;
    const g = c.getContext('2d');
    const rnd = U.mulberry32(20261126);
    for (let i = 0; i < 1100; i++) {
      g.fillStyle = 'rgba(76,57,37,' + (0.03 + rnd() * 0.11).toFixed(3) + ')';
      const s = rnd() > 0.85 ? 2 : 1;
      g.fillRect(rnd() * 240, rnd() * 240, s, s);
    }
    grainCanvas = c;
    return c;
  }

  function paperBase(ctx) {
    ctx.fillStyle = INK.paper;
    ctx.fillRect(0, 0, 960, 540);
    ctx.strokeStyle = INK.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 24; x < 960; x += 24) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, 540); }
    for (let y = 24; y < 540; y += 24) { ctx.moveTo(0, y + 0.5); ctx.lineTo(960, y + 0.5); }
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = ctx.createPattern(grainTile(), 'repeat');
    ctx.fillRect(0, 0, 960, 540);
    ctx.restore();
  }

  // ---------- 顶栏 ----------
  function drawTitlePaper(ctx, lv) {
    const tp = HUD.titlePaper;
    ctx.save();
    const { x, y, w, h } = tp;
    ctx.shadowColor = 'rgba(31,48,39,.17)';
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = INK.white;
    ctx.fillRect(x, y, w, h);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = INK.teal;
    ctx.fillRect(x, y, 57, h);
    label(ctx, String(lv.def.id).padStart(2, '0'), x + 28, y + h / 2, 24, INK.white, 'center', 'middle');
    ctx.strokeStyle = '#a8a996';
    ctx.setLineDash([2, 4]);
    line(ctx, x + 66, y + 3, x + 66, y + h - 3);
    ctx.setLineDash([]);
    label(ctx, lv.def.title, x + 79, y + h / 2, 22, INK.outline, 'left', 'middle');
    if (lv.def.id === 3 || lv.def.id === 12) {
      drawDogEar(ctx, x + w, y + h, 11);
    }
    ctx.restore();
  }

  function drawRulerPaper(ctx) {
    const r = HUD.rulerPaper;
    ctx.save();
    ctx.shadowColor = 'rgba(31,48,39,.20)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#DFBA78';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = '#735733';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
    ctx.fillStyle = 'rgba(255,253,246,.28)';
    ctx.fillRect(r.x + 2, r.y + 2, r.w - 4, 8);
    ctx.strokeStyle = '#4B3924';
    ctx.lineWidth = 1.2;
    for (let i = 0; i <= 40; i++) {
      const tx = r.x + 14 + i * 7.6;
      const major = i % 5 === 0;
      const th = major ? 15 : 8;
      line(ctx, tx, r.y + r.h - 1, tx, r.y + r.h - th);
      if (major) {
        label(ctx, String(i / 5), tx, r.y + r.h - 19, 10, '#4B3924', 'center');
      }
    }
    label(ctx, 'cm', r.x + r.w - 14, r.y + 16, 10, '#6B5030', 'right');
    drawDogEar(ctx, r.x + r.w, r.y + r.h, 10);
    ctx.restore();
  }

  function drawGap(ctx, r, text = '此处已被剪走') {
    ctx.save();
    ctx.fillStyle = '#DCCDB0';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = 'rgba(85,71,53,.55)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(r.x + 4.5, r.y + 4.5, r.w - 9, r.h - 9);
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,253,246,.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r.x + 22, r.y + 8);
    ctx.quadraticCurveTo(r.x + 30, r.y + 2, r.x + 40, r.y + 7);
    ctx.moveTo(r.x + r.w - 60, r.y + r.h - 8);
    ctx.quadraticCurveTo(r.x + r.w - 48, r.y + r.h - 1, r.x + r.w - 40, r.y + r.h - 7);
    ctx.stroke();
    label(ctx, text, r.x + r.w / 2, r.y + r.h / 2 + 1, 14, 'rgba(41,40,33,.5)', 'center', 'middle');
    ctx.restore();
  }

  function drawHeader(ctx, lv) {
    ctx.fillStyle = INK.header;
    ctx.fillRect(0, 0, 960, 56);
    ctx.strokeStyle = INK.headerBorder;
    ctx.lineWidth = 1;
    line(ctx, 0, 55.5, 960, 55.5);
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = ctx.createPattern(grainTile(), 'repeat');
    ctx.fillRect(0, 0, 960, 56);
    ctx.restore();

    if (lv && lv.def.id === 8) {
      const rulerSrc = lv.sources.find(s => s.id === 'ruler');
      if (rulerSrc && rulerSrc.state !== 'origin') {
        drawGap(ctx, HUD.rulerPaper, '刻度尺已借走');
      } else {
        drawRulerPaper(ctx);
      }
    } else {
      ctx.strokeStyle = '#979682';
      for (let x = 615; x <= 935; x += 8) {
        line(ctx, x + 0.5, 38, x + 0.5, 38 - ((x - 615) % 40 === 0 ? 12 : 5));
      }
    }

    let cut = false;
    if (lv && lv.def.id === 3) {
      const src = lv.sources.find(s => s.id === 'title');
      cut = src && src.state !== 'origin';
    } else if (lv && lv.def.id === 12) {
      const src = lv.sources.find(s => s.id === 'title12');
      cut = src && src.state !== 'origin';
    }
    if (cut) drawGap(ctx, HUD.titlePaper);
    else drawTitlePaper(ctx, lv);
  }

  // ---------- 第一关 ----------
  function drawVan(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(42,33,25,.12)';
    ctx.beginPath();
    ctx.ellipse(144, 344, 94, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    [96, 196].forEach(x => {
      ctx.fillStyle = INK.outline;
      ctx.beginPath(); ctx.arc(x, 318, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#C9BFA8';
      ctx.beginPath(); ctx.arc(x, 318, 6, 0, Math.PI * 2); ctx.fill();
    });

    ctx.fillStyle = INK.teal;
    rr(ctx, 48, 208, 192, 102, 14);
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = INK.white;
    ctx.beginPath();
    ctx.moveTo(92, 246); ctx.lineTo(62, 210); ctx.lineTo(44, 218); ctx.lineTo(74, 258);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(92, 246); ctx.lineTo(62, 210); ctx.lineTo(44, 218); ctx.lineTo(74, 258);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = INK.outline;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(52 + i * 11, 206); ctx.lineTo(60 + i * 11, 204);
      ctx.lineTo(78 + i * 11, 262); ctx.lineTo(70 + i * 11, 264);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = INK.white;
    ctx.beginPath();
    ctx.ellipse(46, 214, 12, 8, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = INK.outline;
    ctx.beginPath(); ctx.arc(42, 212, 1.6, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = INK.white;
    ctx.beginPath();
    ctx.ellipse(154, 256, 78, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(154, 256, 78, 36, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = INK.outline;
    for (let i = 0; i < 6; i++) {
      const x = 80 + i * 26;
      ctx.beginPath();
      ctx.moveTo(x, 214); ctx.lineTo(x + 12, 214);
      ctx.lineTo(x + 5, 300); ctx.lineTo(x - 7, 300);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(154, 256, 78, 36, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,253,246,.85)';
    rr(ctx, 196, 216, 32, 26, 4); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = INK.ochre;
    ctx.fillRect(58, 282, 120, 4);
  }

  function drawTree(ctx) {
    ctx.fillStyle = INK.clay;
    ctx.beginPath();
    ctx.moveTo(270, 380); ctx.lineTo(266, 206); ctx.lineTo(292, 206); ctx.lineTo(288, 380);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 3;
    line(ctx, 279, 246, 258, 222);
    line(ctx, 283, 268, 302, 248);

    ctx.fillStyle = '#2b645f';
    blob(ctx, [[286, 152, 52], [248, 180, 34], [326, 172, 36], [300, 118, 34]]);
    ctx.fillStyle = INK.teal;
    blob(ctx, [[282, 148, 50], [246, 176, 32], [322, 168, 34], [296, 114, 32]]);

    ctx.fillStyle = '#8f3b33';
    [[240, 154], [320, 152], [312, 192], [258, 198]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
    });

    ctx.save();
    ctx.shadowColor = 'rgba(202,73,60,.45)';
    ctx.shadowBlur = 9;
    ctx.fillStyle = INK.apple;
    ctx.beginPath(); ctx.arc(285, 133, 15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.arc(279, 127, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 2;
    line(ctx, 285, 118, 286, 109);
    ctx.fillStyle = INK.teal;
    ctx.beginPath(); ctx.ellipse(294, 109, 7, 3.5, -0.5, 0, Math.PI * 2); ctx.fill();
  }

  function lamp(ctx, x, y, color, alpha) {
    if (alpha > 0.4) {
      const g = ctx.createRadialGradient(x, y, 2, x, y, 26);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(255,253,246,0)');
      ctx.save();
      ctx.globalAlpha = 0.32 * alpha;
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0.12, alpha);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,253,246,.5)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke();
  }

  function drawLight(ctx, lv) {
    const hasApple = lv && lv.cut && lv.cut.apple != null;
    const sig = lv && lv.cut && lv.cut.cross != null;
    const p = hasApple ? lv.cut.apple : 0;
    ctx.fillStyle = INK.outline;
    ctx.fillRect(612, 206, 8, 172);
    ctx.fillRect(602, 374, 28, 8);
    ctx.fillStyle = INK.slate;
    rr(ctx, 590, 114, 52, 96, 12);
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    lamp(ctx, 616, 134, INK.apple, hasApple ? 0.2 : (sig ? 0.95 : 0.2));
    lamp(ctx, 616, 161, INK.ochre, 0.16);
    lamp(ctx, 616, 188, INK.teal, hasApple ? 1 - p : (sig ? 0.12 : 1));
    ctx.fillStyle = 'rgba(255,253,246,.25)';
    ctx.fillRect(593, 120, 4, 84);
  }

  function drawBakery(ctx) {
    ctx.fillStyle = '#F0E2C6';
    ctx.fillRect(670, 176, 220, 204);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(670, 176, 220, 204);
    ctx.fillStyle = INK.clay;
    ctx.fillRect(664, 156, 232, 22);
    ctx.strokeRect(664, 156, 232, 22);

    for (let i = 0; i < 7; i++) {
      const x = 676 + i * 30;
      ctx.fillStyle = i % 2 ? '#f7e7bd' : '#b9553b';
      ctx.beginPath();
      ctx.moveTo(x + 6, 192); ctx.lineTo(x + 36, 192);
      ctx.lineTo(x + 30, 215); ctx.arc(x + 15, 215, 15, 0, Math.PI);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = INK.clay;
    rr(ctx, 700, 300, 84, 80, 5);
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(70,84,106,.35)';
    ctx.fillRect(712, 316, 58, 34);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(712, 316, 58, 34);
    ctx.fillStyle = INK.ochre;
    ctx.beginPath(); ctx.arc(772, 344, 3, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(70,84,106,.22)';
    ctx.fillRect(816, 254, 52, 58);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.strokeRect(816, 254, 52, 58);

    ctx.fillStyle = INK.white;
    ctx.fillRect(714, 238, 112, 32);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.strokeRect(714, 238, 112, 32);
    label(ctx, '街角面包房', 770, 260, 17, INK.outline, 'center');
    ctx.fillStyle = '#894b35';
    ctx.fillRect(812, 306, 60, 6);
    for (let i = 0; i < 2; i++) {
      const x = 829 + 22 * i;
      ctx.fillStyle = '#d59d55';
      ctx.beginPath(); ctx.ellipse(x, 294, 7, 13, 0.35, 0, 2 * Math.PI); ctx.fill();
      ctx.strokeStyle = '#fcdf9e';
      for (let j = 0; j < 3; j++) line(ctx, x - 3, 288 + 4 * j, x + 3, 290 + 4 * j);
    }
  }

  const SPECK = [];
  (function () {
    for (let i = 0; i < 70; i++) {
      const r = U.mulberry32(900 + i);
      SPECK.push([370 + r() * 188, 78 + r() * 418]);
    }
  })();

  function townBackdrop(ctx, floor, offset) {
    ctx.save();
    ctx.fillStyle = '#e9ba76';
    const sunX = offset ? 810 : 143;
    ctx.beginPath(); ctx.arc(sunX, 124, 33, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d7aa6c'; ctx.lineWidth = 1;
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8, c = Math.cos(a), s = Math.sin(a);
      line(ctx, sunX + c * 38, 124 + s * 38, sunX + c * 44, 124 + s * 44);
    }
    for (let i = 0; i < 13; i++) {
      const x = 12 + i * 77, h = 70 + ((i * 31 + offset) % 64), y = floor - h;
      ctx.fillStyle = i % 2 ? '#e1dec8' : '#d4d9c3';
      ctx.fillRect(x, y, 72, h);
      ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 32, y - 13 - (i % 3) * 4); ctx.lineTo(x + 75, y); ctx.fill();
      ctx.fillStyle = '#f0ecdb';
      for (let k = 0; k < 4; k++) ctx.fillRect(x + 11 + (k % 2) * 30, y + 15 + Math.floor(k / 2) * 26, 11, 15);
    }
    ctx.restore();
  }

  function drawL1(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    townBackdrop(ctx, 380, 0);
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = INK.slate;
    blob(ctx, [[268, 148, 28], [310, 134, 20], [330, 150, 16]]);
    blob(ctx, [[600, 88, 22], [634, 80, 16], [652, 92, 14]]);
    ctx.restore();

    ctx.fillStyle = '#EADCC0';
    ctx.fillRect(20, 380, 920, 140);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    ctx.lineWidth = 2;
    line(ctx, 20, 380, 940, 380);
    ctx.strokeStyle = 'rgba(76,57,37,.10)';
    ctx.lineWidth = 1;
    for (let x = 40; x < 940; x += 54) line(ctx, x, 384, x + 18, 384);

    ctx.fillStyle = INK.slate;
    ctx.fillRect(366, 72, 196, 428);
    objs.push({ kind: 'road', rect: { x: 366, y: 72, w: 196, h: 428 } });
    ctx.fillStyle = 'rgba(255,253,246,.13)';
    SPECK.forEach(([x, y]) => ctx.fillRect(x, y, 2, 2));

    ctx.fillStyle = 'rgba(255,253,246,.26)';
    for (let y = 88; y < 494; y += 44) ctx.fillRect(462, y, 4, 22);
    ctx.fillStyle = 'rgba(255,253,246,.5)';
    ctx.fillRect(374, 330, 180, 4);
    ctx.fillRect(374, 404, 180, 4);

    ctx.fillStyle = INK.clay;
    ctx.fillRect(354, 72, 12, 428);
    ctx.fillRect(562, 72, 12, 428);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.strokeRect(354, 72, 12, 428);
    ctx.strokeRect(562, 72, 12, 428);

    objs.push({ kind: 'van', rect: { x: 48, y: 208, w: 192, h: 102 } });
    drawVan(ctx);

    objs.push({ kind: 'tree', rect: { x: 224, y: 72, w: 116, h: 130 } });
    drawTree(ctx);

    objs.push({ kind: 'light', rect: { x: 585, y: 108, w: 62, h: 194 } });
    drawLight(ctx, lv);

    objs.push({ kind: 'bakery', rect: { x: 664, y: 156, w: 232, h: 224 } });
    drawBakery(ctx);

    drawCars(ctx, lv);
  }

  function drawCars(ctx, lv) {
    if (!lv.cars) return;
    lv.cars.forEach(car => {
      if (!car) return;
      lv.frameObjects.push({ kind: 'car', rect: { x: car.x, y: car.y, w: 42, h: 66 } });
      ctx.save();
      ctx.translate(car.x + 21, car.y + 33);
      if (car.dy < 0) ctx.rotate(Math.PI);
      if (car.stopped) ctx.translate(0, 3);
      if (car.shake > 0) ctx.translate(Math.sin(car.shake * 70) * 1.6, 0);

      ctx.fillStyle = car.lane === 0 ? INK.ochre : INK.teal;
      rr(ctx, -21, -33, 42, 66, 10);
      ctx.fill();
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,253,246,.85)';
      ctx.beginPath();
      ctx.moveTo(-13, -25); ctx.lineTo(13, -25); ctx.lineTo(9, -13); ctx.lineTo(-9, -13);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = INK.white;
      ctx.fillRect(-15, 26, 7, 4);
      ctx.fillRect(8, 26, 7, 4);
      ctx.fillStyle = 'rgba(255,253,246,.28)';
      ctx.fillRect(-16, -2, 32, 3);
      ctx.restore();
    });
  }

  // ---------- 第二关 ----------
  function drawBarcode(ctx, r) {
    const widths = [3, 2, 6, 3, 5, 2, 4, 6];
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();
    ctx.fillStyle = INK.outline;
    let x = r.x, i = 0;
    while (x < r.x + r.w) {
      const w = widths[i % widths.length];
      ctx.fillRect(x, r.y + 2, w, r.h - 4);
      x += w + 2;
      i++;
    }
    ctx.restore();
  }

  function drawSteam(ctx, t) {
    ctx.save();
    ctx.lineCap = 'round';
    const wob = Math.sin(t * 1.8) * 1.6;
    const paths = [];
    for (let i = 0; i < 3; i++) {
      const x = 102 + i * 16;
      paths.push([
        [x, 258],
        [x + 9 + wob, 238],
        [x - 9 + wob, 220],
        [x + 2 + wob, 199]
      ]);
    }
    ctx.strokeStyle = 'rgba(70,84,106,.20)';
    ctx.lineWidth = 9;
    paths.forEach(p => {
      ctx.beginPath();
      ctx.moveTo(p[0][0], p[0][1]);
      ctx.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]);
      ctx.stroke();
    });
    ctx.strokeStyle = 'rgba(255,253,246,.98)';
    ctx.lineWidth = 5;
    paths.forEach(p => {
      ctx.beginPath();
      ctx.moveTo(p[0][0], p[0][1]);
      ctx.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawL2(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    townBackdrop(ctx, 428, 64);

    // 白烟后的灰蓝窗影，增强白烟剪贴轮廓可读性
    ctx.save();
    ctx.fillStyle = 'rgba(73,91,98,0.34)';
    rr(ctx, 74, 176, 84, 88, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,253,246,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    line(ctx, 116, 176, 116, 264);
    line(ctx, 74, 220, 158, 220);
    ctx.restore();

    ctx.fillStyle = '#EADCC0';
    ctx.fillRect(20, 428, 920, 92);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    ctx.lineWidth = 2;
    line(ctx, 20, 428, 940, 428);
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 1;
    for (let x = 40; x < 940; x += 46) line(ctx, x, 430, x, 518);
    ctx.restore();

    objs.push({ kind: 'wall', rect: { x: 528, y: 226, w: 184, h: 202 } });
    ctx.fillStyle = INK.clay;
    ctx.fillRect(528, 226, 184, 202);
    ctx.strokeStyle = 'rgba(42,33,25,.25)';
    ctx.lineWidth = 1;
    for (let y = 248; y < 428; y += 22) line(ctx, 528, y, 712, y);
    for (let y = 248; y < 428; y += 22) {
      const off = (Math.floor(y / 22) % 2) ? 22 : 0;
      for (let x = 528 + off; x < 712; x += 44) line(ctx, x, y, x, y + 22);
    }
    ctx.fillStyle = INK.slate;
    ctx.fillRect(528, 406, 184, 22);

    ctx.fillStyle = INK.slate;
    ctx.fillRect(566, 262, 108, 74);
    ctx.strokeStyle = INK.white;
    ctx.lineWidth = 5;
    ctx.strokeRect(566, 262, 108, 74);
    ctx.strokeStyle = 'rgba(255,253,246,.6)';
    ctx.lineWidth = 2;
    line(ctx, 620, 262, 620, 336);
    line(ctx, 566, 299, 674, 299);

    objs.push({ kind: 'balcony', rect: { x: 504, y: 172, w: 222, h: 54 } });
    ctx.fillStyle = INK.slate;
    ctx.fillRect(504, 208, 222, 18);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.strokeRect(504, 208, 222, 18);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 3;
    line(ctx, 506, 208, 506, 172);
    line(ctx, 724, 208, 724, 172);
    line(ctx, 506, 176, 724, 176);
    ctx.lineWidth = 2;
    for (let x = 530; x < 724; x += 28) line(ctx, x, 176, x, 208);

    const keyCut = lv.sources && lv.sources.some(s => s.id === 'balcony_key' && s.state !== 'origin');
    const keyTaken = keyCut || (lv.walker && lv.walker.y <= 210 && lv.walker.x > 676);
    if (keyCut) {
      ctx.save();
      ctx.strokeStyle = 'rgba(85,71,53,.55)';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(674, 174, 38, 30);
      ctx.setLineDash([]);
      label(ctx, '已剪', 693, 193, 10, 'rgba(41,40,33,.5)', 'center');
      ctx.restore();
    } else if (!keyTaken) {
      objs.push({ kind: 'key', rect: { x: 678, y: 176, w: 32, h: 26 } });
      ctx.strokeStyle = INK.apple;
      ctx.lineWidth = 2;
      line(ctx, 684, 177, 684, 186);
      ctx.fillStyle = INK.ochre;
      ctx.beginPath(); ctx.arc(684, 192, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(684, 192, 6.5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = INK.ochre;
      ctx.fillRect(690, 189.5, 18, 5);
      ctx.strokeRect(690, 189.5, 18, 5);
      ctx.fillRect(700, 194.5, 4, 6);
      ctx.fillRect(706, 194.5, 4, 6);
    }

    objs.push({ kind: 'table', rect: { x: 66, y: 306, w: 252, h: 122 } });
    ctx.fillStyle = '#C9906B';
    rr(ctx, 66, 306, 252, 16, 3);
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = INK.clay;
    ctx.fillRect(82, 322, 12, 106);
    ctx.fillRect(290, 322, 12, 106);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.strokeRect(82, 322, 12, 106);
    ctx.strokeRect(290, 322, 12, 106);
    ctx.fillStyle = 'rgba(42,33,25,.12)';
    ctx.fillRect(94, 322, 196, 8);

    objs.push({ kind: 'teaCup', rect: { x: 84, y: 264, w: 64, h: 44 } });
    ctx.fillStyle = INK.white;
    ctx.beginPath(); ctx.ellipse(116, 306, 32, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = INK.ochre;
    ctx.beginPath();
    ctx.moveTo(92, 268); ctx.lineTo(140, 268); ctx.lineTo(134, 302); ctx.lineTo(98, 302);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(141, 284, 11, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.fillStyle = INK.white;
    ctx.beginPath(); ctx.ellipse(116, 268, 24, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(140,90,50,.35)';
    ctx.beginPath(); ctx.ellipse(116, 268, 19, 3.4, 0, 0, Math.PI * 2); ctx.fill();

    objs.push({ kind: 'steam', rect: { x: 90, y: 194, w: 52, h: 66 } });
    drawSteam(ctx, t);

    objs.push({ kind: 'newspaper', rect: { x: 166, y: 256, w: 136, h: 50 } });
    ctx.fillStyle = INK.white;
    ctx.fillRect(166, 256, 136, 50);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(166, 256, 136, 50);
    ctx.fillStyle = 'rgba(41,40,33,.78)';
    ctx.fillRect(172, 262, 22, 3);
    ctx.fillRect(172, 269, 22, 2);
    ctx.fillRect(172, 275, 16, 2);
    ctx.fillStyle = 'rgba(41,40,33,.25)';
    ctx.fillRect(172, 284, 22, 2);
    ctx.fillRect(172, 290, 22, 2);
    drawBarcode(ctx, { x: 198, y: 266, w: 78, h: 32 });
    ctx.fillStyle = 'rgba(41,40,33,.5)';
    ctx.fillRect(198, 300, 78, 1.5);
  }

  // ---------- 第三关 ----------
  function drawSign(ctx) {
    ctx.fillStyle = '#9a7550';
    ctx.fillRect(150, 296, 10, 70);
    ctx.fillRect(266, 296, 10, 70);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(150, 296, 10, 70);
    ctx.strokeRect(266, 296, 10, 70);

    ctx.save();
    ctx.shadowColor = 'rgba(42,33,25,.2)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = INK.ochre;
    rr(ctx, 122, 228, 172, 76, 4);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = 'rgba(41,40,33,.65)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(132, 238, 152, 56);
    ctx.setLineDash([]);
    label(ctx, '施工', 208, 264, 24, INK.outline, 'center');
    label(ctx, '绕行', 208, 288, 15, 'rgba(41,40,33,.65)', 'center');
  }

  function drawFlag(ctx) {
    ctx.fillStyle = INK.outline;
    ctx.fillRect(721, 258, 4, 108);
    ctx.fillStyle = INK.apple;
    ctx.beginPath();
    ctx.moveTo(725, 262); ctx.lineTo(774, 282); ctx.lineTo(725, 302);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = INK.white;
    ctx.beginPath(); ctx.arc(734, 282, 3, 0, Math.PI * 2); ctx.fill();
  }

  function drawNote(ctx, lv) {
    const src = lv.sources.find(s => s.id === 'note');
    if (!src) return;
    if (src.state !== 'origin') {
      drawGap(ctx, HUD.hintPaper);
      return;
    }
    if (lv.noteHidden) return;
    const r = HUD.hintPaper;
    ctx.save();
    ctx.shadowColor = 'rgba(42,33,25,.18)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = INK.white;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.restore();
    ctx.strokeStyle = INK.headerBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
    tape(ctx, r.x + r.w / 2 - 26, r.y - 8, 52, 16, -2);
    drawDogEar(ctx, r.x + r.w, r.y + r.h, 11);

    ctx.fillStyle = INK.outline;
    ctx.font = '14px ' + FONT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    wrapText(ctx, lv.def.hintText, r.x + 14, r.y + 22, r.w - 48 - 14, 21);

    if (lv.notePulse > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, lv.notePulse) * 0.8;
      ctx.strokeStyle = INK.teal;
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(41,40,33,.35)';
    ctx.font = '11px ' + FONT;
    ctx.fillText('提示', r.x + 14, r.y + 84);
  }

  function drawL3(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = INK.slate;
    blob(ctx, [[470, 140, 30], [510, 124, 20], [534, 142, 16]]);
    blob(ctx, [[760, 110, 24], [792, 100, 16], [810, 114, 14]]);
    ctx.restore();

    ['#e0d8bf', '#d0d5bd', '#b6c5af'].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.moveTo(20, 366);
      for (let j = 0; j <= 20; j++) {
        ctx.lineTo(20 + 46 * j, 220 + i * 39 + 19 * Math.sin(j * 0.83 + i * 2) + (j % 2) * 5);
      }
      ctx.lineTo(940, 366); ctx.closePath(); ctx.fill();
    });

    const g = ctx.createLinearGradient(0, 366, 0, 512);
    g.addColorStop(0, INK.slate);
    g.addColorStop(1, '#2c3644');
    ctx.fillStyle = g;
    ctx.fillRect(352, 366, 286, 146);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,253,246,.10)';
    ctx.lineWidth = 1.5;
    for (let y = 388; y < 512; y += 22) {
      ctx.beginPath();
      ctx.moveTo(352, y);
      for (let x = 352; x <= 638; x += 36) {
        ctx.lineTo(x, y + Math.sin((x + y) * 0.05) * 3);
      }
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.fillRect(352, 366, 10, 146);
    ctx.fillRect(628, 366, 10, 146);

    ctx.fillStyle = '#E3D3B0';
    ctx.fillRect(20, 366, 332, 146);
    objs.push({ kind: 'bank', rect: { x: 20, y: 366, w: 332, h: 146 } });
    ctx.fillStyle = '#D8C6A0';
    ctx.fillRect(20, 366, 332, 10);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    ctx.lineWidth = 2;
    line(ctx, 20, 366, 352, 366);
    ctx.strokeStyle = 'rgba(76,57,37,.14)';
    ctx.lineWidth = 1.5;
    for (let y = 396; y < 512; y += 26) line(ctx, 20, y, 340, y);
    ctx.fillStyle = INK.clay;
    ctx.beginPath();
    ctx.moveTo(300, 366); ctx.lineTo(352, 366); ctx.lineTo(352, 420); ctx.lineTo(318, 412);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#E3D3B0';
    ctx.fillRect(638, 366, 302, 146);
    objs.push({ kind: 'bank', rect: { x: 638, y: 366, w: 302, h: 146 } });
    ctx.fillStyle = '#D8C6A0';
    ctx.fillRect(638, 366, 302, 10);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    line(ctx, 638, 366, 940, 366);
    ctx.strokeStyle = 'rgba(76,57,37,.14)';
    for (let y = 396; y < 512; y += 26) line(ctx, 650, y, 940, y);

    objs.push({ kind: 'chasm', rect: { x: 352, y: 320, w: 286, h: 192 } });
    objs.push({ kind: 'sign', rect: { x: 122, y: 228, w: 172, h: 138 } });
    drawSign(ctx);

    objs.push({ kind: 'flag', rect: { x: 718, y: 256, w: 58, h: 110 } });
    drawFlag(ctx);

    drawNote(ctx, lv);
  }

  // ---------- 贴纸 ----------
  function stickerPath(w, h, seed) {
    const rnd = U.mulberry32(seed >>> 0);
    const pts = [];
    const hw = w / 2, hh = h / 2;
    const edges = [
      [[-hw, -hh], [hw, -hh]],
      [[hw, -hh], [hw, hh]],
      [[hw, hh], [-hw, hh]],
      [[-hw, hh], [-hw, -hh]]
    ];
    for (const [a, b] of edges) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(1, Math.round(len / 8));
      let nx = (b[1] - a[1]) / len;
      let ny = -(b[0] - a[0]) / len;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const px = a[0] + (b[0] - a[0]) * t;
        const py = a[1] + (b[1] - a[1]) * t;
        const off = (rnd() * 2 - 1) * 1.5;
        pts.push([px + nx * off, py + ny * off]);
      }
    }
    return pts;
  }

  function tracePath(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  function drawSticker(ctx, s) {
    const r = s.rect;
    const rotSteps = (s.rotSteps || 0) & 3;
    const odd = rotSteps % 2 === 1;
    const dw = odd ? r.h : r.w;
    const dh = odd ? r.w : r.h;
    const pts = stickerPath(Math.max(4, dw), Math.max(4, dh), s.seed);
    const popScale = s.birthT != null && s.birthT < 0.18
      ? U.lerp(1.16, 1, U.easeOutBack(s.birthT / 0.18))
      : 1;

    ctx.save();
    ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
    ctx.rotate(s.rot || 0);
    if (popScale !== 1) ctx.scale(popScale, popScale);

    ctx.save();
    ctx.shadowColor = INK.sticker.shadowColor;
    ctx.shadowBlur = INK.sticker.shadowBlur;
    ctx.shadowOffsetX = INK.sticker.shadowOffsetX;
    ctx.shadowOffsetY = INK.sticker.shadowOffsetY;
    tracePath(ctx, pts);
    ctx.fillStyle = INK.sticker.stroke;
    ctx.fill();
    ctx.restore();

    ctx.save();
    tracePath(ctx, pts);
    ctx.clip();
    ctx.rotate(rotSteps * Math.PI / 2);
    if (s.flipX) ctx.scale(-1, 1);
    const inset = 2.4;
    ctx.drawImage(s.bmp, -r.w / 2 + inset, -r.h / 2 + inset, r.w - inset * 2, r.h - inset * 2);
    ctx.restore();

    ctx.restore();
  }

  function drawStickers(ctx, lv) {
    lv.stickers.forEach(s => drawSticker(ctx, s));
  }

  // ---------- 机关 ----------
  function morph(ctx, scrap, target, p, alpha) {
    const r = U.lerpRect(scrap.rect, target, U.easeInOut(p));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (scrap.rotSteps || scrap.flipX) {
      const odd = ((scrap.rotSteps || 0) & 1) === 1;
      const dw = odd ? r.h : r.w;
      const dh = odd ? r.w : r.h;
      ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
      ctx.rotate((scrap.rotSteps || 0) * Math.PI / 2);
      if (scrap.flipX) ctx.scale(-1, 1);
      ctx.drawImage(scrap.bmp, -dw / 2, -dh / 2, dw, dh);
    } else {
      ctx.drawImage(scrap.bmp, r.x, r.y, r.w, r.h);
    }
    ctx.restore();
  }

  function drawLampApple(ctx, x, y, r) {
    ctx.save();
    ctx.shadowColor = 'rgba(202,73,60,.7)';
    ctx.shadowBlur = 16;
    ctx.fillStyle = INK.apple;
    ctx.beginPath(); ctx.arc(x, y + 2, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.4)';
    ctx.beginPath(); ctx.arc(x - 5, y - 3, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a3a28';
    ctx.lineWidth = 2;
    line(ctx, x, y - r, x + 1, y - r - 7);
    ctx.fillStyle = INK.teal;
    ctx.beginPath(); ctx.ellipse(x + 8, y - r - 8, 6, 3, -0.5, 0, Math.PI * 2); ctx.fill();
  }

  function drawCloud(ctx, x, y, w, h, squash) {
    const bottom = y + h;
    const topY = y + 8 * squash;
    const hh = bottom - topY;
    const cy = topY + hh * 0.52;

    const sil = () => {
      ctx.beginPath();
      const n = 5;
      for (let i = 0; i < n; i++) {
        const cx = x + (i + 0.5) * (w / n);
        const cr = (i === 1 || i === 3) ? hh * 0.62 : hh * 0.46;
        ctx.moveTo(cx + cr, cy);
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      }
      ctx.rect(x, cy, w, bottom - cy);
    };

    ctx.save();
    ctx.fillStyle = 'rgba(70,84,106,.22)';
    ctx.save();
    ctx.translate(0, 3);
    sil();
    ctx.fill();
    ctx.restore();

    ctx.save();
    sil();
    ctx.fillStyle = INK.white;
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(70,84,106,.6)';
    ctx.lineWidth = 2;
    for (const sx of [x + w * 0.32, x + w * 0.68]) {
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const yy = bottom - 1 + i * 0.9;
        const xx = sx + Math.sin(i * 0.9) * 4 * (1 - i / 14);
        if (i === 0) ctx.moveTo(xx, bottom); else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLadder(ctx) {
    const x = 474, y = 208, w = 28, h = 220;
    ctx.save();
    ctx.shadowColor = 'rgba(42,33,25,.2)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = 3;
    ctx.fillStyle = INK.slate;
    ctx.fillRect(x, y, 5, h);
    ctx.fillRect(x + w - 5, y, 5, h);
    ctx.restore();

    ctx.fillStyle = INK.outline;
    ctx.fillRect(x, y, 5, h);
    ctx.fillRect(x + w - 5, y, 5, h);
    const widths = [24, 18, 20, 16, 22, 18, 20, 16];
    for (let i = 0; i < 9; i++) {
      const ry = y + 8 + i * 24;
      const rw = widths[i % widths.length];
      ctx.fillStyle = i % 2 ? INK.outline : '#3a3a33';
      ctx.fillRect(x + 5, ry, rw, 4);
    }
    ctx.strokeStyle = 'rgba(41,40,33,.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }

  function drawMechanisms(ctx, lv, t) {
    const cut = lv.cut;
    if (!cut) return;
    const id = lv.def.id;

    if (id === 1) {
      if (cut.cross != null) {
        const p = cut.cross;
        if (p < 1 && lv.cutScrap) morph(ctx, lv.cutScrap, { x: 366, y: 355, w: 196, h: 48 }, p, 1 - p);
        ctx.save();
        ctx.globalAlpha = U.clamp(p * 1.5, 0, 1);
        ctx.fillStyle = INK.white;
        for (let i = 0; i < 6; i++) ctx.fillRect(372, 357 + i * 8, 184, 4);
        ctx.restore();
      }
      if (cut.apple != null) {
        const p = cut.apple;
        if (p < 1 && lv.cutScrap) morph(ctx, lv.cutScrap, { x: 600, y: 118, w: 32, h: 32 }, p, 1 - p * 0.6);
        drawLampApple(ctx, 616, 134, 13 + 3 * p);
      }
      if (cut.trunkBridge != null) {
        const p = cut.trunkBridge;
        if (p < 1 && lv.cutScrap) {
          morph(ctx, lv.cutScrap, { x: 360, y: 234, w: 208, h: 24 }, p, 1);
        } else {
          ctx.save();
          ctx.fillStyle = 'rgba(42,33,25,.18)';
          ctx.fillRect(360, 248, 208, 12);
          // 木质天桥桥面与两侧台阶
          ctx.fillStyle = INK.clay;
          ctx.strokeStyle = INK.outline;
          ctx.lineWidth = 2;
          ctx.fillRect(360, 236, 208, 16);
          ctx.strokeRect(360, 236, 208, 16);
          // 栏杆
          line(ctx, 360, 222, 568, 222);
          for (let rx = 364; rx <= 564; rx += 32) line(ctx, rx, 222, rx, 236);
          // 左斜坡与右斜坡
          ctx.beginPath();
          ctx.moveTo(336, 380); ctx.lineTo(360, 236); ctx.lineTo(368, 236); ctx.lineTo(346, 380); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(560, 236); ctx.lineTo(568, 236); ctx.lineTo(592, 380); ctx.lineTo(582, 380); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      }
      return;
    }

    if (id === 2) {
      if (cut.cloud != null) {
        const p = cut.cloud;
        ctx.save();
        const s = 0.35 + 0.65 * p;
        ctx.translate(476, 436);
        ctx.scale(s, s);
        ctx.translate(-476, -436);
        drawCloud(ctx, 438, 408, 76, 28, cut.squash || 0);
        ctx.restore();
        if (p < 1 && lv.cutScrap) {
          ctx.save();
          ctx.globalAlpha = 1 - p;
          ctx.drawImage(lv.cutScrap.bmp, lv.cutScrap.rect.x, lv.cutScrap.rect.y, lv.cutScrap.rect.w, lv.cutScrap.rect.h);
          ctx.restore();
        }
      }
      if (cut.ladderFly != null) {
        if (cut.ladderFly < 1 && lv.cutScrap) {
          morph(ctx, lv.cutScrap, { x: 474, y: 208, w: 28, h: 220 }, cut.ladderFly, 1);
        } else {
          drawLadder(ctx);
        }
      }
      if (cut.keyFetch != null && !cut.keyPicked) {
        const kd = cut.keyDropPos || { x: 260, y: 416 };
        if (cut.keyFetch < 1 && lv.cutScrap) {
          morph(ctx, lv.cutScrap, { x: kd.x - 18, y: kd.y - 14, w: 36, h: 26 }, cut.keyFetch, 1);
        } else {
          ctx.save();
          ctx.translate(kd.x, kd.y);
          ctx.fillStyle = INK.ochre;
          ctx.strokeStyle = INK.outline;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(-9, 0, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillRect(-3, -2.5, 18, 5); ctx.strokeRect(-3, -2.5, 18, 5);
          ctx.fillRect(7, 2.5, 4, 5); ctx.fillRect(13, 2.5, 4, 5);
          ctx.restore();
        }
      }
      return;
    }

    if (id === 3) {
      if (cut.bridge != null) {
        const p = cut.bridge;
        const target = { x: 344, y: 366, w: 302, h: 16 };
        if (p < 1 && lv.cutScrap) {
          morph(ctx, lv.cutScrap, target, p, 1);
          const r = U.lerpRect(lv.cutScrap.rect, target, U.easeInOut(p));
          ctx.save();
          ctx.globalAlpha = 0.9;
          ctx.strokeStyle = INK.white;
          ctx.lineWidth = 3;
          ctx.strokeRect(r.x, r.y, r.w, r.h);
          ctx.restore();
        } else if (lv.cutScrap) {
          ctx.save();
          ctx.shadowColor = 'rgba(42,33,25,.28)';
          ctx.shadowBlur = 7;
          ctx.shadowOffsetY = 3;
          ctx.fillStyle = INK.white;
          ctx.fillRect(342, 364, 306, 20);
          ctx.restore();
          ctx.drawImage(lv.cutScrap.bmp, target.x, target.y, target.w, target.h);
          ctx.strokeStyle = INK.outline;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(target.x + 0.5, target.y + 0.5, target.w - 1, target.h - 1);
          ctx.fillStyle = INK.ochre;
          ctx.fillRect(target.x, target.y + 12, 8, 4);
          ctx.fillRect(target.x + target.w - 8, target.y + 12, 8, 4);
          if (lv.solved && lv.solved.id === 'L3_NOTE') {
            ctx.strokeStyle = 'rgba(41,40,33,.18)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(444.5, 366.5); ctx.lineTo(444.5, 381.5);
            ctx.moveTo(544.5, 366.5); ctx.lineTo(544.5, 381.5);
            ctx.stroke();
          }
        }
      }
      return;
    }

    window.ArtExtra?.drawMechanisms(ctx, lv, t);
  }

  // ---------- 小人 ----------
  function drawWalkerGap(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(220,205,176,.7)';
    ctx.strokeStyle = 'rgba(85,71,53,.55)';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.5;
    rr(ctx, -15, -46, 30, 46, 6);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    label(ctx, '已打包', 0, -23, 10, 'rgba(41,40,33,.55)', 'center', 'middle');
    ctx.restore();
  }

  function drawWalker(ctx, w, t) {
    if (!w) return;
    if (w.hidden) {
      drawWalkerGap(ctx, w.savedX ?? w.x, w.savedY ?? w.y);
      return;
    }
    ctx.save();
    ctx.translate(w.x, w.y);
    if (w.scale && w.scale !== 1) ctx.scale(w.scale, w.scale);

    ctx.fillStyle = 'rgba(42,33,25,.16)';
    ctx.beginPath();
    ctx.ellipse(0, -1, 10, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    if (w.dir < 0) ctx.scale(-1, 1);

    const ink = INK.outline;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const mode = w.mode || 'walk';
    const moving = w.moving;
    const swing = moving || mode === 'climb' ? Math.sin(w.phase) : 0;
    const bob = moving && mode === 'walk' ? Math.abs(Math.sin(w.phase)) * 1.2 : 0;
    const cheerHop = mode === 'cheer' ? Math.abs(Math.sin(t * 7)) * 4 : 0;

    ctx.save();
    ctx.translate(0, -bob - cheerHop);

    ctx.strokeStyle = INK.slate;
    ctx.lineWidth = 3.6;
    if (mode === 'cheer') {
      ctx.beginPath(); ctx.moveTo(-2, -16); ctx.lineTo(-5, -8); ctx.lineTo(-7, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, -16); ctx.lineTo(5, -8); ctx.lineTo(7, 0); ctx.stroke();
    } else if (mode === 'jump') {
      ctx.beginPath(); ctx.moveTo(-2, -16); ctx.lineTo(4, -11); ctx.lineTo(8, -6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, -16); ctx.lineTo(-4, -10); ctx.lineTo(-7, -5); ctx.stroke();
    } else if (mode === 'climb') {
      const s2 = Math.sin(w.phase);
      ctx.beginPath(); ctx.moveTo(-2, -16); ctx.lineTo(2, -9); ctx.lineTo(8, -4 + s2 * 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, -16); ctx.lineTo(-1, -9); ctx.lineTo(5, -1 - s2 * 3); ctx.stroke();
    } else {
      const kA = -5 * swing, fA = -8 * swing;
      ctx.beginPath(); ctx.moveTo(-2, -16); ctx.lineTo(-2 + kA, -8); ctx.lineTo(-2 + fA, 0); ctx.stroke();
      const kB = 5 * swing, fB = 8 * swing;
      ctx.beginPath(); ctx.moveTo(2, -16); ctx.lineTo(2 + kB, -8); ctx.lineTo(2 + fB, 0); ctx.stroke();
    }

    ctx.fillStyle = INK.clay;
    ctx.beginPath();
    ctx.moveTo(-6.5, -30);
    ctx.lineTo(7, -30);
    ctx.lineTo(5, -14.5);
    ctx.lineTo(-4.5, -14.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = INK.clay;
    ctx.lineWidth = 3.2;
    if (mode === 'cheer') {
      ctx.beginPath(); ctx.moveTo(-4, -28); ctx.lineTo(-9, -36); ctx.lineTo(-10, -44); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5, -28); ctx.lineTo(10, -36); ctx.lineTo(11, -44); ctx.stroke();
    } else if (mode === 'climb') {
      const s2 = Math.sin(w.phase);
      ctx.beginPath(); ctx.moveTo(-4, -28); ctx.lineTo(-6, -35); ctx.lineTo(-9, -41 + s2 * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5, -28); ctx.lineTo(7, -35); ctx.lineTo(10, -41 - s2 * 2); ctx.stroke();
    } else if (mode === 'jump') {
      ctx.beginPath(); ctx.moveTo(-4, -28); ctx.lineTo(-10, -32); ctx.lineTo(-13, -37); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5, -28); ctx.lineTo(10, -33); ctx.lineTo(12, -38); ctx.stroke();
    } else if (w.umbrella) {
      ctx.beginPath(); ctx.moveTo(-4, -28); ctx.lineTo(-7, -22); ctx.lineTo(-5, -17); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5, -28); ctx.lineTo(10, -30); ctx.lineTo(10, -36); ctx.stroke();
    } else {
      const d = moving ? 4 * swing : 1.2 * Math.sin(t * 2.2);
      ctx.beginPath(); ctx.moveTo(-4, -28); ctx.lineTo(-7, -22); ctx.lineTo(-5 - d, -17); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5, -28); ctx.lineTo(8, -22); ctx.lineTo(6 + d, -17); ctx.stroke();
    }

    // 蘑菇伞
    if (w.umbrella) {
      ctx.save();
      ctx.translate(10, -36);
      ctx.rotate(Math.sin(w.phase * 0.5) * 0.05);
      ctx.strokeStyle = '#6f553c';
      ctx.lineWidth = 3;
      line(ctx, 0, 2, -6, -30);
      ctx.fillStyle = INK.apple;
      ctx.beginPath();
      ctx.arc(-6, -30, 26, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = INK.white;
      [[-18, -36, 4], [-6, -45, 5], [8, -37, 4]].forEach(([dx, dy, r]) => {
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    // 纸翅膀（第十幕「飞」）
    if (w.wings) {
      const flap = Math.sin(t * 22) * 0.35;
      ctx.save();
      ctx.translate(-3, -26);
      [-1, 1].forEach(side => {
        ctx.save();
        ctx.rotate(side * (0.45 + flap) - 0.35);
        ctx.fillStyle = INK.white;
        ctx.strokeStyle = INK.outline;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-22, -16 * side);
        ctx.lineTo(-15, -4 * side);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      ctx.restore();
    }

    // 巨型纸飞机（第九幕）
    if (w.ridingPlane) {
      ctx.save();
      ctx.translate(0, -10);
      ctx.rotate(w.planeAngle || 0);
      ctx.fillStyle = INK.white;
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-34, 8);
      ctx.lineTo(38, 0);
      ctx.lineTo(-26, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK.teal;
      ctx.beginPath();
      ctx.moveTo(-26, 4);
      ctx.lineTo(38, 0);
      ctx.lineTo(-20, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = '#F2D8B8';
    ctx.beginPath(); ctx.arc(1, -37, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(1, -38.5, 7, Math.PI * 1.04, Math.PI * 1.96); ctx.fill();
    const blink = (t % 3.6) > 3.48;
    if (blink) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      line(ctx, 2.5, -37, 5.5, -37);
    } else {
      ctx.beginPath(); ctx.arc(4, -37, 1.2, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
    if (w.ghost) {
      ctx.save();
      ctx.globalAlpha = 0.86;
      const bobG = Math.sin(t * 7) * 2.5;
      ctx.translate(0, bobG);
      ctx.fillStyle = INK.white;
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(1, -34, 13, Math.PI, 0);
      ctx.lineTo(14, -7);
      ctx.lineTo(8, -11);
      ctx.lineTo(2, -6);
      ctx.lineTo(-4, -11);
      ctx.lineTo(-10, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK.outline;
      ctx.beginPath(); ctx.ellipse(-3, -34, 1.8, 2.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5, -34, 1.8, 2.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- 作品集（8 幕档案展板） ----------
  function composeFolio(canvas, pieces, historyCount, titleText, historySet) {
    const W = canvas.width, H = canvas.height;
    const g = canvas.getContext('2d');
    const total = Object.keys(RC_CONFIG.SOLUTION_NAMES).length;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);

    g.fillStyle = INK.paper;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = INK.grid;
    g.lineWidth = 1;
    for (let x = 27; x < W; x += 27) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
    for (let y = 27; y < H; y += 27) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
    const rnd = U.mulberry32(4242);
    for (let i = 0; i < 2400; i++) {
      g.fillStyle = 'rgba(76,57,37,' + (0.02 + rnd() * 0.07).toFixed(3) + ')';
      g.fillRect(rnd() * W, rnd() * H, 1 + rnd(), 1 + rnd());
    }

    g.strokeStyle = 'rgba(85,71,53,.45)';
    g.setLineDash([10, 8]);
    g.lineWidth = 2;
    g.strokeRect(28, 28, W - 56, H - 56);
    g.setLineDash([]);

    g.fillStyle = INK.teal;
    g.fillRect(64, 68, 120, 6);
    g.fillStyle = INK.outline;
    g.font = '600 44px ' + FONT;
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    g.fillText('现实剪贴板', 64, 134);
    g.font = '19px ' + FONT;
    g.fillStyle = 'rgba(41,40,33,.58)';
    g.fillText('十二幕剪贴档案 · PASTE IT YOURSELF', 66, 168);

    // 3列 × 4行
    LEVELS.forEach((lv, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const cx0 = 54 + col * 332;
      const cy0 = 196 + row * 294;
      const cw = 308, ch = 272;

      g.fillStyle = 'rgba(255,253,246,.55)';
      g.fillRect(cx0, cy0, cw, ch);
      g.strokeStyle = 'rgba(85,71,53,.32)';
      g.lineWidth = 1.5;
      g.strokeRect(cx0 + 0.5, cy0 + 0.5, cw, ch);

      g.fillStyle = INK.teal;
      g.font = '700 15px ' + FONT;
      g.fillText(String(lv.id).padStart(2, '0'), cx0 + 14, cy0 + 29);
      g.fillStyle = INK.outline;
      g.font = '600 19px ' + FONT;
      g.fillText(lv.title, cx0 + 44, cy0 + 30);

      // 右上角三解法进度点
      (lv.solutions || []).forEach((sid, j) => {
        const found = historySet && historySet.has(sid);
        g.beginPath();
        g.arc(cx0 + cw - 42 + j * 13, cy0 + 23, 4, 0, Math.PI * 2);
        g.fillStyle = found ? INK.apple : 'rgba(85,71,53,.18)';
        g.fill();
      });

      const piece = pieces[i];
      const box = { x: cx0 + 16, y: cy0 + 44, w: cw - 32, h: 174 };
      g.strokeStyle = 'rgba(85,71,53,.2)';
      g.setLineDash([5, 4]);
      g.strokeRect(box.x + 0.5, box.y + 0.5, box.w, box.h);
      g.setLineDash([]);

      if (piece && piece.bmp) {
        const r = piece.rect;
        let s = Math.min((box.w - 24) / r.w, (box.h - 24) / r.h);
        s = Math.min(s, 5.0);
        const dw = r.w * s, dh = r.h * s;
        const px = box.x + box.w / 2, py = box.y + box.h / 2;

        g.save();
        g.shadowColor = 'rgba(42,33,25,.28)';
        g.shadowBlur = 10;
        g.shadowOffsetX = 2;
        g.shadowOffsetY = 4;
        g.fillStyle = INK.white;
        g.fillRect(px - dw / 2 - 7, py - dh / 2 - 7, dw + 14, dh + 14);
        g.restore();

        g.save();
        g.imageSmoothingEnabled = s <= 1.4;
        g.drawImage(piece.bmp, px - dw / 2, py - dh / 2, dw, dh);
        g.restore();

        g.strokeStyle = 'rgba(85,71,53,.5)';
        g.lineWidth = 1;
        g.strokeRect(px - dw / 2 + 0.5, py - dh / 2 + 0.5, dw, dh);
        tape(g, px - 20, py - dh / 2 - 13, 40, 13, -3 + (i % 2) * 6);

        g.fillStyle = INK.teal;
        g.font = '14px ' + FONT;
        g.textAlign = 'center';
        g.fillText('「' + piece.solutionName + '」', cx0 + cw / 2, cy0 + 248);
        g.textAlign = 'left';
      } else {
        g.fillStyle = 'rgba(41,40,33,.35)';
        g.font = '15px ' + FONT;
        g.textAlign = 'center';
        g.fillText('本局暂未剪贴这一幕', box.x + box.w / 2, box.y + box.h / 2);
        g.textAlign = 'left';
      }
    });

    g.strokeStyle = 'rgba(85,71,53,.4)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(54, 1394);
    g.lineTo(W - 54, 1394);
    g.stroke();

    g.fillStyle = INK.outline;
    g.font = '600 28px ' + FONT;
    g.fillText('累计发现 ' + historyCount + ' / ' + total, 54, 1456);

    g.fillStyle = INK.teal;
    g.font = '600 42px ' + FONT;
    g.fillText(titleText, 54, 1520);

    // 右下印章
    g.save();
    g.translate(W - 124, 1485);
    g.rotate(-0.12);
    g.strokeStyle = INK.apple;
    g.lineWidth = 3;
    g.strokeRect(-44, -44, 88, 88);
    g.fillStyle = INK.apple;
    g.font = '700 22px ' + FONT;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('现实', 0, -14);
    g.fillText('剪贴', 0, 14);
    g.restore();

    g.fillStyle = 'rgba(41,40,33,.4)';
    g.font = '15px ' + FONT;
    g.textAlign = 'right';
    g.fillText('现实剪贴板 · 十二幕典藏版', W - 194, 1520);
    g.textAlign = 'left';

    return canvas;
  }

  window.Art = {
    FONT, paperBase, drawHeader,
    drawLevelBase: (ctx, lv, t) => {
      if (!lv) return;
      if (lv.def.id === 1) drawL1(ctx, lv, t);
      else if (lv.def.id === 2) drawL2(ctx, lv, t);
      else if (lv.def.id === 3) drawL3(ctx, lv, t);
      else if (lv.def.id <= 8) window.ArtExtra?.drawLevelBase(ctx, lv, t);
      else window.ArtExtra2?.drawLevelBase(ctx, lv, t);
    },
    drawMechanisms: (ctx, lv, t) => {
      if (!lv || !lv.cut) return;
      if (lv.def.id <= 3) drawMechanisms(ctx, lv, t);
      else if (lv.def.id <= 8) window.ArtExtra?.drawMechanisms(ctx, lv, t);
      else window.ArtExtra2?.drawMechanisms(ctx, lv, t);
    },
    drawStickers, drawWalker, drawSticker, composeFolio,
    rr, line, label, wrapText, tape, blob, drawDogEar, drawGap,
    drawCloud, drawLampApple, townBackdrop, morph
  };
})();
