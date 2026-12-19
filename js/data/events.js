/* ==========================================================================
   「里德尔手记」全学年动态线索 & 「学期时钟」逐月事件与安静月份随机事件池
   ========================================================================== */

export const NOTEBOOK_CLUES = [
  {
    id: 'clue_first_step',
    title: '九月一日：五年级开局',
    checkDone: (flags) => Boolean(flags.studied_once && flags.met_slughorn),
    text: '将「O.W.L.s 备考课表」放入「研习」稳固学业，再把「鼻涕虫请柬」放入「周旋」结识斯拉格霍恩教授。完成其中任意一项后，夜晚的城堡便会向你敞开。',
  },
  {
    id: 'clue_patrol',
    title: '午夜走廊的通行证',
    checkVisible: (flags) => Boolean(flags.studied_once || flags.met_slughorn),
    checkDone: (flags) => Boolean(flags.patrolled_castle),
    text: '「夜游」已经解锁。将「斯莱特林级长徽章」放入「夜游」，趁夜间巡逻的机会摸清禁书区、古老家谱档案与禁林边缘的动向。',
  },
  {
    id: 'clue_synthesis',
    title: '破译禁书与高阶黑魔法：灵魂手稿',
    checkVisible: (flags) => Boolean(flags.patrolled_castle || flags.studied_once),
    checkDone: (flags) => Boolean(flags.has_soul_treatise),
    text: '潜入「禁书区入口」或霍格莫德暗巷，以随机顺序偷借限时 1 个月的禁书（《尖端黑魔法揭秘》《魔法最邪恶》《强力药剂》《巫师的十四行诗》），在归还前放入「研习」抄出「禁书残页」。同时将两份「进阶魔咒心得」整合为三阶「高阶黑魔法学识」，再与残页对照研究即可整理出「禁忌灵魂手稿」（也可通过三槽方式补全研究）。',
  },
  {
    id: 'clue_horcrux',
    title: '炉火旁的试探：魂器',
    checkVisible: (flags) => Boolean(flags.has_soul_treatise),
    checkDone: (flags) => Boolean(flags.learned_horcrux),
    text: '不要凭残缺手稿贸然施法。带着「禁忌灵魂手稿」去「周旋」霍拉斯·斯拉格霍恩套出“魂器”这个词；在第三槽加放「完美伪装」「禁林稀有材料」或「模范生声望」可避免引起怀疑。',
  },
  {
    id: 'clue_lineage',
    title: '“里德尔”的来历与 1942 日记本',
    checkVisible: (flags) => Boolean(flags.patrolled_castle),
    checkDone: (flags) => Boolean(flags.lineage_revealed),
    text: '在「研习」中对照「古老家谱档案」与「孤儿院的旧记忆」，查清生父姓氏的真相，并取出那本空白的「黑色皮面日记本」。',
  },
  {
    id: 'clue_chamber_find',
    title: '蛇语线索与斯莱特林密室',
    checkVisible: (flags) => Boolean(flags.lineage_revealed || flags.patrolled_castle),
    checkDone: (flags) => Boolean(flags.opened_chamber),
    text: '带着「蛇佬腔低语」投入「夜游」倾听石壁回响，再带着「继承人的回响」锁定「二楼女生盥洗室」，最后在「仪式」中开启斯莱特林密室。',
  },
  {
    id: 'clue_forest_hagrid',
    title: '禁林暗影与替罪羊',
    checkVisible: (flags) => Boolean(flags.patrolled_castle || flags.opened_chamber),
    checkDone: (flags, state) =>
      Boolean(
        flags.has_aragog_evidence ||
          flags.won_special_award ||
          (state && typeof state.hasCardAnywhere === 'function' && state.hasCardAnywhere('aragog_evidence'))
      ),
    text: '先夜探「禁林边缘」发现「鲁伯·海格」的行踪与稀有材料，再将「鲁伯·海格」放入「夜游」悄悄跟踪他，取得他私养八眼巨蛛的证据「阿辣哥的秘密」。',
  },
  {
    id: 'clue_dippet_award',
    title: '在迪佩特校长面前洗清嫌疑',
    checkVisible: (flags) => Boolean(flags.chamber_night_done),
    checkDone: (flags) => Boolean(flags.won_special_award),
    text: '密室袭击引发了「停课危机」。将「阿曼多·迪佩特校长」与「阿辣哥的秘密」放入「周旋」（可在第三槽补充佐证或掩护）将罪名推给海格，化解危机并获颁「校特殊贡献奖」。',
  },
  {
    id: 'clue_horcrux_diary_final',
    title: '主线终局：第一次分裂灵魂',
    checkVisible: (flags) => Boolean(flags.learned_horcrux && (flags.opened_chamber || flags.chamber_night_done)),
    checkDone: () => false,
    text: '集齐「魂器真相」「黑色皮面日记本」与「密室的亡魂」放入「仪式」即可施法；建议在第四槽放入「禁忌灵魂手稿」或「高阶黑魔法学识」稳定咒语，否则缺少锚定强行分裂灵魂极易引发反噬。',
  },
  {
    id: 'clue_gaunt_branch',
    title: '隐藏延伸：1943 夏·小汉格顿',
    checkVisible: (flags) => Boolean(flags.lineage_revealed),
    checkDone: (flags) => Boolean(flags.seized_gaunt_ring),
    text: '带着「姓氏的污点」前往「霍格莫德村」查明「冈特血脉真相」。初夏收到「离校特快车票」后，携真相投入「夜游」前往小汉格顿夺取黑石金戒。',
  },
];

