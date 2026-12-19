/* ==========================================================================
   完整五年级 + 1943 夏延伸线配方与多槽位动态规则库（克制叙事 · 3/4 槽位拓展版）
   设计准则：
   1. 同一行动中放入任意不同的合法卡牌组合，均匹配各自专属标题、协同标签与克制客观的叙事；
   2. 关键行动支持动态展开 3 槽乃至 4 槽，可选槽位留空（缺位）与填满将导致实质不同的结果；
   3. 杜绝“投入 A 产出 A”的无意义循环与不合理掉落（禁林产出海格线索与稀有材料，心得可升高阶学识）。
   ========================================================================== */

import { GAME_CONFIG } from '../config.js';
import { CARDS, RESTRICTED_BOOK_IDS } from './cards.js';

const isRestrictedBook = (card) => Boolean(card && RESTRICTED_BOOK_IDS.includes(card.id));
const pct = (val) => `${Math.round(val * 100)}%`;

/**
 * 动态槽位解析：支持 2 槽、3 槽与 4 槽渐进展开（部分可选槽位缺位亦可运转，但结果不同）
 */
export function getVerbSlots(verbId, placedDefs) {
  const c0 = placedDefs[0] || null;
  const c1 = placedDefs[1] || null;
  const c2 = placedDefs[2] || null;

  if (verbId === 'study') {
    const slots = [
      {
        index: 0,
        label: '研读对象',
        reqText: '课表 / 统考 / 原著禁书 / 学识 / 档案 / 稀有材料 / 疲惫',
        optional: false,
        accept: (card) =>
          [
            'owls_schedule',
            'owls_exam',
            'sharp_mind',
            'lineage_archive',
            'orphanage_memory',
            'dark_diary',
            'forbidden_reagent',
            'mental_fatigue',
          ].includes(card.id) ||
          isRestrictedBook(card) ||
          (card.aspects.arcana || 0) >= 1,
      },
    ];

    if (isRestrictedBook(c0)) {
      const reqByBook = {
        book_darkest_art: '高阶黑魔法学识 / 进阶魔咒心得 / 敏锐心智 / 蛇佬腔',
        book_moste_evile: '高阶黑魔法学识 / 进阶魔咒心得 / 敏锐心智 / 蛇佬腔',
        book_potente_potions: '高阶黑魔法学识 / 进阶魔咒心得 / 敏锐心智 / 蛇佬腔',
        book_sonnets_sorcerer: '蛇佬腔（克制诗咒） / 高阶黑魔法学识 / 敏锐心智 / 心得',
      };
      slots.push({
        index: 1,
        label: '破译助力',
        reqText: reqByBook[c0.id] || '高阶黑魔法学识 / 魔咒心得 / 敏锐心智 / 蛇佬腔',
        optional: true,
        accept: (card) =>
          ['arcane_mastery', 'deep_spellcraft', 'sharp_mind', 'parseltongue'].includes(card.id),
      });
      if (c1) {
        slots.push({
          index: 2,
          label: '复核催化（三槽）',
          reqText: '禁林稀有材料 / 敏锐心智 / 蛇佬腔（稳妥无痕破译）',
          optional: true,
          accept: (card) =>
            card.id !== c1.id &&
            ['forbidden_reagent', 'sharp_mind', 'parseltongue'].includes(card.id),
        });
      }
    } else if (c0 && c0.id === 'owls_exam') {
      slots.push({
        index: 1,
        label: '应考凭借',
        reqText: '高阶学识 / 备考课表 / 敏锐心智 / 进阶心得 / 课堂笔记',
        optional: true,
        accept: (card) =>
          ['arcane_mastery', 'owls_schedule', 'sharp_mind', 'class_notes', 'deep_spellcraft'].includes(
            card.id
          ),
      });
    } else if (c0 && c0.id === 'class_notes') {
      slots.push({
        index: 1,
        label: '对照整合',
        reqText: '另一份课堂笔记（升阶进阶心得）',
        optional: true,
        accept: (card) => card.id === 'class_notes',
      });
    } else if (c0 && c0.id === 'deep_spellcraft') {
      slots.push({
        index: 1,
        label: '升阶 / 合并研究',
        reqText: '另一份进阶心得（升三阶学识）/ 禁书残页（整理手稿）',
        optional: true,
        accept: (card) => card.id === 'deep_spellcraft' || card.id === 'forbidden_scroll',
      });
      if (c1 && c1.id === 'forbidden_scroll') {
        slots.push({
          index: 2,
          label: '补全研究（三槽）',
          reqText: '第二份禁书残页 / 敏锐心智 / 禁林稀有材料（缺位会致疲惫）',
          optional: true,
          accept: (card) =>
            ['forbidden_scroll', 'sharp_mind', 'forbidden_reagent'].includes(card.id),
        });
      }
    } else if (c0 && c0.id === 'arcane_mastery') {
      slots.push({
        index: 1,
        label: '高阶整合',
        reqText: '禁书残页（直接整合「禁忌灵魂手稿」）',
        optional: true,
        accept: (card) => card.id === 'forbidden_scroll',
      });
    } else if (c0 && c0.id === 'forbidden_scroll') {
      slots.push({
        index: 1,
        label: '对照整合',
        reqText: '高阶黑魔法学识 / 进阶魔咒心得 / 另一份禁书残页',
        optional: true,
        accept: (card) =>
          ['arcane_mastery', 'deep_spellcraft', 'forbidden_scroll'].includes(card.id),
      });
      if (c1 && c1.id === 'deep_spellcraft') {
        slots.push({
          index: 2,
          label: '补全研究（三槽）',
          reqText: '第二份禁书残页 / 敏锐心智 / 禁林稀有材料（缺位会致疲惫）',
          optional: true,
          accept: (card) =>
            ['forbidden_scroll', 'sharp_mind', 'forbidden_reagent'].includes(card.id),
        });
      }
    } else if (c0 && (c0.id === 'lineage_archive' || c0.id === 'orphanage_memory')) {
      slots.push({
        index: 1,
        label: '血脉比对',
        reqText: c0.id === 'lineage_archive' ? '孤儿院的旧记忆' : '古老家谱档案',
        optional: true,
        accept: (card) =>
          c0.id === 'lineage_archive'
            ? card.id === 'orphanage_memory'
            : card.id === 'lineage_archive',
      });
    } else if (c0 && c0.id === 'owls_schedule') {
      slots.push({
        index: 1,
        label: '专注研习',
        reqText: '敏锐心智（同步获模范生声望）',
        optional: true,
        accept: (card) => card.id === 'sharp_mind',
      });
    } else if (c0 && c0.id === 'forbidden_reagent') {
      slots.push({
        index: 1,
        label: '研究方式',
        reqText: '敏锐心智（提炼进阶魔咒心得）',
        optional: true,
        accept: (card) => card.id === 'sharp_mind',
      });
    } else if (c0 && c0.id === 'mental_fatigue') {
      slots.push({
        index: 1,
        label: '休整方式',
        reqText: '敏锐心智（平复疲惫并整理笔记）',
        optional: true,
        accept: (card) => card.id === 'sharp_mind',
      });
    }
    return slots;
  }

  if (verbId === 'converse') {
    const slots = [
      {
        index: 0,
        label: '交际对象 / 局势',
        reqText: '请柬 / 人物 / 疑云 / 痕迹 / 流言 / 宵禁 / 车票',
        optional: false,
        accept: (card) =>
          card.category === 'person' ||
          [
            'slug_invitation',
            'suspicion_card',
            'exposed_trace',
            'corridor_rumor',
            'night_curfew',
            'school_closure',
            'charming_mask',
            'prefect_badge',
            'model_reputation',
            'summer_departure',
          ].includes(card.id),
      },
    ];

    if (c0 && c0.id === 'school_closure') {
      slots.push({
        index: 1,
        label: '脱罪铁证 / 校长',
        reqText: '阿曼多·迪佩特校长 / 阿辣哥的秘密',
        optional: false,
        accept: (card) => ['dippet', 'aragog_evidence'].includes(card.id),
      });
    } else if (c0 && (c0.id === 'suspicion_card' || c0.id === 'exposed_trace')) {
      slots.push({
        index: 1,
        label: c0.id === 'exposed_trace' ? '清除方式' : '掩饰手段',
        reqText: '完美伪装 / 级长徽章 / 声望 / 成绩单 / 骑士团 / 特殊贡献奖',
        optional: false,
        accept: (card) => (card.aspects.charm || 0) >= 2 || card.id === 'knights_circle',
      });
    } else if (c0 && c0.id === 'corridor_rumor') {
      slots.push({
        index: 1,
        label: '平息手段',
        reqText: '完美伪装 / 级长徽章 / 声望 / 阿布拉克萨斯 / 骑士团 / 特殊贡献奖',
        optional: false,
        accept: (card) =>
          ['charming_mask', 'prefect_badge', 'model_reputation', 'abraxas', 'knights_circle', 'special_award'].includes(
            card.id
          ),
      });
    } else if (c0 && c0.id === 'night_curfew') {
      slots.push({
        index: 1,
        label: '应对手段',
        reqText: '级长徽章 / 迪佩特校长 / 完美伪装 / 骑士团 / 特殊贡献奖',
        optional: false,
        accept: (card) =>
          ['prefect_badge', 'dippet', 'charming_mask', 'knights_circle', 'special_award'].includes(
            card.id
          ),
      });
    } else if (c0 && c0.id === 'dippet') {
      slots.push({
        index: 1,
        label: '提交证词 / 筹码',
        reqText: '阿辣哥的秘密 / 停课危机 / 全优成绩单 / 完美伪装 / 声望',
        optional: true,
        accept: (card) =>
          ['aragog_evidence', 'school_closure', 'model_reputation', 'charming_mask', 'owls_certificate'].includes(
            card.id
          ),
      });
      if (c1 && c1.id === 'aragog_evidence') {
        slots.push({
          index: 2,
          label: '补充佐证（三槽）',
          reqText: '完美伪装 / 级长徽章 / 骑士团 / 全优成绩单（清空一切疑云）',
          optional: true,
          accept: (card) =>
            ['charming_mask', 'prefect_badge', 'knights_circle', 'owls_certificate'].includes(card.id),
        });
      }
    } else if (c0 && c0.id === 'slughorn') {
      slots.push({
        index: 1,
        label: '试探话题 / 礼物',
        reqText: '灵魂手稿 / 禁林稀有材料 / 精神疲惫 / 完美伪装 / 徽章 / 声望 / 学识',
        optional: true,
        accept: (card) =>
          [
            'soul_treatise',
            'forbidden_reagent',
            'mental_fatigue',
            'charming_mask',
            'prefect_badge',
            'model_reputation',
            'owls_certificate',
            'special_award',
            'deep_spellcraft',
            'forbidden_scroll',
          ].includes(card.id),
      });
      if (c1 && c1.id === 'soul_treatise') {
        slots.push({
          index: 2,
          label: '谈话缓冲（三槽）',
          reqText: '完美伪装 / 禁林稀有材料 / 模范生声望 / 特殊贡献奖（缺位会生疑云）',
          optional: true,
          accept: (card) =>
            ['charming_mask', 'forbidden_reagent', 'model_reputation', 'special_award'].includes(
              card.id
            ),
        });
      }
    } else if (c0 && c0.id === 'hagrid') {
      slots.push({
        index: 1,
        label: '套近乎方式',
        reqText: '完美伪装 / 级长徽章 / 禁林稀有材料',
        optional: true,
        accept: (card) => ['charming_mask', 'prefect_badge', 'forbidden_reagent'].includes(card.id),
      });
    } else if (c0 && c0.id === 'abraxas') {
      slots.push({
        index: 1,
        label: '拉拢筹码',
        reqText: '级长徽章 / 敏锐心智 / 姓氏的污点（组建骑士团）',
        optional: true,
        accept: (card) => ['prefect_badge', 'sharp_mind', 'riddle_doubt'].includes(card.id),
      });
    } else if (c0 && c0.id === 'summer_departure') {
      slots.push({
        index: 1,
        label: '终章抉择',
        reqText: '全优 O.W.L.s 成绩单 / 校特殊贡献奖（中立结局）',
        optional: false,
        accept: (card) => card.id === 'owls_certificate' || card.id === 'special_award',
      });
    } else if (c0 && c0.id === 'slug_invitation') {
      slots.push({
        index: 1,
        label: '赴宴筹码',
        reqText: '级长徽章 / 完美伪装 / 敏锐心智 / 蛇佬腔 / 孤儿院记忆 / 声望',
        optional: true,
        accept: (card) =>
          [
            'prefect_badge',
            'charming_mask',
            'sharp_mind',
            'parseltongue',
            'orphanage_memory',
            'model_reputation',
          ].includes(card.id),
      });
    } else if (c0 && (c0.id === 'prefect_badge' || c0.id === 'charming_mask')) {
      slots.push({
        index: 1,
        label: '增强分量',
        reqText:
          c0.id === 'prefect_badge'
            ? '完美伪装 / 敏锐心智 / 模范生声望'
            : '斯莱特林级长徽章 / 敏锐心智 / 模范生声望',
        optional: true,
        accept: (card) =>
          card.id !== c0.id &&
          ['prefect_badge', 'charming_mask', 'sharp_mind', 'model_reputation'].includes(card.id),
      });
    }
    return slots;
  }

  if (verbId === 'explore') {
    const slots = [
      {
        index: 0,
        label: '夜游去处 / 线索',
        reqText: '级长徽章 / 地点 / 鲁伯·海格 / 蛇佬腔 / 继承人回响 / 离校车票',
        optional: false,
        accept: (card) =>
          card.category === 'location' ||
          ['prefect_badge', 'parseltongue', 'riddle_doubt', 'heir_rumor', 'hagrid', 'summer_departure'].includes(
            card.id
          ),
      },
    ];

    if (c0 && c0.id === 'restricted_section') {
      slots.push({
        index: 1,
        label: '放风掩护',
        reqText: '沃尔普吉斯骑士 / 阿布拉克萨斯 / 级长徽章 / 完美伪装',
        optional: true,
        accept: (card) =>
          ['knights_circle', 'abraxas', 'charming_mask', 'prefect_badge'].includes(card.id),
      });
      if (c1) {
        slots.push({
          index: 2,
          label: '定向暗架（三槽）',
          reqText: '高阶黑魔法学识 / 敏锐心智 / 蛇佬腔（零疑云且优先高阶禁书）',
          optional: true,
          accept: (card) => ['arcane_mastery', 'sharp_mind', 'parseltongue'].includes(card.id),
        });
      }
    } else if (c0 && c0.id === 'forbidden_forest') {
      slots.push({
        index: 1,
        label: '林边掩护',
        reqText: '沃尔普吉斯骑士 / 阿布拉克萨斯 / 级长徽章 / 完美伪装',
        optional: true,
        accept: (card) =>
          ['knights_circle', 'abraxas', 'charming_mask', 'prefect_badge'].includes(card.id),
      });
      if (c1) {
        slots.push({
          index: 2,
          label: '深林追踪（三槽）',
          reqText: '蛇佬腔 / 敏锐心智（零疑云并采集双份禁林稀有材料）',
          optional: true,
          accept: (card) => ['parseltongue', 'sharp_mind'].includes(card.id),
        });
      }
    } else if (c0 && c0.id === 'hagrid') {
      slots.push({
        index: 1,
        label: '尾随掩护',
        reqText: '沃尔普吉斯骑士 / 阿布拉克萨斯 / 级长徽章 / 完美伪装',
        optional: true,
        accept: (card) =>
          ['knights_circle', 'abraxas', 'charming_mask', 'prefect_badge'].includes(card.id),
      });
    } else if (c0 && c0.id === 'hogsmeade') {
      slots.push({
        index: 1,
        label: '打探方向',
        reqText: '姓氏的污点 / 孤儿院记忆 / 阿布拉克萨斯 / 沃尔普吉斯骑士',
        optional: true,
        accept: (card) => ['riddle_doubt', 'orphanage_memory', 'abraxas', 'knights_circle'].includes(card.id),
      });
    } else if (c0 && (c0.id === 'parseltongue' || c0.id === 'heir_rumor')) {
      slots.push({
        index: 1,
        label: '线索印证',
        reqText: c0.id === 'heir_rumor' ? '蛇佬腔低语 / 级长徽章' : '继承人的回响 / 姓氏污点 / 级长徽章',
        optional: true,
        accept: (card) =>
          card.id !== c0.id && ['parseltongue', 'heir_rumor', 'riddle_doubt', 'prefect_badge'].includes(card.id),
      });
    } else if (c0 && c0.id === 'summer_departure') {
      slots.push({
        index: 1,
        label: '目的地指引',
        reqText: '冈特血脉真相（开启 1943 夏·小汉格顿）',
        optional: false,
        accept: (card) => card.id === 'gaunt_heritage',
      });
    } else if (c0 && c0.id === 'little_hangleton') {
      slots.push({
        index: 1,
        label: '震慑手段',
        reqText: '蛇佬腔低语（直面冈特老宅）',
        optional: false,
        accept: (card) => card.id === 'parseltongue',
      });
    }
    return slots;
  }

  if (verbId === 'ritual') {
    const slots = [
      {
        index: 0,
        label: '仪式核心',
        reqText: '二楼盥洗室 / 斯莱特林密室 / 魂器真相 / 灵魂手稿',
        optional: false,
        accept: (card) =>
          ['girls_lavatory', 'chamber_of_secrets', 'horcrux_hint', 'soul_treatise'].includes(card.id),
      },
    ];

    if (c0 && c0.id === 'girls_lavatory') {
      slots.push({
        index: 1,
        label: '开启密语',
        reqText: '蛇佬腔低语',
        optional: false,
        accept: (card) => card.id === 'parseltongue',
      });
      if (c1 && c1.id === 'parseltongue') {
        slots.push({
          index: 2,
          label: '掩盖动静（三槽）',
          reqText: '级长徽章 / 沃尔普吉斯骑士 / 高阶黑魔法学识（缺位会留疑云）',
          optional: true,
          accept: (card) => ['prefect_badge', 'knights_circle', 'arcane_mastery'].includes(card.id),
        });
      }
    } else if (c0 && c0.id === 'chamber_of_secrets') {
      slots.push({
        index: 1,
        label: '驾驭巨蛇',
        reqText: '蛇怪的臣服',
        optional: false,
        accept: (card) => card.id === 'basilisk_command',
      });
      if (c1 && c1.id === 'basilisk_command') {
        slots.push({
          index: 2,
          label: '不速之客（三槽）',
          reqText: '哭泣的桃金娘（宿命分支，不额外生疑云）',
          optional: true,
          accept: (card) => card.id === 'myrtle',
        });
      }
    } else if (c0 && c0.id === 'horcrux_hint') {
      slots.push({
        index: 1,
        label: '灵魂容器',
        reqText: '黑色皮面日记本 / 冈特黑石金戒',
        optional: false,
        accept: (card) => card.id === 'dark_diary' || card.id === 'gaunt_ring',
      });
      if (c1 && c1.id === 'dark_diary') {
        slots.push({
          index: 2,
          label: '密室亡魂',
          reqText: '密室的亡魂',
          optional: false,
          accept: (card) => card.id === 'chamber_sacrifice',
        });
        if (c2 && c2.id === 'chamber_sacrifice') {
          slots.push({
            index: 3,
            label: '稳定锚定（四槽）',
            reqText: '禁忌灵魂手稿 / 高阶黑魔法学识 / 禁林稀有材料（缺位有 50% 反噬风险）',
            optional: true,
            accept: (card) =>
              ['soul_treatise', 'arcane_mastery', 'forbidden_reagent'].includes(card.id),
          });
        }
      } else if (c1 && c1.id === 'gaunt_ring') {
        slots.push({
          index: 2,
          label: '稳定锚定（三槽）',
          reqText: '禁忌灵魂手稿 / 高阶黑魔法学识 / 蛇佬腔（缺位有 50% 反噬风险）',
          optional: true,
          accept: (card) =>
            ['soul_treatise', 'arcane_mastery', 'parseltongue'].includes(card.id),
        });
      }
    } else if (c0 && c0.id === 'soul_treatise') {
      slots.push({
        index: 1,
        label: '残缺试炼（高危）',
        reqText: '黑色皮面日记本 / 密室的亡魂',
        optional: false,
        accept: (card) => card.id === 'dark_diary' || card.id === 'chamber_sacrifice',
      });
    }
    return slots;
  }

  return [];
}

/**
 * 辅助生成器：为四册原著禁书分别生成 1 槽 / 2 槽 / 3 槽全差异化概率研习配方
 */
