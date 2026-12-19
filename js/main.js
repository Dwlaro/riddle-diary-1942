/* ==========================================================================
   《汤姆·里德尔的日记》主入口
   统筹：标题页、背景烛尘粒子动画、主计时循环、快捷键与各模块事件联动
   ========================================================================== */

import { ENDINGS } from './data/endings.js';
import { gameState } from './engine/state.js';
import { BoardController } from './ui/board.js';
import { UIController } from './ui/inspector.js';
import {
  getTitleCrestSvg,
  getDeskSurfaceSvg,
  getDeskPropsHtml,
  getHudIconSvg,
} from './ui/svgArt.js';
import { soundEngine } from './ui/audio.js';

const titleScreen = document.getElementById('title-screen');
const gameShell = document.getElementById('game-shell');
const btnContinue = document.getElementById('btn-continue-game');
const btnNewGame = document.getElementById('btn-new-game');
const btnTitleEndings = document.getElementById('btn-title-endings');
const titleEndingCount = document.getElementById('title-ending-count');

// 渲染标题页专属盘蛇日记纹章、霍格沃茨实木书桌压纹表面、可交互四角摆件与顶部图标栏
document.getElementById('title-crest').innerHTML = getTitleCrestSvg();
const surfaceLayer = document.getElementById('desk-surface-layer');
if (surfaceLayer) {
  surfaceLayer.innerHTML = getDeskSurfaceSvg();
}
const propsLayer = document.getElementById('desk-props-layer');
if (propsLayer) {
  propsLayer.innerHTML = getDeskPropsHtml();
}

const hudIconMap = {
  'icon-pause': 'teacup',
  'icon-speed-1': 'speed_1',
  'icon-speed-2': 'speed_2',
  'icon-speed-3': 'speed_3',
  'icon-tidy': 'wand',
  'icon-center': 'compass',
  'icon-notebook': 'quill',
  'icon-music-box': 'music_box',
  'icon-restart': 'time_turner',
};
for (const [elId, iconName] of Object.entries(hudIconMap)) {
  const slot = document.getElementById(elId);
  if (slot) slot.innerHTML = getHudIconSvg(iconName);
}

const board = new BoardController(gameState);
const ui = new UIController(gameState);

// ==========================================================================
// 1. 订阅状态机事件，驱动 UI 与音效同步响应
// ==========================================================================
gameState.subscribe((eventType, payload) => {
  switch (eventType) {
    case 'game_started':
      showGameView();
      board.renderAll();
      board.centerCamera();
      ui.renderAll();
      break;

    case 'cards_changed':
    case 'state_changed':
      board.renderAll();
      ui.renderAll();
      break;

    case 'selection_changed':
      board.renderAll();
      ui.renderAll();
      break;

    case 'slot_snapped':
      soundEngine.playSlotSnap();
      break;

    case 'card_dropped':
      soundEngine.playCardDrop();
      break;

    case 'verb_started':
      soundEngine.playVerbStart();
      break;

    case 'verb_completed':
      soundEngine.playVerbComplete();
      break;

    case 'verb_unlocked':
      soundEngine.playDiscovery();
      break;

    case 'warning_sound':
      soundEngine.playWarning();
      break;

    case 'ritual_drama':
      soundEngine.playRitualClimax();
      triggerRitualPulse();
      break;

    case 'speed_changed':
      ui.renderHud();
      break;

    case 'whisper':
      ui.showWhisper(payload.text, payload.tone);
      break;

    case 'ending_triggered':
      soundEngine.playDiscovery();
      ui.openEndingResultModal(
        payload.ending,
        () => gameState.startNewGame(),
        () => showTitleView()
      );
      break;

    case 'tick':
      board.updateTimersOnly();
      ui.updateDrawerTimerOnly();
      if (payload.dirty) {
        board.renderAll();
        ui.renderAll();
      }
      break;
  }
});

// ==========================================================================
// 2. 视图切换与标题页按钮
// ==========================================================================
function refreshTitleButtons() {
  const hasSave = gameState.hasSavedGame();
  btnContinue.classList.toggle('hidden', !hasSave);
  btnNewGame.textContent = hasSave ? '重新开始五年级' : '踏入霍格沃茨礼堂';
  btnNewGame.classList.toggle('btn-ghost', hasSave);
  btnNewGame.classList.toggle('btn-primary', !hasSave);

  const unlocked = gameState.getUnlockedEndings().length;
  titleEndingCount.textContent = `${unlocked}/${Object.keys(ENDINGS).length}`;
}

function showTitleView() {
  gameState.saveToStorage();
  gameState.setSpeed(0);
  gameShell.classList.add('hidden');
  titleScreen.classList.remove('hidden');
  refreshTitleButtons();
}

function showGameView() {
  titleScreen.classList.add('hidden');
  gameShell.classList.remove('hidden');
  gameState.setSpeed(1);
}

btnContinue.addEventListener('click', () => {
  soundEngine.unlock();
  soundEngine.playDiscovery();
  if (!gameState.loadFromStorage()) {
    gameState.startNewGame();
  }
});

