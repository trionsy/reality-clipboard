(function (root, factory) {
  const RC_CONFIG = root.RC_CONFIG || (typeof require === 'function' ? require('./config.js') : null);
  const U = root.U || (typeof require === 'function' ? require('./util.js') : null);
  const Art = root.Art || (typeof require === 'function' ? require('./art.js') : null);
  const api = factory(RC_CONFIG, U, Art);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.ArtExtra2 = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (RC_CONFIG, U, Art) {
  const { INK } = RC_CONFIG;
  const {
    rr, line, label, tape, drawDogEar, drawGap, townBackdrop, morph,
    paperPanel, extrudeRight, glossSphere, woodGrain, drawAmbientDust, ct
  } = Art;

  // ---------- 第九关：尺码不对 ----------
  function drawL9(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    townBackdrop(ctx, 408, 13, t);

    // Enchanted Secret Garden (Right)
    objs.push({ kind: 'garden', rect: { x: 664, y: 210, w: 224, h: 198 } });
    ctx.fillStyle = '#4B8562';
    ctx.beginPath(); ctx.arc(792, 326, 50, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#62A379';
    ctx.beginPath(); ctx.arc(786, 320, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#538E6B';
    ctx.beginPath(); ctx.arc(842, 344, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8C5B3E';
    ctx.fillRect(786, 360, 10, 48);

    [[706, 396], [734, 398], [834, 396], [858, 398]].forEach(([fx, fy], idx) => {
      ctx.fillStyle = idx % 2 ? INK.appleLight : INK.ochreLight;
      ctx.beginPath(); ctx.arc(fx, fy - 8, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK.goldBright;
      ctx.beginPath(); ctx.arc(fx, fy - 8, 2.2, 0, Math.PI * 2); ctx.fill();
    });

    // Garden Archway
    paperPanel(ctx, 704, 294, 62, 114, INK.white, '#EFE6D2', 28, true);
    ctx.fillStyle = INK.teal;
    rr(ctx, 714, 306, 42, 102, 20); ctx.fill();
    label(ctx, ct('garden'), 735, 358, 14, INK.white, 'center', 'alphabetic', true);

    const gw = ctx.createLinearGradient(0, 408, 0, 520);
    gw.addColorStop(0, '#EBE0C4'); gw.addColorStop(1, '#D8C7A0');
    ctx.fillStyle = gw;
    ctx.fillRect(20, 408, 920, 112);
    ctx.strokeStyle = 'rgba(76,57,37,.22)'; ctx.lineWidth = 2;
    line(ctx, 20, 408, 940, 408);

    // Miniature Craft Display Shelf
    objs.push({ kind: 'shelf', rect: { x: 52, y: 132, w: 214, h: 188 } });
    extrudeRight(ctx, 52, 132, 214, 188, 8, 4, '#CBB898');
    paperPanel(ctx, 52, 132, 214, 188, '#F6ECD4', '#E8D9B8', 3, true);
    paperPanel(ctx, 46, 214, 226, 13, '#D89E72', '#B5774B', 2, true);
    woodGrain(ctx, 50, 215, 218, 10, 2);
    paperPanel(ctx, 68, 320, 12, 88, '#C98F66', '#9B6540', 1, false);
    paperPanel(ctx, 238, 320, 12, 88, '#C98F66', '#9B6540', 1, false);

    // Glass Bell Jar + Mini Brass Key (Source R(84, 172, 46, 36))
    const domeG = ctx.createLinearGradient(76, 150, 138, 214);
    domeG.addColorStop(0, 'rgba(225,244,240,.72)');
    domeG.addColorStop(1, 'rgba(182,216,212,.45)');
    ctx.fillStyle = domeG;
    rr(ctx, 76, 150, 62, 64, 28); ctx.fill();
    ctx.strokeStyle = INK.slate; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.78)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(107, 178, 22, Math.PI * 1.15, Math.PI * 1.48); ctx.stroke();

    ctx.fillStyle = INK.gold;
    ctx.beginPath(); ctx.arc(96, 190, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillRect(102, 187.5, 20, 5); ctx.strokeRect(102, 187.5, 20, 5);
    ctx.fillRect(114, 192.5, 3, 5); ctx.fillRect(119, 192.5, 3, 5);
    label(ctx, ct('miniKey'), 107, 246, 12, INK.outline, 'center', 'alphabetic', true);

    // Mini Cutting Mat + Origami Paper Plane (Source R(176, 170, 56, 40))
    ctx.fillStyle = INK.mat;
    ctx.fillRect(168, 162, 72, 52);
    ctx.strokeStyle = INK.outline; ctx.strokeRect(168, 162, 72, 52);
    ctx.fillStyle = INK.white;
    ctx.beginPath();
    ctx.moveTo(182, 196); ctx.lineTo(228, 182); ctx.lineTo(188, 176); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK.tealLight;
    ctx.beginPath();
    ctx.moveTo(188, 192); ctx.lineTo(228, 182); ctx.lineTo(192, 202); ctx.closePath();
    ctx.fill(); ctx.stroke();
    label(ctx, ct('miniPlane'), 204, 246, 12, INK.outline, 'center', 'alphabetic', true);
    label(ctx, ct('displayCase'), 159, 294, 13, INK.clayDark, 'center', 'alphabetic', true);

    // Monumental Bronze Gate
    const open = lv.cut && lv.cut.gateOpen ? lv.cut.gateOpen : 0;
    const gateY = 126 - open * 176;
    objs.push({ kind: 'giantWall', rect: { x: 472, y: 126, w: 112, h: 282 } });
    extrudeRight(ctx, 464, 118, 128, 14, 8, 4, INK.slateDark);
    paperPanel(ctx, 464, 118, 128, 14, INK.slateLight, INK.slateDark, 2, true);
    ctx.save();
    ctx.beginPath(); ctx.rect(470, 132, 122, 276); ctx.clip();
    const bg = ctx.createLinearGradient(472, gateY, 584, gateY);
    bg.addColorStop(0, '#B88D56');
    bg.addColorStop(0.5, '#9F7542');
    bg.addColorStop(1, '#7D5A2F');
    ctx.fillStyle = bg;
    ctx.fillRect(472, gateY, 112, 282);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2.5;
    ctx.strokeRect(472, gateY, 112, 282);
    // Decorative inset bronze frame
    ctx.strokeStyle = 'rgba(255,224,132,.35)'; ctx.lineWidth = 2;
    ctx.strokeRect(482, gateY + 12, 92, 224);

    // Brass Rivets
    for (let ry = gateY + 22; ry < gateY + 270; ry += 56) {
      [486, 570].forEach(rx => {
        glossSphere(ctx, rx, ry, 4.5, '#FFF5C2', INK.gold, INK.ochreDark);
      });
    }
    // Giant Keyhole
    ctx.fillStyle = '#1E1D18';
    ctx.beginPath(); ctx.arc(528, gateY + 158, 16.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(520, gateY + 168); ctx.lineTo(536, gateY + 168);
    ctx.lineTo(542, gateY + 208); ctx.lineTo(514, gateY + 208);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK.gold; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(528, gateY + 158, 19, 0, Math.PI * 2); ctx.stroke();

    // Cozy Miniature Mouse-Arch Door at bottom
    ctx.fillStyle = '#253B34';
    rr(ctx, 513, gateY + 252, 30, 30, 14); ctx.fill();
    ctx.strokeStyle = INK.goldBright; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, ct('miniDoor'), 528, gateY + 244, 10, INK.white, 'center', 'alphabetic', true);
    ctx.restore();
    drawAmbientDust(ctx, t, 'day');
  }

  function drawL9Mech(ctx, lv) {
    const cut = lv.cut;
    if (cut.keyFly != null && lv.cutScrap) {
      if (cut.keyFly < 1) morph(ctx, lv.cutScrap, { x: 492, y: 268, w: 72, h: 56 }, cut.keyFly, 1);
      else {
        const ang = (cut.keyTurn || 0) * Math.PI * 0.5;
        ctx.save();
        ctx.translate(528, 286); ctx.rotate(ang);
        ctx.fillStyle = INK.gold; ctx.strokeStyle = INK.outline; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(-22, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillRect(-8, -5, 36, 10); ctx.strokeRect(-8, -5, 36, 10);
        ctx.restore();
      }
    }
    if (cut.planeFly != null && cut.planeFly < 1 && lv.cutScrap) {
      const w = lv.walker;
      morph(ctx, lv.cutScrap, { x: w.x - 42, y: w.y - 24, w: 84, h: 42 }, cut.planeFly, 1);
    }
    if (cut.planeTrail && cut.planeTrail.length > 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(55,124,118,.6)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(cut.planeTrail[0][0], cut.planeTrail[0][1]);
      for (let i = 1; i < cut.planeTrail.length; i++) ctx.lineTo(cut.planeTrail[i][0], cut.planeTrail[i][1]);
      ctx.stroke();
      ctx.restore();
    }
    if (cut.miniDrop != null && cut.miniDrop < 1 && lv.cutScrap) {
      morph(ctx, lv.cutScrap, { x: 436, y: 380, w: 20, h: 28 }, cut.miniDrop, 1);
    }
  }

  // ---------- 第十关：字面意思 ----------
  function drawL10(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    townBackdrop(ctx, 408, 37, t);

    const gw = ctx.createLinearGradient(0, 408, 0, 520);
    gw.addColorStop(0, '#EBE0C4'); gw.addColorStop(1, '#D8C7A0');
    ctx.fillStyle = gw;
    ctx.fillRect(20, 408, 920, 112);
    ctx.strokeStyle = 'rgba(76,57,37,.22)'; ctx.lineWidth = 2;
    line(ctx, 20, 408, 940, 408);

    // Left Movable-Type Print Shop
    objs.push({ kind: 'shop', rect: { x: 46, y: 104, w: 258, h: 236 } });
    extrudeRight(ctx, 46, 104, 258, 304, 10, 5, '#D4C2A0');
    paperPanel(ctx, 46, 104, 258, 304, '#F7EDD6', '#EADAB8', 3, true);
    paperPanel(ctx, 40, 90, 270, 28, INK.tealLight, INK.tealDark, 4, true);
    label(ctx, ct('printShop'), 175, 105, 14, INK.white, 'center', 'middle', true);

    // Embossed Woodblock Character Tiles (with subtle EN micro-gloss in English mode)
    const i18nRef = (typeof globalThis !== 'undefined' && globalThis.I18N) || (typeof window !== 'undefined' && window.I18N) || null;
    const isEn = !!(i18nRef && i18nRef.getLang && i18nRef.getLang() === 'en');
    const drawTypeBlock = (x, y, ch, col, enGloss) => {
      paperPanel(ctx, x, y, 70, 70, INK.white, '#EFE7D2', 4, true);
      ctx.strokeStyle = col; ctx.lineWidth = 1.8;
      ctx.strokeRect(x + 6, y + 6, 58, 58);
      if (isEn && enGloss) {
        label(ctx, ch, x + 35, y + 31, 34, col, 'center', 'middle', true);
        label(ctx, enGloss, x + 35, y + 57, 9.5, col, 'center', 'middle', true);
      } else {
        label(ctx, ch, x + 35, y + 37, 40, col, 'center', 'middle', true);
      }
    };
    drawTypeBlock(74, 136, ct('charOpen'), INK.apple, 'OPEN');
    drawTypeBlock(194, 136, ct('charFly'), INK.teal, 'FLY');
    paperPanel(ctx, 62, 232, 226, 16, '#DA9E74', '#B5774B', 2, false);
    drawTypeBlock(134, 266, ct('charNone'), INK.outline, 'NONE');
    label(ctx, ct('printSlogan'), 175, 364, 12.5, '#58645A', 'center');

    // Right Antique Bookshop
    objs.push({ kind: 'plaza', rect: { x: 660, y: 210, w: 224, h: 198 } });
    extrudeRight(ctx, 686, 220, 174, 188, 10, 5, '#CBB898');
    paperPanel(ctx, 686, 220, 174, 188, '#F5EBD3', '#E4D4B4', 3, true);
    paperPanel(ctx, 678, 206, 190, 20, INK.ochreLight, INK.ochreDark, 3, true);
    paperPanel(ctx, 712, 292, 56, 116, INK.tealLight, INK.tealDark, 4, false);
    // Warm bookshop window
    ctx.fillStyle = '#FCE6AE';
    ctx.fillRect(782, 298, 60, 56);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.8; ctx.strokeRect(782, 298, 60, 56);
    label(ctx, ct('bookstore'), 773, 256, 15.5, INK.outline, 'center', 'alphabetic', true);

    // Center Iron Barred Gate
    const slide = lv.cut && lv.cut.gateSlide ? lv.cut.gateSlide : 0;
    const vanish = lv.cut && lv.cut.gateVanish ? lv.cut.gateVanish : 0;
    const gateY = 132 - slide * 170;
    objs.push({ kind: 'gate', rect: { x: 456, y: 132, w: 100, h: 276 } });
    if (vanish < 0.96) {
      ctx.save();
      ctx.globalAlpha = 1 - vanish;
      ctx.beginPath(); ctx.rect(448, 128, 116, 280); ctx.clip();
      ctx.fillStyle = INK.slateDark;
      ctx.fillRect(456, gateY, 100, 14);
      ctx.fillRect(456, gateY + 262, 100, 14);
      for (let gx = 464; gx <= 548; gx += 16) {
        ctx.fillStyle = INK.slate;
        ctx.fillRect(gx, gateY, 6, 276);
        ctx.fillStyle = 'rgba(255,255,255,.2)';
        ctx.fillRect(gx + 1, gateY, 1.5, 276);
      }
      ctx.restore();
    }
    if (vanish >= 0.6) {
      ctx.save();
      ctx.globalAlpha = U.clamp((vanish - 0.6) / 0.4, 0, 1);
      ctx.strokeStyle = 'rgba(85,71,53,.55)';
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(456, 196, 100, 212);
      ctx.setLineDash([]);
      label(ctx, ct('doorGone'), 506, 296, 14, INK.apple, 'center', 'middle', true);
      ctx.restore();
    }

    // Top "此门已关" Sign
    const opened = lv.cut && lv.cut.openStamp >= 1;
    paperPanel(ctx, 444, 140, 124, 54, INK.white, '#EFE7D2', 5, true);
    label(ctx, ct('gatePrefix'), 474, 169, 15, INK.outline, 'center', 'middle', true);
    paperPanel(ctx, 508, 148, 44, 38, opened ? INK.tealLight : INK.appleLight, opened ? INK.tealDark : INK.appleDark, 3, false);
    if (isEn) {
      label(ctx, opened ? ct('charOpen') : ct('charClosed'), 530, 162, 20, INK.white, 'center', 'middle', true);
      label(ctx, opened ? 'OPEN' : 'SHUT', 530, 179, 7.5, 'rgba(255,253,247,.9)', 'center', 'middle', true);
    } else {
      label(ctx, opened ? ct('charOpen') : ct('charClosed'), 530, 168, 24, INK.white, 'center', 'middle', true);
    }

    // Bottom "止步" Sign
    const flew = lv.cut && lv.cut.flyStamp >= 1;
    paperPanel(ctx, 448, 326, 116, 44, INK.ochreLight, INK.ochre, 5, true);
    label(ctx, flew ? ct('takeoff') : ct('stopSign'), 506, 349, 19, INK.outline, 'center', 'middle', true);
    drawAmbientDust(ctx, t, 'dusk');
  }

  function drawL10Mech(ctx, lv) {
    const cut = lv.cut;
    if (cut.openStamp != null && cut.openStamp < 1 && lv.cutScrap) morph(ctx, lv.cutScrap, { x: 500, y: 140, w: 56, h: 56 }, cut.openStamp, 1);
    if (cut.flyStamp != null && cut.flyStamp < 1 && lv.cutScrap) morph(ctx, lv.cutScrap, { x: 472, y: 322, w: 56, h: 56 }, cut.flyStamp, 1);
    if (cut.noneStamp != null && cut.noneStamp < 1 && lv.cutScrap) morph(ctx, lv.cutScrap, { x: 472, y: 236, w: 68, h: 68 }, cut.noneStamp, 1);
  }

  // ---------- 第十一关：停电的暗巷 ----------
  function drawL11(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    const ng = ctx.createLinearGradient(0, 56, 0, 408);
    ng.addColorStop(0, '#162230'); ng.addColorStop(1, '#26374B');
    ctx.fillStyle = ng;
    ctx.fillRect(20, 56, 920, 352);

    // Twinkling night sky stars above buildings
    for (let i = 0; i < 14; i++) {
      const sx = 300 + (i * 53) % 420, sy = 68 + (i * 29) % 60;
      ctx.fillStyle = 'rgba(255,244,200,' + (0.3 + 0.5 * Math.sin(t * 2 + i)).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, Math.PI * 2); ctx.fill();
    }

    const fl = ctx.createLinearGradient(0, 408, 0, 520);
    fl.addColorStop(0, '#CAB48E'); fl.addColorStop(1, '#AC9570');
    ctx.fillStyle = fl;
    ctx.fillRect(20, 408, 920, 112);
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    line(ctx, 20, 408, 940, 408);

    // Warm Café Corner (Left)
    objs.push({ kind: 'cafe', rect: { x: 42, y: 96, w: 234, h: 312 } });
    paperPanel(ctx, 42, 96, 234, 312, '#F4EAD1', '#E2D2B0', 3, true);

    // Glowing Warm Window (Source R(64, 128, 86, 86))
    ctx.save();
    ctx.shadowColor = 'rgba(247,217,139,.65)';
    ctx.shadowBlur = 14;
    const wg = ctx.createRadialGradient(107, 171, 8, 107, 171, 62);
    wg.addColorStop(0, '#FFF5C4'); wg.addColorStop(1, '#F2C96B');
    ctx.fillStyle = wg;
    ctx.fillRect(64, 128, 86, 86);
    ctx.restore();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
    ctx.strokeRect(64, 128, 86, 86);
    line(ctx, 107, 128, 107, 214); line(ctx, 64, 171, 150, 171);

    // Lightning Sticker (Source R(178, 132, 66, 74))
    paperPanel(ctx, 178, 132, 66, 74, INK.white, '#F0E8D4', 4, true);
    ctx.fillStyle = INK.goldBright;
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(216, 142); ctx.lineTo(196, 172); ctx.lineTo(210, 172);
    ctx.lineTo(202, 198); ctx.lineTo(228, 164); ctx.lineTo(214, 164);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Table & Firefly Mason Jar (Source R(74, 242, 68, 76))
    paperPanel(ctx, 74, 332, 12, 76, '#B87B52', '#8B5735', 1, false);
    paperPanel(ctx, 212, 332, 12, 76, '#B87B52', '#8B5735', 1, false);
    paperPanel(ctx, 58, 318, 180, 14, '#DC9F73', '#B5774B', 2, true);

    ctx.save();
    ctx.shadowColor = 'rgba(255,224,132,.55)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(218,240,236,.85)';
    rr(ctx, 82, 254, 52, 64, 9); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    paperPanel(ctx, 90, 246, 36, 10, INK.clayLight, INK.clayDark, 2, false);
    for (let i = 0; i < 6; i++) {
      const fx = 95 + (i % 3) * 12 + Math.sin(t * 2.4 + i) * 3;
      const fy = 274 + Math.floor(i / 3) * 20 + Math.cos(t * 3 + i) * 3;
      ctx.fillStyle = INK.goldBright;
      ctx.beginPath(); ctx.arc(fx, fy, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    label(ctx, ct('fireflies'), 108, 349, 12, INK.outline, 'center', 'alphabetic', true);

    // Right Lantern Station
    objs.push({ kind: 'exitCafe', rect: { x: 674, y: 212, w: 194, h: 196 } });
    paperPanel(ctx, 694, 224, 164, 184, '#F4EAD1', '#E2D2B0', 3, true);
    paperPanel(ctx, 720, 294, 60, 114, INK.tealLight, INK.tealDark, 28, false);
    ctx.save();
    ctx.shadowColor = 'rgba(255,224,132,.75)';
    ctx.shadowBlur = 16;
    glossSphere(ctx, 750, 260, 14.5, '#FFF8CC', INK.gold, INK.ochreDark);
    ctx.restore();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(750, 260, 14.5, 0, Math.PI * 2); ctx.stroke();

    // Central Dark Alley
    const light = lv.cut && lv.cut.lightLevel ? lv.cut.lightLevel : 0;
    const lamps = lv.cut && lv.cut.lampsLit ? lv.cut.lampsLit : 0;
    const bright = Math.max(light, lamps / 3);
    objs.push({ kind: 'alley', rect: { x: 340, y: 82, w: 304, h: 326 } });

    ctx.fillStyle = '#263445';
    ctx.fillRect(340, 82, 304, 326);
    // Cute cat & owl silhouettes revealed by light
    ctx.fillStyle = INK.cat;
    ctx.beginPath(); ctx.arc(540, 386, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK.clay;
    ctx.fillRect(430, 160, 44, 18);

    const veilAlpha = U.clamp(0.86 - bright * 0.78, 0.06, 0.86);
    ctx.fillStyle = 'rgba(14,20,30,' + veilAlpha.toFixed(2) + ')';
    ctx.fillRect(340, 82, 304, 326);

    if (bright < 0.5) {
      const blink = (t % 3.1) > 2.95;
      if (!blink) {
        ctx.fillStyle = INK.goldBright;
        ctx.beginPath(); ctx.arc(535, 382, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(545, 382, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(446, 152, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(458, 152, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 3 Industrial Pendant Lamps
    [396, 492, 588].forEach((lx, idx) => {
      const on = lamps > idx;
      ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
      line(ctx, lx, 82, lx, 118);
      if (on) {
        const g = ctx.createLinearGradient(lx, 118, lx, 408);
        g.addColorStop(0, 'rgba(255,228,136,.58)');
        g.addColorStop(1, 'rgba(255,228,136,.04)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(lx - 10, 118); ctx.lineTo(lx + 10, 118);
        ctx.lineTo(lx + 72, 408); ctx.lineTo(lx - 72, 408);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = on ? INK.goldBright : INK.slate;
      ctx.beginPath(); ctx.arc(lx, 122, 10.5, Math.PI, 0); ctx.fill(); ctx.stroke();
    });

    // Breaker Box (R(348, 244, 54, 70))
    objs.push({ kind: 'powerBox', rect: { x: 348, y: 244, w: 54, h: 70 } });
    paperPanel(ctx, 348, 244, 54, 70, '#E2DFCE', '#C8C4B0', 3, true);
    ctx.fillStyle = lamps > 0 ? INK.teal : INK.apple;
    ctx.fillRect(356, 254, 38, 22);
    label(ctx, lamps > 0 ? '100%' : '0%', 375, 266, 12, INK.white, 'center', 'middle', true);
    drawAmbientDust(ctx, t, 'night');
  }

  function drawL11Mech(ctx, lv, t) {
    const cut = lv.cut;
    if (cut.jarFly != null && cut.jarFly < 1 && lv.cutScrap) {
      morph(ctx, lv.cutScrap, { x: 462, y: 240, w: 64, h: 72 }, cut.jarFly, 1);
    }
    if (cut.lightLevel != null && cut.lightLevel > 0) {
      for (let i = 0; i < 24; i++) {
        const fx = 365 + ((i * 37 + Math.sin(t * 2 + i) * 28) % 256);
        const fy = 120 + ((i * 53 + Math.cos(t * 2.4 + i) * 24) % 260);
        ctx.save();
        ctx.globalAlpha = 0.45 + 0.5 * Math.sin(t * 5 + i);
        ctx.shadowColor = INK.goldBright;
        ctx.shadowBlur = 10;
        ctx.fillStyle = INK.goldBright;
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
        g.addColorStop(0, 'rgba(255,228,144,.52)');
        g.addColorStop(1, 'rgba(255,228,144,.04)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(444, 254); ctx.lineTo(540, 254);
        ctx.lineTo(604, 408); ctx.lineTo(380, 408);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FBE29D';
        ctx.fillRect(target.x, target.y, target.w, target.h);
        ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
        ctx.strokeRect(target.x, target.y, target.w, target.h);
        line(ctx, 492, 158, 492, 254); line(ctx, 444, 206, 540, 206);
        ctx.restore();
      }
    }
  }

  // ---------- 第十二关：剪贴板之外 ----------
  function drawL12(ctx, lv, t) {
    const objs = lv.frameObjects = [];
    // Starry Cosmic Cutting-Mat Void
    const sg = ctx.createLinearGradient(256, 56, 684, 520);
    sg.addColorStop(0, '#14262E');
    sg.addColorStop(0.5, '#1D3640');
    sg.addColorStop(1, '#122229');
    ctx.fillStyle = sg;
    ctx.fillRect(256, 56, 428, 464);

    // Subtle Nebula Glow
    const neb = ctx.createRadialGradient(470, 230, 12, 470, 230, 210);
    neb.addColorStop(0, 'rgba(73,161,151,.22)');
    neb.addColorStop(0.6, 'rgba(227,180,72,.08)');
    neb.addColorStop(1, 'rgba(20,38,46,0)');
    ctx.fillStyle = neb;
    ctx.fillRect(256, 56, 428, 464);

    ctx.strokeStyle = 'rgba(212,230,206,.11)';
    ctx.lineWidth = 1;
    for (let x = 280; x < 684; x += 24) line(ctx, x, 56, x, 520);
    for (let y = 72; y < 520; y += 24) line(ctx, 256, y, 684, y);

    // Multi-layer Twinkling Stars
    for (let i = 0; i < 32; i++) {
      const sx = 272 + ((i * 67) % 396);
      const sy = 74 + ((i * 89) % 418);
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.6 * Math.sin(t * 2.4 + i);
      ctx.fillStyle = i % 3 === 0 ? INK.goldBright : INK.white;
      const rad = i % 4 === 0 ? 2.5 : 1.5;
      ctx.beginPath(); ctx.arc(sx, sy, rad, 0, Math.PI * 2); ctx.fill();
      if (i % 7 === 0) {
        ctx.strokeStyle = 'rgba(255,232,164,.5)';
        ctx.lineWidth = 1;
        line(ctx, sx - 6, sy, sx + 6, sy);
        line(ctx, sx, sy - 6, sx, sy + 6);
      }
      ctx.restore();
    }

    // Periodic Shooting Star
    const shoot = (t * 0.28) % 1;
    if (shoot < 0.22) {
      const sp = shoot / 0.22;
      const sx = U.lerp(620, 320, sp);
      const sy = U.lerp(82, 230, sp);
      ctx.save();
      ctx.globalAlpha = Math.sin(sp * Math.PI) * 0.8;
      ctx.strokeStyle = INK.goldBright;
      ctx.lineWidth = 2;
      line(ctx, sx, sy, sx + 42, sy - 20);
      ctx.restore();
    }

    // Left Torn Island
    ctx.save();
    ctx.shadowColor = 'rgba(8,14,18,.48)'; ctx.shadowBlur = 14; ctx.shadowOffsetX = 6;
    ctx.fillStyle = INK.paper;
    ctx.beginPath();
    ctx.moveTo(20, 56); ctx.lineTo(254, 56);
    for (let y = 86; y <= 500; y += 34) ctx.lineTo(254 + ((y / 34) % 2 ? 10 : -6), y);
    ctx.lineTo(254, 520); ctx.lineTo(20, 520); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,253,246,.88)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#E5D5B2';
    ctx.fillRect(20, 382, 234, 138);
    ctx.strokeStyle = 'rgba(76,57,37,.22)'; ctx.lineWidth = 2;
    line(ctx, 20, 382, 254, 382);
    objs.push({ kind: 'leftIsland', rect: { x: 20, y: 382, w: 236, h: 138 } });

    // Finale Note
    paperPanel(ctx, 46, 120, 178, 86, INK.white, '#F5ECD8', 3, true);
    tape(ctx, 112, 112, 46, 14, -2);
    label(ctx, ct('finalNote1'), 58, 148, 13.5, INK.apple, 'left', 'alphabetic', true);
    label(ctx, ct('finalNote2'), 58, 172, 12, INK.outline);
    label(ctx, ct('finalNote3'), 58, 191, 12, INK.outline);

    // Metallic Gold Foil Washi Tape Roll (Source R(66, 268, 72, 54))
    ctx.save();
    ctx.shadowColor = 'rgba(227,180,72,.45)';
    ctx.shadowBlur = 10;
    const tg = ctx.createLinearGradient(74, 275, 130, 315);
    tg.addColorStop(0, INK.goldBright);
    tg.addColorStop(0.5, INK.gold);
    tg.addColorStop(1, INK.ochreDark);
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.ellipse(102, 295, 29, 20.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = INK.paper;
    ctx.beginPath(); ctx.ellipse(102, 295, 11.5, 8.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.stroke();
    ctx.restore();
    label(ctx, ct('washiTape'), 102, 336, 12, INK.outline, 'center', 'alphabetic', true);

    // Right Torn Island
    ctx.save();
    ctx.shadowColor = 'rgba(8,14,18,.48)'; ctx.shadowBlur = 14; ctx.shadowOffsetX = -6;
    ctx.fillStyle = INK.paper;
    ctx.beginPath();
    ctx.moveTo(940, 56); ctx.lineTo(686, 56);
    for (let y = 86; y <= 500; y += 34) ctx.lineTo(686 + ((y / 34) % 2 ? -10 : 8), y);
    ctx.lineTo(686, 520); ctx.lineTo(940, 520); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,253,246,.88)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#E5D5B2';
    ctx.fillRect(686, 382, 254, 138);
    ctx.strokeStyle = 'rgba(76,57,37,.22)'; ctx.lineWidth = 2;
    line(ctx, 686, 382, 940, 382);
    objs.push({ kind: 'rightIsland', rect: { x: 684, y: 382, w: 256, h: 138 } });
    objs.push({ kind: 'starVoid', rect: { x: 256, y: 56, w: 428, h: 464 } });

    // Majestic Goal Triumph Arch (Source R(730, 240, 112, 142))
    const goalSrc = lv.sources.find(s => s.id === 'goal_arch');
    if (goalSrc && goalSrc.state !== 'origin') {
      drawGap(ctx, { x: 730, y: 240, w: 112, h: 142 }, ct('goalMoved'));
    } else {
      objs.push({ kind: 'goalArch', rect: { x: 730, y: 240, w: 112, h: 142 } });
      extrudeRight(ctx, 736, 248, 100, 134, 8, 5, '#D7CCB2');
      paperPanel(ctx, 736, 248, 100, 134, INK.white, '#EFE6D2', 8, true);
      paperPanel(ctx, 756, 294, 60, 88, INK.tealLight, INK.tealDark, 28, false);
      paperPanel(ctx, 750, 258, 72, 24, INK.goldBright, INK.ochre, 3, false);
      label(ctx, ct('goal'), 786, 271, 13, INK.outline, 'center', 'middle', true);
      drawDogEar(ctx, 836, 382, 11);
    }
    drawAmbientDust(ctx, t, 'starlight');
  }

  function drawL12Mech(ctx, lv) {
    const cut = lv.cut;
    if (cut.tapeUnroll != null) {
      const p = cut.tapeUnroll;
      const w = 470 * p;
      ctx.save();
      const tg = ctx.createLinearGradient(236, 376, 236, 396);
      tg.addColorStop(0, 'rgba(255,224,132,.92)');
      tg.addColorStop(1, 'rgba(218,165,56,.92)');
      ctx.fillStyle = tg;
      ctx.fillRect(236, 376, w, 20);
      ctx.strokeStyle = 'rgba(115,87,51,.55)'; ctx.lineWidth = 1.6;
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
      if (cut.archDrop < 1) morph(ctx, lv.cutScrap, target, cut.archDrop, 1);
      else {
        ctx.save();
        ctx.shadowColor = 'rgba(42,33,25,.3)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
        ctx.drawImage(lv.cutScrap.bmp, target.x, target.y, target.w, target.h);
        ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.8;
        ctx.strokeRect(target.x + 0.5, target.y + 0.5, target.w - 1, target.h - 1);
        ctx.restore();
      }
    }
    if (cut.title12Bridge != null && lv.cutScrap) {
      const target = { x: 240, y: 376, w: 460, h: 22 };
      if (cut.title12Bridge < 1) morph(ctx, lv.cutScrap, target, cut.title12Bridge, 1);
      else {
        ctx.save();
        ctx.shadowColor = 'rgba(42,33,25,.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
        ctx.fillStyle = INK.white;
        ctx.fillRect(target.x - 2, target.y - 2, target.w + 4, target.h + 4);
        ctx.restore();
        ctx.drawImage(lv.cutScrap.bmp, target.x, target.y, target.w, target.h);
        ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.6;
        ctx.strokeRect(target.x + 0.5, target.y + 0.5, target.w - 1, target.h - 1);
      }
    }
  }

  const api = {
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
  if (Art && Art.setExtras) Art.setExtras(null, api);
  return api;
});