function buildRestrictedBookRecipes(cfg) {
  const { id, name, key, rates, soloBacklash, mildSoloFlavor, parselExtra } = cfg;
  const list = [];

  // 3 槽：禁书 + 助力 + 复核/催化（稳妥零痕 100% 破译！）
  list.push({
    id: `study_${key}_3slot_reagent`,
    verb: 'study',
    priority: 103,
    synergyTag: `三槽材料催化 · ${name} 100% 稳妥破译 + 零痕迹`,
    title: `三槽显影：以禁林稀有材料彻底破译${name}`,
    duration: 11,
    match: (cards) =>
      cards.length === 3 &&
      cards.some((c) => c.id === id) &&
      cards.some((c) => c.id === 'forbidden_reagent') &&
      cards.some((c) => ['arcane_mastery', 'deep_spellcraft', 'sharp_mind', 'parseltongue'].includes(c.id)),
    previewText: `消耗一份「禁林稀有材料」涂抹书脊锁纹并辅以个人学识与洞察，彻底中和${name}的防盗魔咒（100% 稳得「禁书残页」，绝不留痕${id === 'book_potente_potions' ? '，并额外提炼进阶心得' : ''}）。`,
    startText: `你将稀释后的禁林毒液与银毛轻拭过${name}的锁扣，古老防盗咒语瞬间沉寂，书页间被隐藏的拉丁隐文清晰浮现。`,
    resultText: `你在归还前完整抄录了「禁书残页」，并将${name}不留痕迹地放回原位。`,
    consumeCardIds: [id, 'forbidden_reagent'],
    produce:
      id === 'book_potente_potions'
        ? [{ cardId: 'forbidden_scroll' }, { cardId: 'deep_spellcraft' }]
        : [{ cardId: 'forbidden_scroll' }, { cardId: 'class_notes' }],
    effects: {
      setFlag: 'decoded_forbidden_book',
      whisper: `三槽催化破译完成：你从${name}中稳妥抄录了「禁书残页」。`,
    },
  });

  list.push({
    id: `study_${key}_3slot_crosscheck`,
    verb: 'study',
    priority: 102,
    synergyTag: `三槽双重复核 · ${name} 100% 稳妥破译 + 零痕迹`,
    title: `双重复核：严密拆解${name}`,
    duration: 11,
    match: (cards) =>
      cards.length === 3 &&
      cards.some((c) => c.id === id) &&
      cards.filter((c) => ['arcane_mastery', 'deep_spellcraft', 'sharp_mind', 'parseltongue'].includes(c.id))
        .length === 2,
    previewText: `同时动用两项互补的破译能力交叉核验${name}的每一道魔法锁与隐语，稳妥避开反噬并 100% 抄录「禁书残页」。`,
    startText: `你一面压制${name}的防御魔咒，一面冷静比对字句结构。原本凶险的禁书在严密拆解下迅速显露核心篇章。`,
    resultText: `破译过程天衣无缝。你带走了一份完整的「禁书残页」，随即将${name}悄然归还。`,
    consumeCardIds: [id],
    produce: [{ cardId: 'forbidden_scroll' }],
    effects: {
      setFlag: 'decoded_forbidden_book',
      whisper: `双重复核奏效：你从${name}中稳妥抄录了「禁书残页」。`,
    },
  });

  // 2 槽：+ 三阶高阶黑魔法学识（最高两槽成功率）
  list.push({
    id: `study_${key}_mastery`,
    verb: 'study',
    priority: 100,
    synergyTag: `高阶学识协同 · ${name} 成功率 ${pct(rates.mastery)} + 额外笔记`,
    title: `高阶破译${name}：以高阶学识破解魔法锁`,
    duration: 11,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === id) &&
      cards.some((c) => c.id === 'arcane_mastery'),
    previewText: `以三阶「高阶黑魔法学识」拆解${name}的防盗魔咒（${pct(rates.mastery)} 抄得「禁书残页」并获笔记；失手仅留轻微「一丝疑云」）。`,
    startText: `凭借高阶黑魔法学识，你一眼看穿了${name}的防御魔法节点，精准绕开恶咒陷阱翻向深处。`,
    resultText: `破译结束，你将${name}放回原位。`,
    consumeCardIds: [id],
    produce: [],
    resolveOutcome: () => {
      if (Math.random() < rates.mastery) {
        return {
          resultText: `高阶学识令${name}几乎毫无抵抗。你在归还前顺利抄下「禁书残页」并整理出一份新笔记。`,
          produce: [{ cardId: 'forbidden_scroll' }, { cardId: 'class_notes' }],
          effects: {
            setFlag: 'decoded_forbidden_book',
            whisper: `以高阶学识顺利从${name}抄录了「禁书残页」。`,
          },
        };
      }
      return {
        resultText: `${name}的末页封印比预料更晦涩。你抢在巡检前还回原书，只整理出普通笔记并留下「一丝疑云」。`,
        produce: [{ cardId: 'class_notes' }, { cardId: 'suspicion_card' }],
        tone: 'warn',
        warnSound: true,
        effects: { whisper: `${name}的深层封印触发了轻微警兆，留下「一丝疑云」。` },
      };
    },
  });

  // 2 槽：+ 二阶进阶魔咒心得
  list.push({
    id: `study_${key}_deep`,
    verb: 'study',
    priority: 99,
    synergyTag: `进阶心得协同 · ${name} 成功率 ${pct(rates.deep)}`,
    title: `心得对照${name}：对照进阶魔咒原理`,
    duration: 13,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === id) &&
      cards.some((c) => c.id === 'deep_spellcraft'),
    previewText: `以「进阶魔咒心得」作为译码对照破译${name}（${pct(rates.deep)} 抄录「禁书残页」${id === 'book_potente_potions' ? '；失手也能整理额外笔记并仅留轻微疑云' : '；失手则留下笔记与「一丝疑云」'}）。`,
    startText: `你将进阶心得摊在${name}旁逐段比对，小心避开页脚的警示魔咒，寻觅有关灵魂剥离的记载。`,
    resultText: `破译结束，你将${name}放回原位。`,
    consumeCardIds: [id],
    produce: [],
    resolveOutcome: () => {
      if (Math.random() < rates.deep) {
        return {
          resultText: `进阶心得帮你识破了${name}里的隐晦暗语。归还前，你顺利抄得了「禁书残页」。`,
          produce: [{ cardId: 'forbidden_scroll' }],
          effects: {
            setFlag: 'decoded_forbidden_book',
            whisper: `破译成功：你从${name}抄得了「禁书残页」。`,
          },
        };
      }
      return {
        resultText: `翻至后半卷时书锁骤然收紧。你只带出零散的普通笔记，并在走廊留下了「一丝疑云」。`,
        produce: [{ cardId: 'class_notes' }, { cardId: 'suspicion_card' }],
        tone: 'warn',
        warnSound: true,
        effects: { whisper: `破译${name}未果，仅带出笔记并留下「一丝疑云」。` },
      };
    },
  });

  // 2 槽：+ 敏锐心智
  list.push({
    id: `study_${key}_mind`,
    verb: 'study',
    priority: 98,
    synergyTag: `敏锐心智协同 · ${name} 成功率 ${pct(rates.mind)} + 减轻反噬`,
    title: `冷静拆解${name}：以理智隔绝诱惑`,
    duration: 13,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === id) &&
      cards.some((c) => c.id === 'sharp_mind'),
    previewText: `凭「敏锐心智」抵御${name}附带的精神干扰与暗语陷阱（${pct(rates.mind)} 抄得「禁书残页」；失手仅留轻微「一丝疑云」）。`,
    startText: `${name}的字句在烛光下透出古怪的催眠意味，但你的思绪保持冷硬，逐行剔除无关内容。`,
    resultText: `破译结束，你将${name}放回原位。`,
    consumeCardIds: [id],
    produce: [],
    resolveOutcome: () => {
      if (Math.random() < rates.mind) {
        return {
          resultText: `清醒的判断替你避开了书页陷阱。你在归还前完整抄下「禁书残页」，未留多余痕迹。`,
          produce: [{ cardId: 'forbidden_scroll' }],
          effects: {
            setFlag: 'decoded_forbidden_book',
            whisper: `你冷静破译了${name}，获得「禁书残页」。`,
          },
        };
      }
      return {
        resultText: `这册${name}的加密段落耗时过久，赶在管理员巡查前你只得先还书，仅余普通笔记与「一丝疑云」。`,
        produce: [{ cardId: 'class_notes' }, { cardId: 'suspicion_card' }],
        tone: 'warn',
        warnSound: true,
        effects: { whisper: `未能彻底破译${name}，留下普通笔记与「一丝疑云」。` },
      };
    },
  });

  // 2 槽：+ 蛇佬腔低语
  list.push({
    id: `study_${key}_parsel`,
    verb: 'study',
    priority: 97,
    synergyTag: `蛇佬腔协同 · ${name} 成功率 ${pct(rates.parsel)}${parselExtra ? ' · 克制奇效' : ''}`,
    title: parselExtra ? `以蛇佬腔压制诗咒：${name}` : `蛇语试探：逼开${name}的旧锁`,
    duration: parselExtra ? 12 : 13,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === id) &&
      cards.some((c) => c.id === 'parseltongue'),
    previewText: parselExtra
      ? `《巫师的十四行诗》的打油诗诅咒仅针对人类语言韵律。以「蛇佬腔低语」压制诗咒（${pct(rates.parsel)} 译得「禁书残页」与笔记；失手仅留「一丝疑云」）。`
      : `对着${name}的锁扣低诵蛇语，试探其中是否藏有精通蛇佬腔的黑巫师留下的暗文（${pct(rates.parsel)} 抄得「禁书残页」；失手可能激怒魔法锁留下「${soloBacklash === 'exposed_trace' ? '暴露的痕迹' : '一丝疑云'}」）。`,
    startText: parselExtra
      ? `诗集刚试图往脑海里灌输滑稽的打油诗韵脚，你便吐出冷冽的蛇佬腔低嘶，语言诅咒随即瓦解。`
      : `你俯身贴近${name}的冰冷锁扣，喉间逸出低沉嘶鸣，试探古老黑魔法对斯莱特林血脉的回应。`,
    resultText: `破译结束，你将${name}放回原位。`,
    consumeCardIds: [id],
    produce: [],
    resolveOutcome: () => {
      if (Math.random() < rates.parsel) {
        return {
          resultText: parselExtra
            ? `蛇语彻底压制了诗咒。你剥开荒诞押韵，从夹页译出了「禁书残页」与一份笔记。`
            : `锁扣在嘶鸣声中松动。你趁夜从${name}抄录了「禁书残页」并从容归还。`,
          produce: parselExtra
            ? [{ cardId: 'forbidden_scroll' }, { cardId: 'class_notes' }]
            : [{ cardId: 'forbidden_scroll' }],
          effects: {
            setFlag: 'decoded_forbidden_book',
            whisper: `蛇语破译奏效：你从${name}获得了「禁书残页」。`,
          },
        };
      }
      const failCard = parselExtra ? 'suspicion_card' : soloBacklash;
      return {
        resultText: parselExtra
          ? `你压住了韵律诅咒，但这册诗集里可读的灵魂暗语有限，只记下普通笔记并留下「一丝疑云」。`
          : `非斯莱特林系留下的魔法锁排斥了蛇语，迸出一缕灼热黑烟。仓皇归还后，桌上留下了「${CARDS[failCard].name}」。`,
        produce: [{ cardId: 'class_notes' }, { cardId: failCard }],
        tone: 'warn',
        warnSound: true,
        effects: { whisper: `蛇语试探${name}受挫，留下了「${CARDS[failCard].name}」。` },
      };
    },
  });

  // 1 槽：独自强读
  list.push({
    id: `study_${key}_solo`,
    verb: 'study',
    priority: 96,
    title: `深夜强读：${name}`,
    duration: 14,
    match: (cards) => cards.length === 1 && cards[0].id === id,
    previewText: `孤身强行翻阅${name}（仅 ${pct(rates.solo)} 抄出「禁书残页」，失手会招致反噬留下「${CARDS[soloBacklash].name}」；投入助力或三槽催化可大幅提稳）。`,
    startText: mildSoloFlavor,
    resultText: `破译结束，你将${name}放回原位。`,
    consumeCardIds: [id],
    produce: [],
    resolveOutcome: () => {
      if (Math.random() < rates.solo) {
        return {
          resultText: `赶在书锁重新咬合之前，你成功抄下了${name}里的关键段落——「禁书残页」已经到手，随即将原书悄悄放回。`,
          produce: [{ cardId: 'forbidden_scroll' }],
          effects: {
            setFlag: 'decoded_forbidden_book',
            whisper: `你独自从${name}抄录了「禁书残页」。`,
          },
        };
      }
      return {
        resultText: `强读${name}触发了残余防盗咒。失控魔力灼黑了页角，你只得仓皇还书并留下普通笔记与「${CARDS[soloBacklash].name}」。`,
        produce: [{ cardId: 'class_notes' }, { cardId: soloBacklash }],
        tone: 'warn',
        warnSound: true,
        effects: { whisper: `强读${name}失手，留下了「${CARDS[soloBacklash].name}」。` },
      };
    },
  });

  return list;
}

/**
 * 全部核心与多槽位差异化配方（按 priority 从高到低匹配）
 */
