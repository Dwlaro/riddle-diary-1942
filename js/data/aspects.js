/* ==========================================================================
   七大核心特质属性（Aspects）与卡牌分类元数据
   ========================================================================== */

export const ASPECTS = {
  ambition: {
    id: 'ambition',
    name: '野心',
    short: '野',
    color: '#cfa34e',
    desc: '拒绝平庸、渴望超越普通巫师与死亡界线的冷静意志。',
  },
  charm: {
    id: 'charm',
    name: '伪装',
    short: '伪',
    color: '#e6dec8',
    desc: '无可挑剔的礼貌、级长身份与教授眼中的模范形象，是化解怀疑的护盾。',
  },
  arcana: {
    id: 'arcana',
    name: '奥秘',
    short: '奥',
    color: '#9c70cc',
    desc: '深入的魔咒知识、禁书理论与灵魂魔法研究。同阶知识通常可在「研习」中整合升阶。',
  },
  serpent: {
    id: 'serpent',
    name: '古蛇',
    short: '蛇',
    color: '#2fa36b',
    desc: '蛇佬腔的血脉联系、斯莱特林的古老传说与密室共鸣。',
  },
  shadow: {
    id: 'shadow',
    name: '阴影',
    short: '影',
    color: '#7f93a3',
    desc: '夜间潜行、隐蔽行踪、暗中打探与利用他人弱点的手段。',
  },
  rift: {
    id: 'rift',
    name: '裂痕',
    short: '裂',
    color: '#c9444c',
    desc: '涉足禁忌黑魔法与漠视生命在灵魂上留下的冷酷痕迹。',
  },
  suspicion: {
    id: 'suspicion',
    name: '疑云',
    short: '疑',
    color: '#d97a2b',
    desc: '行动疏漏留下的可疑痕迹。若放任不管，会引来邓布利多的冷静审视。',
  },
};

export const CATEGORIES = {
  trait: { id: 'trait', label: '特质 · 天赋与手段', order: 1 },
  relic: { id: 'relic', label: '物品 · 器物与凭证', order: 2 },
  person: { id: 'person', label: '人物 · 教授与追随者', order: 3 },
  lore: { id: 'lore', label: '学识 · 理论与记忆', order: 4 },
  location: { id: 'location', label: '地点 · 隐秘去处', order: 5 },
  status: { id: 'status', label: '局势 · 契机与声望', order: 6 },
  threat: { id: 'threat', label: '危机 · 怀疑与隐患', order: 7 },
};
