/* ==========================================================================
   书桌画布渲染与交互控制器
   功能：Pointer Events 自由拖拽、画布平移缩放、微网格吸附防重叠、
        双向高亮（拖牌亮槽 / 开槽亮牌单击直填）、60fps 轻量倒计时刷新
   ========================================================================== */

import { GAME_CONFIG } from '../config.js';
import { VERBS } from '../data/verbs.js';
import {
  getCardDef,
  canCardFitSlot,
  findFirstCompatibleSlot,
} from '../engine/resolver.js';
import { renderCardArtHtml, getVerbSvg } from './svgArt.js';
import { soundEngine } from './audio.js';

export class BoardController {
  constructor(state) {
    this.state = state;
    this.viewport = document.getElementById('board-viewport');
    this.world = document.getElementById('board-world');
    this.verbsLayer = document.getElementById('verbs-layer');
    this.cardsLayer = document.getElementById('cards-layer');
    this.dragPortal = document.getElementById('drag-portal');
    this.dragHint = document.getElementById('drag-hint');

    this.panX = 0;
    this.panY = 0;
    this.zoom = 1;

    this.isPanning = false;
    this.panStart = { x: 0, y: 0, ox: 0, oy: 0 };

    // 当前拖拽上下文（支持拖卡牌与拖动词槽）
    this.drag = null;

    this._bindViewportEvents();
  }

  centerCamera(animate = false) {
    const rect = this.viewport.getBoundingClientRect();
    // 完整纳入 1.6× 宏阔实木书桌（3320×2110）与四角 2.5D 大摆件，同时保证卡牌清晰易读
    const fitW = (rect.width - 36) / (GAME_CONFIG.DESK_WIDTH + 80);
    const fitH = (rect.height - 30) / (GAME_CONFIG.DESK_HEIGHT + 70);
    this.zoom = Math.max(0.42, Math.min(0.84, Math.min(fitW, fitH)));
    this.panX = rect.width * 0.5 - GAME_CONFIG.INITIAL_CENTER_X * this.zoom;
    this.panY = rect.height * 0.51 - GAME_CONFIG.INITIAL_CENTER_Y * this.zoom;
    this._clampPan();
    if (animate) {
      this.world.classList.add('is-camera-gliding');
      clearTimeout(this._glideTimer);
      this._glideTimer = setTimeout(() => {
        this.world.classList.remove('is-camera-gliding');
      }, 450);
    } else {
      this.world.classList.remove('is-camera-gliding');
    }
    this._applyCamera();
  }

  _clampPan() {
    const rect = this.viewport.getBoundingClientRect();
    const deskW = GAME_CONFIG.DESK_WIDTH * this.zoom;
    const deskH = GAME_CONFIG.DESK_HEIGHT * this.zoom;
    const deskLeft = GAME_CONFIG.DESK_LEFT * this.zoom;
    const deskTop = GAME_CONFIG.DESK_TOP * this.zoom;

    // 限制平移范围，确保书桌始终优雅停留在视野内，绝不会迷失进无限黑边
    const marginX = Math.max(120, rect.width * 0.18);
    const marginY = Math.max(90, rect.height * 0.16);
    const minPanX = rect.width - (deskLeft + deskW) - marginX;
    const maxPanX = -deskLeft + marginX;
    const minPanY = rect.height - (deskTop + deskH) - marginY;
    const maxPanY = -deskTop + marginY;

    if (minPanX <= maxPanX) {
      this.panX = Math.max(minPanX, Math.min(maxPanX, this.panX));
    } else {
      this.panX = rect.width * 0.5 - GAME_CONFIG.INITIAL_CENTER_X * this.zoom;
    }
    if (minPanY <= maxPanY) {
      this.panY = Math.max(minPanY, Math.min(maxPanY, this.panY));
    } else {
      this.panY = rect.height * 0.5 - GAME_CONFIG.INITIAL_CENTER_Y * this.zoom;
    }
  }

  _applyCamera() {
    this.world.style.transform = `translate(${this.panX}px, ${this.panY}px) scale(${this.zoom})`;
  }

  screenToWorld(clientX, clientY) {
    const rect = this.viewport.getBoundingClientRect();
    return {
      x: (clientX - rect.left - this.panX) / this.zoom,
      y: (clientY - rect.top - this.panY) / this.zoom,
    };
  }

