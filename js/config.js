/* ==========================================================================
   《汤姆·里德尔的日记》核心调参配置表（完整五年级 + 1943 夏延伸版）
   所有节奏、概率与警觉阈值均集中于此，方便试玩后直接微调平衡。
   ========================================================================== */

export const GAME_CONFIG = {
  // —— 霍格沃茨实木书桌画布与限域参数（1.6× 宏阔 3320×2110 雕花胡桃木书桌） ——
  WORLD_WIDTH: 3760,
  WORLD_HEIGHT: 2470,
  DESK_LEFT: 220,
  DESK_TOP: 180,
  DESK_WIDTH: 3320,
  DESK_HEIGHT: 2110,
  // 皮革桌垫可摆放卡牌的安全范围（严格留在胡桃木框之内）
  PLAY_MIN_X: 390,
  PLAY_MAX_X: 3370,
  PLAY_MIN_Y: 360,
  PLAY_MAX_Y: 2100,
  INITIAL_CENTER_X: 1880,
  INITIAL_CENTER_Y: 1235,
  GRID_STEP_X: 132,
  GRID_STEP_Y: 176,
  GRID_OFFSET_X: 60,
  GRID_OFFSET_Y: 60,
  MIN_ZOOM: 0.3,
  MAX_ZOOM: 1.45,
  CARD_REPULSION_RADIUS: 112,

  // —— 时间流速与存档 ——
  SPEED_MULTIPLIERS: [0, 1, 2, 3],
  AUTOSAVE_INTERVAL_SEC: 12,
  STORAGE_SAVE_KEY: 'riddle_diary_1942_save_v5',
  STORAGE_ENDINGS_KEY: 'riddle_diary_1942_endings_v1',

  // —— 核心玩法平衡调参（试玩调优重点区域） ——
  // 全局行动耗时倍率（0.75 更紧凑，1.0 约 18–25 分钟完整一局）
  ACTION_DURATION_SCALE: 1.0,

  // 「学期时钟」每月自动推进耗时（秒）—— 1942年9月起逐月推进至1943年7月
  TERM_CYCLE_SECONDS: 68,

  // 「邓布利多的凝视」单次巡查耗时（秒）—— 保持温和，提供充裕应对窗口
  DUMBLEDORE_WATCH_SECONDS: 45,

  // 邓布利多警觉上限（达到触发“半月眼镜后的审判”结局）
  DUMBLEDORE_MAX_ALERT: 5,

  // 潜入禁书区 / 禁林不带掩护时，产生「一丝疑云」的概率（0~1）
  RESTRICTED_SECTION_SUSPICION_CHANCE: 0.55,
  RESTRICTED_SECTION_COVERED_CHANCE: 0.12,
  FORBIDDEN_FOREST_SUSPICION_CHANCE: 0.45,
  FORBIDDEN_FOREST_COVERED_CHANCE: 0.1,

  // 临时状态卡默认持续时间（秒）
  REPUTATION_DECAY_SEC: 60,
  DECAY_SHORT_SEC: 95,
  DECAY_MEDIUM_SEC: 165,
  DECAY_LONG_SEC: 240,

  // —— 原著禁书（随机书堆抽选）与研习概率平衡参数 ——
  // 四册霍格沃茨原著禁书（每册限时 1 个月 = TERM_CYCLE_SECONDS，超期自动偷偷还回书架）
  // 研习成功则抄录「禁书残页」，失手则触发黑魔法反噬（「一丝疑云」或高危「暴露的痕迹」）
  RESTRICTED_BOOK_RATES: {
    // 《尖端黑魔法揭秘》：唯一详述魂器仪轨的禁书，残页率最高，但黑魔法反噬最烈
    book_darkest_art: { solo: 0.65, mind: 0.88, deep: 0.9, mastery: 0.96, parsel: 0.84 },
    // 《魔法最邪恶》：明确提及“魂器”之名的经典黑典，稳健均衡
    book_moste_evile: { solo: 0.55, mind: 0.8, deep: 0.84, mastery: 0.94, parsel: 0.76 },
    // 《强力药剂》：沾渍魔药禁典，魂器残页率偏低，搭配珍材或高阶造诣有加成
    book_potente_potions: { solo: 0.4, mind: 0.65, deep: 0.7, mastery: 0.84, parsel: 0.55 },
    // 《巫师的十四行诗》：诅咒诗集，独自强读最易中咒，以蛇佬腔压制韵律有奇效
    book_sonnets_sorcerer: { solo: 0.34, mind: 0.62, deep: 0.6, mastery: 0.78, parsel: 0.74 },
  },

  // —— 分级轻冷却（仿《密教模拟器》疲惫机制，设为 0 可一键关闭） ——
  // 人物卡使用后的「避嫌/休整」短冷却（秒）
  PERSON_COOLDOWN_SEC: 18,
  // 可反复探索的高收益地点（禁书区/禁林/霍格莫德）冷却（秒），核心特质与应急道具保持 0 CD
  REPEATABLE_LOCATION_COOLDOWN_SEC: 15,
};