/**
 * 无特殊主线事件的月份随机触发的校园事件/负面状况池
 */
export const QUIET_MONTH_INCIDENTS = [
  {
    id: 'inc_exposed_trace',
    title: '石缝间的残留痕迹',
    text: '打扫走廊时，管理员注意到你曾停留过的门廊石缝间残留着焦痕与阴冷的黑魔法气息。你多了一处急需清理的「暴露的痕迹」。',
    cardId: 'exposed_trace',
    tone: 'warn',
  },
  {
    id: 'inc_corridor_rumor',
    title: '走廊暗处的低声议论',
    text: '几名高年级学生私下议论你与斯莱特林同学在宵禁后的隐秘聚会。一阵「流言蜚语」开始在城堡里传开。',
    cardId: 'corridor_rumor',
    tone: 'warn',
  },
  {
    id: 'inc_night_curfew',
    title: '城堡宵禁临时收紧',
    text: '管理员发现几处铁栅锁扣有轻微撬动痕迹，随即加强了夜间巡逻。「深夜宵禁」让夜晚的走廊不再松懈。',
    cardId: 'night_curfew',
    tone: 'warn',
  },
  {
    id: 'inc_suspicion',
    title: '教工桌上的几句试探',
    text: '有位教授在早餐时随口问起你近来深夜离开寝室的去向。尽管你回答得体，桌角还是留下了「一丝疑云」。',
    cardId: 'suspicion_card',
    tone: 'warn',
  },
  {
    id: 'inc_mental_fatigue',
    title: '连夜研究后的倦意',
    text: '白天维持无可挑剔的模范生形象，夜里又反复翻看晦涩的旧书，连日紧绷留下了挥之不去的「精神疲惫」。',
    cardId: 'mental_fatigue',
    tone: 'default',
  },
];

/**
 * 学期时钟逐月推进事件（1942年10月 → 1943年7月）
 * 标注 isQuietMonth: true 的月份在推进时会从 QUIET_MONTH_INCIDENTS 中随机抽取一项负面事件。
 */
export const INITIAL_TERM_LABEL_EN = 'September 1942 · The New Term';

