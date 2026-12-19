/* ==========================================================================
   侧边 UI 面板控制器
   管理：卡牌审视卡、动词行动槽抽屉、「里德尔手记」抽屉、
        新手柔和引导条、低语飘字通知与结局图鉴/结算模态框
   ========================================================================== */

import { GAME_CONFIG } from '../config.js';
import { ASPECTS, CATEGORIES } from '../data/aspects.js';
import { VERBS } from '../data/verbs.js';
import { NOTEBOOK_CLUES, getTermLabelEn } from '../data/events.js';
import { ENDINGS } from '../data/endings.js';
import {
  getCardDef,
  resolveVerbSlots,
  matchRecipeForVerb,
} from '../engine/resolver.js';
import { getAspectSvg, renderCardArtHtml, getVerbSvg } from './svgArt.js';
import { soundEngine } from './audio.js';

export class UIController {
  constructor(state) {
    this.state = state;
    this.notebookOpen = false;
    this.notebookTab = 'clues';

    // DOM 引用
    this.viewport = document.getElementById('board-viewport');
    this.inspectorDock = document.getElementById('inspector-dock');
    this.verbDrawer = document.getElementById('verb-drawer');
    this.verbDrawerHeader = document.getElementById('verb-drawer-header');
    this.notebookDrawer = document.getElementById('notebook-drawer');
    this.whisperStack = document.getElementById('whisper-stack');
    this.onboardingBanner = document.getElementById('onboarding-banner');
    this.onboardingText = document.getElementById('onboarding-text');
    this.modalOverlay = document.getElementById('modal-overlay');
    this.modalBox = document.getElementById('modal-box');

    // 动词行动浮窗自定义拖拽坐标状态
    this.verbDrawerPos = null; // { left, top }
    this.verbPanelDrag = null;

    this._bindEvents();
    this._bindVerbDrawerDrag();
  }

