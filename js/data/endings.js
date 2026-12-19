/* ==========================================================================
   五大完整结局定义（依据学年选择与仪式稳定度动态生成克制、沉稳的尾声）
   ========================================================================== */

export const ENDINGS = {
  diary_horcrux: {
    id: 'diary_horcrux',
    type: 'victory',
    badge: '主线结局 · 结局 I',
    title: '漆黑的序章',
    subtitle: '十六岁的记忆封存于 1942 的黑皮纸页之间',
    hint: '在「仪式」中齐聚「魂器真相」「黑色皮面日记本」「密室的亡魂」（建议在第四槽放入「禁忌灵魂手稿」或「高阶黑魔法学识」稳定咒语）。',
    epilogue:
      '霍格沃茨的钟声沉沉回荡。长袍内袋里那本薄薄的 1942 黑色皮面日记已经合拢，一缕清醒而冷漠的十六岁灵魂碎片沉入空白纸页。死亡不再拥有独自终结你的权力。',
    buildDynamicEpilogue: (state) => {
      const hasAward = state.hasCardAnywhere('special_award') || state.flags.won_special_award;
      const hasOwls = state.hasCardAnywhere('owls_certificate') || state.flags.passed_owls;
      const flawless = Boolean(state.flags.flawless_horcrux);
      const parts = [
        flawless
          ? '借助完整的灵魂手稿与高阶黑魔法学识，最后一句咒语落定时甚至没有惊动窗外的夜风。一缕清醒而完整的灵魂碎片平顺沉入 1942 黑色皮面日记深处，静待日后再度开启斯莱特林的密室。'
          : '尽管缺少完整理论锚定让分裂灵魂的过程伴随着剧烈反冲，你仍凭冷硬意志将破碎的灵魂碎片强行封入了 1942 黑色皮面日记。封皮微微发烫，纸页间已多出一道难以察觉的冰冷回响。',
      ];
      if (hasAward) {
        parts.push(
          '奖杯陈列室里仍摆着阿曼多·迪佩特颁发的「校特殊贡献奖」。鲁伯·海格背负了密室事件的所有罪名，唯有半月形眼镜后的那双蓝眼睛在人群深处保持着冷静的沉默。'
        );
      } else {
        parts.push(
          '城堡里关于密室的恐慌尚未完全散去，但你已抹去了所有指向自己的直接线索，没人能把这本空白日记与二楼盥洗室的那夜联系起来。'
        );
      }
      if (hasOwls) {
        parts.push(
          '书桌上那张十二门全优的 O.W.L.s 成绩单无可挑剔，为你接下来留在城堡与步入魔法界提供了最稳妥的掩护。'
        );
      }
      return parts.join('\n\n');
    },
  },
  gaunt_ring: {
    id: 'gaunt_ring',
    type: 'victory',
    badge: '血脉延伸 · 结局 II',
    title: '冈特之血',
    subtitle: '1943 夏 · 小汉格顿与黑石金戒',
    hint: '查明「冈特血脉真相」并在 1943 夏前往小汉格顿夺取「冈特黑石金戒」，与「魂器真相」及稳定锚定一同完成分裂灵魂的仪式。',
    epilogue:
      '1943 年盛夏的暴雨洗净了小汉格顿山坡的泥泞。你抹去了那个麻瓜姓氏，将撕裂的灵魂封入佩弗利尔黑石金戒。此后，孤儿院的旧名不复存在。',
    buildDynamicEpilogue: (state) => {
      const hasKnights = state.hasCardAnywhere('knights_circle') || state.flags.formed_knights;
      const flawless = Boolean(state.flags.flawless_horcrux);
      return (
        '1943 年盛夏的雨夜里，山坡上的里德尔府彻底熄了灯。破败木屋中的莫芬·冈特会在被篡改的记忆里认下一切，而你手指上的佩弗利尔黑石金戒，已承接了你亲手撕下的一片灵魂。' +
        (flawless
          ? '整场仪式在完整手稿的约束下悄无声息地完成，没有留下任何可供追查的痕迹。'
          : '仓促分裂灵魂带来的灼痛久久未散，但戒面黑石终究吞下了那片灵魂。') +
        '\n\n' +
        (hasKnights
          ? '新学年开始时，沃尔普吉斯骑士仍会在地窖暗影中听从你的指示。你已经为自己准备了一个全新的名字。'
          : '你独自回到霍格沃茨特快的月台。那个麻瓜姓氏已被留在身后，更漫长的计划才刚刚开始。')
      );
    },
  },
  perfect_mask: {
    id: 'perfect_mask',
    type: 'neutral',
    badge: '模范之路 · 中立结局',
    title: '完美的假面',
    subtitle: '止步于灵魂红线之前的模范毕业生',
    hint: '取得「全优 O.W.L.s 成绩单」（或「校特殊贡献奖」）后，与「离校特快车票」在「周旋」中合上空白日记。',
    epilogue:
      '你最终合上了那本空白的 1942 黑色日记。十二门全优的成绩单、斯拉格霍恩的推荐信与魔法部的邀约随之而来。你选择了体面而克制的人生——只是每逢雨夜听见石壁深处的低鸣，你偶尔仍会想起十六岁那年停在边界前的一瞬。',
  },
  dumbledore_judgment: {
    id: 'dumbledore_judgment',
    type: 'defeat',
    badge: '行动败露 · 失败结局 I',
    title: '半月眼镜后的审判',
    subtitle: '完美伪装终究在审视之下露出裂痕',
    hint: '令「邓布利多的凝视」警觉度累积至上限时触发。',
    epilogue:
      '变形术教室的橡木门在你身后悄然合拢。阿不思·邓布利多没有提高音量，只是平静地摊开那几张拼凑完整的禁书焦痕、夜游记录与目击证词。半月形镜片在烛光下泛起冷光：“汤姆，你的才智毋庸置疑……但到此为止了。”',
  },
  soul_backlash: {
    id: 'soul_backlash',
    type: 'defeat',
    badge: '仪式失控 · 失败结局 II',
    title: '灵魂反噬',
    subtitle: '缺乏完整咒语或稳定锚定强行分裂灵魂的代价',
    hint: '以残缺「禁忌灵魂手稿」贸然施法，或在终局「仪式」中缺少稳定锚定时遭遇失控反噬。',
    epilogue:
      '未能妥善约束的黑魔法如寒潮般倒灌回你的胸口。烛火骤灭，石桌上的容器在失控魔力中焦黑开裂。灵魂黑魔法从不宽恕疏漏与草率。',
  },
};
