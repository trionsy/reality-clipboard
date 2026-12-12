(function (root, factory) {
  const RC_CONFIG = root.RC_CONFIG || (typeof require === 'function' ? require('./config.js') : null);
  const U = root.U || (typeof require === 'function' ? require('./util.js') : null);
  const I18N = root.I18N || (typeof require === 'function' ? require('./i18n.js') : null);
  const api = factory(RC_CONFIG, U, I18N, root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.Art = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (RC_CONFIG, U, I18N, root) {
  const { INK, HUD, LEVELS } = RC_CONFIG;
  const FONT = '"Songti SC","STSong","Noto Serif SC","PingFang SC","Microsoft YaHei",serif';
  const SANS = '"PingFang SC","Microsoft YaHei",system-ui,sans-serif';

  let extraRef = null;
  let extra2Ref = null;
  let canvasFactory = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  };

  function setCanvasFactory(fn) {
    if (typeof fn === 'function') {
      canvasFactory = fn;
      grainCanvas = null;
    }
  }
  function setExtras(e1, e2) {
    if (e1) extraRef = e1;
    if (e2) extra2Ref = e2;
  }
  function getExtra() { return extraRef || (root && root.ArtExtra); }
  function getExtra2() { return extra2Ref || (root && root.ArtExtra2); }
  function ct(key, fallback) { return (I18N && I18N.canvasText) ? I18N.canvasText(key) : (fallback || key); }

  // ---------- 2.5D 纸艺基础画笔 ----------
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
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

  function label(ctx, s, x, y, size, color, align = 'left', baseline = 'alphabetic', bold = false) {
    ctx.fillStyle = color;
    ctx.font = (bold ? '700 ' : '') + size + 'px ' + FONT;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.fillText(s, x, y);
  }

  function wrapText(ctx, text, x, y, maxW, lh) {
    let cur = '';
    let cy = y;
    for (const ch of String(text || '')) {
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

  // 立体纸卡面板：带柔和投影、顶面光照渐变、手作纸雕内白边与描边
  function paperPanel(ctx, x, y, w, h, topCol, botCol, r = 4, shadow = true) {
    ctx.save();
    if (shadow) {
      ctx.shadowColor = 'rgba(34,26,18,.20)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetX = 2.5;
      ctx.shadowOffsetY = 4.5;
    }
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, topCol);
    g.addColorStop(1, botCol || topCol);
    ctx.fillStyle = g;
    rr(ctx, x, y, w, h, r);
    ctx.fill();
    ctx.restore();

    ctx.save();
    rr(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,253,247,.38)';
    ctx.fillRect(x, y, w, Math.min(6, h * 0.2));
    ctx.fillStyle = 'rgba(34,26,18,.09)';
    ctx.fillRect(x, y + h - Math.min(5, h * 0.16), w, Math.min(5, h * 0.16));
    ctx.restore();

    // Inner die-cut cream highlight rim
    if (w >= 18 && h >= 18) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,253,248,.46)';
      ctx.lineWidth = 1.2;
      rr(ctx, x + 1.5, y + 1.5, Math.max(0, w - 3), Math.max(0, h - 3), Math.max(0, r - 1));
      ctx.stroke();
      ctx.restore();
    }

    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 1.9;
    rr(ctx, x, y, w, h, r);
    ctx.stroke();
  }

  // 2.5D 厚度侧边（让建筑/木牌/墙体有实体厚度）
  function extrudeRight(ctx, x, y, w, h, dx, dy, sideCol) {
    ctx.save();
    ctx.fillStyle = sideCol;
    ctx.beginPath();
    ctx.moveTo(x + w, y);
    ctx.lineTo(x + w + dx, y + dy);
    ctx.lineTo(x + w + dx, y + h + dy);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  // 立体球体高光（苹果、灯球、铜饰、猫鼻）
  function glossSphere(ctx, cx, cy, r, lightCol, midCol, darkCol) {
    ctx.save();
    const g = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.32, r * 0.12, cx, cy, r);
    g.addColorStop(0, lightCol);
    g.addColorStop(0.55, midCol);
    g.addColorStop(1, darkCol);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.42)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.3, cy - r * 0.32, r * 0.28, r * 0.16, -0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function woodGrain(ctx, x, y, w, h, lines = 4) {
    ctx.save();
    ctx.strokeStyle = 'rgba(72,44,24,.16)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= lines; i++) {
      const yy = y + (h / (lines + 1)) * i;
      ctx.beginPath();
      ctx.moveTo(x + 4, yy);
      ctx.quadraticCurveTo(x + w * 0.45, yy + (i % 2 ? 2 : -2), x + w - 4, yy);
      ctx.stroke();
    }
    ctx.restore();
  }

  function tape(ctx, x, y, w, h, rot) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate((rot || 0) * Math.PI / 180);
    ctx.shadowColor = 'rgba(42,33,25,.12)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1;
    ctx.fillStyle = 'rgba(232,208,158,.86)';
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 2, -h / 2);
    ctx.lineTo(w / 2 - 1, -h / 2);
    ctx.lineTo(w / 2, -h / 6);
    ctx.lineTo(w / 2 - 2, h / 6);
    ctx.lineTo(w / 2, h / 2);
    ctx.lineTo(-w / 2 + 1, h / 2);
    ctx.lineTo(-w / 2, h / 6);
    ctx.lineTo(-w / 2 + 2, -h / 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(115,87,51,.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  function drawDogEar(ctx, x, y, size = 12) {
    ctx.save();
    ctx.fillStyle = '#E5D3AD';
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x, y - size);
    ctx.lineTo(x - size, y - size);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(85,71,53,.42)';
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

  function drawSkyGradient(ctx, top, bot, h = 380) {
    const g = ctx.createLinearGradient(0, 56, 0, h);
    g.addColorStop(0, top);
    g.addColorStop(1, bot);
    ctx.fillStyle = g;
    ctx.fillRect(20, 56, 920, h - 56);
  }

  function drawDriftingClouds(ctx, t, yBase = 112, alpha = 0.55) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const clouds = [
      { x: 160, y: yBase, s: 1.0, spd: 5.5 },
      { x: 520, y: yBase - 16, s: 0.85, spd: 3.8 },
      { x: 810, y: yBase + 10, s: 0.72, spd: 4.6 }
    ];
    clouds.forEach(c => {
      const cx = 20 + ((c.x + t * c.spd) % 980) - 40;
      ctx.save();
      ctx.translate(cx, c.y);
      ctx.scale(c.s, c.s);
      ctx.fillStyle = 'rgba(130,118,96,.18)';
      blob(ctx, [[-22, 6, 18], [4, 2, 24], [28, 7, 16]]);
      ctx.fillStyle = INK.white;
      blob(ctx, [[-24, 3, 18], [2, -2, 24], [26, 4, 16]]);
      ctx.restore();
    });
    ctx.restore();
  }

  function drawAmbientDust(ctx, t, theme = 'day') {
    if (theme === 'rain') return;
    ctx.save();
    const isDark = theme === 'gallery' || theme === 'night' || theme === 'starlight';
    const col = isDark ? 'rgba(255,236,178,' : 'rgba(255,250,235,';
    for (let i = 0; i < 14; i++) {
      const px = 40 + ((i * 73 + t * (8 + (i % 4) * 3)) % 880);
      const py = 80 + ((i * 59 + Math.sin(t * 0.9 + i) * 26) % 360);
      const a = 0.16 + 0.18 * Math.sin(t * 2.1 + i * 1.7);
      ctx.fillStyle = col + a.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(px, py, (i % 3 === 0) ? 2.4 : 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- 纸张底 ----------
  let grainCanvas = null;
  function grainTile() {
    if (grainCanvas) return grainCanvas;
    try {
      const c = canvasFactory(240, 240);
      const g = c.getContext('2d');
      const rnd = U.mulberry32(20261126);
      for (let i = 0; i < 1200; i++) {
        g.fillStyle = 'rgba(76,57,37,' + (0.025 + rnd() * 0.095).toFixed(3) + ')';
        const s = rnd() > 0.86 ? 2 : 1;
        g.fillRect(rnd() * 240, rnd() * 240, s, s);
      }
      // Subtle paper fiber threads
      g.strokeStyle = 'rgba(122,102,74,0.06)';
      g.lineWidth = 0.8;
      for (let i = 0; i < 24; i++) {
        const fx = rnd() * 240, fy = rnd() * 240;
        g.beginPath();
        g.moveTo(fx, fy);
        g.lineTo(fx + (rnd() - 0.5) * 14, fy + (rnd() - 0.5) * 14);
        g.stroke();
      }
      grainCanvas = c;
      return c;
    } catch (e) {
      return null;
    }
  }

  function fillGrain(ctx, x, y, w, h, alpha = 0.55) {
    const tile = grainTile();
    if (!tile) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    for (let gx = x; gx < x + w; gx += 240) {
      for (let gy = y; gy < y + h; gy += 240) {
        ctx.drawImage(tile, gx, gy);
      }
    }
    ctx.restore();
  }

  function paperBase(ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 540);
    bg.addColorStop(0, '#F8F2E2');
    bg.addColorStop(1, '#F1E6CE');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 960, 540);

    ctx.strokeStyle = INK.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 24; x < 960; x += 24) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, 540); }
    for (let y = 24; y < 540; y += 24) { ctx.moveTo(0, y + 0.5); ctx.lineTo(960, y + 0.5); }
    ctx.stroke();

    fillGrain(ctx, 0, 0, 960, 540, 0.6);

    // Inner diorama shadowbox border
    ctx.save();
    ctx.strokeStyle = 'rgba(76,57,37,.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 56, 920, 464);
    ctx.restore();
  }

  // ---------- 顶栏 ----------
  function drawTitlePaper(ctx, lv) {
    const tp = HUD.titlePaper;
    ctx.save();
    const { x, y, w, h } = tp;
    ctx.shadowColor = 'rgba(31,48,39,.18)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = INK.white;
    rr(ctx, x, y, w, h, 3);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    const badgeG = ctx.createLinearGradient(x, y, x, y + h);
    badgeG.addColorStop(0, INK.tealLight);
    badgeG.addColorStop(1, INK.teal);
    ctx.fillStyle = badgeG;
    rr(ctx, x, y, 58, h, 3);
    ctx.fill();
    ctx.fillRect(x + 50, y, 8, h);

    label(ctx, String(lv.def.id).padStart(2, '0'), x + 29, y + h / 2 + 1, 22, INK.white, 'center', 'middle', true);
    ctx.strokeStyle = '#b4b19c';
    ctx.setLineDash([2, 4]);
    line(ctx, x + 68, y + 4, x + 68, y + h - 4);
    ctx.setLineDash([]);

    const titleText = (I18N && I18N.levelTitle) ? I18N.levelTitle(lv.def.id) : lv.def.title;
    label(ctx, titleText, x + 80, y + h / 2 + 1, 20, INK.outline, 'left', 'middle', true);

    ctx.strokeStyle = 'rgba(116,111,90,.42)';
    ctx.lineWidth = 1;
    rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 3);
    ctx.stroke();

    if (lv.def.id === 3 || lv.def.id === 12) {
      drawDogEar(ctx, x + w, y + h, 12);
    }
    ctx.restore();
  }

  function drawRulerPaper(ctx) {
    const r = HUD.rulerPaper;
    ctx.save();
    ctx.shadowColor = 'rgba(31,48,39,.22)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;
    const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    g.addColorStop(0, '#E9C98A');
    g.addColorStop(1, '#D3A75E');
    ctx.fillStyle = g;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.restore();

    ctx.save();
    woodGrain(ctx, r.x, r.y, r.w, r.h, 3);
    ctx.strokeStyle = '#6E502D';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
    ctx.fillStyle = 'rgba(255,253,246,.34)';
    ctx.fillRect(r.x + 2, r.y + 2, r.w - 4, 8);
    ctx.strokeStyle = '#4A3620';
    ctx.lineWidth = 1.2;
    for (let i = 0; i <= 40; i++) {
      const tx = r.x + 14 + i * 7.6;
      const major = i % 5 === 0;
      const th = major ? 16 : 8;
      line(ctx, tx, r.y + r.h - 1, tx, r.y + r.h - th);
      if (major) label(ctx, String(i / 5), tx, r.y + r.h - 19, 10, '#4A3620', 'center', 'alphabetic', true);
    }
    label(ctx, 'cm', r.x + r.w - 14, r.y + 16, 10, '#6B5030', 'right');
    drawDogEar(ctx, r.x + r.w, r.y + r.h, 10);
    ctx.restore();
  }

  function drawGap(ctx, r, text) {
    const msg = text || ct('cutAway', '此处已被剪走');
    ctx.save();
    ctx.fillStyle = '#D9C8A6';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    // Inner shadow makes it look recessed
    const ig = ctx.createLinearGradient(r.x, r.y, r.x, r.y + 12);
    ig.addColorStop(0, 'rgba(36,28,20,.16)');
    ig.addColorStop(1, 'rgba(36,28,20,0)');
    ctx.fillStyle = ig;
    ctx.fillRect(r.x, r.y, r.w, Math.min(12, r.h));

    ctx.strokeStyle = 'rgba(85,71,53,.55)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(r.x + 4.5, r.y + 4.5, Math.max(0, r.w - 9), Math.max(0, r.h - 9));
    ctx.setLineDash([]);
    label(ctx, msg, r.x + r.w / 2, r.y + r.h / 2 + 1, 13, 'rgba(41,40,33,.54)', 'center', 'middle');
    ctx.restore();
  }

  function drawHeader(ctx, lv) {
    const hg = ctx.createLinearGradient(0, 0, 0, 56);
    hg.addColorStop(0, '#EDE6D4');
    hg.addColorStop(1, '#DFD6BE');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, 960, 56);
    ctx.strokeStyle = INK.headerBorder;
    ctx.lineWidth = 1.5;
    line(ctx, 0, 55.5, 960, 55.5);
    fillGrain(ctx, 0, 0, 960, 56, 0.35);

    if (lv && lv.def.id === 8) {
      const rulerSrc = lv.sources.find(s => s.id === 'ruler');
      if (rulerSrc && rulerSrc.state !== 'origin') drawGap(ctx, HUD.rulerPaper, ct('rulerBorrowed'));
      else drawRulerPaper(ctx);
    } else {
      ctx.strokeStyle = '#979480';
      ctx.lineWidth = 1;
      for (let x = 615; x <= 935; x += 8) {
        const major = (x - 615) % 40 === 0;
        line(ctx, x + 0.5, 38, x + 0.5, 38 - (major ? 13 : 5));
        if (major) {
          label(ctx, String((x - 615) / 40), x + 0.5, 21, 9, '#8b8773', 'center');
        }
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

  // ---------- 立体城镇远景 ----------
  function townBackdrop(ctx, floor, offset, t = 0) {
    ctx.save();
    drawSkyGradient(ctx, '#F9F1DC', '#EFE2C5', floor);

    const sunX = offset ? 810 : 143;
    const sunG = ctx.createRadialGradient(sunX, 124, 12, sunX, 124, 72);
    sunG.addColorStop(0, 'rgba(245,198,108,.65)');
    sunG.addColorStop(1, 'rgba(245,198,108,0)');
    ctx.fillStyle = sunG;
    ctx.beginPath(); ctx.arc(sunX, 124, 72, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#ECC078';
    ctx.beginPath(); ctx.arc(sunX, 124, 32, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(215,170,108,.65)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8 + t * 0.05;
      line(ctx, sunX + Math.cos(a) * 38, 124 + Math.sin(a) * 38, sunX + Math.cos(a) * 45, 124 + Math.sin(a) * 45);
    }

    drawDriftingClouds(ctx, t, 108, 0.62);

    // Layered paper-cut rolling hills (adds rich diorama depth)
    ctx.save();
    ctx.fillStyle = '#E8DFC4';
    ctx.beginPath();
    ctx.moveTo(20, floor);
    for (let hx = 20; hx <= 940; hx += 115) {
      const hy = floor - 115 - Math.sin((hx + offset * 17) * 0.0085) * 34 - Math.cos((hx + offset * 9) * 0.015) * 14;
      ctx.quadraticCurveTo(hx + 58, hy - 18, Math.min(940, hx + 115), hy);
    }
    ctx.lineTo(940, floor);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,253,248,.6)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Gentle distant origami paper birds drifting in the breeze
    ctx.strokeStyle = 'rgba(84,74,56,.34)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    for (let b = 0; b < 3; b++) {
      const bx = 40 + ((190 + b * 270 + offset * 23 + t * (9 + b * 2.5)) % 880);
      const by = 84 + b * 22 + Math.sin(t * 2.4 + b * 2) * 5;
      const flap = Math.sin(t * 5.2 + b * 1.9) * 3.2;
      ctx.beginPath();
      ctx.moveTo(bx - 7, by + flap);
      ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 4, bx + 7, by + flap);
      ctx.stroke();
    }
    ctx.restore();

    // Distant silhouette layer
    ctx.fillStyle = '#E2DCBF';
    for (let i = 0; i < 12; i++) {
      const x = 16 + i * 82, h = 92 + ((i * 37 + offset) % 58);
      ctx.fillRect(x, floor - h, 66, h);
    }

    // Soft atmospheric perspective haze between far & mid layers
    const haze = ctx.createLinearGradient(0, floor - 140, 0, floor);
    haze.addColorStop(0, 'rgba(249,241,220,0)');
    haze.addColorStop(1, 'rgba(249,241,220,0.42)');
    ctx.fillStyle = haze;
    ctx.fillRect(20, floor - 140, 920, 140);

    // Midground layered paper houses
    for (let i = 0; i < 13; i++) {
      const x = 12 + i * 77, h = 68 + ((i * 31 + offset) % 62), y = floor - h;
      ctx.fillStyle = 'rgba(34,26,18,.07)';
      ctx.fillRect(x + 4, y + 3, 72, h);
      const hg = ctx.createLinearGradient(x, y, x, floor);
      hg.addColorStop(0, i % 2 ? '#EAE4CC' : '#DCE1CB');
      hg.addColorStop(1, i % 2 ? '#DAD2B5' : '#CBD1B8');
      ctx.fillStyle = hg;
      ctx.fillRect(x, y, 72, h);
      // Crisp top paper edge on house facade
      ctx.fillStyle = 'rgba(255,253,247,.5)';
      ctx.fillRect(x, y, 72, 2);
      // Pitched paper roof
      ctx.fillStyle = i % 3 === 0 ? '#D6B896' : '#C6CEB7';
      ctx.beginPath();
      ctx.moveTo(x - 4, y);
      ctx.lineTo(x + 36, y - 15 - (i % 3) * 4);
      ctx.lineTo(x + 76, y);
      ctx.closePath();
      ctx.fill();
      // Sunlit windows
      ctx.fillStyle = '#F8F2DF';
      for (let k = 0; k < 4; k++) {
        ctx.fillRect(x + 12 + (k % 2) * 30, y + 14 + Math.floor(k / 2) * 26, 12, 16);
      }
    }

    // Subtle ground mist to make foreground interactive props pop
    const fgMist = ctx.createLinearGradient(0, floor - 36, 0, floor);
    fgMist.addColorStop(0, 'rgba(247,239,224,0)');
    fgMist.addColorStop(1, 'rgba(247,239,224,0.34)');
    ctx.fillStyle = fgMist;
    ctx.fillRect(20, floor - 36, 920, 36);
    ctx.restore();
  }

  // ---------- 统一纸艺氛围光影 + 棉纸肌理后处理（剧场景深感） ----------
  function drawAtmosphere(ctx, lv, t = 0) {
    if (!lv) return;
    const theme = lv.def.theme || 'day';
    ctx.save();

    // 1. Theme-specific cinematic lighting overlays
    if (theme === 'day') {
      // Warm sunlit diagonal shafts from top-left
      const beam = ctx.createLinearGradient(60, 56, 520, 440);
      beam.addColorStop(0, 'rgba(255,244,202,0.16)');
      beam.addColorStop(0.55, 'rgba(255,244,202,0.04)');
      beam.addColorStop(1, 'rgba(255,244,202,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(20, 56); ctx.lineTo(390, 56);
      ctx.lineTo(640, 520); ctx.lineTo(140, 520);
      ctx.closePath();
      ctx.fill();
    } else if (theme === 'dusk') {
      // Golden-hour amber wash
      const dusk = ctx.createLinearGradient(0, 56, 0, 420);
      dusk.addColorStop(0, 'rgba(235,152,86,0.16)');
      dusk.addColorStop(0.55, 'rgba(242,188,116,0.07)');
      dusk.addColorStop(1, 'rgba(92,58,42,0.06)');
      ctx.fillStyle = dusk;
      ctx.fillRect(20, 56, 920, 464);
    } else if (theme === 'rain') {
      // Cool slate overcast depth
      const cool = ctx.createLinearGradient(0, 56, 0, 520);
      cool.addColorStop(0, 'rgba(58,86,112,0.10)');
      cool.addColorStop(1, 'rgba(38,56,74,0.06)');
      ctx.fillStyle = cool;
      ctx.fillRect(20, 56, 920, 464);
    } else if (theme === 'workshop') {
      // Warm overhead desk-lamp cone
      const lampCone = ctx.createRadialGradient(480, 62, 24, 480, 260, 440);
      lampCone.addColorStop(0, 'rgba(255,245,212,0.16)');
      lampCone.addColorStop(0.7, 'rgba(255,245,212,0.02)');
      lampCone.addColorStop(1, 'rgba(36,28,18,0.10)');
      ctx.fillStyle = lampCone;
      ctx.fillRect(20, 56, 920, 464);
    } else if (theme === 'gallery') {
      // Soft twin museum gallery spotlight beams
      [126, 286].forEach((sx, idx) => {
        const g = ctx.createRadialGradient(sx, 78, 8, sx, 220, 170);
        g.addColorStop(0, 'rgba(255,242,202,' + (0.14 + Math.sin(t * 0.8 + idx) * 0.02).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(255,242,202,0)');
        ctx.fillStyle = g;
        ctx.fillRect(20, 56, 920, 464);
      });
    } else if (theme === 'starlight') {
      // Subtle warm golden shimmer along the left/right cliff edges
      const rim = ctx.createRadialGradient(480, 280, 140, 480, 280, 520);
      rim.addColorStop(0, 'rgba(255,232,164,0)');
      rim.addColorStop(1, 'rgba(12,24,30,0.18)');
      ctx.fillStyle = rim;
      ctx.fillRect(20, 56, 920, 464);
    }

    // 2. Unified cotton watercolor paper grain overlay (binds all art into tactile paper!)
    fillGrain(ctx, 20, 56, 920, 464, theme === 'night' || theme === 'starlight' ? 0.16 : 0.28);

    // 3. Recessed shadowbox inner border vignette
    const isDark = theme === 'night' || theme === 'gallery' || theme === 'starlight';
    const topSh = ctx.createLinearGradient(0, 56, 0, 76);
    topSh.addColorStop(0, isDark ? 'rgba(8,14,22,0.28)' : 'rgba(54,40,22,0.14)');
    topSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topSh;
    ctx.fillRect(20, 56, 920, 20);

    const botSh = ctx.createLinearGradient(0, 502, 0, 520);
    botSh.addColorStop(0, 'rgba(0,0,0,0)');
    botSh.addColorStop(1, isDark ? 'rgba(8,14,22,0.24)' : 'rgba(54,40,22,0.10)');
    ctx.fillStyle = botSh;
    ctx.fillRect(20, 502, 920, 18);

    const leftSh = ctx.createLinearGradient(20, 0, 38, 0);
    leftSh.addColorStop(0, isDark ? 'rgba(8,14,22,0.22)' : 'rgba(54,40,22,0.10)');
    leftSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = leftSh;
    ctx.fillRect(20, 56, 18, 464);

    const rightSh = ctx.createLinearGradient(922, 0, 940, 0);
    rightSh.addColorStop(0, 'rgba(0,0,0,0)');
    rightSh.addColorStop(1, isDark ? 'rgba(8,14,22,0.22)' : 'rgba(54,40,22,0.10)');
    ctx.fillStyle = rightSh;
    ctx.fillRect(922, 56, 18, 464);

    ctx.restore();
  }

  // ---------- 第一关：过马路 ----------
  function drawVan(ctx) {
    ctx.save();
    // Ground contact shadow
    ctx.fillStyle = 'rgba(36,28,20,.16)';
    ctx.beginPath(); ctx.ellipse(146, 336, 98, 10, 0, 0, Math.PI * 2); ctx.fill();

    // 2.5D roof overhang & body
    extrudeRight(ctx, 48, 212, 192, 96, 7, 5, INK.tealDark);
    paperPanel(ctx, 48, 208, 192, 102, INK.tealLight, INK.teal, 14, true);

    // Chrome trim & roof rack
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    line(ctx, 74, 204, 214, 204);
    line(ctx, 90, 204, 90, 208);
    line(ctx, 196, 204, 196, 208);

    // Zebra figurehead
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
    ctx.beginPath(); ctx.ellipse(46, 214, 13, 8.5, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = INK.outline;
    ctx.beginPath(); ctx.arc(42, 212, 1.8, 0, Math.PI * 2); ctx.fill();

    // Crisp zebra stripes decal panel (Source R(76, 230, 104, 50))
    ctx.save();
    ctx.shadowColor = 'rgba(36,28,20,.14)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = INK.white;
    ctx.beginPath(); ctx.ellipse(154, 256, 78, 36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath(); ctx.ellipse(154, 256, 78, 36, 0, 0, Math.PI * 2); ctx.clip();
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
    ctx.beginPath(); ctx.ellipse(154, 256, 78, 36, 0, 0, Math.PI * 2); ctx.stroke();

    // Cabin windshield with diagonal shine
    const wg = ctx.createLinearGradient(196, 216, 228, 244);
    wg.addColorStop(0, '#EFF8F6');
    wg.addColorStop(1, '#BCD6D2');
    ctx.fillStyle = wg;
    rr(ctx, 196, 216, 34, 28, 5); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.75)';
    ctx.lineWidth = 2;
    line(ctx, 202, 222, 212, 238);

    // Headlight & warm belt stripe
    ctx.fillStyle = INK.goldBright;
    rr(ctx, 234, 272, 8, 12, 2); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = INK.ochreLight;
    ctx.fillRect(58, 286, 128, 5);

    // Shaded tires with hubcaps
    [96, 196].forEach(x => {
      ctx.fillStyle = '#1E201C';
      ctx.beginPath(); ctx.arc(x, 316, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#D7CEB7';
      ctx.beginPath(); ctx.arc(x, 316, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = INK.slate;
      ctx.beginPath(); ctx.arc(x, 316, 3, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function drawTree(ctx, t = 0) {
    ctx.save();
    // Ground shadow
    ctx.fillStyle = 'rgba(36,28,20,.14)';
    ctx.beginPath(); ctx.ellipse(279, 381, 40, 7, 0, 0, Math.PI * 2); ctx.fill();

    // Sculpted bark trunk (Source R(262, 232, 34, 128))
    const tg = ctx.createLinearGradient(264, 0, 294, 0);
    tg.addColorStop(0, INK.clayLight);
    tg.addColorStop(0.6, INK.clay);
    tg.addColorStop(1, INK.clayDark);
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(268, 380); ctx.lineTo(266, 206); ctx.lineTo(292, 206); ctx.lineTo(290, 380);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    // Bark texture
    ctx.strokeStyle = 'rgba(58,34,20,.28)'; ctx.lineWidth = 1.2;
    line(ctx, 275, 256, 274, 318);
    line(ctx, 283, 282, 284, 354);
    // Branches
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 3;
    line(ctx, 279, 246, 256, 222);
    line(ctx, 283, 268, 304, 248);

    // Multi-layered swaying paper foliage
    const sway = Math.sin(t * 1.4) * 1.8;
    ctx.save();
    ctx.translate(sway, 0);
    ctx.shadowColor = 'rgba(26,48,44,.22)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = INK.tealDark;
    blob(ctx, [[288, 155, 53], [248, 182, 35], [328, 174, 37], [302, 120, 35]]);
    ctx.restore();

    ctx.save();
    ctx.translate(sway, 0);
    ctx.fillStyle = INK.teal;
    blob(ctx, [[282, 148, 50], [246, 176, 32], [322, 168, 34], [296, 114, 32]]);
    ctx.fillStyle = 'rgba(116,194,182,.35)';
    blob(ctx, [[274, 134, 34], [294, 108, 22], [312, 156, 20]]);

    // Background small apples
    ctx.fillStyle = '#9D3B32';
    [[240, 154], [320, 152], [312, 192], [258, 198]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 6.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.32)';
      ctx.beginPath(); ctx.arc(x - 2, y - 2, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9D3B32';
    });

    // Hero glossy 3D apple (Source R(268, 116, 34, 34))
    ctx.save();
    ctx.shadowColor = 'rgba(202,73,60,.45)';
    ctx.shadowBlur = 11;
    glossSphere(ctx, 285, 133, 15.5, '#F48A7E', INK.apple, INK.appleDark);
    ctx.restore();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(285, 133, 15.5, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 2.2;
    line(ctx, 285, 118, 287, 108);
    ctx.fillStyle = '#4EB088';
    ctx.beginPath(); ctx.ellipse(295, 109, 7.5, 3.8, -0.45, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function lamp(ctx, x, y, color, alpha) {
    if (alpha > 0.38) {
      const g = ctx.createRadialGradient(x, y, 2, x, y, 30);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(255,253,246,0)');
      ctx.save();
      ctx.globalAlpha = 0.42 * alpha;
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0.14, alpha);
    glossSphere(ctx, x, y, 10.5, '#FFF8EA', color, INK.outline);
    ctx.restore();
    // Metallic hood visor
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 11, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  }

  function drawLight(ctx, lv) {
    const hasApple = lv && lv.cut && lv.cut.apple != null;
    const sig = lv && lv.cut && lv.cut.cross != null;
    const p = hasApple ? lv.cut.apple : 0;
    ctx.fillStyle = 'rgba(36,28,20,.14)';
    ctx.beginPath(); ctx.ellipse(616, 381, 20, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK.slateDark;
    ctx.fillRect(612, 206, 8, 172);
    paperPanel(ctx, 600, 372, 32, 10, INK.slateLight, INK.slateDark, 3, false);

    extrudeRight(ctx, 590, 118, 52, 88, 6, 4, INK.slateDark);
    paperPanel(ctx, 590, 114, 52, 96, INK.slateLight, INK.slate, 12, true);
    lamp(ctx, 616, 134, INK.apple, hasApple ? 0.2 : (sig ? 0.96 : 0.2));
    lamp(ctx, 616, 161, INK.ochre, 0.18);
    lamp(ctx, 616, 188, INK.tealLight, hasApple ? 1 - p : (sig ? 0.12 : 1));
    ctx.fillStyle = 'rgba(255,253,246,.22)';
    ctx.fillRect(594, 122, 4, 80);
  }

  function drawBakery(ctx, t = 0) {
    ctx.save();
    // 2.5D Side Wall
    extrudeRight(ctx, 670, 176, 220, 204, 12, 6, '#D8C7A6');
    paperPanel(ctx, 670, 176, 220, 204, '#F7EBCE', '#EAD7B4', 3, true);
    paperPanel(ctx, 662, 154, 236, 24, INK.clayLight, INK.clay, 3, true);

    // Scalloped 3D fabric awning
    for (let i = 0; i < 7; i++) {
      const x = 674 + i * 30;
      ctx.fillStyle = 'rgba(36,28,20,.12)';
      ctx.beginPath();
      ctx.moveTo(x + 8, 196); ctx.lineTo(x + 38, 196);
      ctx.lineTo(x + 32, 219); ctx.arc(x + 17, 219, 15, 0, Math.PI);
      ctx.closePath(); ctx.fill();

      ctx.fillStyle = i % 2 ? '#FAF0D2' : '#C2563C';
      ctx.beginPath();
      ctx.moveTo(x + 6, 192); ctx.lineTo(x + 36, 192);
      ctx.lineTo(x + 30, 215); ctx.arc(x + 15, 215, 15, 0, Math.PI);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(41,40,33,.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Wooden door with brass knob & warm glass
    paperPanel(ctx, 700, 300, 84, 80, INK.clayLight, INK.clayDark, 5, false);
    const dg = ctx.createLinearGradient(712, 316, 712, 350);
    dg.addColorStop(0, '#FBE6B2');
    dg.addColorStop(1, '#E5B567');
    ctx.fillStyle = dg;
    ctx.fillRect(712, 316, 58, 34);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.6;
    ctx.strokeRect(712, 316, 58, 34);
    glossSphere(ctx, 772, 344, 3.8, '#FFF5C4', INK.gold, INK.ochreDark);

    // Warm lit pastry display window
    const winG = ctx.createLinearGradient(814, 254, 814, 314);
    winG.addColorStop(0, '#FFF1C7');
    winG.addColorStop(1, '#E8BE72');
    ctx.fillStyle = winG;
    ctx.fillRect(814, 254, 56, 58);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    ctx.strokeRect(814, 254, 56, 58);
    // Warm bread steam
    ctx.strokeStyle = 'rgba(255,253,246,.7)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 2; i++) {
      const sx = 830 + i * 22;
      const sway = Math.sin(t * 2.5 + i) * 2.5;
      line(ctx, sx, 280, sx + sway, 265);
    }

    // Shop plaque
    paperPanel(ctx, 710, 236, 120, 34, INK.white, '#F5ECD8', 4, true);
    label(ctx, ct('bakery'), 770, 254, 15, INK.outline, 'center', 'middle', true);

    // Display tray & croissants
    ctx.fillStyle = '#894B35';
    ctx.fillRect(810, 306, 64, 7);
    for (let i = 0; i < 2; i++) {
      const x = 829 + 22 * i;
      ctx.fillStyle = '#D99E4E';
      ctx.beginPath(); ctx.ellipse(x, 294, 7.5, 13.5, 0.35, 0, 2 * Math.PI); ctx.fill();
      ctx.strokeStyle = '#7A4C1E'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.strokeStyle = '#FDE3A7';
      for (let j = 0; j < 3; j++) line(ctx, x - 3, 288 + 4 * j, x + 3, 290 + 4 * j);
    }
    ctx.restore();
  }

  const SPECK = [];
  (function () {
    for (let i = 0; i < 75; i++) {
      const r = U.mulberry32(900 + i);
      SPECK.push([370 + r() * 188, 78 + r() * 418]);
    }
  })();

  function drawL1(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    townBackdrop(ctx, 380, 0, t);

    // Sidewalk with paving stones
    const sw = ctx.createLinearGradient(0, 380, 0, 520);
    sw.addColorStop(0, '#EFE2C5');
    sw.addColorStop(1, '#DFCEAA');
    ctx.fillStyle = sw;
    ctx.fillRect(20, 380, 920, 140);
    ctx.strokeStyle = 'rgba(76,57,37,.24)';
    ctx.lineWidth = 2;
    line(ctx, 20, 380, 940, 380);
    ctx.strokeStyle = 'rgba(76,57,37,.11)';
    ctx.lineWidth = 1;
    for (let x = 44; x < 940; x += 56) {
      line(ctx, x, 382, x - 8, 520);
    }

    // Asphalt road with depth
    const rg = ctx.createLinearGradient(366, 0, 562, 0);
    rg.addColorStop(0, '#3D4E56');
    rg.addColorStop(0.5, '#4A5D66');
    rg.addColorStop(1, '#3B4B53');
    ctx.fillStyle = rg;
    ctx.fillRect(366, 72, 196, 448);
    objs.push({ kind: 'road', rect: { x: 366, y: 72, w: 196, h: 428 } });
    ctx.fillStyle = 'rgba(255,253,246,.12)';
    SPECK.forEach(([x, y]) => ctx.fillRect(x, y, 2, 2));

    ctx.fillStyle = 'rgba(255,253,246,.3)';
    for (let y = 88; y < 500; y += 44) ctx.fillRect(462, y, 4, 22);
    ctx.fillStyle = 'rgba(255,253,246,.52)';
    ctx.fillRect(374, 330, 180, 4);
    ctx.fillRect(374, 404, 180, 4);

    // Beveled stone curbs
    paperPanel(ctx, 354, 72, 12, 448, INK.clayLight, INK.clayDark, 1, false);
    paperPanel(ctx, 562, 72, 12, 448, INK.clayLight, INK.clayDark, 1, false);

    objs.push({ kind: 'van', rect: { x: 48, y: 208, w: 192, h: 102 } });
    drawVan(ctx);

    objs.push({ kind: 'tree', rect: { x: 224, y: 72, w: 116, h: 130 } });
    drawTree(ctx, t);

    objs.push({ kind: 'light', rect: { x: 585, y: 108, w: 62, h: 194 } });
    drawLight(ctx, lv);

    objs.push({ kind: 'bakery', rect: { x: 664, y: 156, w: 232, h: 224 } });
    drawBakery(ctx, t);

    drawCars(ctx, lv);
    drawAmbientDust(ctx, t, 'day');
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

      // Car shadow
      ctx.fillStyle = 'rgba(20,24,28,.28)';
      rr(ctx, -18, -29, 42, 66, 10); ctx.fill();

      const cg = ctx.createLinearGradient(-21, -33, 21, 33);
      if (car.lane === 0) { cg.addColorStop(0, INK.ochreLight); cg.addColorStop(1, INK.ochreDark); }
      else { cg.addColorStop(0, INK.tealLight); cg.addColorStop(1, INK.tealDark); }
      ctx.fillStyle = cg;
      rr(ctx, -21, -33, 42, 66, 10);
      ctx.fill();
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Rear/Front windshields
      ctx.fillStyle = 'rgba(235,248,246,.88)';
      ctx.beginPath();
      ctx.moveTo(-13, -24); ctx.lineTo(13, -24); ctx.lineTo(9, -12); ctx.lineTo(-9, -12);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.4; ctx.stroke();

      // Roof highlight
      ctx.fillStyle = 'rgba(255,253,246,.22)';
      rr(ctx, -13, -10, 26, 26, 4); ctx.fill();

      // Headlights
      ctx.fillStyle = '#FFF5C2';
      ctx.fillRect(-15, 27, 8, 4);
      ctx.fillRect(7, 27, 8, 4);

      // Brake lights glow bright red when braking/stopped!
      if (car.braking || car.stopped) {
        ctx.save();
        ctx.shadowColor = '#FF4D3D';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#FF5A4E';
        ctx.fillRect(-15, -32, 8, 4);
        ctx.fillRect(7, -32, 8, 4);
        ctx.restore();
      }
      ctx.restore();
    });
  }

  // ---------- 第二关：够不着的二楼 ----------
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
    const wob = Math.sin(t * 2.1) * 2.2;
    const paths = [];
    for (let i = 0; i < 3; i++) {
      const x = 102 + i * 16;
      paths.push([
        [x, 258],
        [x + 10 + wob, 238],
        [x - 10 + wob, 220],
        [x + 2 + wob, 197]
      ]);
    }
    ctx.strokeStyle = 'rgba(70,84,106,.24)';
    ctx.lineWidth = 10;
    paths.forEach(p => {
      ctx.beginPath();
      ctx.moveTo(p[0][0], p[0][1]);
      ctx.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]);
      ctx.stroke();
    });
    ctx.strokeStyle = 'rgba(255,253,247,.98)';
    ctx.lineWidth = 5.5;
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
    townBackdrop(ctx, 428, 64, t);

    // Contrasting dusk-blue window shutter behind tea steam
    ctx.save();
    paperPanel(ctx, 74, 174, 84, 90, '#5A7078', '#42555D', 5, true);
    ctx.strokeStyle = 'rgba(255,253,246,0.55)';
    ctx.lineWidth = 2;
    line(ctx, 116, 176, 116, 262);
    line(ctx, 76, 219, 156, 219);
    ctx.restore();

    // Sidewalk
    const sw = ctx.createLinearGradient(0, 428, 0, 520);
    sw.addColorStop(0, '#EFE2C5');
    sw.addColorStop(1, '#DECBA6');
    ctx.fillStyle = sw;
    ctx.fillRect(20, 428, 920, 92);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    ctx.lineWidth = 2;
    line(ctx, 20, 428, 940, 428);

    // 2.5D Brick Building Wall
    objs.push({ kind: 'wall', rect: { x: 528, y: 226, w: 184, h: 202 } });
    extrudeRight(ctx, 528, 226, 184, 202, 12, 6, INK.clayDark);
    paperPanel(ctx, 528, 226, 184, 202, INK.clayLight, INK.clay, 2, true);
    ctx.strokeStyle = 'rgba(54,28,16,.24)';
    ctx.lineWidth = 1;
    for (let y = 248; y < 406; y += 22) line(ctx, 528, y, 712, y);
    for (let y = 226; y < 406; y += 22) {
      const off = (Math.floor(y / 22) % 2) ? 22 : 0;
      for (let x = 528 + off; x < 712; x += 44) line(ctx, x, y, x, y + 22);
    }
    paperPanel(ctx, 528, 404, 184, 24, INK.slateLight, INK.slateDark, 1, false);

    // Balcony cast shadow on bricks
    ctx.fillStyle = 'rgba(36,28,20,.18)';
    ctx.fillRect(528, 226, 184, 14);

    // Sunlit window with diagonal sheen
    const winG = ctx.createLinearGradient(566, 262, 674, 336);
    winG.addColorStop(0, '#617C87');
    winG.addColorStop(1, '#3B4F57');
    ctx.fillStyle = winG;
    ctx.fillRect(566, 262, 108, 74);
    ctx.strokeStyle = INK.white;
    ctx.lineWidth = 5;
    ctx.strokeRect(566, 262, 108, 74);
    ctx.strokeStyle = 'rgba(255,253,246,.32)';
    ctx.lineWidth = 6;
    line(ctx, 580, 326, 622, 272);
    ctx.strokeStyle = 'rgba(255,253,246,.7)';
    ctx.lineWidth = 2;
    line(ctx, 620, 262, 620, 336);
    line(ctx, 566, 299, 674, 299);

    // Balcony slab & wrought-iron rails
    objs.push({ kind: 'balcony', rect: { x: 504, y: 172, w: 222, h: 54 } });
    paperPanel(ctx, 504, 208, 222, 18, INK.slateLight, INK.slateDark, 3, true);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 3;
    line(ctx, 506, 208, 506, 172);
    line(ctx, 724, 208, 724, 172);
    line(ctx, 506, 176, 724, 176);
    ctx.lineWidth = 2;
    for (let x = 530; x < 724; x += 28) line(ctx, x, 176, x, 208);

    // Gleaming Balcony Key
    const keyCut = lv.sources && lv.sources.some(s => s.id === 'balcony_key' && s.state !== 'origin');
    const keyTaken = keyCut || (lv.walker && lv.walker.y <= 210 && lv.walker.x > 676);
    if (keyCut) {
      ctx.save();
      ctx.strokeStyle = 'rgba(85,71,53,.55)';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(674, 174, 38, 30);
      ctx.setLineDash([]);
      label(ctx, ct('keyCut'), 693, 193, 10, 'rgba(41,40,33,.5)', 'center');
      ctx.restore();
    } else if (!keyTaken) {
      objs.push({ kind: 'key', rect: { x: 678, y: 176, w: 32, h: 26 } });
      ctx.save();
      const gleam = 0.55 + 0.45 * Math.sin(t * 4);
      ctx.shadowColor = 'rgba(227,180,72,' + gleam.toFixed(2) + ')';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = INK.apple;
      ctx.lineWidth = 2;
      line(ctx, 684, 177, 684, 186);
      ctx.fillStyle = INK.gold;
      ctx.beginPath(); ctx.arc(684, 192, 6.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = INK.gold;
      ctx.fillRect(690, 189.5, 18, 5);
      ctx.strokeRect(690, 189.5, 18, 5);
      ctx.fillRect(700, 194.5, 4, 6);
      ctx.fillRect(706, 194.5, 4, 6);
      ctx.restore();
    }

    // Café Wood Table
    objs.push({ kind: 'table', rect: { x: 66, y: 306, w: 252, h: 122 } });
    ctx.fillStyle = 'rgba(36,28,20,.12)';
    ctx.beginPath(); ctx.ellipse(192, 429, 128, 7, 0, 0, Math.PI * 2); ctx.fill();
    paperPanel(ctx, 82, 322, 13, 106, INK.clay, INK.clayDark, 2, false);
    paperPanel(ctx, 290, 322, 13, 106, INK.clay, INK.clayDark, 2, false);
    paperPanel(ctx, 66, 306, 252, 17, '#D8A377', '#BA7B4E', 3, true);
    woodGrain(ctx, 68, 307, 248, 14, 2);

    // Ceramic Teacup
    objs.push({ kind: 'teaCup', rect: { x: 84, y: 264, w: 64, h: 44 } });
    ctx.fillStyle = INK.white;
    ctx.beginPath(); ctx.ellipse(116, 306, 32, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.6; ctx.stroke();
    const cupG = ctx.createLinearGradient(92, 268, 140, 268);
    cupG.addColorStop(0, INK.ochreLight);
    cupG.addColorStop(0.65, INK.ochre);
    cupG.addColorStop(1, INK.ochreDark);
    ctx.fillStyle = cupG;
    ctx.beginPath();
    ctx.moveTo(92, 268); ctx.lineTo(140, 268); ctx.lineTo(134, 302); ctx.lineTo(98, 302);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(141, 284, 11, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.fillStyle = INK.white;
    ctx.beginPath(); ctx.ellipse(116, 268, 24, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#9D6234';
    ctx.beginPath(); ctx.ellipse(116, 268, 19, 3.4, 0, 0, Math.PI * 2); ctx.fill();

    objs.push({ kind: 'steam', rect: { x: 90, y: 194, w: 52, h: 66 } });
    drawSteam(ctx, t);

    // Crisp Folded Newspaper + Barcode
    objs.push({ kind: 'newspaper', rect: { x: 166, y: 256, w: 136, h: 50 } });
    paperPanel(ctx, 166, 256, 136, 50, INK.white, '#EFE8D5', 2, true);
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
    drawAmbientDust(ctx, t, 'day');
  }

  // ---------- 第三关：这关没有路 ----------
  function drawSign(ctx) {
    paperPanel(ctx, 150, 296, 10, 70, '#AD8458', '#835E3A', 1, false);
    paperPanel(ctx, 266, 296, 10, 70, '#AD8458', '#835E3A', 1, false);

    extrudeRight(ctx, 122, 228, 172, 76, 6, 4, INK.ochreDark);
    paperPanel(ctx, 122, 228, 172, 76, INK.ochreLight, INK.ochre, 5, true);
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = 'rgba(41,40,33,.65)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(132, 238, 152, 56);
    ctx.setLineDash([]);
    label(ctx, ct('construction'), 208, 264, 23, INK.outline, 'center', 'alphabetic', true);
    label(ctx, ct('detour'), 208, 287, 14, 'rgba(41,40,33,.72)', 'center');
  }

  function drawFlag(ctx, t = 0) {
    ctx.fillStyle = INK.outline;
    ctx.fillRect(721, 258, 4.5, 108);
    glossSphere(ctx, 723, 256, 4.5, '#FFF5C2', INK.gold, INK.ochreDark);
    const wave = Math.sin(t * 4.2) * 3.5;
    ctx.fillStyle = INK.apple;
    ctx.beginPath();
    ctx.moveTo(725, 262);
    ctx.quadraticCurveTo(750, 266 + wave, 776, 282 + wave * 0.6);
    ctx.quadraticCurveTo(750, 294 + wave * 0.5, 725, 302);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = INK.white;
    ctx.beginPath(); ctx.arc(736, 282, 3.2, 0, Math.PI * 2); ctx.fill();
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
    paperPanel(ctx, r.x, r.y, r.w, r.h, INK.white, '#F5ECD8', 3, true);
    tape(ctx, r.x + r.w / 2 - 26, r.y - 8, 52, 16, -2);
    drawDogEar(ctx, r.x + r.w, r.y + r.h, 11);

    const hText = (I18N && I18N.levelHint) ? I18N.levelHint(lv.def.id, false) : lv.def.hintText;
    ctx.fillStyle = INK.outline;
    ctx.font = '13.5px ' + FONT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    wrapText(ctx, hText, r.x + 14, r.y + 20, r.w - 58, 20);

    if (lv.notePulse > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, lv.notePulse) * 0.85;
      ctx.strokeStyle = INK.teal;
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
      ctx.restore();
    }
    label(ctx, ct('hintTag'), r.x + 14, r.y + 88, 11, 'rgba(41,40,33,.4)');
  }

  function drawL3(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    drawSkyGradient(ctx, '#F5E7CE', '#EEDBBE', 366);
    drawDriftingClouds(ctx, t, 118, 0.55);

    // Layered paper-cut mountain ridges with cast shadows
    ['#DFD5BB', '#CBD2B8', '#AFC2A9'].forEach((color, i) => {
      ctx.save();
      ctx.shadowColor = 'rgba(36,48,38,.12)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = -2;
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.moveTo(20, 366);
      for (let j = 0; j <= 20; j++) {
        ctx.lineTo(20 + 46 * j, 218 + i * 38 + 19 * Math.sin(j * 0.83 + i * 2) + (j % 2) * 5);
      }
      ctx.lineTo(940, 366); ctx.closePath(); ctx.fill();
      ctx.restore();
    });

    // Deep Chasm River
    const g = ctx.createLinearGradient(0, 366, 0, 520);
    g.addColorStop(0, '#445C69');
    g.addColorStop(1, '#222F3D');
    ctx.fillStyle = g;
    ctx.fillRect(352, 366, 286, 154);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,253,246,.16)';
    ctx.lineWidth = 1.6;
    for (let y = 388; y < 516; y += 22) {
      ctx.beginPath();
      ctx.moveTo(352, y);
      for (let x = 352; x <= 638; x += 36) {
        ctx.lineTo(x, y + Math.sin((x + y) * 0.05 + t * 1.6) * 3);
      }
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,.26)';
    ctx.fillRect(352, 366, 12, 154);
    ctx.fillRect(626, 366, 12, 154);

    // Left & Right Layered Cliffs
    ctx.fillStyle = '#E6D6B3';
    ctx.fillRect(20, 366, 332, 154);
    objs.push({ kind: 'bank', rect: { x: 20, y: 366, w: 332, h: 146 } });
    ctx.fillStyle = '#D2BE93';
    ctx.fillRect(20, 366, 332, 12);
    ctx.strokeStyle = 'rgba(76,57,37,.24)';
    ctx.lineWidth = 2;
    line(ctx, 20, 366, 352, 366);
    ctx.strokeStyle = 'rgba(76,57,37,.14)';
    ctx.lineWidth = 1.4;
    for (let y = 398; y < 518; y += 26) line(ctx, 20, y, 340, y);
    ctx.fillStyle = INK.clay;
    ctx.beginPath();
    ctx.moveTo(300, 366); ctx.lineTo(352, 366); ctx.lineTo(352, 422); ctx.lineTo(318, 412);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#E6D6B3';
    ctx.fillRect(638, 366, 302, 154);
    objs.push({ kind: 'bank', rect: { x: 638, y: 366, w: 302, h: 146 } });
    ctx.fillStyle = '#D2BE93';
    ctx.fillRect(638, 366, 302, 12);
    ctx.strokeStyle = 'rgba(76,57,37,.24)';
    line(ctx, 638, 366, 940, 366);
    ctx.strokeStyle = 'rgba(76,57,37,.14)';
    for (let y = 398; y < 518; y += 26) line(ctx, 650, y, 940, y);

    objs.push({ kind: 'chasm', rect: { x: 352, y: 320, w: 286, h: 192 } });
    objs.push({ kind: 'sign', rect: { x: 122, y: 228, w: 172, h: 138 } });
    drawSign(ctx);

    objs.push({ kind: 'flag', rect: { x: 718, y: 256, w: 58, h: 110 } });
    drawFlag(ctx, t);

    drawNote(ctx, lv);
    drawAmbientDust(ctx, t, 'dusk');
  }

  // ---------- 手工毛边贴纸 ----------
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
      const nx = (b[1] - a[1]) / len;
      const ny = -(b[0] - a[0]) / len;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const px = a[0] + (b[0] - a[0]) * t;
        const py = a[1] + (b[1] - a[1]) * t;
        const off = (rnd() * 2 - 1) * 1.6;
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
    const popScale = s.birthT != null && s.birthT < 0.2
      ? U.lerp(1.18, 1, U.easeOutBack(s.birthT / 0.2))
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
    const inset = 2.6;
    ctx.drawImage(s.bmp, -r.w / 2 + inset, -r.h / 2 + inset, r.w - inset * 2, r.h - inset * 2);
    ctx.restore();

    // Decorative corner tape on collage stickers
    if (s.withTape) {
      tape(ctx, -18, -dh / 2 - 7, 36, 11, -5 + ((s.seed || 0) % 10));
    }
    ctx.restore();
  }

  function drawStickers(ctx, lv) {
    lv.stickers.forEach(s => drawSticker(ctx, s));
  }

  // ---------- 机关动画 ----------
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
    ctx.shadowColor = 'rgba(220,76,62,.8)';
    ctx.shadowBlur = 18;
    glossSphere(ctx, x, y + 2, r, '#FF9E92', INK.apple, INK.appleDark);
    ctx.restore();
    ctx.strokeStyle = '#4a3a28';
    ctx.lineWidth = 2;
    line(ctx, x, y - r + 2, x + 1, y - r - 6);
    ctx.fillStyle = '#4EB088';
    ctx.beginPath(); ctx.ellipse(x + 8, y - r - 7, 6, 3, -0.5, 0, Math.PI * 2); ctx.fill();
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
        const cr = (i === 1 || i === 3) ? hh * 0.64 : hh * 0.48;
        ctx.moveTo(cx + cr, cy);
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      }
      ctx.rect(x, cy, w, bottom - cy);
    };

    ctx.save();
    ctx.fillStyle = 'rgba(70,84,106,.24)';
    ctx.save(); ctx.translate(0, 4); sil(); ctx.fill(); ctx.restore();

    ctx.save();
    sil();
    const cg = ctx.createLinearGradient(0, topY, 0, bottom);
    cg.addColorStop(0, '#FFFFFF');
    cg.addColorStop(1, '#E8EEF0');
    ctx.fillStyle = cg;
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
    ctx.shadowColor = 'rgba(42,33,25,.24)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetX = 4;
    ctx.fillStyle = INK.slateDark;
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
      ctx.fillStyle = i % 2 ? INK.outline : '#434139';
      ctx.fillRect(x + 5, ry, rw, 4.5);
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
        for (let i = 0; i < 6; i++) ctx.fillRect(372, 357 + i * 8, 184, 4.5);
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
          ctx.fillStyle = 'rgba(36,28,20,.2)';
          ctx.fillRect(360, 250, 208, 12);
          paperPanel(ctx, 360, 236, 208, 16, INK.clayLight, INK.clayDark, 2, true);
          woodGrain(ctx, 362, 238, 204, 12, 2);
          ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
          line(ctx, 360, 222, 568, 222);
          for (let rx = 364; rx <= 564; rx += 32) line(ctx, rx, 222, rx, 236);
          ctx.fillStyle = INK.clay;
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
        if (cut.ladderFly < 1 && lv.cutScrap) morph(ctx, lv.cutScrap, { x: 474, y: 208, w: 28, h: 220 }, cut.ladderFly, 1);
        else drawLadder(ctx);
      }
      if (cut.keyFetch != null && !cut.keyPicked) {
        const kd = cut.keyDropPos || { x: 260, y: 416 };
        if (cut.keyFetch < 1 && lv.cutScrap) {
          morph(ctx, lv.cutScrap, { x: kd.x - 18, y: kd.y - 14, w: 36, h: 26 }, cut.keyFetch, 1);
        } else {
          ctx.save();
          ctx.translate(kd.x, kd.y);
          ctx.shadowColor = 'rgba(227,180,72,.5)';
          ctx.shadowBlur = 10;
          ctx.fillStyle = INK.gold;
          ctx.strokeStyle = INK.outline;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(-9, 0, 6.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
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
        const target = { x: 344, y: 366, w: 302, h: 18 };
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
          ctx.shadowColor = 'rgba(42,33,25,.3)';
          ctx.shadowBlur = 8;
          ctx.shadowOffsetY = 4;
          ctx.fillStyle = INK.white;
          ctx.fillRect(342, 364, 306, 22);
          ctx.restore();
          ctx.drawImage(lv.cutScrap.bmp, target.x, target.y, target.w, target.h);
          ctx.strokeStyle = INK.outline;
          ctx.lineWidth = 1.6;
          ctx.strokeRect(target.x + 0.5, target.y + 0.5, target.w - 1, target.h - 1);
          tape(ctx, 336, 368, 28, 11, -14);
          tape(ctx, 626, 368, 28, 11, 14);
        }
      }
      return;
    }

    getExtra()?.drawMechanisms(ctx, lv, t);
  }

  // ---------- 精致立体纸偶主角 ----------
  function drawWalkerGap(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(220,205,176,.75)';
    ctx.strokeStyle = 'rgba(85,71,53,.55)';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.5;
    rr(ctx, -16, -48, 32, 48, 7);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    label(ctx, ct('packed'), 0, -24, 9.5, 'rgba(41,40,33,.58)', 'center', 'middle');
    ctx.restore();
  }

  function drawWalker(ctx, w, t, lv) {
    if (!w) return;
    if (w.hidden) {
      drawWalkerGap(ctx, w.savedX ?? w.x, w.savedY ?? w.y);
      return;
    }
    ctx.save();
    ctx.translate(w.x, w.y);
    if (w.scale && w.scale !== 1) ctx.scale(w.scale, w.scale);

    // Grounded soft shadow
    const shadowScale = w.mode === 'jump' ? 0.65 : 1;
    ctx.fillStyle = 'rgba(36,28,20,.2)';
    ctx.beginPath();
    ctx.ellipse(0, -1, 11.5 * shadowScale, 3.6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (w.dir < 0) ctx.scale(-1, 1);

    const ink = INK.outline;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const mode = w.mode || 'walk';
    const moving = w.moving;
    const swing = moving || mode === 'climb' ? Math.sin(w.phase) : 0;
    const bob = moving && mode === 'walk' ? Math.abs(Math.sin(w.phase)) * 1.6 : Math.sin(t * 2.6) * 0.6;
    const cheerHop = mode === 'cheer' ? Math.abs(Math.sin(t * 7.5)) * 5.5 : 0;

    ctx.save();
    ctx.translate(0, -bob - cheerHop);

    // Subtle paper-cut white backing halo
    ctx.save();
    ctx.shadowColor = 'rgba(255,253,247,.7)';
    ctx.shadowBlur = 4;

    // Fluttering craft scarf tail (behind body)
    const scarfWave = Math.sin(t * (moving ? 10 : 3.2)) * (moving ? 4.2 : 1.8);
    ctx.fillStyle = INK.teal;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, -30);
    ctx.quadraticCurveTo(-13, -29 + scarfWave * 0.5, -18 - (moving ? 3 : 0), -23 + scarfWave);
    ctx.lineTo(-15 - (moving ? 2 : 0), -18 + scarfWave);
    ctx.quadraticCurveTo(-10, -24 + scarfWave * 0.4, -4, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Boots & legs
    ctx.strokeStyle = INK.slateDark;
    ctx.lineWidth = 3.8;
    if (mode === 'cheer') {
      ctx.beginPath(); ctx.moveTo(-2.5, -16); ctx.lineTo(-6, -8); ctx.lineTo(-8, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2.5, -16); ctx.lineTo(6, -8); ctx.lineTo(8, 0); ctx.stroke();
    } else if (mode === 'jump') {
      ctx.beginPath(); ctx.moveTo(-2.5, -16); ctx.lineTo(4, -11); ctx.lineTo(9, -6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2.5, -16); ctx.lineTo(-4, -10); ctx.lineTo(-8, -5); ctx.stroke();
    } else if (mode === 'climb') {
      const s2 = Math.sin(w.phase);
      ctx.beginPath(); ctx.moveTo(-2.5, -16); ctx.lineTo(2, -9); ctx.lineTo(8, -4 + s2 * 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2.5, -16); ctx.lineTo(-1, -9); ctx.lineTo(5, -1 - s2 * 3); ctx.stroke();
    } else {
      const kA = -5.5 * swing, fA = -8.5 * swing;
      ctx.beginPath(); ctx.moveTo(-2.5, -16); ctx.lineTo(-2.5 + kA, -8); ctx.lineTo(-2.5 + fA, -1); ctx.stroke();
      const kB = 5.5 * swing, fB = 8.5 * swing;
      ctx.beginPath(); ctx.moveTo(2.5, -16); ctx.lineTo(2.5 + kB, -8); ctx.lineTo(2.5 + fB, -1); ctx.stroke();
    }

    // Back arm
    ctx.strokeStyle = INK.clayDark;
    ctx.lineWidth = 3.2;
    if (mode === 'cheer') {
      ctx.beginPath(); ctx.moveTo(-4, -28); ctx.lineTo(-10, -37); ctx.lineTo(-11, -45); ctx.stroke();
    } else if (mode === 'climb') {
      const s2 = Math.sin(w.phase);
      ctx.beginPath(); ctx.moveTo(-4, -28); ctx.lineTo(-6, -35); ctx.lineTo(-9, -41 + s2 * 2); ctx.stroke();
    } else if (mode === 'jump') {
      ctx.beginPath(); ctx.moveTo(-4, -28); ctx.lineTo(-10, -32); ctx.lineTo(-14, -38); ctx.stroke();
    } else {
      const d = moving ? 4.2 * swing : 1.1 * Math.sin(t * 2.2);
      ctx.beginPath(); ctx.moveTo(-4, -28); ctx.lineTo(-7, -22); ctx.lineTo(-5 - d, -17); ctx.stroke();
    }

    // Tailored layered craft coat
    const coatG = ctx.createLinearGradient(-8, -31, 8, -14);
    coatG.addColorStop(0, INK.clayLight);
    coatG.addColorStop(0.65, INK.clay);
    coatG.addColorStop(1, INK.clayDark);
    ctx.fillStyle = coatG;
    ctx.beginPath();
    ctx.moveTo(-7, -30);
    ctx.lineTo(7.5, -30);
    ctx.lineTo(9, -13.5);
    ctx.lineTo(-7.5, -13.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.9;
    ctx.stroke();

    // Scarf neck wrap & brass buttons
    ctx.fillStyle = INK.tealLight;
    rr(ctx, -6.5, -31.5, 13.5, 4.5, 2);
    ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = INK.goldBright;
    ctx.beginPath(); ctx.arc(2.5, -23.5, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(2.5, -19, 1.3, 0, Math.PI * 2); ctx.fill();

    // Tiny leather craft satchel at hip
    ctx.fillStyle = '#8C5B38';
    rr(ctx, -8.5, -20, 6.5, 6.5, 1.5);
    ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = INK.gold;
    ctx.fillRect(-6, -17.5, 2, 2);

    // Front arm
    ctx.strokeStyle = INK.clayLight;
    ctx.lineWidth = 3.2;
    if (mode === 'cheer') {
      ctx.beginPath(); ctx.moveTo(5, -28); ctx.lineTo(10, -37); ctx.lineTo(12, -45); ctx.stroke();
    } else if (mode === 'climb') {
      const s2 = Math.sin(w.phase);
      ctx.beginPath(); ctx.moveTo(5, -28); ctx.lineTo(7, -35); ctx.lineTo(10, -41 - s2 * 2); ctx.stroke();
    } else if (mode === 'jump') {
      ctx.beginPath(); ctx.moveTo(5, -28); ctx.lineTo(10, -33); ctx.lineTo(13, -39); ctx.stroke();
    } else if (w.umbrella) {
      ctx.beginPath(); ctx.moveTo(5, -28); ctx.lineTo(10, -30); ctx.lineTo(10, -36); ctx.stroke();
    } else {
      const d = moving ? 4.2 * swing : 1.1 * Math.sin(t * 2.2);
      ctx.beginPath(); ctx.moveTo(5, -28); ctx.lineTo(8, -22); ctx.lineTo(6 + d, -17); ctx.stroke();
    }

    // Mushroom Umbrella
    if (w.umbrella) {
      ctx.save();
      ctx.translate(10, -36);
      ctx.rotate(Math.sin(w.phase * 0.5) * 0.05);
      ctx.strokeStyle = '#6f553c';
      ctx.lineWidth = 3;
      line(ctx, 0, 2, -6, -30);
      ctx.fillStyle = '#F2E5C6';
      ctx.beginPath(); ctx.ellipse(-6, -30, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.stroke();
      const mg = ctx.createRadialGradient(-14, -46, 4, -6, -32, 30);
      mg.addColorStop(0, INK.appleLight);
      mg.addColorStop(1, INK.appleDark);
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(-6, -30, 26.5, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = INK.white;
      [[-18, -36, 4.2], [-6, -45, 5.2], [8, -37, 4.2]].forEach(([dx, dy, r]) => {
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    // Origami Paper Wings (Act 10)
    if (w.wings) {
      const flap = Math.sin(t * 22) * 0.36;
      ctx.save();
      ctx.translate(-3, -26);
      [-1, 1].forEach(side => {
        ctx.save();
        ctx.rotate(side * (0.45 + flap) - 0.35);
        ctx.fillStyle = INK.white;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-24, -18 * side);
        ctx.lineTo(-16, -4 * side);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(41,40,33,.25)';
        line(ctx, 0, 0, -18, -10 * side);
        ctx.restore();
      });
      ctx.restore();
    }

    // Giant Origami Paper Plane (Act 9)
    if (w.ridingPlane) {
      ctx.save();
      ctx.translate(0, -10);
      ctx.rotate(w.planeAngle || 0);
      ctx.shadowColor = 'rgba(36,28,20,.2)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = INK.white;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-36, 8); ctx.lineTo(40, 0); ctx.lineTo(-28, -14);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK.tealLight;
      ctx.beginPath();
      ctx.moveTo(-28, 4); ctx.lineTo(40, 0); ctx.lineTo(-22, 14);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Sculpted Head + Rosy Cheeks + Expressive Eyes
    const faceG = ctx.createRadialGradient(-1, -41, 1.5, 1, -38, 8.5);
    faceG.addColorStop(0, '#FCE5C9');
    faceG.addColorStop(1, '#E8C49C');
    ctx.fillStyle = faceG;
    ctx.beginPath(); ctx.arc(1, -38.5, 7.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Beret-like hair cap with cute tuft
    ctx.fillStyle = '#2B2923';
    ctx.beginPath(); ctx.arc(0.5, -40, 7.8, Math.PI * 0.96, Math.PI * 2.02); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-1, -47); ctx.quadraticCurveTo(3, -52, 6, -47.5);
    ctx.strokeStyle = '#2B2923'; ctx.lineWidth = 2; ctx.stroke();

    // Rosy cheek
    ctx.fillStyle = 'rgba(225,118,98,.42)';
    ctx.beginPath(); ctx.ellipse(4.8, -35.8, 2.2, 1.3, 0, 0, Math.PI * 2); ctx.fill();

    // Eyes
    const blink = (t % 3.6) > 3.48;
    if (mode === 'cheer') {
      ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(4.2, -37.8, 1.8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    } else if (blink) {
      ctx.strokeStyle = ink; ctx.lineWidth = 1.4;
      line(ctx, 2.8, -38, 5.8, -38);
    } else {
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(4.3, -38.2, 1.45, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK.white;
      ctx.beginPath(); ctx.arc(4.8, -38.7, 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Subtle "?" curiosity cue when standing blocked at approachDone
    if (lv && !moving && mode === 'walk' && w.approachDone && !lv.solved && !w.ghost) {
      const qBob = Math.sin(t * 3.5) * 2.5;
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = INK.white;
      ctx.strokeStyle = INK.teal;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(13, -54 + qBob, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      label(ctx, '?', 13, -53.5 + qBob, 10, INK.teal, 'center', 'middle', true);
      ctx.restore();
    }

    ctx.restore();

    // Ghost sheet overlay (Act 7)
    if (w.ghost) {
      ctx.save();
      ctx.globalAlpha = 0.88;
      const bobG = Math.sin(t * 7) * 2.8;
      ctx.translate(0, bobG);
      ctx.shadowColor = 'rgba(255,253,246,.55)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = INK.white;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(1, -35, 13.5, Math.PI, 0);
      ctx.lineTo(14.5, -7);
      ctx.lineTo(8, -11);
      ctx.lineTo(2, -6);
      ctx.lineTo(-4, -11);
      ctx.lineTo(-10.5, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.ellipse(-3, -35, 1.9, 2.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5, -35, 1.9, 2.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- 1080×1600 高清典藏作品集海报 ----------
  function composeFolio(canvas, pieces, historyCount, titleText, historySet) {
    const W = canvas.width, H = canvas.height;
    const g = canvas.getContext('2d');
    const total = Object.keys(RC_CONFIG.SOLUTION_NAMES).length;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);

    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#F8F2E2');
    bg.addColorStop(1, '#EFE3C8');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = INK.grid;
    g.lineWidth = 1;
    for (let x = 27; x < W; x += 27) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
    for (let y = 27; y < H; y += 27) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
    const rnd = U.mulberry32(4242);
    for (let i = 0; i < 2400; i++) {
      g.fillStyle = 'rgba(76,57,37,' + (0.02 + rnd() * 0.06).toFixed(3) + ')';
      g.fillRect(rnd() * W, rnd() * H, 1 + rnd(), 1 + rnd());
    }

    g.strokeStyle = 'rgba(85,71,53,.45)';
    g.setLineDash([10, 8]);
    g.lineWidth = 2;
    g.strokeRect(28, 28, W - 56, H - 56);
    g.setLineDash([]);

    g.fillStyle = INK.teal;
    g.fillRect(64, 66, 130, 7);
    g.fillStyle = INK.outline;
    g.font = '700 44px ' + FONT;
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    const mainTitle = (I18N && I18N.getLang() === 'en') ? 'Reality Clipboard' : '现实剪贴板';
    g.fillText(mainTitle, 64, 134);
    g.font = '19px ' + FONT;
    g.fillStyle = 'rgba(41,40,33,.58)';
    g.fillText(I18N ? I18N.t('folioSubtitle') : '十二幕立体纸艺档案 · PASTE IT YOURSELF', 66, 168);

    LEVELS.forEach((lv, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const cx0 = 54 + col * 332;
      const cy0 = 196 + row * 294;
      const cw = 308, ch = 272;

      g.fillStyle = 'rgba(255,253,247,.68)';
      g.fillRect(cx0, cy0, cw, ch);
      g.strokeStyle = 'rgba(85,71,53,.32)';
      g.lineWidth = 1.5;
      g.strokeRect(cx0 + 0.5, cy0 + 0.5, cw, ch);

      g.fillStyle = INK.teal;
      g.font = '700 15px ' + FONT;
      g.fillText(String(lv.id).padStart(2, '0'), cx0 + 14, cy0 + 29);
      g.fillStyle = INK.outline;
      g.font = '600 18px ' + FONT;
      const lvTitle = I18N ? I18N.levelTitle(lv.id) : lv.title;
      g.fillText(lvTitle, cx0 + 44, cy0 + 30);

      (lv.solutions || []).forEach((sid, j) => {
        const found = historySet && historySet.has(sid);
        g.beginPath();
        g.arc(cx0 + cw - 42 + j * 13, cy0 + 23, 4.2, 0, Math.PI * 2);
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

        const solLabel = I18N ? I18N.solutionName(piece.solutionId) : piece.solutionName;
        g.fillStyle = INK.teal;
        g.font = '14px ' + FONT;
        g.textAlign = 'center';
        g.fillText('「' + solLabel + '」', cx0 + cw / 2, cy0 + 248);
        g.textAlign = 'left';
      } else {
        g.fillStyle = 'rgba(41,40,33,.36)';
        g.font = '14px ' + FONT;
        g.textAlign = 'center';
        g.fillText(I18N ? I18N.t('folioEmptyAct') : '本局暂未剪贴这一幕', box.x + box.w / 2, box.y + box.h / 2);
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
    g.fillText((I18N ? I18N.t('folioTotalPrefix') : '累计发现') + ' ' + historyCount + ' / ' + total, 54, 1456);

    g.fillStyle = INK.teal;
    g.font = '700 40px ' + FONT;
    g.fillText(titleText, 54, 1520);

    // Red craft stamp
    g.save();
    g.translate(W - 124, 1485);
    g.rotate(-0.12);
    g.strokeStyle = INK.apple;
    g.lineWidth = 3.5;
    g.strokeRect(-44, -44, 88, 88);
    g.fillStyle = INK.apple;
    g.font = '700 22px ' + FONT;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('现实', 0, -14);
    g.fillText('剪贴', 0, 14);
    g.restore();

    g.fillStyle = 'rgba(41,40,33,.44)';
    g.font = '15px ' + FONT;
    g.textAlign = 'right';
    g.fillText(I18N ? I18N.t('folioFooter') : '现实剪贴板 · 典藏升级版', W - 194, 1520);
    g.textAlign = 'left';

    return canvas;
  }

  return {
    FONT, SANS, setCanvasFactory, setExtras,
    paperBase, drawHeader,
    drawLevelBase: (ctx, lv, t) => {
      if (!lv) return;
      if (lv.def.id === 1) drawL1(ctx, lv, t);
      else if (lv.def.id === 2) drawL2(ctx, lv, t);
      else if (lv.def.id === 3) drawL3(ctx, lv, t);
      else if (lv.def.id <= 8) getExtra()?.drawLevelBase(ctx, lv, t);
      else getExtra2()?.drawLevelBase(ctx, lv, t);
    },
    drawMechanisms: (ctx, lv, t) => {
      if (!lv || !lv.cut) return;
      if (lv.def.id <= 3) drawMechanisms(ctx, lv, t);
      else if (lv.def.id <= 8) getExtra()?.drawMechanisms(ctx, lv, t);
      else getExtra2()?.drawMechanisms(ctx, lv, t);
    },
    drawStickers, drawWalker, drawSticker, composeFolio, drawAtmosphere,
    rr, line, label, wrapText, tape, blob, drawDogEar, drawGap,
    drawCloud, drawLampApple, townBackdrop, morph,
    paperPanel, extrudeRight, glossSphere, woodGrain,
    drawSkyGradient, drawDriftingClouds, drawAmbientDust, ct
  };
});
