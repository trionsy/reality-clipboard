const I18N = require('./i18n.js');
const RC_CONFIG = require('./config.js');
const U = require('./util.js');
const Sound = require('./audio.js');
const Art = require('./art.js');
const ArtExtra = require('./art-extra.js');
const ArtExtra2 = require('./art-extra2.js');
const Game = require('./game.js');

const wxStorage = {
  get(key) {
    try {
      const val = wx.getStorageSync(key);
      return val === '' || val === undefined ? null : String(val);
    } catch (e) {
      return null;
    }
  },
  set(key, val) {
    try {
      wx.setStorageSync(key, val);
    } catch (e) { /* ignore */ }
  }
};

let initialized = false;

function init() {
  if (initialized) return;
  initialized = true;

  if (typeof globalThis !== 'undefined' && !globalThis.I18N) globalThis.I18N = I18N;
  I18N.setStorage(wxStorage);
  Sound.configure({
    storage: wxStorage,
    createAudioContext() {
      try {
        return typeof wx.createWebAudioContext === 'function' ? wx.createWebAudioContext() : null;
      } catch (e) {
        return null;
      }
    },
    vibrate(type) {
      try {
        if (typeof wx.vibrateShort === 'function') {
          wx.vibrateShort({
            type: type === 'heavy' ? 'heavy' : type === 'medium' ? 'medium' : 'light',
            fail() {}
          });
        }
      } catch (e) { /* ignore */ }
    }
  });

  Art.setCanvasFactory((w, h) => {
    const c = wx.createOffscreenCanvas({ type: '2d', width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
    return c;
  });
  Art.setExtras(ArtExtra, ArtExtra2);
}

function createOffscreen(w, h) {
  return wx.createOffscreenCanvas({ type: '2d', width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
}

function getDpr() {
  try {
    if (typeof wx.getWindowInfo === 'function') {
      return Math.min(2, wx.getWindowInfo().pixelRatio || 2);
    }
    return Math.min(2, wx.getSystemInfoSync().pixelRatio || 2);
  } catch (e) {
    return 2;
  }
}

function readProgress() {
  const loadArr = k => {
    try {
      const raw = wxStorage.get(k);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  };
  const loadObj = k => {
    try {
      const raw = wxStorage.get(k);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  };
  const history = new Set(loadArr('rc.history'));
  const achievements = new Set(loadArr('rc.ach'));
  const challenges = new Set(loadArr('rc.challenges'));
  const starsMap = loadObj('rc.stars');
  const totalStars = Object.values(starsMap).reduce((a, b) => a + (Number(b) || 0), 0);
  return { history, achievements, challenges, starsMap, totalStars };
}

function saveCanvasToAlbum(canvasNode, onSuccess, onFail) {
  wx.canvasToTempFilePath({
    canvas: canvasNode,
    fileType: 'png',
    quality: 1,
    success(res) {
      wx.saveImageToPhotosAlbum({
        filePath: res.tempFilePath,
        success() {
          wx.showToast({ title: I18N.getLang() === 'en' ? 'Saved to Photos!' : '已保存到手机相册', icon: 'success' });
          if (onSuccess) onSuccess();
        },
        fail(err) {
          if (err && err.errMsg && err.errMsg.indexOf('auth deny') >= 0) {
            wx.showModal({
              title: I18N.getLang() === 'en' ? 'Album Permission' : '需要相册权限',
              content: I18N.getLang() === 'en' ? 'Allow saving images to your photo album in Settings.' : '请在设置中开启「保存到相册」权限后再试。',
              confirmText: I18N.getLang() === 'en' ? 'Settings' : '去设置',
              success(m) { if (m.confirm) wx.openSetting(); }
            });
          } else {
            wx.showToast({ title: I18N.getLang() === 'en' ? 'Save cancelled' : '未保存', icon: 'none' });
          }
          if (onFail) onFail(err);
        }
      });
    },
    fail(err) {
      wx.showToast({ title: I18N.getLang() === 'en' ? 'Export failed' : '导出失败', icon: 'none' });
      if (onFail) onFail(err);
    }
  });
}

module.exports = {
  init,
  wxStorage,
  createOffscreen,
  getDpr,
  readProgress,
  saveCanvasToAlbum,
  I18N,
  RC_CONFIG,
  U,
  Sound,
  Art,
  ArtExtra,
  ArtExtra2,
  Game
};