export const RECIPES = [
  // ========================================================================
  // 一、研习（STUDY）：O.W.L.s 大考（无循环奖励）、4 册原著禁书、3 阶升阶、多槽手稿推导
  // ========================================================================
  {
    id: 'study_owls_exam_mastery',
    verb: 'study',
    priority: 106,
    synergyTag: '高阶学识协同 · 极速 9s 完考 & 警觉 -2',
    title: '从容应考：以高阶黑魔法学识过关',
    duration: 9,
    match: (cards) => cards.some((c) => c.id === 'owls_exam') && cards.some((c) => c.id === 'arcane_mastery'),
    previewText: '凭借远超五年级大纲的「高阶黑魔法学识」完成理论与实操考核，最快结束考试并大幅压低教工质疑（警觉 -2）。',
    startText: '你在实践考场上以近乎无声的精确手势完成所有高阶变形与魔咒演示，主考官在评分表上安静划下满排“优秀”。',
    resultText: '放榜日，十二门全优的「O.W.L.s 成绩单」如期到手。无懈可击的学术履历令凝视警觉回落两格，初夏离校车票也随之送达。',
    consumeCardIds: ['owls_exam'],
    produce: [
      { cardId: 'owls_certificate', onlyIfMissing: true },
      { cardId: 'summer_departure', onlyIfMissing: true },
      { cardId: 'dippet', onlyIfMissing: true },
      { cardId: 'model_reputation' },
    ],
    effects: {
      setFlag: 'passed_owls',
      reduceWatch: 2,
      whisper: '你以高阶学识迅速通过了 O.W.L.s 统考，获得全优成绩单。',
    },
  },
  {
    id: 'study_owls_exam_sharp',
    verb: 'study',
    priority: 105,
    synergyTag: '敏锐心智协同 · 10s 高效完考 & 警觉 -2',
    title: '冷静应考：条理分明的全优答卷',
    duration: 10,
    match: (cards) => cards.some((c) => c.id === 'owls_exam') && cards.some((c) => c.id === 'sharp_mind'),
    previewText: '凭「敏锐心智」快速拆解十二门统考题干，显著缩短耗时、赢得「全优 O.W.L.s 成绩单」并令警觉回落 2 格。',
    startText: '你没有在任何一道笔试题上停顿。防作弊羽毛笔稳健匀速地滑过整叠羊皮纸，实操环节也没出半分差错。',
    resultText: '考务组给出了十二个无可挑剔的“O”。你收下「全优 O.W.L.s 成绩单」与「模范生声望」，警觉回落两格。',
    consumeCardIds: ['owls_exam'],
    produce: [
      { cardId: 'owls_certificate', onlyIfMissing: true },
      { cardId: 'summer_departure', onlyIfMissing: true },
      { cardId: 'dippet', onlyIfMissing: true },
      { cardId: 'model_reputation' },
    ],
    effects: {
      setFlag: 'passed_owls',
      reduceWatch: 2,
      whisper: '你以冷静精确的表现通过了 O.W.L.s 统考。',
    },
  },
  {
    id: 'study_owls_exam_schedule',
    verb: 'study',
    priority: 104,
    synergyTag: '备考课表协同 · 12s 稳妥完考 + 额外声望',
    title: '循序应试：一年备考的稳妥答卷',
    duration: 12,
    match: (cards) => cards.some((c) => c.id === 'owls_exam') && cards.some((c) => c.id === 'owls_schedule'),
    previewText: '依托整学年整理的「O.W.L.s 备考课表」有条不紊地完成十二门考试，更快完考并额外巩固「模范生声望」。',
    startText: '考题要点早已在你的日常课表中反复演练过。礼堂考席间，你的落笔节奏始终从容平稳。',
    resultText: '放榜日，十二门全优的结果毫无悬念。你取得了「全优 O.W.L.s 成绩单」与额外声望，离校特快车票已送抵床头。',
    consumeCardIds: ['owls_exam'],
    produce: [
      { cardId: 'owls_certificate', onlyIfMissing: true },
      { cardId: 'summer_departure', onlyIfMissing: true },
      { cardId: 'dippet', onlyIfMissing: true },
      { cardId: 'model_reputation' },
      { cardId: 'model_reputation' },
    ],
    effects: {
      setFlag: 'passed_owls',
      reduceWatch: 1,
      whisper: '备考顺利收官，你取得了全优 O.W.L.s 成绩单。',
    },
  },
  {
    id: 'study_owls_exam_deep',
    verb: 'study',
    priority: 103,
    synergyTag: '进阶心得协同 · 11s 实操优等 & 警觉 -2',
    title: '超纲实操：以进阶心得折服考官',
    duration: 11,
    match: (cards) => cards.some((c) => c.id === 'owls_exam') && cards.some((c) => c.id === 'deep_spellcraft'),
    previewText: '将「进阶魔咒心得」的复合施法技巧化入实操考核，缩短完考时间并让校内质疑回落 2 格。',
    startText: '在标准护身与变形演示之外，你不动声色地融入了更精练的咒语收束，令主考官频频点头记录。',
    resultText: '考官对你的实操水准评价很高。你稳妥收下「全优 O.W.L.s 成绩单」与声望，凝视警觉也随之下降两格。',
    consumeCardIds: ['owls_exam'],
    produce: [
      { cardId: 'owls_certificate', onlyIfMissing: true },
      { cardId: 'summer_departure', onlyIfMissing: true },
      { cardId: 'dippet', onlyIfMissing: true },
      { cardId: 'model_reputation' },
    ],
    effects: {
      setFlag: 'passed_owls',
      reduceWatch: 2,
      whisper: '你凭扎实的实操水准通过 O.W.L.s 统考，凝视警觉回落两格。',
    },
  },
  {
    id: 'study_owls_exam_notes',
    verb: 'study',
    priority: 102,
    synergyTag: '消耗笔记协同 · 笔试论述详实，12s 完考 & 警觉 -2',
    title: '考前复习：以课堂笔记稳拿笔试高分',
    duration: 12,
    match: (cards) => cards.some((c) => c.id === 'owls_exam') && cards.some((c) => c.id === 'class_notes'),
    previewText: '消耗一份「课堂笔记」用于临考梳理，将页边批注化入笔试论文，加快完考并令凝视警觉下降 2 格。',
    startText: '你在魔咒史与变形理论答卷上引用了笔记中整理的几条偏门法则，克制严谨的论述赢得了阅卷官认可。',
    resultText: '笔试与实操均获最高评等。你收下「全优 O.W.L.s 成绩单」与「模范生声望」，警觉回落两格。',
    consumeCardIds: ['owls_exam', 'class_notes'],
    produce: [
      { cardId: 'owls_certificate', onlyIfMissing: true },
      { cardId: 'summer_departure', onlyIfMissing: true },
      { cardId: 'dippet', onlyIfMissing: true },
      { cardId: 'model_reputation' },
    ],
    effects: {
      setFlag: 'passed_owls',
      reduceWatch: 2,
      whisper: '考前复习奏效，你顺利取得全优 O.W.L.s 成绩单。',
    },
  },
  {
    id: 'study_owls_exam_pass',
    verb: 'study',
    priority: 100,
    title: '应考：1943 五年级 O.W.L.s 统考',
    duration: 16,
    match: (cards) => cards.some((c) => c.id === 'owls_exam'),
    previewText: '步入礼堂单人考席完成十二门普通巫师等级考试（投入课表、心智、笔记、心得或学识可缩短耗时并降低警觉）。',
    startText: '防作弊羽毛笔沙沙作响。你在礼堂考席间依次完成笔试与实操科目。',
    resultText: '放榜日，十二个“O（优秀）”印在你的成绩单上。你收下「全优 O.W.L.s 成绩单」，初夏的离校特快也已提上日程。',
    consumeCardIds: ['owls_exam'],
    produce: [
      { cardId: 'owls_certificate', onlyIfMissing: true },
      { cardId: 'summer_departure', onlyIfMissing: true },
      { cardId: 'dippet', onlyIfMissing: true },
      { cardId: 'model_reputation' },
    ],
    effects: {
      setFlag: 'passed_owls',
      reduceWatch: 1,
      whisper: '你通过了 O.W.L.s 统考，初夏「离校特快车票」已送抵桌前。',
    },
  },

  // —— 四册原著限时禁书的 28 路全差异化研习配方（1 槽 / 2 槽 / 3 槽催化与复核） ——
  ...buildRestrictedBookRecipes({
    id: 'book_darkest_art',
    name: '《尖端黑魔法揭秘》',
    key: 'darkest_art',
    rates: GAME_CONFIG.RESTRICTED_BOOK_RATES.book_darkest_art,
    soloBacklash: 'exposed_trace',
    mildSoloFlavor: '你熄灭主灯，仅凭魔杖微光撬开《尖端黑魔法揭秘》的铁扣，阴冷气息漫过书桌。',
  }),
  ...buildRestrictedBookRecipes({
    id: 'book_moste_evile',
    name: '《魔法最邪恶》',
    key: 'moste_evile',
    rates: GAME_CONFIG.RESTRICTED_BOOK_RATES.book_moste_evile,
    soloBacklash: 'exposed_trace',
    mildSoloFlavor: '暗紫封皮沉重冰冷。你拨开《魔法最邪恶》的铜扣，在一行行黑咒中检索有关“魂器”的段落。',
  }),
  ...buildRestrictedBookRecipes({
    id: 'book_potente_potions',
    name: '《强力药剂》',
    key: 'potente_potions',
    rates: GAME_CONFIG.RESTRICTED_BOOK_RATES.book_potente_potions,
    soloBacklash: 'suspicion_card',
    mildSoloFlavor: '你翻开沾染暗色水渍的《强力药剂》，在刺鼻药气中逐页搜寻前人留下的灵魂批注。',
  }),
  ...buildRestrictedBookRecipes({
    id: 'book_sonnets_sorcerer',
    name: '《巫师的十四行诗》',
    key: 'sonnets_sorcerer',
    rates: GAME_CONFIG.RESTRICTED_BOOK_RATES.book_sonnets_sorcerer,
    soloBacklash: 'exposed_trace',
    mildSoloFlavor: '你翻开《巫师的十四行诗》，纸页墨迹仿佛试图引诱你跟着荒诞的打油诗韵脚出声诵读。',
    parselExtra: true,
  }),

  // —— 血脉核对 ——
  {
    id: 'study_lineage_check',
    verb: 'study',
    priority: 96,
    synergyTag: '血脉比对 · 揭晓姓氏来历与 1942 日记本',
    title: '核对孤儿院记忆与古老家谱',
    duration: 14,
    match: (cards) =>
      cards.some((c) => c.id === 'lineage_archive') && cards.some((c) => c.id === 'orphanage_memory'),
    previewText: '对照城堡里的巫师家族名录与孤儿院旧记忆，核查“里德尔”的真实来历并取出空白日记本。',
    startText: '指尖划过泛黄的纯血姓氏：布莱克、马尔福、莱斯特兰奇、冈特……唯独查不到半个“里德尔”。',
    resultText: '真相冷硬而清晰：你的生父只是个抛弃妻儿的麻瓜。你从行李箱底翻出那本空白的 1942 黑色皮面日记，决定另行书写自己的来历。',
    consumeCardIds: ['lineage_archive'],
    produce: [{ cardId: 'riddle_doubt' }, { cardId: 'dark_diary' }],
    effects: {
      setFlag: 'lineage_revealed',
      whisper: '你查明了「姓氏的污点」，并取出了 1942「黑色皮面日记本」。',
    },
  },

  // —— 三阶魔咒学识与多槽灵魂手稿合成（彻底消除心得溢出并体现三槽差异！） ——
  {
    id: 'study_merge_soul_mastery',
    verb: 'study',
    priority: 96,
    synergyTag: '高阶学识 × 禁书残页 · 稳妥整合「禁忌灵魂手稿」',
    title: '高阶整合：以黑魔法学识补全禁书残页',
    duration: 14,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === 'forbidden_scroll') &&
      cards.some((c) => c.id === 'arcane_mastery'),
    previewText: '以三阶「高阶黑魔法学识」完整补全「禁书残页」的断章，平稳无损地推导出「禁忌灵魂手稿」。',
    startText: '高阶魔咒学识令你迅速理顺了禁书残页里被刻意颠倒的施法次序，撕裂与封存的逻辑逐一闭合。',
    resultText: '你写下最后一行注脚：灵魂并非不可分割。唯独关键咒语的名称被前人撕去——需要向斯拉格霍恩套出那个词。',
    consume: [0, 1],
    produce: [{ cardId: 'soul_treatise' }],
    effects: {
      setFlag: 'has_soul_treatise',
      unlockVerb: 'ritual',
      whisper: '关键突破：你整理出了「禁忌灵魂手稿」，可带去「周旋」斯拉格霍恩。',
    },
  },
  {
    id: 'study_merge_soul_3slot_dual',
    verb: 'study',
    priority: 95,
    synergyTag: '三方对照 · 13s 快速整理「禁忌灵魂手稿」',
    title: '三方对照：两份残页与进阶心得整合',
    duration: 13,
    match: (cards) =>
      cards.length === 3 &&
      cards.filter((c) => c.id === 'forbidden_scroll').length === 2 &&
      cards.some((c) => c.id === 'deep_spellcraft'),
    previewText: '将两份「禁书残页」与「进阶魔咒心得」三方核对，无需升三阶也能迅速稳妥地整理出「禁忌灵魂手稿」。',
    startText: '两张抄自不同禁书的残页恰好补足彼此缺口，进阶心得则将其串联成完整的理论脉络。',
    resultText: '理论拼图顺利闭合。你整理出「禁忌灵魂手稿」，接下来只需向斯拉格霍恩探出那个被抹去的词。',
    consumeCardIds: ['forbidden_scroll', 'forbidden_scroll', 'deep_spellcraft'],
    produce: [{ cardId: 'soul_treatise' }],
    effects: {
      setFlag: 'has_soul_treatise',
      unlockVerb: 'ritual',
      whisper: '三方对照完成：你整理出了「禁忌灵魂手稿」。',
    },
  },
  {
    id: 'study_merge_soul_3slot_mind',
    verb: 'study',
    priority: 95,
    synergyTag: '三槽心智分析 · 弥补学识差距，无疲惫整理手稿',
    title: '细致推算：以敏锐心智补全残页缺漏',
    duration: 15,
    match: (cards) =>
      cards.length === 3 &&
      cards.some((c) => c.id === 'forbidden_scroll') &&
      cards.some((c) => c.id === 'deep_spellcraft') &&
      cards.some((c) => c.id === 'sharp_mind'),
    previewText: '以「敏锐心智」辅助「进阶魔咒心得」与「禁书残页」三槽推导，平稳整理出「禁忌灵魂手稿」而不致精神疲惫。',
    startText: '你用极高的专注力逐句重构残缺咒语原理，避免了强行推导高阶黑魔法带来的精神反冲。',
    resultText: '灯芯燃尽前，「禁忌灵魂手稿」工整落成。你离那个禁忌的词只差斯拉格霍恩的口风。',
    consumeCardIds: ['forbidden_scroll', 'deep_spellcraft'],
    produce: [{ cardId: 'soul_treatise' }],
    effects: {
      setFlag: 'has_soul_treatise',
      unlockVerb: 'ritual',
      whisper: '细致推算完成：你整理出了「禁忌灵魂手稿」。',
    },
  },
  {
    id: 'study_merge_soul_3slot_reagent',
    verb: 'study',
    priority: 95,
    synergyTag: '三槽材料显影 · 整理「禁忌灵魂手稿」 + 额外笔记',
    title: '药液显影：以禁林稀有材料还原隐藏字迹',
    duration: 14,
    match: (cards) =>
      cards.length === 3 &&
      cards.some((c) => c.id === 'forbidden_scroll') &&
      cards.some((c) => c.id === 'deep_spellcraft') &&
      cards.some((c) => c.id === 'forbidden_reagent'),
    previewText: '消耗「禁林稀有材料」涂抹「禁书残页」显出隐墨，与「进阶魔咒心得」整合出「禁忌灵魂手稿」并额外得笔记。',
    startText: '几滴稀薄的微光毒液落在残页边缘，原本被校方抹去的数行拉丁注脚缓缓浮现。',
    resultText: '你一气呵成整理出「禁忌灵魂手稿」，并顺手记下一份高阶笔记。',
    consumeCardIds: ['forbidden_scroll', 'deep_spellcraft', 'forbidden_reagent'],
    produce: [{ cardId: 'soul_treatise' }, { cardId: 'class_notes' }],
    effects: {
      setFlag: 'has_soul_treatise',
      unlockVerb: 'ritual',
      whisper: '药液显影奏效：你整理出了「禁忌灵魂手稿」。',
    },
  },
  {
    id: 'study_merge_soul_dual_scrolls',
    verb: 'study',
    priority: 94,
    synergyTag: '双份残页对照 · 直接整理「禁忌灵魂手稿」',
    title: '双份对照：两份禁书残页拼出灵魂手稿',
    duration: 15,
    match: (cards) =>
      cards.length === 2 && cards[0].id === 'forbidden_scroll' && cards[1].id === 'forbidden_scroll',
    previewText: '将抄自不同原著禁书的两份「禁书残页」逐句互校，整理出「禁忌灵魂手稿」。',
    startText: '两张泛黄残页并排压在镇纸下，原本各自残缺的灵魂剥离条款逐渐毫无破绽。',
    resultText: '你整理出了「禁忌灵魂手稿」。只需带着它去「周旋」斯拉格霍恩，就能问出那个被抹去的名词。',
    consume: [0, 1],
    produce: [{ cardId: 'soul_treatise' }],
    effects: {
      setFlag: 'has_soul_treatise',
      unlockVerb: 'ritual',
      whisper: '双份对照完成：你整理出了「禁忌灵魂手稿」。',
    },
  },
  {
    id: 'study_merge_soul_strained',
    verb: 'study',
    priority: 93,
    title: '勉强整理：以进阶心得强推灵魂残页（第三槽缺位）',
    duration: 18,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === 'forbidden_scroll') &&
      cards.some((c) => c.id === 'deep_spellcraft'),
    previewText: '仅凭二阶「进阶魔咒心得」与单份「禁书残页」强推高阶理论（第三槽缺位）。虽能得到「禁忌灵魂手稿」，但耗神过度会留下「精神疲惫」；改用高阶学识或在第三槽放入心智/第二份残页可避免疲惫。',
    startText: '进阶心得与灵魂黑魔法之间仍隔着一道鸿沟。你熬至凌晨强行填补断章，太阳穴隐隐发沉。',
    resultText: '你勉强拼成了「禁忌灵魂手稿」，但过度耗神留下了「精神疲惫」。',
    consume: [0, 1],
    produce: [{ cardId: 'soul_treatise' }, { cardId: 'mental_fatigue' }],
    effects: {
      setFlag: 'has_soul_treatise',
      unlockVerb: 'ritual',
      whisper: '你整理出了「禁忌灵魂手稿」，但强行推导留下了「精神疲惫」。',
    },
  },
  {
    id: 'study_merge_tier3_mastery',
    verb: 'study',
    priority: 93,
    synergyTag: '二阶升三阶 · 精炼为「高阶黑魔法学识」',
    title: '深层精炼：高阶黑魔法学识',
    duration: 15,
    match: (cards) =>
      cards.length === 2 && cards[0].id === 'deep_spellcraft' && cards[1].id === 'deep_spellcraft',
    previewText: '将两份「进阶魔咒心得」提炼重组，提炼为三阶「高阶黑魔法学识」（可用于直接整合灵魂手稿、大幅提高禁书破译率并稳定终局分裂灵魂的仪式）。',
    startText: '你把两份进阶心得里零散的咒语拆解重组，归纳出一套能够精准束缚危险魔力反冲的高阶原理。',
    resultText: '墨迹干透，一份凝练的三阶「高阶黑魔法学识」已经成形。',
    consume: [0, 1],
    produce: [{ cardId: 'arcane_mastery' }],
    effects: { setFlag: 'merged_tier3', whisper: '黑魔法学识升阶：你提炼出了三阶「高阶黑魔法学识」。' },
  },
  {
    id: 'study_merge_tier1',
    verb: 'study',
    priority: 92,
    synergyTag: '一阶升二阶 · 推导为「进阶魔咒心得」',
    title: '交叉整理：进阶魔咒心得',
    duration: 13,
    match: (cards) =>
      cards.length === 2 && cards[0].id === 'class_notes' && cards[1].id === 'class_notes',
    previewText: '将两份「课堂笔记」交叉对照，提炼出超越普通五年级课纲的二阶「进阶魔咒心得」。',
    startText: '你将两叠笔记摊在烛火下，删去教科书里的浅表定义，只留下支配与锚定魔力的底层结构。',
    resultText: '一份条理严密的二阶「进阶魔咒心得」已经成形。',
    consume: [0, 1],
    produce: [{ cardId: 'deep_spellcraft' }],
    effects: { setFlag: 'merged_tier2', whisper: '学识升阶：你提炼出了二阶「进阶魔咒心得」。' },
  },

  // —— 禁林稀有材料、精神疲惫与日常课业 ——
  {
    id: 'study_reagent_mind',
    verb: 'study',
    priority: 91,
    synergyTag: '敏锐心智协同 · 消耗稀有材料提炼「进阶魔咒心得」',
    title: '研究材料：从禁林样本提炼魔咒原理',
    duration: 12,
    match: (cards) =>
      cards.some((c) => c.id === 'forbidden_reagent') && cards.some((c) => c.id === 'sharp_mind'),
    previewText: '消耗一份「禁林稀有材料」，以「敏锐心智」分析巨蛛毒液与独角兽尾毛的魔力传导规律，直接提炼「进阶魔咒心得」。',
    startText: '你在地窖暗桌点亮荧光，逐一测试禁林稀有材料对黑魔法咒语的共鸣反应，记下详尽数据。',
    resultText: '样本耗尽之际，你归纳出了一份扎实的「进阶魔咒心得」。',
    consumeCardIds: ['forbidden_reagent'],
    produce: [{ cardId: 'deep_spellcraft' }],
  },
  {
    id: 'study_reagent_solo',
    verb: 'study',
    priority: 74,
    title: '研究禁林稀有材料',
    duration: 10,
    match: (cards) => cards.length === 1 && cards[0].id === 'forbidden_reagent',
    previewText: '消耗一份「禁林稀有材料」整理成魔药课作业，换取「课堂笔记」与「模范生声望」（搭配敏锐心智可改获进阶心得，或送给斯拉格霍恩）。',
    startText: '你挑出几缕成色完好的银白尾毛与蕨草标本，工整贴入魔药课论文附录。',
    resultText: '这份罕见样本为你的课业添色不少，你获得了「课堂笔记」与「模范生声望」。',
    consumeCardIds: ['forbidden_reagent'],
    produce: [{ cardId: 'class_notes' }, { cardId: 'model_reputation' }],
  },
  {
    id: 'study_fatigue_mind',
    verb: 'study',
    priority: 90,
    synergyTag: '敏锐心智协同 · 极速平复疲惫并理出笔记',
    title: '冷静休整：迅速平复精神疲惫',
    duration: 6,
    match: (cards) =>
      cards.some((c) => c.id === 'mental_fatigue') && cards.some((c) => c.id === 'sharp_mind'),
    previewText: '以「敏锐心智」有条不紊地归整杂念，迅速消除「精神疲惫」并顺手理出一份「课堂笔记」。',
    startText: '你合上书籍在湖底拱窗前静坐片刻，将散乱思绪重新纳入秩序。',
    resultText: '「精神疲惫」彻底褪去，思路恢复清明，顺手记下了一份「课堂笔记」。',
    consumeCardIds: ['mental_fatigue'],
    produce: [{ cardId: 'class_notes' }],
  },
  {
    id: 'study_fatigue_rest',
    verb: 'study',
    priority: 73,
    title: '闭目休息：平复精神疲惫',
    duration: 8,
    match: (cards) => cards.length === 1 && cards[0].id === 'mental_fatigue',
    previewText: '暂且合上手头书籍闭目休整，提前消除「精神疲惫」（搭配敏锐心智或找斯拉格霍恩饮茶可获额外收获）。',
    startText: '寝室帷幔低垂，湖水隔绝了外界喧嚣。你允许自己短暂地放下所有计划。',
    resultText: '倦意褪去，你的头脑重新恢复了平日的冷静。',
    consumeCardIds: ['mental_fatigue'],
    produce: [],
  },
  {
    id: 'study_owls_focused',
    verb: 'study',
    priority: 95,
    synergyTag: '敏锐心智协同 · 同步赢得「模范生声望」',
    title: '深钻五年级课业与 O.W.L.s',
    duration: 11,
    match: (cards) => cards.some((c) => c.id === 'owls_schedule') && cards.some((c) => c.id === 'sharp_mind'),
    previewText: '以「敏锐心智」高效完成五年级课业，在产出「课堂笔记」的同时获得「模范生声望」。',
    startText: '羽毛笔在羊皮纸上匀速滑过，你将各科考点逐一拆解，并在课上做出了天衣无缝的演示。',
    resultText: '课业进展顺畅。你整理出「课堂笔记」，并赢得了时效 60 秒的「模范生声望」。',
    consume: [],
    produce: [{ cardId: 'class_notes' }, { cardId: 'model_reputation' }],
    effects: { unlockVerb: 'explore', setFlag: 'studied_once', startTermClock: true, incStudyCount: true },
  },
  {
    id: 'study_diary_intro',
    verb: 'study',
    priority: 72,
    title: '审视 1942 黑色皮面日记本',
    duration: 9,
    match: (cards) => cards.length === 1 && cards[0].id === 'dark_diary',
    previewText: '在灯下端详这本空白的黑色日记，测试纸页对魔力墨水的承载特性。',
    startText: '你用魔杖尖轻叩封底烫金的 1942。它此刻仍是普通文具，但质地干燥致密，适合充当长期容器。',
    resultText: '你在扉页写下“T.M.里德尔”。纸面很快吸干了墨迹，你顺手记下了一份「课堂笔记」。',
    consume: [],
    produce: [{ cardId: 'class_notes' }],
    effects: { setFlag: 'inspected_diary' },
  },
  {
    id: 'study_owls_basic',
    verb: 'study',
    priority: 60,
    title: '日常上课与整理笔记',
    duration: 10,
    match: (cards) => cards.length === 1 && cards[0].id === 'owls_schedule',
    previewText: '按部就班完成五年级功课，获得「课堂笔记」（放入「敏锐心智」可同步获声望）。',
    startText: '午后阴沉多雨，你坐在教室前排，工整地记录着魔咒原理。',
    resultText: '合上墨水瓶时，一份条理清晰的「课堂笔记」已经整理妥当。',
    consume: [],
    produce: [{ cardId: 'class_notes' }],
    effects: { unlockVerb: 'explore', setFlag: 'studied_once', startTermClock: true, incStudyCount: true },
  },
  {
    id: 'study_sharp_mind',
    verb: 'study',
    priority: 50,
    title: '独自梳理思绪',
    duration: 10,
    match: (cards) => cards.length === 1 && cards[0].id === 'sharp_mind',
    previewText: '在斯莱特林公共休息室的幽暗湖光下整理魔咒笔记。',
    startText: '黑湖水波在拱窗外无声摇曳。你将今日听见的课程要点与魔咒结构逐条归档。',
    resultText: '思路愈发清晰，一份「课堂笔记」随之落成。',
    consume: [],
    produce: [{ cardId: 'class_notes' }],
    effects: { unlockVerb: 'explore', setFlag: 'studied_once', startTermClock: true, incStudyCount: true },
  },
  {
    id: 'study_generic_lore',
    verb: 'study',
    priority: 40,
    title: '复习已有笔记',
    duration: 11,
    match: (cards) => cards.length === 1 && (cards[0].aspects.arcana || 0) >= 1,
    previewText: '温习手头文献整理出一份「课堂笔记」（放入第二张同阶笔记可整合升阶）。',
    startText: '你在羊皮纸背面反复推导咒语节点，字迹克制而工整。',
    resultText: '反复温习后，你整理出了一份「课堂笔记」。',
    consume: [],
    produce: [{ cardId: 'class_notes' }],
  },

  // ========================================================================
  // 二、周旋（CONVERSE）：3 槽套话与作证、全负面风波化解、克制叙事、杜绝循环刷卡
  // ========================================================================
  // —— 在迪佩特校长面前嫁祸海格（2 槽缺位 vs 3 槽佐证加持！） ——
  {
    id: 'converse_dippet_frame_3slot',
    verb: 'converse',
    priority: 110,
    synergyTag: '三槽佐证支持 · 清空全桌一切隐患 + 警觉 -4 + 「校特殊贡献奖」',
    title: '确凿证词：在迪佩特校长面前彻底结案',
    duration: 13,
    match: (cards) =>
      cards.length === 3 &&
      cards.some((c) => c.id === 'dippet') &&
      cards.some((c) => c.id === 'aragog_evidence') &&
      cards.some((c) => ['charming_mask', 'prefect_badge', 'knights_circle', 'owls_certificate'].includes(c.id)),
    previewText: '携「阿辣哥的秘密」并佐以个人身份/证人背书向迪佩特校长举证海格。彻底化解停课危机、赢得「校特殊贡献奖」，同时清空桌上所有疑云、痕迹、流言与宵禁（警觉 -4）。',
    startText: '你在校长办公桌前条理清晰地陈述昨夜在地窖撞见八眼巨蛛的经过，辅以旁证与无可挑剔的过往履历，整套说辞毫无破绽。',
    resultText: '迪佩特校长当场拍板：海格被开除并折断魔杖，学校免于停课。你获颁「校特殊贡献奖」，校园里的流言、痕迹与宵禁随之烟消云散。',
    consumeCardIds: ['aragog_evidence', 'school_closure'],
    produce: [{ cardId: 'special_award', onlyIfMissing: true }, { cardId: 'model_reputation' }],
    effects: {
      setFlag: 'won_special_award',
      removeCardsById: ['school_closure', 'suspicion_card', 'exposed_trace', 'corridor_rumor', 'night_curfew'],
      reduceWatch: 4,
      whisper: '三槽佐证结案：你化解了停课危机、清空一切隐患，并获颁「校特殊贡献奖」。',
    },
  },
  {
    id: 'converse_dippet_frame_hagrid',
    verb: 'converse',
    priority: 108,
    synergyTag: '铁证嫁祸 · 化解停课危机 + 获颁「校特殊贡献奖」',
    title: '在迪佩特校长面前洗清嫌疑 · 举证海格',
    duration: 15,
    match: (cards) =>
      (cards.some((c) => c.id === 'dippet') && cards.some((c) => c.id === 'aragog_evidence')) ||
      (cards.some((c) => c.id === 'school_closure') && cards.some((c) => c.id === 'aragog_evidence')),
    previewText: '携「阿辣哥的秘密」面见迪佩特校长，将密室袭击归咎于鲁伯·海格，化解「停课危机」并赢得「校特殊贡献奖」（若先放校长与铁证，可在第三槽加放佐证一次性清空全桌隐患）。',
    startText: '你低着头站在壁炉前，语气温和而克制：“先生，我不愿怀疑同校同学……但昨夜我亲眼见到鲁伯·海格在地窖箱子里藏着一只巨蛛。”',
    resultText: '迪佩特校长松了口气。海格随后被开除，霍格沃茨免于停课，你也获颁了「校特殊贡献奖」；只是墙角边的邓布利多依旧保持着沉默。',
    consumeCardIds: ['aragog_evidence', 'school_closure'],
    produce: [{ cardId: 'special_award', onlyIfMissing: true }, { cardId: 'model_reputation' }],
    effects: {
      setFlag: 'won_special_award',
      removeCardsById: ['school_closure', 'suspicion_card'],
      reduceWatch: 2,
      whisper: '你成功将罪名推给海格，化解停课危机并获颁「校特殊贡献奖」。',
    },
  },

  // —— 炉边向斯拉格霍恩套问“魂器”（3 槽缓冲无痕 vs 2 槽缺位生疑！） ——
  {
    id: 'converse_slughorn_horcrux_reagent',
    verb: 'converse',
    priority: 109,
    synergyTag: '三槽材料缓冲 · 零疑云套出「魂器真相」 & 警觉 -1',
    title: '炉边赠礼：借禁林稀有材料套问“魂器”',
    duration: 14,
    match: (cards) =>
      cards.length === 3 &&
      cards.some((c) => c.id === 'slughorn') &&
      cards.some((c) => c.id === 'soul_treatise') &&
      cards.some((c) => c.id === 'forbidden_reagent'),
    previewText: '先将罕见的「禁林稀有材料」作为魔药标本赠予斯拉格霍恩，趁他心情大好之际顺势抛出「禁忌灵魂手稿」中的词条——零疑云套出「魂器真相」并降警觉 1 格。',
    startText: '装满微光毒液的水晶瓶令斯拉格霍恩眼底发亮。待他斟满第二杯蜂蜜酒，你才若无其事地问起那个生僻词：“魂器。”',
    resultText: '老教授神色微变，但看着桌上的珍稀药材与你无害的求知姿态，仍低声道出了分裂灵魂与杀戮的本质。你稳妥获得了「魂器真相」，未留半分疑云。',
    consumeCardIds: ['forbidden_reagent'],
    produce: [{ cardId: 'horcrux_hint', onlyIfMissing: true }],
    effects: {
      setFlag: 'learned_horcrux',
      unlockVerb: 'ritual',
      reduceWatch: 1,
      whisper: '借稀有材料缓冲，你毫无破绽地从斯拉格霍恩口中套出了「魂器真相」。',
    },
  },
  {
    id: 'converse_slughorn_horcrux_buffered',
    verb: 'converse',
    priority: 108,
    synergyTag: '三槽话术缓冲 · 零疑云套出「魂器真相」',
    title: '隐蔽试探：借表象掩护套出“魂器”',
    duration: 15,
    match: (cards) =>
      cards.length === 3 &&
      cards.some((c) => c.id === 'slughorn') &&
      cards.some((c) => c.id === 'soul_treatise') &&
      cards.some((c) => ['charming_mask', 'model_reputation', 'special_award'].includes(c.id)),
    previewText: '以「完美伪装」「模范生声望」或「校特殊贡献奖」作为第三槽缓冲，将提问伪装成纯粹的学术求知，零疑云套出「魂器真相」。',
    startText: '时钟敲过十一点。你保持着恰到好处的学生礼节，借平日积累的信任做铺垫，平静提起禁书里那句晦涩的“魂器”。',
    resultText: '斯拉格霍恩虽神色不安，却被你的沉稳神态说服，认定这只是学术探讨。他低声说出了以杀戮分裂灵魂的禁忌原理——你稳妥得到了「魂器真相」。',
    consume: [],
    produce: [{ cardId: 'horcrux_hint', onlyIfMissing: true }],
    effects: {
      setFlag: 'learned_horcrux',
      unlockVerb: 'ritual',
      whisper: '凭借稳妥的话术缓冲，你无痕套出了「魂器真相」。',
    },
  },
  {
    id: 'converse_slughorn_horcrux',
    verb: 'converse',
    priority: 107,
    title: '直探禁忌：向斯拉格霍恩追问“魂器”（第三槽缺位）',
    duration: 16,
    match: (cards) =>
      cards.some((c) => c.id === 'slughorn') && cards.some((c) => c.id === 'soul_treatise'),
    previewText: '未加话术或礼物缓冲，直接凭「禁忌灵魂手稿」向斯拉格霍恩追问“魂器”。虽能问出「魂器真相」，但生硬的试探会令老教授心生不安并留下「一丝疑云」（在第三槽放入完美伪装/禁林稀有材料/声望可避免）。',
    startText: '宾客散尽后，你直接摊开手头手稿，单刀直入地问道：“教授，我在文献里读到一个词……魂器。”',
    resultText: '斯拉格霍恩手中的酒杯猛地一晃。他最终还是吐露了分裂灵魂与杀戮的真相，但送你出门时神情仓皇难掩——你得到了「魂器真相」，桌上却也留下了「一丝疑云」。',
    consume: [],
    produce: [{ cardId: 'horcrux_hint', onlyIfMissing: true }, { cardId: 'suspicion_card' }],
    effects: {
      setFlag: 'learned_horcrux',
      unlockVerb: 'ritual',
      whisper: '你套出了「魂器真相」，但略显突兀的追问留下了「一丝疑云」。',
    },
  },

  // —— 鼻涕虫请柬的 6 路逐卡差异化协同（克制客观，无循环声望） ——
  {
    id: 'converse_slug_dinner_prefect',
    verb: 'converse',
    priority: 105,
    synergyTag: '级长徽章协同 · 缩短耗时 + 额外笔记 & 警觉 -1',
    title: '出席晚宴：斯莱特林级长的礼节',
    duration: 11,
    match: (cards) =>
      cards.some((c) => c.id === 'slug_invitation') && cards.some((c) => c.id === 'prefect_badge'),
    previewText: '佩戴「斯莱特林级长徽章」出席晚宴，斯拉格霍恩乐于向在场宾客介绍你的级长身份，更快完宴并借给你一份高年级笔记。',
    startText: '烛光落在胸前的银绿盾徽上。斯拉格霍恩微笑着向几位魔法部来客提起你稳重尽责的级长履历。',
    resultText: '晚宴气氛融洽。聚会结束时老教授顺手借给你一叠私藏的高年级讲义——你结识了「霍拉斯·斯拉格霍恩」，并收获声望与「课堂笔记」。',
    consumeCardIds: ['slug_invitation'],
    produce: [{ cardId: 'slughorn' }, { cardId: 'model_reputation' }, { cardId: 'class_notes' }],
    effects: {
      unlockVerb: 'explore',
      setFlag: 'met_slughorn',
      startTermClock: true,
      reduceWatch: 1,
      whisper: '你借级长身份顺利融入鼻涕虫俱乐部，并带回一份课堂笔记。',
    },
  },
  {
    id: 'converse_slug_dinner_mask',
    verb: 'converse',
    priority: 104,
    synergyTag: '完美伪装协同 · 宴上提前结识「阿布拉克萨斯·马尔福」',
    title: '出席晚宴：克制得体的完美伪装',
    duration: 12,
    match: (cards) =>
      cards.some((c) => c.id === 'slug_invitation') && cards.some((c) => c.id === 'charming_mask'),
    previewText: '以「完美伪装」步入鼻涕虫沙龙——得体的谈吐不仅赢得斯拉格霍恩的偏爱，也令同席的纯血少年阿布拉克萨斯主动与你搭话。',
    startText: '你在蜜饯与闲聊间分寸拿捏得恰到好处。斯拉格霍恩很满意，长桌另一端的阿布拉克萨斯也向你举了举杯。',
    resultText: '你结识了「霍拉斯·斯拉格霍恩」，同时在聚会结束后的走廊上顺势结交了「阿布拉克萨斯·马尔福」。',
    consumeCardIds: ['slug_invitation'],
    produce: [
      { cardId: 'slughorn' },
      { cardId: 'abraxas', onlyIfMissing: true },
      { cardId: 'model_reputation' },
    ],
    effects: {
      unlockVerb: 'explore',
      setFlag: 'met_slughorn',
      startTermClock: true,
      whisper: '你顺利融入鼻涕虫沙龙，并提前结识了「阿布拉克萨斯·马尔福」。',
    },
  },
  {
    id: 'converse_slug_dinner_mind',
    verb: 'converse',
    priority: 103,
    synergyTag: '敏锐心智协同 · 暗自记下宾客见闻，额外获笔记',
    title: '出席晚宴：静听席间旧闻',
    duration: 11,
    match: (cards) =>
      cards.some((c) => c.id === 'slug_invitation') && cards.some((c) => c.id === 'sharp_mind'),
    previewText: '以「敏锐心智」冷静留意宾客与教授的闲谈细节，将斯拉格霍恩的偏爱与高阶魔药见闻一并记下。',
    startText: '众人沉浸在蜜饯与客套之中，你却在微笑点头之余，默记下老教授提及的数册罕见魔药书籍。',
    resultText: '晚宴结束后，你结识了「霍拉斯·斯拉格霍恩」，并趁记忆清晰整理出一份「课堂笔记」。',
    consumeCardIds: ['slug_invitation'],
    produce: [{ cardId: 'slughorn' }, { cardId: 'model_reputation' }, { cardId: 'class_notes' }],
    effects: {
      unlockVerb: 'explore',
      setFlag: 'met_slughorn',
      startTermClock: true,
      whisper: '你在席间记下了很有价值的见闻，额外收获一份笔记。',
    },
  },
  {
    id: 'converse_slug_dinner_parsel',
    verb: 'converse',
    priority: 102,
    synergyTag: '蛇佬腔协同 · 暗藏血脉自持，额外获笔记',
    title: '出席晚宴：微笑背后的冷峻自持',
    duration: 12,
    match: (cards) =>
      cards.some((c) => c.id === 'slug_invitation') && cards.some((c) => c.id === 'parseltongue'),
    previewText: '在纯血子弟炫耀家世时保持不卑不亢的冷静克制，这种罕见的沉着令斯拉格霍恩对你刮目相看。',
    startText: '席间有人提起祖辈在魔法部的头衔，你只是平静点头举杯。老教授留意到你眼中毫不怯场的锋芒。',
    resultText: '你结识了「霍拉斯·斯拉格霍恩」，同时带回声望与一份「课堂笔记」。',
    consumeCardIds: ['slug_invitation'],
    produce: [{ cardId: 'slughorn' }, { cardId: 'model_reputation' }, { cardId: 'class_notes' }],
    effects: {
      unlockVerb: 'explore',
      setFlag: 'met_slughorn',
      startTermClock: true,
    },
  },
  {
    id: 'converse_slug_dinner_orphanage',
    verb: 'converse',
    priority: 101,
    synergyTag: '孤儿院记忆协同 · 借孤儿出身博得赏识好感，获双份声望',
    title: '出席晚宴：克制提及孤儿出身',
    duration: 12,
    match: (cards) =>
      cards.some((c) => c.id === 'slug_invitation') && cards.some((c) => c.id === 'orphanage_memory'),
    previewText: '在恰当时机轻描淡写提及孤儿院的孤儿出身，激起斯拉格霍恩的赏识之情，收获两份「模范生声望」。',
    startText: '当众人谈起庄园与古董时，你礼貌而坦然地垂下眼睫。斯拉格霍恩很有感触，称许你全凭自律走到今日。',
    resultText: '你结识了「霍拉斯·斯拉格霍恩」，并因自律自立的印象获得两份「模范生声望」。',
    consumeCardIds: ['slug_invitation'],
    produce: [{ cardId: 'slughorn' }, { cardId: 'model_reputation' }, { cardId: 'model_reputation' }],
    effects: {
      unlockVerb: 'explore',
      setFlag: 'met_slughorn',
      startTermClock: true,
    },
  },
  {
    id: 'converse_slug_dinner_reputation',
    verb: 'converse',
    priority: 100,
    synergyTag: '模范生声望协同 · 10s 极速赴宴 + 提前结识阿布拉克萨斯 & 笔记',
    title: '有备而来：携已有声望赴宴',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'slug_invitation') && cards.some((c) => c.id === 'model_reputation'),
    previewText: '借已有的「模范生声望」迅速切入沙龙核心，更快完宴并提前结识「阿布拉克萨斯·马尔福」与获取笔记。',
    startText: '推开办公室木门时，屋里已有几位教授先一步提及了你的课业表现，省去了冗长的自我介绍。',
    resultText: '你很快成为沙龙的常客，结识了「霍拉斯·斯拉格霍恩」与「阿布拉克萨斯·马尔福」，并带回一份笔记。',
    consumeCardIds: ['slug_invitation'],
    produce: [
      { cardId: 'slughorn' },
      { cardId: 'abraxas', onlyIfMissing: true },
      { cardId: 'class_notes' },
    ],
    effects: {
      unlockVerb: 'explore',
      setFlag: 'met_slughorn',
      startTermClock: true,
      reduceWatch: 1,
    },
  },
  {
    id: 'converse_slug_dinner',
    verb: 'converse',
    priority: 98,
    title: '出席晚宴：鼻涕虫俱乐部初夜',
    duration: 13,
    match: (cards) => cards.some((c) => c.id === 'slug_invitation'),
    previewText: '应邀前往斯拉格霍恩的办公室晚宴（放入级长徽章、完美伪装、敏锐心智或孤儿院记忆会触发各自专属结果）。',
    startText: '壁炉飘着菠萝蜜饯的甜香，斯拉格霍恩端着水晶杯，将你逐一介绍给同席宾客。',
    resultText: '晚宴结束时，斯拉格霍恩拍着你的肩膀称赞你的潜力。你礼貌道谢，同时记住了他书柜上几把铜锁的位置。',
    consumeCardIds: ['slug_invitation'],
    produce: [{ cardId: 'slughorn' }, { cardId: 'model_reputation' }],
    effects: {
      unlockVerb: 'explore',
      setFlag: 'met_slughorn',
      startTermClock: true,
      whisper: '你结识了「霍拉斯·斯拉格霍恩」。',
    },
  },

  // —— 终章中立结局 ——
  {
    id: 'converse_ending_perfect_mask_award',
    verb: 'converse',
    priority: 97,
    synergyTag: '终章抉择 · 携荣誉止步红线（中立结局）',
    title: '体面退场：携校特殊贡献奖合上日记',
    duration: 12,
    match: (cards) =>
      cards.some((c) => c.id === 'summer_departure') && cards.some((c) => c.id === 'special_award'),
    previewText: '【终章抉择】凭借「校特殊贡献奖」带来的稳固地位，收起空白黑皮日记与杀意，以体面的模范毕业生身份步入魔法界。',
    startText: '月台蒸汽弥漫。奖杯陈列室里仍留着你的银杯，你合上口袋里空白的 1942 日记本，向送行的教授点头告别。',
    resultText: '你选择把十六岁的野心留在霍格沃茨，以无可挑剔的优等生身份踏上列车。',
    consume: [],
    produce: [],
    effects: { triggerEnding: 'perfect_mask' },
  },
  {
    id: 'converse_ending_perfect_mask',
    verb: 'converse',
    priority: 96,
    synergyTag: '终章抉择 · 携全优成绩单止步红线（中立结局）',
    title: '全优毕业：合上空白日记',
    duration: 12,
    match: (cards) =>
      cards.some((c) => c.id === 'summer_departure') && cards.some((c) => c.id === 'owls_certificate'),
    previewText: '【终章抉择】拿着十二门全优的「O.W.L.s 成绩单」登上霍格沃茨特快，止步于分裂灵魂的红线之前。',
    startText: '汽笛长鸣。你摩挲过行李箱里的全优成绩单与尚未染血的空白黑皮日记，终究没有迈出最后一步。',
    resultText: '你选择了体面而克制的前途，把禁忌永远合在了纸页之外。',
    consume: [],
    produce: [],
    effects: { triggerEnding: 'perfect_mask' },
  },

  // —— 清理高危「暴露的痕迹」的 6 路逐卡差异化灭迹 ——
  {
    id: 'converse_erase_trace_award',
    verb: 'converse',
    priority: 97,
    synergyTag: '校特殊贡献奖协同 · 8s 清理痕迹 & 警觉 -2',
    title: '凭荣誉澄清：轻描淡写抹平痕迹',
    duration: 8,
    match: (cards) =>
      cards.some((c) => c.id === 'exposed_trace') && cards.some((c) => c.id === 'special_award'),
    previewText: '凭「校特殊贡献奖」带来的校内公信力将焦痕归结为防御咒演练残迹，迅速消除「暴露的痕迹」并令警觉 -2。',
    startText: '你当着管理员的面平静说明那处焦痕是先前协助排查校园安全时留下的魔咒残留，对方没有多问。',
    resultText: '「暴露的痕迹」被迅速清除，邓布利多的警觉随之回落两格。',
    consumeCardIds: ['exposed_trace'],
    produce: [],
    effects: { reduceWatch: 2, whisper: '你借校特殊贡献奖的公信力抹平了「暴露的痕迹」。' },
  },
  {
    id: 'converse_erase_trace_knights',
    verb: 'converse',
    priority: 96,
    synergyTag: '沃尔普吉斯骑士协同 · 8s 暗中清理 & 警觉 -2',
    title: '骑士善后：悄然销毁黑魔法残痕',
    duration: 8,
    match: (cards) =>
      cards.some((c) => c.id === 'exposed_trace') && cards.some((c) => c.id === 'knights_circle'),
    previewText: '命「沃尔普吉斯骑士」趁夜替换被灼焦的旧书桌与锁芯，彻底销毁「暴露的痕迹」并令警觉回落 2 格。',
    startText: '你的追随者分工行动：有人抹除残留魔力，有人调换借阅登记册，动作安静利落。',
    resultText: '物证被清理干净，「暴露的痕迹」彻底消失，调查线索随之断绝。',
    consumeCardIds: ['exposed_trace'],
    produce: [],
    effects: { reduceWatch: 2, whisper: '沃尔普吉斯骑士替你销毁了「暴露的痕迹」。' },
  },
  {
    id: 'converse_erase_trace_owls',
    verb: 'converse',
    priority: 95,
    synergyTag: '全优成绩单协同 · 9s 学术掩饰 & 警觉 -2',
    title: '学术掩饰：将其归为高阶魔咒练习',
    duration: 9,
    match: (cards) =>
      cards.some((c) => c.id === 'exposed_trace') && cards.some((c) => c.id === 'owls_certificate'),
    previewText: '凭「全优 O.W.L.s 成绩单」将焦痕解释为提前预习高年级防御咒的实验残迹，消除「暴露的痕迹」并降警觉 2 格。',
    startText: '你主动向任课教授呈交一份条理清晰的“反恶咒实验记录”，将那道焦痕纳入了正规课业范畴。',
    resultText: '教授认可了这份说明，「暴露的痕迹」随之消弭。',
    consumeCardIds: ['exposed_trace'],
    produce: [],
    effects: { reduceWatch: 2, whisper: '你用严谨的学术借口化解了「暴露的痕迹」。' },
  },
  {
    id: 'converse_erase_trace_prefect',
    verb: 'converse',
    priority: 95,
    synergyTag: '级长徽章协同 · 以巡夜处置为由清理痕迹',
    title: '级长上报：以巡夜为由亲手清理残迹',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'exposed_trace') && cards.some((c) => c.id === 'prefect_badge'),
    previewText: '佩戴「斯莱特林级长徽章」先发制人上报发现可疑焦痕并主动协助清理，抹除「暴露的痕迹」并降警觉 1 格。',
    startText: '你向教工汇报有人在熄灯后私自试咒，随即以级长身份亲手施放清理咒抹去了核心残留。',
    resultText: '最危险的线索在“协助排查”的名义下消失无踪。',
    consumeCardIds: ['exposed_trace'],
    produce: [],
    effects: { reduceWatch: 1, whisper: '你借级长巡夜职责清理了「暴露的痕迹」。' },
  },
  {
    id: 'converse_erase_trace_reputation',
    verb: 'converse',
    priority: 94,
    synergyTag: '消耗模范生声望 · 借信任换取暗中清理痕迹',
    title: '借声望善后：在无人设防的时段清理痕迹',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'exposed_trace') && cards.some((c) => c.id === 'model_reputation'),
    previewText: '动用当前积累的「模范生声望」（消耗）换取管理员信任，独自留下整理书库并彻底擦净「暴露的痕迹」。',
    startText: '管理员对你很放心，将书库备用钥匙暂交于你整理旧档案。你趁机用消除咒洗净了焦痕与黑魔法残留。',
    resultText: '天亮时一切恢复原状，「暴露的痕迹」已被清除。',
    consumeCardIds: ['exposed_trace', 'model_reputation'],
    produce: [],
    effects: { reduceWatch: 1, whisper: '你动用声望换来空档，彻底抹去了「暴露的痕迹」。' },
  },
  {
    id: 'converse_erase_trace_mask',
    verb: 'converse',
    priority: 93,
    synergyTag: '完美伪装协同 · 闲聊间暗中擦除焦痕',
    title: '借故周旋：在谈笑间抹净桌角残迹',
    duration: 11,
    match: (cards) =>
      cards.some((c) => c.id === 'exposed_trace') && cards.some((c) => c.id === 'charming_mask'),
    previewText: '凭「完美伪装」自然引开巡查教授的视线，同时在袖底施出无声清理咒抹掉「暴露的痕迹」。',
    startText: '你礼貌地迎上正欲细察桌角的教授，几句得体的请教转移了对方目光，袖中魔杖悄然抹平了黑魔法残迹。',
    resultText: '风波平稳渡过，那处「暴露的痕迹」已不复存在。',
    consumeCardIds: ['exposed_trace'],
    produce: [],
    effects: { reduceWatch: 1, whisper: '你在从容闲聊间暗中清除了「暴露的痕迹」。' },
  },

  // —— 抹平「一丝疑云」的 6 路逐卡差异化分支 ——
  {
    id: 'converse_clear_suspicion_award',
    verb: 'converse',
    priority: 96,
    synergyTag: '校特殊贡献奖协同 · 6s 清疑 & 警觉 -2',
    title: '荣誉背书：压平零星怀疑',
    duration: 6,
    match: (cards) =>
      cards.some((c) => c.id === 'suspicion_card') && cards.some((c) => c.id === 'special_award'),
    previewText: '凭「校特殊贡献奖」带来的校内威信迅速压下怀疑，短时间内抹平疑云并令警觉回落 2 格。',
    startText: '奖杯陈列室里仍摆着刻有你名字的纯银奖杯。几句平静的解释便令捕风捉影的询问自然止息。',
    resultText: '桌上的疑云迅速散去，半月形眼镜后的审视暂退两分。',
    consumeCardIds: ['suspicion_card'],
    produce: [],
    effects: { reduceWatch: 2, whisper: '校特殊贡献奖的背书压平了疑云，警觉回落 2 格。' },
  },
  {
    id: 'converse_clear_suspicion_knights',
    verb: 'converse',
    priority: 95,
    synergyTag: '沃尔普吉斯骑士协同 · 7s 不在场证明 & 警觉 -2',
    title: '骑士作证：严密的不在场证明',
    duration: 7,
    match: (cards) =>
      cards.some((c) => c.id === 'suspicion_card') && cards.some((c) => c.id === 'knights_circle'),
    previewText: '令「沃尔普吉斯骑士」统一口径替你作证，迅速消除疑云并令警觉回落 2 格。',
    startText: '阿布拉克萨斯与莱斯特兰奇不动声色地向巡查教授证实你整晚都在地窖辅导课业，细节彼此吻合。',
    resultText: '一致的证词令盘查无从继续，桌上的疑云随之消散。',
    consumeCardIds: ['suspicion_card'],
    produce: [],
    effects: { reduceWatch: 2, whisper: '骑士团的不在场证明抹平了疑云，警觉回落 2 格。' },
  },
  {
    id: 'converse_clear_suspicion_owls',
    verb: 'converse',
    priority: 95,
    synergyTag: '全优成绩单协同 · 7s 学术背书 & 警觉 -2',
    title: '成绩作保：以优异履历消除疑虑',
    duration: 7,
    match: (cards) =>
      cards.some((c) => c.id === 'suspicion_card') && cards.some((c) => c.id === 'owls_certificate'),
    previewText: '凭「全优 O.W.L.s 成绩单」的履历背书，将夜间行踪归结为核对参考书目，快速抹平疑云且警觉 -2。',
    startText: '你平静地说明昨夜是在查阅高阶论文书目。面对十二门全优的成绩单，教授们很快放下了盘问。',
    resultText: '学术履历替你挡下了不必要的追问，疑云散去，警觉回落两格。',
    consumeCardIds: ['suspicion_card'],
    produce: [],
    effects: { reduceWatch: 2, whisper: '全优成绩单替你化解了疑云，警觉回落 2 格。' },
  },
  {
    id: 'converse_clear_suspicion_prefect',
    verb: 'converse',
    priority: 94,
    synergyTag: '级长徽章协同 · 以正式巡夜报告解释',
    title: '级长报告：以巡夜记录解释痕迹',
    duration: 8,
    match: (cards) =>
      cards.some((c) => c.id === 'suspicion_card') && cards.some((c) => c.id === 'prefect_badge'),
    previewText: '凭「斯莱特林级长徽章」提交一份工整的午夜巡逻报告，将异样痕迹归咎于夜游的低年级生与皮皮鬼。',
    startText: '你主动敲开教工室的门，将一份措辞严谨的巡夜报告放在桌上，神情克制而认真。',
    resultText: '周密的巡夜报告打消了教工的顾虑，桌上的疑云悄然散去。',
    consumeCardIds: ['suspicion_card'],
    produce: [],
    effects: { reduceWatch: 1, whisper: '你以体面的巡夜报告抹平了疑云。' },
  },
  {
    id: 'converse_clear_suspicion_reputation',
    verb: 'converse',
    priority: 93,
    synergyTag: '消耗模范生声望 · 借校内口碑冲刷怀疑',
    title: '借口碑化解怀疑：借教工信任平息疑问',
    duration: 8,
    match: (cards) =>
      cards.some((c) => c.id === 'suspicion_card') && cards.some((c) => c.id === 'model_reputation'),
    previewText: '动用当前积累的「模范生声望」（消耗），让平日的正面口碑自然替你冲刷掉桌上的「一丝疑云」。',
    startText: '质疑才刚露头，便有几位一向赏识你的教授顺口替你说了公道话，盘问很快不了了之。',
    resultText: '靠着平日经营的口碑，这丝疑云悄然化解，警觉回落一分。',
    consumeCardIds: ['suspicion_card', 'model_reputation'],
    produce: [],
    effects: { reduceWatch: 1, whisper: '平日口碑替你化解了疑云。' },
  },
  {
    id: 'converse_clear_suspicion_mask',
    verb: 'converse',
    priority: 92,
    synergyTag: '完美伪装协同 · 以得体借口当场脱身',
    title: '完美伪装：无懈可击的礼貌借口',
    duration: 9,
    match: (cards) =>
      cards.some((c) => c.id === 'suspicion_card') && cards.some((c) => c.id === 'charming_mask'),
    previewText: '凭「完美伪装」迎上质疑目光，用温和克制的微笑与周全言辞将桌上的「一丝疑云」抹平。',
    startText: '你在走廊转角停步致意，语气诚恳平稳，几句话便将昨夜的细微异常解释得合情合理。',
    resultText: '没有人愿意深究这样一副挑不出毛病的举止。疑云逐渐散去，警觉回落一分。',
    consumeCardIds: ['suspicion_card'],
    produce: [],
    effects: { reduceWatch: 1, whisper: '你以完美伪装抹平了一丝疑云。' },
  },

  // —— 平息「流言蜚语」的 6 路逐卡差异化化解 ——
  {
    id: 'converse_rumor_award',
    verb: 'converse',
    priority: 95,
    synergyTag: '校特殊贡献奖协同 · 6s 平息流言 & 警觉 -2',
    title: '凭荣誉压平流言：荣誉令流言失色',
    duration: 6,
    match: (cards) =>
      cards.some((c) => c.id === 'corridor_rumor') && cards.some((c) => c.id === 'special_award'),
    previewText: '凭「校特殊贡献奖」带来的威望令走廊闲谈自行失去市场，极速消除「流言蜚语」且警觉 -2。',
    startText: '你只需如常走过礼堂长桌，关于你获得特殊贡献奖的事实本身就令零星流言显得站不住脚。',
    resultText: '「流言蜚语」很快平息，凝视警觉回落两格。',
    consumeCardIds: ['corridor_rumor'],
    produce: [],
    effects: { reduceWatch: 2, whisper: '校特殊贡献奖令走廊里的流言自行止息。' },
  },
  {
    id: 'converse_rumor_knights',
    verb: 'converse',
    priority: 94,
    synergyTag: '沃尔普吉斯骑士协同 · 7s 封口止谣 & 警觉 -1',
    title: '暗中封口：骑士团按平走廊议论',
    duration: 7,
    match: (cards) =>
      cards.some((c) => c.id === 'corridor_rumor') && cards.some((c) => c.id === 'knights_circle'),
    previewText: '由「沃尔普吉斯骑士」出面敲打带头嚼舌的高年级生，迅速按平「流言蜚语」并降警觉 1 格。',
    startText: '你甚至不必亲自露面。你的追随者在休息室门外与几名多嘴的学生低声交谈了两分钟。',
    resultText: '傍晚之前，走廊里再无人提起那些深夜传闻。',
    consumeCardIds: ['corridor_rumor'],
    produce: [],
    effects: { reduceWatch: 1, whisper: '沃尔普吉斯骑士替你按平了「流言蜚语」。' },
  },
  {
    id: 'converse_rumor_abraxas',
    verb: 'converse',
    priority: 93,
    synergyTag: '阿布拉克萨斯协同 · 借纯血圈话语权转移视线',
    title: '引导风向：阿布拉克萨斯改写茶余谈资',
    duration: 8,
    match: (cards) =>
      cards.some((c) => c.id === 'corridor_rumor') && cards.some((c) => c.id === 'abraxas'),
    previewText: '让「阿布拉克萨斯·马尔福」在纯血同学间散布新的社交轶闻，巧妙转移注意力并平息「流言蜚语」。',
    startText: '马尔福家的少年最擅长左右学校里的谈资风向。没过半日，走廊里议论的话题已换成了另一场学院纠纷。',
    resultText: '关于你的「流言蜚语」悄然退潮，警觉也减轻一分。',
    consumeCardIds: ['corridor_rumor'],
    produce: [],
    effects: { reduceWatch: 1, whisper: '阿布拉克萨斯替你转移了走廊上的流言风向。' },
  },
  {
    id: 'converse_rumor_prefect',
    verb: 'converse',
    priority: 92,
    synergyTag: '级长徽章协同 · 以校规提醒止住流言',
    title: '援引校规：以级长身份制止议论',
    duration: 9,
    match: (cards) =>
      cards.some((c) => c.id === 'corridor_rumor') && cards.some((c) => c.id === 'prefect_badge'),
    previewText: '以斯莱特林级长身份当众提醒走廊里聚众窃语的低年级生注意校规，直接止住「流言蜚语」。',
    startText: '你冷静而克制地提醒几个正在窃窃私语的学生回到自习室，语调里不带半分怒意却很有威慑力。',
    resultText: '「流言蜚语」在克制的纪律压力下迅速散去。',
    consumeCardIds: ['corridor_rumor'],
    produce: [],
    effects: { reduceWatch: 1 },
  },
  {
    id: 'converse_rumor_reputation',
    verb: 'converse',
    priority: 91,
    synergyTag: '消耗模范生声望 · 以公开善举冲淡流言',
    title: '模范表率：以公开表现冲淡议论',
    duration: 8,
    match: (cards) =>
      cards.some((c) => c.id === 'corridor_rumor') && cards.some((c) => c.id === 'model_reputation'),
    previewText: '消耗当前「模范生声望」公开辅导低年级课业，用无可指摘的公开形象冲淡「流言蜚语」。',
    startText: '你刻意选在图书馆人最多的桌前帮一年级生批改变形笔记，流言在众目睽睽之下显得荒谬。',
    resultText: '「流言蜚语」渐渐平息。',
    consumeCardIds: ['corridor_rumor', 'model_reputation'],
    produce: [],
    effects: { reduceWatch: 1 },
  },
  {
    id: 'converse_rumor_mask',
    verb: 'converse',
    priority: 90,
    synergyTag: '完美伪装协同 · 以自嘲笑谈化解议论',
    title: '从容应对：用完美伪装消解猜忌',
    duration: 9,
    match: (cards) =>
      cards.some((c) => c.id === 'corridor_rumor') && cards.some((c) => c.id === 'charming_mask'),
    previewText: '凭「完美伪装」在公共场合坦然把深夜聚会说成考前互助讨论，从容化解「流言蜚语」。',
    startText: '面对旁人的试探，你微笑着顺势邀请对方下次也来旁听备考讨论，坦荡得令传谣者反倒尴尬。',
    resultText: '「流言蜚语」很快失去了传播的兴味。',
    consumeCardIds: ['corridor_rumor'],
    produce: [],
    effects: { reduceWatch: 1 },
  },

  // —— 化解「深夜宵禁」的 5 路逐卡差异化应对 ——
  {
    id: 'converse_curfew_dippet',
    verb: 'converse',
    priority: 95,
    synergyTag: '迪佩特校长协同 · 7s 解除额外巡查 & 警觉 -2',
    title: '向校长建议：以备考压力劝撤宵禁',
    duration: 7,
    match: (cards) =>
      cards.some((c) => c.id === 'night_curfew') && cards.some((c) => c.id === 'dippet'),
    previewText: '向「阿曼多·迪佩特校长」婉言提及严苛宵禁影响了高年级生晚间备考与级长交接，顺利撤除「深夜宵禁」且警觉 -2。',
    startText: '你体贴地替五、七年级备考生反映情况。迪佩特校长听后点头，嘱咐管理员放松不必要的深夜排查。',
    resultText: '「深夜宵禁」很快撤除，凝视警觉也随之缓和两格。',
    consumeCardIds: ['night_curfew'],
    produce: [],
    effects: { reduceWatch: 2, whisper: '迪佩特校长采纳了你的建议，「深夜宵禁」已撤除。' },
  },
  {
    id: 'converse_curfew_award',
    verb: 'converse',
    priority: 94,
    synergyTag: '校特殊贡献奖协同 · 7s 凭荣誉获得夜间通行便利 & 警觉 -2',
    title: '通行便利：凭荣誉免受宵禁盘查',
    duration: 7,
    match: (cards) =>
      cards.some((c) => c.id === 'night_curfew') && cards.some((c) => c.id === 'special_award'),
    previewText: '凭「校特殊贡献奖」获得教工默许的夜间自由通行便利，轻松化解「深夜宵禁」并降警觉 2 格。',
    startText: '巡夜管理员见到你便客气地放行，甚至主动告诉你今夜各层巡逻的换班时刻。',
    resultText: '「深夜宵禁」对你不再构成任何阻碍。',
    consumeCardIds: ['night_curfew'],
    produce: [],
    effects: { reduceWatch: 2 },
  },
  {
    id: 'converse_curfew_prefect',
    verb: 'converse',
    priority: 93,
    synergyTag: '级长徽章协同 · 接管排班表并赢得声望',
    title: '接管排班：以级长身份统筹夜巡',
    duration: 9,
    match: (cards) =>
      cards.some((c) => c.id === 'night_curfew') && cards.some((c) => c.id === 'prefect_badge'),
    previewText: '主动以「斯莱特林级长徽章」承担宵禁排班整理，既摸清巡逻空档化解「深夜宵禁」，又顺手赢得「模范生声望」。',
    startText: '你主动提出帮管理员核对各学院级长的夜巡排班表，顺理成章把关键楼层的空档掌握在手里。',
    resultText: '「深夜宵禁」被顺势化解，你的尽职态度还带来了一份「模范生声望」。',
    consumeCardIds: ['night_curfew'],
    produce: [{ cardId: 'model_reputation' }],
    effects: { reduceWatch: 1 },
  },
  {
    id: 'converse_curfew_knights',
    verb: 'converse',
    priority: 92,
    synergyTag: '沃尔普吉斯骑士协同 · 暗道摸排绕开宵禁',
    title: '摸清盲区：骑士团标出巡夜死角',
    duration: 8,
    match: (cards) =>
      cards.some((c) => c.id === 'night_curfew') && cards.some((c) => c.id === 'knights_circle'),
    previewText: '令「沃尔普吉斯骑士」记录管理员巡夜路线并开启密道，悄然化解「深夜宵禁」并降警觉 1 格。',
    startText: '几名追随者分头守在旋转楼梯与画像后方，不过两夜便摸清了所有巡逻间隙。',
    resultText: '「深夜宵禁」的威胁被悄然绕开。',
    consumeCardIds: ['night_curfew'],
    produce: [],
    effects: { reduceWatch: 1 },
  },
  {
    id: 'converse_curfew_mask',
    verb: 'converse',
    priority: 91,
    synergyTag: '完美伪装协同 · 以温言套出巡夜安排',
    title: '温和套话：向看守打探宵禁松动时机',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'night_curfew') && cards.some((c) => c.id === 'charming_mask'),
    previewText: '凭「完美伪装」与抱怨夜班辛劳的管理员闲聊，不动声色地化解「深夜宵禁」带来的盘查压力。',
    startText: '你在走廊口礼貌地递上一句体谅闲聊，老人很快打开话匣，抱怨起过严的宵禁令自己疲惫不堪。',
    resultText: '盘查力度随之和缓，「深夜宵禁」不再构成困扰。',
    consumeCardIds: ['night_curfew'],
    produce: [],
    effects: { reduceWatch: 1 },
  },

  // —— 迪佩特校长的 5 路逐卡差异化交流（克制叙事、无声望循环） ——
  {
    id: 'converse_dippet_owls',
    verb: 'converse',
    priority: 92,
    synergyTag: '全优成绩单协同 · 警觉 -2 + 提前确认离校安排',
    title: '展示全优成绩单：稳固校长信赖',
    duration: 11,
    match: (cards) =>
      cards.some((c) => c.id === 'dippet') && cards.some((c) => c.id === 'owls_certificate'),
    previewText: '将「全优 O.W.L.s 成绩单」呈给阿曼多·迪佩特校长，稳固校方庇护，令警觉下降 2 格并获声望。',
    startText: '迪佩特校长戴上老花镜逐行审阅成绩单，对你的自律与勤勉点头致意。',
    resultText: '在老校长的信任之下，教工间的零星议论被压下两分，你也收下「模范生声望」。',
    consume: [],
    produce: [{ cardId: 'model_reputation' }, { cardId: 'summer_departure', onlyIfMissing: true }],
    effects: { reduceWatch: 2, whisper: '迪佩特校长对你的成绩单很满意，警觉下降 2 格。' },
  },
  {
    id: 'converse_dippet_closure_stall',
    verb: 'converse',
    priority: 91,
    synergyTag: '紧急斡旋 · 暂缓停课动议（彻底脱罪仍需「阿辣哥的秘密」）',
    title: '紧急斡旋：劝说暂缓停课',
    duration: 11,
    match: (cards) =>
      cards.some((c) => c.id === 'dippet') && cards.some((c) => c.id === 'school_closure'),
    previewText: '向迪佩特校长诚恳劝说不要匆忙停课，可暂降 1 格警觉；但唯有献上「阿辣哥的秘密」才能彻底解决危机并获荣誉。',
    startText: '你平静而克制地提及孤儿院的处境，老校长神色缓和下来，答应在彻底查清之前暂缓闭校决定。',
    resultText: '你争取到了一段缓冲窗口。接下来必须尽快把「阿辣哥的秘密」送到校长面前。',
    consume: [],
    produce: [{ cardId: 'model_reputation' }],
    effects: { reduceWatch: 1, whisper: '迪佩特校长同意暂缓停课，请尽快携「阿辣哥的秘密」前来结案。' },
  },
  {
    id: 'converse_dippet_mask',
    verb: 'converse',
    priority: 90,
    synergyTag: '完美伪装协同 · 以谦卑得体的言行压低警觉 -2',
    title: '礼貌拜访：维持老校长的信任',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'dippet') && cards.some((c) => c.id === 'charming_mask'),
    previewText: '在迪佩特校长面前保持孤儿院优等生克制而得体的姿态，令邓布利多警觉下降 2 格并获声望。',
    startText: '你替年迈的迪佩特校长斟满红茶，简短汇报了几项学院事务，言辞沉稳不显半分急躁。',
    resultText: '老校长十分满意，驳回了教工会上加强夜巡审查的提议。',
    consume: [],
    produce: [{ cardId: 'model_reputation' }],
    effects: { reduceWatch: 2 },
  },
  {
    id: 'converse_dippet_reputation',
    verb: 'converse',
    priority: 89,
    synergyTag: '消耗模范生声望 · 换取大幅警觉下降 -3 并平息宵禁/流言',
    title: '借声望周旋：以校内口碑安抚校长室',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'dippet') && cards.some((c) => c.id === 'model_reputation'),
    previewText: '消耗当前「模范生声望」向迪佩特校长呈交学期总结，换取警觉大幅回落 3 格，并一并平息桌上的「深夜宵禁」与「流言蜚语」。',
    startText: '迪佩特校长桌上正放着多位教授的正面评语。你顺势将近期校园里的几处小风波轻描淡写地带过。',
    resultText: '校长室的风向彻底站到你这一侧：警觉回落三格，多余的流言与宵禁也随之一并平息。',
    consumeCardIds: ['model_reputation'],
    produce: [],
    effects: {
      reduceWatch: 3,
      removeCardsById: ['night_curfew', 'corridor_rumor'],
      whisper: '借校内口碑向校长说明情况，凝视警觉大幅下降 3 格。',
    },
  },
  {
    id: 'converse_dippet_charm',
    verb: 'converse',
    priority: 88,
    title: '拜访阿曼多·迪佩特校长',
    duration: 12,
    match: (cards) => cards.some((c) => c.id === 'dippet'),
    previewText: '向老校长汇报级长事务（放入「阿辣哥的秘密」可嫁祸脱罪；放入完美伪装/声望/成绩单各有专属效果）。',
    startText: '你在校长办公室壁炉前简明汇报了斯莱特林近况，举止沉着有礼。',
    resultText: '迪佩特校长对你的沉稳表示赞许，顺手替你压下了几句闲话。',
    consume: [],
    produce: [{ cardId: 'model_reputation' }],
    effects: { reduceWatch: 1 },
  },

  // —— 斯拉格霍恩的 9 路逐卡差异化深谈（克制叙事、避免心得泛滥、赋予稀有材料与疲惫真实用途） ——
  {
    id: 'converse_slughorn_reagent',
    verb: 'converse',
    priority: 88,
    synergyTag: '消耗禁林稀有材料 · 换取「进阶魔咒心得」+ 声望 & 警觉 -2',
    title: '赠予稀有材料：换取魔药教授的私藏笔记',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'slughorn') && cards.some((c) => c.id === 'forbidden_reagent'),
    previewText: '将罕见的「禁林稀有材料」赠予嗜好收藏稀缺药材的斯拉格霍恩（消耗），换取他私藏的二阶「进阶魔咒心得」、声望并令警觉 -2。',
    startText: '看到水晶瓶里清亮微光的巨蛛残毒与银白尾毛，斯拉格霍恩顿时来了兴致，起身从上锁木柜中取出一册旧笔记作为回礼。',
    resultText: '各取所需的交易。你带走了二阶「进阶魔咒心得」与「模范生声望」，老教授也在教工间为你多说了几句好话。',
    consumeCardIds: ['forbidden_reagent'],
    produce: [{ cardId: 'deep_spellcraft' }, { cardId: 'model_reputation' }],
    effects: { reduceWatch: 2, whisper: '斯拉格霍恩对禁林稀有材料爱不释手，回赠了一份进阶心得。' },
  },
  {
    id: 'converse_slughorn_fatigue',
    verb: 'converse',
    priority: 87,
    synergyTag: '平复精神疲惫 · 暖茶小叙恢复精力并获声望',
    title: '炉边热茶：在斯拉格霍恩办公室稍作放松',
    duration: 8,
    match: (cards) =>
      cards.some((c) => c.id === 'slughorn') && cards.some((c) => c.id === 'mental_fatigue'),
    previewText: '借拜访的机会在斯拉格霍恩温暖的办公室小坐饮茶，迅速消除「精神疲惫」并顺带维持「模范生声望」。',
    startText: '老教授见你神色略显疲惫，热心地泡了一壶加了宁神草的红茶，劝你备考之余别忘了劳逸结合。',
    resultText: '暖饮下肚，「精神疲惫」悄然散去，你也带着老教授的好感从容离开。',
    consumeCardIds: ['mental_fatigue'],
    produce: [{ cardId: 'model_reputation' }],
  },
  {
    id: 'converse_slughorn_award',
    verb: 'converse',
    priority: 87,
    synergyTag: '校特殊贡献奖协同 · 9s 获双份笔记 & 警觉 -2',
    title: '携奖拜访：斯拉格霍恩赏识的学生',
    duration: 9,
    match: (cards) =>
      cards.some((c) => c.id === 'slughorn') && cards.some((c) => c.id === 'special_award'),
    previewText: '带着「校特殊贡献奖」拜访斯拉格霍恩，令老教授倍感有面子，赠予两份「课堂笔记」、声望并降警觉 2 格。',
    startText: '斯拉格霍恩兴致勃勃地把你的银杯端详了许久，顺口提起多位魔法部旧识的名字。',
    resultText: '他在愉悦中借给你两册高年级讲义批注，并在教工休息室里为你挡下了不少怀疑。',
    consume: [],
    produce: [{ cardId: 'class_notes' }, { cardId: 'class_notes' }, { cardId: 'model_reputation' }],
    effects: { reduceWatch: 2 },
  },
  {
    id: 'converse_slughorn_owls',
    verb: 'converse',
    priority: 86,
    synergyTag: '全优成绩单协同 · 10s 获双份笔记 & 警觉 -1',
    title: '展示成绩：魔药教授的讲义馈赠',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'slughorn') && cards.some((c) => c.id === 'owls_certificate'),
    previewText: '向斯拉格霍恩展示「全优 O.W.L.s 成绩单」，借阅他的进阶书目摘录，收获两份「课堂笔记」与声望。',
    startText: '斯拉格霍恩端着蜂蜜酒逐科念完十二个“优秀”，顺手从书架抽下几份高年级进阶讲义递给你。',
    resultText: '你在融洽交谈中记下要点，带着两份「课堂笔记」与声望离开。',
    consume: [],
    produce: [{ cardId: 'class_notes' }, { cardId: 'class_notes' }, { cardId: 'model_reputation' }],
    effects: { reduceWatch: 1 },
  },
  {
    id: 'converse_slughorn_prefect',
    verb: 'converse',
    priority: 85,
    synergyTag: '级长徽章协同 · 斯莱特林院长指点，获双份笔记',
    title: '拜访院长：斯莱特林级长的例行谈话',
    duration: 11,
    match: (cards) =>
      cards.some((c) => c.id === 'slughorn') && cards.some((c) => c.id === 'prefect_badge'),
    previewText: '以斯莱特林级长身份向本院院长请教课业与学院事务，获得两份「课堂笔记」、声望并降警觉 1 格。',
    startText: '同为斯莱特林的立场让谈话轻松许多。斯拉格霍恩顺带指点了几条魔药与变形交叉应用的诀窍。',
    resultText: '你带着两份「课堂笔记」与「模范生声望」离开地窖办公室。',
    consume: [],
    produce: [{ cardId: 'class_notes' }, { cardId: 'class_notes' }, { cardId: 'model_reputation' }],
    effects: { reduceWatch: 1 },
  },
  {
    id: 'converse_slughorn_mask',
    verb: 'converse',
    priority: 84,
    synergyTag: '完美伪装协同 · 温和奉承获两份笔记 & 警觉 -1',
    title: '炉边闲谈：恰如其分的恭维',
    duration: 11,
    match: (cards) =>
      cards.some((c) => c.id === 'slughorn') && cards.some((c) => c.id === 'charming_mask'),
    previewText: '以「完美伪装」耐心倾听老教授回忆昔日学生，在恰当时机引出魔咒话题，换取两份「课堂笔记」与声望。',
    startText: '你的每一句附和都落在他最乐于谈论的旧日人脉上。微醺之下，斯拉格霍恩大方分享了不少私房笔记。',
    resultText: '你带着两份「课堂笔记」与「模范生声望」从容离开，凝视警觉也减缓一分。',
    consume: [],
    produce: [{ cardId: 'class_notes' }, { cardId: 'class_notes' }, { cardId: 'model_reputation' }],
    effects: { reduceWatch: 1 },
  },
  {
    id: 'converse_slughorn_reputation',
    verb: 'converse',
    priority: 83,
    synergyTag: '消耗模范生声望 · 换取二阶「进阶魔咒心得」& 警觉 -2',
    title: '沙龙优待：以声望借阅珍藏手稿',
    duration: 11,
    match: (cards) =>
      cards.some((c) => c.id === 'slughorn') && cards.some((c) => c.id === 'model_reputation'),
    previewText: '消耗当前「模范生声望」博取斯拉格霍恩的特别礼遇，借阅其上锁书柜里的旧笔记，直接收获二阶「进阶魔咒心得」并降警觉 2 格。',
    startText: '面对备受欢迎的优秀学生，斯拉格霍恩很爽快地打开了玻璃柜门，允你摘抄其中一卷高阶旧稿。',
    resultText: '这趟喝茶交谈收获不小：你抄下了一份二阶「进阶魔咒心得」，凝视警觉也随之下降两格。',
    consumeCardIds: ['model_reputation'],
    produce: [{ cardId: 'deep_spellcraft' }],
    effects: { reduceWatch: 2 },
  },
  {
    id: 'converse_slughorn_forbidden',
    verb: 'converse',
    priority: 83,
    synergyTag: '禁书残页协同 · 旁敲侧击古拉丁术语，获进阶心得',
    title: '请教术语：隐去出处向教授询问',
    duration: 11,
    match: (cards) =>
      cards.some((c) => c.id === 'slughorn') && cards.some((c) => c.id === 'forbidden_scroll'),
    previewText: '隐去「禁书残页」的来源，仅摘出几个冷僻拉丁词向斯拉格霍恩求教，换取一份二阶「进阶魔咒心得」。',
    startText: '你声称是在旧书铺偶见的古语词条。斯拉格霍恩略一挑眉，终究没忍住展示自己对古老魔法书的渊博见识。',
    resultText: '一番点到即止的请教帮你解开了几处疑惑，整理出一份「进阶魔咒心得」。',
    consume: [],
    produce: [{ cardId: 'deep_spellcraft' }],
  },
  {
    id: 'converse_slughorn_deep',
    verb: 'converse',
    priority: 83,
    synergyTag: '魔咒心得协同 · 切磋推导换取霍格莫德门路与双份声望',
    title: '探讨理论：以高阶见解赢得赏识',
    duration: 11,
    match: (cards) =>
      cards.some((c) => c.id === 'slughorn') && cards.some((c) => c.id === 'deep_spellcraft'),
    previewText: '携「进阶魔咒心得」与斯拉格霍恩切磋魔药与魔咒交汇原理，换取两份「模范生声望」与霍格莫德人脉线索。',
    startText: '你指着羊皮纸上几处精炼推导虚心求教，老教授很欣赏你的严谨，顺口提到了霍格莫德一位懂黑魔法旧书的老熟人。',
    resultText: '切磋令你在教工圈口碑更稳，获得了「模范生声望」与霍格莫德村的门路。',
    consume: [],
    produce: [{ cardId: 'model_reputation' }, { cardId: 'hogsmeade', onlyIfMissing: true }],
    effects: { reduceWatch: 1 },
  },
  {
    id: 'converse_slughorn_charm',
    verb: 'converse',
    priority: 82,
    title: '拜访斯拉格霍恩',
    duration: 11,
    match: (cards) => cards.some((c) => c.id === 'slughorn'),
    previewText: '与魔药课教授例行闲聊（放入「禁忌灵魂手稿」可套问魂器；放入「禁林稀有材料」「完美伪装」「精神疲惫」等各有专属效果）。',
    startText: '你恰到好处地聊起他早年赏识的学生的近况，老教授果然兴致勃勃地接过了话头。',
    resultText: '交谈很顺畅，你获得了一份「模范生声望」与「课堂笔记」。',
    consume: [],
    produce: [{ cardId: 'model_reputation' }, { cardId: 'class_notes' }],
  },

  // —— 组建「沃尔普吉斯骑士」的 3 路逐卡差异化叙事 ——
  {
    id: 'converse_form_knights_prefect',
    verb: 'converse',
    priority: 86,
    synergyTag: '级长身份协同 · 组建「沃尔普吉斯骑士」',
    title: '确立秩序：以级长身份招揽纯血同学',
    duration: 12,
    match: (cards) =>
      cards.some((c) => c.id === 'abraxas') && cards.some((c) => c.id === 'prefect_badge'),
    previewText: '借斯莱特林级长的威信在地窖立下暗规，阿布拉克萨斯引荐莱斯特兰奇与诺特等人聚集在你身边，结成「沃尔普吉斯骑士」。',
    startText: '熄灯之后，你在黑湖拱窗前摩挲着银绿徽章。阿布拉克萨斯领着四名纯血高年级生步入阴影，听从你的安排。',
    resultText: '「沃尔普吉斯骑士」就此成形。此后禁书区望风、尾随盯梢与不在场证明都有了可靠人手。',
    consumeCardIds: ['abraxas'],
    produce: [{ cardId: 'knights_circle', onlyIfMissing: true }, { cardId: 'model_reputation' }],
    effects: {
      setFlag: 'formed_knights',
      whisper: '「沃尔普吉斯骑士」在地窖暗影中正式成形。',
    },
  },
  {
    id: 'converse_form_knights_mind',
    verb: 'converse',
    priority: 86,
    synergyTag: '敏锐心智协同 · 洞察软肋组建「沃尔普吉斯骑士」',
    title: '洞悉野心：以冷静锋芒折服纯血派',
    duration: 12,
    match: (cards) =>
      cards.some((c) => c.id === 'abraxas') && cards.some((c) => c.id === 'sharp_mind'),
    previewText: '以「敏锐心智」点破几名纯血少年各自的顾虑与盘算，令阿布拉克萨斯与同党甘愿听命，结成「沃尔普吉斯骑士」。',
    startText: '你没有提高音量，只是逐一道出莱斯特兰奇与罗齐尔家族近期在魔法部谋求的筹码。休息室角落一时陷入沉默。',
    resultText: '他们很快意识到追随你是更有利的选择。「沃尔普吉斯骑士」就此听从安排。',
    consumeCardIds: ['abraxas'],
    produce: [{ cardId: 'knights_circle', onlyIfMissing: true }, { cardId: 'model_reputation' }],
    effects: {
      setFlag: 'formed_knights',
      whisper: '你折服了地窖里的纯血圈子，「沃尔普吉斯骑士」开始听从安排。',
    },
  },
  {
    id: 'converse_form_knights_blood',
    verb: 'converse',
    priority: 86,
    synergyTag: '血脉线索协同 · 以斯莱特林传承结成「沃尔普吉斯骑士」',
    title: '血脉默契：以斯莱特林渊源结成小圈子',
    duration: 12,
    match: (cards) =>
      cards.some((c) => c.id === 'abraxas') && cards.some((c) => c.id === 'riddle_doubt'),
    previewText: '面对纯血圈对陌生姓氏的暗中打量，你以冷淡笃定的姿态暗示自己与萨拉查·斯莱特林的渊源，促使众人结成「沃尔普吉斯骑士」。',
    startText: '你把对麻瓜姓氏的厌恶化作毫不掩饰的疏离与压迫。阿布拉克萨斯隐约察觉了你的血脉背景，率先表态效忠。',
    resultText: '再无人私下议论“里德尔”的来历。「沃尔普吉斯骑士」正式集结在你身边。',
    consumeCardIds: ['abraxas'],
    produce: [{ cardId: 'knights_circle', onlyIfMissing: true }, { cardId: 'model_reputation' }],
    effects: {
      setFlag: 'formed_knights',
      whisper: '纯血同学向你的血脉低头，「沃尔普吉斯骑士」正式结成。',
    },
  },

  // —— 地窖笼络同学的 3 路逐卡差异化立威 ——
  {
    id: 'converse_recruit_prefect_mask',
    verb: 'converse',
    priority: 81,
    synergyTag: '级长徽章 × 完美伪装协同 · 10s 结交阿布拉克萨斯 + 笔记 & 警觉 -1',
    title: '地窖交际：身份与礼节并用',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'prefect_badge') && cards.some((c) => c.id === 'charming_mask'),
    previewText: '兼具「斯莱特林级长徽章」的身份与「完美伪装」的分寸感，迅速结识「阿布拉克萨斯·马尔福」并获笔记与降警觉。',
    startText: '你轻整胸前银绿徽章，语调平缓却不容打断。壁炉旁原本散漫的高年级生很快安静下来。',
    resultText: '阿布拉克萨斯·马尔福率先起身向你示好，同学也递来一份整理好的魔咒笔记。',
    consume: [],
    produce: [
      { cardId: 'abraxas', onlyIfMissing: true },
      { cardId: 'model_reputation' },
      { cardId: 'class_notes' },
    ],
    effects: {
      setFlag: 'recruited_abraxas',
      unlockVerb: 'explore',
      startTermClock: true,
      reduceWatch: 1,
    },
  },
  {
    id: 'converse_recruit_mind',
    verb: 'converse',
    priority: 81,
    synergyTag: '敏锐心智协同 · 看穿纯血盘算，10s 结识阿布拉克萨斯 + 笔记',
    title: '冷眼观察：精准拿捏同学心思',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'sharp_mind') &&
      cards.some((c) => c.id === 'prefect_badge' || c.id === 'charming_mask'),
    previewText: '以「敏锐心智」看清纯血子弟的虚荣与利益关切，几句简短点拨便令阿布拉克萨斯主动靠拢。',
    startText: '你不盲目附和纯血同学的空谈，只用最简短的话点出他们课业与社交上的疏漏。',
    resultText: '阿布拉克萨斯·马尔福主动引你为盟友，并借出一份家族书房的魔咒笔记。',
    consume: [],
    produce: [
      { cardId: 'abraxas', onlyIfMissing: true },
      { cardId: 'model_reputation' },
      { cardId: 'class_notes' },
    ],
    effects: {
      setFlag: 'recruited_abraxas',
      unlockVerb: 'explore',
      startTermClock: true,
      reduceWatch: 1,
    },
  },
  {
    id: 'converse_recruit_reputation',
    verb: 'converse',
    priority: 81,
    synergyTag: '消耗模范生声望 · 迅速收服同学 + 开启霍格莫德线索 & 警觉 -2',
    title: '借声望扩大影响：以已有声望收拢地窖人脉',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'model_reputation') &&
      cards.some((c) => c.id === 'prefect_badge' || c.id === 'charming_mask'),
    previewText: '动用当前「模范生声望」（消耗）在地窖确立威望，结识「阿布拉克萨斯·马尔福」、提前打通「霍格莫德村」门路并降警觉 2 格。',
    startText: '斯莱特林向来重视实绩。看到连校长与魔药教授都器重的你，原本持观望态度的纯血同学纷纷表态靠拢。',
    resultText: '阿布拉克萨斯·马尔福当面示好，并透露了霍格莫德旧书摊的门路。',
    consumeCardIds: ['model_reputation'],
    produce: [
      { cardId: 'abraxas', onlyIfMissing: true },
      { cardId: 'hogsmeade', onlyIfMissing: true },
      { cardId: 'class_notes' },
    ],
    effects: {
      setFlag: 'recruited_abraxas',
      unlockVerb: 'explore',
      startTermClock: true,
      reduceWatch: 2,
    },
  },
  {
    id: 'converse_recruit_abraxas',
    verb: 'converse',
    priority: 80,
    title: '结交斯莱特林纯血同学',
    duration: 13,
    match: (cards) =>
      (cards.some((c) => c.id === 'prefect_badge') || cards.some((c) => c.id === 'charming_mask')) &&
      !cards.some((c) =>
        [
          'suspicion_card',
          'exposed_trace',
          'corridor_rumor',
          'night_curfew',
          'school_closure',
          'slughorn',
          'dippet',
          'abraxas',
          'knights_circle',
          'hagrid',
          'slug_invitation',
        ].includes(c.id)
      ),
    previewText: '在斯莱特林公共休息室的炉火旁结交纯血同学，结识「阿布拉克萨斯·马尔福」（可再搭另一张筹码触发专属效果）。',
    startText: '你并不刻意讨好傲慢的纯血子弟，只是准确点出他们各自的盘算，静候他们主动靠拢。',
    resultText: '阿布拉克萨斯·马尔福率先向你举杯。此后，你在暗处便多了一双可靠的耳目。',
    consume: [],
    produce: [{ cardId: 'abraxas', onlyIfMissing: true }, { cardId: 'model_reputation' }],
    effects: { setFlag: 'recruited_abraxas', unlockVerb: 'explore', startTermClock: true },
  },
  {
    id: 'converse_knights_favor',
    verb: 'converse',
    priority: 76,
    title: '指派沃尔普吉斯骑士打探风声',
    duration: 11,
    match: (cards) => cards.some((c) => c.id === 'knights_circle'),
    previewText: '命追随者在校园与霍格莫德替你收集动向并按平不利风声（警觉 -1）。',
    startText: '几句低声吩咐之后，你的追随者各自散入走廊与长桌之间。',
    resultText: '傍晚前，不利流言已悄然平息，你也收到了霍格莫德的最新消息。',
    consume: [],
    produce: [{ cardId: 'model_reputation' }, { cardId: 'hogsmeade', onlyIfMissing: true }],
    effects: { reduceWatch: 1 },
  },
  {
    id: 'converse_abraxas_favor',
    verb: 'converse',
    priority: 75,
    title: '命阿布拉克萨斯打探风声',
    duration: 11,
    match: (cards) => cards.some((c) => c.id === 'abraxas'),
    previewText: '指派阿布拉克萨斯打探霍格莫德旧闻（若同时放入级长徽章、敏锐心智或姓氏污点，可组建「沃尔普吉斯骑士」）。',
    startText: '只需一个示意，阿布拉克萨斯便会意点头，转身离开休息室。',
    resultText: '傍晚前，他带回了通往霍格莫德暗角的字条，并在同学间替你维护了体面口碑。',
    consume: [],
    produce: [{ cardId: 'model_reputation' }, { cardId: 'hogsmeade', onlyIfMissing: true }],
    effects: { reduceWatch: 1 },
  },

  // —— 与海格的 4 路差异化周旋（温和套话、绝不直接绕过夜游尾随！） ——
  {
    id: 'converse_hagrid_reagent',
    verb: 'converse',
    priority: 73,
    synergyTag: '禁林稀有材料协同 · 借话题松懈防备，获声望 & 警觉 -1',
    title: '顺势搭话：向海格打听禁林生物',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'hagrid') && cards.some((c) => c.id === 'forbidden_reagent'),
    previewText: '借手头的「禁林稀有材料」与海格闲聊神奇生物习性，套出他夜里喂食的准确时段（实际拿到铁证仍需在「夜游」中尾随他）。',
    startText: '你假作好奇地请教林中巨蛛习性，憨直的海格果然没多设防，说漏了每晚熄灯后去地窖暗间的习惯。',
    resultText: '你已掌握他的行动规律。接下来只需在「夜游」中亲自尾随「鲁伯·海格」，就能当场抓获。',
    consume: [],
    produce: [{ cardId: 'model_reputation' }],
    effects: { reduceWatch: 1 },
  },
  {
    id: 'converse_hagrid_mask',
    verb: 'converse',
    priority: 72,
    synergyTag: '完美伪装协同 · 温和套出作息并换取禁林稀有材料',
    title: '温和关切：令海格放下戒心',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'hagrid') && cards.some((c) => c.id === 'charming_mask'),
    previewText: '凭「完美伪装」顺手帮海格捡起掉落的怪兽图鉴，赢得他的朴实好感并获赠一份「禁林稀有材料」（拿到铁证仍需「夜游」尾随）。',
    startText: '你语气温和地提醒他小心走廊泥脚印。憨厚的男孩感激不尽，随手从大衣兜里塞给你一撮在禁林捡到的银毛标本。',
    resultText: '海格对你毫无戒备，临走还送出一份「禁林稀有材料」。等夜深人静时，在「夜游」中尾随他便可拿到铁证。',
    consume: [],
    produce: [{ cardId: 'forbidden_reagent' }],
  },
  {
    id: 'converse_hagrid_prefect',
    verb: 'converse',
    priority: 71,
    synergyTag: '级长徽章协同 · 以例行提醒敲打海格，获声望',
    title: '级长提醒：告诫海格别再夜闯禁林',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'hagrid') && cards.some((c) => c.id === 'prefect_badge'),
    previewText: '以级长身份当众温和叮嘱海格夜间不要靠近禁林，在教授眼中留下尽职印象（获声望；取证需在「夜游」中尾随海格）。',
    startText: '海格见到你的级长徽章顿时支吾起来，连忙把鼓囊囊的口袋往身后藏。',
    resultText: '他的慌张印证了你的判断。你顺手收获了「模范生声望」，下一步可在「夜游」中尾随他拿到确凿证据。',
    consume: [],
    produce: [{ cardId: 'model_reputation' }],
  },
  {
    id: 'converse_hagrid_chat',
    verb: 'converse',
    priority: 70,
    title: '与鲁伯·海格搭话',
    duration: 11,
    match: (cards) => cards.some((c) => c.id === 'hagrid'),
    previewText: '随口试探这位三年级混血巨人男孩近来往地窖藏了什么活物（拿到「阿辣哥的秘密」需将他投入「夜游」尾随）。',
    startText: '你保持着礼貌距离与他闲聊几句，留意到他衣袖上沾着粗硬的灰白蛛丝。',
    resultText: '海格确实在私养某种大型危险生物。将「鲁伯·海格」放入「夜游」悄悄尾随，便可拿到铁证。',
    consume: [],
    produce: [{ cardId: 'forbidden_forest', onlyIfMissing: true }],
  },

  // ========================================================================
  // 三、夜游（EXPLORE）：禁书区 3 槽定向、禁林 3 槽采集（不跳海格/不产心得）、尾随海格 5 路
  // ========================================================================
  {
    id: 'explore_summer_to_hangleton',
    verb: 'explore',
    priority: 105,
    synergyTag: '延伸终局开启 · 前往 1943 夏小汉格顿',
    title: '1943 夏·前往小汉格顿追查身世',
    duration: 15,
    match: (cards) =>
      cards.some((c) => c.id === 'summer_departure') && cards.some((c) => c.id === 'gaunt_heritage'),
    previewText: '【延伸终局支线】离开霍格沃茨特快，沿冈特血脉线索前往小汉格顿，查访那座破败木屋与山坡上的里德尔府。',
    startText: '盛夏暮雨落在英格兰乡间泥路上。你穿过齐腰杂草，望见山坡灯火通明的宅邸与林间钉着死蛇的破旧木屋。',
    resultText: '你抵达了「1943夏·小汉格顿」。携「蛇佬腔低语」推开冈特老宅木门，即可了结这段血脉旧账。',
    consumeCardIds: ['summer_departure'],
    produce: [{ cardId: 'little_hangleton', onlyIfMissing: true }],
    effects: {
      setFlag: 'reached_hangleton',
      whisper: '延伸终局开启：你已抵达「1943夏·小汉格顿」。',
    },
  },
  {
    id: 'explore_gaunt_shack',
    verb: 'explore',
    priority: 104,
    synergyTag: '蛇语震慑 · 夺取「冈特黑石金戒」',
    title: '清算旧账：冈特老宅与里德尔府',
    duration: 18,
    match: (cards) =>
      cards.some((c) => c.id === 'little_hangleton') && cards.some((c) => c.id === 'parseltongue'),
    previewText: '以蛇佬腔震慑莫芬·冈特、取走佩弗利尔黑石金戒，并清算山坡上的麻瓜生父一家。',
    startText: '腐朽木门在蛇语中敞开。你冷漠取走舅舅指上的黑石金戒、篡改他的记忆，随后提杖走向山坡宅邸。',
    resultText: '夏夜归于沉寂，那个麻瓜姓氏被彻底抹除。「冈特黑石金戒」已握在掌中，可在「仪式」中与「魂器真相」及完整手稿一同施法。',
    consumeCardIds: ['little_hangleton'],
    produce: [{ cardId: 'gaunt_ring', onlyIfMissing: true }],
    effects: {
      setFlag: 'seized_gaunt_ring',
      unlockVerb: 'ritual',
      whisper: '你夺得了「冈特黑石金戒」，可步入「仪式」推进第二结局《冈特之血》。',
    },
  },
  {
    id: 'explore_find_lavatory',
    verb: 'explore',
    priority: 102,
    synergyTag: '蛇语寻踪 · 锁定「二楼女生盥洗室」与桃金娘',
    title: '循蛇声锁定密室入口',
    duration: 14,
    match: (cards) =>
      cards.some((c) => c.id === 'heir_rumor') && cards.some((c) => c.id === 'parseltongue'),
    previewText: '顺着石壁管道深处的嘶鸣逐层搜寻，锁定萨拉查·斯莱特林密室的真正入口。',
    startText: '你在昏暗的二楼走廊停步。废弃女生盥洗室里传来女孩的啜泣，中央铜水龙头侧面蚀刻着一条细小银蛇。',
    resultText: '「二楼女生盥洗室」正是密室入口，躲在隔间里的「哭泣的桃金娘」尚未察觉门外有人。',
    consume: [],
    produce: [
      { cardId: 'girls_lavatory', onlyIfMissing: true },
      { cardId: 'myrtle', onlyIfMissing: true },
    ],
    effects: {
      setFlag: 'found_lavatory',
      unlockVerb: 'ritual',
      whisper: '密室入口已锁定：「二楼女生盥洗室」与「哭泣的桃金娘」出现在桌面上。',
    },
  },
  {
    id: 'explore_heir_prefect',
    verb: 'explore',
    priority: 101,
    synergyTag: '级长巡夜 · 借巡夜排查锁定密室入口 + 声望',
    title: '级长暗查：逐层排查密室旧址',
    duration: 13,
    match: (cards) =>
      cards.some((c) => c.id === 'heir_rumor') && cards.some((c) => c.id === 'prefect_badge'),
    previewText: '以斯莱特林级长巡逻为由排查城堡废弃楼道，锁定「二楼女生盥洗室」并顺带获得「模范生声望」。',
    startText: '你提着夜灯堂而皇之地走过冷清走廊，最终在二楼那间水渍斑驳的废弃盥洗室前停步。',
    resultText: '你找到了刻着细小银蛇的铜龙头与隔间里的「哭泣的桃金娘」，过程未惹起任何注意。',
    consume: [],
    produce: [
      { cardId: 'girls_lavatory', onlyIfMissing: true },
      { cardId: 'myrtle', onlyIfMissing: true },
      { cardId: 'model_reputation' },
    ],
    effects: {
      setFlag: 'found_lavatory',
      unlockVerb: 'ritual',
      whisper: '趁级长巡逻的机会，你悄然锁定了「二楼女生盥洗室」。',
    },
  },

  // —— 霍格莫德村的 5 路逐卡差异化探索（黑市随机抽取原著限时禁书） ——
  {
    id: 'explore_hogsmeade_riddle',
    verb: 'explore',
    priority: 99,
    synergyTag: '姓氏污点协同 · 追查纯血旧报揭晓「冈特血脉真相」',
    title: '霍格莫德暗访：查无“里德尔”的旧报追踪',
    duration: 13,
    match: (cards) =>
      cards.some((c) => c.id === 'hogsmeade') && cards.some((c) => c.id === 'riddle_doubt'),
    previewText: '带着纯血名录查无“里德尔”的疑问步入猪头酒吧暗角，向老书商打探没落的蛇佬腔纯血家族，查明「冈特血脉真相」。',
    startText: '风雪拍打着布满灰尘的窗框。你推过几枚银西可，冷静询问过去二十年间有哪些古老的蛇佬腔家族在乡间彻底败落。',
    resultText: '老书商神色迟疑片刻，报出了小汉格顿“冈特”一姓。你拼出了完整的「冈特血脉真相」。',
    consume: [],
    produce: [{ cardId: 'gaunt_heritage', onlyIfMissing: true }],
    effects: {
      setFlag: 'discovered_gaunt',
      whisper: '你从旧闻中查明了「冈特血脉真相」（满足 1943 夏延伸线条件）。',
    },
  },
  {
    id: 'explore_hogsmeade_orphanage',
    verb: 'explore',
    priority: 98,
    synergyTag: '孤儿院记忆协同 · 循生母旧迹查明「冈特血脉真相」',
    title: '霍格莫德暗访：追查十六年前的生母旧迹',
    duration: 14,
    match: (cards) =>
      cards.some((c) => c.id === 'hogsmeade') && cards.some((c) => c.id === 'orphanage_memory'),
    previewText: '凭孤儿院零星记忆打听十六年前在伦敦寒冬典当古物并离世的落魄女巫，查明母亲梅洛普·冈特的真实血脉。',
    startText: '你在三把扫帚后巷拦截了一名曾混迹翻倒巷的老药贩，平静提起当年典当斯莱特林挂坠盒的女子。',
    resultText: '老药贩失口道出了“梅洛普·冈特”与小汉格顿的老宅地名。「冈特血脉真相」已水落石出。',
    consume: [],
    produce: [{ cardId: 'gaunt_heritage', onlyIfMissing: true }],
    effects: {
      setFlag: 'discovered_gaunt',
      whisper: '循生母旧迹追踪成功，你查明了「冈特血脉真相」。',
    },
  },
  {
    id: 'explore_hogsmeade_knights',
    verb: 'explore',
    priority: 97,
    synergyTag: '沃尔普吉斯骑士协同 · 11s 暗巷租借随机原著禁书 + 笔记',
    title: '骑士清场：猪头酒吧后巷的暗市交易',
    duration: 11,
    match: (cards) =>
      cards.some((c) => c.id === 'hogsmeade') && cards.some((c) => c.id === 'knights_circle'),
    previewText: '沃尔普吉斯骑士守住猪头酒吧后巷，暗商按随机顺序借给你一册限时 1 月的原著禁书并附赠高阶抄录笔记。',
    startText: '几名斯莱特林高年级生静立在巷口。黑市书商没有多问，双手递出包在油布里的旧书与手抄笔记。',
    resultText: '你带回了一册限时 1 月的原著禁书与课堂笔记。',
    consume: [],
    produce: [],
    resolveOutcome: (state) => {
      const bookId = state.drawNextRestrictedBook();
      const bookName = CARDS[bookId]?.name || '原著禁书';
      return {
        resultText: `交易安静迅速。骑士团替你带回了一册必须在 1 个月内归还的${bookName}，以及一份「课堂笔记」。`,
        produce: [{ cardId: bookId }, { cardId: 'class_notes' }, { cardId: 'model_reputation' }],
        effects: {
          setFlag: 'visited_hogsmeade',
          whisper: `你在霍格莫德暗市带回了限时 1 月的${bookName}。`,
        },
      };
    },
  },
  {
    id: 'explore_hogsmeade_abraxas',
    verb: 'explore',
    priority: 96,
    synergyTag: '阿布拉克萨斯协同 · 马尔福印戒租借随机原著禁书 + 笔记',
    title: '纯血引路：马尔福印戒打开暗室',
    duration: 12,
    match: (cards) =>
      cards.some((c) => c.id === 'hogsmeade') && cards.some((c) => c.id === 'abraxas'),
    previewText: '阿布拉克萨斯亮出马尔福家族的印戒，老书商迅速推开暗室，借出一册随机顺序的限时 1 月原著禁书与笔记。',
    startText: '雪夜村巷里，阿布拉克萨斯丢下几枚金加隆支走伙计，领你步入书店地下暗室。',
    resultText: '你带回了一册限时 1 月的原著禁书与笔记。',
    consume: [],
    produce: [],
    resolveOutcome: (state) => {
      const bookId = state.drawNextRestrictedBook();
      const bookName = CARDS[bookId]?.name || '原著禁书';
      return {
        resultText: `纯血家族的门路省去了许多周折。你带着一册必须在 1 个月内归还的${bookName}与笔记悄然返校。`,
        produce: [{ cardId: bookId }, { cardId: 'class_notes' }, { cardId: 'model_reputation' }],
        effects: {
          setFlag: 'visited_hogsmeade',
          whisper: `借阿布拉克萨斯的门路，你带回了限时 1 月的${bookName}。`,
        },
      };
    },
  },
  {
    id: 'explore_hogsmeade_market',
    verb: 'explore',
    priority: 86,
    title: '探访霍格莫德：酒馆暗角与旧书摊',
    duration: 13,
    match: (cards) => cards.some((c) => c.id === 'hogsmeade'),
    previewText: '趁周末积雪漫步霍格莫德暗巷，按随机顺序租借一册限时 1 月的原著禁书（投入姓氏污点或孤儿院记忆可改查冈特身世）。',
    startText: '积雪压低了屋檐。你在村口与同学闲聊几句，转角独自拐进了猪头酒吧后巷的二手旧书摊。',
    resultText: '你从旧书商手里租下了一册限时 1 个月归还的原著禁书。',
    consume: [],
    produce: [],
    resolveOutcome: (state) => {
      const bookId = state.drawNextRestrictedBook();
      const bookName = CARDS[bookId]?.name || '原著禁书';
      return {
        resultText: `你不动声色地从黑市书商手里租下一册限时 1 个月归还的${bookName}，趁期限前尽快投入「研习」破译。`,
        produce: [{ cardId: bookId }, { cardId: 'model_reputation' }],
        effects: {
          setFlag: 'visited_hogsmeade',
          whisper: `你在霍格莫德暗巷租到了限时 1 月的${bookName}。`,
        },
      };
    },
  },

  // —— 尾随鲁伯·海格的 5 路逐卡差异化行动（唯一正统获取「阿辣哥的秘密」途径！） ——
  {
    id: 'explore_trail_hagrid_knights',
    verb: 'explore',
    priority: 98,
    synergyTag: '沃尔普吉斯骑士协同 · 10s 零风险截获「阿辣哥的秘密」',
    title: '骑士合围：在地窖暗间截获海格的秘密',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'hagrid') && cards.some((c) => c.id === 'knights_circle'),
    previewText: '由「沃尔普吉斯骑士」守住地窖通道两端，你悄无声息跟在海格身后撞破木箱里的八眼巨蛛，零风险取得「阿辣哥的秘密」。',
    startText: '骑士们分头封锁了走廊视线。你静候海格掀开储物箱，看清了黑暗里猛然弹起的漆黑多毛蛛腿。',
    resultText: '证据确凿且未留半点破绽。「阿辣哥的秘密」已收入掌中，可在密室风波时面见迪佩特校长结案。',
    consume: [],
    produce: [{ cardId: 'aragog_evidence', onlyIfMissing: true }],
    effects: {
      setFlag: 'has_aragog_evidence',
      whisper: '铁证到手：「阿辣哥的秘密」。',
    },
  },
  {
    id: 'explore_trail_hagrid_abraxas',
    verb: 'explore',
    priority: 97,
    synergyTag: '阿布拉克萨斯协同 · 11s 望风截获「阿辣哥的秘密」',
    title: '同学望风：跟踪海格至地窖储物间',
    duration: 11,
    match: (cards) =>
      cards.some((c) => c.id === 'hagrid') && cards.some((c) => c.id === 'abraxas'),
    previewText: '让阿布拉克萨斯在楼梯拐角替你放风，独自跟进阴暗地窖撞破海格私养巨蛛的现场，无损取得「阿辣哥的秘密」。',
    startText: '阿布拉克萨斯厌恶地避开潮湿石壁，站在转角替你盯着巡逻幽灵；你轻步摸近了海格藏匿木箱的储物间。',
    resultText: '木箱缝隙里闪过八颗惨白复眼。「阿辣哥的秘密」已经到手，全过程未被外人察觉。',
    consume: [],
    produce: [{ cardId: 'aragog_evidence', onlyIfMissing: true }],
    effects: {
      setFlag: 'has_aragog_evidence',
      whisper: '你已掌握铁证：「阿辣哥的秘密」。',
    },
  },
  {
    id: 'explore_trail_hagrid_prefect',
    verb: 'explore',
    priority: 96,
    synergyTag: '级长徽章协同 · 以夜间巡查为由堵截海格，获铁证 + 声望',
    title: '级长巡查：当场撞破地窖里的木箱',
    duration: 12,
    match: (cards) =>
      cards.some((c) => c.id === 'hagrid') && cards.some((c) => c.id === 'prefect_badge'),
    previewText: '佩戴「斯莱特林级长徽章」以巡夜名义沿泥脚印步入地窖暗间，正大光明记下海格私藏巨蛛的铁证「阿辣哥的秘密」并获声望。',
    startText: '你举起巡夜夜灯沿潮湿石阶而下，恰好在储物间门缝外撞见海格正往沉重木箱里投喂生肉。',
    resultText: '理由充分且证据确凿。你带回了「阿辣哥的秘密」与「模范生声望」。',
    consume: [],
    produce: [{ cardId: 'aragog_evidence', onlyIfMissing: true }, { cardId: 'model_reputation' }],
    effects: {
      setFlag: 'has_aragog_evidence',
      whisper: '以级长巡逻为由取证成功：「阿辣哥的秘密」已到手。',
    },
  },
  {
    id: 'explore_trail_hagrid_mask',
    verb: 'explore',
    priority: 95,
    synergyTag: '完美伪装协同 · 温和套出箱中秘密，无损获铁证',
    title: '不动声色：在海格毫无防备时看清木箱',
    duration: 12,
    match: (cards) =>
      cards.some((c) => c.id === 'hagrid') && cards.some((c) => c.id === 'charming_mask'),
    previewText: '凭借「完美伪装」悄然接近储物间，即便被海格察觉也能以关心同学的借口从容脱身，零风险取得「阿辣哥的秘密」。',
    startText: '你在暗影中静候木箱开启，看清了那只远非宠物可比的八眼巨蛛，随后如常转身离开地窖。',
    resultText: '海格至始至终未察觉异样，「阿辣哥的秘密」已经牢牢握在手中。',
    consume: [],
    produce: [{ cardId: 'aragog_evidence', onlyIfMissing: true }],
    effects: {
      setFlag: 'has_aragog_evidence',
      whisper: '你悄然取得了「阿辣哥的秘密」。',
    },
  },
  {
    id: 'explore_trail_hagrid',
    verb: 'explore',
    priority: 94,
    title: '孤身尾随海格：撞破阿辣哥的秘密',
    duration: 14,
    match: (cards) => cards.length === 1 && cards[0].id === 'hagrid',
    previewText: '趁夜独自尾随鲁伯·海格潜入地窖储物间，拿到他私养八眼巨蛛的铁证「阿辣哥的秘密」（放入掩护可加速并消除疑云风险）。',
    startText: '你隐入石柱阴影。海格鬼祟掀开沉重木箱，里面漆黑多毛的长腿猛地弹起，发出低沉咔哒声。',
    resultText: '「阿辣哥的秘密」已落入掌中。在密室危机爆发时，它将成为最稳妥的替罪羊铁证。',
    consume: [],
    produce: [
      { cardId: 'aragog_evidence', onlyIfMissing: true },
      { cardId: 'suspicion_card', chance: 0.25 },
    ],
    effects: {
      setFlag: 'has_aragog_evidence',
      whisper: '关键铁证到手：「阿辣哥的秘密」。',
    },
  },

  // —— 禁林边缘的 6 路逐卡差异化夜探（不再产出魔咒心得、不再跳过海格！发现海格行踪 + 采集「禁林稀有材料」！） ——
  {
    id: 'explore_forbidden_forest_3slot',
    verb: 'explore',
    priority: 98,
    synergyTag: '三槽深林追踪 · 0% 疑云 + 双份「禁林稀有材料」 + 锁定海格行踪',
    title: '深林追踪：无痕深入林界采集稀有材料',
    duration: 11,
    match: (cards) =>
      cards.length === 3 &&
      cards.some((c) => c.id === 'forbidden_forest') &&
      cards.some((c) => ['knights_circle', 'abraxas', 'prefect_badge', 'charming_mask'].includes(c.id)) &&
      cards.some((c) => ['parseltongue', 'sharp_mind'].includes(c.id)),
    previewText: '在掩护之外辅以「蛇佬腔低语」或「敏锐心智」辨识林间冷血生物与蛛丝踪迹，零疑云发现「鲁伯·海格」行踪并带回双份「禁林稀有材料」（拿到巨蛛铁证仍需尾随海格）。',
    startText: '外围有人替你望风，你则凭冷静洞察与林间细微响动直抵松林深处，既记下了海格夜行路线，又采集到成色上佳的珍稀素材。',
    resultText: '你确认了「鲁伯·海格」常在夜里进出禁林（下一步可在「夜游」中尾随他取证），并零痕带回两份「禁林稀有材料」。',
    consume: [],
    produce: [
      { cardId: 'hagrid', onlyIfMissing: true },
      { cardId: 'forbidden_reagent' },
      { cardId: 'forbidden_reagent' },
    ],
    effects: {
      setFlag: 'explored_forest',
      whisper: '三槽深林追踪完成：已发现海格行踪，并收获双份「禁林稀有材料」。',
    },
  },
  {
    id: 'explore_forbidden_forest_knights',
    verb: 'explore',
    priority: 96,
    synergyTag: '沃尔普吉斯骑士协同 · 0% 疑云风险 + 11s 发现海格与稀有材料',
    title: '骑士探林：林边警戒并采集材料',
    duration: 11,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === 'forbidden_forest') &&
      cards.some((c) => c.id === 'knights_circle'),
    previewText: '由「沃尔普吉斯骑士」守住林界视线，零疑云锁定夜入禁林的「鲁伯·海格」并带回「禁林稀有材料」（获取巨蛛铁证仍需亲自尾随海格）。',
    startText: '你的追随者散开在林边望风。你沿松针间的沉重脚印前进，远远望见海格提着铜灯穿过树影，并顺手采下几缕独角兽尾毛与蛛丝残液。',
    resultText: '零痕撤回城堡。你锁定了「鲁伯·海格」的行踪（接下来可将他投入「夜游」尾随取证），同时带回一份「禁林稀有材料」。',
    consume: [],
    produce: [{ cardId: 'hagrid', onlyIfMissing: true }, { cardId: 'forbidden_reagent' }],
    effects: { setFlag: 'explored_forest' },
  },
  {
    id: 'explore_forbidden_forest_abraxas',
    verb: 'explore',
    priority: 95,
    synergyTag: '阿布拉克萨斯协同 · 林边望风，低疑云 + 发现海格与稀有材料',
    title: '同行望风：阿布拉克萨斯把守林边',
    duration: 12,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === 'forbidden_forest') &&
      cards.some((c) => c.id === 'abraxas'),
    previewText: '阿布拉克萨斯在林边枯树下替你盯紧高塔灯火，助你低风险发现「鲁伯·海格」的夜行踪迹并带回「禁林稀有材料」。',
    startText: '马尔福少年忍着泥泞站在林界示警，你则借着雾气辨清了那个高大身影正是三年级的鲁伯·海格，并收集了一瓶林间稀有材料。',
    resultText: '你确认了「鲁伯·海格」与禁林蛛踪有关（可在「夜游」中尾随他查清储物箱秘密），并带回一份「禁林稀有材料」。',
    consume: [],
    produce: [
      { cardId: 'hagrid', onlyIfMissing: true },
      { cardId: 'forbidden_reagent' },
      { cardId: 'suspicion_card', chance: GAME_CONFIG.FORBIDDEN_FOREST_COVERED_CHANCE },
    ],
    effects: { setFlag: 'explored_forest' },
  },
  {
    id: 'explore_forbidden_forest_prefect',
    verb: 'explore',
    priority: 94,
    synergyTag: '级长徽章协同 · 以追查违纪为由入林，低疑云 + 发现海格与稀有材料',
    title: '级长追查：沿林边脚印查探异动',
    duration: 13,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === 'forbidden_forest') &&
      cards.some((c) => c.id === 'prefect_badge'),
    previewText: '借「斯莱特林级长徽章」的巡夜职责查探擅闯禁林的脚印，低风险发现「鲁伯·海格」并收集一份「禁林稀有材料」。',
    startText: '你举起巡夜夜灯沿硕大泥脚印走至林界，远远辨出那名在暗处逗留的混血巨人学生，并顺手收起挂在灌木上的稀缺标本。',
    resultText: '你查明夜闯林界的是「鲁伯·海格」（下一步需在「夜游」中尾随他取得确凿证据），同时收获「禁林稀有材料」。',
    consume: [],
    produce: [
      { cardId: 'hagrid', onlyIfMissing: true },
      { cardId: 'forbidden_reagent' },
      { cardId: 'suspicion_card', chance: GAME_CONFIG.FORBIDDEN_FOREST_COVERED_CHANCE },
    ],
    effects: { setFlag: 'explored_forest' },
  },
  {
    id: 'explore_forbidden_forest_mask',
    verb: 'explore',
    priority: 93,
    synergyTag: '完美伪装协同 · 温和掩饰行踪，低疑云 + 发现海格与稀有材料',
    title: '林雾潜行：以完美伪装探查林边',
    duration: 13,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === 'forbidden_forest') &&
      cards.some((c) => c.id === 'charming_mask'),
    previewText: '保持「完美伪装」步入林边迷雾，即便撞见路人也能从容圆场，低风险发现「鲁伯·海格」并采集「禁林稀有材料」。',
    startText: '你在雾气间隐去神色，远远目击海格鬼祟返回城堡，并在他停留过的树根旁采到了一份罕见魔药素材。',
    resultText: '你锁定了「鲁伯·海格」的踪迹（记得在「夜游」中尾随他取证），并带回「禁林稀有材料」。',
    consume: [],
    produce: [
      { cardId: 'hagrid', onlyIfMissing: true },
      { cardId: 'forbidden_reagent' },
      { cardId: 'suspicion_card', chance: GAME_CONFIG.FORBIDDEN_FOREST_COVERED_CHANCE },
    ],
    effects: { setFlag: 'explored_forest' },
  },
  {
    id: 'explore_forbidden_forest_solo',
    verb: 'explore',
    priority: 82,
    title: '孤身夜探禁林',
    duration: 14,
    match: (cards) => cards.length === 1 && cards[0].id === 'forbidden_forest',
    previewText: '独自跨过禁林界碑查探夜行脚印，发现「鲁伯·海格」并采集「禁林稀有材料」（放入掩护可降疑云，再加第三槽可采双份稀有材料）。',
    startText: '古树枝桠遮蔽月光。你在泥地上发现硕大脚印与灰白蛛丝，远处隐约晃动着一盏提灯。',
    resultText: '你认出夜闯禁林的正是三年级生「鲁伯·海格」（接下来可在「夜游」中尾随他取证），并顺手采回一份「禁林稀有材料」。',
    consume: [],
    produce: [
      { cardId: 'hagrid', onlyIfMissing: true },
      { cardId: 'forbidden_reagent' },
      { cardId: 'suspicion_card', chance: GAME_CONFIG.FORBIDDEN_FOREST_SUSPICION_CHANCE },
    ],
    effects: { setFlag: 'explored_forest' },
  },

  // —— 夜盗禁书区的 6 路逐卡差异化叙事（含 3 槽定向暗架！按本局随机顺序抽 4 册原著禁书） ——
  {
    id: 'explore_restricted_3slot',
    verb: 'explore',
    priority: 99,
    synergyTag: '三槽定向暗架 · 0% 疑云 + 优先高阶黑魔法原著禁书 + 笔记',
    title: '精准潜入：直抵禁书区最深书架',
    duration: 10,
    match: (cards) =>
      cards.length === 3 &&
      cards.some((c) => c.id === 'restricted_section') &&
      cards.some((c) => ['knights_circle', 'abraxas', 'prefect_badge', 'charming_mask'].includes(c.id)) &&
      cards.some((c) => ['arcane_mastery', 'sharp_mind', 'parseltongue'].includes(c.id)),
    previewText: '在掩护之外辅以高阶学识、敏锐心智或蛇佬腔感应最幽暗的书架，零疑云偷运限时 1 月原著禁书（优先锁定《尖端黑魔法揭秘》/《魔法最邪恶》）并顺手记下笔记。',
    startText: '外围已经安排妥当，你直奔铁栅最深处锁链最重的暗架，精准抽出一册气息最冷冽的古老禁书。',
    resultText: '你零风险带回了一册高阶原著限时禁书与笔记。',
    consume: [],
    produce: [],
    resolveOutcome: (state) => {
      const bookId = state.drawPriorityRestrictedBook();
      const bookName = CARDS[bookId]?.name || '原著禁书';
      return {
        resultText: `定向潜入毫无破绽。你零风险带回了限时 1 个月的${bookName}与一份「课堂笔记」，趁归还前尽快投入「研习」。`,
        produce: [{ cardId: bookId }, { cardId: 'class_notes' }],
        effects: {
          setFlag: 'raided_restricted',
          whisper: `三槽定向得手：你从禁书区最深暗架带出了${bookName}。`,
        },
      };
    },
  },
  {
    id: 'explore_restricted_knights',
    verb: 'explore',
    priority: 96,
    synergyTag: '沃尔普吉斯骑士协同 · 0% 疑云风险 & 随机偷运原著禁书',
    title: '骑士把风：严密的夜盗禁书区',
    duration: 11,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === 'restricted_section') &&
      cards.some((c) => c.id === 'knights_circle'),
    previewText: '「沃尔普吉斯骑士」守住图书馆走廊拐角，零风险按随机顺序偷运一册限时 1 个月的原著禁书（再放第三槽可定向高阶暗架）。',
    startText: '门外由追随者严密警戒，任何靠近的脚步都会被引开。你从容拨开黑铁栅栏，抽出一册沉重禁书藏入袍下。',
    resultText: '你零风险带回了一册限时 1 个月的原著禁书。',
    consume: [],
    produce: [],
    resolveOutcome: (state) => {
      const bookId = state.drawNextRestrictedBook();
      const bookName = CARDS[bookId]?.name || '原著禁书';
      return {
        resultText: `所有尘埃都已复原。你零风险带回了限时 1 个月的${bookName}——请在管理员月度清点前投入「研习」破译。`,
        produce: [{ cardId: bookId }],
        effects: {
          setFlag: 'raided_restricted',
          whisper: `零痕得手：你从禁书区带出了限时 1 月的${bookName}。`,
        },
      };
    },
  },
  {
    id: 'explore_restricted_abraxas',
    verb: 'explore',
    priority: 95,
    synergyTag: '阿布拉克萨斯协同 · 同学走廊把风，大幅压低疑云',
    title: '纯血望风：阿布拉克萨斯把守门廊',
    duration: 12,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === 'restricted_section') &&
      cards.some((c) => c.id === 'abraxas'),
    previewText: '让阿布拉克萨斯倚在石柱旁盯紧巡夜动向，低风险按随机顺序偷运一册限时 1 个月的原著禁书。',
    startText: '阿布拉克萨斯守在走廊转角，只需一声轻咳便可示警。你迅速从暗架抽出一册冰冷沉重的禁书收入袍中。',
    resultText: '你顺利带回了一册限时 1 个月的原著禁书。',
    consume: [],
    produce: [],
    resolveOutcome: (state) => {
      const bookId = state.drawNextRestrictedBook();
      const bookName = CARDS[bookId]?.name || '原著禁书';
      return {
        resultText: `撤离时未遇巡逻灯影。你带回了限时 1 个月的${bookName}，趁归还前尽快拿去「研习」。`,
        produce: [
          { cardId: bookId },
          { cardId: 'suspicion_card', chance: GAME_CONFIG.RESTRICTED_SECTION_COVERED_CHANCE },
        ],
        effects: {
          setFlag: 'raided_restricted',
          whisper: `阿布拉克萨斯望风顺利，你带回了限时 1 月的${bookName}。`,
        },
      };
    },
  },
  {
    id: 'explore_restricted_prefect',
    verb: 'explore',
    priority: 94,
    synergyTag: '级长徽章协同 · 借巡夜名义入库，疑云风险骤降',
    title: '级长巡查：趁午夜巡逻步入铁栅',
    duration: 13,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === 'restricted_section') &&
      cards.some((c) => c.id === 'prefect_badge'),
    previewText: '佩戴「斯莱特林级长徽章」踏入静寂图书馆，以检查门锁为由按随机顺序偷运一册限时 1 个月的原著禁书。',
    startText: '你让皮鞋在石板上发出沉稳坦荡的轻响，趁检查门锁的机会拨开黑铁栅栏，取出一册禁书藏入袖中。',
    resultText: '你带回了一册必须在 1 个月内归还的原著禁书。',
    consume: [],
    produce: [],
    resolveOutcome: (state) => {
      const bookId = state.drawNextRestrictedBook();
      const bookName = CARDS[bookId]?.name || '原著禁书';
      return {
        resultText: `合上铁锁后，你如常继续巡夜，袍底却多了一册必须在 1 个月内暗中归还的${bookName}。`,
        produce: [
          { cardId: bookId },
          { cardId: 'suspicion_card', chance: GAME_CONFIG.RESTRICTED_SECTION_COVERED_CHANCE },
        ],
        effects: {
          setFlag: 'raided_restricted',
          whisper: `借级长巡夜掩护，你取出了限时 1 月的${bookName}。`,
        },
      };
    },
  },
  {
    id: 'explore_restricted_mask',
    verb: 'explore',
    priority: 93,
    synergyTag: '完美伪装协同 · 温言支开管理员，疑云风险骤降',
    title: '支开看守：借请教书目引开管理员',
    duration: 13,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === 'restricted_section') &&
      cards.some((c) => c.id === 'charming_mask'),
    previewText: '凭「完美伪装」用礼貌的书目请教把图书管理员引向书库另一端，趁机按随机顺序顺出一册限时 1 个月的原著禁书。',
    startText: '闭馆前夕，你礼貌请教一册冷门魔药史的位置。趁老人转身步入深架，你悄然滑过铁栅取走了禁书。',
    resultText: '你悄无声息带回了一册限时 1 个月的原著禁书。',
    consume: [],
    produce: [],
    resolveOutcome: (state) => {
      const bookId = state.drawNextRestrictedBook();
      const bookName = CARDS[bookId]?.name || '原著禁书';
      return {
        resultText: `管理员捧着旧书回来时，你已在阅览桌旁礼貌致谢；而限时 1 个月的${bookName}早已贴身藏妥。`,
        produce: [
          { cardId: bookId },
          { cardId: 'suspicion_card', chance: GAME_CONFIG.RESTRICTED_SECTION_COVERED_CHANCE },
        ],
        effects: {
          setFlag: 'raided_restricted',
          whisper: `你支开管理员，贴身带走了限时 1 月的${bookName}。`,
        },
      };
    },
  },
  {
    id: 'explore_restricted_solo',
    verb: 'explore',
    priority: 75,
    title: '孤身潜入禁书区',
    duration: 13,
    match: (cards) => cards.length === 1 && cards[0].id === 'restricted_section',
    previewText: '独自溜进禁书区按随机顺序偷运一册限时 1 个月的原著禁书（放入掩护可压低疑云，再加第三槽可定向高阶暗架）。',
    startText: '铁栅发出一声轻微摩擦。你屏息从最暗的书架抽出一册散发阴冷气息的禁书。',
    resultText: '你抱着限时 1 个月的原著禁书撤回暗影。',
    consume: [],
    produce: [],
    resolveOutcome: (state) => {
      const bookId = state.drawNextRestrictedBook();
      const bookName = CARDS[bookId]?.name || '原著禁书';
      return {
        resultText: `你抱着限时 1 个月的${bookName}撤回暗影（切记及时投入「研习」破译），锁孔划痕可能引起某位教授注意。`,
        produce: [
          { cardId: bookId },
          { cardId: 'suspicion_card', chance: GAME_CONFIG.RESTRICTED_SECTION_SUSPICION_CHANCE },
        ],
        effects: {
          setFlag: 'raided_restricted',
          whisper: `你孤身从禁书区偷出了限时 1 月的${bookName}。`,
        },
      };
    },
  },

  // —— 蛇佬腔听石壁的 3 路差异化探索 ——
  {
    id: 'explore_parseltongue_riddle',
    verb: 'explore',
    priority: 93,
    synergyTag: '血脉线索协同 · 10s 唤醒石壁回声 + 笔记',
    title: '血脉共鸣：唤醒萨拉查的石壁回声',
    duration: 10,
    match: (cards) =>
      cards.some((c) => c.id === 'parseltongue') && cards.some((c) => c.id === 'riddle_doubt'),
    previewText: '对麻瓜姓氏的冰冷排斥令母系斯莱特林血脉愈发清晰，更快获得「继承人的回响」并记下笔记。',
    startText: '你贴近冰冷石墙吐出低沉蛇语，城堡古老管道深处随即传来一阵清晰的共振回鸣。',
    resultText: '传说并非虚言——你确信自己就是斯莱特林的继承人，获得了「继承人的回响」与一份笔记。',
    consume: [],
    produce: [{ cardId: 'heir_rumor', onlyIfMissing: true }, { cardId: 'class_notes' }],
    effects: {
      setFlag: 'heard_chamber_echo',
      whisper: '石壁深处回应了你的血脉，你锁定了「继承人的回响」。',
    },
  },
  {
    id: 'explore_parseltongue_prefect',
    verb: 'explore',
    priority: 92,
    synergyTag: '级长巡夜协同 · 探寻蛇语并获「模范生声望」',
    title: '午夜巡逻听蛇语：以级长身份查探石壁',
    duration: 11,
    match: (cards) =>
      cards.some((c) => c.id === 'parseltongue') && cards.some((c) => c.id === 'prefect_badge'),
    previewText: '借「斯莱特林级长徽章」巡逻的机会逐层试探石壁蛇语，收获「继承人的回响」同时赢得「模范生声望」。',
    startText: '你提着夜灯在走廊拐角低声以蛇语试探，途中顺手把两名夜游的低年级生送回了休息室。',
    resultText: '石壁深处传来久违的低鸣回应——你获得了「继承人的回响」，也顺带收获了「模范生声望」。',
    consume: [],
    produce: [{ cardId: 'heir_rumor', onlyIfMissing: true }, { cardId: 'model_reputation' }],
    effects: {
      setFlag: 'heard_chamber_echo',
      whisper: '借级长巡夜掩护，你听见了「继承人的回响」。',
    },
  },
  {
    id: 'explore_parseltongue_walls',
    verb: 'explore',
    priority: 91,
    title: '倾听石壁深处的蛇语',
    duration: 13,
    match: (cards) =>
      cards.some((c) => c.id === 'parseltongue') &&
      !cards.some((c) => ['heir_rumor', 'little_hangleton', 'restricted_section', 'forbidden_forest'].includes(c.id)),
    previewText: '在寂静石廊间以蛇佬腔低声试探（搭配「姓氏的污点」或「级长徽章」有额外协同）。',
    startText: '你贴近潮湿石壁，喉间逸出常人听来只似风声的嘶鸣。远处水管深处传来悠长回应。',
    resultText: '你得到了「继承人的回响」。再携它与蛇佬腔一同夜游，便能锁定密室的真正入口。',
    consume: [],
    produce: [{ cardId: 'heir_rumor', onlyIfMissing: true }],
    effects: {
      setFlag: 'heard_chamber_echo',
      whisper: '石壁回应了你，发现了「继承人的回响」。',
    },
  },
  {
    id: 'explore_patrol_castle',
    verb: 'explore',
    priority: 85,
    title: '级长午夜巡逻',
    duration: 12,
    match: (cards) => cards.length === 1 && cards[0].id === 'prefect_badge',
    previewText: '借斯莱特林级长的巡夜职责漫步城堡，摸清禁书区、古老家谱档案与禁林边缘动向。',
    startText: '铠甲在月光下泛着冷灰。你避开巡逻幽灵的路线，记下了城堡各处可供利用的死角。',
    resultText: '你摸清了「禁书区入口」与「古老家谱档案」的位置，并留意到夜色中的「禁林边缘」隐约透出异动。',
    consume: [],
    produce: [
      { cardId: 'restricted_section', onlyIfMissing: true },
      { cardId: 'lineage_archive', onlyIfMissing: true },
      { cardId: 'forbidden_forest', onlyIfMissing: true },
    ],
    effects: {
      setFlag: 'patrolled_castle',
      whisper: '午夜巡逻完毕：禁书区、古老家谱档案与禁林边缘已出现在桌面。',
    },
  },

  // ========================================================================
  // 四、仪式（RITUAL）：3 槽开密室、3 槽密室之夜、3/4 槽分裂灵魂的仪式（缺位将面临反噬风险！）
  // ========================================================================
  {
    id: 'ritual_open_chamber_3slot_mastery',
    verb: 'ritual',
    priority: 101,
    synergyTag: '三槽高阶学识 · 12s 无声开启斯莱特林密室（零疑云）',
    title: '无声开启：以高阶学识打开斯莱特林密室',
    duration: 12,
    match: (cards) =>
      cards.length === 3 &&
      cards.some((c) => c.id === 'girls_lavatory') &&
      cards.some((c) => c.id === 'parseltongue') &&
      cards.some((c) => c.id === 'arcane_mastery'),
    previewText: '在蛇佬腔开启通道的同时以「高阶黑魔法学识」设下静音咒，更快进入「斯莱特林密室」并唤出巨蛇，绝不惊动楼外巡查。',
    startText: '隔音咒无声张开。冷冽嘶鸣落地，石质水池平滑沉降，幽暗通道在你脚前静默敞开。',
    resultText: '你步入黑湖之下的「斯莱特林密室」。石雕巨口缓缓裂开，庞大的翠绿巨蛇游至鞋尖前垂下头颅——你获得了「蛇怪的臣服」。',
    consume: [],
    produce: [
      { cardId: 'chamber_of_secrets', onlyIfMissing: true },
      { cardId: 'basilisk_command', onlyIfMissing: true },
    ],
    effects: {
      setFlag: 'opened_chamber',
      ritualDrama: true,
      whisper: '你无声开启了斯莱特林密室，古老巨蛇已向你俯首。',
    },
  },
  {
    id: 'ritual_open_chamber_3slot_cover',
    verb: 'ritual',
    priority: 100,
    synergyTag: '三槽掩护 · 零疑云开启斯莱特林密室',
    title: '严密把风：悄然敞开斯莱特林密室',
    duration: 14,
    match: (cards) =>
      cards.length === 3 &&
      cards.some((c) => c.id === 'girls_lavatory') &&
      cards.some((c) => c.id === 'parseltongue') &&
      cards.some((c) => ['prefect_badge', 'knights_circle'].includes(c.id)),
    previewText: '借级长巡夜或骑士团在二楼走廊把风，确保开启通道的石砖闷响不被旁人察觉，零疑云解锁「斯莱特林密室」与「蛇怪的臣服」。',
    startText: '外廊已被稳妥隔开。对着刻有银蛇的铜龙头吐出古老蛇语后，水池沉入地底，显出通往黑湖之下的石道。',
    resultText: '你步入「斯莱特林密室」，巨大的翠绿巨蛇自石雕口中游出俯首待命——你获得了「蛇怪的臣服」，且楼外无人察觉。',
    consume: [],
    produce: [
      { cardId: 'chamber_of_secrets', onlyIfMissing: true },
      { cardId: 'basilisk_command', onlyIfMissing: true },
    ],
    effects: {
      setFlag: 'opened_chamber',
      ritualDrama: true,
      whisper: '斯莱特林密室已悄然敞开，巨蛇听候你的号令。',
    },
  },
  {
    id: 'ritual_open_chamber',
    verb: 'ritual',
    priority: 98,
    title: '水池沉降：开启斯莱特林密室（第三槽缺位）',
    duration: 15,
    match: (cards) =>
      cards.some((c) => c.id === 'girls_lavatory') && cards.some((c) => c.id === 'parseltongue'),
    previewText: '对着刻有银蛇的水龙头吐出蛇语开启「斯莱特林密室」并唤出巨蛇；由于未放第三槽掩盖动静，石道沉降的闷响会留下「一丝疑云」。',
    startText: '“打开。”冷冽嘶鸣在潮湿瓷砖间回荡。水池轰然下沉，低沉石响顺着管道传向二楼走廊。',
    resultText: '你步入黑湖之下的「斯莱特林密室」，庞大的翠绿巨蛇游到脚边俯首——你获得了「蛇怪的臣服」，但方才的动静也留下「一丝疑云」。',
    consume: [],
    produce: [
      { cardId: 'chamber_of_secrets', onlyIfMissing: true },
      { cardId: 'basilisk_command', onlyIfMissing: true },
      { cardId: 'suspicion_card' },
    ],
    effects: {
      setFlag: 'opened_chamber',
      ritualDrama: true,
      whisper: '斯莱特林密室已经敞开，巨蛇已向你臣服（动静留下了一丝疑云）。',
    },
  },

  {
    id: 'ritual_chamber_night_myrtle',
    verb: 'ritual',
    priority: 99,
    synergyTag: '三槽桃金娘宿命分支 · 13s 达成且不额外生疑云',
    title: '密室之夜：戛然而止的啜泣',
    duration: 13,
    match: (cards) =>
      cards.some((c) => c.id === 'chamber_of_secrets') &&
      cards.some((c) => c.id === 'basilisk_command') &&
      cards.some((c) => c.id === 'myrtle'),
    previewText: '隔间里正传来「哭泣的桃金娘」的抽泣。向阴影中的巨蛇下达冷酷指令，将这一瞬干脆地化作「密室的亡魂」，且不会留下额外「一丝疑云」。',
    startText: '桃金娘推开木门想把说怪话的男生赶出去——厚圆框眼镜瞬间映出一双燃烧着明黄冷光的庞大竖瞳，哭声彻底凝固。',
    resultText: '死寂降临二楼盥洗室。灵魂深处裂开漆黑缝隙——「密室的亡魂」已成。与此同时「停课危机」爆发，阿曼多·迪佩特校长已传召级长问话。',
    consumeCardIds: ['myrtle'],
    produce: [
      { cardId: 'chamber_sacrifice', onlyIfMissing: true },
      { cardId: 'school_closure', onlyIfMissing: true },
      { cardId: 'dippet', onlyIfMissing: true },
    ],
    effects: {
      setFlag: 'chamber_night_done',
      ritualDrama: true,
      whisper: '密室之夜已成。请携「阿辣哥的秘密」面见迪佩特校长化解停课危机。',
    },
  },
  {
    id: 'ritual_chamber_night',
    verb: 'ritual',
    priority: 97,
    title: '密室之夜：暗影中的致命凝视（第三槽缺位）',
    duration: 16,
    match: (cards) =>
      cards.some((c) => c.id === 'chamber_of_secrets') && cards.some((c) => c.id === 'basilisk_command'),
    previewText: '放任巨蛇在二楼巡行，带来不可逆的「密室的亡魂」，并引发「停课危机」与额外「一丝疑云」（在第三槽放入「哭泣的桃金娘」可避免额外疑云）。',
    startText: '庞大的绿影滑出石道，沿冰冷管道游向二楼阴影。远处黑暗中传来一声短促惊呼。',
    resultText: '冰冷死寂笼罩二楼，「密室的亡魂」已成。校董会震动引发「停课危机」，并留下了「一丝疑云」。',
    consumeCardIds: ['myrtle'],
    produce: [
      { cardId: 'chamber_sacrifice', onlyIfMissing: true },
      { cardId: 'school_closure', onlyIfMissing: true },
      { cardId: 'dippet', onlyIfMissing: true },
      { cardId: 'suspicion_card' },
    ],
    effects: {
      setFlag: 'chamber_night_done',
      ritualDrama: true,
      whisper: '密室事件震动城堡，请携「阿辣哥的秘密」面见迪佩特校长。',
    },
  },

  // —— 四槽主线魂器仪式：黑色皮面日记本（第四槽稳定锚定 100% vs 缺位 50% 反噬！） ——
  {
    id: 'ritual_horcrux_diary_anchored',
    verb: 'ritual',
    priority: 105,
    synergyTag: '四槽完整锚定 · 100% 稳定制成第一件魂器《漆黑的序章》',
    title: '第一次分裂灵魂：完整锚定的 1942 日记本',
    duration: 17,
    match: (cards) =>
      cards.length === 4 &&
      cards.some((c) => c.id === 'horcrux_hint') &&
      cards.some((c) => c.id === 'dark_diary') &&
      cards.some((c) => c.id === 'chamber_sacrifice') &&
      cards.some((c) => ['soul_treatise', 'arcane_mastery'].includes(c.id)),
    previewText: '【四槽完备终局】以「魂器真相」为引、「密室的亡魂」分裂灵魂，并凭「禁忌灵魂手稿」或「高阶黑魔法学识」稳定锚定咒语，100% 平顺制成 1942 日记本魂器。',
    startText: '烛焰化作沉静的翡翠冷光。你依据手稿与高阶黑魔法学识精准束缚住分裂灵魂的反冲，将一缕清醒而冰冷的灵魂碎片平顺封入 1942 黑色纸页。',
    resultText: '日记本无声合拢，没有惊动窗外一丝夜风。第一件魂器已在 1942 的霍格沃茨完美落成。',
    consume: [],
    produce: [],
    effects: {
      setFlag: 'flawless_horcrux',
      ritualDrama: true,
      triggerEnding: 'diary_horcrux',
    },
  },
  {
    id: 'ritual_horcrux_diary_reagent',
    verb: 'ritual',
    priority: 104,
    synergyTag: '四槽材料辅助 · 85% 稳定制作魂器《漆黑的序章》',
    title: '第一次分裂灵魂：以禁林稀有材料辅助封存灵魂',
    duration: 18,
    match: (cards) =>
      cards.length === 4 &&
      cards.some((c) => c.id === 'horcrux_hint') &&
      cards.some((c) => c.id === 'dark_diary') &&
      cards.some((c) => c.id === 'chamber_sacrifice') &&
      cards.some((c) => c.id === 'forbidden_reagent'),
    previewText: '【四槽辅助终局】消耗「禁林稀有材料」作为魔药墨水协助分裂灵魂（85% 成功达成《漆黑的序章》，仍有 15% 概率因缺少手稿或高阶学识而反噬）。',
    startText: '你将稀薄的禁林毒液混入黑墨涂抹日记扉页，勉强稳住剧烈波动的灵魂裂口，诵出斯拉格霍恩讳言的咒语。',
    resultText: '仪式结算中。',
    consumeCardIds: ['forbidden_reagent'],
    produce: [],
    resolveOutcome: () => {
      if (Math.random() < 0.85) {
        return {
          resultText: '稀有材料墨水撑住了最后一道魔咒反冲。黑色日记缓缓合拢，第一件魂器宣告诞生。',
          effects: { ritualDrama: true, triggerEnding: 'diary_horcrux' },
        };
      }
      return {
        resultText: '魔药墨水在最后一瞬骤然沸腾蒸发，未获完整手稿约束的失控黑魔力瞬间倒灌反噬。',
        tone: 'warn',
        warnSound: true,
        effects: { ritualDrama: true, triggerEnding: 'soul_backlash' },
      };
    },
  },
  {
    id: 'ritual_horcrux_diary',
    verb: 'ritual',
    priority: 100,
    title: '仓促施法：无锚定制作日记本魂器（第四槽缺位 · 高危！）',
    duration: 18,
    match: (cards) =>
      cards.length === 3 &&
      cards.some((c) => c.id === 'horcrux_hint') &&
      cards.some((c) => c.id === 'dark_diary') &&
      cards.some((c) => c.id === 'chamber_sacrifice'),
    previewText: '⚠ 警告（第四槽缺位）：未放入「禁忌灵魂手稿」或「高阶黑魔法学识」稳定分裂灵魂的咒语！此刻强行施法仅有 50% 概率强行制成日记本魂器，另 50% 概率将遭遇失控「灵魂反噬」。',
    startText: '烛焰剧烈摇晃。缺少完整手稿的约束，撕裂灵魂的剧痛远比预期狂暴，黑暗魔力在石室间疯狂冲撞。',
    resultText: '仪式结算中。',
    consume: [],
    produce: [],
    resolveOutcome: () => {
      if (Math.random() < 0.5) {
        return {
          resultText: '凭近乎冷酷的自制力，你硬生生在崩解边缘把灵魂碎片按进了 1942 黑色纸页。日记本灼热合拢，第一件魂器总算勉强成形。',
          effects: { ritualDrama: true, triggerEnding: 'diary_horcrux' },
        };
      }
      return {
        resultText: '缺少稳定锚定的灵魂碎片在封存前骤然失控倒灌。黑色日记焦黑卷曲，灵魂反噬吞没了你的理智。',
        tone: 'warn',
        warnSound: true,
        effects: { ritualDrama: true, triggerEnding: 'soul_backlash' },
      };
    },
  },

  // —— 三槽延伸线魂器仪式：冈特黑石金戒（第三槽稳定锚定 100% vs 缺位 50% 反噬！） ——
  {
    id: 'ritual_horcrux_ring_anchored',
    verb: 'ritual',
    priority: 105,
    synergyTag: '三槽完整锚定 · 100% 稳定制成血脉魂器《冈特之血》',
    title: '血脉仪式：完整锚定的冈特黑石金戒',
    duration: 17,
    match: (cards) =>
      cards.length === 3 &&
      cards.some((c) => c.id === 'horcrux_hint') &&
      cards.some((c) => c.id === 'gaunt_ring') &&
      cards.some((c) => ['soul_treatise', 'arcane_mastery'].includes(c.id)),
    previewText: '【三槽完备终局】在小汉格顿了结旧账的雨夜，以「魂器真相」配合「禁忌灵魂手稿」或「高阶黑魔法学识」稳定锚定，100% 平顺达成《冈特之血》。',
    startText: '盛夏雨夜中你高举染霜金戒。在完整手稿与高阶学识的约束下，黑石裂开一线幽绿寒光，平稳吞没了一缕冰冷的灵魂碎片。',
    resultText: '戴上金戒的那一刻，旧姓已成过往。你的第一件血脉魂器悄无声息地制作完成。',
    consume: [],
    produce: [],
    effects: {
      setFlag: 'flawless_horcrux',
      ritualDrama: true,
      triggerEnding: 'gaunt_ring',
    },
  },
  {
    id: 'ritual_horcrux_ring_parsel',
    verb: 'ritual',
    priority: 104,
    synergyTag: '三槽蛇语引导 · 85% 制成血脉魂器《冈特之血》',
    title: '蛇语仪式：以蛇佬腔引导封入黑石金戒',
    duration: 18,
    match: (cards) =>
      cards.length === 3 &&
      cards.some((c) => c.id === 'horcrux_hint') &&
      cards.some((c) => c.id === 'gaunt_ring') &&
      cards.some((c) => c.id === 'parseltongue'),
    previewText: '【三槽血脉引导】以「蛇佬腔低语」强行唤起冈特金戒的血脉共鸣承接灵魂碎片（85% 达成《冈特之血》，15% 概率反噬）。',
    startText: '你对着刻有古老纹章的黑石吐出急促蛇语，借斯莱特林血脉的天然亲和力强行导引撕裂的灵魂。',
    resultText: '仪式结算中。',
    consume: [],
    produce: [],
    resolveOutcome: () => {
      if (Math.random() < 0.85) {
        return {
          resultText: '古老黑石响应了蛇语血脉，稳稳收容了那片冰冷灵魂。《冈特之血》就此落成。',
          effects: { ritualDrama: true, triggerEnding: 'gaunt_ring' },
        };
      }
      return {
        resultText: '血脉共鸣不足以替代完整咒语。黑石骤然迸出紫黑寒芒，失控的黑魔法力量反卷回胸口。',
        tone: 'warn',
        warnSound: true,
        effects: { ritualDrama: true, triggerEnding: 'soul_backlash' },
      };
    },
  },
  {
    id: 'ritual_horcrux_ring',
    verb: 'ritual',
    priority: 100,
    title: '仓促施法：无锚定制作金戒魂器（第三槽缺位 · 高危！）',
    duration: 18,
    match: (cards) =>
      cards.length === 2 &&
      cards.some((c) => c.id === 'horcrux_hint') &&
      cards.some((c) => c.id === 'gaunt_ring'),
    previewText: '⚠ 警告（第三槽缺位）：未放入「禁忌灵魂手稿」或「高阶黑魔法学识」稳定咒语！此刻强行施法仅有 50% 概率强行达成《冈特之血》，另 50% 概率招致「灵魂反噬」。',
    startText: '雨声骤急。缺少稳定锚定的咒语在雷光下剧烈颤抖，黑石金戒发烫得近乎灼骨。',
    resultText: '仪式结算中。',
    consume: [],
    produce: [],
    resolveOutcome: () => {
      if (Math.random() < 0.5) {
        return {
          resultText: '伴随一阵刺骨寒痛，黑石终究吞下了你撕裂的灵魂碎片。你在反冲边缘强行完成了《冈特之血》。',
          effects: { ritualDrama: true, triggerEnding: 'gaunt_ring' },
        };
      }
      return {
        resultText: '缺少理论锚定的分裂灵魂的仪式骤然失控，黑石裂纹四散，反噬黑魔力瞬间将你吞没。',
        tone: 'warn',
        warnSound: true,
        effects: { ritualDrama: true, triggerEnding: 'soul_backlash' },
      };
    },
  },

  // —— 凭残缺手稿强启分裂灵魂（直接反噬失败结局） ——
  {
    id: 'ritual_reckless_backlash_diary',
    verb: 'ritual',
    priority: 66,
    title: '贸然施放残缺咒语：日记本仪式反噬（极度危险）',
    duration: 14,
    match: (cards) =>
      cards.some((c) => c.id === 'soul_treatise') && cards.some((c) => c.id === 'dark_diary'),
    previewText: '⚠ 警告：手头的「禁忌灵魂手稿」尚缺斯拉格霍恩口中的关键名称与咒语。此刻强行灌入黑色日记本，将招致致命的「灵魂反噬」。',
    startText: '你拒绝等待，凭残缺手稿强行挥杖撕裂灵魂、试图灌注进 1942 黑皮日记——失去完整咒语约束的黑魔力瞬间失控倒灌。',
    resultText: '黑皮日记在石桌上焦黑卷曲，失控的灵魂反噬吞没了你的理智。',
    consume: [],
    produce: [],
    effects: {
      ritualDrama: true,
      triggerEnding: 'soul_backlash',
    },
  },
  {
    id: 'ritual_reckless_backlash_sacrifice',
    verb: 'ritual',
    priority: 65,
    title: '贸然施放残缺咒语：缺少容器的仪式反噬（极度危险）',
    duration: 14,
    match: (cards) =>
      cards.some((c) => c.id === 'soul_treatise') && cards.some((c) => c.id === 'chamber_sacrifice'),
    previewText: '⚠ 警告：既缺完整「魂器真相」又无合适容器，仅凭「密室的亡魂」强行分裂灵魂，灵魂碎片将无处锚定并立刻反噬自身。',
    startText: '你趁着灵魂撕裂贸然撕开灵魂，却发现没有锚定咒语与容器承接——逸散的黑魔法瞬间反卷入胸膛。',
    resultText: '石室烛火骤熄，无处安放的黑魔法力量瞬间失控。',
    consume: [],
    produce: [],
    effects: {
      ritualDrama: true,
      triggerEnding: 'soul_backlash',
    },
  },
];
