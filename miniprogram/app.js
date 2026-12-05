const wxBridge = require('./utils/wx-bridge.js');

App({
  globalData: {
    selectedLevel: 0,
    startMode: 'story',
    challengeId: null,
    sessionPieces: []
  },
  onLaunch() {
    wxBridge.init();
  }
});
