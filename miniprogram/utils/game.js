(function (root, factory) {
  const RC_CONFIG = root.RC_CONFIG || (typeof require === 'function' ? require('./config.js') : null);
  const U = root.U || (typeof require === 'function' ? require('./util.js') : null);
  const Sound = root.Sound || (typeof require === 'function' ? require('./audio.js') : null);
  const Art = root.Art || (typeof require === 'function' ? require('./art.js') : null);
  const ArtExtra = root.ArtExtra || (typeof require === 'function' ? require('./art-extra.js') : null);
  const I18N = root.I18N || (typeof require === 'function' ? require('./i18n.js') : null);
  const api = factory(RC_CONFIG, U, Sound, Art, ArtExtra, I18N, root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.Game = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (RC_CONFIG, U, Sound, Art, ArtExtra, I18N, root) {
  const { HUD, LEVELS, INK, SCALES, SCALE_CYCLE, SOLUTION_NAMES, ACHIEVEMENTS, CHALLENGES } = RC_CONFIG;
  const FONT = Art.FONT;

  function defaultPlatform() {
    return {
      isMiniProgram: false,
      canvas: typeof document !== 'undefined' ? document.getElementById('game') : null,
      createCanvas(w, h) {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        return c;
      },
      storage: {
        get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
      },
      requestFrame(cb) { return requestAnimationFrame(cb); },
      cancelFrame(id) { cancelAnimationFrame(id); },
      getDpr() { return (typeof window !== 'undefined' && window.devicePixelRatio) ? Math.min(2, window.devicePixelRatio) : 1; },
      isCoarsePointer() { return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches; },
      isSmallViewport() { return typeof window !== 'undefined' && window.innerWidth <= 820; },
      isDialogOpen() {
        const d = typeof document !== 'undefined' && document.getElementById('folio');
        return !!(d && d.open);
      }
    };
  }

  class Game {
    constructor(platformOverride) {
      this.plat = Object.assign(defaultPlatform(), platformOverride || {});
      this.canvas = this.plat.canvas;
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.clean = this.plat.createCanvas(960, 540);
      this.cctx = this.clean.getContext('2d');

      this.time = 0;
      this.last = 0;
      this.sx = 1;
      this.sy = 1;
      this.epoch = 0;
      this.phase = 'play'; // play | solving | cheer | cleared | portfolio
      this.mode = 'story'; // story | challenge | collage
      this.activeChallenge = null;
      this.cutMode = 'smart'; // smart | box
      this.levelIndex = 0;
      this.lv = null;

      // Dual-slot clipboard
      this.slots = [null, null];
      this.activeSlot = 0;

      this.gesture = null;
      this.selection = null;
      this.snapSource = null;
      this.hoverSource = null;
      this.press = null;
      this.bubble = null;
      this.thumbFly = null;
      this.pointer = { x: 0, y: 0, in: false };
      this.pointerId = null;

      this.pieces = [];
      this.solvedPiece = null;
      this.history = this.loadSet('rc.history');
      this.achievements = this.loadSet('rc.ach');
      this.noHintHistory = this.loadSet('rc.noHint');
      this.completedChallenges = this.loadSet('rc.challenges');
      this.actStars = this.loadMap('rc.stars');
      this.globalTurn = -1;
      this.tutorialOn = false;
      this.touch = !!this.plat.isCoarsePointer();
      this.mobileMode = !!(this.plat.mobileMode || this.plat.isMiniProgram || this.plat.isSmallViewport());
      // Desktop already has the bottom dual-slot workbench dock, so hide the bulky in-canvas clipboard by default to avoid occluding right-side props (e.g. Act 12 Goal Arch).
      this.showCanvasClipboard = !!this.plat.showCanvasClipboard;

      this.fx = [];
      this.banner = null;
      this.toast = null;
      this.transition = null;
      this.coverOpen = !this.plat.startImmediately;
      this.hasStarted = !!this.plat.startImmediately;
      this.rafId = 0;
      this.destroyed = false;

      this.onUI = this.plat.onUI || null;
      this.onClear = this.plat.onClear || null;
      this.onFolioOpen = this.plat.onFolioOpen || null;

      if (this.plat.isMiniProgram) {
        this.resizeLogical(this.plat.viewWidth || 960, this.plat.viewHeight || 540, this.plat.getDpr());
      } else {
        this.resize();
        this.bindEvents();
      }
      this.enterLevel(this.plat.initialLevel || 0);
      this.startLoop();
    }

    get held() { return this.slots[this.activeSlot] || null; }
    set held(v) { this.slots[this.activeSlot] = v || null; }

    get HUD() { return HUD; }

    t(key, params) { return I18N ? I18N.t(key, params) : key; }
    ct(key) { return I18N ? I18N.canvasText(key) : key; }
    tt(key) { return I18N ? I18N.taunt(key) : key; }

    // ---------- 存储 ----------
    loadSet(key) {
      try {
        const raw = this.plat.storage.get(key);
        return new Set(raw ? JSON.parse(raw) : []);
      } catch (e) { return new Set(); }
    }
    saveSet(key, set) {
      try { this.plat.storage.set(key, JSON.stringify([...set])); } catch (e) { /* ignore */ }
    }
    loadMap(key) {
      try {
        const raw = this.plat.storage.get(key);
        return raw ? JSON.parse(raw) : {};
      } catch (e) { return {}; }
    }
    saveMap(key, obj) {
      try { this.plat.storage.set(key, JSON.stringify(obj)); } catch (e) { /* ignore */ }
    }

    totalStars() {
      return Object.values(this.actStars).reduce((a, b) => a + (Number(b) || 0), 0);
    }

    unlockAchievement(id) {
      if (this.achievements.has(id)) return;
      const ach = ACHIEVEMENTS.find(a => a.id === id);
      if (!ach) return;
      this.achievements.add(id);
      this.saveSet('rc.ach', this.achievements);
      const loc = I18N ? I18N.achievement(id) : ach;
      this.toast = { title: this.t('achUnlock', { name: loc.name }), desc: loc.desc, t: 0, dur: 2900 };
      Sound.stamp();
      this.onUI?.();
    }

    tutorialSeen() { return this.plat.storage.get('rc.seenCut') === '1'; }
    markTutorial() { this.plat.storage.set('rc.seenCut', '1'); }

    isSingleton(src) {
      return !!(src && (src.singleton || src.id === 'title' || src.id === 'note' || src.id === 'ruler'
        || src.id === 'walker_self' || src.id === 'goal_arch' || src.id === 'balcony_key'
        || src.id === 'walker_mini' || src.id === 'title12'));
    }

    walkerRect() {
      const w = this.lv && this.lv.walker;
      if (!w) return { x: 0, y: 0, w: 0, h: 0 };
      return { x: w.x - 15, y: w.y - 48, w: 30, h: 48 };
    }

    sourceRect(s) {
      if (!s) return { x: 0, y: 0, w: 0, h: 0 };
      return (s.id === 'walker_self' || s.id === 'walker_mini') ? this.walkerRect() : s.rect;
    }

    isMetaSource(s) {
      return !!(s && (s.id === 'title' || s.id === 'note' || s.id === 'ruler' || s.id === 'walker_self'
        || s.id === 'walker_mini' || s.id === 'goal_arch' || s.id === 'title12' || s.id === 'balcony_key'));
    }

    // ---------- 模式切换 ----------
    setMode(mode, challengeId = null) {
      this.mode = mode || 'story';
      if (this.mode === 'challenge') {
        const ch = CHALLENGES.find(c => c.id === challengeId) || CHALLENGES[0];
        this.activeChallenge = ch;
        this.enterLevel(ch.levelIdx);
      } else {
        this.activeChallenge = null;
        if (this.mode === 'collage') {
          this.showBubble(this.t('collageHint'), 480, 140);
        }
        this.onUI?.();
      }
    }

    setCutMode(m) {
      this.cutMode = m === 'box' ? 'box' : 'smart';
      Sound.click();
      this.onUI?.();
    }

    toggleCutMode() {
      this.setCutMode(this.cutMode === 'smart' ? 'box' : 'smart');
    }

    switchSlot(idx) {
      const next = idx === 1 ? 1 : 0;
      if (this.activeSlot !== next) {
        this.activeSlot = next;
        Sound.click();
        this.onUI?.();
      }
    }

    clearAllStickers() {
      if (!this.lv) return;
      this.lv.stickers = [];
      this.lv.stuckOrder = [];
      this.lv.sources.forEach(s => {
        if (s.state === 'stuck') {
          s.state = 'origin';
          s.stuckSticker = null;
        }
      });
      Sound.take();
      this.onUI?.();
    }

    // ---------- 关卡进入 ----------
    enterLevel(i) {
      this.epoch++;
      if (!this.plat.isMiniProgram && this.pointerId !== null && this.canvas) {
        try { this.canvas.releasePointerCapture(this.pointerId); } catch (e) { /* ignore */ }
        this.pointerId = null;
      }
      this.levelIndex = U.clamp(i, 0, LEVELS.length - 1);
      const def = JSON.parse(JSON.stringify(LEVELS[this.levelIndex]));
      const lv = {
        def,
        walker: {
          x: def.startX, y: def.startY, dir: 1, phase: 0, moving: true,
          mode: 'walk', targetX: def.blockX, targetY: null, speed: 165,
          approachDone: false, umbrella: false, hidden: false,
          savedX: def.startX, savedY: def.startY
        },
        cars: def.id === 1 ? [null, null] : null,
        carTimer: [0.25, 1.35],
        trafficHalt: false,
        catX: 516, catY: 404, catState: 'sleep', catDir: 1,
        sources: def.sources.map(s => ({
          ...s, state: 'origin', stuckSticker: null, heldScrap: null
        })),
        stickers: [],
        stuckOrder: [],
        cutScrap: null,
        cut: null,
        runner: null,
        solved: null,
        noteHidden: true,
        notePulse: 0,
        hintTimer: 0,
        hintLevel: 0,
        hintSolId: null,
        hintStateMsg: null,
        hintSpotlight: null,
        hintTargetSpotlight: null,
        hintsUsed: 0,
        cutsUsed: 0,
        elapsed: 0,
        cheerT: 0,
        frameObjects: []
      };
      this.lv = lv;
      this.phase = 'play';
      this.slots = [null, null];
      this.activeSlot = 0;
      this.gesture = null;
      this.selection = null;
      this.snapSource = null;
      this.hoverSource = null;
      this.press = null;
      this.bubble = null;
      this.thumbFly = null;
      this.solvedPiece = null;
      this.banner = null;
      this.fx = [];
      this.transition = { t: 0, dur: 0.24 };
      this.tutorialOn = this.levelIndex === 0 && !this.tutorialSeen() && this.mode === 'story';
      this.onUI?.();
    }

    jumpToLevel(i) {
      if (!this.plat.isMiniProgram && typeof document !== 'undefined') {
        const dialog = document.getElementById('folio');
        if (dialog && dialog.open) dialog.close();
      }
      if (this.mode === 'challenge') {
        this.mode = 'story';
        this.activeChallenge = null;
      }
      Sound.click();
      this.hasStarted = true;
      this.enterLevel(i);
    }

    setCoverOpen(v) { this.coverOpen = !!v; }

    startFromCover(levelIdx) {
      this.coverOpen = false;
      this.hasStarted = true;
      Sound.init();
      Sound.cut();
      if (levelIdx != null) this.enterLevel(levelIdx);
      else this.onUI?.();
    }

    // ---------- 粒子 ----------
    spawnFx(x, y, count, colors, kind = 'confetti', speed = 90) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.4 + Math.random() * 0.8);
        this.fx.push({
          x, y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - (kind === 'confetti' ? 60 : 20),
          g: kind === 'heart' ? -30 : 220,
          size: kind === 'ring' ? 22 : (4 + Math.random() * 5),
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 8,
          color: colors[i % colors.length],
          kind, t: 0,
          dur: kind === 'heart' ? 0.9 : (0.45 + Math.random() * 0.45)
        });
      }
    }

    // ---------- 画布适配 ----------
    resizeLogical(viewW, viewH, dpr = 1) {
      const bw = Math.max(1, Math.round(viewW * dpr));
      const bh = Math.max(1, Math.round(viewH * dpr));
      if (this.canvas && (this.canvas.width !== bw || this.canvas.height !== bh)) {
        this.canvas.width = bw;
        this.canvas.height = bh;
      }
      if (this.clean.width !== bw || this.clean.height !== bh) {
        this.clean.width = bw;
        this.clean.height = bh;
      }
      this.sx = bw / 960;
      this.sy = bh / 540;
      this.mobileMode = !!(this.plat.mobileMode || this.plat.isMiniProgram || viewW <= 760);
    }

    resize() {
      if (!this.canvas || this.plat.isMiniProgram) return;
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      this.mobileMode = !!(this.plat.mobileMode || this.plat.isSmallViewport());
      const dpr = this.plat.getDpr();
      const bw = Math.max(1, Math.round(rect.width * dpr));
      const bh = Math.max(1, Math.round(rect.height * dpr));
      if (this.canvas.width !== bw || this.canvas.height !== bh || this.clean.width !== bw || this.clean.height !== bh) {
        this.canvas.width = bw;
        this.canvas.height = bh;
        this.clean.width = bw;
        this.clean.height = bh;
        this.gesture = null;
        this.selection = null;
        this.press = null;
        this.pointerId = null;
      }
      this.sx = bw / 960;
      this.sy = bh / 540;
      this.onUI?.();
    }

    toLogical(e) {
      const r = this.canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (960 / r.width),
        y: (e.clientY - r.top) * (540 / r.height)
      };
    }

    // ---------- Web 事件绑定 ----------
    bindEvents() {
      const c = this.canvas;
      if (!c) return;
      c.addEventListener('pointerdown', e => {
        if (e.pointerType === 'touch') this.touch = true;
        const p = this.toLogical(e);
        this.handlePointerDown(p.x, p.y, e.pointerId, e.pointerType === 'touch');
        try { c.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      });
      c.addEventListener('pointermove', e => {
        const p = this.toLogical(e);
        this.handlePointerMove(p.x, p.y, e.pointerId);
      });
      c.addEventListener('pointerup', e => {
        const p = this.toLogical(e);
        try { c.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        this.handlePointerUp(p.x, p.y, e.pointerId);
      });
      c.addEventListener('pointercancel', e => this.handlePointerCancel(e.pointerId));
      c.addEventListener('lostpointercapture', e => this.handlePointerCancel(e.pointerId));
      c.addEventListener('pointerleave', () => { this.pointer.in = false; this.hoverSource = null; });
      c.addEventListener('pointerenter', () => { this.pointer.in = true; });
      c.addEventListener('contextmenu', e => {
        e.preventDefault();
        if (this.phase === 'play') this.cancelGesture();
      });
      window.addEventListener('keydown', e => {
        Sound.init();
        if (e.repeat) return;
        if (this.coverOpen) return;
        if (this.plat.isDialogOpen()) return;
        if (this.phase !== 'play') return;
        const k = e.key.toLowerCase();
        if (k === 'r') this.enterLevel(this.levelIndex);
        else if (e.key === 'Escape') this.cancelGesture();
        else if (k === 'e') this.rotateHeld();
        else if (k === 'f') this.flipHeld();
        else if (k === 's' || e.key === '=' || e.key === '+') this.scaleHeld(k === 's' ? null : 1);
        else if (e.key === '-') this.scaleHeld(-1);
        else if (k === 'z') this.undoSticker();
        else if (k === 'h') this.showHint();
        else if (k === '1') this.switchSlot(0);
        else if (k === '2') this.switchSlot(1);
        else if (k === 'q') this.toggleCutMode();
      });
      c.addEventListener('wheel', e => {
        if (this.held && this.phase === 'play') {
          e.preventDefault();
          this.scaleHeld(e.deltaY < 0 ? 1 : -1);
        }
      }, { passive: false });
      window.addEventListener('resize', () => this.resize());
      if (window.ResizeObserver) {
        new ResizeObserver(() => this.resize()).observe(c);
      }
    }

    noteShown() {
      const src = this.lv && this.lv.sources.find(s => s.id === 'note');
      return this.lv && this.lv.def.id === 3 && src && src.state === 'origin' && !this.lv.noteHidden;
    }

    hintBannerRect() {
      if (this.lv && this.lv.def.id === 3 && this.noteShown()) {
        return HUD.hintBannerRight || HUD.hintBanner;
      }
      return HUD.hintBanner;
    }

    hintBannerShown() {
      return !!(this.lv && this.lv.hintTimer > 0 && this.currentHintText());
    }

    // ---------- 通用逻辑坐标输入接口（Web 与微信小程序共用！） ----------
    pickRegion(p) {
      if (this.lv.def.id === 3 || this.lv.def.id === 12) {
        const sid = this.lv.def.id === 3 ? 'title' : 'title12';
        const src = this.lv.sources.find(s => s.id === sid);
        if (U.contains(HUD.titlePaper, p.x, p.y)) {
          return src && src.state === 'origin' ? HUD.titlePaper : null;
        }
      }
      if (this.lv.def.id === 8) {
        const rulerSrc = this.lv.sources.find(s => s.id === 'ruler');
        if (U.contains(HUD.rulerPaper, p.x, p.y)) {
          return rulerSrc && rulerSrc.state === 'origin' ? HUD.rulerPaper : null;
        }
        if (U.contains(HUD.titlePaper, p.x, p.y)) {
          this.showBubble(this.tt('titleBusy8'), p.x, 58);
          return null;
        }
      }
      if (U.contains(HUD.scene, p.x, p.y)) return HUD.scene;
      return null;
    }

    findSourceAtPoint(x, y, pad = 10, includeMeta = true) {
      if (!this.lv) return null;
      let hit = null;
      let bestArea = Infinity;
      for (const s of this.lv.sources) {
        if (s.state !== 'origin' || (s.id === 'note' && this.lv.noteHidden)) continue;
        if (!includeMeta && this.isMetaSource(s)) continue;
        const r = this.sourceRect(s);
        const er = U.expandRect(r, pad);
        if (U.contains(er, x, y)) {
          const area = r.w * r.h;
          if (area < bestArea) { bestArea = area; hit = s; }
        }
      }
      return hit;
    }

    matchSourceForRect(rect) {
      const lv = this.lv;
      if (!lv || !rect || rect.w < 24 - 1e-6 || rect.h < 24 - 1e-6) return null;
      const selArea = rect.w * rect.h;
      let best = null;
      lv.sources.forEach((s, idx) => {
        if (s.state !== 'origin' || (s.id === 'note' && lv.noteHidden)) return;
        const sRect = this.sourceRect(s);
        const I = U.overlap(rect, sRect);
        if (I <= 0) return;
        const sa = sRect.w * sRect.h;
        if (I / sa >= 0.30 - 1e-9 || I / selArea >= 0.45 - 1e-9) {
          const iou = I / (sa + selArea - I);
          if (!best || iou > best.iou + 1e-9
            || (Math.abs(iou - best.iou) < 1e-9 && (I > best.I + 1e-9
              || (Math.abs(I - best.I) < 1e-9 && idx < best.idx)))) {
            best = { s, idx, I, iou };
          }
        }
      });
      return best;
    }

    getAimPoint(rawX, rawY, isDrag) {
      if ((this.touch || this.mobileMode) && isDrag) {
        return {
          x: U.clamp(rawX, HUD.scene.x + 12, HUD.scene.x + HUD.scene.w - 12),
          y: U.clamp(rawY - 56, HUD.scene.y + 12, HUD.scene.y + HUD.scene.h - 12)
        };
      }
      return { x: rawX, y: rawY };
    }

    handlePointerDown(x, y, pid = 1, isTouch = false) {
      if (this.phase !== 'play') return;
      if (this.pointerId !== null) return;
      Sound.init();
      if (isTouch) this.touch = true;
      const p = { x, y };
      this.pointerId = pid;
      this.pointer = { x: p.x, y: p.y, in: true };

      // In desktop mode, allow clicking in-canvas clipboard controls only when visible
      if (!this.mobileMode && this.showCanvasClipboard) {
        if (U.contains(HUD.slotTabs[0], p.x, p.y)) { this.press = { btn: 'slot0', x0: p.x, y0: p.y }; return; }
        if (U.contains(HUD.slotTabs[1], p.x, p.y)) { this.press = { btn: 'slot1', x0: p.x, y0: p.y }; return; }
        if (this.held) {
          if (U.contains(HUD.rotBtn, p.x, p.y)) { this.press = { btn: 'rotate', x0: p.x, y0: p.y }; return; }
          if (U.contains(HUD.flipBtn, p.x, p.y)) { this.press = { btn: 'flip', x0: p.x, y0: p.y }; return; }
          if (U.contains(HUD.scaleBtn, p.x, p.y)) { this.press = { btn: 'scale', x0: p.x, y0: p.y }; return; }
          if (U.contains(HUD.cancelBtn, p.x, p.y)) { this.press = { btn: 'cancel', x0: p.x, y0: p.y }; return; }
        } else {
          if (this.canReclaim() && U.contains(HUD.reclaim, p.x, p.y)) {
            this.press = { btn: 'reclaim', x0: p.x, y0: p.y }; return;
          }
          if (!this.canReclaim() && this.lv.stickers.length > 0 && U.contains(HUD.reclaim, p.x, p.y)) {
            this.press = { btn: 'undo', x0: p.x, y0: p.y }; return;
          }
        }
        if (U.contains(HUD.clipboard, p.x, p.y)) {
          this.press = { btn: 'card', x0: p.x, y0: p.y }; return;
        }
      }

      if (this.noteShown() && U.contains(HUD.hintClose, p.x, p.y)) {
        this.press = { btn: 'hintclose', x0: p.x, y0: p.y }; return;
      }
      if (this.hintBannerShown() && U.contains(this.hintBannerRect(), p.x, p.y)) {
        this.press = { btn: 'bannerclose', x0: p.x, y0: p.y }; return;
      }

      if (this.held) {
        this.gesture = { kind: 'paste', x0: p.x, y0: p.y, x: p.x, y: p.y, dragged: false };
        return;
      }

      const region = this.pickRegion(p);
      if (region) {
        this.gesture = { kind: 'select', region, x0: p.x, y0: p.y, x: p.x, y: p.y };
        this.selection = { x: p.x, y: p.y, w: 0, h: 0 };
        this.snapSource = null;
      }
    }

    handlePointerMove(x, y, pid = 1) {
      const p = { x, y };
      if (this.pointerId === null || pid === this.pointerId) {
        this.pointer = { x: p.x, y: p.y, in: true };
      }

      // Passive hover highlight for non-meta objects in Smart mode (desktop)
      if (!this.gesture && !this.held && this.phase === 'play' && this.cutMode === 'smart' && !this.touch) {
        this.hoverSource = this.findSourceAtPoint(p.x, p.y, 6, false);
      } else {
        this.hoverSource = null;
      }

      if (pid !== this.pointerId || !this.gesture) return;
      if (this.gesture.kind === 'select') {
        const r = this.gesture.region;
        this.gesture.x = U.clamp(p.x, r.x, r.x + r.w);
        this.gesture.y = U.clamp(p.y, r.y, r.y + r.h);
        this.selection = U.normRect(this.gesture.x0, this.gesture.y0, this.gesture.x, this.gesture.y);
        const m = this.matchSourceForRect(this.selection);
        const nextSrc = m ? m.s : null;
        if (nextSrc && nextSrc !== this.snapSource) Sound.snap();
        this.snapSource = nextSrc;
      } else {
        this.gesture.x = p.x;
        this.gesture.y = p.y;
        if (U.dist(this.gesture.x0, this.gesture.y0, p.x, p.y) > 10) {
          this.gesture.dragged = true;
        }
      }
    }

    handlePointerUp(x, y, pid = 1) {
      if (pid !== this.pointerId) return;
      this.pointerId = null;
      const p = { x, y };

      if (this.gesture) {
        const g = this.gesture;
        if (g.kind === 'select') {
          const r = this.selection;
          this.gesture = null;
          this.selection = null;
          this.snapSource = null;
          if (r && r.w >= 24 - 1e-6 && r.h >= 24 - 1e-6) {
            this.capture(r);
          } else if (this.cutMode === 'smart') {
            // Quick Smart Tap-Cut!
            const hit = this.findSourceAtPoint(p.x, p.y, this.touch ? 18 : 10, true);
            if (hit) {
              const sr = this.sourceRect(hit);
              const pad = this.isMetaSource(hit) ? 2 : 5;
              const reg = (hit.id === 'title' || hit.id === 'title12') ? HUD.titlePaper
                : hit.id === 'ruler' ? HUD.rulerPaper : HUD.scene;
              const rx0 = U.clamp(sr.x - pad, reg.x, reg.x + reg.w);
              const ry0 = U.clamp(sr.y - pad, reg.y, reg.y + reg.h);
              const rx1 = U.clamp(sr.x + sr.w + pad, reg.x, reg.x + reg.w);
              const ry1 = U.clamp(sr.y + sr.h + pad, reg.y, reg.y + reg.h);
              this.capture({ x: rx0, y: ry0, w: Math.max(24, rx1 - rx0), h: Math.max(24, ry1 - ry0) });
            } else if (r && (r.w > 8 || r.h > 8)) {
              Sound.deny();
              this.showBubble(this.tt('tooSmall'), p.x, p.y);
            }
          } else if (r && (r.w > 8 || r.h > 8)) {
            Sound.deny();
            this.showBubble(this.tt('tooSmall'), p.x, p.y);
          }
        } else {
          // Paste on tap OR drag-release!
          const aim = this.getAimPoint(p.x, p.y, g.dragged);
          this.gesture = null;
          const hitClip = !this.mobileMode && this.showCanvasClipboard && U.contains(HUD.clipboard, aim.x, aim.y);
          if (U.contains(HUD.scene, aim.x, aim.y) && !hitClip) {
            this.paste(aim.x, aim.y);
          }
        }
        return;
      }

      if (this.press) {
        const pr = this.press;
        this.press = null;
        const moved = U.dist(pr.x0, pr.y0, p.x, p.y);
        const tapTol = this.touch ? 20 : 8;
        let same = false;
        if (pr.btn === 'slot0') same = this.showCanvasClipboard && U.contains(HUD.slotTabs[0], p.x, p.y);
        else if (pr.btn === 'slot1') same = this.showCanvasClipboard && U.contains(HUD.slotTabs[1], p.x, p.y);
        else if (pr.btn === 'reclaim') same = this.showCanvasClipboard && this.canReclaim() && U.contains(HUD.reclaim, p.x, p.y);
        else if (pr.btn === 'undo') same = this.showCanvasClipboard && !this.held && !this.canReclaim() && this.lv.stickers.length > 0 && U.contains(HUD.reclaim, p.x, p.y);
        else if (pr.btn === 'rotate') same = this.showCanvasClipboard && !!this.held && U.contains(HUD.rotBtn, p.x, p.y);
        else if (pr.btn === 'flip') same = this.showCanvasClipboard && !!this.held && U.contains(HUD.flipBtn, p.x, p.y);
        else if (pr.btn === 'scale') same = this.showCanvasClipboard && !!this.held && U.contains(HUD.scaleBtn, p.x, p.y);
        else if (pr.btn === 'cancel') same = this.showCanvasClipboard && !!this.held && U.contains(HUD.cancelBtn, p.x, p.y);
        else if (pr.btn === 'hintclose') same = this.noteShown() && U.contains(HUD.hintClose, p.x, p.y);
        else if (pr.btn === 'bannerclose') same = this.hintBannerShown() && U.contains(this.hintBannerRect(), p.x, p.y);
        else if (pr.btn === 'card') same = this.showCanvasClipboard && U.contains(HUD.clipboard, p.x, p.y);

        if (same && moved < tapTol) this.doButton(pr.btn);
      }
    }

    handlePointerCancel(pid = 1) {
      if (pid !== this.pointerId) return;
      this.pointerId = null;
      this.gesture = null;
      this.selection = null;
      this.snapSource = null;
      this.press = null;
    }

    releaseScrap(h) {
      if (!h) return;
      const src = h.srcId && this.lv && this.lv.sources.find(s => s.id === h.srcId);
      if (src && this.isSingleton(src) && src.state === 'held') {
        src.state = 'origin';
        if (src.id === 'walker_self' || src.id === 'walker_mini') {
          this.lv.walker.hidden = false;
          if (!this.lv.walker.approachDone) this.walkTo(this.lv.def.blockX, 165);
        }
      }
    }

    cancelGesture() {
      if (this.gesture) {
        this.gesture = null;
        this.selection = null;
        this.snapSource = null;
        return;
      }
      if (this.held) {
        this.releaseScrap(this.held);
        this.held = null;
        this.thumbFly = null;
        this.onUI?.();
      }
    }

    scaleHeld(step) {
      if (!this.held || this.phase !== 'play') return;
      const cur = this.held.scaleIdx ?? 1;
      const nextIdx = step == null ? SCALE_CYCLE[cur] : U.clamp(cur + step, 0, SCALES.length - 1);
      if (nextIdx === cur && step != null) return;
      this.held.scaleIdx = nextIdx;
      this.held.scale = SCALES[nextIdx];
      if (nextIdx > cur || (cur === 0 && nextIdx === 1) || nextIdx === 2) Sound.scaleUp();
      else Sound.scaleDown();
      this.unlockAchievement('SCALER');
      this.refreshLiveStateHint();
      this.onUI?.();
    }

    rotateHeld() {
      if (!this.held || this.phase !== 'play') return;
      const next = U.rotateCW(this.held.rotSteps, this.held.flipX);
      this.held.rotSteps = next.rotSteps;
      this.held.flipX = next.flipX;
      Sound.rotate();
      this.unlockAchievement('TRANSFORM');
      this.refreshLiveStateHint();
      this.onUI?.();
    }

    flipHeld() {
      if (!this.held || this.phase !== 'play') return;
      const next = U.flipH(this.held.rotSteps, this.held.flipX);
      this.held.rotSteps = next.rotSteps;
      this.held.flipX = next.flipX;
      Sound.flip();
      this.unlockAchievement('TRANSFORM');
      this.refreshLiveStateHint();
      this.onUI?.();
    }

    undoSticker() {
      if (this.held || this.phase !== 'play' || !this.lv.stickers.length) return;
      const last = this.lv.stickers[this.lv.stickers.length - 1];
      const src = last.srcId && this.lv.sources.find(s => s.id === last.srcId);
      if (src && this.isSingleton(src) && src.state === 'stuck') {
        this.reclaim();
        return;
      }
      this.lv.stickers.pop();
      const c = U.center(last.rect);
      this.spawnFx(c.x, c.y, 6, [INK.white, INK.paper, INK.ochre], 'dust', 60);
      Sound.take();
      this.onUI?.();
    }

    doButton(btn) {
      switch (btn) {
        case 'slot0': this.switchSlot(0); break;
        case 'slot1': this.switchSlot(1); break;
        case 'reset': Sound.click(); this.enterLevel(this.levelIndex); break;
        case 'hint': Sound.click(); this.showHint(); break;
        case 'sound': Sound.init(); Sound.setMuted(!Sound.muted); Sound.click(); this.onUI?.(); break;
        case 'bgm': Sound.init(); Sound.setBgm(!Sound.bgmOn); Sound.click(); this.onUI?.(); break;
        case 'reclaim': this.reclaim(); break;
        case 'undo': this.undoSticker(); break;
        case 'rotate': this.rotateHeld(); break;
        case 'flip': this.flipHeld(); break;
        case 'scale': this.scaleHeld(); break;
        case 'cancel': Sound.click(); this.cancelGesture(); break;
        case 'hintclose': this.lv.noteHidden = true; Sound.click(); break;
        case 'bannerclose': this.lv.hintTimer = 0; this.lv.hintStateMsg = null; this.lv.hintSpotlight = null; this.lv.hintTargetSpotlight = null; Sound.click(); break;
        default: break;
      }
    }

    // ---------- 状态感知 AI 提示引擎（State-Space Reasoning + 三段渐进提示） ----------
    findTargetZoneForTag(tag) {
      const lv = this.lv;
      if (!lv || !tag) return null;
      const tgt = lv.def.targets.find(t => t.accepts.includes(tag));
      return tgt ? tgt.zone : null;
    }

    evaluateScrapDelta(scrap) {
      const lv = this.lv;
      if (!scrap || !lv || !scrap.tag) return null;
      const tgt = lv.def.targets.find(t => t.accepts.includes(scrap.tag));
      if (!tgt) return null;
      const sIdx = scrap.scaleIdx ?? 1;
      const needFlip = lv.def.id === 6 && scrap.tag === 'arrow_strip'
        && U.transformDir(-1, 0, scrap.flipX, scrap.rotSteps)[0] !== 1;
      const needRot = (lv.def.id === 7 && scrap.tag === 'door_art'
        && U.transformDir(-1, 0, scrap.flipX, scrap.rotSteps)[1] !== -1)
        || (lv.def.id === 1 && scrap.tag === 'tree_trunk' && ((scrap.rotSteps || 0) & 1) !== 1);
      const needScaleUp = ((lv.def.id === 9 && (scrap.tag === 'mini_key' || scrap.tag === 'mini_plane'))
        || (lv.def.id === 12 && scrap.tag === 'washi_tape')
        || (lv.def.id === 3 && scrap.tag === 'sign_board')
        || (lv.def.id === 8 && scrap.tag === 'draft_note')) && sIdx !== 2;
      const needScaleDown = (lv.def.id === 9 && scrap.tag === 'walker_mini' && sIdx !== 0);
      return { tgt, needRot, needFlip, needScaleUp, needScaleDown, needScale: needScaleUp || needScaleDown };
    }

    analyzeStateForHint() {
      const lv = this.lv;
      if (!lv) return null;

      // Priority 1: Active held scrap solves a target -> exact real-time transform/drop guidance
      if (this.held && this.held.tag) {
        const d = this.evaluateScrapDelta(this.held);
        if (d) {
          const src = lv.sources.find(s => s.id === this.held.srcId);
          const label = src ? (I18N ? I18N.sourceLabel(src.id, src.label) : src.label) : '';
          let key = 'aiReadyPaste';
          if (d.needRot) key = 'aiNeedRot';
          else if (d.needFlip) key = 'aiNeedFlip';
          else if (d.needScaleUp) key = 'aiNeedScaleUp';
          else if (d.needScaleDown) key = 'aiNeedScaleDown';
          return {
            kind: 'state',
            msg: this.t(key, { label }),
            targetZone: d.tgt.zone
          };
        }
      }

      // Priority 2: Other clipboard slot already holds a usable scrap
      const otherIdx = this.activeSlot === 0 ? 1 : 0;
      const otherScrap = this.slots[otherIdx];
      if (otherScrap && otherScrap.tag) {
        const d = this.evaluateScrapDelta(otherScrap);
        if (d) {
          const src = lv.sources.find(s => s.id === otherScrap.srcId);
          const label = src ? (I18N ? I18N.sourceLabel(src.id, src.label) : src.label) : '';
          return {
            kind: 'state',
            msg: this.t('aiSwitchSlot', { slot: otherIdx === 0 ? '①' : '②', label }),
            targetZone: d.tgt.zone
          };
        }
      }

      // Priority 3: Key singleton scrap was pasted in wrong spot -> tell player to reclaim
      if (this.canReclaim()) {
        const lastId = lv.stuckOrder[lv.stuckOrder.length - 1];
        const stuckSrc = lv.sources.find(s => s.id === lastId && s.state === 'stuck')
          || lv.sources.find(s => s.state === 'stuck');
        if (stuckSrc) {
          const label = I18N ? I18N.sourceLabel(stuckSrc.id, stuckSrc.label) : stuckSrc.label;
          return {
            kind: 'state',
            msg: this.t('aiReclaimHint', { label }),
            targetZone: this.findTargetZoneForTag(stuckSrc.tag)
          };
        }
      }

      return null;
    }

    refreshLiveStateHint() {
      const lv = this.lv;
      if (!lv || lv.hintTimer <= 0 || lv.hintLevel !== 4) return;
      const res = this.analyzeStateForHint();
      if (res) {
        lv.hintStateMsg = res.msg;
        lv.hintTimer = Math.max(lv.hintTimer, 5.5);
        lv.hintTargetSpotlight = res.targetZone ? { rect: res.targetZone, t: 5.5 } : null;
      }
    }

    pickHintSolution() {
      const lv = this.lv;
      if (this.mode === 'challenge' && this.activeChallenge) {
        return this.activeChallenge.acceptSolutions[0];
      }
      const unfound = lv.def.solutions.find(sid => !this.history.has(sid));
      return unfound || null;
    }

    showHint() {
      const lv = this.lv;
      // 1. Check live state-aware AI reasoning first (when player holds/misplaced a key scrap)
      const stateHint = this.analyzeStateForHint();
      if (stateHint) {
        lv.hintLevel = 4; // 4 = real-time AI state reasoning mode
        lv.hintStateMsg = stateHint.msg;
        lv.hintSolId = null;
        lv.hintTimer = 6.5;
        lv.hintSpotlight = null;
        lv.hintTargetSpotlight = stateHint.targetZone ? { rect: stateHint.targetZone, t: 6.5 } : null;
        lv.hintsUsed++;
        this.onUI?.();
        return;
      }

      // 2. Act 3 special: first click reveals the cuttable physical hint note!
      if (lv.def.id === 3) {
        const src = lv.sources.find(s => s.id === 'note');
        if (src && src.state === 'origin' && lv.noteHidden) {
          lv.noteHidden = false;
          lv.notePulse = 1.8;
          lv.hintsUsed++;
          this.onUI?.();
          return;
        }
      }

      // 3. Progressive 3-tier AI goal-directed hint (automatically skips discovered solutions)
      lv.hintStateMsg = null;
      const targetSol = this.pickHintSolution();
      if (!targetSol) {
        lv.hintSolId = null;
        lv.hintLevel = 1;
        lv.hintTimer = 4.2;
        lv.hintSpotlight = null;
        lv.hintTargetSpotlight = null;
        this.onUI?.();
        return;
      }

      if (lv.hintTimer > 0 && lv.hintSolId === targetSol) {
        lv.hintLevel = Math.min(3, (lv.hintLevel || 1) + 1);
      } else {
        lv.hintSolId = targetSol;
        lv.hintLevel = 1;
      }
      lv.hintsUsed++;
      lv.hintTimer = lv.hintLevel === 3 ? 7.5 : 5.5;

      const srcId = lv.def.solutionSources && lv.def.solutionSources[targetSol];
      const src = lv.sources.find(s => s.id === srcId && s.state === 'origin');
      if (lv.hintLevel >= 2 && src) {
        if (src.id === 'note') lv.noteHidden = false;
        lv.hintSpotlight = { srcId: src.id, t: lv.hintTimer };
      } else {
        lv.hintSpotlight = null;
      }
      if (lv.hintLevel >= 3 && src) {
        const tz = this.findTargetZoneForTag(src.tag);
        lv.hintTargetSpotlight = tz ? { rect: tz, t: lv.hintTimer } : null;
      } else {
        lv.hintTargetSpotlight = null;
      }
      this.onUI?.();
    }

    currentHintText() {
      const lv = this.lv;
      if (!lv || lv.hintTimer <= 0) return '';
      if (lv.hintLevel === 4 && lv.hintStateMsg) return lv.hintStateMsg;
      if (!lv.hintSolId) return this.t('hintAllSolved');
      if (lv.hintLevel >= 3) return I18N ? I18N.solutionStep(lv.hintSolId) : lv.def.deepHint;
      if (lv.hintLevel === 2) {
        const clue = I18N ? I18N.solutionClue(lv.hintSolId) : lv.def.hintText;
        return clue + ' · ' + this.t('hintTargetSpot');
      }
      return I18N ? I18N.solutionClue(lv.hintSolId) : lv.def.hintText;
    }

    // ---------- 裁剪 ----------
    originAt(x, y) {
      if (this.lv.def.id !== 8 && this.lv.def.id !== 9 && !this.lv.walker.hidden && U.contains(this.walkerRect(), x, y)) {
        return 'walker';
      }
      const objs = this.lv.frameObjects || [];
      for (let i = objs.length - 1; i >= 0; i--) {
        if (U.contains(objs[i].rect, x, y)) return objs[i].kind;
      }
      if (this.lv.def.id === 1 && y < 190) return 'sky';
      return 'blank';
    }

    capture(rect) {
      const lv = this.lv;
      const x0 = Math.round(rect.x * this.sx);
      const x1 = Math.round((rect.x + rect.w) * this.sx);
      const y0 = Math.round(rect.y * this.sy);
      const y1 = Math.round((rect.y + rect.h) * this.sy);
      const w = Math.max(1, x1 - x0);
      const h = Math.max(1, y1 - y0);

      const bmp = this.plat.createCanvas(w, h);
      bmp.getContext('2d').drawImage(this.clean, x0, y0, w, h, 0, 0, w, h);

      const best = this.matchSourceForRect(rect);
      const cpt = U.center(rect);
      const originKind = this.originAt(cpt.x, cpt.y);
      const seed = (Math.random() * 0xffffffff) >>> 0;
      const scrap = {
        bmp,
        rect: { x: rect.x, y: rect.y, w: rect.w, h: rect.h },
        tag: best ? best.s.tag : null,
        srcId: best ? best.s.id : null,
        seed, originKind,
        rot: 0, rotSteps: 0, flipX: false,
        scaleIdx: 1, scale: 1
      };

      // Dual-slot placement
      const other = this.activeSlot === 0 ? 1 : 0;
      if (this.slots[this.activeSlot] && !this.slots[other]) {
        this.activeSlot = other;
      } else if (this.slots[this.activeSlot]) {
        this.releaseScrap(this.slots[this.activeSlot]);
      }

      if (best && this.isSingleton(best.s)) {
        best.s.state = 'held';
        best.s.heldScrap = { bmp, rect: { ...scrap.rect }, tag: scrap.tag, seed };
        if (best.s.id === 'walker_self' || best.s.id === 'walker_mini') {
          lv.walker.savedX = lv.walker.x;
          lv.walker.savedY = lv.walker.y;
          lv.walker.hidden = true;
          lv.walker.moving = false;
          lv.walker.targetX = null;
        }
      }

      const cutWalker = originKind === 'walker' && (!best || best.s.id === 'walker_self' || best.s.id === 'walker_mini');
      if (lv.def.id !== 8 && lv.def.id !== 9 && cutWalker) this.unlockAchievement('CLONE');
      if (lv.def.id === 5 && originKind === 'cat') this.unlockAchievement('CAT_HEAVY');

      this.held = scrap;
      lv.cutsUsed++;
      if (this.slots[0] && this.slots[1]) this.unlockAchievement('DUAL_SLOT');

      this.thumbFly = (this.mobileMode || !this.showCanvasClipboard) ? null : { t: 0, dur: 180, rect: { ...rect } };
      this.spawnFx(cpt.x, cpt.y, 10, [INK.white, INK.tealLight, INK.goldBright], 'confetti', 80);
      Sound.cut();
      if (this.tutorialOn) {
        this.tutorialOn = false;
        this.markTutorial();
      }
      this.refreshLiveStateHint();
      this.onUI?.();
    }

    // ---------- 粘贴 ----------
    evaluateTarget(scrap, x, y) {
      const lv = this.lv;
      let target = null, dirReject = null, scaleReject = null;
      if (this.mode === 'collage') return { target: null, dirReject: null, scaleReject: null };

      for (const t of lv.def.targets) {
        let hit = U.contains(t.zone, x, y);
        if (!hit && (t.id === 'walkerHead' || t.id === 'walkerGhost')) {
          const wr = this.walkerRect();
          hit = U.contains({ x: wr.x - 28, y: wr.y - 42, w: wr.w + 56, h: wr.h + 56 }, x, y);
        }
        if (!hit && t.id === 'stopSign') {
          const wr = this.walkerRect();
          hit = U.contains({ x: wr.x - 24, y: wr.y - 28, w: wr.w + 48, h: wr.h + 42 }, x, y);
        }
        if (hit && scrap.tag && t.accepts.includes(scrap.tag)) {
          if (lv.def.id === 1 && scrap.tag === 'tree_trunk' && ((scrap.rotSteps || 0) & 1) !== 1) {
            dirReject = 'trunkVertical'; break;
          }
          if (lv.def.id === 6 && scrap.tag === 'arrow_strip') {
            const [vx] = U.transformDir(-1, 0, scrap.flipX, scrap.rotSteps);
            if (vx !== 1) { dirReject = 'arrowsWrong'; break; }
          }
          if (lv.def.id === 7 && scrap.tag === 'door_art') {
            const [, vy] = U.transformDir(-1, 0, scrap.flipX, scrap.rotSteps);
            if (vy !== -1) { dirReject = 'doorWrong'; break; }
          }
          if ((lv.def.id === 3 && scrap.tag === 'sign_board') || (lv.def.id === 8 && scrap.tag === 'draft_note')) {
            if ((scrap.scaleIdx ?? 1) !== 2) { scaleReject = 'needEnlargeBridge'; break; }
          }
          if (lv.def.id === 9 && (scrap.tag === 'mini_key' || scrap.tag === 'mini_plane') && (scrap.scaleIdx ?? 1) !== 2) {
            scaleReject = 'needEnlarge'; break;
          }
          if (lv.def.id === 9 && scrap.tag === 'walker_mini' && (scrap.scaleIdx ?? 1) !== 0) {
            scaleReject = 'needShrink'; break;
          }
          if (lv.def.id === 12 && scrap.tag === 'washi_tape' && (scrap.scaleIdx ?? 1) !== 2) {
            scaleReject = 'needEnlargeTape'; break;
          }
          target = t;
          break;
        }
      }
      return { target, dirReject, scaleReject };
    }

    paste(x, y) {
      const lv = this.lv;
      const scrap = this.held;
      if (!scrap) return;
      this.held = null;
      this.thumbFly = null;

      const { target, dirReject, scaleReject } = this.evaluateTarget(scrap, x, y);
      if (target) {
        if (lv.def.id === 2 && scrap.tag === 'balcony_key') scrap.dropPos = { x: U.clamp(x, 120, 420), y: 416 };
        if (lv.def.id === 5 && scrap.tag === 'cat_box') {
          scrap.dropPos = target.id === 'boxRoof'
            ? { x: 760, y: 204, onRoof: true }
            : { x: 260, y: 404, onRoof: false };
        }
        if (lv.def.id === 8 && scrap.tag === 'walker_cutout') scrap.dropPos = { x: U.clamp(x, 666, 900), y: 376 };
        if (lv.def.id === 12 && scrap.tag === 'goal_arch') scrap.dropPos = { x: U.clamp(x, 128, 210), y: 382 };
        this.startSolve(target.outcomes[scrap.tag], scrap);
        return;
      }

      const rot = ((Math.random() * 8 - 4) * Math.PI) / 180;
      const sc = scrap.scale || 1;
      const sw = scrap.rect.w * sc;
      const sh = scrap.rect.h * sc;
      const sticker = {
        bmp: scrap.bmp,
        rect: { x: x - sw / 2, y: y - sh / 2, w: sw, h: sh },
        rot,
        rotSteps: scrap.rotSteps || 0,
        flipX: !!scrap.flipX,
        seed: scrap.seed,
        tag: scrap.tag,
        srcId: scrap.srcId,
        withTape: this.mode === 'collage',
        birthT: 0
      };
      lv.stickers.push(sticker);
      if (lv.stickers.length >= 8) this.unlockAchievement('COLLAGE');

      const src = scrap.srcId && lv.sources.find(s => s.id === scrap.srcId);
      if (src && this.isSingleton(src)) {
        src.state = 'stuck';
        src.stuckSticker = sticker;
        src.heldScrap = { bmp: scrap.bmp, rect: { ...scrap.rect }, tag: scrap.tag, seed: scrap.seed };
        lv.stuckOrder.push(src.id);
      }

      this.spawnFx(x, y, 8, [INK.white, INK.paper, INK.gold], 'dust', 70);
      Sound.paste();
      if (this.mode !== 'collage') {
        if (dirReject) this.showBubble(this.tt(dirReject), x, y);
        else if (scaleReject) this.showBubble(this.tt(scaleReject), x, y);
        else this.taunt(scrap, x, y);
      }
      this.onUI?.();
    }

    startSolve(out, scrap) {
      const [id, name, effect] = out;
      const lv = this.lv;
      this.phase = 'solving';
      lv.solved = { id, name, effect };
      this.solvedPiece = {
        bmp: scrap.bmp,
        rect: { ...scrap.rect },
        solutionId: id,
        solutionName: name,
        effect,
        seed: scrap.seed
      };
      lv.cutScrap = {
        bmp: scrap.bmp,
        rect: { ...scrap.rect },
        rotSteps: scrap.rotSteps || 0,
        flipX: !!scrap.flipX,
        scaleIdx: scrap.scaleIdx ?? 1,
        scale: scrap.scale ?? 1,
        dropPos: scrap.dropPos
      };
      lv.cut = {};

      if (id === 'L10_OPEN_CHAR' || id === 'L10_FLY_CHAR' || id === 'L10_NONE_CHAR') this.unlockAchievement('WORD_PLAY');
      if (['L3_TITLE', 'L3_NOTE', 'L8_RULER', 'L8_TELEPORT', 'L12_BRING_GOAL', 'L12_TITLE_BRIDGE'].includes(id)) {
        this.unlockAchievement('META_THIEF');
      }

      const src = scrap.srcId && lv.sources.find(s => s.id === scrap.srcId);
      if (src && this.isSingleton(src)) src.state = 'used';

      this.selection = null;
      this.gesture = null;
      this.bubble = null;
      lv.hintTimer = 0;
      lv.hintStateMsg = null;
      lv.hintSpotlight = null;
      lv.hintTargetSpotlight = null;
      Sound.paste();
      Sound.success();
      lv.runner = this.buildCutscene(effect);
      this.onUI?.();
    }

    walkTo(x, speed) {
      const w = this.lv.walker;
      w.mode = 'walk';
      w.targetX = x;
      w.speed = speed;
      w.moving = true;
    }

    buildCutscene(effect) {
      const lv = this.lv;
      const w = lv.walker;
      const R = new U.Runner();
      const approach = () => w.approachDone;

      if (effect === 'crosswalk') {
        R.wait(approach);
        R.tween(260, p => { lv.cut.cross = U.easeInOut(p); });
        R.call(() => { lv.cut.cross = 1; lv.trafficHalt = true; Sound.brake(); });
        R.wait(() => this.crossingClear());
        R.call(() => this.walkTo(lv.def.goalX, 185));
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'redLight') {
        R.wait(approach);
        R.tween(200, p => { lv.cut.apple = U.easeInOut(p); });
        R.call(() => { lv.cut.apple = 1; lv.trafficHalt = true; Sound.brake(); });
        R.wait(() => this.crossingClear());
        R.call(() => this.walkTo(lv.def.goalX, 185));
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'trunkBridge') {
        R.wait(approach);
        R.tween(320, p => { lv.cut.trunkBridge = U.easeInOut(p); });
        R.call(() => { lv.cut.trunkBridge = 1; Sound.paste(); this.walkTo(340, 185); });
        R.wait(() => Math.abs(w.x - 340) < 0.6);
        R.call(() => { w.moving = true; w.mode = 'walk'; });
        R.tween(420, p => { w.x = U.lerp(340, 364, p); w.y = U.lerp(380, 236, p); w.phase += 0.18; });
        R.tween(840, p => { w.x = U.lerp(364, 564, p); w.y = 236; w.phase += 0.18; });
        R.tween(420, p => { w.x = U.lerp(564, 588, p); w.y = U.lerp(236, 380, p); w.phase += 0.18; });
        R.call(() => { w.y = 380; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'cloudJump') {
        R.wait(approach);
        R.tween(280, p => { lv.cut.cloud = U.easeOut(p); });
        R.call(() => { lv.cut.cloud = 1; this.walkTo(476, 185); });
        R.wait(() => Math.abs(w.x - 476) < 0.6);
        R.call(() => { w.moving = false; Sound.bounce(); });
        R.tween(90, p => { lv.cut.squash = p; });
        R.tween(130, p => { lv.cut.squash = 1 - p; });
        R.call(() => { lv.cut.squash = 0; w.mode = 'jump'; w.moving = false; w.targetX = null; w.x = 476; w.y = 408; });
        R.tween(740, p => { const pt = U.bezier([476, 408], [438, 66], [524, 208], U.easeInOut(p)); w.x = pt[0]; w.y = pt[1]; w.phase += 0.16; });
        R.call(() => { w.mode = 'walk'; w.y = 208; w.x = 524; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'ladder') {
        R.wait(approach);
        R.tween(350, p => { lv.cut.ladderFly = U.easeInOut(p); });
        R.call(() => { lv.cut.ladderFly = 1; this.walkTo(488, 185); });
        R.wait(() => Math.abs(w.x - 488) < 0.6);
        R.call(() => { w.mode = 'climb'; w.moving = true; w.phase = 0; w.targetX = null; w.x = 488; w.targetY = 208; });
        R.wait(() => w.y <= 208.5);
        R.call(() => { w.y = 208; w.targetY = null; w.mode = 'walk'; w.moving = false; w.x = 504; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'keyFetch') {
        const kx = (lv.cutScrap && lv.cutScrap.dropPos && lv.cutScrap.dropPos.x) || 260;
        lv.cut.keyDropPos = { x: kx, y: 416 };
        R.tween(280, p => { lv.cut.keyFetch = U.easeInOut(p); });
        R.call(() => { lv.cut.keyFetch = 1; Sound.paste(); this.spawnFx(kx, 412, 10, [INK.goldBright, INK.white], 'spark', 65); this.walkTo(kx, 190); });
        R.wait(() => Math.abs(w.x - kx) < 1.2);
        R.call(() => { lv.cut.keyPicked = true; this.finishLevel(); });
        return R;
      }
      if (effect === 'titleBridge' || effect === 'noteBridge' || effect === 'signBridge') {
        R.wait(approach);
        R.tween(420, p => { lv.cut.bridge = U.easeInOut(p); });
        R.call(() => { lv.cut.bridge = 1; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'mushroomUmbrella') {
        R.wait(approach);
        R.tween(240, p => { lv.cut.umbrellaFly = U.easeInOut(p); });
        R.call(() => { lv.cut.umbrellaFly = 1; w.umbrella = true; Sound.bounce(); this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'sunClear') {
        R.wait(approach);
        R.tween(260, p => { lv.cut.sunFly = U.easeInOut(p); });
        R.call(() => { lv.cut.sunFly = 1; Sound.sunChime(); });
        R.tween(420, p => { lv.cut.sunClear = U.easeOut(p); });
        R.call(() => { lv.cut.sunClear = 1; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'rainCanopy') {
        R.wait(approach);
        R.tween(320, p => { lv.cut.canopy = U.easeInOut(p); });
        R.call(() => { lv.cut.canopy = 1; Sound.paste(); this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'feedCat') {
        R.wait(approach);
        R.tween(260, p => { lv.cut.fishFly = U.easeInOut(p); });
        R.call(() => { lv.cut.fishFly = 1; lv.catState = 'walkToBowl'; lv.catDir = 1; Sound.meow(); });
        R.tween(680, p => { lv.catX = U.lerp(516, 236, U.easeInOut(p)); });
        R.call(() => { lv.catState = 'eating'; Sound.purr(); this.spawnFx(200, 350, 6, [INK.apple], 'heart', 55); this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'wakeCat') {
        R.wait(approach);
        R.tween(220, p => { lv.cut.alarmFly = U.easeInOut(p); lv.cut.alarmRing = 0; });
        R.call(() => { lv.cut.alarmFly = 1; Sound.alarm(); });
        R.tween(480, p => { lv.cut.alarmRing = p; });
        R.call(() => { lv.cut.alarmRing = 0; lv.catState = 'jumping'; lv.catDir = -1; Sound.meow(); });
        R.tween(540, p => { const pt = U.bezier([516, 404], [650, 110], [760, 204], U.easeInOut(p)); lv.catX = pt[0]; lv.catY = pt[1]; });
        R.call(() => { lv.catState = 'onWall'; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'catBox') {
        const bp = (lv.cutScrap && lv.cutScrap.dropPos) || { x: 760, y: 204, onRoof: true };
        lv.cut.boxPos = bp;
        R.wait(approach);
        R.tween(260, p => { lv.cut.boxFly = U.easeInOut(p); });
        R.call(() => { lv.cut.boxFly = 1; lv.catState = bp.onRoof ? 'jumping' : 'walkToBowl'; lv.catDir = bp.onRoof ? -1 : 1; Sound.meow(); });
        R.tween(620, p => {
          const ep = U.easeInOut(p);
          if (bp.onRoof) { const pt = U.bezier([516, 404], [650, 96], [bp.x, bp.y], ep); lv.catX = pt[0]; lv.catY = pt[1]; }
          else lv.catX = U.lerp(516, bp.x, ep);
        });
        R.call(() => { lv.catState = 'inBox'; Sound.purr(); this.spawnFx(bp.x, bp.y - 48, 6, [INK.apple], 'heart', 55); this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'reverseBelt') {
        R.wait(approach);
        R.tween(220, p => { lv.cut.beltFlip = U.easeInOut(p); });
        R.call(() => { lv.cut.beltFlip = 1; lv.cut.beltDir = 1; Sound.gear(); this.walkTo(lv.def.goalX, 240); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'pauseBelt') {
        R.wait(approach);
        R.tween(220, p => { lv.cut.pauseStamp = U.easeInOut(p); });
        R.call(() => { lv.cut.pauseStamp = 1; lv.cut.beltDir = 0; lv.cut.beltPaused = true; Sound.pauseClick(); this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'ejectLaunch') {
        R.wait(approach);
        R.tween(240, p => { lv.cut.ejectPad = U.easeInOut(p); });
        R.call(() => { lv.cut.ejectPad = 1; this.walkTo(312, 185); });
        R.wait(() => Math.abs(w.x - 312) < 0.6);
        R.call(() => { w.moving = false; w.mode = 'jump'; Sound.bounce(); });
        R.tween(800, p => { lv.cut.ejectSpring = Math.min(1, p * 2.5); const pt = U.bezier([312, 408], [500, 118], [672, 408], U.easeInOut(p)); w.x = pt[0]; w.y = pt[1]; w.phase += 0.15; });
        R.call(() => { w.mode = 'walk'; w.y = 408; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'galleryDoor') {
        R.wait(approach);
        R.call(() => Sound.doorOpen());
        R.tween(340, p => { lv.cut.doorOpen = U.easeOut(p); });
        R.call(() => { lv.cut.doorOpen = 1; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'portableHole') {
        R.wait(approach);
        R.call(() => Sound.tunnelPop());
        R.tween(260, p => { lv.cut.holeOpen = U.easeOutBack(p); });
        R.call(() => { lv.cut.holeOpen = 1; this.walkTo(386, 185); });
        R.wait(() => Math.abs(w.x - 386) < 0.6);
        R.call(() => { w.moving = false; Sound.tunnelPop(); });
        R.tween(160, p => { w.y = U.lerp(412, 444, p); });
        R.call(() => { w.x = 588; Sound.bounce(); });
        R.tween(220, p => { w.y = U.lerp(444, 412, U.easeOutBack(p)); });
        R.call(() => { w.y = 412; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'ghostPhase') {
        R.wait(approach);
        R.tween(240, p => { lv.cut.ghostFly = U.easeInOut(p); });
        R.call(() => { lv.cut.ghostFly = 1; w.ghost = true; Sound.ghostPhase(); });
        let sx = lv.def.blockX;
        R.call(() => { sx = w.x; });
        R.tween(840, p => { w.x = U.lerp(sx, 578, U.easeInOut(p)); w.phase += 0.14; });
        R.call(() => { w.ghost = false; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'rulerBridge') {
        R.call(() => { if (!w.approachDone && w.targetX == null) this.walkTo(lv.def.blockX, 165); });
        R.wait(approach);
        R.tween(400, p => { lv.cut.rulerBridge = U.easeInOut(p); });
        R.call(() => { lv.cut.rulerBridge = 1; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'walkerDrop') {
        const dp = (lv.cutScrap && lv.cutScrap.dropPos) || { x: lv.def.goalX - 24, y: lv.def.goalY };
        lv.cut.dropTarget = { x: dp.x - 16, y: dp.y - 46, w: 32, h: 46 };
        R.tween(320, p => { lv.cut.walkerDrop = U.easeInOut(p); });
        R.call(() => {
          lv.cut.walkerDrop = 1; w.hidden = false; w.x = dp.x; w.y = lv.def.goalY; w.approachDone = true;
          this.spawnFx(dp.x, lv.def.goalY - 8, 10, [INK.white, INK.ochre, INK.teal], 'dust', 85);
          Sound.paste(); this.walkTo(lv.def.goalX, 185);
        });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'patchNote') {
        R.call(() => { if (!w.approachDone && w.targetX == null) this.walkTo(lv.def.blockX, 165); });
        R.wait(approach);
        R.tween(380, p => { lv.cut.patchNote = U.easeInOut(p); });
        R.call(() => { lv.cut.patchNote = 1; Sound.paste(); this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'giantKey') {
        R.wait(approach);
        R.tween(260, p => { lv.cut.keyFly = U.easeInOut(p); });
        R.call(() => { lv.cut.keyFly = 1; Sound.lockOpen(); });
        R.tween(320, p => { lv.cut.keyTurn = U.easeInOut(p); });
        R.call(() => { this.spawnFx(528, 286, 12, [INK.goldBright, INK.white], 'spark', 90); });
        R.tween(380, p => { lv.cut.gateOpen = U.easeOut(p); });
        R.call(() => { lv.cut.gateOpen = 1; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'giantPlane') {
        R.wait(approach);
        R.tween(260, p => { lv.cut.planeFly = U.easeInOut(p); });
        let sx = lv.def.blockX;
        R.call(() => { lv.cut.planeFly = 1; sx = w.x; lv.cut.planeTrail = [[w.x, w.y - 16]]; w.ridingPlane = true; w.mode = 'jump'; Sound.whoosh(); });
        R.tween(880, p => {
          const ep = U.easeInOut(p);
          const pt = U.bezier([sx, 408], [528, 92], [684, 408], ep);
          w.planeAngle = Math.atan2(pt[1] - w.y, Math.max(1, pt[0] - w.x));
          w.x = pt[0]; w.y = pt[1]; lv.cut.planeTrail.push([pt[0], pt[1] - 14]);
        });
        R.call(() => { w.ridingPlane = false; w.mode = 'walk'; w.y = 408; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'miniDoor') {
        R.tween(260, p => { lv.cut.miniDrop = U.easeInOut(p); });
        R.call(() => { lv.cut.miniDrop = 1; w.hidden = false; w.x = 446; w.y = 408; w.scale = 0.58; w.approachDone = true; Sound.scaleDown(); this.walkTo(614, 175); });
        R.wait(() => Math.abs(w.x - 614) < 0.8);
        R.call(() => { w.scale = 1; Sound.scaleUp(); this.spawnFx(w.x, w.y - 20, 8, [INK.white, INK.goldBright], 'dust', 65); this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'wordOpen') {
        R.wait(approach);
        R.tween(240, p => { lv.cut.openStamp = U.easeInOut(p); });
        R.call(() => { lv.cut.openStamp = 1; Sound.stamp(); this.spawnFx(508, 178, 14, [INK.apple, INK.tealLight, INK.white], 'confetti', 85); });
        R.tween(400, p => { lv.cut.gateSlide = U.easeOut(p); });
        R.call(() => { lv.cut.gateSlide = 1; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'wordFly') {
        R.wait(approach);
        R.tween(240, p => { lv.cut.flyStamp = U.easeInOut(p); });
        let sx = lv.def.blockX;
        R.call(() => { lv.cut.flyStamp = 1; sx = w.x; Sound.wingFlap(); w.wings = true; w.mode = 'jump'; });
        let featherTick = 0;
        R.tween(900, p => {
          const pt = U.bezier([sx, 408], [512, 118], [640, 408], U.easeInOut(p));
          w.x = pt[0]; w.y = pt[1];
          if (Math.floor(p * 10) > featherTick) { featherTick = Math.floor(p * 10); this.spawnFx(w.x - 6, w.y - 24, 1, [INK.white], 'feather', 35); }
        });
        R.call(() => { w.wings = false; w.mode = 'walk'; w.y = 408; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'wordNone') {
        R.wait(approach);
        R.tween(240, p => { lv.cut.noneStamp = U.easeInOut(p); });
        R.call(() => { lv.cut.noneStamp = 1; Sound.eraseGate(); this.spawnFx(506, 280, 14, [INK.white, INK.slate, INK.apple], 'dust', 90); });
        R.tween(420, p => { lv.cut.gateVanish = U.easeIn(p); });
        R.call(() => { lv.cut.gateVanish = 1; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'fireflies') {
        R.wait(approach);
        R.tween(260, p => { lv.cut.jarFly = U.easeInOut(p); });
        R.call(() => { lv.cut.jarFly = 1; Sound.sunChime(); });
        R.tween(520, p => { lv.cut.lightLevel = U.easeOut(p); });
        R.call(() => { lv.cut.lightLevel = 1; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'powerBolt') {
        R.wait(approach);
        R.tween(240, p => { lv.cut.boltFly = U.easeInOut(p); });
        R.call(() => { lv.cut.boltFly = 1; Sound.zap(); this.spawnFx(375, 276, 12, [INK.goldBright, INK.white], 'spark', 95); });
        R.tween(420, p => { lv.cut.lampsLit = Math.min(3, Math.floor(p * 3) + 1); });
        R.call(() => { lv.cut.lampsLit = 3; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'windowLight') {
        R.wait(approach);
        R.tween(260, p => { lv.cut.windowFly = U.easeInOut(p); });
        R.call(() => { lv.cut.windowFly = 1; Sound.sunChime(); });
        R.tween(480, p => { lv.cut.lightLevel = U.easeOut(p); });
        R.call(() => { lv.cut.lightLevel = 1; this.walkTo(lv.def.goalX, 185); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'tapeWorld') {
        R.wait(approach);
        R.call(() => Sound.tapeRoll());
        R.tween(650, p => { lv.cut.tapeUnroll = U.easeInOut(p); });
        R.call(() => { lv.cut.tapeUnroll = 1; this.walkTo(lv.def.goalX, 195); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      if (effect === 'title12Bridge') {
        R.wait(approach);
        R.tween(420, p => { lv.cut.title12Bridge = U.easeInOut(p); });
        R.call(() => { lv.cut.title12Bridge = 1; Sound.paste(); this.walkTo(lv.def.goalX, 195); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }
      // bringGoal
      const ax = (lv.cutScrap && lv.cutScrap.dropPos && lv.cutScrap.dropPos.x) || 190;
      lv.cut.archTarget = { x: ax - 56, y: 240, w: 112, h: 142 };
      R.tween(320, p => { lv.cut.archDrop = U.easeInOut(p); });
      R.call(() => {
        lv.cut.archDrop = 1; Sound.paste();
        this.spawnFx(ax, 382 - 16, 14, [INK.goldBright, INK.white, INK.tealLight], 'confetti', 95);
        this.walkTo(ax, 175);
      });
      R.wait(() => Math.abs(w.x - ax) < 1.5);
      R.call(() => this.finishLevel());
      return R;
    }

    crossingClear() {
      if (!this.lv.cars) return true;
      const box = { x: 366, y: 334, w: 196, h: 70 };
      return !this.lv.cars.some(c => c && U.overlap({ x: c.x, y: c.y, w: 42, h: 66 }, box) > 0);
    }

    finishLevel() {
      const lv = this.lv;
      this.phase = 'cheer';
      lv.walker.mode = 'cheer';
      lv.walker.moving = false;
      lv.cheerT = 0.85;
      Sound.win();
      this.spawnFx(lv.walker.x, lv.walker.y - 42, 30, [INK.apple, INK.goldBright, INK.tealLight, INK.white], 'confetti', 160);

      if (this.solvedPiece) {
        const sid = this.solvedPiece.solutionId;
        const isNew = !this.history.has(sid);
        this.pieces[this.levelIndex] = this.solvedPiece;
        this.history.add(sid);
        this.saveSet('rc.history', this.history);

        if (lv.hintsUsed === 0) {
          this.noHintHistory.add(sid);
          this.saveSet('rc.noHint', this.noHintHistory);
          if (this.noHintHistory.size >= 5) this.unlockAchievement('NO_HINT_MASTER');
        }
        if (lv.cutsUsed <= 1 && lv.elapsed <= 12) {
          this.unlockAchievement('SPEED_CUT');
        }

        // Compute 1-3 star mastery rating
        let stars = 1;
        if (lv.hintsUsed === 0) stars++;
        if (lv.cutsUsed <= (lv.def.parCuts || 1) + 1) stars++;
        const prevStar = this.actStars[lv.def.id] || 0;
        if (stars > prevStar) {
          this.actStars[lv.def.id] = stars;
          this.saveMap('rc.stars', this.actStars);
        }

        // Challenge evaluation
        let challengeStatus = null;
        if (this.mode === 'challenge' && this.activeChallenge) {
          const okSol = this.activeChallenge.acceptSolutions.includes(sid);
          const okCuts = lv.cutsUsed <= (this.activeChallenge.maxCuts || 99);
          if (okSol && okCuts) {
            challengeStatus = 'passed';
            this.completedChallenges.add(this.activeChallenge.id);
            this.saveSet('rc.challenges', this.completedChallenges);
          } else {
            challengeStatus = 'missed';
          }
        }

        const actFound = lv.def.solutions.filter(id => this.history.has(id)).length;
        const solLabel = I18N ? I18N.solutionName(sid) : this.solvedPiece.solutionName;
        const sub = actFound >= lv.def.solutions.length
          ? this.t('actClearAll')
          : this.t('actClearProgress', { found: actFound, total: lv.def.solutions.length });

        this.banner = {
          text: (isNew ? '★ ' + this.t('actClearNew') + '：' : '★ ' + this.t('actClearKnown') + '：') + solLabel,
          sub, isNew, t: 0, dur: 1750
        };

        if (this.history.size >= Object.keys(SOLUTION_NAMES).length) {
          this.unlockAchievement('ALL_CLEAR');
        }

        this.pendingClearSummary = {
          levelIdx: this.levelIndex,
          levelId: lv.def.id,
          levelTitle: I18N ? I18N.levelTitle(lv.def.id) : lv.def.title,
          solutionId: sid,
          solutionName: solLabel,
          isNew, stars,
          cutsUsed: lv.cutsUsed,
          elapsedSec: Math.max(1, Math.round(lv.elapsed)),
          hintsUsed: lv.hintsUsed,
          actFound,
          actTotal: lv.def.solutions.length,
          challengeStatus,
          challengeId: this.activeChallenge?.id || null,
          isLastAct: this.levelIndex >= LEVELS.length - 1
        };
      }
      this.onUI?.();
    }

    // ---------- 吐槽 ----------
    nextGlobal() {
      const list = I18N ? I18N.globalTaunts() : ['这块空气打包了'];
      if (this.globalTurn < 0) this.globalTurn = Math.floor(Math.random() * list.length);
      this.globalTurn = (this.globalTurn + 1) % list.length;
      return list[this.globalTurn];
    }

    taunt(scrap, x, y) {
      const id = this.lv.def.id;
      const t = scrap.tag;
      const o = scrap.originKind;
      const walkerCut = o === 'walker' && (!scrap.srcId || scrap.srcId === 'walker_self' || scrap.srcId === 'walker_mini');
      let key = null;

      if (walkerCut && id !== 8 && id !== 9) key = id === 12 ? 'clone12' : 'cloneOther';
      else if (id === 1) {
        if (t === 'stripes') key = y < 190 ? 'l1StripesSky' : 'l1Stripes';
        else if (t === 'red_circle') key = 'l1Apple';
        else if (t === 'tree_trunk') key = 'l1Trunk';
        else if (o === 'car') key = 'l1Car';
        else if (o === 'sky') key = 'l1Sky';
      } else if (id === 2) {
        if (t === 'steam') key = (x >= 504 && y < 230) ? 'l2SteamHigh' : 'l2Steam';
        else if (t === 'bars') key = 'l2Bars';
        else if (t === 'balcony_key') key = 'l2Key';
        else if (o === 'teaCup') key = 'l2Cup';
        else if (o === 'newspaper') key = 'l2News';
      } else if (id === 3) {
        if (t === 'sign_board') key = 'l3Sign';
        else if (o === 'sign') key = 'l3SignPlain';
        else if (t === 'title_strip') key = x < 352 ? 'l3TitleLeft' : 'l3TitleRight';
        else if (t === 'hint_note') key = U.contains(HUD.hintPaper, x, y) ? 'l3NoteBack' : 'l3NoteOut';
      } else if (id === 4) {
        if (t === 'umbrella_cap') key = y < 200 ? 'l4MushroomHigh' : 'l4Mushroom';
        else if (t === 'sun_disc') key = 'l4Sun';
        else if (t === 'canopy_roof') key = 'l4Canopy';
        else if (o === 'storm') key = 'l4Storm';
      } else if (id === 5) {
        if (t === 'fish_item') key = 'l5Fish';
        else if (t === 'alarm_item') key = 'l5Alarm';
        else if (t === 'cat_box') key = 'l5Box';
        else if (o === 'cat') key = 'l5Cat';
      } else if (id === 6) {
        if (t === 'pause_icon') key = 'l6Pause';
        else if (t === 'arrow_strip') key = 'l6Arrows';
        else if (t === 'eject_icon') key = 'l6Eject';
      } else if (id === 7) {
        if (t === 'door_art') key = 'l7Door';
        else if (t === 'hole_art') key = 'l7Hole';
        else if (t === 'ghost_art') key = 'l7Ghost';
      } else if (id === 8) {
        if (t === 'walker_cutout') key = x < 642 ? 'l8WalkerGap' : 'l8WalkerFar';
        else if (t === 'ruler_strip') key = 'l8Ruler';
        else if (t === 'draft_note') key = 'l8Note';
      } else if (id === 9) {
        if (t === 'mini_key') key = 'l9Key';
        else if (t === 'mini_plane') key = 'l9Plane';
        else if (t === 'walker_mini') key = 'l9Walker';
      } else if (id === 10) {
        if (t === 'word_open') key = 'l10Open';
        else if (t === 'word_fly') key = 'l10Fly';
        else if (t === 'word_none') key = 'l10None';
      } else if (id === 11) {
        if (t === 'fireflies') key = 'l11Fireflies';
        else if (t === 'power_bolt') key = 'l11Bolt';
        else if (t === 'warm_window') key = 'l11Window';
      } else if (id === 12) {
        if (t === 'washi_tape') key = 'l12Tape';
        else if (t === 'goal_arch') key = 'l12Goal';
        else if (t === 'title12_strip') key = 'l12Title';
      }

      this.showBubble(key ? this.tt(key) : this.nextGlobal(), x, y);
    }

    showBubble(text, ax, ay) {
      this.bubble = { text, ax, ay, t: 0, dur: 2300 };
    }

    // ---------- 取回 ----------
    canReclaim() {
      if (this.held) return false;
      return !!(this.lv && this.lv.sources.some(s => s.state === 'stuck'));
    }

    reclaim() {
      if (!this.canReclaim()) return;
      const lv = this.lv;
      const lastId = lv.stuckOrder[lv.stuckOrder.length - 1];
      const src = lv.sources.find(s => s.id === lastId && s.state === 'stuck')
        || lv.sources.filter(s => s.state === 'stuck').pop();
      if (!src) return;
      if (src.stuckSticker) {
        const i = lv.stickers.indexOf(src.stuckSticker);
        if (i >= 0) lv.stickers.splice(i, 1);
        src.stuckSticker = null;
      }
      const oi = lv.stuckOrder.lastIndexOf(src.id);
      if (oi >= 0) lv.stuckOrder.splice(oi, 1);
      const sc = src.heldScrap;
      src.state = 'held';
      this.held = {
        bmp: sc.bmp, rect: { ...sc.rect },
        tag: sc.tag || src.tag, srcId: src.id,
        seed: sc.seed, originKind: 'blank',
        rot: 0, rotSteps: 0, flipX: false, scaleIdx: 1, scale: 1
      };
      Sound.take();
      this.onUI?.();
    }

    // ---------- 帧循环 ----------
    startLoop() {
      const tick = ts => {
        if (this.destroyed) return;
        this.frame(ts || Date.now());
        this.rafId = this.plat.requestFrame(tick);
      };
      this.rafId = this.plat.requestFrame(tick);
    }

    destroy() {
      this.destroyed = true;
      if (this.rafId) this.plat.cancelFrame(this.rafId);
      Sound.stopBgmLoop();
    }

    frame(ts) {
      if (!this.last) this.last = ts;
      let dt = (ts - this.last) / 1000;
      this.last = ts;
      if (dt > 0.05) dt = 0.05;
      if (dt < 0) dt = 0;
      if (!this.coverOpen && !this.plat.isDialogOpen()) this.update(dt);
      this.render();
      this.onUI?.();
    }

    update(dt) {
      this.time += dt;
      const lv = this.lv;
      if (!lv) return;

      if (this.phase === 'play') lv.elapsed += dt;
      if (lv.hintTimer > 0) {
        lv.hintTimer -= dt;
        if (lv.hintTimer <= 0) {
          lv.hintStateMsg = null;
          lv.hintSpotlight = null;
          lv.hintTargetSpotlight = null;
        }
      }
      if (lv.hintSpotlight) {
        lv.hintSpotlight.t -= dt;
        if (lv.hintSpotlight.t <= 0) lv.hintSpotlight = null;
      }
      if (lv.hintTargetSpotlight) {
        lv.hintTargetSpotlight.t -= dt;
        if (lv.hintTargetSpotlight.t <= 0) lv.hintTargetSpotlight = null;
      }
      if (lv.notePulse > 0) lv.notePulse -= dt;
      if (this.bubble) {
        this.bubble.t += dt * 1000;
        if (this.bubble.t >= this.bubble.dur) this.bubble = null;
      }
      if (this.thumbFly) {
        this.thumbFly.t += dt * 1000;
        if (this.thumbFly.t >= this.thumbFly.dur) this.thumbFly = null;
      }
      if (this.banner) {
        this.banner.t += dt * 1000;
        if (this.banner.t >= this.banner.dur) this.banner = null;
      }
      if (this.toast) {
        this.toast.t += dt * 1000;
        if (this.toast.t >= this.toast.dur) this.toast = null;
      }
      if (this.transition) {
        this.transition.t += dt;
        if (this.transition.t >= this.transition.dur) this.transition = null;
      }

      lv.stickers.forEach(s => { if (s.birthT != null && s.birthT < 0.25) s.birthT += dt; });

      for (let i = this.fx.length - 1; i >= 0; i--) {
        const p = this.fx[i];
        p.t += dt;
        if (p.t >= p.dur) { this.fx.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.rot += p.vrot * dt;
      }

      if (this.phase === 'play' || this.phase === 'solving') {
        this.updateWalker(dt);
        this.updateCars(dt);
        if (lv.runner) lv.runner.update(dt * 1000);
      } else if (this.phase === 'cheer') {
        lv.cheerT -= dt;
        this.updateWalker(dt);
        this.updateCars(dt);
        if (lv.cheerT <= 0) {
          this.phase = 'cleared';
          if (this.onClear && this.pendingClearSummary) {
            this.onClear(this.pendingClearSummary);
          } else {
            if (this.levelIndex < LEVELS.length - 1) this.enterLevel(this.levelIndex + 1);
            else this.showFolio();
          }
          this.onUI?.();
        }
      }
    }

    updateWalker(dt) {
      const lv = this.lv;
      const w = lv.walker;
      if (w.hidden) return;
      if (w.mode === 'climb') {
        if (w.targetY != null) {
          const dy = w.targetY - w.y;
          const step = 155 * dt;
          if (Math.abs(dy) <= step) { w.y = w.targetY; w.targetY = null; w.moving = false; }
          else { w.y += Math.sign(dy) * step; w.moving = true; w.phase += step * 0.09; }
        }
        return;
      }
      if (w.targetX != null) {
        const dx = w.targetX - w.x;
        const step = (w.speed || 180) * dt;
        if (Math.abs(dx) <= step) {
          w.x = w.targetX; w.targetX = null; w.moving = false;
          if (!w.approachDone && Math.abs(w.x - lv.def.blockX) < 0.01) w.approachDone = true;
        } else {
          w.x += Math.sign(dx) * step; w.dir = Math.sign(dx); w.moving = true; w.phase += step * 0.09;
        }
      }
    }

    makeCar(i) {
      const lane = this.lv.def.lanes[i];
      return { lane: i, x: lane.x, dy: lane.dy, y: lane.dy > 0 ? -70 : 520, vy: 92, braking: false, decided: false, stopped: false, shake: 0 };
    }

    updateCars(dt) {
      const lv = this.lv;
      if (!lv.cars) return;
      for (let i = 0; i < 2; i++) {
        let car = lv.cars[i];
        if (!car) {
          if (!lv.trafficHalt) {
            lv.carTimer[i] -= dt;
            if (lv.carTimer[i] <= 0) { lv.cars[i] = this.makeCar(i); lv.carTimer[i] = 0; }
          }
          continue;
        }
        if (lv.trafficHalt && !car.decided) {
          car.decided = true;
          const head = car.dy > 0 ? car.y + 66 : car.y;
          const passed = car.dy > 0 ? head > 332 : head < 406;
          car.braking = !passed;
        }
        if (car.stopped) { car.shake = Math.max(0, car.shake - dt); continue; }
        if (car.braking) {
          const stopY = car.dy > 0 ? 266 : 406;
          const remain = car.dy > 0 ? stopY - car.y : car.y - stopY;
          const v = Math.min(car.vy, 24 + remain * 7);
          car.y += car.dy * v * dt;
          if (remain <= 0.8 || (car.dy > 0 ? car.y >= stopY : car.y <= stopY)) {
            car.y = stopY; car.stopped = true; car.shake = 0.3;
            this.spawnFx(car.x + 21, car.dy > 0 ? car.y + 66 : car.y, 5, [INK.white, '#C9BFA8'], 'dust', 40);
            Sound.brake();
          }
        } else {
          car.y += car.dy * car.vy * dt;
        }
        if (car.y > 540 || car.y + 66 < 40) {
          lv.cars[i] = null;
          if (!lv.trafficHalt) lv.carTimer[i] = 0.8 + Math.random() * 0.9;
        }
      }
    }

    // ---------- 渲染 ----------
    render() {
      if (!this.ctx || !this.cctx || !this.lv) return;
      const c = this.cctx;
      const d = this.ctx;
      const bw = this.canvas.width;
      const bh = this.canvas.height;

      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, bw, bh);
      c.setTransform(this.sx, 0, 0, this.sy, 0, 0);

      Art.paperBase(c);
      Art.drawHeader(c, this.lv);

      c.save();
      c.beginPath();
      c.rect(HUD.scene.x, HUD.scene.y, HUD.scene.w, HUD.scene.h);
      c.clip();
      Art.drawLevelBase(c, this.lv, this.time);
      Art.drawStickers(c, this.lv);
      Art.drawMechanisms(c, this.lv, this.time);
      Art.drawWalker(c, this.lv.walker, this.time, this.lv);
      Art.drawAtmosphere?.(c, this.lv, this.time);
      c.restore();

      d.setTransform(1, 0, 0, 1, 0, 0);
      d.clearRect(0, 0, bw, bh);
      d.drawImage(this.clean, 0, 0);
      d.setTransform(this.sx, 0, 0, this.sy, 0, 0);
      this.drawOverlays(d);
    }

    heldNeedHint() {
      const lv = this.lv;
      const h = this.held;
      if (!h || !lv) return { msg: this.tt('heldDefault'), needRot: false, needFlip: false, needScale: false };
      const sIdx = h.scaleIdx ?? 1;
      const needFlip = lv.def.id === 6 && h.tag === 'arrow_strip'
        && U.transformDir(-1, 0, h.flipX, h.rotSteps)[0] !== 1;
      const needRot = (lv.def.id === 7 && h.tag === 'door_art'
        && U.transformDir(-1, 0, h.flipX, h.rotSteps)[1] !== -1)
        || (lv.def.id === 1 && h.tag === 'tree_trunk' && ((h.rotSteps || 0) & 1) !== 1);
      const needScale = ((lv.def.id === 9 && (h.tag === 'mini_key' || h.tag === 'mini_plane'))
        || (lv.def.id === 12 && h.tag === 'washi_tape')
        || (lv.def.id === 3 && h.tag === 'sign_board')
        || (lv.def.id === 8 && h.tag === 'draft_note')) && sIdx !== 2
        || (lv.def.id === 9 && h.tag === 'walker_mini' && sIdx !== 0);

      let key = 'heldDefault';
      if (lv.def.id === 1) {
        if (h.tag === 'stripes') key = 'heldL1Stripes';
        else if (h.tag === 'red_circle') key = 'heldL1Apple';
        else if (h.tag === 'tree_trunk') key = needRot ? 'heldL1TrunkNeed' : 'heldL1TrunkReady';
      } else if (lv.def.id === 2 && h.tag === 'balcony_key') key = 'heldL2Key';
      else if (lv.def.id === 3 && h.tag === 'sign_board') key = needScale ? 'heldL3SignNeed' : 'heldL3SignReady';
      else if (lv.def.id === 6 && h.tag === 'arrow_strip') key = needFlip ? 'heldL6ArrowNeed' : 'heldL6ArrowReady';
      else if (lv.def.id === 7 && h.tag === 'door_art') key = needRot ? 'heldL7DoorNeed' : 'heldL7DoorReady';
      else if (lv.def.id === 7 && h.tag === 'ghost_art') key = 'heldL7Ghost';
      else if (lv.def.id === 8 && h.tag === 'walker_cutout') key = 'heldL8Walker';
      else if (lv.def.id === 8 && h.tag === 'draft_note') key = needScale ? 'heldL8NoteNeed' : 'heldL8NoteReady';
      else if (lv.def.id === 9 && (h.tag === 'mini_key' || h.tag === 'mini_plane')) key = needScale ? 'heldL9GiantNeed' : 'heldL9GiantReady';
      else if (lv.def.id === 9 && h.tag === 'walker_mini') key = needScale ? 'heldL9MiniNeed' : 'heldL9MiniReady';
      else if (lv.def.id === 10) {
        if (h.tag === 'word_open') key = 'heldL10Open';
        else if (h.tag === 'word_fly') key = 'heldL10Fly';
        else if (h.tag === 'word_none') key = 'heldL10None';
      } else if (lv.def.id === 11) {
        if (h.tag === 'fireflies') key = 'heldL11Fireflies';
        else if (h.tag === 'power_bolt') key = 'heldL11Bolt';
        else if (h.tag === 'warm_window') key = 'heldL11Window';
      } else if (lv.def.id === 12) {
        if (h.tag === 'washi_tape') key = needScale ? 'heldL12TapeNeed' : 'heldL12TapeReady';
        else if (h.tag === 'goal_arch') key = 'heldL12Goal';
        else if (h.tag === 'title12_strip') key = 'heldL12Title';
      }
      return { msg: this.tt(key), needRot, needFlip, needScale };
    }

    drawCornerBrackets(ctx, r, color, pad = 5) {
      const x = r.x - pad, y = r.y - pad, w = r.w + pad * 2, h = r.h + pad * 2;
      const L = Math.min(14, w * 0.35, h * 0.35);
      ctx.save();
      ctx.strokeStyle = INK.white;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(x, y + L); ctx.lineTo(x, y); ctx.lineTo(x + L, y);
      ctx.moveTo(x + w - L, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + L);
      ctx.moveTo(x + w, y + h - L); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - L, y + h);
      ctx.moveTo(x + L, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - L);
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    }

    drawOverlays(ctx) {
      const lv = this.lv;

      // Tutorial Pulse (Act 1 first play)
      if (this.tutorialOn && this.phase === 'play' && !this.held) {
        const s = lv.def.sources[0].rect;
        const pad = 7;
        const r = { x: s.x - pad, y: s.y - pad, w: s.w + pad * 2, h: s.h + pad * 2 };
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 3.4);
        ctx.save();
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(255,253,247,.88)';
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = 'rgba(47,122,115,' + (0.6 + 0.4 * pulse).toFixed(3) + ')';
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = -((this.time * 42) % 12);
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        ctx.restore();

        const txt = this.t('tutorialDrag');
        ctx.font = '700 13.5px ' + FONT;
        const tw = ctx.measureText(txt).width;
        const lx = r.x + r.w / 2;
        const ly = r.y - 22;
        Art.paperPanel(ctx, lx - tw / 2 - 12, ly - 15, tw + 24, 28, INK.white, '#F5ECD8', 6, true);
        Art.label(ctx, txt, lx, ly - 1, 13.5, INK.tealDark, 'center', 'middle', true);
      }

      // Passive hover bracket in Smart mode
      if (this.hoverSource && !this.selection && !this.held && this.phase === 'play') {
        const sr = this.sourceRect(this.hoverSource);
        this.drawCornerBrackets(ctx, sr, INK.teal, 5);
        const sLbl = '✂ ' + (I18N ? I18N.sourceLabel(this.hoverSource.id, this.hoverSource.label) : this.hoverSource.label);
        ctx.font = '700 12px ' + FONT;
        const lw = ctx.measureText(sLbl).width + 16;
        const lx = U.clamp(sr.x + sr.w / 2 - lw / 2, 24, 936 - lw);
        const ly = Math.max(60, sr.y - 28);
        ctx.save();
        ctx.fillStyle = 'rgba(36,35,29,.88)';
        Art.rr(ctx, lx, ly, lw, 22, 4); ctx.fill();
        Art.label(ctx, sLbl, lx + lw / 2, ly + 11.5, 12, INK.white, 'center', 'middle', true);
        ctx.restore();
      }

      // Tier-2 / Tier-3 Smart Hint Spotlight
      if (lv.hintSpotlight && this.phase === 'play') {
        const src = lv.sources.find(s => s.id === lv.hintSpotlight.srcId && s.state === 'origin');
        if (src) {
          const sr = this.sourceRect(src);
          const pulse = 0.5 + 0.5 * Math.sin(this.time * 6);
          ctx.save();
          ctx.shadowColor = 'rgba(227,180,72,.85)';
          ctx.shadowBlur = 16;
          ctx.strokeStyle = 'rgba(227,180,72,' + (0.6 + 0.4 * pulse).toFixed(2) + ')';
          ctx.lineWidth = 3.5;
          Art.rr(ctx, sr.x - 8, sr.y - 8, sr.w + 16, sr.h + 16, 7);
          ctx.stroke();
          ctx.restore();
          this.drawCornerBrackets(ctx, sr, INK.apple, 8);
        }
      }

      // Target-Zone AI Reasoning Spotlight (pulsing teal halo over drop destination)
      if (lv.hintTargetSpotlight && this.phase === 'play') {
        const zr = lv.hintTargetSpotlight.rect;
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 5.2);
        ctx.save();
        ctx.fillStyle = 'rgba(41,117,110,' + (0.08 + 0.08 * pulse).toFixed(3) + ')';
        Art.rr(ctx, zr.x, zr.y, zr.w, zr.h, 8);
        ctx.fill();
        ctx.shadowColor = 'rgba(70,159,149,.65)';
        ctx.shadowBlur = 14;
        ctx.strokeStyle = 'rgba(41,117,110,' + (0.58 + 0.36 * pulse).toFixed(2) + ')';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([8, 5]);
        ctx.lineDashOffset = -(this.time * 28) % 13;
        Art.rr(ctx, zr.x, zr.y, zr.w, zr.h, 8);
        ctx.stroke();
        ctx.restore();
      }

      // Active Marquee Selection + Magnetic Snap Feedback
      if (this.selection && this.selection.w > 0 && this.selection.h > 0) {
        const r = this.selection;
        const ok = r.w >= 24 && r.h >= 24;
        const snapped = !!this.snapSource;
        ctx.save();
        ctx.fillStyle = snapped ? 'rgba(47,122,115,.14)' : ok ? 'rgba(255,253,247,.12)' : 'rgba(201,70,59,.10)';
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = INK.selection.under;
        ctx.strokeRect(r.x + 1, r.y + 1, Math.max(0, r.w - 2), Math.max(0, r.h - 2));
        ctx.setLineDash(INK.selection.dash);
        ctx.lineDashOffset = -((this.time * 1000) / 70) % 10;
        ctx.strokeStyle = snapped ? INK.teal : ok ? INK.selection.ink : INK.apple;
        ctx.strokeRect(r.x + 1, r.y + 1, Math.max(0, r.w - 2), Math.max(0, r.h - 2));
        ctx.restore();

        if (snapped) {
          const lbl = '✂ ' + (I18N ? I18N.sourceLabel(this.snapSource.id, this.snapSource.label) : this.snapSource.label);
          ctx.font = '700 12px ' + FONT;
          const dw = ctx.measureText(lbl).width + 16;
          const dy = Math.max(60, r.y - 24);
          ctx.save();
          ctx.fillStyle = INK.teal;
          Art.rr(ctx, U.clamp(r.x, 24, 936 - dw), dy, dw, 20, 4); ctx.fill();
          Art.label(ctx, lbl, U.clamp(r.x, 24, 936 - dw) + 8, dy + 10.5, 12, INK.white, 'left', 'middle', true);
          ctx.restore();
        }
      }

      // Particles
      const extra = ArtExtra || (root && root.ArtExtra);
      extra?.drawParticles(ctx, this.fx);

      // Held Scrap Floating Preview (with Mobile Finger-Offset Aim Loupe & Target Snap Ring!)
      const overCanvasClip = !this.mobileMode && this.showCanvasClipboard && U.contains(HUD.clipboard, this.pointer.x, this.pointer.y);
      const showPreview = this.held && this.phase === 'play'
        && (this.gesture?.kind === 'paste' || (!this.touch && this.pointer.in && !overCanvasClip));
      if (showPreview) {
        const isDraggingTouch = (this.touch || this.mobileMode) && this.gesture?.kind === 'paste' && this.gesture.dragged;
        const aim = this.getAimPoint(this.pointer.x, this.pointer.y, isDraggingTouch);
        if (aim.x > 0 && aim.x < 960 && aim.y > 0 && aim.y < 540) {
          const h = this.held;
          const sc = h.scale || 1;
          const hw = (h.rect.w * sc) / 2;
          const hh = (h.rect.h * sc) / 2;
          const ev = this.evaluateTarget(h, aim.x, aim.y);
          const readyHit = !!ev.target;

          if (isDraggingTouch) {
            // Dashed tether from finger to lifted aim spot
            ctx.save();
            ctx.strokeStyle = readyHit ? INK.teal : 'rgba(41,40,33,.5)';
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 1.8;
            Art.line(ctx, this.pointer.x, this.pointer.y, aim.x, aim.y);
            ctx.restore();
          }

          if (readyHit) {
            // Soft magnetic snap ring when over a valid target!
            ctx.save();
            const pulse = 0.5 + 0.5 * Math.sin(this.time * 8);
            ctx.strokeStyle = INK.tealLight;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(aim.x, aim.y, Math.max(hw, hh) * 0.72 + 12 + pulse * 5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          ctx.save();
          ctx.globalAlpha = readyHit ? 0.88 : 0.74;
          ctx.translate(aim.x, aim.y);
          ctx.rotate((h.rotSteps || 0) * Math.PI / 2);
          if (h.flipX) ctx.scale(-1, 1);
          ctx.shadowColor = readyHit ? 'rgba(47,122,115,.45)' : 'rgba(36,28,20,.28)';
          ctx.shadowBlur = readyHit ? 12 : 7;
          ctx.shadowOffsetY = 4;
          ctx.fillStyle = INK.white;
          ctx.fillRect(-hw - 3.5, -hh - 3.5, hw * 2 + 7, hh * 2 + 7);
          ctx.shadowColor = 'transparent';
          ctx.drawImage(h.bmp, -hw, -hh, hw * 2, hh * 2);
          ctx.restore();

          // Aim crosshair center dot on touch drag
          if (isDraggingTouch) {
            ctx.save();
            ctx.fillStyle = readyHit ? INK.teal : INK.apple;
            ctx.strokeStyle = INK.white;
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(aim.x, aim.y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Thumb fly into desktop clipboard
      if (this.thumbFly && this.held && !this.mobileMode) {
        const p = U.clamp(this.thumbFly.t / this.thumbFly.dur, 0, 1);
        const slot = this.slotRect();
        const r = U.lerpRect(this.thumbFly.rect, slot, U.easeOut(p));
        ctx.save();
        ctx.globalAlpha = 0.95 - p * 0.4;
        ctx.drawImage(this.held.bmp, r.x, r.y, r.w, r.h);
        ctx.restore();
      }

      // Bubbles
      this.drawBubble(ctx);

      // Optional In-Canvas Clipboard + Clean Top-Centered Contextual Pill (zero right-side occlusion!)
      if (!this.mobileMode && this.showCanvasClipboard) {
        if (this.held && this.mode !== 'collage' && !this.hintBannerShown()) {
          const { msg } = this.heldNeedHint();
          ctx.save();
          ctx.font = '700 12.5px ' + FONT;
          const pw = Math.ceil(ctx.measureText(msg).width) + 22;
          const px = U.clamp(HUD.clipboard.x + HUD.clipboard.w / 2 - pw / 2, 24, 944 - pw);
          const py = HUD.clipboard.y - 34;
          Art.paperPanel(ctx, px, py, pw, 25, INK.white, '#F5ECD8', 5, true);
          Art.label(ctx, msg, px + pw / 2, py + 13, 12.5, INK.outline, 'center', 'middle', true);
          ctx.restore();
        }
        this.drawClipboard(ctx);
      } else if (this.held && this.phase === 'play' && this.mode !== 'collage' && !this.hintBannerShown()) {
        // Unobtrusive top-centered floating contextual status pill
        const { msg, needRot, needFlip, needScale } = this.heldNeedHint();
        const needsAction = needRot || needFlip || needScale;
        ctx.save();
        ctx.font = '700 13px ' + FONT;
        const badge = needsAction ? '✦ ' : '✓ ';
        const fullTxt = badge + msg;
        const pw = Math.min(860, Math.ceil(ctx.measureText(fullTxt).width) + 30);
        const px = (lv.def.id === 3 && this.noteShown()) ? Math.max(336, 620 - pw / 2) : (480 - pw / 2);
        const py = 64;
        Art.paperPanel(ctx, px, py, pw, 30, INK.white, needsAction ? '#FDF2E6' : '#EBF6F3', 15, true);
        Art.label(ctx, fullTxt, px + pw / 2, py + 15.5, 13, needsAction ? INK.appleDark : INK.tealDark, 'center', 'middle', true);
        ctx.restore();
      }

      // Hint Banner
      if (this.hintBannerShown()) this.drawHintBanner(ctx);

      // Act 3 physical hint note close button
      if (this.noteShown()) {
        const r = HUD.hintClose;
        ctx.save();
        ctx.fillStyle = 'rgba(255,253,247,.94)';
        ctx.beginPath(); ctx.arc(r.x + 20, r.y + 20, 14, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = INK.headerBorder; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.strokeStyle = INK.outline; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(r.x + 14, r.y + 14); ctx.lineTo(r.x + 26, r.y + 26);
        ctx.moveTo(r.x + 26, r.y + 14); ctx.lineTo(r.x + 14, r.y + 26);
        ctx.stroke();
        ctx.restore();
      }

      // Solution Stamp Banner
      if (this.banner) {
        const p = U.clamp(this.banner.t / 220, 0, 1);
        const fade = this.banner.t > this.banner.dur - 260 ? (this.banner.dur - this.banner.t) / 260 : 1;
        ctx.save();
        ctx.globalAlpha = U.clamp(p * fade, 0, 1);
        const bw = 430, bh = 62, bx = 480 - bw / 2, by = 68 - (1 - U.easeOutBack(p)) * 18;
        ctx.shadowColor = 'rgba(36,28,20,.28)';
        ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
        ctx.fillStyle = this.banner.isNew ? INK.apple : INK.teal;
        Art.rr(ctx, bx, by, bw, bh, 7); ctx.fill();
        ctx.strokeStyle = INK.white; ctx.lineWidth = 2; ctx.stroke();
        Art.label(ctx, this.banner.text, 480, by + 23, 16, INK.white, 'center', 'middle', true);
        if (this.banner.sub) Art.label(ctx, this.banner.sub, 480, by + 45, 12, 'rgba(255,253,247,.9)', 'center', 'middle');
        ctx.restore();
      }

      // Medal Toast
      if (this.toast) {
        const fade = this.toast.t > this.toast.dur - 300 ? (this.toast.dur - this.toast.t) / 300 : 1;
        ctx.save();
        ctx.globalAlpha = U.clamp(fade, 0, 1);
        const tw = 296, th = 56, tx = 28, ty = 454;
        Art.paperPanel(ctx, tx, ty, tw, th, INK.white, '#FBF3DF', 7, true);
        ctx.strokeStyle = INK.gold; ctx.lineWidth = 2;
        Art.rr(ctx, tx + 2, ty + 2, tw - 4, th - 4, 5); ctx.stroke();
        Art.label(ctx, '★ ' + this.toast.title, tx + 14, ty + 23, 13.5, INK.apple, 'left', 'alphabetic', true);
        Art.label(ctx, this.toast.desc, tx + 14, ty + 43, 11.5, 'rgba(41,40,33,.72)', 'left');
        ctx.restore();
      }

      // Page Transition Wash
      if (this.transition) {
        const a = 1 - this.transition.t / this.transition.dur;
        if (a > 0) {
          ctx.save();
          ctx.globalAlpha = a * 0.6;
          ctx.fillStyle = INK.paper;
          ctx.fillRect(0, 0, 960, 540);
          ctx.restore();
        }
      }
    }

    drawHintBanner(ctx) {
      const lv = this.lv;
      const b = this.hintBannerRect();
      const text = this.currentHintText();
      const prefixKey = lv.hintLevel === 4 ? 'hintPrefixState'
        : lv.hintLevel >= 3 ? 'hintPrefix3'
        : lv.hintLevel === 2 ? 'hintPrefix2' : 'hintPrefix1';
      Art.paperPanel(ctx, b.x, b.y, b.w, b.h, INK.white, lv.hintLevel === 4 ? '#EDF7F5' : '#F8F0DC', 7, true);
      Art.tape(ctx, b.x + b.w / 2 - 24, b.y - 7, 48, 13, -1);

      ctx.fillStyle = lv.hintLevel === 4 ? INK.tealDark : INK.outline;
      ctx.font = '600 13px ' + FONT;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      Art.wrapText(ctx, this.ct(prefixKey) + text, b.x + 14, b.y + 11, b.w - 44, 18);
      Art.label(ctx, '×', b.x + b.w - 16, b.y + 16, 16, 'rgba(41,40,33,.45)', 'center', 'middle');
    }

    slotRect() {
      const r = HUD.clipboard;
      return { x: r.x + 12, y: r.y + 42, w: r.w - 24, h: 54 };
    }

    drawClipBtn(ctx, b, text, fill, inkColor, pulse = false) {
      ctx.save();
      if (pulse) {
        const glow = 0.5 + 0.5 * Math.sin(this.time * 6.5);
        ctx.shadowColor = 'rgba(201,70,59,' + (0.35 + glow * 0.5).toFixed(2) + ')';
        ctx.shadowBlur = 11;
      } else {
        ctx.shadowColor = 'rgba(36,28,20,.16)';
        ctx.shadowBlur = 4; ctx.shadowOffsetY = 2;
      }
      ctx.fillStyle = fill;
      Art.rr(ctx, b.x, b.y, b.w, b.h, 5); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.4;
      Art.rr(ctx, b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1, 5); ctx.stroke();
      Art.label(ctx, text, b.x + b.w / 2, b.y + b.h / 2 + 1, 12.5, inkColor, 'center', 'middle', true);
    }

    drawClipboard(ctx) {
      const r = HUD.clipboard;
      Art.paperPanel(ctx, r.x, r.y, r.w, r.h, INK.white, '#F5ECD8', 8, true);

      // Metallic top binder clip
      ctx.fillStyle = INK.slate;
      Art.rr(ctx, r.x + r.w / 2 - 26, r.y - 8, 52, 16, 4); ctx.fill();
      ctx.strokeStyle = INK.outline; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = INK.white;
      ctx.fillRect(r.x + r.w / 2 - 11, r.y - 3, 22, 4);

      // Dual Slot Tabs (Slot 1 & Slot 2) — drawn at exact HUD.slotTabs bounds!
      HUD.slotTabs.forEach((tb, idx) => {
        const active = this.activeSlot === idx;
        const hasItem = !!this.slots[idx];
        ctx.fillStyle = active ? INK.teal : (hasItem ? '#E8DEC3' : 'rgba(232,222,195,.45)');
        Art.rr(ctx, tb.x, tb.y, tb.w, tb.h, 4); ctx.fill();
        ctx.strokeStyle = active ? INK.tealDark : 'rgba(85,71,53,.35)';
        ctx.lineWidth = 1; ctx.stroke();
        const tag = (idx === 0 ? '① ' : '② ') + (hasItem ? '●' : '○');
        Art.label(ctx, tag, tb.x + tb.w / 2, tb.y + tb.h / 2 + 0.5, 11.5, active ? INK.white : INK.outline, 'center', 'middle', active);
      });

      const slot = this.slotRect();
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(41,40,33,.24)';
      ctx.lineWidth = 1;
      ctx.strokeRect(slot.x + 0.5, slot.y + 0.5, slot.w, slot.h);
      ctx.restore();

      if (this.held && !this.thumbFly) {
        const h = this.held;
        const odd = ((h.rotSteps || 0) & 1) === 1;
        const rw = odd ? h.rect.h : h.rect.w;
        const rh = odd ? h.rect.w : h.rect.h;
        const s = Math.min((slot.w - 12) / rw, (slot.h - 8) / rh, 1.25);
        const w = h.rect.w * s, hh = h.rect.h * s;
        ctx.save();
        ctx.translate(slot.x + slot.w / 2, slot.y + slot.h / 2);
        ctx.rotate((h.rotSteps || 0) * Math.PI / 2);
        if (h.flipX) ctx.scale(-1, 1);
        ctx.drawImage(h.bmp, -w / 2, -hh / 2, w, hh);
        ctx.restore();
      } else if (!this.held) {
        Art.label(ctx, this.ct('emptySlot'), slot.x + slot.w / 2, slot.y + slot.h / 2, 12.5, '#727565', 'center', 'middle');
      }

      if (this.held) {
        const sIdx = this.held.scaleIdx ?? 1;
        const { needRot, needFlip, needScale } = this.heldNeedHint();
        const sLbl = sIdx === 0 ? this.ct('scaleSmall') : sIdx === 2 ? this.ct('scaleLarge') : this.ct('scaleNormal');
        this.drawClipBtn(ctx, HUD.rotBtn, '↻', INK.paper, INK.outline, needRot);
        this.drawClipBtn(ctx, HUD.flipBtn, '⇄', INK.paper, INK.outline, needFlip);
        this.drawClipBtn(ctx, HUD.scaleBtn, sLbl, sIdx === 2 ? INK.gold : sIdx === 0 ? '#D4EAE6' : INK.paper, INK.outline, needScale);
        this.drawClipBtn(ctx, HUD.cancelBtn, '×', INK.teal, INK.white, false);
      } else if (this.canReclaim()) {
        this.drawClipBtn(ctx, HUD.reclaim, this.ct('reclaimBtn'), INK.gold, INK.outline, false);
      } else if (this.lv.stickers.length > 0) {
        this.drawClipBtn(ctx, HUD.reclaim, this.ct('undoBtn'), INK.paper, INK.outline, false);
      }
    }

    drawBubble(ctx) {
      if (!this.bubble) return;
      const b = this.bubble;
      const a = b.t > b.dur - 260 ? Math.max(0, (b.dur - b.t) / 260) : 1;
      if (a <= 0) return;

      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = '700 13.5px ' + FONT;
      const tw = ctx.measureText(b.text).width;
      const w = Math.min(540, Math.ceil(tw) + 30);
      const h = 36;
      let bx = b.ax - w / 2;
      let by = b.ay - 56;
      if (!this.mobileMode && b.ax > 690 && b.ay > 330) { bx = b.ax - w - 22; by = b.ay - 48; }
      bx = U.clamp(bx, 28, 932 - w);
      by = U.clamp(by, 66, 502 - h);

      Art.paperPanel(ctx, bx, by, w, h, INK.white, '#FAF2DF', 8, true);
      Art.label(ctx, b.text, bx + w / 2, by + h / 2 + 1, 13.5, INK.outline, 'center', 'middle', true);
      ctx.restore();
    }

    // ---------- 作品集与自由拼贴导出 ----------
    getRankTitle() {
      const total = Object.keys(SOLUTION_NAMES).length;
      const usedSpecial = this.pieces.some(p => p && ['L3_TITLE', 'L3_NOTE', 'L8_RULER', 'L8_TELEPORT', 'L12_BRING_GOAL'].includes(p.solutionId));
      if (this.history.size >= total) return this.t('rankAllClear');
      if (this.history.size >= 24) return this.t('rankMaster');
      if (usedSpecial) return this.t('rankBreaker');
      return this.t('rankMagician');
    }

    showFolio(tab = 'folio') {
      if (this.phase === 'cheer' || this.phase === 'cleared' || tab === 'folio') {
        this.phase = 'portfolio';
      }
      const total = Object.keys(SOLUTION_NAMES).length;
      const title = this.getRankTitle();

      if (!this.plat.isMiniProgram && typeof document !== 'undefined') {
        const canvas = document.getElementById('folioCanvas');
        if (canvas) Art.composeFolio(canvas, this.pieces, this.history.size, title, this.history);
        const dialog = document.getElementById('folio');
        if (dialog && !dialog.open) dialog.showModal();
        const cntEl = document.getElementById('folioCount');
        if (cntEl) cntEl.textContent = this.history.size + ' / ' + total;
        const remain = document.getElementById('remain');
        if (remain) {
          remain.replaceChildren(...LEVELS.map(lv => {
            const row = document.createElement('li');
            const n = lv.solutions.filter(id => this.history.has(id)).length;
            const lvName = I18N ? I18N.levelTitle(lv.id) : lv.title;
            row.textContent = String(lv.id).padStart(2, '0') + ' ' + lvName + '　' + n + ' / ' + lv.solutions.length;
            return row;
          }));
        }
        const hint = document.getElementById('folioHint');
        if (hint) hint.textContent = this.history.size >= total ? this.t('folioAllClear') : this.t('folioMoreHint');
      }
      this.onFolioOpen?.(tab);
      this.onUI?.();
    }

    replay() {
      if (!this.plat.isMiniProgram && typeof document !== 'undefined') {
        const d = document.getElementById('folio');
        if (d && d.open) d.close();
      }
      this.pieces = [];
      this.globalTurn = -1;
      this.mode = 'story';
      this.activeChallenge = null;
      this.enterLevel(0);
    }

    saveFolio() {
      const canvas = document.getElementById('folioCanvas');
      const hint = document.getElementById('folioHint');
      try {
        canvas.toBlob(blob => {
          if (!blob) { if (hint) hint.textContent = this.t('folioExportFail'); return; }
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = '现实剪贴板-十二幕典藏作品集.png';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 3000);
          if (hint) hint.textContent = this.t('folioExportOk');
          this.unlockAchievement('COLLAGE_STUDIO');
        }, 'image/png');
      } catch (e) {
        if (hint) hint.textContent = this.t('folioExportFail');
      }
    }

    exportCollagePng() {
      try {
        this.clean.toBlob(blob => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = '现实剪贴板-自由拼贴-第' + String(this.lv.def.id).padStart(2, '0') + '幕.png';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 3000);
          this.showBubble(this.t('collageSaved'), 480, 140);
          this.unlockAchievement('COLLAGE_STUDIO');
        }, 'image/png');
      } catch (e) { /* ignore */ }
    }
  }

  return Game;
});