  _bindEvents() {
    document.getElementById('btn-close-inspector').addEventListener('click', () => {
      this.state.selectedCardUid = null;
      this.state.emit('selection_changed');
    });

    document.getElementById('btn-close-verb').addEventListener('click', () => {
      this.state.closeVerbDrawer();
    });

    document.getElementById('btn-notebook').addEventListener('click', () => {
      soundEngine.unlock();
      if (typeof this.onNotebookToggle === 'function') {
        this.onNotebookToggle();
      } else {
        this.toggleNotebook();
      }
    });

    document.getElementById('btn-close-notebook').addEventListener('click', () => {
      this.toggleNotebook(false);
    });

    document.querySelectorAll('.nb-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.notebookTab = btn.dataset.tab;
        document.querySelectorAll('.nb-tab').forEach((b) => b.classList.toggle('active', b === btn));
        this.renderNotebook();
      });
    });

    document.getElementById('btn-dismiss-guide').addEventListener('click', () => {
      this.state.onboardingDismissed = true;
      this.onboardingBanner.classList.add('hidden');
    });

    this.modalOverlay.addEventListener('click', (e) => {
      if (e.target === this.modalOverlay && !this.state.activeEnding) {
        this.closeModal();
      }
    });
  }

  /**
   * 动词行动面板标题栏自由拖动（支持任意移动，不阻挡下方书桌卡牌）
   */
  _bindVerbDrawerDrag() {
    if (!this.verbDrawer || !this.verbDrawerHeader || !this.viewport) return;

    this.verbDrawerHeader.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('button')) return;
      e.preventDefault();
      e.stopPropagation();

      const vpRect = this.viewport.getBoundingClientRect();
      const drRect = this.verbDrawer.getBoundingClientRect();
      const curLeft = drRect.left - vpRect.left;
      const curTop = drRect.top - vpRect.top;

      this.verbDrawer.style.right = 'auto';
      this.verbDrawer.style.left = `${curLeft}px`;
      this.verbDrawer.style.top = `${curTop}px`;
      this.verbDrawerPos = { left: curLeft, top: curTop };

      this.verbPanelDrag = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origLeft: curLeft,
        origTop: curTop,
      };
      this.verbDrawer.classList.add('is-panel-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.verbPanelDrag) return;
      const d = this.verbPanelDrag;
      const nextLeft = d.origLeft + (e.clientX - d.startX);
      const nextTop = d.origTop + (e.clientY - d.startY);
      this._applyVerbDrawerPos(nextLeft, nextTop);
    });

    const endDrag = () => {
      if (!this.verbPanelDrag) return;
      this.verbPanelDrag = null;
      this.verbDrawer.classList.remove('is-panel-dragging');
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    window.addEventListener('resize', () => {
      if (this.verbDrawerPos && !this.verbDrawer.classList.contains('hidden')) {
        this._applyVerbDrawerPos(this.verbDrawerPos.left, this.verbDrawerPos.top);
      }
    });
  }

  _applyVerbDrawerPos(rawLeft, rawTop) {
    if (!this.viewport || !this.verbDrawer) return;
    const pad = 10;
    const maxLeft = Math.max(pad, this.viewport.clientWidth - this.verbDrawer.offsetWidth - pad);
    const maxTop = Math.max(pad, this.viewport.clientHeight - this.verbDrawer.offsetHeight - pad);
    const left = Math.max(pad, Math.min(maxLeft, Math.round(rawLeft)));
    const top = Math.max(pad, Math.min(maxTop, Math.round(rawTop)));
    this.verbDrawerPos = { left, top };
    this.verbDrawer.style.right = 'auto';
    this.verbDrawer.style.left = `${left}px`;
    this.verbDrawer.style.top = `${top}px`;
  }

  _showVerbDrawer() {
    this.verbDrawer.classList.remove('hidden');
    if (this.verbDrawerPos) {
      this._applyVerbDrawerPos(this.verbDrawerPos.left, this.verbDrawerPos.top);
    }
  }

  renderAll() {
    this.renderHud();
    this.renderInspector();
    this.renderVerbDrawer();
    this.renderOnboarding();
    if (this.notebookOpen) this.renderNotebook();
  }

  /**
   * 顶部 HUD 状态更新（学期阶段、邓布利多警觉、流速与未读红点）
   */
  renderHud() {
    const termTextEl = document.getElementById('hud-term-text');
    const termBadgeEl = document.getElementById('hud-term-badge');
    if (termTextEl) {
      termTextEl.textContent = getTermLabelEn(this.state.termLabel);
    }
    if (termBadgeEl) {
      termBadgeEl.setAttribute('data-tooltip', this.state.termLabel);
    }

    const watchBadge = document.getElementById('hud-watch-badge');
    const watchVal = document.getElementById('hud-watch-level');
    if (this.state.verbs.dumbledore_watch?.unlocked) {
      watchBadge.classList.remove('hidden');
      const labels = ['平静', '微察', '留意', '起疑', '逼近', '识破'];
      const lvl = Math.min(labels.length - 1, this.state.watchAlert);
      watchVal.textContent = `${labels[lvl]} (${this.state.watchAlert}/${GAME_CONFIG.DUMBLEDORE_MAX_ALERT})`;
      watchBadge.classList.toggle('level-high', this.state.watchAlert >= 3);
    } else {
      watchBadge.classList.add('hidden');
    }

    const isPaused = this.state.speed === 0;
    const gameShellEl = document.getElementById('game-shell');
    if (gameShellEl) {
      gameShellEl.classList.toggle('is-paused', isPaused);
    }
    document.querySelectorAll('.speed-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.speed) === this.state.speed);
    });
    const pauseBtn = document.getElementById('btn-pause');
    if (pauseBtn) {
      pauseBtn.setAttribute(
        'data-tooltip',
        isPaused ? '红茶杯 · 恢复时间流逝 (Space)' : '红茶杯 · 暂停时间 (Space)'
      );
      pauseBtn.setAttribute('aria-pressed', String(isPaused));
    }
    const teacupLabel = document.getElementById('prop-label-teacup');
    if (teacupLabel) {
      teacupLabel.textContent = isPaused ? '红茶杯 · 恢复流逝' : '红茶杯 · 暂停时间';
    }
    document
      .getElementById('notebook-unread-dot')
      .classList.toggle('hidden', !this.state.unreadNotebook);
    const quillProp = document.querySelector('.prop-quill-seal');
    if (quillProp) {
      quillProp.classList.toggle('has-unread', Boolean(this.state.unreadNotebook));
    }
  }

  /**
   * 柔和的三步新手引导（前 2 分钟自然教会拖拽/点槽/夜游，然后自动消退）
   */
  renderOnboarding() {
    if (this.state.onboardingDismissed || !this.state.started) {
      this.onboardingBanner.classList.add('hidden');
      return;
    }

    let msg = '';
    const hasCompletedAny = Boolean(this.state.flags.studied_once || this.state.flags.met_slughorn);
    const hasAnyRunning = Object.values(this.state.verbs).some(
      (v) => v.unlocked && v.status === 'running' && v.id !== 'term_clock'
    );
    const hasAnyComplete = Object.values(this.state.verbs).some((v) => v.status === 'completed');

    if (hasAnyComplete) {
      msg = '行动槽亮起蜡封标记。点击它可收取成果与新卡牌。';
    } else if (!hasCompletedAny && !hasAnyRunning) {
      msg =
        '九月一日初入五年级：将「鼻涕虫请柬」拖入「周旋」，或点击「研习」后再单击发光卡牌开始。按 Tab 可随时查阅手记。';
    } else if (!hasCompletedAny && hasAnyRunning) {
      msg = '行动正在运转。按 Space 可暂停思考，按 1/2/3 切换流速，按 X 可快速收起面板。';
    } else if (!this.state.flags.patrolled_castle) {
      msg =
        '「夜游」已浮现书桌。将「斯莱特林级长徽章」放入「夜游」巡视走廊，按 Tab 可随时打开「里德尔手记」查看线索。';
    } else {
      this.onboardingBanner.classList.add('hidden');
      return;
    }

    this.onboardingText.textContent = msg;
    this.onboardingBanner.classList.remove('hidden');
  }

  /**
   * 左下角卡牌审视面板
   */
  renderInspector() {
    const uid = this.state.selectedCardUid;
    if (!uid) {
      this.inspectorDock.classList.add('hidden');
      return;
    }

    const card = this.state.cards.find((c) => c.uid === uid);
    if (!card) {
      this.inspectorDock.classList.add('hidden');
      return;
    }

    const def = getCardDef(card.cardId);
    if (!def) return;

    const cat = CATEGORIES[def.category];
    document.getElementById('inspector-art').innerHTML = renderCardArtHtml(def.art, def.name);
    document.getElementById('inspector-category').textContent = cat ? cat.label : def.category;
    document.getElementById('inspector-title').textContent =
      card.count > 1 ? `${def.name} ×${card.count}` : def.name;

    const timerEl = document.getElementById('inspector-timer');
    if (card.cooldownLeft && card.cooldownLeft > 0) {
      timerEl.textContent = `休整冷却中：还需 ${Math.ceil(card.cooldownLeft)} 秒（暂避风头）`;
      timerEl.classList.remove('hidden');
    } else if (card.decayLeft !== null) {
      timerEl.textContent = `剩余时效：${Math.ceil(card.decayLeft)} 秒`;
      timerEl.classList.remove('hidden');
    } else {
      timerEl.classList.add('hidden');
    }

    document.getElementById('inspector-desc').textContent = def.desc;

    const aspectsEl = document.getElementById('inspector-aspects');
    aspectsEl.innerHTML = Object.entries(def.aspects || {})
      .map(([aid, val]) => {
        const a = ASPECTS[aid];
        if (!a) return '';
        return `
          <span class="aspect-chip" title="${a.desc}" style="border-color:${a.color}55">
            <span class="aspect-chip-icon">${getAspectSvg(aid, a.color)}</span>
            <span>${a.name}</span>
            <span class="aspect-chip-val" style="color:${a.color}">${val}</span>
          </span>
        `;
      })
      .join('');

    const hintEl = document.getElementById('inspector-hint');
    if (def.hint) {
      hintEl.textContent = `手记提示：${def.hint}`;
      hintEl.classList.remove('hidden');
    } else {
      hintEl.classList.add('hidden');
    }

    this.inspectorDock.classList.remove('hidden');
  }

  /**
   * 右侧动词行动控制台抽屉
   */
  renderVerbDrawer() {
    const vid = this.state.selectedVerbId;
    if (!vid || !this.state.verbs[vid]?.unlocked) {
      this.verbDrawer.classList.add('hidden');
      return;
    }

    const vState = this.state.verbs[vid];
    const vDef = VERBS[vid];

    document.getElementById('verb-drawer-art').innerHTML = getVerbSvg(vDef.art);
    document.getElementById('verb-drawer-sub').textContent = vDef.enName;
    document.getElementById('verb-drawer-title').textContent = vDef.name;

    const body = document.getElementById('verb-drawer-body');
    body.innerHTML = '';

    // 1. 学期时钟（纯展示自动节点）
    if (vid === 'term_clock') {
      body.innerHTML = `
        <p class="verb-flavor">${vDef.flavor}</p>
        <div class="running-progress-wrap">
          <div class="running-meta">
            <span class="running-title">${this.state.termLabel}</span>
            <span class="running-secs" id="drawer-live-secs">${vState.timeLeft.toFixed(1)}s</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" id="drawer-live-fill" style="width:${this._calcPct(vState)}%"></div>
          </div>
        </div>
        <div class="recipe-preview-box is-empty">
          <div class="recipe-preview-title">学年推进</div>
          <p class="recipe-preview-text">沙漏每次流尽都会推进霍格沃茨学年，带来新的校园节点或意外事件。</p>
        </div>
      `;
      this._showVerbDrawer();
      return;
    }

    // 2. 邓布利多的凝视（可填入反制伪装卡的温和威胁槽）
    if (vid === 'dumbledore_watch') {
      this._renderDumbledoreWatchDrawer(body, vState, vDef);
      this._showVerbDrawer();
      return;
    }

    // 3. 主动行动槽 — 完成等待收取
    if (vState.status === 'completed' && vState.resultPayload) {
      const p = vState.resultPayload;
      const chipsHtml =
        p.producedIds.length > 0
          ? p.producedIds
              .map((cid) => {
                const cd = getCardDef(cid);
                if (!cd) return '';
                return `
                  <div class="result-card-chip">
                    <span class="result-card-chip-art">${renderCardArtHtml(cd.art, cd.name)}</span>
                    <span>${cd.name}</span>
                  </div>
                `;
              })
              .join('')
          : `<span style="font-size:12px;color:var(--text-muted)">本次未产生额外新卡牌</span>`;

      body.innerHTML = `
        <div class="recipe-preview-box">
          <div class="recipe-preview-title">
            <span>✦ ${p.title}</span>
            <span class="recipe-preview-duration">已完成</span>
          </div>
          <p class="recipe-preview-text">${p.resultText}</p>
        </div>
        <div>
          <div style="font-size:12px;color:var(--gold);margin-bottom:8px;">本次收获：</div>
          <div class="result-cards-list">${chipsHtml}</div>
        </div>
        <button id="btn-collect-verb" class="btn-brass btn-primary" type="button">收入桌面</button>
      `;

      body.querySelector('#btn-collect-verb').addEventListener('click', () => {
        soundEngine.playCardDrop();
        this.state.collectVerb(vid);
      });

      this._showVerbDrawer();
      return;
    }

    // 4. 主动行动槽 — 正在运转倒计时
    if (vState.status === 'running') {
      const recipe = matchRecipeForVerb(vid, vState.slottedCards, this.state);
      const slottedNames = vState.slottedCards
        .filter(Boolean)
        .map((s) => getCardDef(s.cardId)?.name)
        .filter(Boolean)
        .join(' ＋ ');

      body.innerHTML = `
        <div class="running-progress-wrap">
          <div class="running-meta">
            <span class="running-title">${recipe?.title || '行动进行中'}</span>
            <span class="running-secs" id="drawer-live-secs">${vState.timeLeft.toFixed(1)}s</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" id="drawer-live-fill" style="width:${this._calcPct(vState)}%"></div>
          </div>
        </div>
        <p class="verb-flavor">${recipe?.startText || vDef.flavor}</p>
        <div class="recipe-preview-box is-empty">
          <div class="recipe-preview-title">投入卡牌</div>
          <p class="recipe-preview-text">${slottedNames || '无'}</p>
        </div>
      `;
      this._showVerbDrawer();
      return;
    }

    // 5. 主动行动槽 — 待机配牌状态
    const slots = resolveVerbSlots(vState);
    const matched = matchRecipeForVerb(vid, vState.slottedCards, this.state);

    const flavorP = document.createElement('p');
    flavorP.className = 'verb-flavor';
    flavorP.textContent = vDef.flavor;
    body.appendChild(flavorP);

    const slotsGrid = document.createElement('div');
    slotsGrid.className = 'verb-slots-grid';
    if (slots.length === 4) {
      slotsGrid.classList.add('is-grid-4');
    }

    for (const slot of slots) {
      const filled = vState.slottedCards[slot.index];
      const box = document.createElement('div');
      box.className = 'verb-slot-box';
      box.dataset.verbId = vid;
      box.dataset.slotIndex = String(slot.index);

      if (filled) {
        const cDef = getCardDef(filled.cardId);
        box.classList.add('is-filled');
        box.innerHTML = `
          <div class="slot-filled-art">${renderCardArtHtml(cDef?.art, cDef?.name)}</div>
          <div class="slot-filled-name">${cDef?.name || ''}</div>
          <div class="slot-remove-hint">点击放回桌面</div>
        `;
        box.addEventListener('click', () => {
          this.state.unslotCardFromVerb(vid, slot.index);
        });
      } else {
        if (this.state.activeSlotIndex === slot.index) {
          box.classList.add('is-targeted');
        }
        box.innerHTML = `
          ${slot.optional ? `<span class="slot-optional-tag">可选</span>` : ''}
          <div class="slot-label">${slot.label}</div>
          <div class="slot-req">${slot.reqText}</div>
        `;
        box.addEventListener('click', () => {
          this.state.activeSlotIndex = slot.index;
          this.state.emit('selection_changed');
        });
      }
      slotsGrid.appendChild(box);
    }
    body.appendChild(slotsGrid);

    const preview = document.createElement('div');
    if (matched) {
      const dur = Math.max(3, Math.round(matched.duration * GAME_CONFIG.ACTION_DURATION_SCALE));
      const isSynergy = Boolean(matched.synergyTag);
      preview.className = `recipe-preview-box${isSynergy ? ' is-synergy' : ''}`;
      preview.innerHTML = `
        ${isSynergy ? `<div class="synergy-pill">✦ ${matched.synergyTag}</div>` : ''}
        <div class="recipe-preview-title">
          <span>${matched.title}</span>
          <span class="recipe-preview-duration">耗时 ${dur}s</span>
        </div>
        <p class="recipe-preview-text">${matched.previewText}</p>
      `;
    } else {
      preview.className = 'recipe-preview-box is-empty';
      preview.innerHTML = `
        <div class="recipe-preview-title">等待填入卡牌</div>
        <p class="recipe-preview-text">你可以直接拖动桌面卡牌到槽内，或<strong>单击桌面上发绿光的高亮卡牌</strong>快速嵌入。</p>
      `;
    }
    body.appendChild(preview);

    const startBtn = document.createElement('button');
    startBtn.className = 'btn-brass btn-primary';
    startBtn.type = 'button';
    startBtn.textContent = matched ? `开始：${matched.title}` : '请先填入合法卡牌';
    startBtn.disabled = !matched;
    startBtn.addEventListener('click', () => {
      this.state.startVerb(vid);
    });
    body.appendChild(startBtn);

    this._showVerbDrawer();
  }

  _renderDumbledoreWatchDrawer(body, vState, vDef) {
    const isRunning = vState.status === 'running';
    const counter = vState.counterCard;
    const counterDef = counter ? getCardDef(counter.cardId) : null;

    body.innerHTML = `
      <p class="verb-flavor">${vDef.flavor}</p>
      <div class="running-progress-wrap">
        <div class="running-meta">
          <span class="running-title">当前警觉度：${this.state.watchAlert} / ${GAME_CONFIG.DUMBLEDORE_MAX_ALERT}</span>
          <span class="running-secs" id="drawer-live-secs">${isRunning ? `${vState.timeLeft.toFixed(1)}s` : '暂时平静'}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" id="drawer-live-fill" style="width:${isRunning ? this._calcPct(vState) : 0}%"></div>
        </div>
      </div>
      <div class="verb-slots-grid" id="watch-slot-wrap"></div>
      <div class="recipe-preview-box ${isRunning ? '' : 'is-empty'}">
        <div class="recipe-preview-title">应对方式</div>
        <p class="recipe-preview-text">
          ${
            counterDef
              ? `已准备好用「${counterDef.name}」从容应对本次审视：倒计时结束时不会上升警觉，甚至可令怀疑缓和一分。`
              : isRunning
                ? '可单击或拖入「完美伪装」「斯莱特林级长徽章」「模范生声望」或「校特殊贡献奖」作为掩护；也可在「周旋」中清理桌上的疑云、流言、宵禁或暴露痕迹。'
                : '只要桌面不留疑云、痕迹或流言，变形术教授便无从发难。'
          }
        </p>
      </div>
    `;

    if (isRunning) {
      const slotWrap = body.querySelector('#watch-slot-wrap');
      const box = document.createElement('div');
      box.className = `verb-slot-box ${counterDef ? 'is-filled' : 'is-targeted'}`;
      box.dataset.verbId = 'dumbledore_watch';
      box.dataset.slotIndex = '0';

      if (counterDef) {
        box.innerHTML = `
          <div class="slot-filled-art">${renderCardArtHtml(counterDef.art, counterDef.name)}</div>
          <div class="slot-filled-name">${counterDef.name}</div>
          <div class="slot-remove-hint">点击取回</div>
        `;
        box.addEventListener('click', () => {
          this.state.unslotCardFromVerb('dumbledore_watch', 0);
        });
      } else {
        box.innerHTML = `
          <span class="slot-optional-tag">反制</span>
          <div class="slot-label">应对掩护</div>
          <div class="slot-req">完美伪装 / 级长徽章 / 声望 / 特殊贡献奖</div>
        `;
      }
      slotWrap.appendChild(box);
    }
  }

  /**
   * 60fps 更新已展开动词面板中的倒计时文字与进度条
   */
  updateDrawerTimerOnly() {
    const vid = this.state.selectedVerbId;
    if (!vid) return;
    const vState = this.state.verbs[vid];
    if (!vState || vState.status !== 'running') return;

    const secEl = document.getElementById('drawer-live-secs');
    const fillEl = document.getElementById('drawer-live-fill');
    if (secEl) secEl.textContent = `${vState.timeLeft.toFixed(1)}s`;
    if (fillEl) fillEl.style.width = `${this._calcPct(vState)}%`;
  }

  _calcPct(vState) {
    if (!vState.duration) return 0;
    return Math.max(0, Math.min(100, ((vState.duration - vState.timeLeft) / vState.duration) * 100)).toFixed(1);
  }

  /**
   * 开关与渲染「里德尔手记」
   */
  toggleNotebook(forceState) {
    this.notebookOpen = typeof forceState === 'boolean' ? forceState : !this.notebookOpen;
    this.notebookDrawer.classList.toggle('hidden', !this.notebookOpen);
    if (this.notebookOpen) {
      this.state.unreadNotebook = false;
      this.renderHud();
      this.renderNotebook();
    }
  }

  renderNotebook() {
    const box = document.getElementById('notebook-content');
    if (this.notebookTab === 'clues') {
      const visibleClues = NOTEBOOK_CLUES.filter(
        (c) => !c.checkVisible || c.checkVisible(this.state.flags)
      );
      box.innerHTML = visibleClues
        .map((c) => {
          const done = c.checkDone(this.state.flags, this.state);
          return `
            <div class="nb-entry ${done ? 'is-done-clue' : 'is-active-clue'}">
              <div class="nb-entry-head">
                <span class="nb-entry-title">${c.title}</span>
                <span class="nb-entry-tag">${done ? '已达成' : '进行中'}</span>
              </div>
              <p class="nb-entry-body">${c.text}</p>
            </div>
          `;
        })
        .join('');
      return;
    }

    if (this.notebookTab === 'recipes') {
      if (this.state.discoveredRecipes.length === 0) {
        box.innerHTML = `<div class="nb-empty">这里还是一片空白。<br/>每当你完成一次新的行动组合，它都会被记录在这里。</div>`;
        return;
      }
      box.innerHTML = this.state.discoveredRecipes
        .map(
          (r) => `
          <div class="nb-entry">
            <div class="nb-entry-head">
              <span class="nb-entry-title">${r.title}</span>
              <span class="nb-entry-tag">${r.verb}</span>
            </div>
            <p class="nb-entry-body">${r.summary}</p>
          </div>
        `
        )
        .join('');
      return;
    }

    if (this.notebookTab === 'log') {
      if (this.state.chronicle.length === 0) {
        box.innerHTML = `<div class="nb-empty">暂无学年记录。</div>`;
        return;
      }
      box.innerHTML = this.state.chronicle
        .map(
          (entry) => `
          <div class="nb-entry">
            <div class="nb-entry-head">
              <span class="nb-entry-title">${entry.title}</span>
              <span class="nb-entry-tag">${entry.timeText}</span>
            </div>
            <p class="nb-entry-body">${entry.text}</p>
          </div>
        `
        )
        .join('');
      return;
    }

    if (this.notebookTab === 'endings') {
      box.innerHTML = this._buildEndingsHtml();
    }
  }

  _buildEndingsHtml() {
    const unlocked = this.state.getUnlockedEndings();
    return Object.values(ENDINGS)
      .map((e) => {
        const isOpen = unlocked.includes(e.id);
        return `
          <div class="ending-item ${isOpen ? 'is-unlocked' : 'is-locked'}">
            <div class="nb-entry-head">
              <span class="nb-entry-title">${isOpen ? e.title : '？？？ · 尚未解锁的结局'}</span>
              <span class="nb-entry-tag">${e.badge}</span>
            </div>
            <p class="nb-entry-body">
              ${isOpen ? e.epilogue : `解锁提示：${e.hint}`}
            </p>
          </div>
        `;
      })
      .join('');
  }

  /**
   * 显示底部低语飘字
   */
  showWhisper(text, tone = 'default') {
    const toast = document.createElement('div');
    toast.className = `whisper-toast tone-${tone}`;
    toast.textContent = text;
    this.whisperStack.appendChild(toast);

    while (this.whisperStack.children.length > 3) {
      this.whisperStack.removeChild(this.whisperStack.firstChild);
    }

    setTimeout(() => {
      toast.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      setTimeout(() => toast.remove(), 460);
    }, 4600);
  }

  /**
   * 打开结局图鉴模态框
   */
  openEndingsModal() {
    const unlocked = this.state.getUnlockedEndings();
    const total = Object.keys(ENDINGS).length;
    this.modalBox.innerHTML = `
      <div class="modal-header">
        <div>
          <h2 class="modal-title">1942 学年 · 结局图鉴</h2>
          <div class="modal-sub">已解锁结局：${unlocked.length} / ${total}（进度永久保存在本地浏览器）</div>
        </div>
        <button id="btn-modal-close" class="btn-brass btn-ghost" type="button" style="padding:5px 12px;font-size:13px;">关闭</button>
      </div>
      <div>${this._buildEndingsHtml()}</div>
    `;
    this.modalBox.querySelector('#btn-modal-close').addEventListener('click', () => this.closeModal());
    this.modalOverlay.classList.remove('hidden');
  }

  /**
   * 触发终局结算遮罩
   */
  openEndingResultModal(ending, onRestart, onBackTitle) {
    const paragraphs = String(ending.epilogue || '')
      .split(/\n\n+/)
      .map((p) => `<p class="title-prologue" style="max-width:none;text-align:left;margin-bottom:14px;">${p}</p>`)
      .join('');

    this.modalBox.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="drawer-subtitle">${ending.badge}</div>
          <h2 class="modal-title">${ending.title}</h2>
          <div class="modal-sub">${ending.subtitle}</div>
        </div>
      </div>
      <div style="margin-bottom:22px;">${paragraphs}</div>
      <div style="display:flex;gap:12px;justify-content:flex-end;">
        <button id="btn-end-title" class="btn-brass btn-ghost" type="button">返回标题页</button>
        <button id="btn-end-restart" class="btn-brass btn-primary" type="button">开启新的 1942 学年</button>
      </div>
    `;
    this.modalBox.querySelector('#btn-end-title').addEventListener('click', () => {
      this.closeModal();
      onBackTitle();
    });
    this.modalBox.querySelector('#btn-end-restart').addEventListener('click', () => {
      this.closeModal();
      onRestart();
    });
    this.modalOverlay.classList.remove('hidden');
  }

  closeModal() {
    this.modalOverlay.classList.add('hidden');
  }
}
