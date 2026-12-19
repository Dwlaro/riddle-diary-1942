/* ==========================================================================
   核心游戏状态机（纯原生 ES6，无框架依赖）
   负责：实时计时循环、卡牌堆叠/拆分/衰减、动词运转与收取、
        学期时钟、邓布利多温和警觉机制、自动存档与结局图鉴持久化。
   ========================================================================== */

import { GAME_CONFIG } from '../config.js';
import { CARDS, RESTRICTED_BOOK_IDS } from '../data/cards.js';
import { VERBS } from '../data/verbs.js';
import { TERM_EVENTS, QUIET_MONTH_INCIDENTS } from '../data/events.js';
import { ENDINGS } from '../data/endings.js';
import {
  getCardDef,
  resolveVerbSlots,
  matchRecipeForVerb,
  canCardFitSlot,
  findFirstCompatibleSlot,
} from './resolver.js';

const WATCH_THREAT_IDS = ['exposed_trace', 'suspicion_card', 'corridor_rumor', 'night_curfew', 'school_closure'];

export class GameState {
  constructor() {
    this.listeners = new Set();
    this.nextUid = 1;
    this.resetInternal();
  }

  resetInternal() {
    this.started = false;
    this.speed = 1; // 0 = 暂停, 1/2/3 = 倍速
    this.lastNonZeroSpeed = 1;
    this.elapsedSec = 0;
    this.autosaveTimer = 0;

    this.termIndex = 0;
    this.studyCount = 0;
    this.termLabel = '1942年9月 · 新学年开始';
    this.watchAlert = 0; // 0 ~ DUMBLEDORE_MAX_ALERT

    this.cards = []; // { uid, cardId, x, y, count, decayLeft?, spawnAt }
    this.verbs = {}; // verbId -> { id, unlocked, x, y, status, slottedCards, counterCard, activeRecipe, timeLeft, duration, resultPayload }

    this.flags = {};
    this.restrictedBookDeck = []; // 每局洗牌随机的霍格沃茨原著禁书队列
    this.quietIncidentDeck = []; // 无特殊主线事件月份的随机负面风波队列
    this.discoveredRecipes = []; // [{ id, verb, title, summary }]
    this.chronicle = []; // [{ timeText, title, text, tone }]
    this.unreadNotebook = false;
    this.onboardingDismissed = false;
    this.activeEnding = null;

    this.selectedCardUid = null;
    this.selectedVerbId = null;
    this.activeSlotIndex = 0;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(eventType, payload = {}) {
    for (const fn of this.listeners) {
      fn(eventType, payload, this);
    }
  }

  /**
   * 启动全新一局：1942 年 9 月 1 日五年级开学典礼
   */
  startNewGame() {
    this.resetInternal();
    this.started = true;
    this.restrictedBookDeck = this._createShuffledBookDeck();
    this.quietIncidentDeck = this._createShuffledIncidentDeck();

    // 初始化所有动词节点（开局仅展示 研习 与 周旋，其余随进度浮现）
    for (const v of Object.values(VERBS)) {
      this.verbs[v.id] = {
        id: v.id,
        unlocked: Boolean(v.unlockedAtStart),
        x: v.defaultPos.x,
        y: v.defaultPos.y,
        status: 'idle', // idle | running | completed
        slottedCards: [],
        counterCard: null,
        activeRecipe: null,
        timeLeft: 0,
        duration: 0,
        resultPayload: null,
        spawnAt: Date.now(),
      };
    }

    // 摆放五年级开学典礼初始 7 张卡牌（居中舒展落在 1.6× 宏阔祖母绿皮革桌垫中央）
    const startCards = [
      { cardId: 'sharp_mind', x: 1600, y: 1090 },
      { cardId: 'charming_mask', x: 1740, y: 1090 },
      { cardId: 'parseltongue', x: 1880, y: 1090 },
      { cardId: 'prefect_badge', x: 2020, y: 1090 },
      { cardId: 'slug_invitation', x: 2160, y: 1090 },
      { cardId: 'owls_schedule', x: 1740, y: 1290 },
      { cardId: 'orphanage_memory', x: 2020, y: 1290 },
    ];

    for (const item of startCards) {
      this.spawnCard(item.cardId, item.x, item.y, { silent: true });
    }

    this.addChronicle(
      '1942年9月1日 · 开学典礼',
      '你接过银绿色的斯莱特林级长徽章与斯拉格霍恩的烫金请柬。礼堂烛火摇曳，石壁深处隐约传来与你呼应的低沉嘶鸣。',
      'emerald'
    );

    this.saveToStorage();
    this.emit('game_started');
  }

  /**
   * 生成一张卡牌（支持唯一性检测、堆叠、防重叠落点）
   */
  spawnCard(cardId, x, y, opts = {}) {
    const def = getCardDef(cardId);
    if (!def) return null;

    if (opts.onlyIfMissing && this.hasCardAnywhere(cardId)) {
      return null;
    }

    if (def.unique && this.hasCardAnywhere(cardId)) {
      return null;
    }

    // 若卡牌可堆叠且无独立倒计时，优先叠到桌面已有同类牌上
    if (def.stackable && !def.decay) {
      const existing = this.cards.find((c) => c.cardId === cardId);
      if (existing) {
        existing.count += 1;
        this.emit('cards_changed');
        return existing;
      }
    }

    const pos = this.findFreeDeskSpot(x, y);
    const card = {
      uid: `c_${this.nextUid++}`,
      cardId,
      x: pos.x,
      y: pos.y,
      count: 1,
      decayLeft: def.decay ? def.decay : null,
      decayMax: def.decay ? def.decay : null,
      spawnAt: Date.now(),
    };

    this.cards.push(card);

    // 若生成了疑云、痕迹、流言、宵禁或停课危机，温和激活「邓布利多的凝视」
    if (WATCH_THREAT_IDS.includes(cardId)) {
      this.ensureDumbledoreWatchActive();
    }

    if (!opts.silent) {
      this.emit('card_spawned', { card });
    }
    this.emit('cards_changed');
    return card;
  }

  hasCardAnywhere(cardId) {
    if (this.cards.some((c) => c.cardId === cardId)) return true;
    for (const v of Object.values(this.verbs)) {
      if ((v.slottedCards || []).some((s) => s && s.cardId === cardId)) return true;
      if (v.counterCard && v.counterCard.cardId === cardId) return true;
    }
    return false;
  }

  /**
   * 为禁书区与霍格莫德黑市生成 Fisher-Yates 洗牌随机顺序的原著禁书书堆
   */
  _createShuffledBookDeck(excludeIds = []) {
    const pool = [...RESTRICTED_BOOK_IDS];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    if (excludeIds.length > 0 && excludeIds.length < pool.length) {
      const fresh = pool.filter((id) => !excludeIds.includes(id));
      const held = pool.filter((id) => excludeIds.includes(id));
      return [...fresh, ...held];
    }
    return pool;
  }

  /**
   * 按本局洗牌后的随机顺序抽取下一册不同的原著禁书；四册抽毕后自动重新洗牌
   */
  drawNextRestrictedBook() {
    if (!Array.isArray(this.restrictedBookDeck) || this.restrictedBookDeck.length === 0) {
      const currentlyHeld = RESTRICTED_BOOK_IDS.filter((id) => this.hasCardAnywhere(id));
      this.restrictedBookDeck = this._createShuffledBookDeck(currentlyHeld);
    }
    const nonHeldIdx = this.restrictedBookDeck.findIndex((id) => !this.hasCardAnywhere(id));
    const pickIdx = nonHeldIdx !== -1 ? nonHeldIdx : 0;
    const [bookId] = this.restrictedBookDeck.splice(pickIdx, 1);
    return bookId;
  }

  /**
   * 为无事件月份生成洗牌后的负面事件池（保证每轮不连续重复）
   */
  _createShuffledIncidentDeck() {
    const pool = QUIET_MONTH_INCIDENTS.map((inc) => inc.id);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool;
  }

  _drawNextQuietIncident() {
    if (!Array.isArray(this.quietIncidentDeck) || this.quietIncidentDeck.length === 0) {
      this.quietIncidentDeck = this._createShuffledIncidentDeck();
    }
    const id = this.quietIncidentDeck.shift();
    return QUIET_MONTH_INCIDENTS.find((inc) => inc.id === id) || QUIET_MONTH_INCIDENTS[0];
  }

  /**
   * 优先定向抽取高阶黑魔法原著禁书（用于三槽精准潜入禁书区）
   */
  drawPriorityRestrictedBook() {
    if (!Array.isArray(this.restrictedBookDeck) || this.restrictedBookDeck.length === 0) {
      const currentlyHeld = RESTRICTED_BOOK_IDS.filter((id) => this.hasCardAnywhere(id));
      this.restrictedBookDeck = this._createShuffledBookDeck(currentlyHeld);
    }
    const darkIdx = this.restrictedBookDeck.findIndex(
      (id) => (id === 'book_darkest_art' || id === 'book_moste_evile') && !this.hasCardAnywhere(id)
    );
    if (darkIdx !== -1) {
      const [bookId] = this.restrictedBookDeck.splice(darkIdx, 1);
      return bookId;
    }
    return this.drawNextRestrictedBook();
  }

  /**
   * 寻找就近不与卡牌/动词/四角 1.6× 大摆件碰撞重叠的书桌皮革垫空位
   */
  findFreeDeskSpot(targetX, targetY) {
    const minCardY = 1020; // 保留顶排行动槽与 1.6× 烛台/羽毛笔空间
    const maxCardY = 1840; // 避开底角 688px 深木魔杖与大型黄铜星盘
    const clampedTargetX = Math.max(820, Math.min(2920, targetX));
    const clampedTargetY = Math.max(minCardY, Math.min(maxCardY, targetY));

    const isOccupied = (px, py) => {
      for (const c of this.cards) {
        if (Math.abs(c.x - px) < 126 && Math.abs(c.y - py) < 174) return true;
      }
      for (const v of Object.values(this.verbs)) {
        if (Math.abs(v.x - px) < 138 && Math.abs(v.y - py) < 166) return true;
      }
      return false;
    };

    if (!isOccupied(clampedTargetX, clampedTargetY)) {
      return { x: clampedTargetX, y: clampedTargetY };
    }

    const stepX = 136;
    const stepY = 180;
    for (let ring = 1; ring <= 10; ring++) {
      const candidates = [];
      for (let dy = -ring; dy <= ring; dy++) {
        for (let dx = -ring; dx <= ring; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
          const px = Math.round(clampedTargetX + dx * stepX);
          const py = Math.round(clampedTargetY + dy * stepY);
          if (px < 760 || px > 2960) continue;
          if (py < minCardY || py > maxCardY) continue;
          candidates.push({ px, py, score: (dy < 0 ? 450 : 0) + Math.abs(dx) * 10 + Math.abs(dy) * 14 });
        }
      }
      candidates.sort((a, b) => a.score - b.score);
      for (const c of candidates) {
        if (!isOccupied(c.px, c.py)) {
          return { x: c.px, y: c.py };
        }
      }
    }
    return { x: Math.max(820, Math.min(2920, clampedTargetX)), y: minCardY };
  }

  /**
   * 将桌面上某张卡牌（或从堆叠中拆出 1 张）放入行动槽
   */
  slotCardIntoVerb(cardUid, verbId, preferredSlotIndex = null) {
    const cardIdx = this.cards.findIndex((c) => c.uid === cardUid);
    if (cardIdx === -1) return false;

    const card = this.cards[cardIdx];
    const def = getCardDef(card.cardId);
    const verb = this.verbs[verbId];
    if (!def || !verb || !verb.unlocked) return false;

    if (card.cooldownLeft && card.cooldownLeft > 0) {
      this.emit('whisper', {
        text: `「${def.name}」刚结束行动，需暂避休整 ${Math.ceil(card.cooldownLeft)} 秒后再用。`,
        tone: 'default',
      });
      return false;
    }

    // 特殊支持：给运行中的「邓布利多的凝视」填入反制伪装卡
    if (verb.id === 'dumbledore_watch' && verb.status === 'running') {
      if (!canCardFitSlot(verb, 0, def)) return false;
      const extracted = this._takeSingleFromDesk(cardIdx);
      verb.counterCard = extracted;
      this.selectedVerbId = verb.id;
      this.emit('slot_snapped', { verbId, cardId: extracted.cardId });
      this.emit('whisper', {
        text: `你从容递出「${def.name}」，准备化解半月形眼镜后的审视。`,
        tone: 'emerald',
      });
      this.emit('state_changed');
      return true;
    }

    if (verb.status !== 'idle') return false;

    let slotIndex = preferredSlotIndex;
    if (slotIndex === null || !canCardFitSlot(verb, slotIndex, def)) {
      slotIndex = findFirstCompatibleSlot(verb, def);
    }
    if (slotIndex === -1) return false;

    // 若之前开着另一个未启动的行动面板且里面留着牌，切换时自动把旧面板的牌归还桌面
    if (this.selectedVerbId && this.selectedVerbId !== verbId) {
      this.unslotAllFromVerb(this.selectedVerbId, { silent: true });
    }
    const freshCardIdx = this.cards.findIndex((c) => c.uid === cardUid);
    if (freshCardIdx === -1) return false;

    const extracted = this._takeSingleFromDesk(freshCardIdx);
    verb.slottedCards[slotIndex] = extracted;

    this.selectedVerbId = verb.id;
    // 自动把焦点切到下一个空槽（通用支持 2 / 3 / 4 槽位动态展开）
    const nextSlots = resolveVerbSlots(verb);
    const firstEmpty = nextSlots.find((s) => !verb.slottedCards[s.index]);
    this.activeSlotIndex = firstEmpty ? firstEmpty.index : nextSlots.length;

    this.emit('slot_snapped', { verbId, cardId: extracted.cardId });
    this.emit('state_changed');
    return true;
  }

  _takeSingleFromDesk(cardIdx) {
    const card = this.cards[cardIdx];
    if (card.count > 1) {
      card.count -= 1;
      return {
        uid: `c_${this.nextUid++}`,
        cardId: card.cardId,
        originX: card.x,
        originY: card.y,
        decayLeft: card.decayLeft,
        decayMax: card.decayMax,
      };
    }
    this.cards.splice(cardIdx, 1);
    if (this.selectedCardUid === card.uid) {
      this.selectedCardUid = null;
    }
    return {
      uid: card.uid,
      cardId: card.cardId,
      originX: card.x,
      originY: card.y,
      decayLeft: card.decayLeft,
      decayMax: card.decayMax,
    };
  }

  /**
   * 从待机行动槽取出卡牌放回桌面
   */
  unslotCardFromVerb(verbId, slotIndex) {
    const verb = this.verbs[verbId];
    if (!verb) return false;

    if (verb.id === 'dumbledore_watch' && verb.status === 'running' && verb.counterCard) {
      this._returnItemToDesk(verb.counterCard, verb.x, verb.y + 165);
      verb.counterCard = null;
      this.emit('card_dropped');
      this.emit('state_changed');
      return true;
    }

    if (verb.status !== 'idle') return false;
    const item = verb.slottedCards[slotIndex];
    if (!item) return false;

    verb.slottedCards[slotIndex] = null;
    // 若移除了主槽（0 号槽），将辅助槽卡牌也一并归还桌面，避免孤立槽位状态
    if (slotIndex === 0) {
      for (let i = 1; i < verb.slottedCards.length; i++) {
        if (verb.slottedCards[i]) {
          this._returnItemToDesk(verb.slottedCards[i], verb.x + i * 110, verb.y + 170);
          verb.slottedCards[i] = null;
        }
      }
      verb.slottedCards = [];
    } else {
      // 动态多槽位（3/4 槽）级联清理：若移除前置槽位导致后续动态槽收回，自动归还其中卡牌
      let pruned = true;
      while (pruned) {
        pruned = false;
        const validSlots = resolveVerbSlots(verb);
        const validByIdx = new Map(validSlots.map((s) => [s.index, s]));
        for (let i = 1; i < verb.slottedCards.length; i++) {
          const extra = verb.slottedCards[i];
          if (!extra) continue;
          const slotSpec = validByIdx.get(i);
          const extraDef = getCardDef(extra.cardId);
          if (!slotSpec || !extraDef || !slotSpec.accept(extraDef)) {
            this._returnItemToDesk(extra, extra.originX || verb.x + i * 110, extra.originY || verb.y + 170);
            verb.slottedCards[i] = null;
            pruned = true;
          }
        }
      }
    }

    this._returnItemToDesk(item, item.originX || verb.x, item.originY || verb.y + 170);
    this.activeSlotIndex = slotIndex;
    this.emit('card_dropped');
    this.emit('state_changed');
    return true;
  }

  /**
   * 取出指定待机行动槽中的全部卡牌并归还桌面（正在运转或已完成的行动槽不受影响）
   */
  unslotAllFromVerb(verbId, opts = {}) {
    const verb = this.verbs[verbId];
    if (!verb || verb.status !== 'idle') return 0;

    let returned = 0;
    for (let i = 0; i < (verb.slottedCards || []).length; i++) {
      const item = verb.slottedCards[i];
      if (!item) continue;
      this._returnItemToDesk(
        item,
        item.originX || verb.x - 60 + i * 110,
        item.originY || verb.y + 170
      );
      returned += 1;
    }

    if (returned > 0) {
      verb.slottedCards = [];
      if (this.selectedVerbId === verbId) {
        this.activeSlotIndex = 0;
      }
      if (!opts.silent) {
        this.emit('card_dropped');
      }
    }
    return returned;
  }

  /**
   * 关闭当前展开的行动槽面板，并自动把待机槽内的卡牌全部归还桌面
   */
  closeVerbDrawer() {
    if (!this.selectedVerbId) return false;
    const prevId = this.selectedVerbId;
    const returned = this.unslotAllFromVerb(prevId);
    this.selectedVerbId = null;
    this.activeSlotIndex = 0;
    this.emit(returned > 0 ? 'state_changed' : 'selection_changed');
    return true;
  }

  /**
   * 分级轻冷却规则：仅对人物卡与可反复探索的高收益地点施加短冷却；
   * 敏锐心智、完美伪装、蛇佬腔、级长徽章、校特殊贡献奖等特质/器物保持 0 CD。
   */
  _getPostUseCooldown(cardId) {
    const def = getCardDef(cardId);
    if (!def) return 0;
    if (def.category === 'person' && cardId !== 'myrtle') {
      return GAME_CONFIG.PERSON_COOLDOWN_SEC || 0;
    }
    if (['restricted_section', 'forbidden_forest', 'hogsmeade'].includes(cardId)) {
      return GAME_CONFIG.REPEATABLE_LOCATION_COOLDOWN_SEC || 0;
    }
    return 0;
  }

  _returnItemToDesk(item, fallbackX, fallbackY, cooldownSec = 0) {
    const def = getCardDef(item.cardId);
    if (!def) return;

    if (def.stackable && !def.decay && !cooldownSec) {
      const existing = this.cards.find((c) => c.cardId === item.cardId);
      if (existing) {
        existing.count += 1;
        return;
      }
    }

    const pos = this.findFreeDeskSpot(fallbackX, fallbackY);
    this.cards.push({
      uid: item.uid || `c_${this.nextUid++}`,
      cardId: item.cardId,
      x: pos.x,
      y: pos.y,
      count: 1,
      decayLeft: item.decayLeft ?? (def.decay || null),
      decayMax: item.decayMax ?? (def.decay || null),
      cooldownLeft: cooldownSec > 0 ? cooldownSec : null,
      cooldownMax: cooldownSec > 0 ? cooldownSec : null,
      spawnAt: Date.now(),
    });
  }

  /**
   * 启动主动行动槽
   */
  startVerb(verbId) {
    const verb = this.verbs[verbId];
    if (!verb || verb.status !== 'idle') return false;

    const recipe = matchRecipeForVerb(verbId, verb.slottedCards, this);
    if (!recipe) return false;

    const scaledDuration = Math.max(
      3,
      Math.round(recipe.duration * GAME_CONFIG.ACTION_DURATION_SCALE)
    );

    verb.status = 'running';
    verb.activeRecipe = recipe.id;
    verb.duration = scaledDuration;
    verb.timeLeft = scaledDuration;
    verb.resultPayload = null;

    this.emit('verb_started', { verbId, recipe });
    this.emit('state_changed');
    return true;
  }

  /**
   * 收取已完成行动槽的结果与产出卡牌
   */
  collectVerb(verbId) {
    const verb = this.verbs[verbId];
    if (!verb || verb.status !== 'completed') return false;

    const payload = verb.resultPayload;
    if (!payload) {
      verb.status = 'idle';
      this.emit('state_changed');
      return true;
    }

    // 1. 先应用新动词解锁、学期时钟与特殊状态清除，确保后续卡牌落点自动避开新解锁行动槽
    const fx = payload.effects || {};
    if (fx.setFlag) {
      this.flags[fx.setFlag] = true;
    }
    if (fx.incStudyCount) {
      this.studyCount = (this.studyCount || 0) + 1;
      // 只有推进到春季之后且学习充分时才可提前触发 O.W.L.s，保持逐月学年真实感
      if (this.studyCount >= 5 && this.termIndex >= 5 && !this.flags.passed_owls && !this.hasCardAnywhere('owls_exam')) {
        this.spawnCard('owls_exam', 1740, 1090);
        this.emit('whisper', {
          text: '备考进度已充分，礼堂提前送来了「O.W.L.s 统考」通知。',
          tone: 'emerald',
        });
      }
    }
    if (Array.isArray(fx.removeCardsById) && fx.removeCardsById.length > 0) {
      for (const rmId of fx.removeCardsById) {
        for (let i = this.cards.length - 1; i >= 0; i--) {
          if (this.cards[i].cardId === rmId) {
            if (this.selectedCardUid === this.cards[i].uid) this.selectedCardUid = null;
            this.cards.splice(i, 1);
          }
        }
      }
    }
    if (fx.unlockVerb && this.verbs[fx.unlockVerb] && !this.verbs[fx.unlockVerb].unlocked) {
      this.verbs[fx.unlockVerb].unlocked = true;
      this.verbs[fx.unlockVerb].spawnAt = Date.now();
      this.emit('verb_unlocked', { verbId: fx.unlockVerb });
      this.emit('whisper', {
        text: `书桌上浮现了新的行动槽：「${VERBS[fx.unlockVerb].name}」`,
        tone: 'emerald',
      });
    }
    if (fx.startTermClock) {
      this.ensureTermClockStarted();
    }
    if (fx.reduceWatch) {
      this.watchAlert = Math.max(0, this.watchAlert - fx.reduceWatch);
    }
    if (fx.ritualDrama) {
      this.emit('ritual_drama');
    }

    // 2. 返还未被消耗的原槽位卡牌（同时支持按槽位索引 consume 与按卡牌ID consumeCardIds 精确消耗）
    const consumedIdx = new Set(payload.consume || []);
    const consumeById = [...(payload.consumeCardIds || [])];
    (verb.slottedCards || []).forEach((item, idx) => {
      if (!item) return;
      if (consumedIdx.has(idx)) return;
      const idMatchPos = consumeById.indexOf(item.cardId);
      if (idMatchPos !== -1) {
        consumeById.splice(idMatchPos, 1);
        return;
      }
      const cooldownSec = this._getPostUseCooldown(item.cardId);
      this._returnItemToDesk(
        item,
        item.originX || verb.x - 60 + idx * 120,
        item.originY || 710,
        cooldownSec
      );
    });

    // 3. 生成新产出卡牌（落在行动槽下方可见书桌皮革垫上）
    const spawnedCards = [];
    for (let i = 0; i < (payload.producedIds || []).length; i++) {
      const pid = payload.producedIds[i];
      const spawned = this.spawnCard(pid, verb.x - 66 + i * 132, 1090);
      if (spawned) spawnedCards.push(spawned);
    }

    // 4. 记录日志与已发现配方
    if (payload.recipeId && !this.discoveredRecipes.some((r) => r.id === payload.recipeId)) {
      this.discoveredRecipes.unshift({
        id: payload.recipeId,
        verb: VERBS[verb.id]?.name || verb.id,
        title: payload.title,
        summary: payload.resultText,
      });
      this.unreadNotebook = true;
    }

    this.addChronicle(payload.title, payload.resultText, payload.tone || 'default');
    if (fx.whisper) {
      this.emit('whisper', { text: fx.whisper, tone: 'emerald' });
    }

    // 5. 重置动词槽状态
    verb.status = 'idle';
    verb.slottedCards = [];
    verb.activeRecipe = null;
    verb.timeLeft = 0;
    verb.duration = 0;
    verb.resultPayload = null;

    this.saveToStorage();
    this.emit('verb_collected', { verbId, spawnedCards });

    if (fx.triggerEnding) {
      this.triggerEnding(fx.triggerEnding);
      return true;
    }

    this.emit('state_changed');
    return true;
  }

  /**
   * 激活并温和运转「学期时钟」
   */
  ensureTermClockStarted() {
    const clock = this.verbs.term_clock;
    if (!clock) return;
    if (!clock.unlocked) {
      clock.unlocked = true;
      clock.spawnAt = Date.now();
      this.emit('verb_unlocked', { verbId: 'term_clock' });
    }
    if (clock.status === 'idle') {
      clock.status = 'running';
      clock.duration = GAME_CONFIG.TERM_CYCLE_SECONDS;
      clock.timeLeft = GAME_CONFIG.TERM_CYCLE_SECONDS;
    }
  }

  /**
   * 当桌面首次出现「一丝疑云」时，激活温和的「邓布利多的凝视」
   */
  ensureDumbledoreWatchActive() {
    const watch = this.verbs.dumbledore_watch;
    if (!watch) return;
    const newlyUnlocked = !watch.unlocked;
    if (newlyUnlocked) {
      watch.unlocked = true;
      watch.spawnAt = Date.now();
      this.emit('warning_sound');
      this.emit('whisper', {
        text: '半月形眼镜后的目光掠过你的衣袖——「邓布利多的凝视」已在桌角浮现。可用完美伪装或声望化解。',
        tone: 'warn',
      });
    }
    if (watch.status === 'idle') {
      watch.status = 'running';
      watch.duration = GAME_CONFIG.DUMBLEDORE_WATCH_SECONDS;
      watch.timeLeft = GAME_CONFIG.DUMBLEDORE_WATCH_SECONDS;
    }
  }

  /**
   * 主时间片步进（每秒多次调用，dt 单位：秒）
   */
  tick(rawDt) {
    if (!this.started || this.activeEnding || this.speed === 0) return;

    const dt = rawDt * this.speed;
    this.elapsedSec += dt;
    this.autosaveTimer += rawDt;

    let dirty = false;

    // 1. 更新时效卡牌衰减与人物/地点轻冷却恢复
    for (let i = this.cards.length - 1; i >= 0; i--) {
      const card = this.cards[i];
      if (card.cooldownLeft !== null && card.cooldownLeft > 0) {
        card.cooldownLeft -= dt;
        if (card.cooldownLeft <= 0) {
          card.cooldownLeft = null;
          card.cooldownMax = null;
          dirty = true;
        }
      }
      if (card.decayLeft !== null && card.decayLeft > 0) {
        card.decayLeft -= dt;
        if (card.decayLeft <= 0) {
          const def = getCardDef(card.cardId);
          this.cards.splice(i, 1);
          if (this.selectedCardUid === card.uid) this.selectedCardUid = null;
          const decayMsg = def?.decayWhisper || `时间流逝，「${def?.name || '状态'}」已悄然消散。`;
          this.emit('whisper', {
            text: decayMsg,
            tone: def?.isRestrictedBook ? 'warn' : 'default',
          });
          if (def?.decayWhisper) {
            this.addChronicle(`期限已到 · ${def.name}`, decayMsg, 'default');
          }
          dirty = true;
        }
      }
    }

    // 2. 更新所有本帧开始前已在运行中的动词槽（避免同帧刚被激活的凝视/时钟立即扣减整帧耗时）
    const runningVerbs = Object.values(this.verbs).filter((v) => v.unlocked && v.status === 'running');
    for (const verb of runningVerbs) {
      verb.timeLeft -= dt;
      if (verb.timeLeft <= 0) {
        verb.timeLeft = 0;
        if (verb.id === 'term_clock') {
          this._resolveTermClockCycle(verb);
        } else if (verb.id === 'dumbledore_watch') {
          this._resolveDumbledoreWatchCycle(verb);
        } else {
          this._finishManualVerb(verb);
        }
        dirty = true;
      }
    }

    if (this.autosaveTimer >= GAME_CONFIG.AUTOSAVE_INTERVAL_SEC) {
      this.autosaveTimer = 0;
      this.saveToStorage();
    }

    this.emit('tick', { dirty });
  }

  _finishManualVerb(verb) {
    const recipe = matchRecipeForVerb(verb.id, verb.slottedCards, this);
    if (!recipe) {
      verb.status = 'idle';
      return;
    }

    // 支持概率分支结算钩子（如研习禁书时判定成功抄录 vs 黑魔法反噬留下暴露痕迹）
    let outcomeResultText = recipe.resultText;
    let outcomeProduce = recipe.produce || [];
    let outcomeEffects = { ...(recipe.effects || {}) };
    let outcomeTone = 'default';

    if (typeof recipe.resolveOutcome === 'function') {
      const branch = recipe.resolveOutcome(this);
      if (branch) {
        if (branch.resultText) outcomeResultText = branch.resultText;
        if (Array.isArray(branch.produce)) outcomeProduce = branch.produce;
        if (branch.effects) outcomeEffects = { ...outcomeEffects, ...branch.effects };
        if (branch.tone) outcomeTone = branch.tone;
        if (branch.warnSound) this.emit('warning_sound');
      }
    }

    // 计算本次实际产出的卡牌 ID 列表（含概率与唯一性过滤）
    const producedIds = [];
    for (const entry of outcomeProduce) {
      if (entry.chance !== undefined && Math.random() > entry.chance) continue;
      if (entry.onlyIfMissing && this.hasCardAnywhere(entry.cardId)) continue;
      const def = getCardDef(entry.cardId);
      if (def?.unique && (this.hasCardAnywhere(entry.cardId) || producedIds.includes(entry.cardId))) {
        continue;
      }
      producedIds.push(entry.cardId);
    }

    verb.status = 'completed';
    verb.resultPayload = {
      recipeId: recipe.id,
      title: recipe.title,
      resultText: outcomeResultText,
      tone: outcomeTone,
      consume: recipe.consume || [],
      consumeCardIds: recipe.consumeCardIds || [],
      producedIds,
      effects: outcomeEffects,
    };

    this.emit('verb_completed', { verbId: verb.id, payload: verb.resultPayload });
    this.emit('state_changed');
  }

  _resolveTermClockCycle(clock) {
    const isPostCycle = this.termIndex >= TERM_EVENTS.length;
    const idx = Math.min(this.termIndex, TERM_EVENTS.length - 1);
    const ev = TERM_EVENTS[idx];
    this.termIndex += 1;
    this.termLabel = ev.termLabel;

    if (!isPostCycle) {
      for (const p of ev.produce || []) {
        if (p.cardId === 'owls_exam' && this.flags.passed_owls) continue;
        if (p.cardId === 'summer_departure' && this.flags.reached_hangleton) continue;
        this.spawnCard(p.cardId, clock.x + 140, 1090, { onlyIfMissing: p.onlyIfMissing });
      }
    }

    // 无特殊主线事件的月份（或 1943 夏后续月度轮转）：随机产生一则负面风波（暴露痕迹/流言/宵禁/疑云/疲惫）
    if (ev.isQuietMonth || isPostCycle) {
      const inc = this._drawNextQuietIncident();
      if (inc) {
        this.spawnCard(inc.cardId, clock.x + 140, 1090);
        if (inc.tone === 'warn') this.emit('warning_sound');
        this.addChronicle(
          `月度事件 · ${ev.title} / ${inc.title}`,
          `${ev.text} ${inc.text}`,
          inc.tone || 'default'
        );
        this.emit('whisper', {
          text: `【${ev.termLabel}】${inc.title}——桌面出现了「${CARDS[inc.cardId]?.name || '异动'}」。`,
          tone: inc.tone || 'default',
        });
      }
    } else {
      this.addChronicle(`学年推进 · ${ev.title}`, ev.text, 'default');
      this.emit('whisper', { text: `【${ev.termLabel}】${ev.title}`, tone: 'default' });
    }

    this.emit('verb_completed', { verbId: 'term_clock' });

    // 自动进入下一轮学期沙漏
    clock.duration = GAME_CONFIG.TERM_CYCLE_SECONDS;
    clock.timeLeft = GAME_CONFIG.TERM_CYCLE_SECONDS;
    this.emit('state_changed');
  }

  _resolveDumbledoreWatchCycle(watch) {
    const hasExposed = this.cards.some((c) => c.cardId === 'exposed_trace');
    const hasSuspicionOnDesk = this.cards.some((c) => WATCH_THREAT_IDS.includes(c.cardId));

    if (watch.counterCard) {
      const def = getCardDef(watch.counterCard.cardId);
      const consumeCounter = watch.counterCard.cardId === 'model_reputation';
      const extraDrop = watch.counterCard.cardId === 'special_award' ? 2 : 1;
      if (!consumeCounter) {
        this._returnItemToDesk(watch.counterCard, watch.x + 190, 1090);
      }
      watch.counterCard = null;
      this.watchAlert = Math.max(0, this.watchAlert - extraDrop);
      this.addChronicle(
        '邓布利多的凝视 · 平稳化解',
        `邓布利多在走廊与你擦肩而过。你凭「${def?.name || '掩护'}」保持恰当礼节，他的怀疑无从着力。`,
        'emerald'
      );
      this.emit('whisper', {
        text: `你凭「${def?.name}」稳妥应对了邓布利多的审视。`,
        tone: 'emerald',
      });
    } else if (hasSuspicionOnDesk) {
      // 优先捕捉威胁更高的「暴露的痕迹」（警觉 +2），其次捕捉疑云/流言/宵禁（警觉 +1）
      let alertGain = 1;
      let caughtName = '一丝疑云';
      if (hasExposed) {
        const eIdx = this.cards.findIndex((c) => c.cardId === 'exposed_trace');
        if (eIdx !== -1) this.cards.splice(eIdx, 1);
        alertGain = 2;
        caughtName = '暴露的痕迹';
      } else {
        const cIdx = this.cards.findIndex((c) =>
          ['suspicion_card', 'corridor_rumor', 'night_curfew'].includes(c.cardId)
        );
        if (cIdx !== -1) {
          caughtName = getCardDef(this.cards[cIdx].cardId)?.name || '一丝疑云';
          this.cards.splice(cIdx, 1);
        } else {
          caughtName = '停课危机';
        }
      }

      this.watchAlert = Math.min(GAME_CONFIG.DUMBLEDORE_MAX_ALERT, this.watchAlert + alertGain);
      this.emit('warning_sound');
      this.addChronicle(
        '邓布利多的凝视 · 警觉上升',
        `桌上的「${caughtName}」被阿不思·邓布利多敏锐捕捉（警觉 +${alertGain}，当前 ${this.watchAlert}/${GAME_CONFIG.DUMBLEDORE_MAX_ALERT}）。记得及时通过「周旋」清理，或在倒计时内填入完美伪装与声望。`,
        'warn'
      );
      this.emit('whisper', {
        text: `邓布利多捕捉到了「${caughtName}」（警觉 +${alertGain}，当前 ${this.watchAlert}/${GAME_CONFIG.DUMBLEDORE_MAX_ALERT}）`,
        tone: 'warn',
      });

      if (this.watchAlert >= GAME_CONFIG.DUMBLEDORE_MAX_ALERT) {
        this.triggerEnding('dumbledore_judgment');
        return;
      }
    } else {
      if (this.watchAlert > 0) this.watchAlert -= 1;
      watch.status = 'idle';
      this.emit('state_changed');
      return;
    }

    if (this.cards.some((c) => WATCH_THREAT_IDS.includes(c.cardId))) {
      watch.duration = GAME_CONFIG.DUMBLEDORE_WATCH_SECONDS;
      watch.timeLeft = GAME_CONFIG.DUMBLEDORE_WATCH_SECONDS;
    } else {
      watch.status = 'idle';
    }
    this.emit('state_changed');
  }

  /**
   * 触发结局并写入结局图鉴（支持动态成就尾声）
   */
  triggerEnding(endingId) {
    const rawEnding = ENDINGS[endingId];
    if (!rawEnding) return;

    const ending = {
      ...rawEnding,
      epilogue: rawEnding.buildDynamicEpilogue
        ? rawEnding.buildDynamicEpilogue(this)
        : rawEnding.epilogue,
    };

    this.activeEnding = ending;
    this.speed = 0;

    const unlocked = this.getUnlockedEndings();
    if (!unlocked.includes(endingId)) {
      unlocked.push(endingId);
      try {
        localStorage.setItem(GAME_CONFIG.STORAGE_ENDINGS_KEY, JSON.stringify(unlocked));
      } catch {
        // 忽略存储限制
      }
    }

    this.emit('ending_triggered', { ending });
    this.emit('state_changed');
  }

  getUnlockedEndings() {
    try {
      const raw = localStorage.getItem(GAME_CONFIG.STORAGE_ENDINGS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  /**
   * 一键按类别把书桌皮革垫上的散乱卡牌整齐归位（避开四角装饰与行动槽）
   */
  tidyDeskCards() {
    const catOrder = ['trait', 'relic', 'person', 'lore', 'location', 'status', 'threat'];
    const sorted = [...this.cards].sort((a, b) => {
      const da = getCardDef(a.cardId);
      const db = getCardDef(b.cardId);
      const oa = catOrder.indexOf(da?.category || 'status');
      const ob = catOrder.indexOf(db?.category || 'status');
      if (oa !== ob) return oa - ob;
      return (da?.name || '').localeCompare(db?.name || '', 'zh-CN');
    });

    const cols = 10;
    const stepX = 144;
    const startY = 1090;
    sorted.forEach((card, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const rowCount = Math.min(cols, sorted.length - row * cols);
      const rowStartX = Math.round(GAME_CONFIG.INITIAL_CENTER_X - ((rowCount - 1) * stepX) / 2);
      card.x = rowStartX + col * stepX;
      card.y = Math.min(1820, startY + row * 184);
    });

    this.emit('cards_changed');
    this.emit('whisper', { text: '书桌上的卡牌已按类别整齐归位。', tone: 'default' });
  }

  setSpeed(newSpeed) {
    if (newSpeed === this.speed) return;
    if (newSpeed > 0) this.lastNonZeroSpeed = newSpeed;
    this.speed = newSpeed;
    this.emit('speed_changed', { speed: this.speed });
  }

  togglePause() {
    if (this.speed === 0) {
      this.setSpeed(this.lastNonZeroSpeed || 1);
    } else {
      this.setSpeed(0);
    }
  }

  addChronicle(title, text, tone = 'default') {
    const mins = Math.floor(this.elapsedSec / 60);
    const secs = Math.floor(this.elapsedSec % 60);
    const timeText = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    this.chronicle.unshift({ timeText, title, text, tone });
    if (this.chronicle.length > 60) this.chronicle.pop();
  }

  /**
   * 自动保存至 localStorage
   */
  saveToStorage() {
    if (!this.started || this.activeEnding) return;
    try {
      const snapshot = {
        nextUid: this.nextUid,
        elapsedSec: this.elapsedSec,
        termIndex: this.termIndex,
        studyCount: this.studyCount,
        termLabel: this.termLabel,
        watchAlert: this.watchAlert,
        cards: this.cards,
        verbs: this.verbs,
        flags: this.flags,
        restrictedBookDeck: this.restrictedBookDeck,
        quietIncidentDeck: this.quietIncidentDeck,
        discoveredRecipes: this.discoveredRecipes,
        chronicle: this.chronicle,
        onboardingDismissed: this.onboardingDismissed,
      };
      localStorage.setItem(GAME_CONFIG.STORAGE_SAVE_KEY, JSON.stringify(snapshot));
    } catch {
      // 静默忽略隐私模式配额限制
    }
  }

  hasSavedGame() {
    try {
      return Boolean(localStorage.getItem(GAME_CONFIG.STORAGE_SAVE_KEY));
    } catch {
      return false;
    }
  }

  loadFromStorage() {
    try {
      const raw = localStorage.getItem(GAME_CONFIG.STORAGE_SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      this.resetInternal();
      this.started = true;
      this.nextUid = data.nextUid || 100;
      this.elapsedSec = data.elapsedSec || 0;
      this.termIndex = data.termIndex || 0;
      this.studyCount = data.studyCount || 0;
      this.termLabel = data.termLabel || '1942年9月 · 新学年开始';
      this.watchAlert = data.watchAlert || 0;
      this.cards = Array.isArray(data.cards) ? data.cards : [];
      // 兼容旧版通用 forbidden_book 存档，平滑迁移为原著《魔法最邪恶》
      for (const c of this.cards) {
        if (c.cardId === 'forbidden_book') c.cardId = 'book_moste_evile';
      }
      this.verbs = data.verbs || {};
      for (const v of Object.values(this.verbs)) {
        if (Array.isArray(v.slottedCards)) {
          for (const s of v.slottedCards) {
            if (s && s.cardId === 'forbidden_book') s.cardId = 'book_moste_evile';
          }
        }
      }
      this.flags = data.flags || {};
      this.restrictedBookDeck =
        Array.isArray(data.restrictedBookDeck) && data.restrictedBookDeck.length > 0
          ? data.restrictedBookDeck.filter((id) => RESTRICTED_BOOK_IDS.includes(id))
          : this._createShuffledBookDeck();
      this.quietIncidentDeck =
        Array.isArray(data.quietIncidentDeck) && data.quietIncidentDeck.length > 0
          ? data.quietIncidentDeck
          : this._createShuffledIncidentDeck();
      this.discoveredRecipes = data.discoveredRecipes || [];
      this.chronicle = data.chronicle || [];
      this.onboardingDismissed = Boolean(data.onboardingDismissed);

      // 补齐未来版本新增的动词定义
      for (const v of Object.values(VERBS)) {
        if (!this.verbs[v.id]) {
          this.verbs[v.id] = {
            id: v.id,
            unlocked: Boolean(v.unlockedAtStart),
            x: v.defaultPos.x,
            y: v.defaultPos.y,
            status: 'idle',
            slottedCards: [],
            counterCard: null,
            activeRecipe: null,
            timeLeft: 0,
            duration: 0,
            resultPayload: null,
            spawnAt: Date.now(),
          };
        }
      }

      this.emit('game_started');
      return true;
    } catch {
      return false;
    }
  }

  clearSave() {
    try {
      localStorage.removeItem(GAME_CONFIG.STORAGE_SAVE_KEY);
    } catch {
      // ignore
    }
  }
}

export const gameState = new GameState();
