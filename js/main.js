(function () {
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const { LEVELS, SOLUTION_NAMES, ACHIEVEMENTS, CHALLENGES } = RC_CONFIG;
  const TOTAL_SOLS = Object.keys(SOLUTION_NAMES).length;

  const game = new Game({
    onClear: summary => openClearModal(summary)
  });
  window.game = game;

  const reset = $('resetBtn'), hint = $('hintBtn'), sound = $('soundBtn'), bgmBtn = $('bgmBtn');
  const codexBtn = $('codexBtn'), cutModeBtn = $('cutModeBtn');
  const rotBtn = $('rotBtn'), flipBtn = $('flipBtn'), scaleBtn = $('scaleBtn'), undoBtn = $('undoBtn'), scrapAction = $('scrapAction');
  const slotBtn0 = $('slotBtn0'), slotBtn1 = $('slotBtn1');
  const actionStrip = $('actionStrip'), list = $('chapterList'), dialog = $('folio');
  const tabFolio = $('tabFolio'), tabCodex = $('tabCodex'), tabChallenges = $('tabChallenges');
  const paneFolio = $('paneFolio'), paneCodex = $('paneCodex'), paneChallenges = $('paneChallenges');
  const clearModal = $('clearModal');

  let chapterRows = [];
  let stamps = [];
  let achEls = [];

  function rebuildStaticLists() {
    list.replaceChildren();
    chapterRows = LEVELS.map((level, i) => {
      const row = document.createElement('li');
      const btn = document.createElement('button');
      const number = document.createElement('span');
      const name = document.createElement('span');
      const dots = document.createElement('span');
      row.className = 'chapter';
      btn.type = 'button';
      btn.className = 'chapter-btn';
      number.className = 'chapter-number';
      number.textContent = pad(i + 1);
      name.className = 'chapter-name';
      name.textContent = I18N.levelTitle(level.id);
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
      return { row, dots: dotEls, solutions: level.solutions, nameEl: name };
    });

    $('stamps').replaceChildren();
    stamps = LEVELS.map(lv => {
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

    $('achList').replaceChildren();
    achEls = ACHIEVEMENTS.map(a => {
      const loc = I18N.achievement(a.id);
      const li = document.createElement('li');
      li.className = 'ach-pill';
      li.title = loc.desc;
      li.innerHTML = '<svg><use href="#i-star"/></svg><span>' + loc.name + '</span>';
      $('achList').append(li);
      return { id: a.id, el: li };
    });
  }

  function applyStaticI18n() {
    document.documentElement.lang = I18N.getLang() === 'en' ? 'en' : 'zh-CN';
    document.title = I18N.t('appTitle');
    $('brandText').textContent = I18N.t('brand');
    $('modeStoryBtn').textContent = I18N.t('modeStory');
    $('modeChallengeBtn').textContent = I18N.t('modeChallenge');
    $('modeCollageBtn').textContent = I18N.t('modeCollage');
    $('langLabel').textContent = I18N.t('langSwitch');
    $('coverLangLabel').textContent = I18N.t('langSwitch');
    $('guideBtnLabel').textContent = I18N.t('guide');
    $('coverBtnLabel').textContent = I18N.t('cover');
    $('kickerText').textContent = I18N.t('kicker');
    $('titleMain').textContent = I18N.t('titleMain');
    $('titleAccent').textContent = I18N.t('titleAccent');
    $('subtitleText').textContent = I18N.t('subtitle');
    $('objectiveTag').textContent = I18N.t('objectiveTag');
    $('resetLabel').textContent = I18N.t('reset');
    $('codexLabel').textContent = I18N.t('codex');
    $('hintLabel').textContent = I18N.t('hint');
    $('rotLabel').textContent = I18N.t('rotate');
    $('flipLabel').textContent = I18N.t('flip');
    $('undoLabel').textContent = I18N.t('undo');
    $('mobileChaptersLabel').textContent = I18N.t('chapters');
    $('chaptersTitle').textContent = I18N.t('chapters');
    $('discoverLabel').textContent = I18N.t('discoverLabel');
    $('starsLabel').textContent = I18N.t('starsLabel');
    $('achTitle').textContent = I18N.t('achLabel');
    $('pickChallengeLabel').textContent = I18N.t('challengePick');
    $('exportCollageLabel').textContent = I18N.t('exportCollage');
    $('clearCollageLabel').textContent = I18N.t('clearStickers');

    // Cover & Guide
    $('repoBtnLabel').textContent = I18N.t('githubRepo');
    $('coverRepoLabel').textContent = I18N.t('githubRepo');
    $('repoBtn').title = I18N.t('githubRepoTitle');
    $('coverRepoBtn').title = I18N.t('githubRepoTitle');
    $('coverKicker').textContent = I18N.t('coverKicker');
    $('coverTitleMain').textContent = I18N.t('titleMain');
    $('coverTitleAccent').textContent = I18N.t('titleAccent');
    $('coverSeal').textContent = I18N.t('coverSeal');
    $('coverLead').textContent = I18N.t('coverLead');
    $('coverBadge1').textContent = I18N.t('coverBadge1');
    $('coverBadge2').textContent = I18N.t('coverBadge2');
    $('coverBadge3').textContent = I18N.t('coverBadge3');
    $('scRot').textContent = I18N.t('scRot');
    $('scFlip').textContent = I18N.t('scFlip');
    $('scScale').textContent = I18N.t('scScale');
    $('scSlots').textContent = I18N.t('scSlots');
    $('scMode').textContent = I18N.t('scMode');
    $('scUndo').textContent = I18N.t('scUndo');
    $('scHint').textContent = I18N.t('scHint');
    $('scReset').textContent = I18N.t('scReset');
    $('clearKeyTip').textContent = I18N.t('clearKeyTip');
    $('openGuideLabel').textContent = I18N.t('guide');
    $('openChaptersLabel').textContent = I18N.t('chapters');
    $('openChallengesCoverLabel').textContent = I18N.t('modeChallenge');
    $('step1Text').textContent = I18N.t('step1');
    $('step2Text').textContent = I18N.t('step2');
    $('step3Text').textContent = I18N.t('step3');
    $('guideHeading').textContent = I18N.t('guideTitle');
    $('chaptersHeading').textContent = I18N.t('chaptersTitle');
    $('chaptersBackBtn').textContent = I18N.t('guideBackCover');
    $('g1Tag').textContent = I18N.t('guide1Tag');
    $('g1Title').textContent = I18N.t('guide1Title');
    $('g1Body').textContent = I18N.t('guide1Body');
    $('g2Tag').textContent = I18N.t('guide2Tag');
    $('g2Title').textContent = I18N.t('guide2Title');
    $('g2Body').textContent = I18N.t('guide2Body');
    $('g3Tag').textContent = I18N.t('guide3Tag');
    $('g3Title').textContent = I18N.t('guide3Title');
    $('g3Body').textContent = I18N.t('guide3Body');
    $('g4Tag').textContent = I18N.t('guide4Tag');
    $('g4Title').textContent = I18N.t('guide4Title');
    $('g4Body').textContent = I18N.t('guide4Body');

    // Folio Dialog
    $('tabFolio').textContent = I18N.t('folioTabPoster');
    $('tabCodex').textContent = I18N.t('folioTabCodex');
    $('tabChallenges').textContent = I18N.t('folioTabChallenges');
    $('closeFolioBtn').textContent = I18N.t('folioClose');
    $('folioCountLabel').textContent = I18N.t('folioCountLabel');
    $('saveBtnLabel').textContent = I18N.t('folioSave');
    $('replayBtnLabel').textContent = I18N.t('folioReplay');
    $('codexIntro').textContent = I18N.t('codexIntro');

    // Clear modal labels
    $('statCutsLbl').textContent = I18N.t('statCuts');
    $('statTimeLbl').textContent = I18N.t('statTime');
    $('statHintsLbl').textContent = I18N.t('statHints');
    $('clearAnotherLabel').textContent = I18N.t('btnTryAnother');
    $('clearCodexLabel').textContent = I18N.t('btnOpenCodex');

    rebuildStaticLists();
    previous = '';
    syncCoverUI();
    updateUI();
  }

  function renderSlotThumbs() {
    [0, 1].forEach(idx => {
      const btn = idx === 0 ? slotBtn0 : slotBtn1;
      const cv = $('slotThumb' + idx);
      const scrap = game.slots[idx];
      btn.setAttribute('aria-pressed', String(game.activeSlot === idx));
      btn.classList.toggle('has-scrap', !!scrap);
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (scrap && scrap.bmp) {
        const odd = ((scrap.rotSteps || 0) & 1) === 1;
        const rw = odd ? scrap.rect.h : scrap.rect.w;
        const rh = odd ? scrap.rect.w : scrap.rect.h;
        const s = Math.min((cv.width - 8) / rw, (cv.height - 6) / rh, 1);
        const w = scrap.rect.w * s, h = scrap.rect.h * s;
        ctx.save();
        ctx.translate(cv.width / 2, cv.height / 2);
        ctx.rotate((scrap.rotSteps || 0) * Math.PI / 2);
        if (scrap.flipX) ctx.scale(-1, 1);
        ctx.drawImage(scrap.bmp, -w / 2, -h / 2, w, h);
        ctx.restore();
      }
    });
  }

  function switchTab(tab) {
    const isFolio = tab === 'folio';
    const isCodex = tab === 'codex';
    const isCh = tab === 'challenges';
    tabFolio.setAttribute('aria-selected', String(isFolio));
    tabCodex.setAttribute('aria-selected', String(isCodex));
    tabChallenges.setAttribute('aria-selected', String(isCh));
    paneFolio.hidden = !isFolio;
    paneCodex.hidden = !isCodex;
    paneChallenges.hidden = !isCh;
    $('folioTitle').textContent = isFolio ? I18N.t('folioTitle') : isCodex ? I18N.t('folioCodexTitle') : I18N.t('folioChallengeTitle');
    if (isCodex) renderCodex();
    if (isCh) renderChallenges();
  }

  function renderCodex() {
    const box = $('codexList');
    box.replaceChildren(...LEVELS.map((lv, i) => {
      const card = document.createElement('div');
      card.className = 'codex-card';

      const head = document.createElement('div');
      head.className = 'codex-card-head';
      const title = document.createElement('strong');
      const starN = game.actStars[lv.id] || 0;
      title.textContent = pad(lv.id) + ' · ' + I18N.levelTitle(lv.id) + (starN ? ' ' + '★'.repeat(starN) : '');
      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'tool strip-btn';
      goBtn.textContent = I18N.t('goAct');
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
        txt.textContent = found ? I18N.solutionName(sid) : (I18N.t('cluePrefix') + I18N.solutionClue(sid));
        item.append(badge, txt);
        card.append(item);
      });
      return card;
    }));
  }

  function renderChallenges() {
    const box = $('challengeList');
    box.replaceChildren(...CHALLENGES.map(ch => {
      const loc = I18N.challenge(ch.id);
      const done = game.completedChallenges.has(ch.id);
      const card = document.createElement('div');
      card.className = 'codex-card';

      const head = document.createElement('div');
      head.className = 'codex-card-head';
      const title = document.createElement('strong');
      title.textContent = '★ ' + loc.title;
      const right = document.createElement('div');
      right.style.display = 'flex';
      right.style.gap = '6px';
      right.style.alignItems = 'center';
      if (done) {
        const st = document.createElement('span');
        st.className = 'ch-status';
        st.textContent = '✓ ' + I18N.t('challengeCompleted');
        right.append(st);
      }
      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'tool strip-btn tool-hint';
      goBtn.textContent = I18N.t('goChallenge');
      goBtn.addEventListener('click', () => {
        if (dialog.open) dialog.close();
        clearModal.hidden = true;
        game.hasStarted = true;
        game.setMode('challenge', ch.id);
        updateUI();
      });
      right.append(goBtn);
      head.append(title, right);

      const desc = document.createElement('p');
      desc.className = 'ch-desc';
      desc.textContent = loc.desc;

      card.append(head, desc);
      return card;
    }));
  }

  // ---------- 过关印章结算卡 ----------
  function openClearModal(summary) {
    $('clearStamp').textContent = I18N.t('actClearBadge');
    $('clearNewPill').textContent = summary.isNew ? I18N.t('actClearNew') : I18N.t('actClearKnown');
    $('clearStars').textContent = '★'.repeat(summary.stars) + '☆'.repeat(3 - summary.stars);
    $('clearSolName').textContent = '「' + summary.solutionName + '」';
    $('clearActProgress').textContent = summary.actFound >= summary.actTotal
      ? I18N.t('actClearAll')
      : I18N.t('actClearProgress', { found: summary.actFound, total: summary.actTotal });
    $('statCutsVal').textContent = String(summary.cutsUsed);
    $('statTimeVal').textContent = summary.elapsedSec + 's';
    $('statHintsVal').textContent = String(summary.hintsUsed);

    const chNote = $('clearChallengeNote');
    if (summary.challengeStatus === 'passed') {
      chNote.hidden = false;
      chNote.classList.remove('missed');
      chNote.textContent = '🏆 ' + I18N.t('challengeDone');
    } else if (summary.challengeStatus === 'missed') {
      chNote.hidden = false;
      chNote.classList.add('missed');
      chNote.textContent = I18N.t('challengeRetry');
    } else {
      chNote.hidden = true;
    }

    $('clearNextLabel').textContent = summary.isLastAct ? I18N.t('btnFinishFolio') : I18N.t('btnNextAct');
    clearModal.hidden = false;
  }

  $('clearNextBtn').addEventListener('click', () => {
    clearModal.hidden = true;
    Sound.click();
    if (game.levelIndex < LEVELS.length - 1) game.enterLevel(game.levelIndex + 1);
    else game.showFolio('folio');
  });
  $('clearAnotherBtn').addEventListener('click', () => {
    clearModal.hidden = true;
    Sound.click();
    game.enterLevel(game.levelIndex);
  });
  $('clearCodexBtn').addEventListener('click', () => {
    clearModal.hidden = true;
    Sound.click();
    game.showFolio('codex');
  });

  // ---------- 主 UI 同步 ----------
  let previous = '';

  function updateUI() {
    const lv = game.lv;
    if (!lv) return;
    const held = game.held;
    const reclaim = game.canReclaim();
    const canUndo = !held && !reclaim && lv.stickers.length > 0;
    const active = game.phase === 'play';
    const hintNow = active && lv.hintTimer > 0;
    const state = !active ? 'busy' : held ? 'held' : reclaim ? 'reclaim' : 'idle';
    const src = held && lv.sources.find(s => s.id === held.srcId);
    const focusHint = hintNow ? game.currentHintText() : '';
    const lang = I18N.getLang();
    const key = [
      lang, game.mode, game.activeChallenge?.id, game.cutMode, game.activeSlot,
      !!game.slots[0], !!game.slots[1], game.slots[0]?.seed, game.slots[1]?.seed,
      game.levelIndex, game.phase, state, src?.id, held?.rotSteps, held?.flipX, held?.scaleIdx,
      canUndo, focusHint, lv.hintLevel, Sound.muted, Sound.bgmOn,
      game.history.size, game.achievements.size, game.totalStars(), lv.stickers.length
    ].join('|');

    if (key !== previous) {
      previous = key;
      $('chapterCount').textContent = pad(game.levelIndex + 1) + ' / ' + pad(chapterRows.length);
      $('objective').textContent = I18N.levelObjective(lv.def.id);
      $('discoverCount').textContent = game.history.size + ' / ' + TOTAL_SOLS;
      $('starsCount').textContent = game.totalStars() + ' ★';
      $('achCount').textContent = game.achievements.size + ' / ' + achEls.length;

      // Mode pills & banner
      $('modeStoryBtn').setAttribute('aria-selected', String(game.mode === 'story'));
      $('modeChallengeBtn').setAttribute('aria-selected', String(game.mode === 'challenge'));
      $('modeCollageBtn').setAttribute('aria-selected', String(game.mode === 'collage'));

      const modeBar = $('modeBar');
      if (game.mode === 'challenge' && game.activeChallenge) {
        modeBar.hidden = false;
        const loc = I18N.challenge(game.activeChallenge.id);
        $('modeBarText').textContent = I18N.t('challengeBanner', { desc: loc.desc });
        $('pickChallengeBtn').hidden = false;
        $('exportCollageBtn').hidden = true;
        $('clearCollageBtn').hidden = true;
      } else if (game.mode === 'collage') {
        modeBar.hidden = false;
        $('modeBarText').textContent = I18N.t('collageHint');
        $('pickChallengeBtn').hidden = true;
        $('exportCollageBtn').hidden = false;
        $('clearCollageBtn').hidden = lv.stickers.length === 0;
      } else {
        modeBar.hidden = true;
      }

      // Cut mode button
      cutModeBtn.dataset.smart = String(game.cutMode === 'smart');
      $('cutModeLabel').textContent = game.cutMode === 'smart' ? I18N.t('cutModeSmart') : I18N.t('cutModeBox');
      cutModeBtn.title = game.cutMode === 'smart' ? I18N.t('cutModeSmartTip') : I18N.t('cutModeBoxTip');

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
      $('soundLabel').textContent = Sound.muted ? I18N.t('mutedShort') : I18N.t('soundShort');
      $('soundIcon').setAttribute('href', Sound.muted ? '#i-muted' : '#i-sound');
      bgmBtn.setAttribute('aria-pressed', String(Sound.bgmOn));
      $('bgmLabel').textContent = Sound.bgmOn ? (I18N.t('bgmShort') + ' ON') : I18N.t('bgmShort');

      let title = I18N.t('actionIdleTitle'), copy = I18N.t('actionIdleCopy'), icon = '#i-cut';
      if (state === 'busy') {
        title = game.phase === 'portfolio' ? I18N.t('actionFolioTitle') : I18N.t('actionBusyTitle');
        copy = game.phase === 'portfolio' ? I18N.t('actionFolioCopy') : I18N.t('actionBusyCopy');
        icon = '#i-check';
      } else if (held) {
        title = I18N.t('actionHeldTitle');
        const lbl = src ? I18N.sourceLabel(src.id, src.label) : '';
        copy = lbl ? I18N.t('actionHeldCopy', { label: lbl }) : I18N.t('actionHeldAnon');
        icon = '#i-paste';
      } else if (reclaim) {
        title = I18N.t('actionReclaimTitle');
        copy = I18N.t('actionReclaimCopy');
      }
      if (focusHint) {
        title = lv.hintLevel === 4 ? I18N.t('hintTierState')
          : lv.hintLevel >= 3 ? I18N.t('hintTier3')
          : lv.hintLevel === 2 ? I18N.t('hintTier2') : I18N.t('hintTier1');
        copy = focusHint;
        icon = '#i-hint';
      }
      $('actionTitle').textContent = title;
      $('actionText').textContent = copy;
      $('actionIcon').setAttribute('href', icon);

      const need = game.heldNeedHint();
      rotBtn.hidden = !(active && held);
      flipBtn.hidden = !(active && held);
      scaleBtn.hidden = !(active && held);
      rotBtn.classList.toggle('pulse-cue', !!(active && held && need.needRot));
      flipBtn.classList.toggle('pulse-cue', !!(active && held && need.needFlip));
      scaleBtn.classList.toggle('pulse-cue', !!(active && held && need.needScale));
      if (held) {
        const sIdx = held.scaleIdx ?? 1;
        $('scaleLabel').textContent = sIdx === 2 ? I18N.t('scaleLarge') : sIdx === 0 ? I18N.t('scaleSmall') : I18N.t('scaleNormal');
      }
      undoBtn.hidden = !(active && canUndo);
      const showAction = active && (!!held || reclaim);
      scrapAction.hidden = !showAction;
      scrapAction.textContent = held ? I18N.t('cancel') : I18N.t('reclaim');

      renderSlotThumbs();
    }
  }

  game.onUI = updateUI;
  game.onFolioOpen = tab => switchTab(tab || 'folio');

  // Event bindings
  $('modeStoryBtn').addEventListener('click', () => { Sound.click(); clearModal.hidden = true; game.setMode('story'); updateUI(); });
  $('modeChallengeBtn').addEventListener('click', () => { Sound.click(); game.showFolio('challenges'); });
  $('modeCollageBtn').addEventListener('click', () => { Sound.click(); clearModal.hidden = true; game.setMode('collage'); updateUI(); });
  $('pickChallengeBtn').addEventListener('click', () => { Sound.click(); game.showFolio('challenges'); });
  $('exportCollageBtn').addEventListener('click', () => { Sound.click(); game.exportCollagePng(); });
  $('clearCollageBtn').addEventListener('click', () => { game.clearAllStickers(); });

  $('langBtn').addEventListener('click', () => { Sound.click(); I18N.toggle(); applyStaticI18n(); });
  $('coverLangBtn').addEventListener('click', () => { Sound.click(); I18N.toggle(); applyStaticI18n(); });
  bgmBtn.addEventListener('click', () => { game.doButton('bgm'); syncCoverUI(); });

  cutModeBtn.addEventListener('click', () => game.toggleCutMode());
  reset.addEventListener('click', () => { clearModal.hidden = true; game.doButton('reset'); });
  hint.addEventListener('click', () => game.doButton('hint'));
  sound.addEventListener('click', () => { game.doButton('sound'); syncCoverUI(); });
  codexBtn.addEventListener('click', () => { Sound.click(); game.showFolio('codex'); });
  rotBtn.addEventListener('click', () => game.doButton('rotate'));
  flipBtn.addEventListener('click', () => game.doButton('flip'));
  scaleBtn.addEventListener('click', () => game.doButton('scale'));
  undoBtn.addEventListener('click', () => game.doButton('undo'));
  scrapAction.addEventListener('click', () => game.doButton(game.held ? 'cancel' : 'reclaim'));
  slotBtn0.addEventListener('click', () => game.switchSlot(0));
  slotBtn1.addEventListener('click', () => game.switchSlot(1));
  $('mobileChaptersBtn').addEventListener('click', () => { Sound.click(); openCover('chapters', 'cover'); });

  tabFolio.addEventListener('click', () => switchTab('folio'));
  tabCodex.addEventListener('click', () => switchTab('codex'));
  tabChallenges.addEventListener('click', () => switchTab('challenges'));
  $('closeFolioBtn').addEventListener('click', () => {
    dialog.close();
    if (game.phase === 'portfolio') game.enterLevel(game.levelIndex);
  });
  $('saveBtn').addEventListener('click', () => game.saveFolio());
  $('replayBtn').addEventListener('click', () => { game.replay(); updateUI(); });
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    dialog.close();
    if (game.phase === 'portfolio') game.enterLevel(game.levelIndex);
  });

  // ---------- 封面与动态立体纸艺预览 ----------
  const coverScreen = $('coverScreen');
  const coverViewMain = $('coverViewMain');
  const coverViewGuide = $('coverViewGuide');
  const coverViewChapters = $('coverViewChapters');
  const coverCanvas = $('coverCanvas');
  let coverMode = 'intro', coverCurView = 'main', coverTimer = null, coverRaf = 0;

  function nextUnsolvedLevel() {
    const idx = LEVELS.findIndex(lv => lv.solutions.some(sid => !game.history.has(sid)));
    return idx >= 0 ? idx : 0;
  }

  function syncCoverUI() {
    const found = game.history.size;
    const ach = game.achievements.size;
    const stars = game.totalStars();
    if (found > 0 || ach > 0) {
      $('coverProgress').textContent = I18N.t('coverProgress', { found, total: TOTAL_SOLS, ach, achTotal: ACHIEVEMENTS.length, stars });
    } else {
      $('coverProgress').textContent = I18N.t('coverProgressEmpty');
    }

    if (game.hasStarted) {
      $('startPlayLabel').textContent = I18N.t('returnAct', { n: pad(game.levelIndex + 1) });
      $('startFreshBtn').hidden = false;
      $('startFreshLabel').textContent = I18N.t('restartFirst');
    } else if (found > 0) {
      $('startPlayLabel').textContent = I18N.t('continueGame', { n: pad(nextUnsolvedLevel() + 1) });
      $('startFreshBtn').hidden = false;
      $('startFreshLabel').textContent = I18N.t('startFirst');
    } else {
      $('startPlayLabel').textContent = I18N.t('startGame');
      $('startFreshBtn').hidden = true;
    }

    $('coverSoundIcon').setAttribute('href', Sound.muted ? '#i-muted' : '#i-sound');
    $('coverSoundLabel').textContent = Sound.muted ? I18N.t('soundOff') : I18N.t('soundOn');
    $('coverBgmLabel').textContent = Sound.bgmOn ? I18N.t('bgmOn') : I18N.t('bgmOff');
    $('guideBackBtn').textContent = coverMode === 'guideOnly' ? I18N.t('guideBackGame') : I18N.t('guideBackCover');
    $('guideStartLabel').textContent = game.hasStarted ? I18N.t('guideResume') : I18N.t('guideStart');
  }

  function renderCoverChapters() {
    $('coverChapterGrid').replaceChildren(...LEVELS.map((lv, i) => {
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
      title.textContent = I18N.levelTitle(lv.id);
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
      obj.textContent = I18N.levelObjective(lv.id);
      btn.append(top, obj);
      btn.addEventListener('click', () => closeCover(i));
      return btn;
    }));
  }

  function stopCoverAnim() {
    if (coverRaf) { cancelAnimationFrame(coverRaf); coverRaf = 0; }
  }

  function drawCoverDiorama(tSec) {
    if (!coverCanvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = Math.round(460 * dpr), ch = Math.round(280 * dpr);
    if (coverCanvas.width !== cw || coverCanvas.height !== ch) { coverCanvas.width = cw; coverCanvas.height = ch; }
    const ctx = coverCanvas.getContext('2d');
    const { INK } = RC_CONFIG;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sky = ctx.createLinearGradient(0, 0, 0, 198);
    sky.addColorStop(0, '#FCF4E0'); sky.addColorStop(1, '#EFE1C0');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 460, 280);
    // Warm golden diagonal studio light on cover diorama
    const sunBeam = ctx.createLinearGradient(0, 0, 280, 240);
    sunBeam.addColorStop(0, 'rgba(255,244,200,.42)');
    sunBeam.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = sunBeam;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(220, 0); ctx.lineTo(340, 280); ctx.lineTo(60, 280);
    ctx.closePath(); ctx.fill();

    // Soft distant paper-cut hills + sun
    ctx.fillStyle = 'rgba(236,192,118,.68)';
    ctx.beginPath(); ctx.arc(72, 48, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E8DFC2';
    ctx.beginPath();
    ctx.moveTo(0, 198);
    ctx.quadraticCurveTo(85, 146, 175, 174);
    ctx.quadraticCurveTo(280, 140, 380, 168);
    ctx.quadraticCurveTo(426, 154, 460, 172);
    ctx.lineTo(460, 198); ctx.closePath(); ctx.fill();

    // Subtle clouds
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = INK.white;
    const cx1 = ((110 + tSec * 6) % 520) - 30;
    const cx2 = ((310 + tSec * 4.5) % 520) - 30;
    Art.blob(ctx, [[cx1 - 12, 42, 10], [cx1, 38, 13], [cx1 + 13, 42, 9]]);
    Art.blob(ctx, [[cx2 - 10, 56, 8], [cx2 + 2, 53, 11], [cx2 + 12, 57, 8]]);
    ctx.restore();

    ctx.strokeStyle = INK.grid; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 20; x < 460; x += 20) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, 280); }
    for (let y = 20; y < 280; y += 20) { ctx.moveTo(0, y + 0.5); ctx.lineTo(460, y + 0.5); }
    ctx.stroke();

    ctx.fillStyle = '#EAE0C6'; ctx.fillRect(0, 198, 460, 82);
    ctx.strokeStyle = 'rgba(76,57,37,.22)'; ctx.lineWidth = 1.5;
    Art.line(ctx, 0, 198, 460, 198);

    // Asphalt Road
    ctx.fillStyle = INK.slate; ctx.fillRect(190, 40, 96, 224);
    ctx.fillStyle = INK.clay; ctx.fillRect(184, 40, 6, 224); ctx.fillRect(286, 40, 6, 224);
    ctx.fillStyle = 'rgba(255,253,246,.3)';
    for (let y = 52; y < 252; y += 24) ctx.fillRect(236, y, 3, 12);

    // 2.5D Mini Zebra Van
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

    // 2.5D Mini Bakery
    Art.extrudeRight(ctx, 326, 94, 108, 104, 7, 4, '#D6C4A3');
    Art.paperPanel(ctx, 326, 94, 108, 104, '#F7EBCE', '#EAD7B4', 3, true);
    Art.paperPanel(ctx, 322, 82, 116, 14, INK.clayLight, INK.clayDark, 2, false);
    Art.paperPanel(ctx, 342, 112, 76, 22, INK.white, '#F5ECD8', 3, false);
    Art.label(ctx, I18N.canvasText('bakeryShort'), 380, 124, 11.5, INK.outline, 'center', 'middle', true);
    Art.paperPanel(ctx, 342, 154, 40, 44, INK.clayLight, INK.clayDark, 3, false);

    const cyc = tSec % 6.0;
    const drawStripesPiece = (cx, cy, w, h, scale = 1, rot = 0) => {
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(scale, scale);
      ctx.shadowColor = 'rgba(36,28,20,.25)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
      ctx.fillStyle = INK.white;
      ctx.fillRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6);
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(41,40,33,.35)'; ctx.lineWidth = 1;
      ctx.strokeRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6);
      ctx.fillStyle = INK.outline;
      for (let i = 0; i < 4; i++) ctx.fillRect(-w / 2 + i * (w / 4) + 2, -h / 2 + 2, 5, h - 4);
      ctx.restore();
    };

    if (cyc < 1.8) {
      const p = U.easeInOut(U.clamp(cyc / 1.2, 0, 1));
      const rx = 46, ry = 107, rw = 72 * p, rh = 36 * p;
      ctx.save();
      ctx.strokeStyle = INK.white; ctx.lineWidth = 2.5; ctx.strokeRect(rx, ry, rw, rh);
      ctx.strokeStyle = INK.teal; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -tSec * 24;
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.restore();
      if (p > 0.25) Art.label(ctx, '✂', rx + rw + 6, ry + rh + 4, 13, INK.apple, 'center');
    }

    // Mini Clipboard
    Art.paperPanel(ctx, 358, 206, 88, 64, INK.white, '#F5ECD8', 5, true);
    ctx.fillStyle = INK.slate; Art.rr(ctx, 390, 201, 24, 9, 3); ctx.fill();
    Art.label(ctx, I18N.canvasText('clipboard'), 366, 222, 9.5, INK.outline, 'left', 'alphabetic', true);

    if (cyc >= 1.8 && cyc < 3.4) {
      const p = U.clamp((cyc - 1.8) / 0.45, 0, 1);
      const px = U.lerp(82, 402, U.easeOut(p)), py = U.lerp(125, 244, U.easeOut(p));
      const rot = cyc > 2.4 && cyc < 2.9 ? Math.sin((cyc - 2.4) * Math.PI * 2) * 0.14 : 0;
      drawStripesPiece(px, py, 44, 20, 1, rot);
      if (cyc >= 2.3) Art.label(ctx, '↻ ⇄ 1.8×', 402, 264, 9.5, INK.teal, 'center', 'alphabetic', true);
    }

    let walkerX = 152, walkerPhase = 0, walkerMoving = false, walkerMode = 'walk';
    if (cyc >= 3.4) {
      const flyP = U.clamp((cyc - 3.4) / 0.45, 0, 1);
      if (flyP < 1) {
        drawStripesPiece(U.lerp(402, 238, U.easeInOut(flyP)), U.lerp(244, 194, U.easeInOut(flyP)), 54, 24, 1, 0);
      } else {
        ctx.fillStyle = INK.white;
        for (let i = 0; i < 4; i++) ctx.fillRect(196, 181 + i * 7, 84, 4);
        const walkP = U.clamp((cyc - 3.85) / 1.15, 0, 1);
        walkerX = U.lerp(152, 336, U.easeInOut(walkP));
        walkerMoving = walkP > 0 && walkP < 1;
        walkerPhase = walkP * 14;
        if (walkP >= 1) walkerMode = 'cheer';
      }
    }
    Art.drawWalker(ctx, { x: walkerX, y: 198, dir: 1, phase: walkerPhase, moving: walkerMoving, mode: walkerMode }, tSec);

    if (cyc > 5.4) {
      const a = U.clamp((cyc - 5.4) / 0.6, 0, 1);
      ctx.save(); ctx.globalAlpha = a * 0.55; ctx.fillStyle = INK.paper; ctx.fillRect(0, 0, 460, 280); ctx.restore();
    }
  }

  function startCoverAnim() {
    if (coverRaf) return;
    const tick = ts => {
      if (coverScreen.hidden || coverCurView !== 'main') { coverRaf = 0; return; }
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
    if (coverTimer) { clearTimeout(coverTimer); coverTimer = null; }
    coverMode = mode;
    clearModal.hidden = true;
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

  $('startPlayBtn').addEventListener('click', () => {
    if (game.hasStarted) closeCover(null);
    else if (game.history.size > 0) closeCover(nextUnsolvedLevel());
    else closeCover(0);
  });
  $('startFreshBtn').addEventListener('click', () => closeCover(0));
  $('openGuideBtn').addEventListener('click', () => { Sound.init(); Sound.click(); showCoverView('guide'); });
  $('openChaptersBtn').addEventListener('click', () => { Sound.init(); Sound.click(); showCoverView('chapters'); });
  $('openChallengesCoverBtn').addEventListener('click', () => {
    Sound.init(); Sound.click(); closeCover(null);
    setTimeout(() => game.showFolio('challenges'), 240);
  });
  $('guideBackBtn').addEventListener('click', () => {
    Sound.click();
    if (coverMode === 'guideOnly') closeCover(null);
    else showCoverView('main');
  });
  $('guideStartBtn').addEventListener('click', () => {
    if (game.hasStarted) closeCover(null);
    else if (game.history.size > 0) closeCover(nextUnsolvedLevel());
    else closeCover(0);
  });
  $('chaptersBackBtn').addEventListener('click', () => { Sound.click(); showCoverView('main'); });
  $('coverSoundBtn').addEventListener('click', () => { game.doButton('sound'); syncCoverUI(); });
  $('coverBgmBtn').addEventListener('click', () => { game.doButton('bgm'); syncCoverUI(); });
  $('guideBtn').addEventListener('click', () => { Sound.init(); Sound.click(); openCover('guide', 'guideOnly'); });
  $('coverBtn').addEventListener('click', () => { Sound.init(); Sound.click(); openCover('main', 'cover'); });

  window.addEventListener('keydown', e => {
    if (!clearModal.hidden) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        $('clearNextBtn').click();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        $('clearAnotherBtn').click();
        return;
      }
    }
    if (e.key === 'Escape' && !coverScreen.hidden) {
      if (coverMode === 'guideOnly') closeCover(null);
      else if (coverCurView !== 'main') showCoverView('main');
      else if (game.hasStarted) closeCover(null);
    }
  });

  applyStaticI18n();
  openCover('main', 'intro');
})();