btnNewGame.addEventListener('click', () => {
  soundEngine.unlock();
  soundEngine.playDiscovery();
  gameState.startNewGame();
});

btnTitleEndings.addEventListener('click', () => {
  soundEngine.unlock();
  ui.openEndingsModal();
});

// ==========================================================================
// 3. 四角摆件特效联动、顶栏图标控制、魔法音乐盒弹出菜单与全局快捷键
// ==========================================================================
const propFxTimers = new Map();
function triggerPropFx(selector, fxClass, durationMs = 950) {
  const el = document.querySelector(selector);
  if (!el) return;
  clearTimeout(propFxTimers.get(selector));
  el.classList.remove(fxClass);
  void el.offsetWidth;
  el.classList.add(fxClass);
  propFxTimers.set(
    selector,
    setTimeout(() => el.classList.remove(fxClass), durationMs)
  );
}

function actionTogglePause() {
  soundEngine.unlock();
  gameState.togglePause();
  soundEngine.playTeaClink();
  triggerPropFx('.prop-teacup', 'is-fx-rippling', 1150);
}

function actionToggleNotebook(forceState) {
  soundEngine.unlock();
  ui.toggleNotebook(forceState);
  soundEngine.playQuillScratch();
  triggerPropFx('.prop-quill-seal', 'is-fx-writing', 900);
}

function actionTidyDesk() {
  soundEngine.unlock();
  gameState.tidyDeskCards();
  soundEngine.playWandSwish();
  triggerPropFx('.prop-yew-wand', 'is-fx-casting', 820);
}

function actionCenterCamera() {
  soundEngine.unlock();
  board.centerCamera(true);
  soundEngine.playCompassSpin();
  triggerPropFx('.prop-astrolabe', 'is-fx-spinning', 920);
}

ui.onNotebookToggle = () => actionToggleNotebook();

// 桌面四角魔法摆件点击联动（红茶杯=暂停、羽毛笔=手记、魔杖=整理、指南针=居中）
if (propsLayer) {
  propsLayer.addEventListener('click', (e) => {
    const propBtn = e.target.closest('[data-prop-action]');
    if (!propBtn) return;
    e.stopPropagation();
    const action = propBtn.dataset.propAction;
    if (action === 'pause') actionTogglePause();
    else if (action === 'notebook') actionToggleNotebook();
    else if (action === 'tidy') actionTidyDesk();
    else if (action === 'center') actionCenterCamera();
  });
}

document.getElementById('btn-back-title').addEventListener('click', () => {
  showTitleView();
});

document.querySelectorAll('.speed-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    soundEngine.unlock();
    const spd = Number(btn.dataset.speed);
    if (spd === 0) {
      actionTogglePause();
    } else {
      const wasPaused = gameState.speed === 0;
      soundEngine.playSlotSnap();
      gameState.setSpeed(spd);
      if (wasPaused) {
        triggerPropFx('.prop-teacup', 'is-fx-rippling', 1150);
      }
    }
  });
});

document.getElementById('btn-tidy').addEventListener('click', () => {
  actionTidyDesk();
});

document.getElementById('btn-center').addEventListener('click', () => {
  actionCenterCamera();
});

// —— 魔法音乐盒弹出菜单（整合交互音效与书房氛围音） ——
const musicBoxWrap = document.getElementById('music-box-wrap');
const btnMusicBox = document.getElementById('btn-music-box');
const musicBoxPopover = document.getElementById('music-box-popover');
const btnSfx = document.getElementById('btn-sfx');
const btnAmbient = document.getElementById('btn-ambient');

function setMusicBoxOpen(open) {
  if (!musicBoxPopover || !musicBoxWrap || !btnMusicBox) return;
  musicBoxPopover.classList.toggle('hidden', !open);
  musicBoxWrap.classList.toggle('is-open', open);
  btnMusicBox.setAttribute('aria-expanded', String(open));
}

function syncMusicBoxVisualState() {
  const sfxOn = btnSfx.classList.contains('active');
  const ambOn = btnAmbient.classList.contains('active');
  const anyOn = sfxOn || ambOn;
  btnSfx.setAttribute('aria-checked', String(sfxOn));
  btnAmbient.setAttribute('aria-checked', String(ambOn));
  btnMusicBox.classList.toggle('active', anyOn);
  btnMusicBox.classList.toggle('is-muted', !anyOn);
}

btnMusicBox.addEventListener('click', (e) => {
  e.stopPropagation();
  soundEngine.unlock();
  const willOpen = musicBoxPopover.classList.contains('hidden');
  setMusicBoxOpen(willOpen);
  if (willOpen && soundEngine.sfxEnabled) {
    soundEngine.playMusicBoxChime();
  }
});

document.addEventListener('pointerdown', (e) => {
  if (musicBoxWrap && !musicBoxWrap.contains(e.target)) {
    setMusicBoxOpen(false);
  }
});

