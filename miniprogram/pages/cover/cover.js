const wxBridge = require('../../utils/wx-bridge.js');
const { I18N, RC_CONFIG, U, Sound, Art } = wxBridge;

Page({
  data: {
    ui: {},
    foundCount: 0,
    achCount: 0,
    starsCount: 0,
    startLabel: '进入纸上世界',
    muted: false,
    bgmOn: false,
    showGuide: false,
    showChapters: false,
    chapters: []
  },

  onLoad() {
    wxBridge.init();
    this.syncState();
  },

  onShow() {
    this.syncState();
    this.initCoverCanvas();
  },

  onHide() {
    this.stopAnim();
  },

  onUnload() {
    this.stopAnim();
  },

  syncState() {
    const prog = wxBridge.readProgress();
    const { LEVELS } = RC_CONFIG;
    const nextIdx = LEVELS.findIndex(lv => lv.solutions.some(sid => !prog.history.has(sid)));
    const nextAct = nextIdx >= 0 ? nextIdx : 0;
    const pad = n => String(n).padStart(2, '0');

    const uiKeys = [
      'coverKicker', 'langSwitch', 'titleMain', 'titleAccent', 'coverSeal', 'coverLead',
      'step1', 'step2', 'step3', 'discoverLabel', 'achLabel', 'starsLabel',
      'chapters', 'modeChallenge', 'codex', 'guide', 'soundOn', 'soundOff', 'bgmOn', 'bgmOff',
      'guideTitle', 'guide1Tag', 'guide1Title', 'guide1Body',
      'guide2Tag', 'guide2Title', 'guide2Body', 'guide3Tag', 'guide3Title', 'guide3Body',
      'guide4Tag', 'guide4Title', 'guide4Body', 'guideStart', 'chaptersTitle'
    ];
    const ui = {};
    uiKeys.forEach(k => { ui[k] = I18N.t(k); });

    const chapters = LEVELS.map(lv => ({
      id: lv.id,
      num: pad(lv.id),
      title: I18N.levelTitle(lv.id),
      objective: I18N.levelObjective(lv.id),
      dots: lv.solutions.map(sid => prog.history.has(sid))
    }));

    const startLabel = prog.history.size > 0
      ? I18N.t('continueGame', { n: pad(nextAct + 1) })
      : I18N.t('startGame');

    wx.setNavigationBarTitle({ title: I18N.getLang() === 'en' ? 'Reality Clipboard' : '现实剪贴板' });

    this.nextActIdx = nextAct;
    this.setData({
      ui,
      foundCount: prog.history.size,
      achCount: prog.achievements.size,
      starsCount: prog.totalStars,
      startLabel,
      muted: Sound.muted,
      bgmOn: Sound.bgmOn,
      chapters
    });
  },

  initCoverCanvas() {
    if (this._canvasNode) {
      this.startAnim();
      return;
    }
    const query = wx.createSelectorQuery().in(this);
    query.select('#coverCanvas').fields({ node: true, size: true }).exec(res => {
      if (!res || !res[0] || !res[0].node) return;
      const node = res[0].node;
      const dpr = wxBridge.getDpr();
      const w = res[0].width || 320;
      const h = res[0].height || 180;
      node.width = Math.round(w * dpr);
      node.height = Math.round(h * dpr);
      this._canvasNode = node;
      this._ctx = node.getContext('2d');
      this._cw = w;
      this._ch = h;
      this._dpr = dpr;
      this.startAnim();
    });
  },

  stopAnim() {
    if (this._raf && this._canvasNode) {
      this._canvasNode.cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
  },

  startAnim() {
    if (!this._canvasNode || this._raf) return;
    const t0 = Date.now();
    const tick = () => {
      const tSec = (Date.now() - t0) / 1000;
      this.drawDiorama(tSec);
      this._raf = this._canvasNode.requestAnimationFrame(tick);
    };
    this._raf = this._canvasNode.requestAnimationFrame(tick);
  },

  drawDiorama(tSec) {
    const ctx = this._ctx;
    if (!ctx) return;
    const { INK } = RC_CONFIG;
    const sx = (this._cw * this._dpr) / 460;
    const sy = (this._ch * this._dpr) / 280;
    ctx.setTransform(sx, 0, 0, sy, 0, 0);

    const sky = ctx.createLinearGradient(0, 0, 0, 198);
    sky.addColorStop(0, '#FBF3DF'); sky.addColorStop(1, '#EFE2C5');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 460, 280);
    ctx.strokeStyle = INK.grid; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 20; x < 460; x += 20) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, 280); }
    for (let y = 20; y < 280; y += 20) { ctx.moveTo(0, y + 0.5); ctx.lineTo(460, y + 0.5); }
    ctx.stroke();

    ctx.fillStyle = '#EAE0C6'; ctx.fillRect(0, 198, 460, 82);
    ctx.strokeStyle = 'rgba(76,57,37,.22)'; ctx.lineWidth = 1.5;
    Art.line(ctx, 0, 198, 460, 198);

    ctx.fillStyle = INK.slate; ctx.fillRect(190, 40, 96, 224);
    ctx.fillStyle = INK.clay; ctx.fillRect(184, 40, 6, 224); ctx.fillRect(286, 40, 6, 224);
    ctx.fillStyle = 'rgba(255,253,246,.3)';
    for (let y = 52; y < 252; y += 24) ctx.fillRect(236, y, 3, 12);

    Art.paperPanel(ctx, 26, 98, 102, 54, INK.tealLight, INK.tealDark, 8, true);
    ctx.fillStyle = INK.outline;
    ctx.beginPath(); ctx.arc(52, 156, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(102, 156, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK.white;
    ctx.beginPath(); ctx.ellipse(82, 125, 38, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(82, 125, 38, 18, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = INK.outline;
    for (let i = 0; i < 5; i++) ctx.fillRect(48 + i * 15, 104, 7, 42);
    ctx.restore();
    ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(82, 125, 38, 18, 0, 0, Math.PI * 2); ctx.stroke();

    Art.extrudeRight(ctx, 326, 94, 108, 104, 7, 4, '#D6C4A3');
    Art.paperPanel(ctx, 326, 94, 108, 104, '#F7EBCE', '#EAD7B4', 3, true);
    Art.paperPanel(ctx, 322, 82, 116, 14, INK.clayLight, INK.clayDark, 2, false);
    Art.paperPanel(ctx, 342, 112, 76, 22, INK.white, '#F5ECD8', 3, false);
    Art.label(ctx, I18N.canvasText('bakeryShort'), 380, 124, 11.5, INK.outline, 'center', 'middle', true);
    Art.paperPanel(ctx, 342, 154, 40, 44, INK.clayLight, INK.clayDark, 3, false);

    const cyc = tSec % 6.0;
    const drawPiece = (cx, cy, w, h, rot = 0) => {
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.fillStyle = INK.white; ctx.fillRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6);
      ctx.strokeStyle = 'rgba(41,40,33,.35)'; ctx.lineWidth = 1; ctx.strokeRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6);
      ctx.fillStyle = INK.outline;
      for (let i = 0; i < 4; i++) ctx.fillRect(-w / 2 + i * (w / 4) + 2, -h / 2 + 2, 5, h - 4);
      ctx.restore();
    };

    if (cyc < 1.8) {
      const p = U.easeInOut(U.clamp(cyc / 1.2, 0, 1));
      ctx.save();
      ctx.strokeStyle = INK.teal; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
      ctx.strokeRect(46, 107, 72 * p, 36 * p);
      ctx.restore();
    }

    Art.paperPanel(ctx, 358, 206, 88, 64, INK.white, '#F5ECD8', 5, true);
    Art.label(ctx, I18N.canvasText('clipboard'), 366, 222, 9.5, INK.outline, 'left', 'alphabetic', true);

    if (cyc >= 1.8 && cyc < 3.4) {
      const p = U.clamp((cyc - 1.8) / 0.45, 0, 1);
      drawPiece(U.lerp(82, 402, U.easeOut(p)), U.lerp(125, 244, U.easeOut(p)), 44, 20);
    }

    let wx = 152, phase = 0, moving = false, mode = 'walk';
    if (cyc >= 3.4) {
      const flyP = U.clamp((cyc - 3.4) / 0.45, 0, 1);
      if (flyP < 1) {
        drawPiece(U.lerp(402, 238, U.easeInOut(flyP)), U.lerp(244, 194, U.easeInOut(flyP)), 54, 24);
      } else {
        ctx.fillStyle = INK.white;
        for (let i = 0; i < 4; i++) ctx.fillRect(196, 181 + i * 7, 84, 4);
        const wp = U.clamp((cyc - 3.85) / 1.15, 0, 1);
        wx = U.lerp(152, 336, U.easeInOut(wp));
        moving = wp > 0 && wp < 1;
        phase = wp * 14;
        if (wp >= 1) mode = 'cheer';
      }
    }
    Art.drawWalker(ctx, { x: wx, y: 198, dir: 1, phase, moving, mode }, tSec);
  },

  onToggleLang() {
    Sound.init(); Sound.click();
    I18N.toggle();
    this.syncState();
  },

  onToggleSound() {
    Sound.init(); Sound.setMuted(!Sound.muted); Sound.click();
    this.syncState();
  },

  onToggleBgm() {
    Sound.init(); Sound.setBgm(!Sound.bgmOn); Sound.click();
    this.syncState();
  },

  onStartGame() {
    const app = getApp();
    app.globalData.selectedLevel = this.nextActIdx || 0;
    app.globalData.startMode = 'story';
    app.globalData.challengeId = null;
    this.setData({ showGuide: false, showChapters: false });
    wx.navigateTo({ url: '/pages/game/game' });
  },

  onPickChapter(e) {
    const idx = Number(e.currentTarget.dataset.idx) || 0;
    const app = getApp();
    app.globalData.selectedLevel = idx;
    app.globalData.startMode = 'story';
    app.globalData.challengeId = null;
    this.setData({ showChapters: false });
    wx.navigateTo({ url: '/pages/game/game' });
  },

  onOpenChapters() { Sound.init(); Sound.click(); this.setData({ showChapters: true }); },
  onOpenGuide() { Sound.init(); Sound.click(); this.setData({ showGuide: true }); },
  onOpenCodex() { Sound.init(); Sound.click(); wx.navigateTo({ url: '/pages/codex/codex?tab=codex' }); },
  onOpenChallenges() { Sound.init(); Sound.click(); wx.navigateTo({ url: '/pages/codex/codex?tab=challenges' }); },
  onCloseOverlays() { this.setData({ showGuide: false, showChapters: false }); },
  noop() {},

  onShareAppMessage() {
    return {
      title: I18N.getLang() === 'en'
        ? 'Reality Clipboard · Cut & paste the world to solve 36 papercraft puzzles!'
        : '《现实剪贴板》十二幕立体纸艺解谜 · 剪下世界一角改写现实！',
      path: '/pages/cover/cover'
    };
  }
});
