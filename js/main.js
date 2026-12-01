(function () {
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const { LEVELS, SOLUTION_NAMES, SOLUTION_CLUES, ACHIEVEMENTS } = RC_CONFIG;
  const TOTAL_SOLS = Object.keys(SOLUTION_NAMES).length;

  const game = new Game();
  window.game = game;

  const reset = $('resetBtn'), hint = $('hintBtn'), sound = $('soundBtn'), codexBtn = $('codexBtn');
  const rotBtn = $('rotBtn'), flipBtn = $('flipBtn'), scaleBtn = $('scaleBtn'), undoBtn = $('undoBtn'), scrapAction = $('scrapAction');
  const actionStrip = $('actionStrip');
  const list = $('chapterList'), dialog = $('folio');
  const tabFolio = $('tabFolio'), tabCodex = $('tabCodex');
  const paneFolio = $('paneFolio'), paneCodex = $('paneCodex');

  const chapterRows = LEVELS.map((level, i) => {
    const row = document.createElement('li');
    const btn = document.createElement('button');
    const number = document.createElement('span');
    const name = document.createElement('span');
    const dots = document.createElement('span');
    row.className = 'chapter';
    btn.type = 'button';
    btn.className = 'chapter-btn';
    btn.title = '切换到第 ' + (i + 1) + ' 幕：' + level.title;
    number.className = 'chapter-number';
    number.textContent = pad(i + 1);
    name.className = 'chapter-name';
    name.textContent = level.title;
    dots.className = 'chapter-dots';
    const dotEls = level.solutions.map(() => {
      const d = document.createElement('i');
      dots.append(d);
      return d;
    });
    btn.append(number, name, dots);
    btn.addEventListener('click', () => game.jumpToLevel(i));
    row.append(btn);
    list.append(row);
    return { row, dots: dotEls, solutions: level.solutions };
  });

  const stamps = LEVELS.map(lv => {
    const pair = document.createElement('div');
    pair.className = 'stamp-pair';
    const els = lv.solutions.map(id => {
      const s = document.createElement('i');
      pair.append(s);
      return { id, el: s };
    });
    $('stamps').append(pair);
    return els;
  }).flat();

  const achEls = ACHIEVEMENTS.map(a => {
    const li = document.createElement('li');
    li.className = 'ach-pill';
    li.title = a.desc;
    li.innerHTML = '<svg><use href="#i-star"/></svg><span>' + a.name + '</span>';
    $('achList').append(li);
    return { id: a.id, el: li };
  });

  function switchTab(tab) {
    const isFolio = tab === 'folio';
    tabFolio.setAttribute('aria-selected', String(isFolio));
    tabCodex.setAttribute('aria-selected', String(!isFolio));
    paneFolio.hidden = !isFolio;
    paneCodex.hidden = isFolio;
    $('folioTitle').textContent = isFolio ? '你的剪贴作品集' : '全解法档案图鉴';
    if (!isFolio) renderCodex();
  }

  function renderCodex() {
    const box = $('codexList');
    box.replaceChildren(...LEVELS.map((lv, i) => {
      const card = document.createElement('div');
      card.className = 'codex-card';

      const head = document.createElement('div');
      head.className = 'codex-card-head';
      const title = document.createElement('strong');
      title.textContent = pad(lv.id) + ' · ' + lv.title;
      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'tool strip-btn';
      goBtn.textContent = '前往此幕';
      goBtn.addEventListener('click', () => game.jumpToLevel(i));
      head.append(title, goBtn);
      card.append(head);

      lv.solutions.forEach(sid => {
        const found = game.history.has(sid);
        const item = document.createElement('div');
        item.className = 'codex-sol' + (found ? ' found' : '');
        const badge = document.createElement('span');
        badge.className = 'codex-badge';
        badge.textContent = found ? '✓' : '?';
        const txt = document.createElement('span');
        txt.textContent = found ? SOLUTION_NAMES[sid] : ('线索：' + (SOLUTION_CLUES[sid] || '探索场景试试'));
        item.append(badge, txt);
        card.append(item);
      });
      return card;
    }));
  }

  let previous = '';

  function updateUI() {
    const lv = game.lv;
    const held = game.held;
    const reclaim = game.canReclaim();
    const canUndo = !held && !reclaim && lv.stickers.length > 0;
    const active = game.phase === 'play';
    const hintNow = active && lv.def.id !== 3 && lv.hintTimer > 0;
    const state = !active ? 'busy' : held ? 'held' : reclaim ? 'reclaim' : 'idle';
    const src = held && lv.sources.find(s => s.id === held.srcId);
    const focusHint = hintNow ? (lv.hintLevel >= 2 && lv.def.deepHint ? lv.def.deepHint : lv.def.hintText) : '';
    const key = [
      game.levelIndex, game.phase, state, src?.label, held?.rotSteps, held?.flipX, held?.scaleIdx,
      canUndo, focusHint, Sound.muted, game.history.size, game.achievements.size
    ].join('|');

    if (key !== previous) {
      previous = key;
      const chapter = pad(game.levelIndex + 1);
      $('chapterCount').textContent = chapter + ' / ' + pad(chapterRows.length);
      $('objective').textContent = lv.def.objective || '';
      $('discoverCount').textContent = game.history.size + ' / ' + TOTAL_SOLS;
      $('achCount').textContent = game.achievements.size + ' / ' + achEls.length;

      for (const { id, el } of stamps) el.classList.toggle('found', game.history.has(id));
      for (const { id, el } of achEls) el.classList.toggle('unlocked', game.achievements.has(id));

      chapterRows.forEach(({ row, dots, solutions }, i) => {
        const current = i === game.levelIndex && game.phase !== 'portfolio';
        if (current) row.setAttribute('aria-current', 'step');
        else row.removeAttribute('aria-current');
        solutions.forEach((sid, j) => dots[j].classList.toggle('found', game.history.has(sid)));
      });

      actionStrip.dataset.state = state;
      game.canvas.dataset.mode = !active ? 'busy' : held ? 'paste' : 'cut';
      reset.disabled = hint.disabled = !active;
      sound.setAttribute('aria-pressed', String(Sound.muted));
      $('soundLabel').textContent = Sound.muted ? '已静音' : '音效';
      sound.setAttribute('aria-label', Sound.muted ? '打开音效' : '关闭音效');
      $('soundIcon').setAttribute('href', Sound.muted ? '#i-muted' : '#i-sound');

      let title = '拖动框选', copy = '从画面中剪下一块纸片（至少 24×24）。', icon = '#i-cut';
      if (state === 'busy') {
        title = game.phase === 'portfolio' ? '档案已收齐' : '解法成立';
        copy = game.phase === 'portfolio' ? '剪贴作品已收进档案展板。' : '看看纸片如何改变场景。';
        icon = '#i-check';
      } else if (held) {
        title = '点一下贴上';
        copy = src ? '手里拿着：' + src.label + '（可旋转、翻转或缩放）' : '找个位置贴上，或旋转、翻转、缩放后再贴。';
        icon = '#i-paste';
      } else if (reclaim) {
        copy = '贴歪的关键纸片可以取回，再试一次。';
      }
      if (focusHint) {
        title = lv.hintLevel >= 2 ? '进阶提示' : '关卡提示';
        copy = focusHint;
        icon = '#i-hint';
      }

      $('actionTitle').textContent = title;
      $('actionText').textContent = copy;
      $('actionIcon').setAttribute('href', icon);

      rotBtn.hidden = !(active && held);
      flipBtn.hidden = !(active && held);
      scaleBtn.hidden = !(active && held);
      if (held) {
        const sIdx = held.scaleIdx ?? 1;
        $('scaleLabel').textContent = sIdx === 2 ? '放大 ×1.8' : sIdx === 0 ? '缩小 ×0.6' : '缩放 1×';
      }
      undoBtn.hidden = !(active && canUndo);
      const showAction = active && (!!held || reclaim);
      if (!showAction && document.activeElement === scrapAction) hint.focus({ preventScroll: true });
      scrapAction.hidden = !showAction;
      scrapAction.textContent = held ? '取消 (Esc)' : '取回纸片';
    }
  }

  game.onUI = updateUI;
  game.onFolioOpen = tab => switchTab(tab || 'folio');
  updateUI();

  reset.addEventListener('click', () => game.doButton('reset'));
  hint.addEventListener('click', () => game.doButton('hint'));
  sound.addEventListener('click', () => game.doButton('sound'));
  codexBtn.addEventListener('click', () => {
    Sound.click();
    game.showFolio('codex');
  });
  rotBtn.addEventListener('click', () => game.doButton('rotate'));
  flipBtn.addEventListener('click', () => game.doButton('flip'));
  scaleBtn.addEventListener('click', () => game.doButton('scale'));
  undoBtn.addEventListener('click', () => game.doButton('undo'));
  scrapAction.addEventListener('click', () => game.doButton(game.held ? 'cancel' : 'reclaim'));

  tabFolio.addEventListener('click', () => switchTab('folio'));
  tabCodex.addEventListener('click', () => switchTab('codex'));
  $('closeFolioBtn').addEventListener('click', () => {
    dialog.close();
    if (game.phase === 'portfolio') game.enterLevel(game.levelIndex);
  });
  $('saveBtn').addEventListener('click', () => game.saveFolio());
  $('replayBtn').addEventListener('click', () => {
    game.replay();
    updateUI();
    hint.focus({ preventScroll: true });
  });
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    dialog.close();
    if (game.phase === 'portfolio') game.enterLevel(game.levelIndex);
  });

  // ---------- 开始界面（封面 / 玩法介绍 / 分幕选关） ----------
  const coverScreen = $('coverScreen');
  const coverViewMain = $('coverViewMain');
  const coverViewGuide = $('coverViewGuide');
  const coverViewChapters = $('coverViewChapters');
  const coverCanvas = $('coverCanvas');
  const startPlayBtn = $('startPlayBtn');
  const startPlayLabel = $('startPlayLabel');
  const startFreshBtn = $('startFreshBtn');
  const openGuideBtn = $('openGuideBtn');
  const openChaptersBtn = $('openChaptersBtn');
  const coverSoundBtn = $('coverSoundBtn');
  const coverSoundIcon = $('coverSoundIcon');
  const coverSoundLabel = $('coverSoundLabel');
  const coverProgress = $('coverProgress');
  const guideBackBtn = $('guideBackBtn');
  const guideStartBtn = $('guideStartBtn');
  const guideStartLabel = $('guideStartLabel');
  const chaptersBackBtn = $('chaptersBackBtn');
  const coverChapterGrid = $('coverChapterGrid');
  const guideBtn = $('guideBtn');
  const coverBtn = $('coverBtn');

  let coverMode = 'intro';
  let coverCurView = 'main';
  let coverTimer = null;
  let coverRaf = 0;

  function nextUnsolvedLevel() {
    const idx = LEVELS.findIndex(lv => lv.solutions.some(sid => !game.history.has(sid)));
    return idx >= 0 ? idx : 0;
  }

  function syncCoverUI() {
    const total = TOTAL_SOLS;
    const found = game.history.size;
    const ach = game.achievements.size;
    if (found > 0 || ach > 0) {
      coverProgress.textContent = '存档进度：已发现 ' + found + ' / ' + total + ' 种解法 · ' + ach + ' / ' + ACHIEVEMENTS.length + ' 枚彩蛋勋章';
    } else {
      coverProgress.textContent = '12 幕纸上谜题 · ' + total + ' 种脑洞解法 · ' + ACHIEVEMENTS.length + ' 枚彩蛋勋章';
    }

    if (game.hasStarted) {
      startPlayLabel.textContent = '返回第 ' + pad(game.levelIndex + 1) + ' 幕';
      startFreshBtn.hidden = false;
      startFreshBtn.querySelector('span').textContent = '从第一幕重来';
    } else if (found > 0) {
      startPlayLabel.textContent = '继续游玩（第 ' + pad(nextUnsolvedLevel() + 1) + ' 幕）';
      startFreshBtn.hidden = false;
      startFreshBtn.querySelector('span').textContent = '从第一幕开始';
    } else {
      startPlayLabel.textContent = '开始游戏';
      startFreshBtn.hidden = true;
    }

    coverSoundIcon.setAttribute('href', Sound.muted ? '#i-muted' : '#i-sound');
    coverSoundLabel.textContent = Sound.muted ? '音效：静音' : '音效：开';
    guideBackBtn.textContent = coverMode === 'guideOnly' ? '返回游戏' : '返回封面';
    guideStartLabel.textContent = game.hasStarted ? '返回继续游玩' : '明白，开始剪贴！';
  }

  function renderCoverChapters() {
    coverChapterGrid.replaceChildren(...LEVELS.map((lv, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cover-ch-card';

      const top = document.createElement('div');
      top.className = 'cover-ch-top';
      const num = document.createElement('span');
      num.className = 'cover-ch-num';
      num.textContent = pad(lv.id);
      const title = document.createElement('span');
      title.className = 'cover-ch-title';
      title.textContent = lv.title;
      const dots = document.createElement('span');
      dots.className = 'chapter-dots';
      lv.solutions.forEach(sid => {
        const d = document.createElement('i');
        if (game.history.has(sid)) d.classList.add('found');
        dots.append(d);
      });
      top.append(num, title, dots);

      const obj = document.createElement('span');
      obj.className = 'cover-ch-obj';
      obj.textContent = lv.objective;

      btn.append(top, obj);
      btn.addEventListener('click', () => closeCover(i));
      return btn;
    }));
  }

  function stopCoverAnim() {
    if (coverRaf) {
      cancelAnimationFrame(coverRaf);
      coverRaf = 0;
    }
  }

  function drawCoverDiorama(tSec) {
    if (!coverCanvas) return;
    const dpr = window.devicePixelRatio || 1;
    const cw = Math.round(460 * dpr);
    const ch = Math.round(280 * dpr);
    if (coverCanvas.width !== cw || coverCanvas.height !== ch) {
      coverCanvas.width = cw;
      coverCanvas.height = ch;
    }
    const ctx = coverCanvas.getContext('2d');
    const { INK } = RC_CONFIG;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. 纸张底纹与网格
    ctx.fillStyle = INK.paper;
    ctx.fillRect(0, 0, 460, 280);
    ctx.strokeStyle = INK.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 20; x < 460; x += 20) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, 280); }
    for (let y = 20; y < 280; y += 20) { ctx.moveTo(0, y + 0.5); ctx.lineTo(460, y + 0.5); }
    ctx.stroke();

    // 地面与马路
    ctx.fillStyle = '#EADCC0';
    ctx.fillRect(0, 198, 460, 82);
    ctx.strokeStyle = 'rgba(76,57,37,.22)';
    ctx.lineWidth = 1.5;
    Art.line(ctx, 0, 198, 460, 198);

    // 迷你柏油马路
    ctx.fillStyle = INK.slate;
    ctx.fillRect(190, 40, 96, 224);
    ctx.fillStyle = INK.clay;
    ctx.fillRect(184, 40, 6, 224);
    ctx.fillRect(286, 40, 6, 224);
    ctx.fillStyle = 'rgba(255,253,246,.3)';
    for (let y = 52; y < 252; y += 24) ctx.fillRect(236, y, 3, 12);

    // 迷你斑马宣传车
    ctx.fillStyle = INK.teal;
    Art.rr(ctx, 26, 98, 102, 54, 8);
    ctx.fill();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = INK.outline;
    ctx.beginPath(); ctx.arc(52, 156, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(102, 156, 8, 0, Math.PI * 2); ctx.fill();
    // 车身斑马条纹
    ctx.fillStyle = INK.white;
    ctx.beginPath(); ctx.ellipse(82, 125, 38, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(82, 125, 38, 18, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = INK.outline;
    for (let i = 0; i < 5; i++) {
      const sx = 48 + i * 15;
      ctx.fillRect(sx, 104, 7, 42);
    }
    ctx.restore();
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(82, 125, 38, 18, 0, 0, Math.PI * 2); ctx.stroke();

    // 迷你面包房
    ctx.fillStyle = '#F0E2C6';
    ctx.fillRect(326, 94, 108, 104);
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 2;
    ctx.strokeRect(326, 94, 108, 104);
    ctx.fillStyle = INK.clay;
    ctx.fillRect(322, 82, 116, 14);
    ctx.strokeRect(322, 82, 116, 14);
    ctx.fillStyle = INK.white;
    ctx.fillRect(346, 112, 68, 22);
    ctx.strokeRect(346, 112, 68, 22);
    Art.label(ctx, '面包房', 380, 127, 12, INK.outline, 'center');
    ctx.fillStyle = INK.clay;
    Art.rr(ctx, 342, 154, 40, 44, 3);
    ctx.fill(); ctx.stroke();

    // 6 秒动画循环
    const cyc = tSec % 6.0;
    const drawStripesPiece = (cx, cy, w, h, scale = 1, rot = 0) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      ctx.fillStyle = INK.white;
      ctx.fillRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6);
      ctx.strokeStyle = 'rgba(41,40,33,.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6);
      ctx.fillStyle = INK.outline;
      for (let i = 0; i < 4; i++) ctx.fillRect(-w / 2 + i * (w / 4) + 2, -h / 2 + 2, 5, h - 4);
      ctx.restore();
    };

    // 阶段 1 (0 - 1.8s): 虚线框选斑马条纹
    if (cyc < 1.8) {
      const p = U.easeInOut(U.clamp(cyc / 1.2, 0, 1));
      const rx = 46, ry = 107, rw = 72 * p, rh = 36 * p;
      ctx.save();
      ctx.strokeStyle = INK.white;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.strokeStyle = INK.teal;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.lineDashOffset = -tSec * 24;
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.restore();
      if (p > 0.25) Art.label(ctx, '✂', rx + rw + 6, ry + rh + 4, 13, INK.apple, 'center');
    }

    // 右下角迷你剪贴板
    ctx.save();
    ctx.fillStyle = INK.white;
    ctx.strokeStyle = INK.headerBorder;
    ctx.lineWidth = 1.5;
    Art.rr(ctx, 358, 206, 88, 64, 5);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK.slate;
    Art.rr(ctx, 390, 201, 24, 9, 3);
    ctx.fill(); ctx.stroke();
    Art.label(ctx, '剪贴板', 366, 222, 10, INK.outline);

    // 阶段 2 (1.8 - 3.4s): 纸片进入剪贴板并旋转/放大提示
    if (cyc >= 1.8 && cyc < 3.4) {
      const p = U.clamp((cyc - 1.8) / 0.45, 0, 1);
      const px = U.lerp(82, 402, U.easeOut(p));
      const py = U.lerp(125, 244, U.easeOut(p));
      const rot = cyc > 2.4 && cyc < 2.9 ? Math.sin((cyc - 2.4) * Math.PI * 2) * 0.14 : 0;
      drawStripesPiece(px, py, 44, 20, 1, rot);
      if (cyc >= 2.3) {
        Art.label(ctx, '↻ ⇄ ×1.8', 402, 264, 9.5, INK.teal, 'center');
      }
    }
    ctx.restore();

    // 阶段 3 (3.4 - 5.4s): 贴上斑马线，小人过马路
    let walkerX = 152;
    let walkerPhase = 0;
    let walkerMoving = false;
    let walkerMode = 'walk';
    if (cyc >= 3.4) {
      const flyP = U.clamp((cyc - 3.4) / 0.45, 0, 1);
      if (flyP < 1) {
        const px = U.lerp(402, 238, U.easeInOut(flyP));
        const py = U.lerp(244, 194, U.easeInOut(flyP));
        drawStripesPiece(px, py, 54, 24, 1, 0);
      } else {
        ctx.save();
        ctx.fillStyle = INK.white;
        for (let i = 0; i < 4; i++) ctx.fillRect(196, 181 + i * 7, 84, 4);
        ctx.restore();
        const walkP = U.clamp((cyc - 3.85) / 1.15, 0, 1);
        walkerX = U.lerp(152, 336, U.easeInOut(walkP));
        walkerMoving = walkP > 0 && walkP < 1;
        walkerPhase = walkP * 14;
        if (walkP >= 1) walkerMode = 'cheer';
      }
    }

    Art.drawWalker(ctx, {
      x: walkerX, y: 198, dir: 1, phase: walkerPhase, moving: walkerMoving, mode: walkerMode
    }, tSec);

    // 末尾淡出衔接
    if (cyc > 5.4) {
      const a = U.clamp((cyc - 5.4) / 0.6, 0, 1);
      ctx.save();
      ctx.globalAlpha = a * 0.55;
      ctx.fillStyle = INK.paper;
      ctx.fillRect(0, 0, 460, 280);
      ctx.restore();
    }
  }

  function startCoverAnim() {
    if (coverRaf) return;
    const tick = ts => {
      if (coverScreen.hidden || coverCurView !== 'main') {
        coverRaf = 0;
        return;
      }
      drawCoverDiorama(ts / 1000);
      coverRaf = requestAnimationFrame(tick);
    };
    coverRaf = requestAnimationFrame(tick);
  }

  function showCoverView(view) {
    coverCurView = view;
    coverViewMain.hidden = view !== 'main';
    coverViewGuide.hidden = view !== 'guide';
    coverViewChapters.hidden = view !== 'chapters';
    if (view === 'chapters') renderCoverChapters();
    if (view === 'main' && !coverScreen.hidden) startCoverAnim();
    else stopCoverAnim();
  }

  function openCover(view = 'main', mode = 'cover') {
    if (coverTimer) {
      clearTimeout(coverTimer);
      coverTimer = null;
    }
    coverMode = mode;
    coverScreen.classList.remove('leaving');
    coverScreen.hidden = false;
    game.setCoverOpen(true);
    syncCoverUI();
    showCoverView(view);
  }

  function closeCover(targetLevelIdx = null) {
    stopCoverAnim();
    coverScreen.classList.add('leaving');
    const idx = targetLevelIdx != null ? targetLevelIdx : (!game.hasStarted ? 0 : null);
    game.startFromCover(idx);
    syncCoverUI();
    coverTimer = setTimeout(() => {
      coverScreen.hidden = true;
      coverScreen.classList.remove('leaving');
      coverTimer = null;
    }, 220);
  }

  startPlayBtn.addEventListener('click', () => {
    if (game.hasStarted) closeCover(null);
    else if (game.history.size > 0) closeCover(nextUnsolvedLevel());
    else closeCover(0);
  });
  startFreshBtn.addEventListener('click', () => closeCover(0));
  openGuideBtn.addEventListener('click', () => { Sound.init(); Sound.click(); showCoverView('guide'); });
  openChaptersBtn.addEventListener('click', () => { Sound.init(); Sound.click(); showCoverView('chapters'); });
  guideBackBtn.addEventListener('click', () => {
    Sound.click();
    if (coverMode === 'guideOnly') closeCover(null);
    else showCoverView('main');
  });
  guideStartBtn.addEventListener('click', () => {
    if (game.hasStarted) closeCover(null);
    else if (game.history.size > 0) closeCover(nextUnsolvedLevel());
    else closeCover(0);
  });
  chaptersBackBtn.addEventListener('click', () => { Sound.click(); showCoverView('main'); });
  coverSoundBtn.addEventListener('click', () => {
    game.doButton('sound');
    syncCoverUI();
  });
  guideBtn.addEventListener('click', () => {
    Sound.init();
    Sound.click();
    openCover('guide', 'guideOnly');
  });
  coverBtn.addEventListener('click', () => {
    Sound.init();
    Sound.click();
    openCover('main', 'cover');
  });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !coverScreen.hidden) {
      if (coverMode === 'guideOnly') closeCover(null);
      else if (coverCurView !== 'main') showCoverView('main');
      else if (game.hasStarted) closeCover(null);
    }
  });

  openCover('main', 'intro');
})();