  _bindViewportEvents() {
    // 右键或空白桌面左键平移画布
    this.viewport.addEventListener('contextmenu', (e) => e.preventDefault());

    this.viewport.addEventListener('pointerdown', (e) => {
      soundEngine.unlock();
      const targetOnCard = e.target.closest('.table-card');
      const targetOnVerb = e.target.closest('.verb-token');
      const targetOnProp = e.target.closest('.desk-prop');
      const targetOnPanel = e.target.closest('.inspector-dock, .verb-drawer, .notebook-drawer');

      if (targetOnPanel) return;

      if (e.button === 2 || (!targetOnCard && !targetOnVerb && !targetOnProp && e.button === 0)) {
        this.isPanning = true;
        this.viewport.classList.add('is-panning');
        this.panStart = { x: e.clientX, y: e.clientY, ox: this.panX, oy: this.panY };
        this.viewport.setPointerCapture(e.pointerId);

        // 点空白处取消卡牌选中（保留正在编辑的动词面板）
        if (e.button === 0 && this.state.selectedCardUid) {
          this.state.selectedCardUid = null;
          this.state.emit('selection_changed');
        }
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (this.isPanning) {
        this.panX = this.panStart.ox + (e.clientX - this.panStart.x);
        this.panY = this.panStart.oy + (e.clientY - this.panStart.y);
        this._clampPan();
        this._applyCamera();
        return;
      }

      if (this.drag) {
        this._onDragMove(e);
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (this.isPanning) {
        this.isPanning = false;
        this.viewport.classList.remove('is-panning');
      }
      if (this.drag) {
        this._onDragEnd(e);
      }
    });

    window.addEventListener('resize', () => {
      if (this.state.started) {
        this._clampPan();
        this._applyCamera();
      }
    });

    // 鼠标滚轮以指针为中心平滑缩放
    this.viewport.addEventListener(
      'wheel',
      (e) => {
        if (e.target.closest('.verb-drawer, .notebook-drawer, .inspector-dock')) return;
        e.preventDefault();
        const rect = this.viewport.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        const prevZoom = this.zoom;
        const delta = e.deltaY < 0 ? 1.09 : 0.92;
        this.zoom = Math.min(GAME_CONFIG.MAX_ZOOM, Math.max(GAME_CONFIG.MIN_ZOOM, this.zoom * delta));

        const scaleChange = this.zoom / prevZoom;
        this.panX = mx - (mx - this.panX) * scaleChange;
        this.panY = my - (my - this.panY) * scaleChange;
        this._clampPan();
        this._applyCamera();
      },
      { passive: false }
    );
  }

  /**
   * 完整渲染书桌上的所有动词槽与卡牌
   */
  renderAll() {
    this._renderVerbs();
    this._renderCards();
    this.updateCompatibilityHighlights();
  }

  _renderVerbs() {
    this.verbsLayer.innerHTML = '';
    const now = Date.now();

    for (const vState of Object.values(this.state.verbs)) {
      if (!vState.unlocked) continue;
      const vDef = VERBS[vState.id];
      if (!vDef) continue;

      const el = document.createElement('div');
      el.className = `verb-token state-${vState.status}`;
      if (vDef.kind === 'auto') el.classList.add('is-auto');
      if (vDef.kind === 'threat') el.classList.add('is-threat');
      if (this.state.selectedVerbId === vState.id) el.classList.add('is-selected');
      if (now - (vState.spawnAt || 0) < 550) el.classList.add('is-spawning');

      el.dataset.verbId = vState.id;
      el.style.left = `${vState.x}px`;
      el.style.top = `${vState.y}px`;

      const statusText = this._getVerbSubStatus(vState, vDef);
      const progressPct =
        vState.status === 'running' && vState.duration > 0
          ? Math.max(0, Math.min(1, 1 - vState.timeLeft / vState.duration))
          : 0;
      const dashOffset = (1 - progressPct) * 432;

      el.innerHTML = `
        <div class="verb-tile-body">
          ${
            vState.status === 'running'
              ? `
            <div class="verb-top-timer">${vState.timeLeft.toFixed(1)}s</div>
            <svg class="verb-progress-ring" viewBox="0 0 112 112" preserveAspectRatio="none">
              <rect x="2" y="2" width="108" height="108" rx="4" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="3.5"/>
              <rect class="verb-ring-path" x="2" y="2" width="108" height="108" rx="4" fill="none"
                stroke="${vDef.kind === 'threat' ? '#f5b172' : '#7ce0f5'}" stroke-width="3.5"
                stroke-dasharray="432" stroke-dashoffset="${dashOffset.toFixed(1)}"/>
            </svg>
          `
              : ''
          }
          <div class="verb-art-frame">
            ${getVerbSvg(vDef.art)}
          </div>
          ${vState.status === 'completed' ? `<div class="verb-complete-seal" title="点击收取结果">✦</div>` : ''}
        </div>
        <div class="verb-label-plate">
          <div class="verb-label">${vDef.name}</div>
          <div class="verb-status-sub">${statusText}</div>
        </div>
      `;

      el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        soundEngine.unlock();
        // 点击红色完成蜡封直接收取结果
        if (e.target.closest('.verb-complete-seal') && vState.status === 'completed') {
          soundEngine.playCardDrop();
          this.state.collectVerb(vState.id);
          return;
        }
        this._beginDrag('verb', vState.id, el, e);
      });

      this.verbsLayer.appendChild(el);
    }
  }

