(function () {
  const { HUD, LEVELS, INK, SCALES, SCALE_LABELS, SCALE_CYCLE, SOLUTION_NAMES, ACHIEVEMENTS } = RC_CONFIG;
  const FONT = Art.FONT;
  const GLOBAL_TAUNTS = ['这块空气打包了', '墙上多了个补丁', '空白也算精装修', '贴得好，下次贴哪', '这张留给房东猜'];

  class Game {
    constructor() {
      this.canvas = document.getElementById('game');
      this.ctx = this.canvas.getContext('2d');
      this.clean = document.createElement('canvas');
      this.cctx = this.clean.getContext('2d');

      this.time = 0;
      this.last = 0;
      this.sx = 1;
      this.sy = 1;
      this.epoch = 0;
      this.phase = 'play';
      this.levelIndex = 0;
      this.lv = null;

      this.held = null;
      this.gesture = null;
      this.selection = null;
      this.press = null;
      this.bubble = null;
      this.thumbFly = null;
      this.pointer = { x: 0, y: 0, in: false };
      this.pointerId = null;

      this.pieces = [];
      this.solvedPiece = null;
      this.history = this.loadHistory();
      this.achievements = this.loadAchievements();
      this.globalTurn = -1;
      this.tutorialOn = false;
      this.touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

      this.fx = [];
      this.banner = null;
      this.toast = null;
      this.transition = null;
      this.coverOpen = true;
      this.hasStarted = false;

      this.resize();
      this.bindEvents();
      this.enterLevel(0);
      requestAnimationFrame(ts => this.frame(ts));
    }

    // ---------- 存储 ----------
    loadHistory() {
      try {
        const raw = localStorage.getItem('rc.history');
        return new Set(raw ? JSON.parse(raw) : []);
      } catch (e) {
        return new Set();
      }
    }

    saveHistory() {
      try {
        localStorage.setItem('rc.history', JSON.stringify([...this.history]));
      } catch (e) { /* 存储不可用时仅保留本次 */ }
    }

    loadAchievements() {
      try {
        const raw = localStorage.getItem('rc.ach');
        return new Set(raw ? JSON.parse(raw) : []);
      } catch (e) {
        return new Set();
      }
    }

    saveAchievements() {
      try {
        localStorage.setItem('rc.ach', JSON.stringify([...this.achievements]));
      } catch (e) { /* ignore */ }
    }

    unlockAchievement(id) {
      if (this.achievements.has(id)) return;
      const ach = ACHIEVEMENTS.find(a => a.id === id);
      if (!ach) return;
      this.achievements.add(id);
      this.saveAchievements();
      this.toast = { title: '勋章解锁：' + ach.name, desc: ach.desc, t: 0, dur: 2800 };
      Sound.stamp();
      this.onUI?.();
    }

    tutorialSeen() {
      try { return localStorage.getItem('rc.seenCut') === '1'; } catch (e) { return true; }
    }

    markTutorial() {
      try { localStorage.setItem('rc.seenCut', '1'); } catch (e) { /* ignore */ }
    }

    isSingleton(src) {
      return !!(src && (src.singleton || src.id === 'title' || src.id === 'note' || src.id === 'ruler'
        || src.id === 'walker_self' || src.id === 'goal_arch' || src.id === 'balcony_key'
        || src.id === 'walker_mini' || src.id === 'title12'));
    }

    walkerRect() {
      const w = this.lv && this.lv.walker;
      if (!w) return { x: 0, y: 0, w: 0, h: 0 };
      return { x: w.x - 14, y: w.y - 46, w: 28, h: 46 };
    }

    // ---------- 关卡 ----------
    enterLevel(i) {
      this.epoch++;
      if (this.pointerId !== null) {
        try { this.canvas.releasePointerCapture(this.pointerId); } catch (e) { /* ignore */ }
        this.pointerId = null;
      }
      this.levelIndex = U.clamp(i, 0, LEVELS.length - 1);
      const def = JSON.parse(JSON.stringify(LEVELS[this.levelIndex]));
      const lv = {
        def,
        walker: {
          x: def.startX, y: def.startY, dir: 1, phase: 0, moving: true,
          mode: 'walk', targetX: def.blockX, targetY: null, speed: 160,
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
        hintLevel: 1,
        cheerT: 0,
        frameObjects: []
      };
      this.lv = lv;
      this.phase = 'play';
      this.held = null;
      this.gesture = null;
      this.selection = null;
      this.press = null;
      this.bubble = null;
      this.thumbFly = null;
      this.solvedPiece = null;
      this.banner = null;
      this.fx = [];
      this.transition = { t: 0, dur: 0.24 };
      this.tutorialOn = this.levelIndex === 0 && !this.tutorialSeen();
      this.onUI?.();
    }

    jumpToLevel(i) {
      const dialog = document.getElementById('folio');
      if (dialog && dialog.open) dialog.close();
      Sound.click();
      this.hasStarted = true;
      this.enterLevel(i);
    }

    setCoverOpen(v) {
      this.coverOpen = !!v;
    }

    startFromCover(levelIdx) {
      this.coverOpen = false;
      this.hasStarted = true;
      Sound.init();
      Sound.cut();
      if (levelIdx != null) this.enterLevel(levelIdx);
      else this.onUI?.();
    }

    get HUD() { return HUD; }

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
          kind,
          t: 0,
          dur: kind === 'heart' ? 0.9 : (0.45 + Math.random() * 0.45)
        });
      }
    }

    // ---------- 变换 ----------
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = window.devicePixelRatio || 1;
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
    }

    toLogical(e) {
      const r = this.canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (960 / r.width),
        y: (e.clientY - r.top) * (540 / r.height)
      };
    }

    // ---------- 事件 ----------
    bindEvents() {
      const c = this.canvas;
      c.addEventListener('pointerdown', e => this.onDown(e));
      c.addEventListener('pointermove', e => this.onMove(e));
      c.addEventListener('pointerup', e => this.onUp(e));
      c.addEventListener('pointercancel', e => this.onCancel(e));
      c.addEventListener('lostpointercapture', e => this.onCancel(e));
      c.addEventListener('pointerleave', () => { this.pointer.in = false; });
      c.addEventListener('pointerenter', () => { this.pointer.in = true; });
      c.addEventListener('contextmenu', e => {
        e.preventDefault();
        if (this.phase === 'play') this.cancelGesture();
      });
      window.addEventListener('keydown', e => {
        Sound.init();
        if (e.repeat) return;
        if (this.coverOpen) return;
        const dialog = document.getElementById('folio');
        if (dialog && dialog.open) return;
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
      const src = this.lv.sources.find(s => s.id === 'note');
      return this.lv.def.id === 3 && src && src.state === 'origin' && !this.lv.noteHidden;
    }

    hintBannerShown() {
      return this.lv && this.lv.def.id !== 3 && this.lv.hintTimer > 0;
    }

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
          this.showBubble('标题栏在第三幕已经加过班了，看看右上角的刻度尺？', p.x, 58);
          return null;
        }
      }
      if (U.contains(HUD.scene, p.x, p.y)) return HUD.scene;
      return null;
    }

    onDown(e) {
      if (this.phase !== 'play') return;
      if (this.pointerId !== null) return;
      Sound.init();
      if (e.pointerType === 'touch') this.touch = true;
      const p = this.toLogical(e);
      this.pointerId = e.pointerId;
      this.pointer = { x: p.x, y: p.y, in: true };
      try { this.canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }

      if (this.held) {
        if (U.contains(HUD.rotBtn, p.x, p.y)) { this.press = { btn: 'rotate', x0: p.x, y0: p.y }; return; }
        if (U.contains(HUD.flipBtn, p.x, p.y)) { this.press = { btn: 'flip', x0: p.x, y0: p.y }; return; }
        if (U.contains(HUD.scaleBtn, p.x, p.y)) { this.press = { btn: 'scale', x0: p.x, y0: p.y }; return; }
        if (U.contains(HUD.cancelBtn, p.x, p.y)) { this.press = { btn: 'cancel', x0: p.x, y0: p.y }; return; }
      } else {
        if (this.canReclaim() && U.contains(HUD.reclaim, p.x, p.y)) {
          this.press = { btn: 'reclaim', x0: p.x, y0: p.y };
          return;
        }
        if (!this.canReclaim() && this.lv.stickers.length > 0 && U.contains(HUD.reclaim, p.x, p.y)) {
          this.press = { btn: 'undo', x0: p.x, y0: p.y };
          return;
        }
      }

      if (this.noteShown() && U.contains(HUD.hintClose, p.x, p.y)) {
        this.press = { btn: 'hintclose', x0: p.x, y0: p.y };
        return;
      }
      if (this.hintBannerShown() && U.contains(HUD.hintBanner, p.x, p.y)) {
        this.press = { btn: 'bannerclose', x0: p.x, y0: p.y };
        return;
      }
      if (U.contains(HUD.clipboard, p.x, p.y)) {
        this.press = { btn: 'card', x0: p.x, y0: p.y };
        return;
      }

      if (this.held) {
        this.gesture = { kind: 'paste', x0: p.x, y0: p.y, x: p.x, y: p.y };
        return;
      }

      const region = this.pickRegion(p);
      if (region) {
        this.gesture = { kind: 'select', region, x0: p.x, y0: p.y, x: p.x, y: p.y };
        this.selection = { x: p.x, y: p.y, w: 0, h: 0 };
      }
    }

    onMove(e) {
      const p = this.toLogical(e);
      if (this.pointerId === null || e.pointerId === this.pointerId) {
        this.pointer = { x: p.x, y: p.y, in: true };
      }
      if (e.pointerId !== this.pointerId) return;
      if (!this.gesture) return;
      if (this.gesture.kind === 'select') {
        const r = this.gesture.region;
        this.gesture.x = U.clamp(p.x, r.x, r.x + r.w);
        this.gesture.y = U.clamp(p.y, r.y, r.y + r.h);
        this.selection = U.normRect(this.gesture.x0, this.gesture.y0, this.gesture.x, this.gesture.y);
      } else {
        this.gesture.x = p.x;
        this.gesture.y = p.y;
      }
    }

    onUp(e) {
      if (e.pointerId !== this.pointerId) return;
      this.pointerId = null;
      try { this.canvas.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const p = this.toLogical(e);

      if (this.gesture) {
        const g = this.gesture;
        if (g.kind === 'select') {
          const r = this.selection;
          this.gesture = null;
          this.selection = null;
          if (r && r.w >= 24 - 1e-6 && r.h >= 24 - 1e-6) {
            this.capture(r);
          } else if (r && (r.w > 8 || r.h > 8)) {
            Sound.deny();
            this.showBubble('框大一点才能剪下来', p.x, p.y);
          }
        } else {
          const moved = U.dist(g.x0, g.y0, p.x, p.y);
          const tapTol = this.touch ? 16 : 6;
          this.gesture = null;
          if (moved < tapTol
            && U.contains(HUD.scene, p.x, p.y)
            && !U.contains(HUD.clipboard, p.x, p.y)) {
            this.paste(p.x, p.y);
          }
        }
        return;
      }

      if (this.press) {
        const pr = this.press;
        this.press = null;
        const moved = U.dist(pr.x0, pr.y0, p.x, p.y);
        const tapTol = this.touch ? 16 : 6;
        let same = false;
        if (pr.btn === 'reclaim') same = this.canReclaim() && U.contains(HUD.reclaim, p.x, p.y);
        else if (pr.btn === 'undo') same = !this.held && !this.canReclaim() && this.lv.stickers.length > 0 && U.contains(HUD.reclaim, p.x, p.y);
        else if (pr.btn === 'rotate') same = this.held && U.contains(HUD.rotBtn, p.x, p.y);
        else if (pr.btn === 'flip') same = this.held && U.contains(HUD.flipBtn, p.x, p.y);
        else if (pr.btn === 'scale') same = this.held && U.contains(HUD.scaleBtn, p.x, p.y);
        else if (pr.btn === 'cancel') same = this.held && U.contains(HUD.cancelBtn, p.x, p.y);
        else if (pr.btn === 'hintclose') same = this.noteShown() && U.contains(HUD.hintClose, p.x, p.y);
        else if (pr.btn === 'bannerclose') same = this.hintBannerShown() && U.contains(HUD.hintBanner, p.x, p.y);
        else if (pr.btn === 'card') same = U.contains(HUD.clipboard, p.x, p.y);

        if (same && moved < tapTol) this.doButton(pr.btn);
      }
    }

    onCancel(e) {
      if (e.pointerId !== this.pointerId) return;
      this.pointerId = null;
      this.gesture = null;
      this.selection = null;
      this.press = null;
    }

    cancelGesture() {
      if (this.gesture) {
        this.gesture = null;
        this.selection = null;
        return;
      }
      if (this.held) {
        const h = this.held;
        const src = h.srcId && this.lv.sources.find(s => s.id === h.srcId);
        if (src && this.isSingleton(src) && src.state === 'held') {
          src.state = 'origin';
          if (src.id === 'walker_self' || src.id === 'walker_mini') {
            this.lv.walker.hidden = false;
            if (!this.lv.walker.approachDone) this.walkTo(this.lv.def.blockX, 160);
          }
        }
        this.held = null;
        this.thumbFly = null;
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
      this.onUI?.();
    }

    rotateHeld() {
      if (!this.held || this.phase !== 'play') return;
      const next = U.rotateCW(this.held.rotSteps, this.held.flipX);
      this.held.rotSteps = next.rotSteps;
      this.held.flipX = next.flipX;
      Sound.rotate();
      this.unlockAchievement('TRANSFORM');
      this.onUI?.();
    }

    flipHeld() {
      if (!this.held || this.phase !== 'play') return;
      const next = U.flipH(this.held.rotSteps, this.held.flipX);
      this.held.rotSteps = next.rotSteps;
      this.held.flipX = next.flipX;
      Sound.flip();
      this.unlockAchievement('TRANSFORM');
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
        case 'reset':
          Sound.click();
          this.enterLevel(this.levelIndex);
          break;
        case 'hint':
          Sound.click();
          this.showHint();
          break;
        case 'sound':
          Sound.init();
          Sound.setMuted(!Sound.muted);
          Sound.click();
          break;
        case 'reclaim':
          this.reclaim();
          break;
        case 'undo':
          this.undoSticker();
          break;
        case 'rotate':
          this.rotateHeld();
          break;
        case 'flip':
          this.flipHeld();
          break;
        case 'scale':
          this.scaleHeld();
          break;
        case 'cancel':
          Sound.click();
          this.cancelGesture();
          break;
        case 'hintclose':
          this.lv.noteHidden = true;
          Sound.click();
          break;
        case 'bannerclose':
          this.lv.hintTimer = 0;
          Sound.click();
          break;
        default:
          break;
      }
    }

    showHint() {
      const lv = this.lv;
      if (lv.def.id !== 3) {
        if (lv.hintTimer > 0 && lv.hintLevel === 1 && lv.def.deepHint) {
          lv.hintLevel = 2;
          lv.hintTimer = 7.0;
        } else {
          lv.hintLevel = 1;
          lv.hintTimer = 4.5;
        }
        return;
      }
      const src = lv.sources.find(s => s.id === 'note');
      if (!src) return;
      if (src.state === 'origin') {
        if (lv.noteHidden) lv.noteHidden = false;
        lv.notePulse = 1.6;
      } else if (src.state === 'held') {
        this.showBubble('提示纸在你手里，贴到缺口上试试', HUD.hint.x + HUD.hint.w / 2, 58);
      } else if (src.state === 'stuck') {
        this.showBubble('纸贴歪了，用剪贴板的「取回纸片」', HUD.hint.x + HUD.hint.w / 2, 58);
      } else {
        this.showBubble('提示纸已经铺成桥了', HUD.hint.x + HUD.hint.w / 2, 58);
      }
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

      const bmp = document.createElement('canvas');
      bmp.width = w;
      bmp.height = h;
      bmp.getContext('2d').drawImage(this.clean, x0, y0, w, h, 0, 0, w, h);

      const selArea = rect.w * rect.h;
      let best = null;
      lv.sources.forEach((s, idx) => {
        if (s.state !== 'origin' || (s.id === 'note' && lv.noteHidden)) return;
        const sRect = (s.id === 'walker_self' || s.id === 'walker_mini') ? this.walkerRect() : s.rect;
        const I = U.overlap(rect, sRect);
        if (I <= 0) return;
        const sa = sRect.w * sRect.h;
        if (I / sa >= 0.30 - 1e-9 || I / selArea >= 0.45 - 1e-9) {
          const iou = I / (sa + selArea - I);
          if (!best
            || iou > best.iou + 1e-9
            || (Math.abs(iou - best.iou) < 1e-9 && (I > best.I + 1e-9
              || (Math.abs(I - best.I) < 1e-9 && idx < best.idx)))) {
            best = { s, idx, I, iou };
          }
        }
      });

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
      this.thumbFly = { t: 0, dur: 180, rect: { ...rect } };
      this.spawnFx(cpt.x, cpt.y, 8, [INK.white, INK.teal, INK.ochre], 'confetti', 70);
      Sound.cut();
      if (this.tutorialOn) {
        this.tutorialOn = false;
        this.markTutorial();
      }
    }

    // ---------- 粘贴 ----------
    paste(x, y) {
      const lv = this.lv;
      const scrap = this.held;
      if (!scrap) return;
      this.held = null;
      this.thumbFly = null;

      let target = null;
      let dirReject = null;
      let scaleReject = null;

      for (const t of lv.def.targets) {
        let hit = U.contains(t.zone, x, y);
        if (!hit && (t.id === 'walkerHead' || t.id === 'walkerGhost')) {
          const wr = this.walkerRect();
          hit = U.contains({ x: wr.x - 24, y: wr.y - 38, w: wr.w + 48, h: wr.h + 50 }, x, y);
        }
        if (!hit && t.id === 'stopSign') {
          const wr = this.walkerRect();
          hit = U.contains({ x: wr.x - 20, y: wr.y - 24, w: wr.w + 40, h: wr.h + 36 }, x, y);
        }
        if (hit && scrap.tag && t.accepts.includes(scrap.tag)) {
          if (lv.def.id === 1 && scrap.tag === 'tree_trunk' && ((scrap.rotSteps || 0) & 1) !== 1) {
            dirReject = 'trunk_vertical'; break;
          }
          if (lv.def.id === 6 && scrap.tag === 'arrow_strip') {
            const [vx] = U.transformDir(-1, 0, scrap.flipX, scrap.rotSteps);
            if (vx !== 1) { dirReject = 'arrows_wrong_dir'; break; }
          }
          if (lv.def.id === 7 && scrap.tag === 'door_art') {
            const [, vy] = U.transformDir(-1, 0, scrap.flipX, scrap.rotSteps);
            if (vy !== -1) { dirReject = 'door_wrong_dir'; break; }
          }
          if ((lv.def.id === 3 && scrap.tag === 'sign_board') || (lv.def.id === 8 && scrap.tag === 'draft_note')) {
            if ((scrap.scaleIdx ?? 1) !== 2) { scaleReject = 'need_enlarge_bridge'; break; }
          }
          if (lv.def.id === 9 && (scrap.tag === 'mini_key' || scrap.tag === 'mini_plane') && (scrap.scaleIdx ?? 1) !== 2) {
            scaleReject = 'need_enlarge';
            break;
          }
          if (lv.def.id === 9 && scrap.tag === 'walker_mini' && (scrap.scaleIdx ?? 1) !== 0) {
            scaleReject = 'need_shrink';
            break;
          }
          if (lv.def.id === 12 && scrap.tag === 'washi_tape' && (scrap.scaleIdx ?? 1) !== 2) {
            scaleReject = 'need_enlarge_tape';
            break;
          }
          target = t;
          break;
        }
      }

      if (target) {
        if (lv.def.id === 2 && scrap.tag === 'balcony_key') {
          scrap.dropPos = { x: U.clamp(x, 120, 420), y: 416 };
        }
        if (lv.def.id === 5 && scrap.tag === 'cat_box') {
          scrap.dropPos = target.id === 'boxRoof'
            ? { x: 760, y: 204, onRoof: true }
            : { x: 260, y: 404, onRoof: false };
        }
        if (lv.def.id === 8 && scrap.tag === 'walker_cutout') {
          scrap.dropPos = { x: U.clamp(x, 666, 900), y: 376 };
        }
        if (lv.def.id === 12 && scrap.tag === 'goal_arch') {
          scrap.dropPos = { x: U.clamp(x, 128, 210), y: 382 };
        }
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

      this.spawnFx(x, y, 7, [INK.white, INK.paper, INK.ochre], 'dust', 65);
      Sound.paste();
      if (dirReject === 'trunk_vertical') {
        this.showBubble('树干竖着挡路啦！点剪贴板「旋转」(E) 放平架天桥', x, y);
      } else if (dirReject === 'arrows_wrong_dir') {
        this.showBubble('箭头还是反的！试试剪贴板的「翻转」(F)', x, y);
      } else if (dirReject === 'door_wrong_dir') {
        this.showBubble('门还是歪的！点剪贴板「旋转」(E) 把它扶正', x, y);
      } else if (scaleReject === 'need_enlarge') {
        this.showBubble('尺寸太小啦！点剪贴板「缩放」(S) 放大再贴', x, y);
      } else if (scaleReject === 'need_enlarge_bridge') {
        this.showBubble('尺寸太短跨不过去！点剪贴板「缩放」(S) 放大再贴', x, y);
      } else if (scaleReject === 'need_shrink') {
        this.showBubble('门洞太矮撞头啦！点「缩放」(S) 缩小成「小」(×0.6)', x, y);
      } else if (scaleReject === 'need_enlarge_tape') {
        this.showBubble('胶带太短跨不过星河！点「缩放」(S) 放大再贴', x, y);
      } else {
        this.taunt(scrap, x, y);
      }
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
      Sound.paste();
      Sound.success();
      lv.runner = this.buildCutscene(effect);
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
        R.call(() => this.walkTo(lv.def.goalX, 180));
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'redLight') {
        R.wait(approach);
        R.tween(200, p => { lv.cut.apple = U.easeInOut(p); });
        R.call(() => { lv.cut.apple = 1; lv.trafficHalt = true; Sound.brake(); });
        R.wait(() => this.crossingClear());
        R.call(() => this.walkTo(lv.def.goalX, 180));
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'trunkBridge') {
        R.wait(approach);
        R.tween(320, p => { lv.cut.trunkBridge = U.easeInOut(p); });
        R.call(() => { lv.cut.trunkBridge = 1; Sound.paste(); this.walkTo(340, 180); });
        R.wait(() => Math.abs(w.x - 340) < 0.6);
        R.call(() => { w.moving = true; w.mode = 'walk'; });
        R.tween(420, p => {
          w.x = U.lerp(340, 364, p);
          w.y = U.lerp(380, 236, p);
          w.phase += 0.18;
        });
        R.tween(860, p => {
          w.x = U.lerp(364, 564, p);
          w.y = 236;
          w.phase += 0.18;
        });
        R.tween(420, p => {
          w.x = U.lerp(564, 588, p);
          w.y = U.lerp(236, 380, p);
          w.phase += 0.18;
        });
        R.call(() => { w.y = 380; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'cloudJump') {
        R.wait(approach);
        R.tween(280, p => { lv.cut.cloud = U.easeOut(p); });
        R.call(() => { lv.cut.cloud = 1; this.walkTo(476, 180); });
        R.wait(() => Math.abs(w.x - 476) < 0.6);
        R.call(() => { w.moving = false; Sound.bounce(); });
        R.tween(90, p => { lv.cut.squash = p; });
        R.tween(130, p => { lv.cut.squash = 1 - p; });
        R.call(() => {
          lv.cut.squash = 0; w.mode = 'jump'; w.moving = false; w.targetX = null; w.x = 476; w.y = 408;
        });
        R.tween(760, p => {
          const pt = U.bezier([476, 408], [438, 66], [524, 208], U.easeInOut(p));
          w.x = pt[0]; w.y = pt[1]; w.phase += 0.16;
        });
        R.call(() => { w.mode = 'walk'; w.y = 208; w.x = 524; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'ladder') {
        R.wait(approach);
        R.tween(350, p => { lv.cut.ladderFly = U.easeInOut(p); });
        R.call(() => { lv.cut.ladderFly = 1; this.walkTo(488, 180); });
        R.wait(() => Math.abs(w.x - 488) < 0.6);
        R.call(() => { w.mode = 'climb'; w.moving = true; w.phase = 0; w.targetX = null; w.x = 488; w.targetY = 208; });
        R.wait(() => w.y <= 208.5);
        R.call(() => { w.y = 208; w.targetY = null; w.mode = 'walk'; w.moving = false; w.x = 504; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'keyFetch') {
        const kx = (lv.cutScrap && lv.cutScrap.dropPos && lv.cutScrap.dropPos.x) || 260;
        lv.cut.keyDropPos = { x: kx, y: 416 };
        R.tween(280, p => { lv.cut.keyFetch = U.easeInOut(p); });
        R.call(() => {
          lv.cut.keyFetch = 1;
          Sound.paste();
          this.spawnFx(kx, 412, 8, [INK.gold, INK.white], 'spark', 65);
          this.walkTo(kx, 185);
        });
        R.wait(() => Math.abs(w.x - kx) < 1.2);
        R.call(() => { lv.cut.keyPicked = true; this.finishLevel(); });
        return R;
      }

      if (effect === 'titleBridge' || effect === 'noteBridge' || effect === 'signBridge') {
        R.wait(approach);
        R.tween(420, p => { lv.cut.bridge = U.easeInOut(p); });
        R.call(() => { lv.cut.bridge = 1; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      // L4: 蘑菇伞 / 太阳晒云
      if (effect === 'mushroomUmbrella') {
        R.wait(approach);
        R.tween(240, p => { lv.cut.umbrellaFly = U.easeInOut(p); });
        R.call(() => {
          lv.cut.umbrellaFly = 1;
          w.umbrella = true;
          Sound.bounce();
          this.walkTo(lv.def.goalX, 180);
        });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'sunClear') {
        R.wait(approach);
        R.tween(260, p => { lv.cut.sunFly = U.easeInOut(p); });
        R.call(() => { lv.cut.sunFly = 1; Sound.sunChime(); });
        R.tween(420, p => { lv.cut.sunClear = U.easeOut(p); });
        R.call(() => { lv.cut.sunClear = 1; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'rainCanopy') {
        R.wait(approach);
        R.tween(320, p => { lv.cut.canopy = U.easeInOut(p); });
        R.call(() => { lv.cut.canopy = 1; Sound.paste(); this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      // L5: 喂烤鱼 / 闹钟吵醒
      if (effect === 'feedCat') {
        R.wait(approach);
        R.tween(260, p => { lv.cut.fishFly = U.easeInOut(p); });
        R.call(() => {
          lv.cut.fishFly = 1;
          lv.catState = 'walkToBowl';
          lv.catDir = 1;
          Sound.meow();
        });
        R.tween(680, p => { lv.catX = U.lerp(516, 236, U.easeInOut(p)); });
        R.call(() => {
          lv.catState = 'eating';
          Sound.purr();
          this.spawnFx(200, 350, 5, [INK.apple], 'heart', 50);
          this.walkTo(lv.def.goalX, 180);
        });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'wakeCat') {
        R.wait(approach);
        R.tween(220, p => { lv.cut.alarmFly = U.easeInOut(p); lv.cut.alarmRing = 0; });
        R.call(() => { lv.cut.alarmFly = 1; Sound.alarm(); });
        R.tween(480, p => { lv.cut.alarmRing = p; });
        R.call(() => {
          lv.cut.alarmRing = 0;
          lv.catState = 'jumping';
          lv.catDir = -1;
          Sound.meow();
        });
        R.tween(540, p => {
          const pt = U.bezier([516, 404], [650, 110], [760, 204], U.easeInOut(p));
          lv.catX = pt[0]; lv.catY = pt[1];
        });
        R.call(() => {
          lv.catState = 'onWall';
          this.walkTo(lv.def.goalX, 180);
        });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'catBox') {
        const bp = (lv.cutScrap && lv.cutScrap.dropPos) || { x: 760, y: 204, onRoof: true };
        lv.cut.boxPos = bp;
        R.wait(approach);
        R.tween(260, p => { lv.cut.boxFly = U.easeInOut(p); });
        R.call(() => {
          lv.cut.boxFly = 1;
          lv.catState = bp.onRoof ? 'jumping' : 'walkToBowl';
          lv.catDir = bp.onRoof ? -1 : 1;
          Sound.meow();
        });
        R.tween(620, p => {
          const ep = U.easeInOut(p);
          if (bp.onRoof) {
            const pt = U.bezier([516, 404], [650, 96], [bp.x, bp.y], ep);
            lv.catX = pt[0]; lv.catY = pt[1];
          } else {
            lv.catX = U.lerp(516, bp.x, ep);
          }
        });
        R.call(() => {
          lv.catState = 'inBox';
          Sound.purr();
          this.spawnFx(bp.x, bp.y - 48, 6, [INK.apple], 'heart', 55);
          this.walkTo(lv.def.goalX, 180);
        });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      // L6: 逆转传送带 / 暂停传送带
      if (effect === 'reverseBelt') {
        R.wait(approach);
        R.tween(220, p => { lv.cut.beltFlip = U.easeInOut(p); });
        R.call(() => {
          lv.cut.beltFlip = 1;
          lv.cut.beltDir = 1;
          Sound.gear();
          this.walkTo(lv.def.goalX, 240);
        });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'pauseBelt') {
        R.wait(approach);
        R.tween(220, p => { lv.cut.pauseStamp = U.easeInOut(p); });
        R.call(() => {
          lv.cut.pauseStamp = 1;
          lv.cut.beltDir = 0;
          lv.cut.beltPaused = true;
          Sound.pauseClick();
          this.walkTo(lv.def.goalX, 180);
        });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'ejectLaunch') {
        R.wait(approach);
        R.tween(240, p => { lv.cut.ejectPad = U.easeInOut(p); });
        R.call(() => { lv.cut.ejectPad = 1; this.walkTo(312, 180); });
        R.wait(() => Math.abs(w.x - 312) < 0.6);
        R.call(() => { w.moving = false; w.mode = 'jump'; Sound.bounce(); });
        R.tween(820, p => {
          lv.cut.ejectSpring = Math.min(1, p * 2.5);
          const pt = U.bezier([312, 408], [500, 118], [672, 408], U.easeInOut(p));
          w.x = pt[0]; w.y = pt[1]; w.phase += 0.15;
        });
        R.call(() => { w.mode = 'walk'; w.y = 408; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      // L7: 旋转门 / 黑洞地道
      if (effect === 'galleryDoor') {
        R.wait(approach);
        R.call(() => Sound.doorOpen());
        R.tween(340, p => { lv.cut.doorOpen = U.easeOut(p); });
        R.call(() => { lv.cut.doorOpen = 1; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'portableHole') {
        R.wait(approach);
        R.call(() => Sound.tunnelPop());
        R.tween(260, p => { lv.cut.holeOpen = U.easeOutBack(p); });
        R.call(() => { lv.cut.holeOpen = 1; this.walkTo(386, 180); });
        R.wait(() => Math.abs(w.x - 386) < 0.6);
        R.call(() => { w.moving = false; Sound.tunnelPop(); });
        R.tween(160, p => { w.y = U.lerp(412, 444, p); });
        R.call(() => { w.x = 588; Sound.bounce(); });
        R.tween(220, p => { w.y = U.lerp(444, 412, U.easeOutBack(p)); });
        R.call(() => { w.y = 412; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'ghostPhase') {
        R.wait(approach);
        R.tween(240, p => { lv.cut.ghostFly = U.easeInOut(p); });
        R.call(() => {
          lv.cut.ghostFly = 1;
          w.ghost = true;
          Sound.ghostPhase();
        });
        let sx = lv.def.blockX;
        R.call(() => { sx = w.x; });
        R.tween(860, p => {
          w.x = U.lerp(sx, 578, U.easeInOut(p));
          w.phase += 0.14;
        });
        R.call(() => {
          w.ghost = false;
          this.walkTo(lv.def.goalX, 180);
        });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      // L8: 页眉刻度尺架桥 / 直接空投主角
      if (effect === 'rulerBridge') {
        R.call(() => { if (!w.approachDone && w.targetX == null) this.walkTo(lv.def.blockX, 160); });
        R.wait(approach);
        R.tween(400, p => { lv.cut.rulerBridge = U.easeInOut(p); });
        R.call(() => { lv.cut.rulerBridge = 1; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'walkerDrop') {
        const dp = (lv.cutScrap && lv.cutScrap.dropPos) || { x: lv.def.goalX - 24, y: lv.def.goalY };
        lv.cut.dropTarget = { x: dp.x - 16, y: dp.y - 46, w: 32, h: 46 };
        R.tween(320, p => { lv.cut.walkerDrop = U.easeInOut(p); });
        R.call(() => {
          lv.cut.walkerDrop = 1;
          w.hidden = false;
          w.x = dp.x;
          w.y = lv.def.goalY;
          w.approachDone = true;
          this.spawnFx(dp.x, lv.def.goalY - 8, 10, [INK.white, INK.ochre, INK.teal], 'dust', 85);
          Sound.paste();
          this.walkTo(lv.def.goalX, 180);
        });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'patchNote') {
        R.call(() => { if (!w.approachDone && w.targetX == null) this.walkTo(lv.def.blockX, 160); });
        R.wait(approach);
        R.tween(380, p => { lv.cut.patchNote = U.easeInOut(p); });
        R.call(() => { lv.cut.patchNote = 1; Sound.paste(); this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      // L9: 放大袖珍钥匙 / 放大纸飞机
      if (effect === 'giantKey') {
        R.wait(approach);
        R.tween(260, p => { lv.cut.keyFly = U.easeInOut(p); });
        R.call(() => { lv.cut.keyFly = 1; Sound.lockOpen(); });
        R.tween(320, p => { lv.cut.keyTurn = U.easeInOut(p); });
        R.call(() => { this.spawnFx(528, 286, 10, [INK.gold, INK.white], 'spark', 85); });
        R.tween(380, p => { lv.cut.gateOpen = U.easeOut(p); });
        R.call(() => { lv.cut.gateOpen = 1; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'giantPlane') {
        R.wait(approach);
        R.tween(260, p => { lv.cut.planeFly = U.easeInOut(p); });
        let sx = lv.def.blockX;
        R.call(() => {
          lv.cut.planeFly = 1;
          sx = w.x;
          lv.cut.planeTrail = [[w.x, w.y - 16]];
          w.ridingPlane = true;
          w.mode = 'jump';
          Sound.whoosh();
        });
        R.tween(900, p => {
          const ep = U.easeInOut(p);
          const pt = U.bezier([sx, 408], [528, 92], [684, 408], ep);
          w.planeAngle = Math.atan2(pt[1] - w.y, Math.max(1, pt[0] - w.x));
          w.x = pt[0]; w.y = pt[1];
          lv.cut.planeTrail.push([pt[0], pt[1] - 14]);
        });
        R.call(() => {
          w.ridingPlane = false;
          w.mode = 'walk';
          w.y = 408;
          this.walkTo(lv.def.goalX, 180);
        });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'miniDoor') {
        R.tween(260, p => { lv.cut.miniDrop = U.easeInOut(p); });
        R.call(() => {
          lv.cut.miniDrop = 1;
          w.hidden = false;
          w.x = 446;
          w.y = 408;
          w.scale = 0.58;
          w.approachDone = true;
          Sound.scaleDown();
          this.walkTo(614, 170);
        });
        R.wait(() => Math.abs(w.x - 614) < 0.8);
        R.call(() => {
          w.scale = 1;
          Sound.scaleUp();
          this.spawnFx(w.x, w.y - 20, 8, [INK.white, INK.gold], 'dust', 65);
          this.walkTo(lv.def.goalX, 180);
        });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      // L10: 「开」字门 / 「飞」字翅膀
      if (effect === 'wordOpen') {
        R.wait(approach);
        R.tween(240, p => { lv.cut.openStamp = U.easeInOut(p); });
        R.call(() => {
          lv.cut.openStamp = 1;
          Sound.stamp();
          this.spawnFx(508, 178, 12, [INK.apple, INK.teal, INK.white], 'confetti', 85);
        });
        R.tween(400, p => { lv.cut.gateSlide = U.easeOut(p); });
        R.call(() => { lv.cut.gateSlide = 1; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'wordFly') {
        R.wait(approach);
        R.tween(240, p => { lv.cut.flyStamp = U.easeInOut(p); });
        let sx = lv.def.blockX;
        R.call(() => {
          lv.cut.flyStamp = 1;
          sx = w.x;
          Sound.wingFlap();
          w.wings = true;
          w.mode = 'jump';
        });
        let featherTick = 0;
        R.tween(920, p => {
          const pt = U.bezier([sx, 408], [512, 118], [640, 408], U.easeInOut(p));
          w.x = pt[0]; w.y = pt[1];
          if (Math.floor(p * 10) > featherTick) {
            featherTick = Math.floor(p * 10);
            this.spawnFx(w.x - 6, w.y - 24, 1, [INK.white], 'feather', 35);
          }
        });
        R.call(() => {
          w.wings = false;
          w.mode = 'walk';
          w.y = 408;
          this.walkTo(lv.def.goalX, 180);
        });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'wordNone') {
        R.wait(approach);
        R.tween(240, p => { lv.cut.noneStamp = U.easeInOut(p); });
        R.call(() => {
          lv.cut.noneStamp = 1;
          Sound.eraseGate();
          this.spawnFx(506, 280, 14, [INK.white, INK.slate, INK.apple], 'dust', 90);
        });
        R.tween(420, p => { lv.cut.gateVanish = U.easeIn(p); });
        R.call(() => { lv.cut.gateVanish = 1; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      // L11: 萤火虫 / 闪电配电箱
      if (effect === 'fireflies') {
        R.wait(approach);
        R.tween(260, p => { lv.cut.jarFly = U.easeInOut(p); });
        R.call(() => { lv.cut.jarFly = 1; Sound.sunChime(); });
        R.tween(520, p => { lv.cut.lightLevel = U.easeOut(p); });
        R.call(() => { lv.cut.lightLevel = 1; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'powerBolt') {
        R.wait(approach);
        R.tween(240, p => { lv.cut.boltFly = U.easeInOut(p); });
        R.call(() => {
          lv.cut.boltFly = 1;
          Sound.zap();
          this.spawnFx(375, 276, 12, [INK.gold, INK.white], 'spark', 95);
        });
        R.tween(420, p => { lv.cut.lampsLit = Math.min(3, Math.floor(p * 3) + 1); });
        R.call(() => { lv.cut.lampsLit = 3; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'windowLight') {
        R.wait(approach);
        R.tween(260, p => { lv.cut.windowFly = U.easeInOut(p); });
        R.call(() => { lv.cut.windowFly = 1; Sound.sunChime(); });
        R.tween(480, p => { lv.cut.lightLevel = U.easeOut(p); });
        R.call(() => { lv.cut.lightLevel = 1; this.walkTo(lv.def.goalX, 180); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      // L12: 放大胶带粘合世界 / 把终点搬到脚边 / 拆标题栏架桥
      if (effect === 'tapeWorld') {
        R.wait(approach);
        R.call(() => Sound.tapeRoll());
        R.tween(650, p => { lv.cut.tapeUnroll = U.easeInOut(p); });
        R.call(() => { lv.cut.tapeUnroll = 1; this.walkTo(lv.def.goalX, 190); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      if (effect === 'title12Bridge') {
        R.wait(approach);
        R.tween(420, p => { lv.cut.title12Bridge = U.easeInOut(p); });
        R.call(() => { lv.cut.title12Bridge = 1; Sound.paste(); this.walkTo(lv.def.goalX, 190); });
        R.wait(() => Math.abs(w.x - lv.def.goalX) < 0.6);
        R.call(() => this.finishLevel());
        return R;
      }

      // bringGoal
      const ax = (lv.cutScrap && lv.cutScrap.dropPos && lv.cutScrap.dropPos.x) || 190;
      lv.cut.archTarget = { x: ax - 56, y: 240, w: 112, h: 142 };
      R.tween(320, p => { lv.cut.archDrop = U.easeInOut(p); });
      R.call(() => {
        lv.cut.archDrop = 1;
        Sound.paste();
        this.spawnFx(ax, 382 - 16, 12, [INK.gold, INK.white, INK.teal], 'confetti', 95);
        this.walkTo(ax, 170);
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
      lv.cheerT = 1.05;
      Sound.win();
      this.spawnFx(lv.walker.x, lv.walker.y - 42, 26, [INK.apple, INK.ochre, INK.teal, INK.white], 'confetti', 150);

      if (this.solvedPiece) {
        const isNew = !this.history.has(this.solvedPiece.solutionId);
        this.pieces[this.levelIndex] = this.solvedPiece;
        this.history.add(this.solvedPiece.solutionId);
        this.saveHistory();
        const actFound = lv.def.solutions.filter(sid => this.history.has(sid)).length;
        const sub = actFound >= lv.def.solutions.length ? '★ 本幕三解法全齐' : '本幕进度 ' + actFound + ' / ' + lv.def.solutions.length;
        this.banner = {
          text: (isNew ? '★ 新发现解法：' : '★ 解法完成：') + this.solvedPiece.solutionName,
          sub,
          isNew,
          t: 0,
          dur: 1700
        };
        if (this.history.size >= Object.keys(SOLUTION_NAMES).length) {
          this.unlockAchievement('ALL_CLEAR');
        }
      }
      this.onUI?.();
    }

    // ---------- 吐槽 ----------
    nextGlobal() {
      if (this.globalTurn < 0) this.globalTurn = Math.floor(Math.random() * GLOBAL_TAUNTS.length);
      this.globalTurn = (this.globalTurn + 1) % GLOBAL_TAUNTS.length;
      return GLOBAL_TAUNTS[this.globalTurn];
    }

    taunt(scrap, x, y) {
      const id = this.lv.def.id;
      const t = scrap.tag;
      const o = scrap.originKind;
      const walkerCut = o === 'walker' && (!scrap.srcId || scrap.srcId === 'walker_self' || scrap.srcId === 'walker_mini');
      let msg = null;

      if (walkerCut && id !== 8 && id !== 9) {
        msg = id === 12
          ? '主角说：第八幕飞过一次够晕了，这回换终点过来吧！'
          : '剪走的是纸分身，本尊还站在原地发呆';
      } else if (id === 1) {
        if (t === 'stripes') msg = y < 190 ? '天上也查礼让行人？' : '斑马的工服谁报销？';
        else if (t === 'red_circle') msg = '苹果申请兼职当灯';
        else if (t === 'tree_trunk') msg = '把树干旋转放平架到马路半空试试';
        else if (o === 'car') msg = '违停改贴墙上了？';
        else if (o === 'sky') msg = '蓝天也能打包带走';
      } else if (id === 2) {
        if (t === 'steam') msg = (x >= 504 && y < 230) ? '云在二楼，人还没上楼' : '这口仙气漏了';
        else if (t === 'bars') msg = '扫出来是今日晚报';
        else if (t === 'balcony_key') msg = '把钥匙直接贴到地面人行道试试';
        else if (o === 'teaCup') msg = '钥匙说它不续杯';
        else if (o === 'newspaper') msg = '今天的头条贴反了';
      } else if (id === 3) {
        if (t === 'sign_board') msg = '施工牌太短了，放大后再铺桥试试';
        else if (o === 'sign') msg = '施工队先拆了告示';
        else if (t === 'title_strip') msg = x < 352 ? '标题决定留在本地' : '标题调岗，桥位仍空';
        else if (t === 'hint_note') {
          msg = U.contains(HUD.hintPaper, x, y) ? '提示又贴回工位了' : '提示申请场外援助';
        }
      } else if (id === 4) {
        if (t === 'umbrella_cap') msg = y < 200 ? '蘑菇云？这可不兴贴啊' : '伞贴歪了，雨点全漏进来';
        else if (t === 'sun_disc') msg = '太阳晒地不晒云，白忙活';
        else if (t === 'canopy_roof') msg = '把雨棚贴到暴雨区半空挡雨';
        else if (o === 'storm') msg = '剪了一块雨天当纪念品';
      } else if (id === 5) {
        if (t === 'fish_item') msg = '鱼贴太远了，橘猫闻不着';
        else if (t === 'alarm_item') msg = '闹钟离猫太远，它翻个身继续睡';
        else if (t === 'cat_box') msg = '把纸箱放到高墙顶或左侧地面诱猫进去';
        else if (o === 'cat') msg = '橘猫太沉，剪贴板搬不动本尊';
      } else if (id === 6) {
        if (t === 'pause_icon') msg = '暂停键要贴到传送带上才管用';
        else if (t === 'arrow_strip') msg = '先别乱贴，传送带等着调头呢';
        else if (t === 'eject_icon') msg = '把弹出键贴到传送带左端起跳处';
      } else if (id === 7) {
        if (t === 'door_art') msg = '把门贴到展厅中央的墙上试试';
        else if (t === 'hole_art') msg = '黑洞要贴在墙脚地面才好钻';
        else if (t === 'ghost_art') msg = '把《幽灵》直接贴到小人身上试试';
      } else if (id === 8) {
        if (t === 'walker_cutout') msg = x < 642 ? '差点掉进切割垫里！快点「取回纸片」' : '离奖杯再近一点试试';
        else if (t === 'ruler_strip') msg = '尺子得架在两块纸页的裂缝上';
        else if (t === 'draft_note') msg = '放大便签贴到裂缝上打补丁';
      } else if (id === 9) {
        if (t === 'mini_key') msg = '钥匙太小够不着巨锁，放大后再贴铜门上试试';
        else if (t === 'mini_plane') msg = '纸飞机放大后贴到高墙上方的空中试试';
        else if (t === 'walker_mini') msg = '缩小主角后再贴到铜门底部的迷你小门前';
      } else if (id === 10) {
        if (t === 'word_open') msg = '「开」字要贴在铁门顶部的「此门已关」上';
        else if (t === 'word_fly') msg = '「飞」字贴到「止步」牌或小人身上试试';
        else if (t === 'word_none') msg = '把「无」字直接贴到中央铁栅栏门上试试';
      } else if (id === 11) {
        if (t === 'fireflies') msg = '把萤火虫罐贴进黑漆漆的暗巷里';
        else if (t === 'power_bolt') msg = '闪电贴纸要贴进暗巷左侧的「0% 配电箱」';
        else if (t === 'warm_window') msg = '把咖啡馆暖窗贴进漆黑的暗巷里透光';
      } else if (id === 12) {
        if (t === 'washi_tape') msg = '先把胶带放大再横贴到星河裂缝上';
        else if (t === 'goal_arch') msg = '终点贴太远啦！直接贴到左岸小人身边！';
        else if (t === 'title12_strip') msg = '把终幕标题栏架在两半星河之间';
      }

      if (!msg) msg = this.nextGlobal();
      this.showBubble(msg, x, y);
    }

    showBubble(text, ax, ay) {
      this.bubble = { text, ax, ay, t: 0, dur: 2100 };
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
        bmp: sc.bmp,
        rect: { ...sc.rect },
        tag: sc.tag || src.tag,
        srcId: src.id,
        seed: sc.seed,
        originKind: 'blank',
        rot: 0, rotSteps: 0, flipX: false,
        scaleIdx: 1, scale: 1
      };
      Sound.take();
    }

    // ---------- 更新 ----------
    update(dt) {
      this.time += dt;
      const lv = this.lv;
      if (!lv) return;

      if (lv.hintTimer > 0) lv.hintTimer -= dt;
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

      lv.stickers.forEach(s => {
        if (s.birthT != null && s.birthT < 0.25) s.birthT += dt;
      });

      for (let i = this.fx.length - 1; i >= 0; i--) {
        const p = this.fx[i];
        p.t += dt;
        if (p.t >= p.dur) { this.fx.splice(i, 1); continue; }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.g * dt;
        p.rot += p.vrot * dt;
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
          if (this.levelIndex < LEVELS.length - 1) this.enterLevel(this.levelIndex + 1);
          else this.showFolio();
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
          const step = 150 * dt;
          if (Math.abs(dy) <= step) {
            w.y = w.targetY;
            w.targetY = null;
            w.moving = false;
          } else {
            w.y += Math.sign(dy) * step;
            w.moving = true;
            w.phase += step * 0.09;
          }
        }
        return;
      }

      if (w.targetX != null) {
        const dx = w.targetX - w.x;
        const step = (w.speed || 180) * dt;
        if (Math.abs(dx) <= step) {
          w.x = w.targetX;
          w.targetX = null;
          w.moving = false;
          if (!w.approachDone && Math.abs(w.x - lv.def.blockX) < 0.01) w.approachDone = true;
        } else {
          w.x += Math.sign(dx) * step;
          w.dir = Math.sign(dx);
          w.moving = true;
          w.phase += step * 0.09;
        }
      }
    }

    makeCar(i) {
      const lane = this.lv.def.lanes[i];
      return {
        lane: i, x: lane.x, dy: lane.dy,
        y: lane.dy > 0 ? -70 : 520,
        vy: 92, braking: false, decided: false, stopped: false, shake: 0
      };
    }

    updateCars(dt) {
      const lv = this.lv;
      if (!lv.cars) return;
      for (let i = 0; i < 2; i++) {
        let car = lv.cars[i];
        if (!car) {
          if (!lv.trafficHalt) {
            lv.carTimer[i] -= dt;
            if (lv.carTimer[i] <= 0) {
              lv.cars[i] = this.makeCar(i);
              lv.carTimer[i] = 0;
            }
          }
          continue;
        }

        if (lv.trafficHalt && !car.decided) {
          car.decided = true;
          const head = car.dy > 0 ? car.y + 66 : car.y;
          const passed = car.dy > 0 ? head > 332 : head < 406;
          car.braking = !passed;
        }

        if (car.stopped) {
          car.shake = Math.max(0, car.shake - dt);
          continue;
        }

        if (car.braking) {
          const stopY = car.dy > 0 ? 266 : 406;
          const remain = car.dy > 0 ? stopY - car.y : car.y - stopY;
          const v = Math.min(car.vy, 24 + remain * 7);
          car.y += car.dy * v * dt;
          if (remain <= 0.8 || (car.dy > 0 ? car.y >= stopY : car.y <= stopY)) {
            car.y = stopY;
            car.stopped = true;
            car.shake = 0.3;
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
    frame(ts) {
      if (!this.last) this.last = ts;
      let dt = (ts - this.last) / 1000;
      this.last = ts;
      if (dt > 0.05) dt = 0.05;
      if (dt < 0) dt = 0;
      const dialog = document.getElementById('folio');
      if (!this.coverOpen && !(dialog && dialog.open)) this.update(dt);
      this.render();
      this.onUI?.();
      requestAnimationFrame(t => this.frame(t));
    }

    render() {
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
      Art.drawWalker(c, this.lv.walker, this.time);
      c.restore();

      d.setTransform(1, 0, 0, 1, 0, 0);
      d.clearRect(0, 0, bw, bh);
      d.drawImage(this.clean, 0, 0);
      d.setTransform(this.sx, 0, 0, this.sy, 0, 0);
      this.drawOverlays(d);
    }

    drawOverlays(ctx) {
      const lv = this.lv;

      if (this.tutorialOn && this.phase === 'play') {
        const s = lv.def.sources[0].rect;
        const pad = 7;
        const r = { x: s.x - pad, y: s.y - pad, w: s.w + pad * 2, h: s.h + pad * 2 };
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 3);
        ctx.save();
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(255,253,246,.85)';
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(55,124,118,' + (0.55 + 0.4 * pulse).toFixed(3) + ')';
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = -((this.time * 40) % 12);
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        ctx.restore();

        const txt = '拖动框住条纹';
        ctx.font = '14px ' + FONT;
        const tw = ctx.measureText(txt).width;
        const lx = r.x + r.w / 2;
        const ly = r.y - 22;
        ctx.save();
        ctx.shadowColor = 'rgba(42,33,25,.18)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = INK.white;
        Art.rr(ctx, lx - tw / 2 - 10, ly - 15, tw + 20, 26, 5);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = 'rgba(55,124,118,.5)';
        ctx.lineWidth = 1;
        Art.rr(ctx, lx - tw / 2 - 10 + 0.5, ly - 15 + 0.5, tw + 19, 25, 5);
        ctx.stroke();
        Art.label(ctx, txt, lx, ly + 4, 14, INK.teal, 'center');
      }

      // 选框
      if (this.selection && this.selection.w > 0 && this.selection.h > 0) {
        const r = this.selection;
        const ok = r.w >= 24 && r.h >= 24;
        ctx.save();
        ctx.lineWidth = 2;
        ctx.strokeStyle = INK.selection.under;
        ctx.strokeRect(r.x + 1, r.y + 1, Math.max(0, r.w - 2), Math.max(0, r.h - 2));
        ctx.setLineDash(INK.selection.dash);
        ctx.lineDashOffset = -((this.time * 1000) / 80) % 10;
        ctx.strokeStyle = ok ? INK.selection.ink : INK.apple;
        ctx.strokeRect(r.x + 1, r.y + 1, Math.max(0, r.w - 2), Math.max(0, r.h - 2));
        ctx.restore();
        const dim = (ok ? '✓ ' : '') + Math.round(r.w) + '×' + Math.round(r.h);
        ctx.font = '11px ' + FONT;
        const dw = ctx.measureText(dim).width + 12;
        const dy = Math.max(60, r.y - 20);
        ctx.save();
        ctx.fillStyle = ok ? 'rgba(255,253,246,.92)' : 'rgba(248,232,220,.94)';
        Art.rr(ctx, r.x, dy, dw, 17, 3);
        ctx.fill();
        ctx.strokeStyle = ok ? 'rgba(55,124,118,.55)' : 'rgba(202,73,60,.6)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
        Art.label(ctx, dim, r.x + 6, dy + 12.5, 11, ok ? INK.teal : INK.apple);
      }

      // 粒子层
      window.ArtExtra?.drawParticles(ctx, this.fx);

      // 手持跟随预览（含旋转、翻转与缩放）
      if (this.held && this.phase === 'play'
        && !U.contains(HUD.clipboard, this.pointer.x, this.pointer.y)
        && this.pointer.x > 0 && this.pointer.x < 960 && this.pointer.y > 0 && this.pointer.y < 540) {
        const h = this.held;
        const sc = h.scale || 1;
        const hw = (h.rect.w * sc) / 2;
        const hh = (h.rect.h * sc) / 2;
        ctx.save();
        ctx.globalAlpha = 0.68;
        ctx.translate(this.pointer.x, this.pointer.y);
        ctx.rotate((h.rotSteps || 0) * Math.PI / 2);
        if (h.flipX) ctx.scale(-1, 1);
        ctx.shadowColor = 'rgba(42,33,25,.25)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = INK.white;
        ctx.fillRect(-hw - 3, -hh - 3, hw * 2 + 6, hh * 2 + 6);
        ctx.shadowColor = 'transparent';
        ctx.drawImage(h.bmp, -hw, -hh, hw * 2, hh * 2);
        ctx.restore();
      }

      // 缩略图飞入预览卡
      if (this.thumbFly && this.held) {
        const p = U.clamp(this.thumbFly.t / this.thumbFly.dur, 0, 1);
        const slot = this.slotRect();
        const r = U.lerpRect(this.thumbFly.rect, slot, U.easeOut(p));
        ctx.save();
        ctx.globalAlpha = 0.95 - p * 0.4;
        ctx.drawImage(this.held.bmp, r.x, r.y, r.w, r.h);
        ctx.restore();
      }

      // 气泡
      this.drawBubble(ctx);

      // 手持提示（暖色纸签保证深色关可读性）
      if (this.held) {
        let msg = '点一下，把它贴出去';
        if (lv.def.id === 1) {
          if (this.held.tag === 'stripes') msg = '点马路，贴上去';
          else if (this.held.tag === 'red_circle') msg = '试试路口的灯';
          else if (this.held.tag === 'tree_trunk') {
            msg = ((this.held.rotSteps || 0) & 1) === 1 ? '放平了！贴到马路半空架天桥' : '先点「旋转」(E) 放平树干';
          }
        } else if (lv.def.id === 2 && this.held.tag === 'balcony_key') {
          msg = '直接贴到地面人行道试试！';
        } else if (lv.def.id === 3 && this.held.tag === 'sign_board') {
          msg = (this.held.scaleIdx ?? 1) === 2 ? '够长了！贴到峡谷缺口当桥板' : '先点「放大」(S) 再铺桥';
        } else if (lv.def.id === 6 && this.held.tag === 'arrow_strip') {
          const [vx] = U.transformDir(-1, 0, this.held.flipX, this.held.rotSteps);
          msg = vx === 1 ? '方向对了！点传送带贴上去' : '先点下方「翻转」(F) 调头';
        } else if (lv.def.id === 7 && this.held.tag === 'door_art') {
          const [, vy] = U.transformDir(-1, 0, this.held.flipX, this.held.rotSteps);
          msg = vy === -1 ? '门摆正了！点高墙贴上去' : '先点下方「旋转」(E) 扶正';
        } else if (lv.def.id === 7 && this.held.tag === 'ghost_art') {
          msg = '直接贴到小人身上穿墙！';
        } else if (lv.def.id === 8 && this.held.tag === 'walker_cutout') {
          msg = '点右岸奖杯旁空投主角！';
        } else if (lv.def.id === 8 && this.held.tag === 'draft_note') {
          msg = (this.held.scaleIdx ?? 1) === 2 ? '贴到裂缝上打补丁！' : '先点「放大」(S) 再打补丁';
        } else if (lv.def.id === 9 && (this.held.tag === 'mini_key' || this.held.tag === 'mini_plane')) {
          msg = (this.held.scaleIdx ?? 1) === 2 ? '尺寸够大了！贴到巨门或空中' : '先点下方「放大」(S) 再贴';
        } else if (lv.def.id === 9 && this.held.tag === 'walker_mini') {
          msg = (this.held.scaleIdx ?? 1) === 0 ? '缩小了！点铜门底部的迷你门' : '点两下「缩放」(S) 缩小成「小」';
        } else if (lv.def.id === 10) {
          if (this.held.tag === 'word_open') msg = '贴到铁门顶部的「此门已关」上';
          else if (this.held.tag === 'word_fly') msg = '贴到「止步」牌或小人身上';
          else if (this.held.tag === 'word_none') msg = '直接贴到铁栅栏门上！';
        } else if (lv.def.id === 11) {
          if (this.held.tag === 'fireflies') msg = '贴进黑漆漆的暗巷里';
          else if (this.held.tag === 'power_bolt') msg = '贴进暗巷左侧的「0% 配电箱」';
          else if (this.held.tag === 'warm_window') msg = '贴进暗巷墙面透光！';
        } else if (lv.def.id === 12) {
          if (this.held.tag === 'washi_tape') {
            msg = (this.held.scaleIdx ?? 1) === 2 ? '胶带够长了！横贴星河粘合世界' : '先点下方「放大」(S) 再贴星河';
          } else if (this.held.tag === 'goal_arch') {
            msg = '直接贴到左岸小人身边！';
          } else if (this.held.tag === 'title12_strip') {
            msg = '横跨星河贴上去架桥！';
          }
        }
        ctx.save();
        ctx.font = '12.5px ' + FONT;
        const pw = Math.ceil(ctx.measureText(msg).width) + 18;
        const px = U.clamp(HUD.clipboard.x + HUD.clipboard.w / 2 - pw / 2, 24, 944 - pw);
        const py = HUD.clipboard.y - 36;
        ctx.shadowColor = 'rgba(42,33,25,.18)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = 'rgba(255,253,246,.95)';
        Art.rr(ctx, px, py, pw, 24, 4);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = INK.headerBorder;
        ctx.lineWidth = 1;
        Art.rr(ctx, px + 0.5, py + 0.5, pw - 1, 23, 4);
        ctx.stroke();
        Art.label(ctx, msg, px + pw / 2, py + 12.5, 12.5, INK.outline, 'center', 'middle');
      }

      // 剪贴板
      this.drawClipboard(ctx);

      // 顶部提示纸条 (L1, L2, L4-L8)
      if (this.hintBannerShown()) {
        this.drawHintBanner(ctx);
      }

      // 关闭键（第三关提示纸）
      if (this.noteShown()) {
        const r = HUD.hintClose;
        ctx.save();
        ctx.fillStyle = 'rgba(255,253,246,.92)';
        ctx.beginPath();
        ctx.arc(r.x + 20, r.y + 20, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK.headerBorder;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.strokeStyle = INK.outline;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(r.x + 14, r.y + 14); ctx.lineTo(r.x + 26, r.y + 26);
        ctx.moveTo(r.x + 26, r.y + 14); ctx.lineTo(r.x + 14, r.y + 26);
        ctx.stroke();
        ctx.restore();
      }

      // 过关解法印章横幅
      if (this.banner) {
        const p = U.clamp(this.banner.t / 220, 0, 1);
        const fade = this.banner.t > this.banner.dur - 260 ? (this.banner.dur - this.banner.t) / 260 : 1;
        ctx.save();
        ctx.globalAlpha = U.clamp(p * fade, 0, 1);
        const bw = 396, bh = 58, bx = 480 - bw / 2, by = 70 - (1 - U.easeOutBack(p)) * 18;
        ctx.shadowColor = 'rgba(42,33,25,.24)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = this.banner.isNew ? INK.apple : INK.teal;
        Art.rr(ctx, bx, by, bw, bh, 6);
        ctx.fill();
        ctx.strokeStyle = INK.white;
        ctx.lineWidth = 2;
        ctx.stroke();
        Art.label(ctx, this.banner.text, 480, by + 22, 16.5, INK.white, 'center', 'middle');
        if (this.banner.sub) {
          Art.label(ctx, this.banner.sub, 480, by + 44, 12, 'rgba(255,253,246,.88)', 'center', 'middle');
        }
        ctx.restore();
      }

      // 彩蛋勋章提示
      if (this.toast) {
        const fade = this.toast.t > this.toast.dur - 300 ? (this.toast.dur - this.toast.t) / 300 : 1;
        ctx.save();
        ctx.globalAlpha = U.clamp(fade, 0, 1);
        const tw = 276, th = 54, tx = 28, ty = 456;
        ctx.shadowColor = 'rgba(42,33,25,.25)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = INK.white;
        Art.rr(ctx, tx, ty, tw, th, 6);
        ctx.fill();
        ctx.strokeStyle = INK.ochre;
        ctx.lineWidth = 2;
        ctx.stroke();
        Art.label(ctx, '★ ' + this.toast.title, tx + 14, ty + 22, 13, INK.apple, 'left');
        Art.label(ctx, this.toast.desc, tx + 14, ty + 41, 11, 'rgba(41,40,33,.7)', 'left');
        ctx.restore();
      }

      // 切关折页转场
      if (this.transition) {
        const a = 1 - this.transition.t / this.transition.dur;
        if (a > 0) {
          ctx.save();
          ctx.globalAlpha = a * 0.65;
          ctx.fillStyle = INK.paper;
          ctx.fillRect(0, 0, 960, 540);
          ctx.restore();
        }
      }
    }

    drawHintBanner(ctx) {
      const lv = this.lv;
      const b = HUD.hintBanner;
      const text = lv.hintLevel >= 2 && lv.def.deepHint ? lv.def.deepHint : lv.def.hintText;
      ctx.save();
      ctx.shadowColor = 'rgba(42,33,25,.22)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = INK.white;
      Art.rr(ctx, b.x, b.y, b.w, b.h, 5);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK.headerBorder;
      ctx.lineWidth = 1.2;
      Art.rr(ctx, b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1, 5);
      ctx.stroke();
      Art.tape(ctx, b.x + b.w / 2 - 24, b.y - 7, 48, 13, -1);

      ctx.fillStyle = INK.outline;
      ctx.font = '13.5px ' + FONT;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      Art.wrapText(ctx, (lv.hintLevel >= 2 ? '【进阶提示】' : '【提示】') + text, b.x + 14, b.y + 11, b.w - 50, 18);
      Art.label(ctx, '×', b.x + b.w - 16, b.y + 14, 16, 'rgba(41,40,33,.45)', 'center', 'middle');
    }

    slotRect() {
      const r = HUD.clipboard;
      return { x: r.x + 12, y: r.y + 34, w: r.w - 24, h: 48 };
    }

    drawClipBtn(ctx, b, text, fill, inkColor, pulse = false) {
      ctx.save();
      if (pulse) {
        const glow = 0.5 + 0.5 * Math.sin(this.time * 6);
        ctx.shadowColor = 'rgba(202,73,60,' + (0.3 + glow * 0.5).toFixed(2) + ')';
        ctx.shadowBlur = 10;
      } else {
        ctx.shadowColor = 'rgba(42,33,25,.18)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 2;
      }
      ctx.fillStyle = fill;
      Art.rr(ctx, b.x, b.y, b.w, b.h, 4);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 1.4;
      Art.rr(ctx, b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1, 4);
      ctx.stroke();
      Art.label(ctx, text, b.x + b.w / 2, b.y + b.h / 2 + 1, 12, inkColor, 'center', 'middle');
    }

    drawClipboard(ctx) {
      const r = HUD.clipboard;
      ctx.save();
      ctx.shadowColor = 'rgba(42,33,25,.20)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = INK.white;
      Art.rr(ctx, r.x, r.y, r.w, r.h, 7);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK.headerBorder;
      ctx.lineWidth = 1.5;
      Art.rr(ctx, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 7);
      ctx.stroke();

      ctx.fillStyle = INK.slate;
      Art.rr(ctx, r.x + r.w / 2 - 24, r.y - 7, 48, 16, 4);
      ctx.fill();
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 1.5;
      Art.rr(ctx, r.x + r.w / 2 - 24, r.y - 7, 48, 16, 4);
      ctx.stroke();
      ctx.fillStyle = INK.white;
      ctx.fillRect(r.x + r.w / 2 - 10, r.y - 3, 20, 4);

      Art.label(ctx, '剪贴板', r.x + 14, r.y + 24, 14, INK.outline);
      if (this.held && (this.held.scaleIdx ?? 1) !== 1) {
        const tag = '×' + SCALES[this.held.scaleIdx].toFixed(1);
        Art.label(ctx, tag, r.x + r.w - 14, r.y + 23, 12, INK.apple, 'right');
      }

      const slot = this.slotRect();
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(41,40,33,.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(slot.x + 0.5, slot.y + 0.5, slot.w, slot.h);
      ctx.restore();

      if (this.held && !this.thumbFly) {
        const h = this.held;
        const odd = ((h.rotSteps || 0) & 1) === 1;
        const rw = odd ? h.rect.h : h.rect.w;
        const rh = odd ? h.rect.w : h.rect.h;
        const s = Math.min((slot.w - 12) / rw, (slot.h - 8) / rh, 1.2);
        const w = h.rect.w * s, hh = h.rect.h * s;
        ctx.save();
        ctx.translate(slot.x + slot.w / 2, slot.y + slot.h / 2);
        ctx.rotate((h.rotSteps || 0) * Math.PI / 2);
        if (h.flipX) ctx.scale(-1, 1);
        ctx.drawImage(h.bmp, -w / 2, -hh / 2, w, hh);
        ctx.restore();
      } else if (!this.held) {
        Art.label(ctx, '待放入纸片', slot.x + slot.w / 2, slot.y + slot.h / 2, 13, '#727565', 'center', 'middle');
      }

      if (this.held) {
        const sIdx = this.held.scaleIdx ?? 1;
        const needFlip = this.lv.def.id === 6 && this.held.tag === 'arrow_strip'
          && U.transformDir(-1, 0, this.held.flipX, this.held.rotSteps)[0] !== 1;
        const needRot = (this.lv.def.id === 7 && this.held.tag === 'door_art'
          && U.transformDir(-1, 0, this.held.flipX, this.held.rotSteps)[1] !== -1)
          || (this.lv.def.id === 1 && this.held.tag === 'tree_trunk' && ((this.held.rotSteps || 0) & 1) !== 1);
        const needScale = ((this.lv.def.id === 9 && (this.held.tag === 'mini_key' || this.held.tag === 'mini_plane'))
          || (this.lv.def.id === 12 && this.held.tag === 'washi_tape')
          || (this.lv.def.id === 3 && this.held.tag === 'sign_board')
          || (this.lv.def.id === 8 && this.held.tag === 'draft_note')) && sIdx !== 2
          || (this.lv.def.id === 9 && this.held.tag === 'walker_mini' && sIdx !== 0);
        this.drawClipBtn(ctx, HUD.rotBtn, '↻', INK.paper, INK.outline, needRot);
        this.drawClipBtn(ctx, HUD.flipBtn, '⇄', INK.paper, INK.outline, needFlip);
        this.drawClipBtn(ctx, HUD.scaleBtn, SCALE_LABELS[sIdx], sIdx === 2 ? INK.ochre : sIdx === 0 ? '#d9e8e5' : INK.paper, INK.outline, needScale);
        this.drawClipBtn(ctx, HUD.cancelBtn, '×', INK.teal, INK.white, false);
      } else if (this.canReclaim()) {
        this.drawClipBtn(ctx, HUD.reclaim, '取回纸片', INK.ochre, INK.outline, false);
      } else if (this.lv.stickers.length > 0) {
        this.drawClipBtn(ctx, HUD.reclaim, '撤销贴纸', INK.paper, INK.outline, false);
      }
    }

    drawBubble(ctx) {
      if (!this.bubble) return;
      const b = this.bubble;
      const a = b.t > b.dur - 250 ? Math.max(0, (b.dur - b.t) / 250) : 1;
      if (a <= 0) return;

      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = '14px ' + FONT;
      const tw = ctx.measureText(b.text).width;
      const w = Math.ceil(tw) + 28;
      const h = 34;
      let bx = b.ax - w / 2;
      let by = b.ay - 54;
      if (b.ax > 700 && b.ay > 340) { bx = b.ax - w - 22; by = b.ay - 48; }
      bx = U.clamp(bx, 28, 932 - w);
      by = U.clamp(by, 64, 502 - h);

      ctx.save();
      ctx.fillStyle = INK.white;
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (by + h < b.ay) {
        const tx = U.clamp(b.ax, bx + 18, bx + w - 18);
        ctx.moveTo(tx - 7, by + h - 1);
        ctx.lineTo(tx + 7, by + h - 1);
        ctx.lineTo(U.clamp(b.ax, tx - 6, tx + 6), Math.min(by + h + 9, b.ay - 2));
      } else {
        const ty = U.clamp(b.ay, by + 16, by + h - 16);
        ctx.moveTo(bx + w - 1, ty - 7);
        ctx.lineTo(bx + w - 1, ty + 7);
        ctx.lineTo(Math.min(bx + w + 9, b.ax - 2), ty);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.shadowColor = 'rgba(42,33,25,.22)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = INK.white;
      Art.rr(ctx, bx, by, w, h, 7);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK.outline;
      ctx.lineWidth = 1.5;
      Art.rr(ctx, bx + 0.5, by + 0.5, w - 1, h - 1, 7);
      ctx.stroke();
      Art.label(ctx, b.text, bx + w / 2, by + h / 2 + 1, 14, INK.outline, 'center', 'middle');
      ctx.restore();
    }

    // ---------- 作品集 ----------
    showFolio(tab = 'folio') {
      if (this.phase === 'cheer' || tab === 'folio') {
        this.phase = 'portfolio';
      }
      const total = Object.keys(SOLUTION_NAMES).length;
      const usedSpecial = this.pieces.some(p => p && (
        p.solutionId === 'L3_TITLE' || p.solutionId === 'L3_NOTE' ||
        p.solutionId === 'L8_RULER' || p.solutionId === 'L8_TELEPORT' ||
        p.solutionId === 'L12_BRING_GOAL'
      ));
      let title = '剪贴板魔术师';
      if (this.history.size >= total) title = '剪贴全能工';
      else if (this.history.size >= 24) title = '现实编辑大师';
      else if (usedSpecial) title = '第四面墙拆迁办';

      const canvas = document.getElementById('folioCanvas');
      Art.composeFolio(canvas, this.pieces, this.history.size, title, this.history);
      const dialog = document.getElementById('folio');
      if (!dialog.open) dialog.showModal();
      document.getElementById('folioCount').textContent = this.history.size + ' / ' + total;
      document.getElementById('folioTitle').textContent = this.phase === 'portfolio' ? '你的剪贴作品集' : '全解法档案图鉴';

      const remain = document.getElementById('remain');
      remain.replaceChildren(...LEVELS.map(lv => {
        const row = document.createElement('li');
        const n = lv.solutions.filter(id => this.history.has(id)).length;
        row.textContent = String(lv.id).padStart(2, '0') + ' ' + lv.title + '　' + n + ' / ' + lv.solutions.length;
        return row;
      }));
      document.getElementById('folioHint').textContent =
        this.history.size >= total ? '全部 36 种官方解法已集齐！' : '切换「解法图鉴」可查看每幕未解锁的思路。';
      this.onFolioOpen?.(tab);
      this.onUI?.();
    }

    replay() {
      document.getElementById('folio').close();
      this.pieces = [];
      this.history = this.loadHistory();
      this.globalTurn = -1;
      this.enterLevel(0);
    }

    saveFolio() {
      const canvas = document.getElementById('folioCanvas');
      const hint = document.getElementById('folioHint');
      try {
        canvas.toBlob(blob => {
          if (!blob) { hint.textContent = '导出受限，请长按图片保存'; return; }
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = '现实剪贴板-十二幕作品集.png';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 3000);
          hint.textContent = '已导出 1080×1600 PNG';
        }, 'image/png');
      } catch (e) {
        hint.textContent = '导出受限，请长按图片保存';
      }
    }
  }

  window.Game = Game;
})();