btnSfx.addEventListener('click', () => {
  soundEngine.unlock();
  const next = !btnSfx.classList.contains('active');
  btnSfx.classList.toggle('active', next);
  soundEngine.setSfxEnabled(next);
  syncMusicBoxVisualState();
  if (next) soundEngine.playMusicBoxChime();
});

btnAmbient.addEventListener('click', () => {
  soundEngine.unlock();
  const next = !btnAmbient.classList.contains('active');
  btnAmbient.classList.toggle('active', next);
  soundEngine.setAmbientEnabled(next);
  syncMusicBoxVisualState();
  if (next && soundEngine.sfxEnabled) soundEngine.playMusicBoxChime();
});

document.getElementById('btn-restart').addEventListener('click', () => {
  setMusicBoxOpen(false);
  if (window.confirm('确定要拨动时间转换器，放弃当前学年进度并回到 1942 年 9 月 1 日开学典礼吗？')) {
    soundEngine.unlock();
    gameState.clearSave();
    gameState.startNewGame();
  }
});

window.addEventListener('keydown', (e) => {
  if (!gameState.started || !titleScreen.classList.contains('hidden')) return;
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

  if (e.code === 'Space') {
    e.preventDefault();
    actionTogglePause();
  } else if (e.key === 'Tab') {
    e.preventDefault();
    actionToggleNotebook();
  } else if (e.key === 'x' || e.key === 'X') {
    e.preventDefault();
    setMusicBoxOpen(false);
    if (ui.notebookOpen) ui.toggleNotebook(false);
    if (gameState.selectedVerbId) gameState.closeVerbDrawer();
    if (gameState.selectedCardUid) {
      gameState.selectedCardUid = null;
      gameState.emit('selection_changed');
    }
  } else if (e.key === 'Enter' && gameState.selectedVerbId) {
    const v = gameState.verbs[gameState.selectedVerbId];
    if (v && v.status === 'idle') {
      gameState.startVerb(v.id);
    } else if (v && v.status === 'completed') {
      soundEngine.playCardDrop();
      gameState.collectVerb(v.id);
    }
  } else if (e.key === '1') {
    gameState.setSpeed(1);
  } else if (e.key === '2') {
    gameState.setSpeed(2);
  } else if (e.key === '3') {
    gameState.setSpeed(3);
  } else if (e.key === 't' || e.key === 'T') {
    actionTidyDesk();
  } else if (e.key === 'c' || e.key === 'C') {
    actionCenterCamera();
  } else if (e.key === 'n' || e.key === 'N') {
    actionToggleNotebook();
  } else if (e.key === 'm' || e.key === 'M') {
    btnSfx.click();
  } else if (e.key === 'Escape') {
    if (musicBoxPopover && !musicBoxPopover.classList.contains('hidden')) {
      setMusicBoxOpen(false);
    } else if (ui.notebookOpen) {
      ui.toggleNotebook(false);
    } else if (gameState.selectedVerbId) {
      gameState.closeVerbDrawer();
    } else if (gameState.selectedCardUid) {
      gameState.selectedCardUid = null;
      gameState.emit('selection_changed');
    }
  }
});

// 页面关闭前静默存档
window.addEventListener('beforeunload', () => {
  gameState.saveToStorage();
});

// ==========================================================================
// 4. 60fps 主游戏循环
// ==========================================================================
let lastFrameTime = performance.now();
function gameLoop(now) {
  const rawDt = Math.min(0.12, (now - lastFrameTime) / 1000);
  lastFrameTime = now;
  gameState.tick(rawDt);
  requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);

// ==========================================================================
// 5. 书房背景微浮烛尘粒子（Canvas 2D，极低开销）
// ==========================================================================
function initAmbientParticles() {
  const canvas = document.getElementById('ambient-canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const motes = Array.from({ length: 34 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.9 + Math.random() * 1.9,
    vx: (Math.random() - 0.5) * 0.14,
    vy: -0.08 - Math.random() * 0.22,
    alpha: 0.12 + Math.random() * 0.35,
    gold: Math.random() > 0.35,
  }));

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const m of motes) {
      m.x += m.vx;
      m.y += m.vy;
      if (m.y < -10) {
        m.y = h + 10;
        m.x = Math.random() * w;
      }
      if (m.x < -10) m.x = w + 10;
      if (m.x > w + 10) m.x = -10;

      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = m.gold
        ? `rgba(235, 208, 138, ${m.alpha})`
        : `rgba(47, 163, 107, ${m.alpha * 0.85})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  draw();
}

initAmbientParticles();
refreshTitleButtons();

/**
 * 开启密室 / 裂魂仪式瞬间的微震屏与翡翠暗影脉冲演出
 */
function triggerRitualPulse() {
  const vp = document.getElementById('board-viewport');
  if (!vp) return;
  vp.classList.remove('ritual-shake');
  void vp.offsetWidth;
  vp.classList.add('ritual-shake');
  setTimeout(() => vp.classList.remove('ritual-shake'), 750);
}