  _getVerbSubStatus(vState, vDef) {
    if (vState.status === 'completed') return '点击收取结果';
    if (vState.status === 'running') {
      if (vState.id === 'term_clock') return '沙漏运转中';
      if (vState.id === 'dumbledore_watch') {
        return vState.counterCard ? '已置入掩护' : '审视桌角疑云';
      }
      return '正在进行…';
    }
    if (vDef.kind === 'threat') return '暂未察觉异常';
    if (vState.slottedCards.filter(Boolean).length > 0) return '待启动';
    return '点击或拖牌入槽';
  }

  _renderCards() {
    this.cardsLayer.innerHTML = '';
    const now = Date.now();

    for (const card of this.state.cards) {
      const def = getCardDef(card.cardId);
      if (!def) continue;

      const el = document.createElement('div');
      el.className = 'table-card';
      el.dataset.uid = card.uid;
      el.dataset.cardId = card.cardId;
      el.dataset.category = def.category;
      if (this.state.selectedCardUid === card.uid) el.classList.add('is-selected');
      if (card.cooldownLeft && card.cooldownLeft > 0) el.classList.add('is-cooling');
      if (now - (card.spawnAt || 0) < 480) el.classList.add('is-spawning');

      el.style.left = `${card.x}px`;
      el.style.top = `${card.y}px`;

      let timerPillHtml = '';
      if (card.cooldownLeft && card.cooldownLeft > 0) {
        timerPillHtml = `<div class="card-timer-pill is-cooldown">休整 ${card.cooldownLeft.toFixed(1)}s</div>`;
      } else if (card.decayLeft !== null && card.decayMax) {
        timerPillHtml = `<div class="card-timer-pill">${card.decayLeft.toFixed(1)}s</div>`;
      }

      el.innerHTML = `
        <div class="table-card-inner">
          <div class="card-art-box">
            ${renderCardArtHtml(def.art, def.name)}
            ${timerPillHtml}
          </div>
          <div class="card-plate">
            <div class="card-title">${def.name}</div>
          </div>
        </div>
        ${card.count > 1 ? `<span class="card-stack-badge">${card.count}</span>` : ''}
      `;

      el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        soundEngine.unlock();
        this._beginDrag('card', card.uid, el, e);
      });

