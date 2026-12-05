const wxBridge = require('../../utils/wx-bridge.js');
const { I18N, RC_CONFIG, Sound, Art } = wxBridge;

Page({
  data: {
    tab: 'codex',
    ui: {},
    foundCount: 0,
    achCount: 0,
    starsCount: 0,
    medals: [],
    acts: [],
    challenges: [],
    folioHint: ''
  },

  onLoad(options) {
    wxBridge.init();
    const tab = (options && ['codex', 'challenges', 'folio'].includes(options.tab)) ? options.tab : 'codex';
    this.setData({ tab });
    this.loadData();
  },

  onShow() {
    this.loadData();
    if (this.data.tab === 'folio') {
      setTimeout(() => this.drawFolio(), 80);
    }
  },

  loadData() {
    const prog = wxBridge.readProgress();
    const { LEVELS, ACHIEVEMENTS, CHALLENGES, SOLUTION_NAMES } = RC_CONFIG;
    const total = Object.keys(SOLUTION_NAMES).length;
    const pad = n => String(n).padStart(2, '0');

    const keys = [
      'folioTabCodex', 'folioTabChallenges', 'folioTabPoster',
      'discoverLabel', 'achLabel', 'goAct', 'goChallenge', 'challengeCompleted', 'folioSave'
    ];
    const ui = {};
    keys.forEach(k => { ui[k] = I18N.t(k); });

    const medals = ACHIEVEMENTS.map(a => {
      const loc = I18N.achievement(a.id);
      return { id: a.id, name: loc.name, desc: loc.desc, unlocked: prog.achievements.has(a.id) };
    });

    const acts = LEVELS.map(lv => {
      const s = prog.starsMap[lv.id] || 0;
      return {
        id: lv.id,
        num: pad(lv.id),
        title: I18N.levelTitle(lv.id),
        starsStr: s ? '★'.repeat(s) : '',
        sols: lv.solutions.map(sid => {
          const found = prog.history.has(sid);
          return {
            id: sid,
            found,
            text: found ? I18N.solutionName(sid) : (I18N.t('cluePrefix') + I18N.solutionClue(sid))
          };
        })
      };
    });

    const challenges = CHALLENGES.map(ch => {
      const loc = I18N.challenge(ch.id);
      return { id: ch.id, title: loc.title, desc: loc.desc, done: prog.challenges.has(ch.id) };
    });

    wx.setNavigationBarTitle({
      title: I18N.getLang() === 'en' ? 'Codex & Poster' : '解法图鉴与作品集'
    });

    this.setData({
      ui,
      foundCount: prog.history.size,
      achCount: prog.achievements.size,
      starsCount: prog.totalStars,
      medals,
      acts,
      challenges,
      folioHint: prog.history.size >= total ? I18N.t('folioAllClear') : I18N.t('folioMoreHint')
    });
  },

  onTab(e) {
    const tab = e.currentTarget.dataset.tab;
    Sound.click();
    this.setData({ tab });
    if (tab === 'folio') {
      setTimeout(() => this.drawFolio(), 80);
    }
  },

  drawFolio() {
    const prog = wxBridge.readProgress();
    const app = getApp();
    const pieces = app.globalData.sessionPieces || [];
    const total = Object.keys(RC_CONFIG.SOLUTION_NAMES).length;
    let rank = I18N.t('rankMagician');
    if (prog.history.size >= total) rank = I18N.t('rankAllClear');
    else if (prog.history.size >= 24) rank = I18N.t('rankMaster');

    const query = wx.createSelectorQuery().in(this);
    query.select('#folioCanvas').fields({ node: true, size: true }).exec(res => {
      if (!res || !res[0] || !res[0].node) return;
      const node = res[0].node;
      node.width = 1080;
      node.height = 1600;
      this._folioNode = node;
      Art.composeFolio(node, pieces, prog.history.size, rank, prog.history);
    });
  },

  onSavePoster() {
    if (!this._folioNode) {
      this.drawFolio();
      return;
    }
    wxBridge.saveCanvasToAlbum(this._folioNode, () => {
      const prog = wxBridge.readProgress();
      prog.achievements.add('COLLAGE_STUDIO');
      wxBridge.wxStorage.set('rc.ach', JSON.stringify([...prog.achievements]));
      this.loadData();
    });
  },

  onJumpAct(e) {
    const idx = Number(e.currentTarget.dataset.idx) || 0;
    const app = getApp();
    app.globalData.selectedLevel = idx;
    app.globalData.startMode = 'story';
    app.globalData.challengeId = null;
    app.globalData.pendingJump = true;
    const pages = getCurrentPages();
    const hasGame = pages.some(p => p.route === 'pages/game/game');
    if (hasGame) wx.navigateBack();
    else wx.navigateTo({ url: '/pages/game/game' });
  },

  onStartChallenge(e) {
    const id = e.currentTarget.dataset.id;
    const app = getApp();
    app.globalData.startMode = 'challenge';
    app.globalData.challengeId = id;
    app.globalData.pendingJump = true;
    const pages = getCurrentPages();
    const hasGame = pages.some(p => p.route === 'pages/game/game');
    if (hasGame) wx.navigateBack();
    else wx.navigateTo({ url: '/pages/game/game' });
  }
});