export const TERM_EVENTS = [
  {
    id: 'term_1942_10',
    termLabel: '1942年10月 · 黑湖秋雨',
    termLabelEn: 'October 1942 · Black Lake Rain',
    title: '十月冷雨与校长留意',
    text: '十月的冷雨敲打着地窖拱窗。教工桌上提到你条理清晰的变形术论文，阿曼多·迪佩特校长在长桌尽头朝你微微点头。',
    produce: [{ cardId: 'class_notes' }, { cardId: 'dippet', onlyIfMissing: true }],
  },
  {
    id: 'term_1942_11',
    termLabel: '1942年11月 · 霍格莫德初雪',
    termLabelEn: 'November 1942 · First Snow at Hogsmeade',
    title: '初雪降临与霍格莫德周末',
    text: '第一场雪覆盖了城堡尖塔。五年级学生获准凭签字表前往「霍格莫德村」——猪头酒吧昏暗角落里的旧闻，或许藏着血脉的线索。',
    produce: [{ cardId: 'hogsmeade', onlyIfMissing: true }, { cardId: 'model_reputation' }],
  },
  {
    id: 'term_1942_12',
    termLabel: '1942年12月 · 圣诞假期',
    termLabelEn: 'December 1942 · Christmas Holidays',
    title: '圣诞留校的空旷走廊',
    text: '大多数学生乘霍格沃茨特快回家过节，你仍像往年一样申请留校。人烟稀少的城堡反而让每一次夜间行动更容易留下动静。',
    isQuietMonth: true,
    produce: [],
  },
  {
    id: 'term_1943_01',
    termLabel: '1943年1月 · 深冬寒雾',
    termLabelEn: 'January 1943 · Midwinter Mist',
    title: '一九四三年的深冬大雪',
    text: '新年暴雪封住了高地山谷。漫长阴沉的冬日里，教授与学生们的注意力都集中在城堡内部的细微动静上。',
    isQuietMonth: true,
    produce: [],
  },
  {
    id: 'term_1943_02',
    termLabel: '1943年2月 · 禁林异动',
    termLabelEn: 'February 1943 · Whispers in the Forest',
    title: '二月夜雾与禁林蛛群',
    text: '寒冬未退，走廊墙角偶尔能见到蜘蛛成群结队逃向窗外；「禁林边缘」近来夜里也传出笨重的脚步声与奇异的咔哒声。',
    produce: [{ cardId: 'forbidden_forest', onlyIfMissing: true }],
  },
  {
    id: 'term_1943_03',
    termLabel: '1943年3月 · 早春异响',
    termLabelEn: 'March 1943 · Echoes in the Walls',
    title: '石壁深处的低鸣',
    text: '三月融雪浸透了走廊石砖。每逢午夜巡逻经过二楼，水管深处总会传来一阵隐约低鸣，城堡里的气氛随之紧绷。',
    isQuietMonth: true,
    produce: [],
  },
  {
    id: 'term_1943_04',
    termLabel: '1943年4月 · 考前冲刺',
    termLabelEn: 'April 1943 · Revision Before Exams',
    title: '复活节后的紧绷气氛',
    text: '礼堂与图书馆挤满了焦躁的五年级学生。在愈发密集的视线与巡查之间维持完美表象，需要格外谨慎。',
    isQuietMonth: true,
    produce: [],
  },
  {
    id: 'term_1943_05',
    termLabel: '1943年5月 · 五月雷雨',
    termLabelEn: 'May 1943 · Storms Over the Towers',
    title: '五月的暴雨与暗流',
    text: '五月的雷雨接连掠过城堡尖顶。距离学年结束与大考只剩最后几周，任何没能及时抹平的疏漏都可能在此时暴露。',
    isQuietMonth: true,
    produce: [],
  },
  {
    id: 'term_1943_06',
    termLabel: '1943年6月 · O.W.L.s 考试季',
    termLabelEn: 'June 1943 · O.W.L.s Examinations',
    title: '礼堂迎来 O.W.L.s 统考',
    text: '巫师考试管理局的考官乘马车抵达城堡。将「O.W.L.s 统考」放入「研习」应考，用无可挑剔的成绩稳固你的立场。',
    produce: [{ cardId: 'owls_exam', onlyIfMissing: true }],
  },
  {
    id: 'term_1943_07',
    termLabel: '1943年7月 · 盛夏离校',
    termLabelEn: 'July 1943 · The Hogwarts Express',
    title: '霍格沃茨特快的汽笛将鸣',
    text: '五年级学年步入尾声，「离校特快车票」已放在床头柜上。在重返麻瓜世界之前，你必须为自己的灵魂与血脉做出最终决定。',
    produce: [{ cardId: 'summer_departure', onlyIfMissing: true }],
  },
];

/**
 * 将中文学年阶段标签映射为顶栏展示用的英文花体文案（兼容旧存档文案）
 */
export function getTermLabelEn(zhLabel) {
  if (!zhLabel) return INITIAL_TERM_LABEL_EN;
  const hit = TERM_EVENTS.find((ev) => ev.termLabel === zhLabel);
  if (hit && hit.termLabelEn) return hit.termLabelEn;
  // 兼容旧版未迁移文案
  const legacyMap = {
    '1942年9月 · 新学年开始': INITIAL_TERM_LABEL_EN,
    '1942年9月 · 开学初启': INITIAL_TERM_LABEL_EN,
    '1942年12月 · 圣诞孤堡': 'December 1942 · Christmas Holidays',
    '1943年1月 · 新年寒雾': 'January 1943 · Midwinter Mist',
    '1943年3月 · 早春暗流': 'March 1943 · Echoes in the Walls',
    '1943年4月 · 备考冲刺': 'April 1943 · Revision Before Exams',
    '1943年5月 · 雷雨前夜': 'May 1943 · Storms Over the Towers',
    '1943年6月 · O.W.L.s 考季': 'June 1943 · O.W.L.s Examinations',
  };
  return legacyMap[zhLabel] || INITIAL_TERM_LABEL_EN;
}