      this.cardsLayer.appendChild(el);
    }
  }

  /**
   * 仅更新倒计时数字、进度环与衰减条（60fps 不打断交互）
   */
  updateTimersOnly() {
    for (const vState of Object.values(this.state.verbs)) {
      if (!vState.unlocked || vState.status !== 'running') continue;
      const el = this.verbsLayer.querySelector(`.verb-token[data-verb-id="${vState.id}"]`);
      if (!el) continue;

      const timerEl = el.querySelector('.verb-top-timer');
      if (timerEl) timerEl.textContent = `${vState.timeLeft.toFixed(1)}s`;

      const ringEl = el.querySelector('.verb-ring-path');
      if (ringEl && vState.duration > 0) {
        const pct = Math.max(0, Math.min(1, 1 - vState.timeLeft / vState.duration));
        ringEl.setAttribute('stroke-dashoffset', ((1 - pct) * 432).toFixed(1));
      }
    }

    for (const card of this.state.cards) {
      const el = this.cardsLayer.querySelector(`.table-card[data-uid="${card.uid}"]`);
      if (!el) continue;
      if (card.cooldownLeft && card.cooldownLeft > 0) {
        const pill = el.querySelector('.card-timer-pill');
        if (pill) pill.textContent = `休整 ${Math.max(0, card.cooldownLeft).toFixed(1)}s`;
      } else if (card.decayLeft !== null && card.decayMax) {
        const pill = el.querySelector('.card-timer-pill');
        if (pill) pill.textContent = `${Math.max(0, card.decayLeft).toFixed(1)}s`;
      }
    }
  }

  /**
   * 双向高亮逻辑：
   * 1) 若右侧动词面板打开且有空槽，高亮桌面所有可单击直接填入的合法卡牌！
   * 2) 拖拽卡牌时，高亮所有兼容的动词槽！
   */
  updateCompatibilityHighlights() {
    const cardEls = this.cardsLayer.querySelectorAll('.table-card');
    const verbEls = this.verbsLayer.querySelectorAll('.verb-token');

    cardEls.forEach((el) => el.classList.remove('is-slot-compatible', 'is-slot-dimmed'));
    verbEls.forEach((el) => el.classList.remove('is-drop-eligible', 'is-drop-dimmed', 'is-drop-hover'));

    // 情况 A：正在拖拽卡牌 → 高亮可放入的动词槽（冷却中的牌不触发兼容槽高亮）
    if (this.drag && this.drag.type === 'card' && this.drag.moved) {
      const card = this.state.cards.find((c) => c.uid === this.drag.id);
      const def = card && !(card.cooldownLeft > 0) ? getCardDef(card.cardId) : null;
      if (def) {
        verbEls.forEach((vel) => {
          const vid = vel.dataset.verbId;
          const vState = this.state.verbs[vid];
          if (findFirstCompatibleSlot(vState, def) !== -1) {
            vel.classList.add('is-drop-eligible');
          } else {
            vel.classList.add('is-drop-dimmed');
          }
        });
      }
      return;
    }

    // 情况 B：展开了某个待机行动槽（或运行中的邓布利多凝视）→ 高亮合法桌面牌
    const selVerbId = this.state.selectedVerbId;
    if (!selVerbId) return;
    const vState = this.state.verbs[selVerbId];
    if (!vState) return;

    const canAcceptClicks =
      vState.status === 'idle' ||
      (vState.id === 'dumbledore_watch' && vState.status === 'running' && !vState.counterCard);

    if (!canAcceptClicks) return;

    let anyMatched = false;
    cardEls.forEach((cel) => {
      const card = this.state.cards.find((c) => c.uid === cel.dataset.uid);
      const isCooling = Boolean(card && card.cooldownLeft > 0);
      const def = card && !isCooling ? getCardDef(card.cardId) : null;
      const fitsTarget =
        def &&
        (canCardFitSlot(vState, this.state.activeSlotIndex, def) ||
          findFirstCompatibleSlot(vState, def) !== -1);

      if (fitsTarget) {
        cel.classList.add('is-slot-compatible');
        anyMatched = true;
      } else {
        cel.classList.add('is-slot-dimmed');
      }
    });

    if (!anyMatched) {
      cardEls.forEach((cel) => cel.classList.remove('is-slot-dimmed'));
    }
  }

  _beginDrag(type, id, el, e) {
    const worldPos = this.screenToWorld(e.clientX, e.clientY);
    const obj =
      type === 'card'
        ? this.state.cards.find((c) => c.uid === id)
        : this.state.verbs[id];
    if (!obj) return;

    this.drag = {
      type,
      id,
      el,
      ghostEl: null,
      origX: obj.x,
      origY: obj.y,
      startClientX: e.clientX,
      startClientY: e.clientY,
      lastClientX: e.clientX,
      offsetX: obj.x - worldPos.x,
      offsetY: obj.y - worldPos.y,
      moved: false,
      hoverVerbId: null,
      hoverDrawerSlot: null,
    };
  }

  _onDragMove(e) {
    const d = this.drag;
    const dist = Math.hypot(e.clientX - d.startClientX, e.clientY - d.startClientY);

    if (!d.moved && dist > 6) {
      d.moved = true;
      d.el.classList.add('is-dragging');
      if (d.type === 'card') {
        soundEngine.playCardPickup();
        this.viewport.classList.add('is-card-dragging');
        // 在顶层 drag-portal 创建跟随指针的高清克隆卡，彻底解决拖过右侧动词面板时被覆盖的问题
        if (this.dragPortal) {
          const ghost = d.el.cloneNode(true);
          ghost.classList.add('is-dragging');
          ghost.style.left = `${e.clientX}px`;
          ghost.style.top = `${e.clientY}px`;
          this.dragPortal.innerHTML = '';
          this.dragPortal.appendChild(ghost);
          d.ghostEl = ghost;
          d.el.style.visibility = 'hidden';
        }
        this.updateCompatibilityHighlights();
      }
    }

    if (!d.moved) return;

    const worldPos = this.screenToWorld(e.clientX, e.clientY);
    const nx = Math.max(GAME_CONFIG.PLAY_MIN_X, Math.min(GAME_CONFIG.PLAY_MAX_X, worldPos.x + d.offsetX));
    const ny = Math.max(GAME_CONFIG.PLAY_MIN_Y, Math.min(GAME_CONFIG.PLAY_MAX_Y, worldPos.y + d.offsetY));

    const vx = Math.max(-14, Math.min(14, (e.clientX - d.lastClientX) * 0.65));
    d.lastClientX = e.clientX;

    if (d.type === 'card') {
      const card = this.state.cards.find((c) => c.uid === d.id);
      if (card) {
        card.x = nx;
        card.y = ny;
      }
      d.el.style.left = `${nx}px`;
      d.el.style.top = `${ny}px`;
      if (d.ghostEl) {
        const ghostScale = Math.max(0.82, Math.min(1.12, this.zoom * 1.08));
        d.ghostEl.style.left = `${e.clientX}px`;
        d.ghostEl.style.top = `${e.clientY}px`;
        d.ghostEl.style.transform = `translate(-50%, -50%) scale(${ghostScale.toFixed(2)}) rotate(${vx.toFixed(1)}deg)`;
      } else {
        d.el.style.transform = `translate(-50%, -50%) scale(1.06) rotate(${vx.toFixed(1)}deg)`;
      }
      this._detectDropTargets(e, card);
    } else {
      const verb = this.state.verbs[d.id];
      if (verb) {
        verb.x = nx;
        verb.y = ny;
      }
      d.el.style.left = `${nx}px`;
      d.el.style.top = `${ny}px`;
    }
  }

  _detectDropTargets(e, card) {
    const d = this.drag;
    const def = card ? getCardDef(card.cardId) : null;
    if (!def) return;

    // 1. 优先检测是否拖到了右侧已展开动词面板的某个插槽上
    d.hoverDrawerSlot = null;
    d.hoverVerbId = null;

    document.querySelectorAll('.verb-slot-box.is-targeted').forEach((el) => el.classList.remove('is-targeted'));
    this.verbsLayer.querySelectorAll('.verb-token.is-drop-hover').forEach((el) => el.classList.remove('is-drop-hover'));

    const drawerSlots = document.querySelectorAll('#verb-drawer .verb-slot-box:not(.is-filled)');
    for (const slotEl of drawerSlots) {
      const r = slotEl.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        const vid = slotEl.dataset.verbId;
        const sIdx = Number(slotEl.dataset.slotIndex);
        if (canCardFitSlot(this.state.verbs[vid], sIdx, def)) {
          slotEl.classList.add('is-targeted');
          d.hoverDrawerSlot = { verbId: vid, slotIndex: sIdx };
          this._showDragHint(e, `松手嵌入「${VERBS[vid].name}」`);
          return;
        }
      }
    }

    // 2. 检测是否悬停在书桌上的某个兼容动词令牌上方
    const verbEls = this.verbsLayer.querySelectorAll('.verb-token.is-drop-eligible');
    for (const vel of verbEls) {
      const r = vel.getBoundingClientRect();
      if (e.clientX >= r.left - 8 && e.clientX <= r.right + 8 && e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8) {
        vel.classList.add('is-drop-hover');
        d.hoverVerbId = vel.dataset.verbId;
        this._showDragHint(e, `松手放入「${VERBS[d.hoverVerbId].name}」`);
        return;
      }
    }

    this.dragHint.classList.add('hidden');
  }

  _showDragHint(e, text) {
    this.dragHint.textContent = text;
    this.dragHint.style.left = `${e.clientX + 16}px`;
    this.dragHint.style.top = `${e.clientY - 12}px`;
    this.dragHint.classList.remove('hidden');
  }

  _onDragEnd() {
    const d = this.drag;
    this.drag = null;
    this.dragHint.classList.add('hidden');
    this.viewport.classList.remove('is-card-dragging');
    d.el.classList.remove('is-dragging');
    d.el.style.transform = '';
    d.el.style.visibility = '';
    if (d.ghostEl) {
      d.ghostEl.remove();
      d.ghostEl = null;
    }

    // 轻点（未拖动）→ 执行点击交互
    if (!d.moved) {
      if (d.type === 'verb') {
        this._handleVerbClick(d.id);
      } else {
        this._handleCardClick(d.id);
      }
      this.updateCompatibilityHighlights();
      return;
    }

    // 拖动结束处理
    if (d.type === 'card') {
      if (d.hoverDrawerSlot || d.hoverVerbId) {
        // 先把原堆叠/原卡坐标还原，避免拆分堆叠时余牌被压在动词槽下，也确保返还时回到原位
        const card = this.state.cards.find((c) => c.uid === d.id);
        if (card) {
          card.x = d.origX;
          card.y = d.origY;
        }
        if (d.hoverDrawerSlot) {
          this.state.slotCardIntoVerb(d.id, d.hoverDrawerSlot.verbId, d.hoverDrawerSlot.slotIndex);
        } else {
          this.state.slotCardIntoVerb(d.id, d.hoverVerbId);
        }
        return;
      }

      // 落回书桌：微网格轻吸附并严格限制在实木桌框内
      const card = this.state.cards.find((c) => c.uid === d.id);
      if (card) {
        const snappedX = Math.max(
          GAME_CONFIG.PLAY_MIN_X,
          Math.min(
            GAME_CONFIG.PLAY_MAX_X,
            Math.round((card.x - GAME_CONFIG.GRID_OFFSET_X) / 44) * 44 + GAME_CONFIG.GRID_OFFSET_X
          )
        );
        const snappedY = Math.max(
          GAME_CONFIG.PLAY_MIN_Y,
          Math.min(
            GAME_CONFIG.PLAY_MAX_Y,
            Math.round((card.y - GAME_CONFIG.GRID_OFFSET_Y) / 44) * 44 + GAME_CONFIG.GRID_OFFSET_Y
          )
        );
        card.x = snappedX;
        card.y = snappedY;
        d.el.style.left = `${card.x}px`;
        d.el.style.top = `${card.y}px`;
        soundEngine.playCardDrop();
      }
      this.updateCompatibilityHighlights();
    } else {
      soundEngine.playCardDrop();
    }
  }

  _handleVerbClick(verbId) {
    const vState = this.state.verbs[verbId];
    if (!vState) return;

    // 若该行动槽已完成且右侧面板已正展示其结果，再点行动槽可直接快捷收取
    if (vState.status === 'completed' && this.state.selectedVerbId === verbId) {
      soundEngine.playCardDrop();
      this.state.collectVerb(verbId);
      return;
    }

    soundEngine.playSlotSnap();
    if (this.state.selectedVerbId && this.state.selectedVerbId !== verbId) {
      const returned = this.state.unslotAllFromVerb(this.state.selectedVerbId, { silent: true });
      this.state.selectedVerbId = verbId;
      this.state.activeSlotIndex = vState.slottedCards[0] ? 1 : 0;
      this.state.emit(returned > 0 ? 'state_changed' : 'selection_changed');
      return;
    }
    this.state.selectedVerbId = verbId;
    this.state.activeSlotIndex = vState.slottedCards[0] ? 1 : 0;
    this.state.emit('selection_changed');
  }

  _handleCardClick(cardUid) {
    const card = this.state.cards.find((c) => c.uid === cardUid);
    if (!card) return;
    const def = getCardDef(card.cardId);

    // 若右侧行动槽已展开且当前牌未冷却且合法 → 单击直接飞入槽位！
    if (this.state.selectedVerbId && def && !(card.cooldownLeft > 0)) {
      const vState = this.state.verbs[this.state.selectedVerbId];
      if (vState && findFirstCompatibleSlot(vState, def) !== -1) {
        const ok = this.state.slotCardIntoVerb(cardUid, vState.id, this.state.activeSlotIndex);
        if (ok) return;
      }
    }

    // 否则选中卡牌并在左下角审视区展示详情
    soundEngine.playCardPickup();
    this.state.selectedCardUid = cardUid;
    this.state.emit('selection_changed');
  }
}
