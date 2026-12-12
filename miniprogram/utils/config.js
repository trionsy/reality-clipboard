(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RC_CONFIG = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  const R = (x, y, w, h) => ({ x, y, w, h });
  const S = (id, tag, rect, label, when = 'always', singleton = false) => ({ id, tag, rect, label, when, singleton });
  const T = (id, tag, zone, accepts, outcomes) => ({ id, tag, zone, accepts, outcomes });

  const HUD = {
    canvas: R(0, 0, 960, 540), scene: R(20, 56, 920, 464), header: R(0, 0, 960, 56),
    titlePaper: R(20, 6, 552, 44), buttonsArea: R(600, 0, 360, 56),
    reset: R(610, 6, 98, 44), hint: R(716, 6, 104, 44), sound: R(828, 6, 112, 44),
    rulerPaper: R(604, 6, 336, 44),
    clipboard: R(758, 378, 186, 146),
    slotTabs: [R(766, 394, 78, 22), R(850, 394, 78, 22)],
    reclaim: R(776, 484, 150, 34),
    rotBtn: R(766, 484, 40, 34),
    flipBtn: R(810, 484, 40, 34),
    scaleBtn: R(854, 484, 46, 34),
    cancelBtn: R(904, 484, 34, 34),
    hintPaper: R(52, 84, 266, 98), hintClose: R(274, 88, 40, 40),
    hintBanner: R(204, 64, 552, 62),
    hintBannerRight: R(346, 64, 578, 62)
  };

  const SCALES = [0.6, 1, 1.75];
  const SCALE_LABELS = ['小', '1×', '大'];
  const SCALE_CYCLE = { 1: 2, 2: 0, 0: 1 };

  const LEVELS = [
    {
      id: 1, title: '过马路', objective: '去街对面的面包店', theme: 'day', parCuts: 1,
      groundY: 380, startX: 72, startY: 380, blockX: 338, goalX: 740, goalY: 380,
      props: {
        road: R(366, 72, 196, 428), zebraVan: R(48, 208, 192, 102), appleTree: R(224, 72, 116, 130),
        light: R(585, 108, 62, 194), bakery: R(670, 158, 220, 174), curbLeft: R(354, 72, 12, 428), curbRight: R(562, 72, 12, 428)
      },
      sources: [
        S('zebra', 'stripes', R(76, 230, 104, 50), '车身斑马条纹'),
        S('apple', 'red_circle', R(268, 116, 34, 34), '红苹果'),
        S('trunk', 'tree_trunk', R(262, 232, 34, 128), '苹果树树干')
      ],
      targets: [
        T('road', 'asphalt', R(374, 342, 180, 64), ['stripes'], {
          stripes: ['L1_CROSSWALK', '借斑马条纹画斑马线', 'crosswalk']
        }),
        T('signal', 'lamp', R(590, 114, 52, 96), ['red_circle'], {
          red_circle: ['L1_APPLE_LIGHT', '用苹果冒充红灯', 'redLight']
        }),
        T('overpass', 'road_air', R(348, 224, 230, 180), ['tree_trunk'], {
          tree_trunk: ['L1_TRUNK_BRIDGE', '放倒树干架过街天桥', 'trunkBridge']
        })
      ],
      lanes: [{ x: 414, dy: 1 }, { x: 514, dy: -1 }], carSize: [42, 66],
      solutions: ['L1_CROSSWALK', 'L1_APPLE_LIGHT', 'L1_TRUNK_BRIDGE'],
      solutionSources: { L1_CROSSWALK: 'zebra', L1_APPLE_LIGHT: 'apple', L1_TRUNK_BRIDGE: 'trunk' },
      hintText: '司机认得条纹和红圆；或者自己架一座过街天桥。',
      deepHint: '剪下斑马条纹贴马路；或剪下红苹果贴红绿灯；或剪下树干旋转 90° (E) 放平架在马路半空！'
    },
    {
      id: 2, title: '够不着的二楼', objective: '拿回阳台上的钥匙', theme: 'day', parCuts: 1,
      groundY: 428, startX: 78, startY: 428, blockX: 414, goalX: 691, goalY: 208,
      props: {
        table: R(66, 306, 252, 62), teaCup: R(84, 264, 64, 42), steam: R(90, 194, 52, 66), newspaper: R(166, 256, 136, 50),
        wall: R(528, 226, 184, 202), balcony: R(504, 208, 222, 18), key: R(678, 179, 30, 22)
      },
      sources: [
        S('steam', 'steam', R(90, 194, 52, 66), '热茶白烟'),
        S('barcode', 'bars', R(198, 266, 78, 32), '报纸条形码'),
        S('balcony_key', 'balcony_key', R(672, 172, 42, 34), '阳台钥匙', 'keyAtOrigin', true)
      ],
      targets: [
        T('wallFoot', 'low_air', R(438, 366, 78, 76), ['steam'], {
          steam: ['L2_CLOUD', '踩白烟蹦上阳台', 'cloudJump']
        }),
        T('wallFace', 'masonry', R(536, 248, 116, 112), ['bars'], {
          bars: ['L2_LADDER', '顺着条形码爬上楼', 'ladder']
        }),
        T('groundDrop', 'sidewalk', R(40, 310, 460, 128), ['balcony_key'], {
          balcony_key: ['L2_KEY_FETCH', '直接把钥匙剪下来', 'keyFetch']
        })
      ],
      solutions: ['L2_CLOUD', 'L2_LADDER', 'L2_KEY_FETCH'],
      solutionSources: { L2_CLOUD: 'steam', L2_LADDER: 'barcode', L2_KEY_FETCH: 'balcony_key' },
      hintText: '脚下差弹力，墙上差梯子——或者干脆别上二楼了。',
      deepHint: '热茶白烟贴墙脚变云蹦床；条形码贴砖墙变梯子；也可以直接把二楼阳台的钥匙剪下来贴到地上！'
    },
    {
      id: 3, title: '这关没有路', objective: '带小人走到旗帜旁', theme: 'dusk', parCuts: 1,
      groundY: 366, startX: 74, startY: 366, blockX: 330, goalX: 732, goalY: 366,
      props: {
        leftBank: R(20, 366, 332, 146), chasm: R(352, 366, 286, 146), rightBank: R(638, 366, 302, 146),
        sign: R(122, 228, 172, 76), flag: R(720, 258, 54, 108), titlePaper: HUD.titlePaper, hintPaper: HUD.hintPaper
      },
      sources: [
        S('title', 'title_strip', HUD.titlePaper, '关卡标题栏', 'titleAtOrigin', true),
        S('note', 'hint_note', HUD.hintPaper, '白色提示纸', 'hintVisibleAtOrigin', true),
        S('sign_board', 'sign_board', R(122, 228, 172, 76), '施工绕行木牌')
      ],
      targets: [
        T('gap', 'chasm', R(360, 330, 270, 108), ['title_strip', 'hint_note', 'sign_board'], {
          title_strip: ['L3_TITLE', '拆下标题栏当桥', 'titleBridge'],
          hint_note: ['L3_NOTE', '拿提示单铺桥', 'noteBridge'],
          sign_board: ['L3_SIGN_BRIDGE', '把施工牌放大当桥板', 'signBridge']
        })
      ],
      solutions: ['L3_TITLE', 'L3_NOTE', 'L3_SIGN_BRIDGE'],
      solutionSources: { L3_TITLE: 'title', L3_NOTE: 'note', L3_SIGN_BRIDGE: 'sign_board' },
      hintText: '这关真的没桥，自己找块够长的板子吧。',
      deepHint: '页眉标题栏、白色提示纸本身都能直接架桥；或者剪下「施工 绕行」木牌按 (S) 放大后铺上峡谷！'
    },
    {
      id: 4, title: '下雨不带伞', objective: '避开暴雨去候车亭', theme: 'rain', parCuts: 1,
      groundY: 396, startX: 74, startY: 396, blockX: 296, goalX: 736, goalY: 396,
      props: {
        poster: R(58, 104, 128, 152), flowerbed: R(164, 294, 134, 102),
        rainZone: R(340, 80, 300, 316), shelter: R(674, 212, 194, 184)
      },
      sources: [
        S('mushroom', 'umbrella_cap', R(188, 250, 86, 54), '红点蘑菇伞盖'),
        S('sun', 'sun_disc', R(108, 134, 58, 58), '海报里的太阳'),
        S('shelter_roof', 'canopy_roof', R(680, 214, 184, 34), '候车亭顶棚')
      ],
      targets: [
        T('walkerHead', 'walker_top', R(260, 318, 84, 88), ['umbrella_cap'], {
          umbrella_cap: ['L4_MUSHROOM', '举着蘑菇当雨伞', 'mushroomUmbrella']
        }),
        T('rainCloud', 'storm', R(356, 78, 274, 114), ['sun_disc'], {
          sun_disc: ['L4_SUN', '贴太阳晒散雨云', 'sunClear']
        }),
        T('rainCanopy', 'rain_cover', R(336, 176, 336, 224), ['canopy_roof'], {
          canopy_roof: ['L4_CANOPY', '把候车亭顶棚延展成雨廊', 'rainCanopy']
        })
      ],
      solutions: ['L4_MUSHROOM', 'L4_SUN', 'L4_CANOPY'],
      solutionSources: { L4_MUSHROOM: 'mushroom', L4_SUN: 'sun', L4_CANOPY: 'shelter_roof' },
      hintText: '要么打伞、要么放晴，或者把避雨棚延伸过来。',
      deepHint: '蘑菇伞盖贴小人头顶挡雨；海报太阳贴乌云放晴；也可以剪下右侧候车亭顶棚贴到雨区半空搭成雨廊！'
    },
    {
      id: 5, title: '睡大觉的橘猫', objective: '请路中央的橘猫挪个窝', theme: 'day', parCuts: 1,
      groundY: 404, startX: 74, startY: 404, blockX: 358, goalX: 738, goalY: 404,
      props: {
        fishSign: R(52, 118, 134, 74), windowSill: R(218, 154, 100, 92),
        bowl: R(134, 372, 80, 32), cat: R(412, 268, 204, 136), gate: R(674, 216, 174, 188)
      },
      sources: [
        S('fish', 'fish_item', R(62, 128, 114, 54), '木雕烤鱼招牌'),
        S('clock', 'alarm_item', R(238, 166, 60, 62), '双铃红闹钟'),
        S('cat_box', 'cat_box', R(38, 330, 74, 72), '空快递纸箱')
      ],
      targets: [
        T('catBowl', 'bowl', R(112, 332, 124, 78), ['fish_item'], {
          fish_item: ['L5_FISH', '把招牌鱼盛进猫碗', 'feedCat']
        }),
        T('catEar', 'sleeping_cat', R(398, 250, 232, 156), ['alarm_item'], {
          alarm_item: ['L5_ALARM', '用闹钟吵醒橘猫', 'wakeCat']
        }),
        T('boxRoof', 'gate_roof', R(650, 96, 224, 130), ['cat_box'], {
          cat_box: ['L5_CAT_BOX', '摆个纸箱诱猫入箱', 'catBox']
        }),
        T('boxLeft', 'left_walk', R(210, 300, 160, 110), ['cat_box'], {
          cat_box: ['L5_CAT_BOX', '摆个纸箱诱猫入箱', 'catBox']
        })
      ],
      solutions: ['L5_FISH', 'L5_ALARM', 'L5_CAT_BOX'],
      solutionSources: { L5_FISH: 'fish', L5_ALARM: 'clock', L5_CAT_BOX: 'cat_box' },
      hintText: '请猫让路有三法：美食诱惑、响声惊醒，或利用猫的纸箱天性。',
      deepHint: '烤鱼贴进猫碗；闹钟贴猫耳边；或者剪下左下角空快递纸箱贴到高墙顶或左侧地面诱猫进箱！'
    },
    {
      id: 6, title: '方向反了！', objective: '通过逆行的行李传送带', theme: 'workshop', parCuts: 1,
      groundY: 408, startX: 74, startY: 408, blockX: 298, goalX: 738, goalY: 408,
      props: {
        signBoard: R(54, 108, 186, 74), desk: R(72, 240, 200, 168),
        belt: R(334, 344, 316, 64), exitDoor: R(694, 224, 156, 184)
      },
      sources: [
        S('arrows', 'arrow_strip', R(64, 118, 166, 54), '向左箭头牌'),
        S('pause', 'pause_icon', R(180, 246, 56, 44), '暂停键 ❚❚'),
        S('eject', 'eject_icon', R(240, 244, 42, 46), '弹出键 ⏏')
      ],
      targets: [
        T('conveyor', 'belt', R(324, 314, 336, 102), ['arrow_strip', 'pause_icon'], {
          arrow_strip: ['L6_REVERSE', '翻转箭头逆转传送带', 'reverseBelt'],
          pause_icon: ['L6_PAUSE', '用暂停键定住传送带', 'pauseBelt']
        }),
        T('launchPad', 'left_belt', R(232, 304, 166, 112), ['eject_icon'], {
          eject_icon: ['L6_EJECT_LAUNCH', '用弹出键 ⏏ 弹射过带', 'ejectLaunch']
        })
      ],
      solutions: ['L6_REVERSE', 'L6_PAUSE', 'L6_EJECT_LAUNCH'],
      solutionSources: { L6_REVERSE: 'arrows', L6_PAUSE: 'pause', L6_EJECT_LAUNCH: 'eject' },
      hintText: '传送带往回跑：让它调头、停下，或者干脆从上面弹射飞过去。',
      deepHint: '箭头牌翻转(F)贴传送带；暂停键 ❚❚ 贴传送带；也可以剪下磁带机最右侧的「⏏」弹出键贴到传送带前弹射！'
    },
    {
      id: 7, title: '美术馆的夜', objective: '穿过展厅中央的高墙', theme: 'gallery', parCuts: 1,
      groundY: 412, startX: 74, startY: 412, blockX: 396, goalX: 736, goalY: 412,
      props: {
        frame1: R(56, 122, 136, 98), frame2: R(224, 156, 104, 104),
        wall: R(444, 88, 86, 324), goalPedestal: R(696, 250, 160, 162)
      },
      sources: [
        S('sideways_door', 'door_art', R(66, 132, 116, 78), '《90°的门》'),
        S('black_hole', 'hole_art', R(234, 166, 84, 84), '《圆洞》'),
        S('ghost_art', 'ghost_art', R(346, 122, 72, 76), '《幽灵》')
      ],
      targets: [
        T('wallCenter', 'gallery_wall', R(426, 250, 122, 168), ['door_art'], {
          door_art: ['L7_DOOR', '把歪门转正贴墙穿过', 'galleryDoor']
        }),
        T('wallTunnel', 'floor_base', R(358, 356, 224, 68), ['hole_art'], {
          hole_art: ['L7_HOLE', '贴个黑洞钻过墙底', 'portableHole']
        }),
        T('walkerGhost', 'walker_body', R(330, 316, 122, 102), ['ghost_art'], {
          ghost_art: ['L7_GHOST_PHASE', '披上《幽灵》画布穿墙', 'ghostPhase']
        })
      ],
      solutions: ['L7_DOOR', 'L7_HOLE', 'L7_GHOST_PHASE'],
      solutionSources: { L7_DOOR: 'sideways_door', L7_HOLE: 'black_hole', L7_GHOST_PHASE: 'ghost_art' },
      hintText: '三幅超现实画作都藏着穿墙术：一扇歪门、一个黑洞、一只小幽灵。',
      deepHint: '《90°的门》旋转(E)扶正贴墙；《圆洞》贴墙脚地面；或者剪下《幽灵》贴到小人身上直接穿墙！'
    },
    {
      id: 8, title: '撕裂的草稿纸', objective: '跨越撕裂的纸页抵达终点', theme: 'workshop', parCuts: 1,
      groundY: 376, startX: 78, startY: 376, blockX: 276, goalX: 732, goalY: 376,
      props: {
        leftIsland: R(20, 376, 300, 144), voidGap: R(320, 56, 322, 464), rightIsland: R(642, 376, 298, 144),
        trophy: R(714, 286, 56, 90), rulerPaper: HUD.rulerPaper
      },
      sources: [
        S('ruler', 'ruler_strip', HUD.rulerPaper, '页眉刻度尺', 'rulerAtOrigin', true),
        S('walker_self', 'walker_cutout', R(256, 326, 40, 56), '主角本尊', 'walkerAtOrigin', true),
        S('draft_note', 'draft_note', R(66, 134, 170, 96), '手写草稿便签')
      ],
      targets: [
        T('voidGap', 'torn_chasm', R(314, 332, 334, 114), ['ruler_strip', 'draft_note'], {
          ruler_strip: ['L8_RULER', '拆下页眉刻度尺架桥', 'rulerBridge'],
          draft_note: ['L8_PATCH_NOTE', '放大便签纸打补丁填平', 'patchNote']
        }),
        T('rightIsland', 'goal_bank', R(644, 240, 290, 200), ['walker_cutout'], {
          walker_cutout: ['L8_TELEPORT', '把主角直接空投终点', 'walkerDrop']
        })
      ],
      solutions: ['L8_RULER', 'L8_TELEPORT', 'L8_PATCH_NOTE'],
      solutionSources: { L8_RULER: 'ruler', L8_TELEPORT: 'walker_self', L8_PATCH_NOTE: 'draft_note' },
      hintText: '纸撕成两半了：借页眉刻度尺、打个大补丁，或直接把自己空投过去。',
      deepHint: '剪下页眉刻度尺架桥；或框选小人本尊空投右岸；也可以剪下左侧手写便签按 (S) 放大后贴在裂缝上打补丁！'
    },
    {
      id: 9, title: '尺码不对', objective: '穿越巨型铜门进入秘密花园', theme: 'day', parCuts: 1,
      groundY: 408, startX: 76, startY: 408, blockX: 430, goalX: 734, goalY: 408,
      props: {
        shelf: R(52, 132, 214, 188), giantWall: R(472, 126, 112, 282), garden: R(664, 210, 224, 198)
      },
      sources: [
        S('mini_key', 'mini_key', R(84, 172, 46, 36), '袖珍铜钥匙'),
        S('mini_plane', 'mini_plane', R(176, 170, 56, 40), '迷你纸飞机'),
        S('walker_mini', 'walker_mini', R(416, 362, 28, 46), '主角本尊', 'walkerAtOrigin', true)
      ],
      targets: [
        T('giantLock', 'giant_lock', R(468, 224, 124, 176), ['mini_key'], {
          mini_key: ['L9_GIANT_KEY', '放大袖珍钥匙开巨锁', 'giantKey']
        }),
        T('airRoute', 'sky_lane', R(240, 74, 420, 300), ['mini_plane'], {
          mini_plane: ['L9_GIANT_PLANE', '放大纸飞机飞跃高墙', 'giantPlane']
        }),
        T('mouseDoor', 'tiny_arch', R(416, 318, 176, 98), ['walker_mini'], {
          walker_mini: ['L9_MINI_DOOR', '缩小主角钻过门底小洞', 'miniDoor']
        })
      ],
      solutions: ['L9_GIANT_KEY', 'L9_GIANT_PLANE', 'L9_MINI_DOOR'],
      solutionSources: { L9_GIANT_KEY: 'mini_key', L9_GIANT_PLANE: 'mini_plane', L9_MINI_DOOR: 'walker_mini' },
      hintText: '大小不对？不仅可以把小道具放大，也能把主角自己缩小。',
      deepHint: '袖珍钥匙/纸飞机按 (S) 放大开锁或飞跃；也可以剪下小人本尊按 (S) 缩小成「小」，从铜门底下的迷你小门钻过去！'
    },
    {
      id: 10, title: '字面意思', objective: '改写告示通过铁栅栏门', theme: 'dusk', parCuts: 1,
      groundY: 408, startX: 74, startY: 408, blockX: 410, goalX: 734, goalY: 408,
      props: {
        shop: R(46, 104, 258, 236), gate: R(456, 132, 100, 276), plaza: R(660, 210, 224, 198)
      },
      sources: [
        S('char_open', 'word_open', R(74, 136, 70, 70), '活字「开」'),
        S('char_fly', 'word_fly', R(194, 136, 70, 70), '活字「飞」'),
        S('char_none', 'word_none', R(134, 266, 70, 70), '活字「无」')
      ],
      targets: [
        T('closedSign', 'closed_sign', R(438, 124, 140, 126), ['word_open'], {
          word_open: ['L10_OPEN_CHAR', '把「关」改写为「开」', 'wordOpen']
        }),
        T('stopSign', 'stop_sign', R(350, 260, 224, 150), ['word_fly'], {
          word_fly: ['L10_FLY_CHAR', '贴「飞」字长出纸翅膀', 'wordFly']
        }),
        T('ironGate', 'gate_bars', R(442, 200, 128, 206), ['word_none'], {
          word_none: ['L10_NONE_CHAR', '贴「无」字让铁门消失', 'wordNone']
        })
      ],
      solutions: ['L10_OPEN_CHAR', 'L10_FLY_CHAR', 'L10_NONE_CHAR'],
      solutionSources: { L10_OPEN_CHAR: 'char_open', L10_FLY_CHAR: 'char_fly', L10_NONE_CHAR: 'char_none' },
      hintText: '印刷店里的三个大字，各有各的改写现实之力。',
      deepHint: '「开」贴门顶「关」字；「飞」贴「止步」牌或小人；或者把下方活字「无」直接贴到铁栅栏门上抹除铁门！'
    },
    {
      id: 11, title: '停电的暗巷', objective: '点亮漆黑的走廊抵达对面', theme: 'night', parCuts: 1,
      groundY: 408, startX: 74, startY: 408, blockX: 304, goalX: 734, goalY: 408,
      props: {
        cafe: R(42, 96, 234, 312), alley: R(340, 82, 304, 326), powerBox: R(348, 244, 54, 70), exitCafe: R(674, 212, 194, 196)
      },
      sources: [
        S('firefly_jar', 'fireflies', R(74, 242, 68, 76), '萤火虫玻璃罐'),
        S('bolt_sign', 'power_bolt', R(178, 132, 66, 74), '闪电警示贴纸'),
        S('warm_window', 'warm_window', R(64, 128, 86, 86), '发光咖啡馆窗户')
      ],
      targets: [
        T('darkAlley', 'dark_zone', R(340, 110, 304, 290), ['fireflies', 'warm_window'], {
          fireflies: ['L11_FIREFLIES', '放飞萤火虫照亮暗巷', 'fireflies'],
          warm_window: ['L11_WINDOW_LIGHT', '借咖啡馆暖窗照亮暗巷', 'windowLight']
        }),
        T('powerBox', 'power_box', R(324, 210, 112, 136), ['power_bolt'], {
          power_bolt: ['L11_POWER_BOLT', '贴闪电标志恢复供电', 'powerBolt']
        })
      ],
      solutions: ['L11_FIREFLIES', 'L11_POWER_BOLT', 'L11_WINDOW_LIGHT'],
      solutionSources: { L11_FIREFLIES: 'firefly_jar', L11_POWER_BOLT: 'bolt_sign', L11_WINDOW_LIGHT: 'warm_window' },
      hintText: '照亮暗巷有三种光：萤火、电力，或者干脆开一扇窗。',
      deepHint: '萤火虫罐贴进暗巷；闪电贴纸贴进「0% 配电箱」；也可以剪下咖啡馆的发光暖窗贴到暗巷墙上透光！'
    },
    {
      id: 12, title: '剪贴板之外', objective: '跨越无尽星河抵达终点拱门', theme: 'starlight', parCuts: 1,
      groundY: 382, startX: 76, startY: 382, blockX: 214, goalX: 786, goalY: 382,
      props: {
        leftIsland: R(20, 382, 236, 138), starVoid: R(256, 56, 428, 464), rightIsland: R(684, 382, 256, 138), goalArch: R(730, 240, 112, 142)
      },
      sources: [
        S('washi_tape', 'washi_tape', R(66, 268, 72, 54), '金箔和纸胶带'),
        S('goal_arch', 'goal_arch', R(730, 240, 112, 142), '终点凯旋门', 'goalAtOrigin', true),
        S('title12', 'title12_strip', HUD.titlePaper, '终幕标题栏', 'titleAtOrigin', true)
      ],
      targets: [
        T('starVoid', 'star_void', R(240, 314, 460, 128), ['washi_tape', 'title12_strip'], {
          washi_tape: ['L12_TAPE_WORLD', '放大和纸胶带粘合世界', 'tapeWorld'],
          title12_strip: ['L12_TITLE_BRIDGE', '拆下终幕标题栏跨越星河', 'title12Bridge']
        }),
        T('leftLanding', 'left_island', R(30, 210, 236, 200), ['goal_arch'], {
          goal_arch: ['L12_BRING_GOAL', '干脆把终点搬到脚边', 'bringGoal']
        })
      ],
      solutions: ['L12_TAPE_WORLD', 'L12_BRING_GOAL', 'L12_TITLE_BRIDGE'],
      solutionSources: { L12_TAPE_WORLD: 'washi_tape', L12_BRING_GOAL: 'goal_arch', L12_TITLE_BRIDGE: 'title12' },
      hintText: '星河太宽：放大胶带、把终点搬过来，或再次向页眉借桥。',
      deepHint: '金箔胶带放大(S)粘合星河；框选右岸终点凯旋门贴到左岸脚边；也可以拆下页眉「12 剪贴板之外」标题栏架桥！'
    }
  ];

  const INK = {
    paper: '#F7EFE0', paperWarm: '#EFE2C6', paperShadow: '#DACBA9',
    grid: 'rgba(78,58,36,0.055)', grain: 'rgba(78,58,36,0.10)',
    outline: '#22211B', outlineSoft: '#4A4336',
    header: '#EAE2CE', headerBorder: '#7B725B', white: '#FFFDF8',
    teal: '#29756E', tealLight: '#469F95', tealDark: '#1A4E4A',
    apple: '#C64739', appleLight: '#E76B5C', appleDark: '#8D2C23',
    ochre: '#DBA436', ochreLight: '#F2C964', ochreDark: '#A1741B',
    clay: '#C06E4D', clayLight: '#DA8F6F', clayDark: '#8A482F',
    slate: '#455963', slateLight: '#68808C', slateDark: '#2C3B43',
    night: '#203042', nightDeep: '#15212F',
    mat: '#1F4238', matLine: 'rgba(212,232,210,0.15)',
    gold: '#E4B547', goldBright: '#FFE28A',
    cat: '#E28842', catDark: '#B15C22',
    sticker: {
      stroke: '#FFFDF8', width: 4, shadowColor: 'rgba(34,26,18,0.28)',
      shadowBlur: 8, shadowOffsetX: 2, shadowOffsetY: 4
    },
    selection: { under: '#FFFDF8', ink: '#22211B', dash: [6, 4], width: 2 }
  };

  const SOLUTION_NAMES = {
    L1_CROSSWALK: '借斑马条纹画斑马线', L1_APPLE_LIGHT: '用苹果冒充红灯', L1_TRUNK_BRIDGE: '放倒树干架过街天桥',
    L2_CLOUD: '踩白烟蹦上阳台', L2_LADDER: '顺着条形码爬上楼', L2_KEY_FETCH: '直接把钥匙剪下来',
    L3_TITLE: '拆下标题栏当桥', L3_NOTE: '拿提示单铺桥', L3_SIGN_BRIDGE: '把施工牌放大当桥板',
    L4_MUSHROOM: '举着蘑菇当雨伞', L4_SUN: '贴太阳晒散雨云', L4_CANOPY: '把候车亭顶棚延展成雨廊',
    L5_FISH: '把招牌鱼盛进猫碗', L5_ALARM: '用闹钟吵醒橘猫', L5_CAT_BOX: '摆个纸箱诱猫入箱',
    L6_REVERSE: '翻转箭头逆转传送带', L6_PAUSE: '用暂停键定住传送带', L6_EJECT_LAUNCH: '用弹出键 ⏏ 弹射过带',
    L7_DOOR: '把歪门转正贴墙穿过', L7_HOLE: '贴个黑洞钻过墙底', L7_GHOST_PHASE: '披上《幽灵》画布穿墙',
    L8_RULER: '拆下页眉刻度尺架桥', L8_TELEPORT: '把主角直接空投终点', L8_PATCH_NOTE: '放大便签纸打补丁填平',
    L9_GIANT_KEY: '放大袖珍钥匙开巨锁', L9_GIANT_PLANE: '放大纸飞机飞跃高墙', L9_MINI_DOOR: '缩小主角钻过门底小洞',
    L10_OPEN_CHAR: '把「关」改写为「开」', L10_FLY_CHAR: '贴「飞」字长出纸翅膀', L10_NONE_CHAR: '贴「无」字让铁门消失',
    L11_FIREFLIES: '放飞萤火虫照亮暗巷', L11_POWER_BOLT: '贴闪电标志恢复供电', L11_WINDOW_LIGHT: '借咖啡馆暖窗照亮暗巷',
    L12_TAPE_WORLD: '放大和纸胶带粘合世界', L12_BRING_GOAL: '干脆把终点搬到脚边', L12_TITLE_BRIDGE: '拆下终幕标题栏跨越星河'
  };

  const ACHIEVEMENTS = [
    { id: 'COLLAGE', name: '乱贴艺术家', desc: '单幕内贴出 8 张以上贴纸' },
    { id: 'TRANSFORM', name: '镜面戏法', desc: '使用旋转或翻转改变纸片方向' },
    { id: 'SCALER', name: '尺度大师', desc: '使用缩放改变纸片大小' },
    { id: 'CAT_HEAVY', name: '撸猫失败', desc: '在第五幕试图剪下橘猫本尊' },
    { id: 'CLONE', name: '分身术', desc: '在非空投/缩放幕试图剪下主角' },
    { id: 'WORD_PLAY', name: '造字奇才', desc: '在第十幕用活字贴纸改写现实' },
    { id: 'META_THIEF', name: '搬空规则', desc: '触发任意打破第四面墙的解法' },
    { id: 'ALL_CLEAR', name: '现实总编辑', desc: '集齐全部 36 种官方解法' },
    { id: 'SPEED_CUT', name: '快刀手', desc: '12 秒内一剪通关任意一幕' },
    { id: 'NO_HINT_MASTER', name: '直觉派编辑', desc: '零提示完成 5 种不同解法' },
    { id: 'DUAL_SLOT', name: '左右开弓', desc: '同时在双格剪贴板装满两张纸片' },
    { id: 'COLLAGE_STUDIO', name: '手账排版师', desc: '导出一次作品集或自由拼贴海报' }
  ];

  const CHALLENGES = [
    { id: 'C1_OVERPASS', levelIdx: 0, acceptSolutions: ['L1_TRUNK_BRIDGE'], maxCuts: 3 },
    { id: 'C2_SHORTCUT', levelIdx: 1, acceptSolutions: ['L2_KEY_FETCH'], maxCuts: 1 },
    { id: 'C3_FOURTH_WALL', levelIdx: 2, acceptSolutions: ['L3_TITLE', 'L3_NOTE'], maxCuts: 3 },
    { id: 'C4_CAT_TRAP', levelIdx: 4, acceptSolutions: ['L5_CAT_BOX'], maxCuts: 2 },
    { id: 'C5_MINI_HERO', levelIdx: 8, acceptSolutions: ['L9_MINI_DOOR'], maxCuts: 2 },
    { id: 'C6_WORLD_MEND', levelIdx: 11, acceptSolutions: ['L12_TAPE_WORLD'], maxCuts: 2 }
  ];

  return {
    R, S, T, HUD, LEVELS, INK,
    SCALES, SCALE_LABELS, SCALE_CYCLE,
    SOLUTION_NAMES, ACHIEVEMENTS, CHALLENGES
  };
});
