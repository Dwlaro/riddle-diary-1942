/* ==========================================================================
   配方匹配、槽位约束与实时策略提示解析引擎
   ========================================================================== */

import { CARDS } from '../data/cards.js';
import { RECIPES, getVerbSlots } from '../data/recipes.js';

/**
 * 获取某张卡牌实例的定义对象
 */
export function getCardDef(cardId) {
  return CARDS[cardId] || null;
}

/**
 * 计算某动词当前动态槽位定义
 */
export function resolveVerbSlots(verbState) {
  if (!verbState) return [];
  const placedDefs = (verbState.slottedCards || [])
    .map((slotItem) => (slotItem ? getCardDef(slotItem.cardId) : null));
  return getVerbSlots(verbState.id, placedDefs);
}

/**
 * 判断某张卡牌能否放入某个动词的指定槽位
 */
export function canCardFitSlot(verbState, slotIndex, cardDef) {
  if (!verbState || !cardDef) return false;

  // 邓布利多凝视运行时，允许放入一张伪装/声望卡作为反制掩护！
  if (verbState.id === 'dumbledore_watch' && verbState.status === 'running') {
    if (slotIndex !== 0) return false;
    if (verbState.counterCard) return false;
    return (cardDef.aspects.charm || 0) >= 2;
  }

  if (verbState.status !== 'idle') return false;
  const slots = resolveVerbSlots(verbState);
  const slot = slots.find((s) => s.index === slotIndex);
  if (!slot) return false;
  if (verbState.slottedCards[slotIndex]) return false;
  return Boolean(slot.accept(cardDef));
}

/**
 * 判断某张卡牌是否能拖进某个动词（寻找第一个合法空槽）
 */
export function findFirstCompatibleSlot(verbState, cardDef) {
  if (!verbState || !cardDef) return -1;

  if (verbState.id === 'dumbledore_watch' && verbState.status === 'running') {
    return !verbState.counterCard && (cardDef.aspects.charm || 0) >= 2 ? 0 : -1;
  }

  if (verbState.status !== 'idle') return -1;
  const slots = resolveVerbSlots(verbState);
  for (const slot of slots) {
    if (!verbState.slottedCards[slot.index] && slot.accept(cardDef)) {
      return slot.index;
    }
  }
  return -1;
}

/**
 * 根据当前放入的卡牌，匹配最高优先级的配方
 */
export function matchRecipeForVerb(verbId, slottedCards, gameState) {
  const defs = slottedCards
    .filter(Boolean)
    .map((item) => getCardDef(item.cardId))
    .filter(Boolean);

  if (defs.length === 0) return null;

  const candidates = RECIPES.filter((r) => r.verb === verbId)
    .sort((a, b) => (b.priority || 0) - (a.priority || 0));

  for (const recipe of candidates) {
    try {
      if (recipe.match(defs, gameState)) {
        return recipe;
      }
    } catch {
      // 安全容错
    }
  }
  return null;
}

/**
 * 计算一组卡牌的总性相汇总
 */
export function aggregateAspects(cardDefs) {
  const totals = {};
  for (const def of cardDefs) {
    if (!def || !def.aspects) continue;
    for (const [key, val] of Object.entries(def.aspects)) {
      totals[key] = (totals[key] || 0) + val;
    }
  }
  return totals;
}
