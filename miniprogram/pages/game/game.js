const wxBridge = require('../../utils/wx-bridge.js');
const { I18N, RC_CONFIG, Sound, Game } = wxBridge;

Page({
  data: {
    ui: {},
    isLandscape: false,
    canvasStyle: '',
    levelIndex: 0,
    actNum: '01',
    actTitle: '',
    objectiveBarText: '',
    foundCount: 0,
    mode: 'story',
    cutMode: 'smart',
    phase: 'play',
    muted: false,
    activeSlot: 0,
    slot0Label: '',
    slot1Label: '',
    slot0Meta: '',
    slot1Meta: '',
    hasHeld: false,
    canUndo: false,
    canReclaim: false,
    needRot: false,
    needFlip: false,
    needScale: false,
    scaleText: '1×',
    statusTitle: '',
    statusCopy: '',
    drawerOpen: false,
    clearVisible: false,
    clearInfo: {},
    chapters: []
  },

  onLoad() {
    wxBridge.init();
    this.updateOrientation();
    this.refreshI18n();
  },

  onReady() {
    this.mountGame();
  },

  onShow() {
    const app = getApp();
    if (this.game && app.globalData.pendingJump) {
      app.globalData.pendingJump = false;
      if (app.globalData.startMode === 'challenge' && app.globalData.challengeId) {
        this.game.setMode('challenge', app.globalData.challengeId);
      } else {
        this.game.setMode(app.globalData.startMode || 'story');
        this.game.enterLevel(app.globalData.selectedLevel || 0);
      }
      this.setData({ clearVisible: false, drawerOpen: false });
      this.syncUI(true);
    } else if (this.game) {
      this.refreshI18n();
      this.syncUI(true);
    }
  },

  onResize() {
    this.updateOrientation();
    setTimeout(() => this.remeasureCanvas(), 120);
    setTimeout(() => this.remeasureCanvas(), 360);
  },

  onUnload() {
    if (this.game) {
      const app = getApp();
      app.globalData.sessionPieces = this.game.pieces || [];
      this.game.destroy();
      this.game = null;
    }
  },

  updateOrientation() {
    try {
      const info = typeof wx.getWindowInfo === 'function' ? wx.getWindowInfo() : wx.getSystemInfoSync();
      const ww = info.windowWidth || 390;
      const wh = info.windowHeight || 700;
      const isLandscape = ww > wh;
      let cw, ch;
      if (isLandscape) {
        // Reserve compact top bar (~44px) and right-hand thumb panel (~208px) so 16:9 canvas maximizes screen height
        const availW = Math.max(260, ww - 224);
        const availH = Math.max(160, wh - 54);
        cw = Math.floor(Math.min(availW, availH * (960 / 540)));
        ch = Math.floor(cw * (540 / 960));
      } else {
        const availW = Math.max(280, ww - 18);
        cw = Math.floor(availW);
        ch = Math.floor(cw * (540 / 960));
      }
      this.setData({
        isLandscape,
        canvasStyle: `width:${cw}px;height:${ch}px;`
      });
    } catch (e) { /* ignore */ }
  },

  refreshI18n() {
    const keys = [
      'modeStory', 'modeCollage', 'langSwitch', 'objectiveTag', 'slotEmpty',
      'rotate', 'flip', 'cancel', 'exportCollage', 'clearStickers',
      'cutModeSmart', 'cutModeBox', 'reclaim', 'undo', 'hint', 'reset',
      'actClearBadge', 'actClearNew', 'actClearKnown', 'statCuts', 'statTime', 'statHints',
      'btnFinishFolio', 'btnNextAct', 'btnTryAnother', 'codex', 'chaptersTitle'
    ];
    const ui = {};
    keys.forEach(k => { ui[k] = I18N.t(k); });
    wx.setNavigationBarTitle({ title: I18N.getLang() === 'en' ? 'Reality Clipboard' : '现实剪贴板' });
    this.setData({ ui });
  },

  mountGame() {
    const app = getApp();
    const query = wx.createSelectorQuery().in(this);
    query.select('#gameCanvas').fields({ node: true, size: true, rect: true }).exec(res => {
      if (!res || !res[0] || !res[0].node) return;
      const item = res[0];
      const canvasNode = item.node;
      this._canvasNode = canvasNode;
      this._rect = { left: item.left, top: item.top, width: item.width, height: item.height };

      const dpr = wxBridge.getDpr();
      const page = this;

      this.game = new Game({
        isMiniProgram: true,
        mobileMode: true,
        startImmediately: true,
        initialLevel: app.globalData.selectedLevel || 0,
        canvas: canvasNode,
        viewWidth: item.width,
        viewHeight: item.height,
        createCanvas: (w, h) => wxBridge.createOffscreen(w, h),
        storage: wxBridge.wxStorage,
        requestFrame: cb => canvasNode.requestAnimationFrame(cb),
        cancelFrame: id => canvasNode.cancelAnimationFrame(id),
        getDpr: () => dpr,
        isCoarsePointer: () => true,
        isSmallViewport: () => true,
        isDialogOpen: () => page.data.drawerOpen || page.data.clearVisible,
        onUI: () => page.syncUI(false),
        onClear: summary => page.onActClear(summary),
        onFolioOpen: () => {
          app.globalData.sessionPieces = page.game.pieces || [];
          wx.navigateTo({ url: '/pages/codex/codex?tab=folio' });
        }
      });

      if (app.globalData.startMode === 'challenge' && app.globalData.challengeId) {
        this.game.setMode('challenge', app.globalData.challengeId);
      } else if (app.globalData.startMode === 'collage') {
        this.game.setMode('collage');
      }
      this.syncUI(true);
      setTimeout(() => this.remeasureCanvas(), 220);
      setTimeout(() => this.remeasureCanvas(), 500);
    });
  },

  remeasureCanvas() {
    if (!this.game) return;
    const query = wx.createSelectorQuery().in(this);
    query.select('#gameCanvas').fields({ size: true, rect: true }).exec(res => {
      if (!res || !res[0]) return;
      const item = res[0];
      this._rect = { left: item.left, top: item.top, width: item.width, height: item.height };
      this.game.resizeLogical(item.width, item.height, wxBridge.getDpr());
    });
  },

  slotMeta(scrap) {
    if (!scrap) return '';
    const parts = [];
    if (scrap.rotSteps) parts.push(((scrap.rotSteps & 3) * 90) + '°');
    if (scrap.flipX) parts.push('⇄');
    if (scrap.scaleIdx === 0) parts.push('0.6×');
    else if (scrap.scaleIdx === 2) parts.push('1.8×');
    return parts.join(' ');
  },

  slotLabel(scrap) {
    if (!scrap) return '';
    if (scrap.srcId) return I18N.sourceLabel(scrap.srcId, scrap.srcId);
    return I18N.getLang() === 'en' ? 'Cutout' : '自由纸片';
  },

  syncUI(force) {
    const g = this.game;
    if (!g || !g.lv) return;
    const lv = g.lv;
    const held = g.held;
    const reclaim = g.canReclaim();
    const canUndo = !held && !reclaim && lv.stickers.length > 0;
    const hintNow = g.phase === 'play' && lv.hintTimer > 0;
    const focusHint = hintNow ? g.currentHintText() : '';
    const key = [
      I18N.getLang(), g.levelIndex, g.phase, g.mode, g.activeChallenge?.id, g.cutMode,
      g.activeSlot, g.slots[0]?.seed, g.slots[1]?.seed,
      held?.rotSteps, held?.flipX, held?.scaleIdx,
      canUndo, reclaim, focusHint, Sound.muted, g.history.size
    ].join('|');

    if (!force && key === this._lastUiKey) return;
    this._lastUiKey = key;

    const pad = n => String(n).padStart(2, '0');
    const need = g.heldNeedHint();
    const sIdx = held ? (held.scaleIdx ?? 1) : 1;
    const scaleText = sIdx === 2 ? I18N.t('scaleLarge') : sIdx === 0 ? I18N.t('scaleSmall') : I18N.t('scaleNormal');

    let statusTitle = I18N.t('actionIdleTitle');
    let statusCopy = I18N.t('actionIdleCopy');
    if (g.phase !== 'play') {
      statusTitle = I18N.t('actionBusyTitle');
      statusCopy = I18N.t('actionBusyCopy');
    } else if (focusHint) {
      statusTitle = lv.hintLevel >= 3 ? I18N.t('hintTier3') : lv.hintLevel === 2 ? I18N.t('hintTier2') : I18N.t('hintTier1');
      statusCopy = focusHint;
    } else if (held) {
      statusTitle = I18N.t('mobileAimTip');
      statusCopy = need.msg || I18N.t('mobileTapHint');
    } else if (reclaim) {
      statusTitle = I18N.t('actionReclaimTitle');
      statusCopy = I18N.t('actionReclaimCopy');
    }

    let objectiveBarText = I18N.levelObjective(lv.def.id);
    if (g.mode === 'challenge' && g.activeChallenge) {
      objectiveBarText = I18N.challenge(g.activeChallenge.id).desc;
    } else if (g.mode === 'collage') {
      objectiveBarText = I18N.t('collageHint');
    }

    const chapters = RC_CONFIG.LEVELS.map(item => ({
      id: item.id,
      num: pad(item.id),
      title: I18N.levelTitle(item.id),
      dots: item.solutions.map(sid => g.history.has(sid))
    }));

    this.setData({
      levelIndex: g.levelIndex,
      actNum: pad(lv.def.id),
      actTitle: I18N.levelTitle(lv.def.id),
      objectiveBarText,
      foundCount: g.history.size,
      mode: g.mode,
      cutMode: g.cutMode,
      phase: g.phase,
      muted: Sound.muted,
      activeSlot: g.activeSlot,
      slot0Label: this.slotLabel(g.slots[0]),
      slot1Label: this.slotLabel(g.slots[1]),
      slot0Meta: this.slotMeta(g.slots[0]),
      slot1Meta: this.slotMeta(g.slots[1]),
      hasHeld: !!held,
      canUndo,
      canReclaim: reclaim,
      needRot: !!(held && need.needRot),
      needFlip: !!(held && need.needFlip),
      needScale: !!(held && need.needScale),
      scaleText,
      statusTitle,
      statusCopy,
      chapters
    });
  },

  // ---------- 触摸坐标映射 ----------
  touchToLogical(e) {
    const touch = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
    if (!touch || !this._rect || !this._rect.width) return null;
    const rawX = touch.clientX != null ? (touch.clientX - this._rect.left) : touch.x;
    const rawY = touch.clientY != null ? (touch.clientY - this._rect.top) : touch.y;
    return {
      x: (rawX / this._rect.width) * 960,
      y: (rawY / this._rect.height) * 540,
      id: touch.identifier != null ? touch.identifier : 1
    };
  },

  onTouchStart(e) {
    if (!this.game) return;
    const pt = this.touchToLogical(e);
    if (pt) this.game.handlePointerDown(pt.x, pt.y, pt.id, true);
  },

  onTouchMove(e) {
    if (!this.game) return;
    const pt = this.touchToLogical(e);
    if (pt) this.game.handlePointerMove(pt.x, pt.y, pt.id);
  },

  onTouchEnd(e) {
    if (!this.game) return;
    const pt = this.touchToLogical(e);
    if (pt) this.game.handlePointerUp(pt.x, pt.y, pt.id);
  },

  onTouchCancel(e) {
    if (!this.game) return;
    const pt = this.touchToLogical(e);
    this.game.handlePointerCancel(pt ? pt.id : 1);
  },

  // ---------- 过关结算 ----------
  onActClear(summary) {
    const app = getApp();
    app.globalData.sessionPieces = this.game.pieces || [];
    const progressText = summary.actFound >= summary.actTotal
      ? I18N.t('actClearAll')
      : I18N.t('actClearProgress', { found: summary.actFound, total: summary.actTotal });
    let challengeText = '';
    if (summary.challengeStatus === 'passed') challengeText = '🏆 ' + I18N.t('challengeDone');
    else if (summary.challengeStatus === 'missed') challengeText = I18N.t('challengeRetry');

    this.setData({
      clearVisible: true,
      clearInfo: {
        ...summary,
        starsStr: '★'.repeat(summary.stars) + '☆'.repeat(3 - summary.stars),
        progressText,
        challengeText
      }
    });
  },

  onClearNext() {
    Sound.click();
    this.setData({ clearVisible: false });
    if (this.game.levelIndex < RC_CONFIG.LEVELS.length - 1) {
      this.game.enterLevel(this.game.levelIndex + 1);
    } else {
      const app = getApp();
      app.globalData.sessionPieces = this.game.pieces || [];
      wx.navigateTo({ url: '/pages/codex/codex?tab=folio' });
    }
  },

  onClearTryAnother() {
    Sound.click();
    this.setData({ clearVisible: false });
    this.game.enterLevel(this.game.levelIndex);
  },

  // ---------- 工具按钮 ----------
  onSwitchSlot(e) { this.game?.switchSlot(Number(e.currentTarget.dataset.idx) || 0); },
  onRotate() { this.game?.doButton('rotate'); },
  onFlip() { this.game?.doButton('flip'); },
  onScale() { this.game?.doButton('scale'); },
  onCancelHeld() { this.game?.doButton('cancel'); },
  onUndoOrReclaim() { this.game?.doButton(this.data.canReclaim ? 'reclaim' : 'undo'); },
  onHint() { this.game?.doButton('hint'); },
  onReset() { this.setData({ clearVisible: false }); this.game?.doButton('reset'); },
  onToggleCutMode() { this.game?.toggleCutMode(); },
  onToggleSound() { this.game?.doButton('sound'); },
  onToggleLang() { Sound.click(); I18N.toggle(); this.refreshI18n(); this.syncUI(true); },
  onToggleCollage() {
    Sound.click();
    this.setData({ clearVisible: false });
    this.game?.setMode(this.game.mode === 'collage' ? 'story' : 'collage');
    this.syncUI(true);
  },
  onClearStickers() { this.game?.clearAllStickers(); },
  onSaveCollage() {
    if (!this._canvasNode) return;
    wxBridge.saveCanvasToAlbum(this._canvasNode, () => {
      this.game?.unlockAchievement('COLLAGE_STUDIO');
    });
  },
  onOpenCodex() {
    const app = getApp();
    app.globalData.sessionPieces = this.game?.pieces || [];
    this.setData({ clearVisible: false, drawerOpen: false });
    wx.navigateTo({ url: '/pages/codex/codex?tab=codex' });
  },
  onToggleDrawer() { Sound.click(); this.setData({ drawerOpen: !this.data.drawerOpen }); },
  onCloseDrawer() { this.setData({ drawerOpen: false }); },
  onSelectChapter(e) {
    const idx = Number(e.currentTarget.dataset.idx) || 0;
    this.setData({ drawerOpen: false, clearVisible: false });
    this.game?.jumpToLevel(idx);
  },
  noop() {},

  onShareAppMessage() {
    return {
      title: I18N.getLang() === 'en'
        ? `Reality Clipboard · Playing Act ${this.data.actNum}: ${this.data.actTitle}`
        : `我正在玩《现实剪贴板》第 ${this.data.actNum} 幕「${this.data.actTitle}」，你也来试试！`,
      path: '/pages/cover/cover'
    };
  }
});
