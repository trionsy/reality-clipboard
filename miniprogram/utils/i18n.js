(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.I18N = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  let lang = 'zh';
  let storage = {
    get(k) {
      try { return typeof localStorage !== 'undefined' ? localStorage.getItem(k) : null; } catch (e) { return null; }
    },
    set(k, v) {
      try { if (typeof localStorage !== 'undefined') localStorage.setItem(k, v); } catch (e) { /* ignore */ }
    }
  };

  const saved = storage.get('rc.lang');
  if (saved === 'en' || saved === 'zh') lang = saved;

  const UI = {
    zh: {
      appTitle: '现实剪贴板 · 十二幕立体纸艺解谜',
      brand: '纸艺工作室',
      brandNote: '立体纸雕解谜 · 十二幕',
      titleMain: '现实',
      titleAccent: '剪贴板',
      subtitle: '剪下眼前的一角，变换再贴回世界。',
      kicker: 'Reality Clipboard',
      coverKicker: 'Reality Clipboard · 纸艺工作室典藏升级版',
      coverSeal: '十二幕',
      coverLead: '把眼前纸雕世界剪下一角——旋转、翻转、缩放，再贴到意想不到的角落，亲手改写现实规则。',
      coverProgressEmpty: '12 幕立体纸艺谜题 · 36 种脑洞解法 · 12 枚彩蛋勋章',
      coverProgress: '手账进度：已收集 {found}/{total} 种解法 · {ach}/{achTotal} 枚勋章 · {stars}★',
      startGame: '进入纸上世界',
      continueGame: '继续游玩（第 {n} 幕）',
      returnAct: '回到第 {n} 幕',
      restartFirst: '从第一幕重来',
      startFirst: '从第一幕开始',
      guide: '玩法指南',
      chapters: '分幕选关',
      codex: '解法图鉴',
      cover: '返回封面',
      soundOn: '音效：开',
      soundOff: '音效：静音',
      bgmOn: '配乐：开',
      bgmOff: '配乐：关',
      soundShort: '音效',
      mutedShort: '静音',
      bgmShort: '配乐',
      langSwitch: 'EN',
      langLabel: '切换为英文',
      modeStory: '故事解谜',
      modeChallenge: '创意挑战',
      modeCollage: '自由拼贴',
      objectiveTag: '本幕目标',
      cutModeSmart: '智能快剪',
      cutModeBox: '自由框选',
      cutModeSmartTip: '点一下物品即可自动框剪，也支持自由拖动框选任意画面',
      cutModeBoxTip: '按住拖动虚线框，可剪下画面中的任意一角',
      reset: '重来',
      hint: '提示',
      rotate: '旋转',
      flip: '翻转',
      scale: '缩放',
      undo: '撤销',
      reclaim: '取回',
      cancel: '取消',
      slotLabel: '剪贴槽',
      slotEmpty: '空槽',
      exportCollage: '保存拼贴',
      clearStickers: '清空贴纸',
      challengeBanner: '挑战目标：{desc}',
      challengeDone: '挑战达成！',
      challengeRetry: '本次解法未满足挑战条件，换个脑洞再试一次！',
      challengePick: '选择挑战关卡',
      collageHint: '自由拼贴模式：任意剪贴、叠放、缩放，完成后点「保存拼贴」导出作品！',
      collageSaved: '已导出自由拼贴 PNG！',
      actCount: '第 {cur} / {total} 幕',
      discoverLabel: '解法收藏',
      achLabel: '彩蛋勋章',
      starsLabel: '纸艺星徽',
      actClearBadge: '本幕通关',
      actClearNew: '新发现解法',
      actClearKnown: '解法重温',
      actClearAll: '本幕 3 种解法全部集齐！',
      actClearProgress: '本幕已发现 {found} / {total} 种解法',
      statCuts: '裁剪次数',
      statTime: '本幕耗时',
      statHints: '使用提示',
      btnNextAct: '下一幕',
      btnTryAnother: '探索本幕其他解法',
      btnReplayAct: '重玩本幕',
      btnOpenCodex: '查看图鉴与海报',
      btnFinishFolio: '生成终幕作品集',
      actionIdleTitle: '框选或轻点剪取',
      actionIdleCopy: '轻点感兴趣的元素自动框剪，或按住拖动自由裁下任何一角。',
      actionHeldTitle: '点击或拖动贴上',
      actionHeldCopy: '手里拿着「{label}」——点场景贴上，或先旋转 / 翻转 / 缩放。',
      actionHeldAnon: '手里拿着纸片——找个意想不到的位置贴上去吧。',
      actionReclaimTitle: '可取回关键纸片',
      actionReclaimCopy: '贴偏的关键纸片可以一键取回，继续调整位置。',
      actionBusyTitle: '现实已改写',
      actionBusyCopy: '看看这张纸片如何让世界发生奇妙变化。',
      actionFolioTitle: '手账档案已收齐',
      actionFolioCopy: '随时可在图鉴中回看并保存 1080×1600 高清作品集。',
      hintTier1: '方向灵感（1/3）',
      hintTier2: '目标定位（2/3）',
      hintTier3: '详细思路（3/3）',
      hintTargetSpot: '留意画面中闪着柔光高亮的部位！',
      hintAllSolved: '本幕 3 种官方解法都已解锁啦，可以自由玩耍或前往下一幕。',
      scaleSmall: '0.6×',
      scaleNormal: '1×',
      scaleLarge: '1.8×',
      folioTabPoster: '剪贴作品集',
      folioTabCodex: '36 解法图鉴',
      folioTabChallenges: '创意挑战',
      folioClose: '返回工作台',
      folioTitle: '你的纸上剪贴作品集',
      folioCodexTitle: '全解法档案图鉴',
      folioChallengeTitle: '创意挑战任务板',
      folioCountLabel: '累计解锁解法',
      folioAllClear: '太棒了！全部 36 种官方解法已完整收集！',
      folioMoreHint: '切换到「36 解法图鉴」可查看未解锁路线的灵感线索。',
      folioSave: '保存高清海报 PNG',
      folioReplay: '从第一幕重游',
      folioExportOk: '已导出 1080×1600 典藏海报 PNG',
      folioExportFail: '当前环境限制下载，请截图或长按保存',
      codexIntro: '全作 12 幕，每幕暗藏 3 种截然不同的通关巧思（共 36 种解法）。点击任意一幕即可直达挑战。',
      goAct: '前往此幕',
      goChallenge: '发起挑战',
      challengeCompleted: '已达成',
      cluePrefix: '线索：',
      guideTitle: '纸艺剪贴指南',
      guideBackCover: '返回封面',
      guideBackGame: '返回游戏',
      guideStart: '明白了，开始剪贴！',
      guideResume: '回到舞台继续',
      guide1Tag: '01 · 轻点或框选剪下',
      guide1Title: '眼前万物皆可剪',
      guide1Body: '按住拖动可自由剪下任何画面；在「智能快剪」下轻点可交互物体也能一键精准裁出。别局限在地面道具——页眉标题栏、提示纸、刻度尺、小人甚至终点都能剪！',
      guide2Tag: '02 · 双格剪贴板加工',
      guide2Title: '旋转 · 翻转 · 缩放',
      guide2Body: '剪下的纸片会收进剪贴板（最多同时暂存 2 张）。贴出前可顺时针旋转 90° (E)、水平翻转 (F)、三档缩放 (S / 滚轮)，让小钥匙变巨钥、让箭头掉头。',
      guide3Tag: '03 · 粘贴改写现实',
      guide3Title: '拖动瞄准 · 随时撤销',
      guide3Body: '点击或拖动纸片到合适位置松手粘贴（手机端会自动向上抬升预览，手指绝不遮挡落点）。贴错随时按 Z 撤销或点取回，还能触发趣味吐槽与隐藏彩蛋。',
      guide4Tag: '04 · 三种玩法模式',
      guide4Title: '故事 · 挑战 · 自由拼贴',
      guide4Body: '包含 12 幕 36 种解法 + 12 枚勋章 + 6 项脑洞创意挑战 + 自由拼贴工坊，随时导出 1080×1600 手账作品集海报！',
      chaptersTitle: '分幕选关 · 共 12 幕',
      step1: '① 轻点/框选剪下',
      step2: '② 旋转 / 翻转 / 缩放',
      step3: '③ 粘贴改写现实',
      achUnlock: '勋章解锁：{name}',
      rankMagician: '剪贴板魔术师',
      rankAllClear: '纸上造物主',
      rankMaster: '现实总编辑',
      rankBreaker: '第四面墙拆迁办',
      folioSubtitle: '十二幕立体纸艺档案 · PASTE IT YOURSELF',
      folioFooter: '现实剪贴板 · 典藏升级版',
      folioEmptyAct: '本局暂未剪贴这一幕',
      folioTotalPrefix: '累计发现',
      tutorialDrag: '轻点或拖动框住斑马条纹',
      mobileAimTip: '拖动瞄准，松手粘贴',
      mobileTapHint: '已拿到纸片！轻点场景或拖动放上'
    },
    en: {
      appTitle: 'Reality Clipboard · 12-Act Papercraft Puzzle',
      brand: 'Paper Studio',
      brandNote: 'Papercraft Puzzle · 12 Acts',
      titleMain: 'Reality',
      titleAccent: 'Clipboard',
      subtitle: 'Snip a corner of reality, transform it, and paste a new path.',
      kicker: 'Reality Clipboard',
      coverKicker: 'Reality Clipboard · Collector Papercraft Edition',
      coverSeal: '12 ACTS',
      coverLead: 'Cut any piece from a living papercraft diorama—rotate, flip, and scale it, then paste it back to rewrite the rules of reality.',
      coverProgressEmpty: '12 Papercraft Acts · 36 Creative Solutions · 12 Medals',
      coverProgress: 'Journal: {found}/{total} Solutions · {ach}/{achTotal} Medals · {stars}★',
      startGame: 'Play Now',
      continueGame: 'Continue (Act {n})',
      returnAct: 'Resume Act {n}',
      restartFirst: 'Restart from Act 01',
      startFirst: 'Start from Act 01',
      guide: 'How to Play',
      chapters: 'Select Act',
      codex: 'Codex',
      cover: 'Cover',
      soundOn: 'SFX: On',
      soundOff: 'SFX: Muted',
      bgmOn: 'Music: On',
      bgmOff: 'Music: Off',
      soundShort: 'SFX',
      mutedShort: 'Muted',
      bgmShort: 'BGM',
      langSwitch: '中文',
      langLabel: 'Switch to Chinese',
      modeStory: 'Story',
      modeChallenge: 'Challenges',
      modeCollage: 'Free Collage',
      objectiveTag: 'OBJECTIVE',
      cutModeSmart: 'Smart Tap',
      cutModeBox: 'Free Box',
      cutModeSmartTip: 'Tap an item for instant snip, or drag freely to cut anything',
      cutModeBoxTip: 'Drag a marquee box to cut any region of the scene',
      reset: 'Reset',
      hint: 'Hint',
      rotate: 'Rotate',
      flip: 'Flip',
      scale: 'Scale',
      undo: 'Undo',
      reclaim: 'Reclaim',
      cancel: 'Cancel',
      slotLabel: 'Tray',
      slotEmpty: 'Empty',
      exportCollage: 'Save Collage',
      clearStickers: 'Clear All',
      challengeBanner: 'Challenge: {desc}',
      challengeDone: 'Challenge Cleared!',
      challengeRetry: 'Cleared the act, but not the challenge condition—try another route!',
      challengePick: 'Challenge Board',
      collageHint: 'Free Collage Mode: cut, transform & layer freely, then export your artwork as PNG!',
      collageSaved: 'Collage PNG exported!',
      actCount: 'Act {cur} / {total}',
      discoverLabel: 'Solutions',
      achLabel: 'Medals',
      starsLabel: 'Stars',
      actClearBadge: 'ACT CLEARED',
      actClearNew: 'New Discovery',
      actClearKnown: 'Route Replayed',
      actClearAll: 'All 3 solutions in this act discovered!',
      actClearProgress: 'Act mastery: {found} / {total} solutions found',
      statCuts: 'Snips',
      statTime: 'Time',
      statHints: 'Hints',
      btnNextAct: 'Next Act',
      btnTryAnother: 'Find Another Route',
      btnReplayAct: 'Replay Act',
      btnOpenCodex: 'Codex & Poster',
      btnFinishFolio: 'Open Final Folio',
      actionIdleTitle: 'Tap or Drag to Cut',
      actionIdleCopy: 'Tap an object to snap-cut, or drag freely anywhere on the canvas.',
      actionHeldTitle: 'Tap or Drag to Paste',
      actionHeldCopy: 'Holding "{label}" — tap/drag to paste, or rotate, flip & scale first.',
      actionHeldAnon: 'Holding scrap — paste it somewhere unexpected!',
      actionReclaimTitle: 'Reclaim Key Scrap',
      actionReclaimCopy: 'Misplaced a unique scrap? Reclaim it in one tap.',
      actionBusyTitle: 'Reality Rewritten',
      actionBusyCopy: 'Watch how your paper cutout reshapes the world.',
      actionFolioTitle: 'Folio Complete',
      actionFolioCopy: 'Inspect your discoveries or export the 1080×1600 poster.',
      hintTier1: 'Idea Hint (1/3)',
      hintTier2: 'Spotlight (2/3)',
      hintTier3: 'Full Step (3/3)',
      hintTargetSpot: 'Watch the softly glowing highlight in the scene!',
      hintAllSolved: 'All 3 official routes are unlocked here—explore freely or advance!',
      scaleSmall: '0.6×',
      scaleNormal: '1×',
      scaleLarge: '1.8×',
      folioTabPoster: 'Poster Folio',
      folioTabCodex: '36 Solutions',
      folioTabChallenges: 'Challenges',
      folioClose: 'Back to Desk',
      folioTitle: 'Your Collage Folio',
      folioCodexTitle: 'Solution Archive',
      folioChallengeTitle: 'Creative Challenges',
      folioCountLabel: 'Total Discovered',
      folioAllClear: 'Amazing! All 36 official solutions discovered!',
      folioMoreHint: 'Switch to "36 Solutions" for clues on remaining routes.',
      folioSave: 'Save Poster PNG',
      folioReplay: 'Play from Act 01',
      folioExportOk: 'Exported 1080×1600 Poster PNG',
      folioExportFail: 'Download blocked—please screenshot or long-press image',
      codexIntro: '12 acts × 3 distinct solutions = 36 creative routes. Jump straight to any act.',
      goAct: 'Play Act',
      goChallenge: 'Accept',
      challengeCompleted: 'Cleared',
      cluePrefix: 'Clue: ',
      guideTitle: 'Papercraft Guide',
      guideBackCover: 'Back',
      guideBackGame: 'Back to Game',
      guideStart: 'Got It, Let’s Snip!',
      guideResume: 'Resume Game',
      guide1Tag: '01 · Tap or Box to Snip',
      guide1Title: 'Cut Anything You See',
      guide1Body: 'Drag freely to cut any patch, or tap directly in Smart Tap mode. Think beyond props—title bars, hint notes, rulers, the hero, and even the goal can be cut!',
      guide2Tag: '02 · Dual Clipboard Tray',
      guide2Title: 'Rotate · Flip · Scale',
      guide2Body: 'Hold up to 2 scraps at once. Before pasting, rotate 90° (E), flip horizontally (F), or scale 0.6×/1×/1.8× (S / scroll wheel) to transform meaning and size.',
      guide3Tag: '03 · Paste to Rewrite Reality',
      guide3Title: 'Precision Aim & Instant Undo',
      guide3Body: 'Tap or drag-release to paste (on phones, previews lift above your finger so you always see the exact drop spot). Undo anytime with Z.',
      guide4Tag: '04 · Three Ways to Play',
      guide4Title: 'Story · Challenges · Collage',
      guide4Body: 'Master 36 solutions across 12 acts, earn 12 medals, beat 6 creative challenges, or create custom collages in Free Collage mode!',
      chaptersTitle: 'Select Act · 12 Acts',
      step1: '① Tap / Drag to Cut',
      step2: '② Rotate / Flip / Scale',
      step3: '③ Paste to Rewrite',
      achUnlock: 'Medal Unlocked: {name}',
      rankMagician: 'Clipboard Magician',
      rankAllClear: 'Architect of Paper',
      rankMaster: 'Chief Reality Editor',
      rankBreaker: '4th-Wall Demolition Crew',
      folioSubtitle: '12-ACT PAPERCRAFT ARCHIVE · PASTE IT YOURSELF',
      folioFooter: 'Reality Clipboard · Collector Edition',
      folioEmptyAct: 'Not snipped in this run',
      folioTotalPrefix: 'Discovered',
      tutorialDrag: 'Tap or drag around the zebra stripes',
      mobileAimTip: 'Drag to aim, release to paste',
      mobileTapHint: 'Scrap ready! Tap or drag onto the scene'
    }
  };

  const LEVELS_I18N = {
    1: {
      zh: { title: '过马路', objective: '去街对面的面包店', hint: '司机认得条纹和红圆；或者自己架一座过街天桥。', deep: '剪下斑马条纹贴马路；或剪下红苹果贴红绿灯；或剪下树干旋转 90° 放平架在马路半空！' },
      en: { title: 'Cross the Street', objective: 'Reach the corner bakery across the road', hint: 'Drivers obey stripes and red circles—or build your own overpass.', deep: 'Paste zebra stripes on the road, put the red apple on the traffic light, or rotate the tree trunk 90° as a skybridge!' }
    },
    2: {
      zh: { title: '够不着的二楼', objective: '拿回阳台上的钥匙', hint: '脚下差弹力，墙上差梯子——或者干脆别上二楼了。', deep: '热茶白烟贴墙脚变云蹦床；条形码贴砖墙变梯子；也可以直接把二楼阳台的钥匙剪下来贴到地上！' },
      en: { title: 'Out of Reach', objective: 'Grab the key from the second-floor balcony', hint: 'Need a bounce, a ladder—or why climb upstairs at all?', deep: 'Paste tea steam at the wall base as a cloud trampoline, stick the barcode on the brick wall as a ladder, or snip the key right down to the sidewalk!' }
    },
    3: {
      zh: { title: '这关没有路', objective: '带小人走到旗帜旁', hint: '这关真的没桥，自己找块够长的板子吧。', deep: '页眉标题栏、白色提示纸本身都能直接架桥；或者剪下「施工 绕行」木牌放大后铺上峡谷！' },
      en: { title: 'No Bridge Here', objective: 'Guide the hero across the chasm to the flag', hint: 'There really is no bridge—borrow any sturdy strip you see.', deep: 'Cut the header title bar or the hint note itself to bridge the gap—or enlarge the road sign (1.8×) into a plank!' }
    },
    4: {
      zh: { title: '下雨不带伞', objective: '避开暴雨去候车亭', hint: '要么打伞、要么放晴，或者把避雨棚延伸过来。', deep: '蘑菇伞盖贴小人头顶挡雨；海报太阳贴乌云放晴；也可以剪下右侧候车亭顶棚贴到雨区半空搭成雨廊！' },
      en: { title: 'Caught in the Rain', objective: 'Get past the downpour to the bus shelter', hint: 'Carry an umbrella, clear the storm, or extend the roof.', deep: 'Give the mushroom cap to the hero, paste the poster sun onto the storm clouds, or copy the bus shelter roof over the rain!' }
    },
    5: {
      zh: { title: '睡大觉的橘猫', objective: '请路中央的橘猫挪个窝', hint: '请猫让路有三法：美食诱惑、响声惊醒，或利用猫的纸箱天性。', deep: '烤鱼贴进猫碗；闹钟贴猫耳边；或者剪下左下角空快递纸箱贴到高墙顶或左侧地面诱猫进箱！' },
      en: { title: 'The Sleeping Tabby', objective: 'Persuade the giant orange cat to move aside', hint: 'Three classic cat tactics: snacks, loud noise, or an empty box.', deep: 'Serve the wooden fish sign in the bowl, ring the alarm clock by its ear, or place the empty parcel box on the roof or sidewalk!' }
    },
    6: {
      zh: { title: '方向反了！', objective: '通过逆行的行李传送带', hint: '传送带往回跑：让它调头、停下，或者干脆从上面弹射飞过去。', deep: '箭头牌翻转贴传送带；暂停键 ❚❚ 贴传送带；也可以剪下磁带机最右侧的「⏏」弹出键贴到传送带前弹射！' },
      en: { title: 'Wrong Way!', objective: 'Cross the reversed baggage conveyor belt', hint: 'Reverse it, pause it, or launch right over it.', deep: 'Flip the arrow sign (Flip) onto the belt, paste the Pause ❚❚ key to freeze it, or put the Eject ⏏ button at the belt entrance!' }
    },
    7: {
      zh: { title: '美术馆的夜', objective: '穿过展厅中央的高墙', hint: '三幅超现实画作都藏着穿墙术：一扇歪门、一个黑洞、一只小幽灵。', deep: '《90°的门》旋转扶正贴墙；《圆洞》贴墙脚地面；或者剪下《幽灵》贴到小人身上直接穿墙！' },
      en: { title: 'Night at the Gallery', objective: 'Pass through the gallery’s central divider wall', hint: 'Three surreal paintings offer three exits: a door, a hole, a ghost.', deep: 'Rotate "Door at 90°" upright onto the wall, paste "Black Hole" on the floor base, or stick "Ghost" onto the hero to phase through!' }
    },
    8: {
      zh: { title: '撕裂的草稿纸', objective: '跨越撕裂的纸页抵达终点', hint: '纸撕成两半了：借页眉刻度尺、打个大补丁，或直接把自己空投过去。', deep: '剪下页眉刻度尺架桥；或框选小人本尊空投右岸；也可以剪下左侧手写便签放大后贴在裂缝上打补丁！' },
      en: { title: 'Torn Sketchbook', objective: 'Cross the ripped page to reach the trophy', hint: 'Use the header ruler, patch the tear, or airdrop yourself.', deep: 'Snip the top-right ruler to bridge the void, enlarge the sticky note (1.8×) as a patch, or cut the hero out and paste them on the right!' }
    },
    9: {
      zh: { title: '尺码不对', objective: '穿越巨型铜门进入秘密花园', hint: '大小不对？不仅可以把小道具放大，也能把主角自己缩小。', deep: '袖珍钥匙/纸飞机放大开锁或飞跃；也可以剪下小人本尊缩小成「小」，从铜门底下的迷你小门钻过去！' },
      en: { title: 'Wrong Size', objective: 'Get past the giant bronze gate to the garden', hint: 'Not everything needs to grow—you can shrink too.', deep: 'Enlarge (1.8×) the tiny key for the lock or the paper plane to fly over—or cut the hero, shrink to 0.6×, and slip through the mouse door!' }
    },
    10: {
      zh: { title: '字面意思', objective: '改写告示通过铁栅栏门', hint: '印刷店里的三个大字，各有各的改写现实之力。', deep: '「开」贴门顶「关」字；「飞」贴「止步」牌或小人；或者把下方活字「无」直接贴到铁栅栏门上抹除铁门！' },
      en: { title: 'Literally True', objective: 'Rewrite the signs to pass the iron gate', hint: 'Each movable-type character carries literal magic.', deep: 'Paste "开 (Open)" over "关 (Closed)", stick "飞 (Fly)" on the Stop sign or hero, or stamp "无 (None)" on the iron gate to erase it!' }
    },
    11: {
      zh: { title: '停电的暗巷', objective: '点亮漆黑的走廊抵达对面', hint: '照亮暗巷有三种光：萤火、电力，或者干脆开一扇窗。', deep: '萤火虫罐贴进暗巷；闪电贴纸贴进「0% 配电箱」；也可以剪下咖啡馆的发光暖窗贴到暗巷墙上透光！' },
      en: { title: 'Blackout Alley', objective: 'Light up the pitch-dark alley to cross safely', hint: 'Three sources of light: fireflies, electricity, or a warm window.', deep: 'Release the firefly jar in the alley, paste the lightning sticker onto the 0% breaker box, or paste the café’s glowing window on the alley wall!' }
    },
    12: {
      zh: { title: '剪贴板之外', objective: '跨越无尽星河抵达终点拱门', hint: '星河太宽：放大胶带、把终点搬过来，或再次向页眉借桥。', deep: '金箔胶带放大粘合星河；框选右岸终点凯旋门贴到左岸脚边；也可以拆下页眉「12 剪贴板之外」标题栏架桥！' },
      en: { title: 'Beyond the Clipboard', objective: 'Cross the starry void to the final triumph arch', hint: 'Tape the world together, move the finish line, or borrow the header once more.', deep: 'Enlarge (1.8×) the gold washi tape across the void, cut the Goal Arch and paste it beside you, or snip the Act 12 title bar as a bridge!' }
    }
  };

  const SOURCES_I18N = {
    zebra: { zh: '车身斑马条纹', en: 'Zebra Stripes' },
    apple: { zh: '红苹果', en: 'Red Apple' },
    trunk: { zh: '苹果树树干', en: 'Tree Trunk' },
    steam: { zh: '热茶白烟', en: 'Hot Tea Steam' },
    barcode: { zh: '报纸条形码', en: 'Newspaper Barcode' },
    balcony_key: { zh: '阳台钥匙', en: 'Balcony Key' },
    title: { zh: '关卡标题栏', en: 'Act Title Bar' },
    note: { zh: '白色提示纸', en: 'Hint Paper Note' },
    sign_board: { zh: '施工绕行木牌', en: 'Roadwork Sign' },
    mushroom: { zh: '红点蘑菇伞盖', en: 'Spotted Mushroom Cap' },
    sun: { zh: '海报里的太阳', en: 'Poster Sun' },
    shelter_roof: { zh: '候车亭顶棚', en: 'Bus Shelter Roof' },
    fish: { zh: '木雕烤鱼招牌', en: 'Wooden Fish Sign' },
    clock: { zh: '双铃红闹钟', en: 'Twin-Bell Alarm' },
    cat_box: { zh: '空快递纸箱', en: 'Empty Parcel Box' },
    arrows: { zh: '向左箭头牌', en: 'Left Arrow Sign' },
    pause: { zh: '暂停键 ❚❚', en: 'Pause Key ❚❚' },
    eject: { zh: '弹出键 ⏏', en: 'Eject Key ⏏' },
    sideways_door: { zh: '《90°的门》', en: '"Door at 90°"' },
    black_hole: { zh: '《圆洞》', en: '"Black Hole"' },
    ghost_art: { zh: '《幽灵》', en: '"Little Ghost"' },
    ruler: { zh: '页眉刻度尺', en: 'Header Ruler' },
    walker_self: { zh: '主角本尊', en: 'The Hero' },
    draft_note: { zh: '手写草稿便签', en: 'Handwritten Note' },
    mini_key: { zh: '袖珍铜钥匙', en: 'Miniature Key' },
    mini_plane: { zh: '迷你纸飞机', en: 'Mini Paper Plane' },
    walker_mini: { zh: '主角本尊', en: 'The Hero' },
    char_open: { zh: '活字「开」', en: 'Type "开 (Open)"' },
    char_fly: { zh: '活字「飞」', en: 'Type "飞 (Fly)"' },
    char_none: { zh: '活字「无」', en: 'Type "无 (None)"' },
    firefly_jar: { zh: '萤火虫玻璃罐', en: 'Firefly Jar' },
    bolt_sign: { zh: '闪电警示贴纸', en: 'Lightning Sticker' },
    warm_window: { zh: '发光咖啡馆窗户', en: 'Warm Café Window' },
    washi_tape: { zh: '金箔和纸胶带', en: 'Gold Washi Tape' },
    goal_arch: { zh: '终点凯旋门', en: 'Goal Triumph Arch' },
    title12: { zh: '终幕标题栏', en: 'Finale Title Bar' }
  };

  const SOLUTIONS_I18N = {
    L1_CROSSWALK: { zh: ['借斑马条纹画斑马线', '宣传车上的黑白条纹很有交通感', '剪下车身斑马条纹，贴在马路中央画斑马线'], en: ['Zebra Crosswalk', 'The van’s black-and-white stripes look traffic-ready', 'Cut the zebra stripes from the van and paste them across the asphalt'] },
    L1_APPLE_LIGHT: { zh: ['用苹果冒充红灯', '红绿灯上面缺一个亮晶晶的红圆', '剪下树上的红苹果，贴在路口红绿灯上'], en: ['Apple Traffic Light', 'The signal is missing a bright red circle on top', 'Cut the shiny red apple from the tree and paste it on the traffic light'] },
    L1_TRUNK_BRIDGE: { zh: ['放倒树干架过街天桥', '苹果树干旋转放平后能当过街天桥', '剪下苹果树树干 → 旋转 90° 放平 → 贴到马路半空'], en: ['Tree-Trunk Overpass', 'A rotated trunk could span high above the cars', 'Cut the tree trunk → Rotate 90° flat → Paste above the road'] },
    L2_CLOUD: { zh: ['踩白烟蹦上阳台', '滚烫的白烟能鼓成有弹性的云', '剪下热茶白烟，贴到砖墙脚下变成云蹦床'], en: ['Steam Cloud Bounce', 'Rising hot steam can puff into a bouncy cloud', 'Cut the teacup steam and paste it at the foot of the brick wall'] },
    L2_LADDER: { zh: ['顺着条形码爬上楼', '报纸条形码正好像一架竖梯', '剪下报纸上的条形码，贴到砖墙墙面当梯子'], en: ['Barcode Ladder', 'The newspaper barcode looks suspiciously climbable', 'Cut the barcode from the newspaper and paste it on the brick wall'] },
    L2_KEY_FETCH: { zh: ['直接把钥匙剪下来', '与其爬上二楼，不如直接把钥匙剪下来', '直接剪下二楼阳台上的钥匙，贴到地面人行道'], en: ['Snip the Key Down', 'Why climb upstairs when scissors reach everywhere?', 'Cut the balcony key directly and paste it onto the ground sidewalk'] },
    L3_TITLE: { zh: ['拆下标题栏当桥', '这一关连页眉的标题栏都能剪', '剪下左上角页眉「03 这关没有路」标题栏，铺在峡谷上'], en: ['Title Bar Bridge', 'Even the level title bar in the header is paper', 'Cut the top title strip and paste it across the chasm'] },
    L3_NOTE: { zh: ['拿提示单铺桥', '点开提示，把提示纸本身剪下来', '点提示按钮弹出白色提示纸，剪下提示纸铺上峡谷'], en: ['Hint Note Bridge', 'Open the hint—then borrow the paper note itself', 'Open Hint to reveal the white note, cut it out, and bridge the gap'] },
    L3_SIGN_BRIDGE: { zh: ['把施工牌放大当桥板', '「施工 绕行」木牌放大后刚好能铺桥', '剪下「施工 绕行」木牌 → 放大至 1.8× → 铺在峡谷上'], en: ['Giant Road Sign Plank', 'The roadwork sign just needs a bit more length', 'Cut the roadwork sign → Scale up to 1.8× → Paste over the chasm'] },
    L4_MUSHROOM: { zh: ['举着蘑菇当雨伞', '花坛里的大红点蘑菇刚好能遮雨', '剪下红点蘑菇伞盖，贴到小人头顶当雨伞'], en: ['Mushroom Umbrella', 'That giant red-spotted cap looks waterproof', 'Cut the mushroom cap and paste it right above the hero'] },
    L4_SUN: { zh: ['贴太阳晒散雨云', '旅行海报里的太阳可以晒散乌云', '剪下海报里的太阳，贴到暴雨乌云上放晴'], en: ['Sunny Poster Skies', 'A sunny vacation poster might chase away rain', 'Cut the sun from the poster and paste it onto the storm clouds'] },
    L4_CANOPY: { zh: ['把候车亭顶棚延展成雨廊', '右侧候车亭的顶棚能拉长成雨廊', '剪下右侧候车亭顶棚，贴到暴雨区半空搭出长雨廊'], en: ['Extended Rain Canopy', 'The bus shelter roof can shelter the whole walkway', 'Cut the bus shelter roof and paste it across the rain zone'] },
    L5_FISH: { zh: ['把招牌鱼盛进猫碗', '猫碗空着，木雕烤鱼看着很香', '剪下木雕烤鱼招牌，贴进左下角空猫碗里'], en: ['Fish Sign Feast', 'An empty bowl and a delicious wooden fish sign', 'Cut the fish sign and paste it into the empty cat bowl'] },
    L5_ALARM: { zh: ['用闹钟吵醒橘猫', '窗台上的双铃闹钟专治赖床', '剪下窗台上的红闹钟，贴到睡着的橘猫耳边'], en: ['Alarm Wake-Up', 'A twin-bell alarm cures any nap', 'Cut the red alarm clock and paste it right beside the cat'] },
    L5_CAT_BOX: { zh: ['摆个纸箱诱猫入箱', '没有猫咪能拒绝一个空快递纸箱', '剪下左下角空快递纸箱，贴到右侧墙顶或左侧地面诱猫'], en: ['Irresistible Box Trap', 'No cat on Earth can resist an empty parcel box', 'Cut the parcel box and paste it on the wall roof or left sidewalk'] },
    L6_REVERSE: { zh: ['翻转箭头逆转传送带', '剪下箭头牌，水平翻转后再贴', '剪下向左箭头牌 → 水平翻转 (F) → 贴到传送带上'], en: ['Reversed Arrows', 'Flip the arrow sign so it points the right way', 'Cut the arrow sign → Flip horizontally → Paste onto the belt'] },
    L6_PAUSE: { zh: ['用暂停键定住传送带', '磁带机上的 ❚❚ 暂停键能让机器停下', '剪下磁带机上的 ❚❚ 暂停键，贴到传送带上'], en: ['Paused Conveyor', 'A tape deck’s Pause key stops motion too', 'Cut the Pause ❚❚ button and paste it on the conveyor belt'] },
    L6_EJECT_LAUNCH: { zh: ['用弹出键 ⏏ 弹射过带', '磁带机最右侧的 ⏏ 弹出键能把人弹飞', '剪下磁带机最右侧的 ⏏ 弹出键，贴到传送带左端起跳处'], en: ['Eject Catapult', 'The Eject ⏏ key packs serious spring power', 'Cut the Eject ⏏ button and paste it in front of the belt'] },
    L7_DOOR: { zh: ['把歪门转正贴墙穿过', '把画框里躺倒的门旋转扶正贴上墙', '剪下《90°的门》→ 旋转 90° 扶正 → 贴到中央高墙上'], en: ['Upright Gallery Door', 'Turn the sideways door upright to make a real doorway', 'Cut "Door at 90°" → Rotate 90° upright → Paste on the center wall'] },
    L7_HOLE: { zh: ['贴个黑洞钻过墙底', '超现实黑洞画贴到墙脚能钻出地道', '剪下《圆洞》画作，贴到高墙底部的木地板上'], en: ['Portable Hole Tunnel', 'A painted black hole opens a secret tunnel below', 'Cut "Black Hole" and paste it onto the floor beneath the wall'] },
    L7_GHOST_PHASE: { zh: ['披上《幽灵》画布穿墙', '把《幽灵》画作贴到小人身上就能穿墙', '剪下《幽灵》画作，直接贴到主角身上穿墙而过'], en: ['Ghostly Phase-Walk', 'Wear the ghost painting to pass straight through walls', 'Cut "Little Ghost" and paste it onto the hero'] },
    L8_RULER: { zh: ['拆下页眉刻度尺架桥', '页眉右上角的刻度尺刚好够跨过裂缝', '剪下右上角页眉刻度尺，铺在撕裂的裂缝上'], en: ['Header Ruler Bridge', 'That centimeter ruler in the header spans the tear', 'Cut the top-right header ruler and lay it across the rip'] },
    L8_TELEPORT: { zh: ['把主角直接空投终点', '直接框选剪下小人本人空投去终点', '剪下主角本尊，直接粘贴到右岸奖杯旁'], en: ['Hero Airdrop', 'No bridge needed—just cut and paste yourself!', 'Cut the hero out and paste them onto the right island'] },
    L8_PATCH_NOTE: { zh: ['放大便签纸打补丁填平', '把左岸的手写便签放大后粘住裂缝', '剪下左岸手写便签 → 放大至 1.8× → 贴到裂缝上打补丁'], en: ['Oversized Note Patch', 'Scale up the sticky note to mend the torn page', 'Cut the handwritten note → Scale to 1.8× → Patch the center gap'] },
    L9_GIANT_KEY: { zh: ['放大袖珍钥匙开巨锁', '玻璃罩里的袖珍铜钥匙放大后能开巨门', '剪下袖珍铜钥匙 → 放大至 1.8× → 贴到巨型铜门锁孔'], en: ['Giant Bronze Key', 'Enlarge the miniature key to match the huge lock', 'Cut the mini key → Scale to 1.8× → Paste on the giant gate lock'] },
    L9_GIANT_PLANE: { zh: ['放大纸飞机飞跃高墙', '迷你纸飞机放大到能载人就能飞过去', '剪下迷你纸飞机 → 放大至 1.8× → 贴到高墙上方空中'], en: ['Jumbo Paper Plane', 'Make the tiny glider big enough to ride', 'Cut the mini paper plane → Scale to 1.8× → Paste in the sky'] },
    L9_MINI_DOOR: { zh: ['缩小主角钻过门底小洞', '铜门底下有个迷你小门，把自己缩小试试', '剪下主角本尊 → 缩小至 0.6× → 贴到铜门底部迷你门前'], en: ['Tiny Hero Shortcut', 'There is a mouse-sized arch at the base of the gate', 'Cut the hero → Shrink to 0.6× → Paste at the tiny bottom arch'] },
    L10_OPEN_CHAR: { zh: ['把「关」改写为「开」', '用活字「开」把门上的「关」字盖住', '剪下活字「开」，覆盖铁门顶部的「关」字'], en: ['Rewrite Closed to Open', 'Cover the "Closed" sign with the type "Open"', 'Cut "开 (Open)" and paste it over the "关 (Closed)" sign'] },
    L10_FLY_CHAR: { zh: ['贴「飞」字长出纸翅膀', '用活字「飞」覆盖「止步」或贴给小人', '剪下活字「飞」，贴到「止步」牌或小人身上起飞'], en: ['Wings of Typography', 'Attach "Fly" to the Stop sign or directly to the hero', 'Cut "飞 (Fly)" and paste it on the Stop sign or hero'] },
    L10_NONE_CHAR: { zh: ['贴「无」字让铁门消失', '用活字「无」直接贴在铁门上让它消失', '剪下活字「无」，直接贴到中央铁栅栏门上抹除铁门'], en: ['Erase the Gate', 'Stamp "None" directly onto the iron bars', 'Cut "无 (None)" and paste it right onto the iron gate'] },
    L11_FIREFLIES: { zh: ['放飞萤火虫照亮暗巷', '桌上的萤火虫玻璃罐能点亮整条暗巷', '剪下萤火虫玻璃罐，贴进中央漆黑暗巷放飞萤火虫'], en: ['Firefly Lanterns', 'The glowing jar on the café table holds warm light', 'Cut the firefly jar and paste it inside the dark alley'] },
    L11_POWER_BOLT: { zh: ['贴闪电标志恢复供电', '把墙上的黄色闪电贴进左侧「0% 配电箱」', '剪下咖啡馆墙上的闪电贴纸，贴进暗巷左侧「0% 配电箱」'], en: ['Restore the Power', 'Feed the breaker box a bolt of electricity', 'Cut the lightning sticker and paste it onto the 0% breaker box'] },
    L11_WINDOW_LIGHT: { zh: ['借咖啡馆暖窗照亮暗巷', '把咖啡馆发光的暖窗剪下来贴到暗巷墙上', '剪下咖啡馆的发光暖窗，贴进漆黑暗巷墙面透光'], en: ['Borrowed Café Window', 'Bring a cozy lit window straight into the alley', 'Cut the warm café window and paste it onto the dark alley wall'] },
    L12_TAPE_WORLD: { zh: ['放大和纸胶带粘合世界', '把金箔和纸胶带放大后粘合两半世界', '剪下金箔和纸胶带 → 放大至 1.8× → 横贴星河裂缝'], en: ['Mend the Starry Rift', 'Stretch gold washi tape across the cosmic tear', 'Cut the gold washi tape → Scale to 1.8× → Paste across the star void'] },
    L12_BRING_GOAL: { zh: ['干脆把终点搬到脚边', '直接剪下右岸的「终点凯旋门」贴到脚边', '剪下右岸的终点凯旋门，直接粘贴到左岸主角身旁'], en: ['Bring the Finish Line', 'If the goal is too far, move the goal to you!', 'Cut the Goal Arch on the right and paste it beside the hero'] },
    L12_TITLE_BRIDGE: { zh: ['拆下终幕标题栏跨越星河', '再次向页眉借桥——剪下「12 剪贴板之外」', '剪下页眉「12 剪贴板之外」标题栏，铺在无尽星河上'], en: ['Finale Title Bridge', 'Borrow the header title bar one last glorious time', 'Cut the Act 12 header title strip and bridge the starry void'] }
  };

  const ACH_I18N = {
    COLLAGE: { zh: ['乱贴艺术家', '单幕内贴出 8 张以上贴纸'], en: ['Collage Maniac', 'Paste 8+ stickers in a single act'] },
    TRANSFORM: { zh: ['镜面戏法', '使用旋转或翻转改变纸片方向'], en: ['Mirror Trick', 'Rotate or flip a cut paper scrap'] },
    SCALER: { zh: ['尺度大师', '使用缩放改变纸片大小'], en: ['Scale Master', 'Resize a paper scrap with Scale'] },
    CAT_HEAVY: { zh: ['撸猫失败', '在第五幕试图剪下橘猫本尊'], en: ['Too Chonky', 'Try cutting the giant orange cat in Act 5'] },
    CLONE: { zh: ['分身术', '在非空投/缩放幕试图剪下主角'], en: ['Paper Clone', 'Try snipping the hero in a non-teleport act'] },
    WORD_PLAY: { zh: ['造字奇才', '在第十幕用活字贴纸改写现实'], en: ['Wordsmith', 'Rewrite reality with movable type in Act 10'] },
    META_THIEF: { zh: ['搬空规则', '触发任意打破第四面墙的解法'], en: ['4th-Wall Thief', 'Trigger any meta fourth-wall solution'] },
    ALL_CLEAR: { zh: ['现实总编辑', '集齐全部 36 种官方解法'], en: ['Reality Chief Editor', 'Discover all 36 official solutions'] },
    SPEED_CUT: { zh: ['快刀手', '12 秒内一剪通关任意一幕'], en: ['Lightning Snip', 'Clear any act in 1 cut under 12 seconds'] },
    NO_HINT_MASTER: { zh: ['直觉派编辑', '零提示完成 5 种不同解法'], en: ['Pure Intuition', 'Solve 5 distinct routes without hints'] },
    DUAL_SLOT: { zh: ['左右开弓', '同时在双格剪贴板装满两张纸片'], en: ['Dual Wielder', 'Fill both clipboard slots at once'] },
    COLLAGE_STUDIO: { zh: ['手账排版师', '导出一次作品集或自由拼贴海报'], en: ['Studio Curator', 'Export a Folio or Free Collage PNG'] }
  };

  const CHALLENGES_I18N = {
    C1_OVERPASS: {
      zh: { title: '空中天桥', desc: '第 1 幕：不靠斑马线和红灯，放倒树干架天桥过马路！' },
      en: { title: 'Sky Overpass', desc: 'Act 1: Cross without zebra stripes or traffic light—build a trunk bridge!' }
    },
    C2_SHORTCUT: {
      zh: { title: '懒人捷径', desc: '第 2 幕：一剪搞定，不爬楼也不弹跳，直接拿到钥匙！' },
      en: { title: 'Zero-Climb Key', desc: 'Act 2: Claim the key in 1 snip without ever going upstairs!' }
    },
    C3_FOURTH_WALL: {
      zh: { title: '界面拆迁队', desc: '第 3 幕：向游戏界面借桥（标题栏或提示纸）！' },
      en: { title: 'UI Demolition', desc: 'Act 3: Cross using a piece of the UI itself (Title or Hint Note)!' }
    },
    C4_CAT_TRAP: {
      zh: { title: '猫箱定律', desc: '第 5 幕：不喂鱼也不吵闹，请橘猫自己钻进纸箱！' },
      en: { title: 'If It Fits', desc: 'Act 5: Lure the tabby aside using only the empty parcel box!' }
    },
    C5_MINI_HERO: {
      zh: { title: '微缩奇旅', desc: '第 9 幕：不放大任何道具，改变主角尺码穿门！' },
      en: { title: 'Pocket Explorer', desc: 'Act 9: Enter the garden by shrinking the hero—no enlarging!' }
    },
    C6_WORLD_MEND: {
      zh: { title: '金箔缝合师', desc: '第 12 幕：用放大后的金箔和纸胶带亲手粘合星河！' },
      en: { title: 'Golden Seam', desc: 'Act 12: Mend the starry tear using enlarged gold washi tape!' }
    }
  };

  const CANVAS_I18N = {
    zh: {
      bakery: '街角面包房', bakeryShort: '面包房', construction: '施工', detour: '绕行',
      sunCoast: '阳光海岸', bus: 'BUS', meow: '喵', parcel: '快递', ring: '叮铃铃!',
      paused: '❚❚ 已暂停', exitPort: '出货口', doorArt: '《90°的门》', holeArt: '《圆洞》',
      ghostArt: '《幽灵》', areaB: 'B区', galleryExit: '出口',
      draftNote1: '纸页已撕裂！', draftNote2: '工具在上方，', draftNote3: '或者干脆剪自己。',
      garden: '花园', miniKey: '袖珍钥匙', miniPlane: '迷你纸机', displayCase: '微缩模型展柜',
      miniDoor: '迷你门', printShop: '活字印刷坊', printSlogan: '字字千金 · 贴字成真',
      bookstore: '旧书店', gatePrefix: '此门已', charOpen: '开', charClosed: '关',
      charFly: '飞', charNone: '无', stopSign: '止 步', takeoff: '起飞!', doorGone: '门已不存在',
      fireflies: '萤火虫罐', finalNote1: '终幕 · 剪贴板之外', finalNote2: '距离太远怎么办？', finalNote3: '要么粘合，要么搬家。',
      washiTape: '和纸胶带', goal: '终点', goalMoved: '终点被搬走了',
      clipboard: '剪贴板', emptySlot: '待放入纸片', reclaimBtn: '取回纸片', undoBtn: '撤销贴纸',
      cutAway: '此处已被剪走', rulerBorrowed: '刻度尺已借走', keyCut: '已剪', packed: '已打包',
      hintTag: '提示', hintPrefix1: '【灵感】', hintPrefix2: '【定位】', hintPrefix3: '【思路】',
      scaleSmall: '小', scaleNormal: '1×', scaleLarge: '大'
    },
    en: {
      bakery: 'Corner Bakery', bakeryShort: 'Bakery', construction: 'WORK', detour: 'DETOUR',
      sunCoast: 'SUN COAST', bus: 'BUS', meow: 'MEOW', parcel: 'BOX', ring: 'RING!!',
      paused: '❚❚ PAUSED', exitPort: 'EXIT', doorArt: '"Door 90°"', holeArt: '"Hole"',
      ghostArt: '"Ghost"', areaB: 'HALL B', galleryExit: 'EXIT',
      draftNote1: 'Page torn!', draftNote2: 'Tools up top,', draftNote3: 'or snip yourself.',
      garden: 'Garden', miniKey: 'Mini Key', miniPlane: 'Mini Jet', displayCase: 'Miniatures',
      miniDoor: 'Tiny Door', printShop: 'Type Press', printSlogan: 'Words Become Real',
      bookstore: 'Bookshop', gatePrefix: 'GATE', charOpen: '开', charClosed: '关',
      charFly: '飞', charNone: '无', stopSign: 'STOP', takeoff: 'FLY!', doorGone: 'ERASED',
      fireflies: 'Fireflies', finalNote1: 'Act 12 · Beyond', finalNote2: 'Too far apart?', finalNote3: 'Tape it or move it.',
      washiTape: 'Washi Tape', goal: 'GOAL', goalMoved: 'Goal moved!',
      clipboard: 'Clipboard', emptySlot: 'Snip a scrap', reclaimBtn: 'Reclaim', undoBtn: 'Undo',
      cutAway: 'Snipped away', rulerBorrowed: 'Ruler borrowed', keyCut: 'Cut', packed: 'Packed',
      hintTag: 'HINT', hintPrefix1: '[Idea] ', hintPrefix2: '[Spot] ', hintPrefix3: '[Step] ',
      scaleSmall: 'S', scaleNormal: '1×', scaleLarge: 'L'
    }
  };

  const TAUNTS = {
    zh: {
      globals: ['这块空气打包了', '墙上多了个精美补丁', '空白也算精装修', '贴得挺艺术，换个地方试试？', '这张留给手账做纪念'],
      tooSmall: '框再拉大一点就能剪下来啦',
      titleBusy8: '标题栏在第三幕已经加过班了，看看右上角的刻度尺？',
      noteHeld: '提示纸已经在你手里啦，贴到峡谷缺口试试！',
      noteStuck: '提示纸贴偏啦，点「取回」就能重新贴！',
      noteUsed: '提示纸已经铺成桥了',
      trunkVertical: '树干竖着挡路啦！点「旋转」(E) 放平架天桥',
      arrowsWrong: '箭头还是向左的！点「翻转」(F) 调转方向',
      doorWrong: '门还是躺着的！点「旋转」(E) 把它扶正',
      needEnlarge: '尺寸太小够不着！点「缩放」(S) 放大再贴',
      needEnlargeBridge: '长度还不够跨过去！点「缩放」(S) 放大再贴',
      needShrink: '门洞太矮会撞头！点「缩放」(S) 缩小成 0.6×',
      needEnlargeTape: '胶带太短跨不过星河！点「缩放」(S) 放大再贴',
      clone12: '主角说：第八幕飞过一次够晕了，这回换终点过来吧！',
      cloneOther: '剪走的是纸分身，本尊还站在原地发呆呢',
      l1StripesSky: '天上也要礼让行人吗？贴到马路上试试',
      l1Stripes: '斑马的工服借来了，贴到柏油马路上吧',
      l1Apple: '红苹果申请兼职当红灯，贴到信号灯上试试',
      l1Trunk: '把树干旋转放平架到马路半空试试',
      l1Car: '违停车辆改贴墙上了？',
      l1Sky: '蓝天也能打包带走当手账贴纸',
      l2SteamHigh: '云在二楼，人还没上去呢，贴到砖墙脚下试试',
      l2Steam: '这口热气飘偏了，贴在砖墙脚下变云蹦床',
      l2Bars: '扫出来是今日晚报——贴到砖墙上当梯子试试',
      l2Key: '把钥匙直接贴到地面人行道就能拿到啦',
      l2Cup: '钥匙说它不续杯热茶',
      l2News: '今天的头条贴反啦',
      l3Sign: '施工牌太短了，放大后再铺到峡谷上试试',
      l3SignPlain: '施工队先把告示拆了',
      l3TitleLeft: '标题栏决定留在左岸休息？铺到峡谷上试试',
      l3TitleRight: '标题调岗啦，不过峡谷还空着呢',
      l3NoteBack: '提示纸又贴回原位啦，拿去铺桥吧',
      l3NoteOut: '提示申请场外援助，铺到峡谷缺口试试',
      l4MushroomHigh: '蘑菇云？这可不兴贴啊，贴到小人头顶挡雨',
      l4Mushroom: '伞贴歪了，雨点全漏进来啦',
      l4Sun: '太阳晒地不晒云，贴到暴雨乌云上试试',
      l4Canopy: '把候车亭顶棚贴到暴雨区半空搭雨廊',
      l4Storm: '剪了一块雨天当纪念品',
      l5Fish: '烤鱼离猫碗太远，橘猫闻不着香味',
      l5Alarm: '闹钟离猫太远，它翻个身继续睡大觉',
      l5Box: '把纸箱放到右侧高墙顶或左侧地面诱猫进箱',
      l5Cat: '橘猫太沉啦，剪贴板搬不动本尊！',
      l6Pause: '暂停键要贴到传送带上才管用',
      l6Arrows: '先翻转方向，再贴到传送带上调头',
      l6Eject: '把弹出键贴到传送带左端起跳处',
      l7Door: '旋转扶正后贴到展厅中央高墙上试试',
      l7Hole: '黑洞要贴在墙脚木地板上才好钻',
      l7Ghost: '把《幽灵》直接贴到小人身上穿墙试试',
      l8WalkerGap: '差点掉进切割垫里！快点「取回」再贴到右岸',
      l8WalkerFar: '离奖杯再近一点贴到右岸试试',
      l8Ruler: '刻度尺得横架在两块纸页的裂缝上',
      l8Note: '把手写便签放大后贴到裂缝上打补丁',
      l9Key: '放大袖珍钥匙后再贴到巨型铜门锁孔上',
      l9Plane: '放大纸飞机后再贴到高墙上方的空中',
      l9Walker: '把主角缩小到 0.6× 再贴到铜门底部的迷你门前',
      l10Open: '「开」字要盖在铁门顶部的「此门已关」上',
      l10Fly: '「飞」字贴到「止步」牌或小人身上试试',
      l10None: '把「无」字直接贴到中央铁栅栏门上试试',
      l11Fireflies: '把萤火虫罐贴进黑漆漆的暗巷里',
      l11Bolt: '闪电贴纸要贴进暗巷左侧的「0% 配电箱」',
      l11Window: '把咖啡馆暖窗贴进暗巷墙面透光',
      l12Tape: '先放大和纸胶带，再横贴到星河裂缝上',
      l12Goal: '终点贴太远啦！直接贴到左岸小人身边！',
      l12Title: '把终幕标题栏架在两半星河之间',
      heldDefault: '点一下或拖动，贴到场景中',
      heldL1Stripes: '贴到马路中央，画一条斑马线',
      heldL1Apple: '贴到路口红绿灯上冒充红灯',
      heldL1TrunkReady: '放平啦！贴到马路半空架天桥',
      heldL1TrunkNeed: '先点「旋转」把树干放平',
      heldL2Key: '直接贴到地面人行道就能拿到！',
      heldL3SignReady: '够长啦！贴到峡谷缺口当桥板',
      heldL3SignNeed: '先点「缩放」放大成 1.8× 再铺桥',
      heldL6ArrowReady: '方向对啦！贴到传送带上逆转',
      heldL6ArrowNeed: '先点「翻转」让箭头向右',
      heldL7DoorReady: '门摆正啦！贴到高墙上开启大门',
      heldL7DoorNeed: '先点「旋转」把门扶正',
      heldL7Ghost: '直接贴到小人身上就能穿墙！',
      heldL8Walker: '贴到右岸奖杯旁直接空投主角！',
      heldL8NoteReady: '够大啦！贴到裂缝上打补丁',
      heldL8NoteNeed: '先点「缩放」放大成 1.8× 再打补丁',
      heldL9GiantReady: '尺寸够大啦！贴到铜门锁孔或空中',
      heldL9GiantNeed: '先点「缩放」放大成 1.8× 再贴',
      heldL9MiniReady: '缩小啦！贴到铜门底部的迷你门',
      heldL9MiniNeed: '点「缩放」缩小成 0.6× 才能钻小门',
      heldL10Open: '盖到铁门顶部的「此门已关」上',
      heldL10Fly: '贴到「止步」牌或小人身上起飞',
      heldL10None: '直接贴到铁栅栏门上抹除铁门！',
      heldL11Fireflies: '贴进漆黑的暗巷里放飞萤火虫',
      heldL11Bolt: '贴进暗巷左侧的「0% 配电箱」',
      heldL11Window: '贴进暗巷墙面透出暖光！',
      heldL12TapeReady: '胶带够长啦！横贴星河粘合世界',
      heldL12TapeNeed: '先点「缩放」放大成 1.8× 再粘合星河',
      heldL12Goal: '直接贴到左岸小人身边！',
      heldL12Title: '横跨星河贴上去架起终幕之桥！'
    },
    en: {
      globals: ['Air neatly packaged!', 'A very avant-garde patch.', 'Minimalist empty decor.', 'Creative spot—try another!', 'Saving that for the scrapbook.'],
      tooSmall: 'Draw a slightly bigger box to cut it out',
      titleBusy8: 'The title bar already worked overtime in Act 3—check the ruler top-right!',
      noteHeld: 'The hint note is in your hand—paste it across the chasm!',
      noteStuck: 'Misplaced the note—tap Reclaim to try again!',
      noteUsed: 'The hint note is already serving as a bridge!',
      trunkVertical: 'Vertical trunk blocks the path! Rotate (E) flat for a bridge',
      arrowsWrong: 'Still pointing left! Tap Flip (F) to reverse direction',
      doorWrong: 'Door is still sideways! Tap Rotate (E) to stand it upright',
      needEnlarge: 'Too tiny! Scale up (S) to 1.8× before pasting',
      needEnlargeBridge: 'Too short to cross! Scale up (S) to 1.8× first',
      needShrink: 'Too tall for the mouse arch! Scale down (S) to 0.6×',
      needEnlargeTape: 'Tape is too short for the void! Scale up (S) to 1.8×',
      clone12: 'Hero says: I got dizzy flying in Act 8—bring the goal here instead!',
      cloneOther: 'That’s just a paper clone—the real hero is still standing there!',
      l1StripesSky: 'A sky crosswalk? Paste it on the asphalt road!',
      l1Stripes: 'Paste the zebra stripes onto the asphalt road!',
      l1Apple: 'Paste the red apple onto the traffic signal lamp!',
      l1Trunk: 'Rotate the trunk flat and paste it above the road!',
      l1Car: 'Illegal parking on the wall?',
      l1Sky: 'Packed a souvenir slice of blue sky!',
      l2SteamHigh: 'The cloud is upstairs, not the hero! Paste at the wall foot.',
      l2Steam: 'Paste the hot steam at the foot of the brick wall!',
      l2Bars: 'Scans as Daily Paper—paste it vertically on the brick wall!',
      l2Key: 'Paste the balcony key right onto the sidewalk below!',
      l2Cup: 'The key declined a refill of tea.',
      l2News: 'Front page news pasted upside down!',
      l3Sign: 'Too short! Enlarge the road sign (1.8×) before bridging.',
      l3SignPlain: 'Construction crew lost their sign!',
      l3TitleLeft: 'The title stayed on the left—paste it over the chasm!',
      l3TitleRight: 'Title relocated, chasm still open!',
      l3NoteBack: 'Put the hint note right back—bridge the chasm with it!',
      l3NoteOut: 'Paste the hint note across the center chasm!',
      l4MushroomHigh: 'A mushroom cloud?! Paste it right over the hero’s head!',
      l4Mushroom: 'Missed the hero—rain is still pouring in!',
      l4Sun: 'Paste the sun onto the dark storm clouds above!',
      l4Canopy: 'Paste the shelter roof across the rainy mid-air!',
      l4Storm: 'Kept a rainy patch as a souvenir.',
      l5Fish: 'Too far from the bowl—the cat can’t smell it!',
      l5Alarm: 'Too far from the cat—it rolled over and kept snoring.',
      l5Box: 'Put the empty box on the right wall roof or left sidewalk!',
      l5Cat: 'Way too chonky! The clipboard can’t lift the cat itself!',
      l6Pause: 'Paste the Pause key right onto the conveyor belt!',
      l6Arrows: 'Flip the arrow sign first, then paste onto the belt!',
      l6Eject: 'Paste the Eject key right at the left edge of the belt!',
      l7Door: 'Rotate the door upright and paste it on the center wall!',
      l7Hole: 'Paste the Black Hole onto the floor beneath the wall!',
      l7Ghost: 'Paste "Little Ghost" directly onto the hero to phase through!',
      l8WalkerGap: 'Almost fell into the cutting mat! Reclaim and drop on the right.',
      l8WalkerFar: 'Drop the hero closer to the trophy on the right island!',
      l8Ruler: 'Lay the ruler straight across the torn gap!',
      l8Note: 'Enlarge the sticky note (1.8×) to patch the tear!',
      l9Key: 'Enlarge the key (1.8×) and paste on the giant gate lock!',
      l9Plane: 'Enlarge the paper plane (1.8×) and paste in the sky!',
      l9Walker: 'Shrink the hero (0.6×) and paste at the tiny door at the gate base!',
      l10Open: 'Paste "开 (Open)" over the "关 (Closed)" sign above the gate!',
      l10Fly: 'Paste "飞 (Fly)" onto the Stop sign or the hero!',
      l10None: 'Stamp "无 (None)" straight onto the iron bars!',
      l11Fireflies: 'Paste the firefly jar inside the pitch-dark alley!',
      l11Bolt: 'Paste the lightning sticker on the 0% breaker box!',
      l11Window: 'Paste the warm café window onto the dark alley wall!',
      l12Tape: 'Enlarge the washi tape (1.8×) and stretch it over the star void!',
      l12Goal: 'Too far! Paste the Goal Arch right beside the hero on the left!',
      l12Title: 'Bridge the starry void with the Act 12 title bar!',
      heldDefault: 'Tap or drag to paste into the scene',
      heldL1Stripes: 'Paste on the road to paint a crosswalk',
      heldL1Apple: 'Paste onto the traffic light as a red light',
      heldL1TrunkReady: 'Flat and ready! Paste above the road as an overpass',
      heldL1TrunkNeed: 'Tap Rotate first to lay the trunk flat',
      heldL2Key: 'Paste straight onto the ground sidewalk!',
      heldL3SignReady: 'Long enough! Bridge the chasm with it',
      heldL3SignNeed: 'Scale up to 1.8× before bridging',
      heldL6ArrowReady: 'Pointing right! Paste onto the conveyor belt',
      heldL6ArrowNeed: 'Tap Flip first so arrows point right',
      heldL7DoorReady: 'Upright! Paste onto the center gallery wall',
      heldL7DoorNeed: 'Tap Rotate first to stand the door upright',
      heldL7Ghost: 'Paste right onto the hero to phase through walls!',
      heldL8Walker: 'Paste on the right island to airdrop the hero!',
      heldL8NoteReady: 'Big enough! Patch the center tear',
      heldL8NoteNeed: 'Scale up to 1.8× before patching the tear',
      heldL9GiantReady: 'Giant size ready! Paste on the lock or sky',
      heldL9GiantNeed: 'Scale up to 1.8× first',
      heldL9MiniReady: 'Mini size ready! Paste at the tiny gate arch',
      heldL9MiniNeed: 'Scale down to 0.6× to fit the mouse door',
      heldL10Open: 'Cover the "Closed" sign above the iron gate',
      heldL10Fly: 'Paste on the Stop sign or onto the hero',
      heldL10None: 'Paste straight onto the iron bars to erase them!',
      heldL11Fireflies: 'Paste into the dark alley to free the fireflies',
      heldL11Bolt: 'Paste onto the 0% breaker box on the alley wall',
      heldL11Window: 'Paste onto the dark alley wall for warm light!',
      heldL12TapeReady: 'Ready! Stretch across the starry rift',
      heldL12TapeNeed: 'Scale up to 1.8× to span the starry void',
      heldL12Goal: 'Paste right next to the hero on the left!',
      heldL12Title: 'Lay across the starry void as a bridge!'
    }
  };

  function setStorage(adapter) {
    if (!adapter) return;
    storage = adapter;
    const s = storage.get('rc.lang');
    if (s === 'en' || s === 'zh') lang = s;
  }

  function getLang() { return lang; }

  function setLang(next) {
    if (next !== 'zh' && next !== 'en') return;
    lang = next;
    storage.set('rc.lang', lang);
  }

  function toggle() {
    setLang(lang === 'zh' ? 'en' : 'zh');
    return lang;
  }

  function fmt(str, params) {
    if (!params) return str;
    return String(str).replace(/\{(\w+)\}/g, (_, k) => (params[k] != null ? params[k] : ''));
  }

  function t(key, params) {
    const dict = UI[lang] || UI.zh;
    const val = dict[key] != null ? dict[key] : (UI.zh[key] != null ? UI.zh[key] : key);
    return fmt(val, params);
  }

  function levelTitle(id) { return (LEVELS_I18N[id]?.[lang] || LEVELS_I18N[id]?.zh)?.title || ''; }
  function levelObjective(id) { return (LEVELS_I18N[id]?.[lang] || LEVELS_I18N[id]?.zh)?.objective || ''; }
  function levelHint(id, deep) {
    const entry = LEVELS_I18N[id]?.[lang] || LEVELS_I18N[id]?.zh;
    return entry ? (deep ? entry.deep : entry.hint) : '';
  }
  function sourceLabel(srcId, fallback) {
    return (SOURCES_I18N[srcId]?.[lang] || SOURCES_I18N[srcId]?.zh) || fallback || '';
  }
  function solutionName(solId) { return (SOLUTIONS_I18N[solId]?.[lang] || SOLUTIONS_I18N[solId]?.zh)?.[0] || solId; }
  function solutionClue(solId) { return (SOLUTIONS_I18N[solId]?.[lang] || SOLUTIONS_I18N[solId]?.zh)?.[1] || ''; }
  function solutionStep(solId) { return (SOLUTIONS_I18N[solId]?.[lang] || SOLUTIONS_I18N[solId]?.zh)?.[2] || ''; }
  function achievement(id) {
    const a = ACH_I18N[id]?.[lang] || ACH_I18N[id]?.zh;
    return a ? { name: a[0], desc: a[1] } : { name: id, desc: '' };
  }
  function challenge(id) {
    return CHALLENGES_I18N[id]?.[lang] || CHALLENGES_I18N[id]?.zh || { title: id, desc: '' };
  }
  function canvasText(key) {
    const d = CANVAS_I18N[lang] || CANVAS_I18N.zh;
    return d[key] != null ? d[key] : (CANVAS_I18N.zh[key] || key);
  }
  function taunt(key) {
    const d = TAUNTS[lang] || TAUNTS.zh;
    return d[key] != null ? d[key] : (TAUNTS.zh[key] || key);
  }
  function globalTaunts() {
    return (TAUNTS[lang] || TAUNTS.zh).globals;
  }

  return {
    setStorage, getLang, setLang, toggle, t,
    levelTitle, levelObjective, levelHint,
    sourceLabel, solutionName, solutionClue, solutionStep,
    achievement, challenge, canvasText, taunt, globalTaunts
  };
});
