/* ==========================================================================
   《汤姆·里德尔的日记》美术资源管理器
   - 优先渲染 assets/cards/<id>.webp 高精密教版画风本地插画
   - 行动槽采用《密教模拟器》实机规范：高饱和纯色底板 + 粗黑木刻线稿矢量图标
   - 性相采用彩色方章配纯黑符号；暂未出图的辅卡使用同风格高对比剪影矢量垫底
   ========================================================================== */

/**
 * 全套 50 张高精本地 WebP 密教版画风卡图清单
 */
export const CARD_IMAGE_ASSETS = new Set([
  'sharp_mind',
  'charming_mask',
  'parseltongue',
  'prefect_badge',
  'dark_diary',
  'special_award',
  'owls_certificate',
  'gaunt_ring',
  'aragog_evidence',
  'forbidden_reagent',
  'slughorn',
  'abraxas',
  'knights_circle',
  'dippet',
  'hagrid',
  'myrtle',
  'orphanage_memory',
  'class_notes',
  'deep_spellcraft',
  'arcane_mastery',
  'book_darkest_art',
  'book_moste_evile',
  'book_potente_potions',
  'book_sonnets_sorcerer',
  'forbidden_scroll',
  'soul_treatise',
  'horcrux_hint',
  'riddle_doubt',
  'gaunt_heritage',
  'heir_rumor',
  'basilisk_command',
  'restricted_section',
  'lineage_archive',
  'hogsmeade',
  'forbidden_forest',
  'girls_lavatory',
  'chamber_of_secrets',
  'little_hangleton',
  'slug_invitation',
  'owls_schedule',
  'owls_exam',
  'model_reputation',
  'chamber_sacrifice',
  'summer_departure',
  'school_closure',
  'exposed_trace',
  'suspicion_card',
  'corridor_rumor',
  'night_curfew',
  'mental_fatigue',
]);

/**
 * 统一渲染卡面视觉 HTML（优先高精 WebP 卡图，否则回落到高对比版画风 SVG）
 */
export function renderCardArtHtml(artId, altText = '') {
  if (CARD_IMAGE_ASSETS.has(artId)) {
    const safeAlt = String(altText).replace(/"/g, '&quot;');
    return `<img src="./assets/cards/${artId}.webp" alt="${safeAlt}" draggable="false" />`;
  }
  return getCardSvg(artId);
}

/**
 * 7 大性相（Aspects）彩色方章 + 纯黑木刻符号（24×24，仿密教审视便签）
 */
export function getAspectSvg(aspectId, color = '#cfa34e') {
  const glyphs = {
    ambition: `
      <rect width="24" height="24" rx="2" fill="${color}"/>
      <polygon points="12,3 14.8,9.2 21,12 14.8,14.8 12,21 9.2,14.8 3,12 9.2,9.2" fill="#0c1012"/>
      <circle cx="12" cy="12" r="2.3" fill="${color}"/>
    `,
    charm: `
      <rect width="24" height="24" rx="2" fill="${color}"/>
      <path d="M5,5 L19,5 L18,13.5 C18,18 12,20.5 12,20.5 C12,20.5 6,18 6,13.5 Z" fill="#0c1012"/>
      <polygon points="7.8,10 11,11.2 8.2,12.8" fill="${color}"/>
      <polygon points="16.2,10 13,11.2 15.8,12.8" fill="${color}"/>
    `,
    arcana: `
      <rect width="24" height="24" rx="2" fill="${color}"/>
      <polygon points="12,3.5 20.5,19 3.5,19" fill="none" stroke="#0c1012" stroke-width="2.4"/>
      <circle cx="12" cy="13.8" r="3" fill="#0c1012"/>
    `,
    serpent: `
      <rect width="24" height="24" rx="2" fill="${color}"/>
      <path d="M15,5 C9.5,5 7.5,8.2 11,11 C14.5,13.6 16,16 11.5,19.8" fill="none" stroke="#0c1012" stroke-width="2.8" stroke-linecap="square"/>
      <polygon points="14,3 19.2,5.3 14,7.6" fill="#0c1012"/>
    `,
    shadow: `
      <rect width="24" height="24" rx="2" fill="${color}"/>
      <path d="M16.5,4.5 A8,8 0 1,0 16.5,19.5 A6.2,6.2 0 1,1 16.5,4.5 Z" fill="#0c1012"/>
      <circle cx="16.5" cy="12" r="1.6" fill="#0c1012"/>
    `,
    rift: `
      <rect width="24" height="24" rx="2" fill="${color}"/>
      <polygon points="12,3 18.5,12 12,21 5.5,12" fill="#0c1012"/>
      <polyline points="12.8,3 10.2,10 13.8,13 11,21" fill="none" stroke="${color}" stroke-width="2.3"/>
    `,
    suspicion: `
      <rect width="24" height="24" rx="2" fill="${color}"/>
      <path d="M3,12 C6.2,7 17.8,7 21,12 C17.8,17 6.2,17 3,12 Z" fill="none" stroke="#0c1012" stroke-width="2.2"/>
      <circle cx="12" cy="12" r="3.4" fill="#0c1012"/>
    `,
  };

  return `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">${glyphs[aspectId] || glyphs.ambition}</svg>`;
}

/**
 * 霍格沃茨斯莱特林书桌表面压纹烫金装饰图层（3184×1974 纯矢量高精版）
 * 融合复古皮革纹理、四角哥特蛇纹花饰、天文星象罗盘、月相刻度、斯莱特林双蛇盾徽暗纹
 * 与黑湖水底微光折射，在保持卡牌高对比度可读性的前提下大幅增强哈利波特学院氛围。
 */
export function getDeskSurfaceSvg() {
  const cx = 1592;
  const cy = 1045;
  const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

  // 生成 12 宫罗马数字与 72 格天文细刻度
  let ticks = '';
  for (let i = 0; i < 72; i++) {
    const a = (i * 5 - 90) * (Math.PI / 180);
    const isMajor = i % 6 === 0;
    const r1 = isMajor ? 516 : 532;
    const r2 = 548;
    const x1 = (cx + Math.cos(a) * r1).toFixed(1);
    const y1 = (cy + Math.sin(a) * r1).toFixed(1);
    const x2 = (cx + Math.cos(a) * r2).toFixed(1);
    const y2 = (cy + Math.sin(a) * r2).toFixed(1);
    ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#cfa34e" stroke-width="${isMajor ? 2.4 : 1.1}" opacity="${isMajor ? 0.34 : 0.16}"/>`;
  }

  let romanLabels = '';
  romans.forEach((txt, idx) => {
    const a = (idx * 30 - 90) * (Math.PI / 180);
    const rx = (cx + Math.cos(a) * 484).toFixed(1);
    const ry = (cy + Math.sin(a) * 484 + 9).toFixed(1);
    romanLabels += `<text x="${rx}" y="${ry}" text-anchor="middle" fill="#d8b262" font-family="Georgia, serif" font-size="24" letter-spacing="2" opacity="0.24">${txt}</text>`;
  });

  // 顶部与底部弧形月相（8 相）
  const phases = [
    { ang: -135, type: 'wax1' },
    { ang: -112.5, type: 'halfL' },
    { ang: -90, type: 'full' },
    { ang: -67.5, type: 'halfR' },
    { ang: -45, type: 'wan1' },
    { ang: 45, type: 'wan1' },
    { ang: 90, type: 'new' },
    { ang: 135, type: 'wax1' },
  ];
  let moonSvg = '';
  for (const p of phases) {
    const rad = p.ang * (Math.PI / 180);
    const mx = cx + Math.cos(rad) * 612;
    const my = cy + Math.sin(rad) * 612;
    moonSvg += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="16" fill="#0b1818" stroke="#cfa34e" stroke-width="1.5" opacity="0.34"/>`;
    if (p.type === 'full') {
      moonSvg += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="11" fill="#cfa34e" opacity="0.28"/>`;
    } else if (p.type === 'new') {
      moonSvg += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="9" fill="none" stroke="#cfa34e" stroke-width="1.2" opacity="0.3"/>`;
    } else if (p.type === 'halfL' || p.type === 'halfR') {
      const sign = p.type === 'halfL' ? -1 : 1;
      moonSvg += `<path d="M${mx.toFixed(1)},${(my - 11).toFixed(1)} A11,11 0 0,${sign > 0 ? 1 : 0} ${mx.toFixed(1)},${(my + 11).toFixed(1)} Z" fill="#cfa34e" opacity="0.26"/>`;
    } else {
      moonSvg += `<circle cx="${(mx + (p.type === 'wax1' ? 3 : -3)).toFixed(1)}" cy="${my.toFixed(1)}" r="9" fill="#cfa34e" opacity="0.2"/>`;
    }
  }

  // 四角对称烫金哥特蛇纹花角（利用 transform 镜像复用）
  const cornerFiligree = `
    <path d="M56,210 L56,64 C56,58 60,54 66,54 L212,54" fill="none" stroke="#cfa34e" stroke-width="2.4" opacity="0.36"/>
    <path d="M74,186 L74,78 C74,74 78,70 82,70 L188,70" fill="none" stroke="#cfa34e" stroke-width="1.3" opacity="0.24"/>
    <path d="M68,68 C108,74 134,102 146,144 C112,134 86,108 68,68 Z" fill="#cfa34e" opacity="0.1"/>
    <path d="M84,154 C104,132 132,104 156,84" fill="none" stroke="#cfa34e" stroke-width="1.6" opacity="0.28"/>
    <circle cx="96" cy="96" r="6" fill="#cfa34e" opacity="0.28"/>
    <circle cx="218" cy="54" r="3.5" fill="#cfa34e" opacity="0.34"/>
    <circle cx="56" cy="216" r="3.5" fill="#cfa34e" opacity="0.34"/>
    <path d="M236,54 L360,54 M56,234 L56,348" stroke="#cfa34e" stroke-width="1.2" stroke-dasharray="6 7" opacity="0.22"/>
  `;

  return `
    <svg class="desk-blotter-svg" viewBox="0 0 3184 1974" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- 复古细颗粒真皮压纹滤镜 -->
        <filter id="leatherGrain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" seed="17" result="noise"/>
          <feColorMatrix type="matrix" values="0 0 0 0 0.72  0 0 0 0 0.64  0 0 0 0 0.42  0 0 0 0.045 0"/>
        </filter>
        <!-- 黑湖水底微光折射（从上方拱窗斜射到桌沿） -->
        <radialGradient id="blackLakeCaustic" cx="50%" cy="0%" r="58%">
          <stop offset="0%" stop-color="#3cd4a0" stop-opacity="0.14"/>
          <stop offset="46%" stop-color="#1c6e59" stop-opacity="0.06"/>
          <stop offset="100%" stop-color="#0b1c1d" stop-opacity="0"/>
        </radialGradient>
        <!-- 中央复古羊皮纸暖暗金微晕 -->
        <radialGradient id="centerParchmentGlow" cx="50%" cy="52%" r="48%">
          <stop offset="0%" stop-color="#224a42" stop-opacity="0.34"/>
          <stop offset="55%" stop-color="#132d2b" stop-opacity="0.12"/>
          <stop offset="100%" stop-color="#071214" stop-opacity="0"/>
        </radialGradient>
        <!-- 复古墨渍与茶杯垫微痕渐变 -->
        <radialGradient id="coasterRing" cx="50%" cy="50%" r="50%">
          <stop offset="68%" stop-color="#071211" stop-opacity="0"/>
          <stop offset="86%" stop-color="#cfa34e" stop-opacity="0.11"/>
          <stop offset="94%" stop-color="#040a0a" stop-opacity="0.24"/>
          <stop offset="100%" stop-color="#040a0a" stop-opacity="0"/>
        </radialGradient>
        <!-- 霍格沃茨拉丁校训弧形路径 -->
        <path id="hogwartsMottoArc" d="M 1030,1045 A 562,562 0 0,0 2154,1045" fill="none"/>
        <path id="slytherinTopArc" d="M 1070,1045 A 522,522 0 0,1 2114,1045" fill="none"/>
      </defs>

      <!-- 1. 真皮细噪质感与水底微光层 -->
      <rect width="3184" height="1974" fill="url(#centerParchmentGlow)"/>
      <rect width="3184" height="720" fill="url(#blackLakeCaustic)"/>
      <rect width="3184" height="1974" filter="url(#leatherGrain)"/>

      <!-- 2. 双线复古烫金外框与四边细密装饰线 -->
      <rect x="34" y="34" width="3116" height="1906" rx="8" fill="none" stroke="#cfa34e" stroke-width="2.2" opacity="0.28"/>
      <rect x="48" y="48" width="3088" height="1878" rx="5" fill="none" stroke="#cfa34e" stroke-width="1" stroke-dasharray="12 6" opacity="0.16"/>

      <!-- 四角对称哥特蛇纹压金角花 -->
      <g>${cornerFiligree}</g>
      <g transform="translate(3184 0) scale(-1 1)">${cornerFiligree}</g>
      <g transform="translate(0 1974) scale(1 -1)">${cornerFiligree}</g>
      <g transform="translate(3184 1974) scale(-1 -1)">${cornerFiligree}</g>

      <!-- 3. 上排行动槽区域与下排书桌卡牌区的烫金分界饰带 -->
      <g opacity="0.24">
        <line x1="480" y1="696" x2="1468" y2="696" stroke="#cfa34e" stroke-width="1.3"/>
        <line x1="1716" y1="696" x2="2704" y2="696" stroke="#cfa34e" stroke-width="1.3"/>
        <polygon points="1592,684 1612,696 1592,708 1572,696" fill="none" stroke="#cfa34e" stroke-width="1.5"/>
        <circle cx="1592" cy="696" r="3.5" fill="#cfa34e"/>
        <circle cx="1520" cy="696" r="2.5" fill="#cfa34e"/>
        <circle cx="1664" cy="696" r="2.5" fill="#cfa34e"/>
        <polygon points="468,696 480,689 492,696 480,703" fill="#cfa34e"/>
        <polygon points="2716,696 2704,689 2692,696 2704,703" fill="#cfa34e"/>
      </g>

      <!-- 4. 中央霍格沃茨天文星图与斯莱特林暗压盾徽 -->
      <g>
        <!-- 外层星盘轨道环 -->
        <circle cx="${cx}" cy="${cy}" r="612" fill="none" stroke="#cfa34e" stroke-width="1.2" stroke-dasharray="4 8" opacity="0.2"/>
        <circle cx="${cx}" cy="${cy}" r="548" fill="none" stroke="#cfa34e" stroke-width="1.8" opacity="0.25"/>
        <circle cx="${cx}" cy="${cy}" r="516" fill="none" stroke="#cfa34e" stroke-width="1.1" opacity="0.18"/>
        <circle cx="${cx}" cy="${cy}" r="434" fill="none" stroke="#2fa36b" stroke-width="1.4" stroke-dasharray="10 6" opacity="0.18"/>
        <circle cx="${cx}" cy="${cy}" r="338" fill="none" stroke="#cfa34e" stroke-width="1.4" opacity="0.2"/>
        <circle cx="${cx}" cy="${cy}" r="228" fill="none" stroke="#cfa34e" stroke-width="1" opacity="0.15"/>

        <!-- 十字方位星芒轴线 -->
        <line x1="${cx - 650}" y1="${cy}" x2="${cx + 650}" y2="${cy}" stroke="#cfa34e" stroke-width="1" opacity="0.11"/>
        <line x1="${cx}" y1="${cy - 640}" x2="${cx}" y2="${cy + 640}" stroke="#cfa34e" stroke-width="1" opacity="0.11"/>
        <line x1="${cx - 430}" y1="${cy - 430}" x2="${cx + 430}" y2="${cy + 430}" stroke="#cfa34e" stroke-width="0.9" stroke-dasharray="5 9" opacity="0.1"/>
        <line x1="${cx + 430}" y1="${cy - 430}" x2="${cx - 430}" y2="${cy + 430}" stroke="#cfa34e" stroke-width="0.9" stroke-dasharray="5 9" opacity="0.1"/>

        ${ticks}
        ${romanLabels}
        ${moonSvg}

        <!-- 弧形拉丁校训暗金压字 -->
        <text fill="#d8b262" font-family="Georgia, serif" font-size="19" letter-spacing="7" opacity="0.22">
          <textPath href="#hogwartsMottoArc" startOffset="50%" text-anchor="middle">
            DRACO DORMIENS NUNQUAM TITILLANDUS · HOGWARTS 1942
          </textPath>
        </text>

        <!-- 中央斯莱特林尖盾与盘蛇暗压皮纹 -->
        <g opacity="0.17">
          <path d="M${cx - 108},${cy - 122} L${cx + 108},${cy - 122} L${cx + 108},${cy + 8} C${cx + 108},${cy + 98} ${cx},${cy + 156} ${cx},${cy + 156} C${cx},${cy + 156} ${cx - 108},${cy + 98} ${cx - 108},${cy + 8} Z"
                fill="#0b1f1c" stroke="#cfa34e" stroke-width="2.6"/>
          <path d="M${cx - 90},${cy - 106} L${cx + 90},${cy - 106} L${cx + 90},${cy + 4} C${cx + 90},${cy + 82} ${cx},${cy + 134} ${cx},${cy + 134} C${cx},${cy + 134} ${cx - 90},${cy + 82} ${cx - 90},${cy + 4} Z"
                fill="none" stroke="#2fa36b" stroke-width="1.6"/>
          <!-- 盘绕成 S 形的古老银蛇压纹 -->
          <path d="M${cx + 42},${cy - 68} C${cx + 16},${cy - 92} ${cx - 48},${cy - 84} ${cx - 48},${cy - 42} C${cx - 48},${cy - 2} ${cx + 50},${cy + 2} ${cx + 50},${cy + 48} C${cx + 50},${cy + 92} ${cx - 16},${cy + 104} ${cx - 44},${cy + 76}"
                fill="none" stroke="#d8b262" stroke-width="11" stroke-linecap="round"/>
          <path d="M${cx + 42},${cy - 68} C${cx + 16},${cy - 92} ${cx - 48},${cy - 84} ${cx - 48},${cy - 42} C${cx - 48},${cy - 2} ${cx + 50},${cy + 2} ${cx + 50},${cy + 48} C${cx + 50},${cy + 92} ${cx - 16},${cy + 104} ${cx - 44},${cy + 76}"
                fill="none" stroke="#0c1c19" stroke-width="3" stroke-dasharray="8 8"/>
          <polygon points="${cx + 34},${cy - 78} ${cx + 66},${cy - 64} ${cx + 42},${cy - 52}" fill="#d8b262"/>
          <circle cx="${cx + 50}" cy="${cy - 65}" r="2.6" fill="#081414"/>
        </g>
      </g>

      <!-- 5. 四象限天龙座 / 巨蛇座细碎星图连线（极轻点缀，增加魔法学院夜空书桌氛围） -->
      <g stroke="#d8b262" fill="#ebd08a" opacity="0.22">
        <!-- 左上星群（天龙座） -->
        <polyline points="540,420 622,380 704,408 776,346 862,364 912,312" fill="none" stroke-width="1.1" stroke-dasharray="4 5"/>
        <circle cx="540" cy="420" r="3.2"/><circle cx="622" cy="380" r="4.2"/><circle cx="704" cy="408" r="2.8"/>
        <circle cx="776" cy="346" r="4"/><circle cx="862" cy="364" r="2.6"/><circle cx="912" cy="312" r="3.4"/>
        <!-- 右上星群（巨蛇座） -->
        <polyline points="2270,334 2354,378 2442,350 2518,408 2610,382" fill="none" stroke-width="1.1" stroke-dasharray="4 5"/>
        <circle cx="2270" cy="334" r="3.2"/><circle cx="2354" cy="378" r="3.8"/><circle cx="2442" cy="350" r="4.4"/>
        <circle cx="2518" cy="408" r="2.8"/><circle cx="2610" cy="382" r="3.2"/>
        <!-- 左下四芒星饰 -->
        <polyline points="620,1510 712,1468 796,1528 892,1492" fill="none" stroke-width="1.1" stroke-dasharray="4 5"/>
        <circle cx="620" cy="1510" r="3"/><circle cx="712" cy="1468" r="4"/><circle cx="796" cy="1528" r="3.2"/><circle cx="892" cy="1492" r="2.8"/>
        <!-- 右下星群 -->
        <polyline points="2296,1504 2386,1542 2468,1486 2560,1518" fill="none" stroke-width="1.1" stroke-dasharray="4 5"/>
        <circle cx="2296" cy="1504" r="3.2"/><circle cx="2386" cy="1542" r="3.8"/><circle cx="2468" cy="1486" r="3"/><circle cx="2560" cy="1518" r="4"/>
      </g>

      <!-- 6. 桌角叙事细节：茶垫烫金圈痕与墨水瓶旁淡墨渍 -->
      <circle cx="215" cy="212" r="196" fill="url(#coasterRing)"/>
      <circle cx="215" cy="212" r="168" fill="none" stroke="#cfa34e" stroke-width="1.3" stroke-dasharray="6 6" opacity="0.2"/>
      <g opacity="0.32" fill="#04090a">
        <ellipse cx="2682" cy="336" rx="22" ry="15" transform="rotate(-14 2682 336)"/>
        <circle cx="2646" cy="364" r="7"/>
        <circle cx="2722" cy="312" r="5"/>
      </g>
    </svg>
  `;
}

/**
 * 顶部 HUD 精致黄铜/翡翠自定义 SVG 图标集（茶杯暂停、三档魔法沙漏、魔杖、指南针、羽毛笔、音乐盒、时间转换器）
 */
export function getHudIconSvg(name) {
  const icons = {
    // 红茶杯（暂停 / 继续）
    teacup: `
      <svg class="hud-svg-icon icon-teacup" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g class="hud-tea-steam" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
          <path d="M8.2,7.2 C7.4,5.7 9.2,4.6 8.4,3.1"/>
          <path d="M12.2,6.8 C11.4,5.2 13.2,4.1 12.4,2.6"/>
        </g>
        <path d="M4.5,10 H16.5 V14.2 C16.5,17.2 14,19.4 10.5,19.4 C7,19.4 4.5,17.2 4.5,14.2 Z"
              stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M16.5,11.2 H18.3 C19.8,11.2 20.8,12.2 20.8,13.6 C20.8,15 19.8,16 18.3,16 H16.3"
              stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        <line x1="6.3" y1="12.6" x2="14.7" y2="12.6" stroke="currentColor" stroke-width="1.2" opacity="0.65"/>
        <path d="M3.5,21.2 H17.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      </svg>
    `,
    // 一倍速：静流沙漏（1 颗金沙刻度点）
    speed_1: `
      <svg class="hud-svg-icon icon-speed" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7.5,3.5 H16.5 M7.5,17.5 H16.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M8.6,3.5 V6.2 C8.6,8.2 12,10.5 12,10.5 C12,10.5 15.4,8.2 15.4,6.2 V3.5" stroke="currentColor" stroke-width="1.45"/>
        <path d="M8.6,17.5 V14.8 C8.6,12.8 12,10.5 12,10.5 C12,10.5 15.4,12.8 15.4,14.8 V17.5" stroke="currentColor" stroke-width="1.45"/>
        <polygon points="10.2,16.5 13.8,16.5 12,14.2" fill="currentColor" opacity="0.85"/>
        <circle cx="12" cy="21" r="1.45" fill="currentColor"/>
      </svg>
    `,
    // 二倍速：双流沙漏（流速弧线 + 2 颗金沙刻度点）
    speed_2: `
      <svg class="hud-svg-icon icon-speed" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7.5,3.5 H16.5 M7.5,17.5 H16.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M8.6,3.5 V6.2 C8.6,8.2 12,10.5 12,10.5 C12,10.5 15.4,8.2 15.4,6.2 V3.5" stroke="currentColor" stroke-width="1.45"/>
        <path d="M8.6,17.5 V14.8 C8.6,12.8 12,10.5 12,10.5 C12,10.5 15.4,12.8 15.4,14.8 V17.5" stroke="currentColor" stroke-width="1.45"/>
        <line x1="12" y1="8.8" x2="12" y2="15.2" stroke="currentColor" stroke-width="1.4" stroke-dasharray="1.8 1.4"/>
        <path d="M4.2,8.5 L6.2,10.5 L4.2,12.5 M19.8,8.5 L17.8,10.5 L19.8,12.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" opacity="0.82"/>
        <circle cx="9.6" cy="21" r="1.45" fill="currentColor"/>
        <circle cx="14.4" cy="21" r="1.45" fill="currentColor"/>
      </svg>
    `,
    // 三倍速：飞翼金沙漏（金色飞贼羽翼 + 3 颗金沙刻度点）
    speed_3: `
      <svg class="hud-svg-icon icon-speed" viewBox="0 0 26 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- 两侧细长金色飞贼双翼 -->
        <path d="M9,9.5 C5.4,7.4 2.4,5.4 1.6,7.4 C2.6,9 4.8,9.8 7.6,10.8 C4.8,10.6 3,11.2 2.4,12.5 C4.2,13 6.6,12.6 8.8,11.6"
              stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M17,9.5 C20.6,7.4 23.6,5.4 24.4,7.4 C23.4,9 21.2,9.8 18.4,10.8 C21.2,10.6 23,11.2 23.6,12.5 C21.8,13 19.4,12.6 17.2,11.6"
              stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M9.2,3.5 H16.8 M9.2,17.5 H16.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M10.1,3.5 V6.2 C10.1,8.2 13,10.5 13,10.5 C13,10.5 15.9,8.2 15.9,6.2 V3.5" stroke="currentColor" stroke-width="1.45"/>
        <path d="M10.1,17.5 V14.8 C10.1,12.8 13,10.5 13,10.5 C13,10.5 15.9,12.8 15.9,14.8 V17.5" stroke="currentColor" stroke-width="1.45"/>
        <polygon points="11.2,16.5 14.8,16.5 13,13.6" fill="currentColor"/>
        <circle cx="8.6" cy="21" r="1.4" fill="currentColor"/>
        <circle cx="13" cy="21" r="1.4" fill="currentColor"/>
        <circle cx="17.4" cy="21" r="1.4" fill="currentColor"/>
      </svg>
    `,
    // 紫杉木魔杖（整理桌面）
    wand: `
      <svg class="hud-svg-icon icon-wand" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4.2,19.8 L16.2,7.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M6.4,15.6 L8.4,17.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M17.5,3.2 L18.2,5.6 L20.6,6.3 L18.2,7 L17.5,9.4 L16.8,7 L14.4,6.3 L16.8,5.6 Z" fill="currentColor"/>
        <circle cx="12.5" cy="4.8" r="1" fill="currentColor" opacity="0.8"/>
        <circle cx="19.6" cy="11.2" r="1" fill="currentColor" opacity="0.75"/>
      </svg>
    `,
    // 黄铜指南针（居中视角）
    compass: `
      <svg class="hud-svg-icon icon-compass" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="13" r="8.2" stroke="currentColor" stroke-width="1.65"/>
        <path d="M10,3.2 H14 M12,3.2 V4.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        <polygon points="12,7.5 14.3,13 12,18.5 9.7,13" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>
        <polygon points="12,7.5 14.3,13 9.7,13" fill="currentColor"/>
        <circle cx="12" cy="13" r="1.2" fill="#0d1718"/>
      </svg>
    `,
    // 象牙羽毛笔（里德尔手记）
    quill: `
      <svg class="hud-svg-icon icon-quill" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M19.8,4.2 C15.2,4.4 10.6,7.6 8.6,12.8 L6.2,18.6 L12,16.2 C16.6,14.2 19.6,9.4 19.8,4.2 Z"
              stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
        <path d="M4.2,20.2 L16.2,8.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M12.2,9.8 L15.4,10.6 M10.4,12.8 L13.4,13.6" stroke="currentColor" stroke-width="1.15" opacity="0.75"/>
        <path d="M9.5,20.4 H19.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>
      </svg>
    `,
    // 魔法音乐盒（整合交互音效与书房氛围音）
    music_box: `
      <svg class="hud-svg-icon icon-music-box" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- 盒体 -->
        <rect x="3.5" y="11.5" width="14.5" height="8.5" rx="1.6" stroke="currentColor" stroke-width="1.65"/>
        <path d="M3.5,14.5 H18" stroke="currentColor" stroke-width="1.2" opacity="0.6"/>
        <circle cx="10.75" cy="16.9" r="1.2" fill="currentColor"/>
        <!-- 半敞开的盒盖与右侧发条钥匙 -->
        <path d="M3.8,11.5 L6.2,7.2 H19.6 L18,11.5" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/>
        <path d="M18,15.8 H20.8 M20.8,14.2 V17.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        <!-- 飘出的魔法音符 -->
        <g class="hud-music-note">
          <path d="M12.2,9.2 V4.2 L16.4,3.2 V7.6" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="11" cy="9.2" r="1.35" fill="currentColor"/>
          <circle cx="15.2" cy="7.8" r="1.35" fill="currentColor"/>
        </g>
        <!-- 全静音时显示的斜线 -->
        <line class="hud-mute-slash" x1="3.5" y1="3.5" x2="20.5" y2="20.5" stroke="#e0525d" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `,
    // 时间转换器（重开本局）
    time_turner: `
      <svg class="hud-svg-icon icon-time-turner" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle class="tt-outer" cx="12" cy="12" r="9.2" stroke="currentColor" stroke-width="1.5"/>
        <circle class="tt-inner" cx="12" cy="12" r="6.2" stroke="currentColor" stroke-width="1.25" stroke-dasharray="3.2 2"/>
        <line x1="2.8" y1="12" x2="5.8" y2="12" stroke="currentColor" stroke-width="1.4"/>
        <line x1="18.2" y1="12" x2="21.2" y2="12" stroke="currentColor" stroke-width="1.4"/>
        <path d="M9.6,8.2 H14.4 M9.6,15.8 H14.4" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>
        <polygon points="10.2,8.4 13.8,8.4 12,12 13.8,15.6 10.2,15.6 12,12" stroke="currentColor" stroke-width="1.2" fill="currentColor" fill-opacity="0.28" stroke-linejoin="round"/>
      </svg>
    `,
  };
  return icons[name] || '';
}

/**
 * 霍格沃茨实木书桌四角可交互 2.5D 魔法摆件
 * 左上：红茶杯（暂停/继续 + 涟漪与热气）
 * 右上：象牙羽毛笔与墨水瓶（打开/收起里德尔手记 + 落笔金绿墨星）
 * 左下：深木紫杉木魔杖（整理桌面 + 挥杖星芒粒子）
 * 右下：黄铜指南针（居中视角 + 指针旋转回北）
 */
export function getDeskPropsHtml() {
  return `
    <!-- 左上角：2.5D 霍格沃茨骨瓷红茶杯（点击暂停/继续，杯中泛起琥珀涟漪） -->
    <button type="button" class="desk-prop prop-teacup" data-prop-action="pause" aria-label="暂停或继续时间">
      <svg viewBox="0 0 236 236" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="saucerPorcelain" cx="36%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#fffdf4"/>
            <stop offset="48%" stop-color="#e8dec6"/>
            <stop offset="82%" stop-color="#baa989"/>
            <stop offset="100%" stop-color="#7a6b50"/>
          </radialGradient>
          <radialGradient id="saucerWell" cx="44%" cy="42%" r="60%">
            <stop offset="0%" stop-color="#c4b596"/>
            <stop offset="68%" stop-color="#9e8e70"/>
            <stop offset="100%" stop-color="#6e5f47"/>
          </radialGradient>
          <radialGradient id="cupEmeraldBand" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stop-color="#2e7559"/>
            <stop offset="52%" stop-color="#154032"/>
            <stop offset="100%" stop-color="#091f18"/>
          </radialGradient>
          <radialGradient id="teaLiquid" cx="42%" cy="38%" r="64%">
            <stop offset="0%" stop-color="#c97428"/>
            <stop offset="42%" stop-color="#7c3810"/>
            <stop offset="82%" stop-color="#3c1605"/>
            <stop offset="100%" stop-color="#1f0a02"/>
          </radialGradient>
          <linearGradient id="teaGoldRim" x1="12%" y1="10%" x2="88%" y2="90%">
            <stop offset="0%" stop-color="#fff4c4"/>
            <stop offset="35%" stop-color="#d4a64a"/>
            <stop offset="72%" stop-color="#7c561e"/>
            <stop offset="100%" stop-color="#3a2409"/>
          </linearGradient>
          <linearGradient id="silverSpoon" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="35%" stop-color="#d4dce0"/>
            <stop offset="72%" stop-color="#7b8a91"/>
            <stop offset="100%" stop-color="#39444a"/>
          </linearGradient>
        </defs>

        <!-- 桌面右下接触阴影 -->
        <ellipse cx="122" cy="128" rx="84" ry="82" fill="#020606" opacity="0.62"/>

        <!-- 骨瓷茶碟（带斯莱特林深绿金边饰带） -->
        <circle cx="112" cy="116" r="80" fill="url(#saucerPorcelain)" stroke="#524633" stroke-width="1.6"/>
        <circle cx="112" cy="116" r="76" fill="none" stroke="url(#teaGoldRim)" stroke-width="2.4"/>
        <circle cx="112" cy="116" r="67" fill="none" stroke="#184737" stroke-width="6.5" opacity="0.9"/>
        <circle cx="112" cy="116" r="63.5" fill="none" stroke="#e6c87a" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.8"/>
        <circle cx="112" cy="116" r="50" fill="url(#saucerWell)" opacity="0.58"/>
        <path d="M48,86 A72,72 0 0,1 138,44" fill="none" stroke="#ffffff" stroke-width="2.6" opacity="0.6" stroke-linecap="round"/>

        <!-- 斜搁在茶碟边缘的复古纯银小茶匙 -->
        <g transform="rotate(34 112 116)">
          <path d="M138,166 C148,166 156,174 156,184 C156,192 148,197 139,195 C132,193 128,187 128,180 C128,172 132,166 138,166 Z"
                fill="#050a0a" opacity="0.4" transform="translate(3 4)"/>
          <line x1="70" y1="176" x2="132" y2="180" stroke="#050a0a" stroke-width="5.5" stroke-linecap="round" opacity="0.4" transform="translate(3 4)"/>
          <line x1="70" y1="176" x2="132" y2="180" stroke="url(#silverSpoon)" stroke-width="4.4" stroke-linecap="round"/>
          <ellipse cx="143" cy="180" rx="14" ry="9.5" fill="url(#silverSpoon)" stroke="#4c585e" stroke-width="1"/>
          <ellipse cx="141" cy="178" rx="7" ry="4" fill="#ffffff" opacity="0.55"/>
        </g>

        <!-- 茶杯右下投影与金边弧形杯耳 -->
        <circle cx="119" cy="123" r="50" fill="#1b140c" opacity="0.52"/>
        <path d="M158,101 C187,99 189,131 158,130" fill="none" stroke="#2c1d0b" stroke-width="12" stroke-linecap="round"/>
        <path d="M158,101 C185,99 187,131 158,130" fill="none" stroke="url(#saucerPorcelain)" stroke-width="8" stroke-linecap="round"/>
        <path d="M161,101 C182,100 183,129 161,129" fill="none" stroke="url(#teaGoldRim)" stroke-width="2" stroke-linecap="round"/>

        <!-- 茶杯外沿与陶瓷内壁 -->
        <circle cx="112" cy="116" r="51" fill="url(#cupEmeraldBand)" stroke="url(#teaGoldRim)" stroke-width="2.6"/>
        <circle cx="112" cy="116" r="45.5" fill="url(#saucerPorcelain)"/>
        <!-- 琥珀色英式红茶茶汤 -->
        <circle cx="112" cy="116" r="40.5" fill="url(#teaLiquid)"/>
        <!-- 茶面弧形烛光倒影 -->
        <path d="M84,102 A32,32 0 0,1 124,84" fill="none" stroke="#ffdfaa" stroke-width="3.2" opacity="0.46" stroke-linecap="round"/>
        <ellipse cx="97" cy="99" rx="6" ry="3.2" fill="#fff2cf" opacity="0.38" transform="rotate(-28 97 99)"/>

        <!-- 点击/暂停时泛起的同心茶面涟漪 -->
        <g class="tea-ripple-group">
          <circle class="tea-ripple tea-ripple-1" cx="112" cy="116" r="8" fill="none" stroke="#ffe4a6" stroke-width="2.2"/>
          <circle class="tea-ripple tea-ripple-2" cx="112" cy="116" r="8" fill="none" stroke="#f0b865" stroke-width="1.6"/>
          <circle class="tea-ripple tea-ripple-3" cx="112" cy="116" r="8" fill="none" stroke="#fff4d6" stroke-width="1.2"/>
        </g>

        <!-- 暂停态时茶面浮现的柔和金环微光 -->
        <circle class="tea-paused-ring" cx="112" cy="116" r="46" fill="none" stroke="#f3d689" stroke-width="2.4" stroke-dasharray="8 6"/>

        <!-- 袅袅升腾的温热茶雾（时间流动时舒缓飘散，暂停时凝滞） -->
        <g class="tea-steam-group" fill="none" stroke="#f6eedc" stroke-linecap="round">
          <path class="tea-steam tea-steam-1" d="M98,108 C90,90 108,74 96,52" stroke-width="3.4"/>
          <path class="tea-steam tea-steam-2" d="M114,104 C122,84 104,68 118,44" stroke-width="3"/>
          <path class="tea-steam tea-steam-3" d="M128,110 C134,94 120,78 130,58" stroke-width="2.4"/>
        </g>
      </svg>
      <span class="desk-prop-label" id="prop-label-teacup">红茶杯 · 暂停时间</span>
    </button>

    <!-- 右上角：2.5D 切割水晶墨水瓶 + 象牙淡黄羽毛笔 + 立体猩红蜡封（点击开关里德尔手记） -->
    <button type="button" class="desk-prop prop-quill-seal" data-prop-action="notebook" aria-label="打开或收起里德尔手记">
      <svg viewBox="0 0 280 220" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="crystalBody" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stop-color="#8ab7bf" stop-opacity="0.55"/>
            <stop offset="35%" stop-color="#223b42" stop-opacity="0.88"/>
            <stop offset="75%" stop-color="#0b1518" stop-opacity="0.96"/>
            <stop offset="100%" stop-color="#3d666e" stop-opacity="0.65"/>
          </linearGradient>
          <radialGradient id="inkWellGloss" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#2b454a"/>
            <stop offset="35%" stop-color="#0a1214"/>
            <stop offset="100%" stop-color="#030607"/>
          </radialGradient>
          <linearGradient id="brassCap" x1="10%" y1="10%" x2="90%" y2="90%">
            <stop offset="0%" stop-color="#ffefc0"/>
            <stop offset="40%" stop-color="#b88b37"/>
            <stop offset="100%" stop-color="#38230a"/>
          </linearGradient>
          <linearGradient id="ivoryPlumeTop" x1="0%" y1="0%" x2="100%" y2="85%">
            <stop offset="0%" stop-color="#fffef6"/>
            <stop offset="32%" stop-color="#f7edd2"/>
            <stop offset="72%" stop-color="#e3d2a6"/>
            <stop offset="100%" stop-color="#bda778"/>
          </linearGradient>
          <linearGradient id="ivoryPlumeBottom" x1="0%" y1="0%" x2="100%" y2="80%">
            <stop offset="0%" stop-color="#e8dcc0"/>
            <stop offset="55%" stop-color="#cdb98c"/>
            <stop offset="100%" stop-color="#968158"/>
          </linearGradient>
          <linearGradient id="quillShaft" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="55%" stop-color="#e5d9bd"/>
            <stop offset="100%" stop-color="#8c7d5e"/>
          </linearGradient>
          <radialGradient id="waxSeal3D" cx="34%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#f2666e"/>
            <stop offset="28%" stop-color="#b82532"/>
            <stop offset="72%" stop-color="#6e0e18"/>
            <stop offset="100%" stop-color="#38050a"/>
          </radialGradient>
        </defs>

        <!-- 轻微溅出的湿润光泽墨滴 -->
        <ellipse cx="64" cy="150" rx="8" ry="6.5" fill="#060c0c"/>
        <ellipse cx="61" cy="148" rx="2.5" ry="1.5" fill="#5e878c" opacity="0.65"/>
        <circle cx="48" cy="162" r="3.2" fill="#060c0c"/>

        <!-- 切割棱面水晶墨水瓶 -->
        <polygon points="56,42 108,42 126,60 126,112 108,130 56,130 38,112 38,60"
                 fill="#020506" opacity="0.65" transform="translate(10 12)"/>
        <polygon points="56,42 108,42 126,60 126,112 108,130 56,130 38,112 38,60"
                 fill="url(#crystalBody)" stroke="#112024" stroke-width="1.6"/>
        <polygon points="56,42 108,42 98,54 66,54" fill="#c7e8ed" opacity="0.28"/>
        <polygon points="38,60 56,42 66,54 50,70" fill="#e6fbff" opacity="0.34"/>
        <polygon points="108,130 126,112 114,102 98,118" fill="#030708" opacity="0.55"/>
        <polygon points="64,54 100,54 114,68 114,104 100,118 64,118 50,104 50,68" fill="url(#inkWellGloss)"/>
        <circle cx="82" cy="86" r="24" fill="url(#brassCap)"/>
        <circle cx="82" cy="86" r="17" fill="#05090a" stroke="#241607" stroke-width="1.5"/>
        <path d="M71,79 A13,13 0 0,1 91,75" fill="none" stroke="#8ad2de" stroke-width="2.2" opacity="0.65" stroke-linecap="round"/>
        <circle cx="44" cy="36" r="17" fill="#030606" opacity="0.55" transform="translate(5 6)"/>
        <circle cx="44" cy="36" r="16" fill="url(#brassCap)" stroke="#241607" stroke-width="1.4"/>
        <circle cx="44" cy="36" r="11" fill="#543812"/>
        <path d="M34,30 A12,12 0 0,1 51,26" fill="none" stroke="#fff3c7" stroke-width="1.8" opacity="0.75"/>

        <!-- 2.5D 象牙白/淡鹅黄鹅毛笔（点击时自动挥笔书写） -->
        <g class="prop-quill-body">
          <g transform="translate(12 16) rotate(-25 162 94)" opacity="0.52">
            <path d="M36,96 C95,52 178,42 252,78 C206,108 128,116 64,102 L36,96 Z" fill="#020505"/>
          </g>
          <g transform="rotate(-25 162 94)">
            <path d="M76,96 C122,116 196,114 248,84 C202,94 134,96 76,96 Z" fill="url(#ivoryPlumeBottom)"/>
            <path d="M68,94 C112,50 192,40 256,78 C210,92 138,96 68,94 Z" fill="url(#ivoryPlumeTop)"/>
            <path d="M84,86 C126,58 188,52 242,76" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.72"/>
            <path d="M126,64 L138,88 M168,56 L174,84 M206,60 L204,82" stroke="#99855e" stroke-width="2.4" stroke-linecap="round" opacity="0.65"/>
            <path d="M34,96 Q142,90 248,79" fill="none" stroke="url(#quillShaft)" stroke-width="5.2" stroke-linecap="round"/>
            <path d="M36,95 Q142,89 246,78" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.82"/>
            <polygon points="38,94 14,98 39,99" fill="url(#brassCap)"/>
            <polygon points="22,96.4 14,98 22,98.6" fill="#0d1416"/>
            <line x1="15" y1="98" x2="32" y2="96.5" stroke="#181208" stroke-width="1"/>
          </g>
        </g>

        <!-- 挥笔时的金绿墨迹流光特效 -->
        <g class="quill-ink-sparks" fill="none" stroke-linecap="round">
          <path class="quill-flourish" d="M26,158 Q56,136 88,154 T144,142" stroke="#ebd08a" stroke-width="2.8"/>
          <circle class="quill-spark" cx="38" cy="148" r="3.6" fill="#6bf2ba"/>
          <circle class="quill-spark" cx="78" cy="144" r="3" fill="#fff0bc"/>
          <circle class="quill-spark" cx="118" cy="152" r="2.8" fill="#6bf2ba"/>
          <circle class="quill-spark" cx="144" cy="142" r="4" fill="#ebd08a"/>
        </g>

        <!-- 立体浮雕融蜡火漆印（有未读手记时脉动发光） -->
        <circle class="wax-unread-halo" cx="202" cy="157" r="42" fill="none" stroke="#f5d98c" stroke-width="3.5"/>
        <path d="M168,158 C156,136 184,118 206,126 C228,120 250,144 236,170 C228,192 184,196 168,176 Z"
              fill="#030606" opacity="0.6" transform="translate(7 9)"/>
        <path d="M168,158 C156,136 184,118 206,126 C228,120 250,144 236,170 C228,192 184,196 168,176 Z"
              fill="url(#waxSeal3D)"/>
        <path d="M174,140 C184,128 204,125 220,132" fill="none" stroke="#ff9ea4" stroke-width="2.6" opacity="0.65" stroke-linecap="round"/>
        <circle cx="202" cy="157" r="23" fill="#6b0f18" stroke="#c93644" stroke-width="2.2"/>
        <circle cx="202" cy="157" r="19" fill="url(#waxSeal3D)"/>
        <path d="M193,148 C208,145 209,156 198,159 C188,162 195,170 211,166" fill="none" stroke="#f5c6c9" stroke-width="3" stroke-linecap="round" opacity="0.88"/>
      </svg>
      <span class="desk-prop-label">羽毛笔 · 里德尔手记</span>
    </button>

    <!-- 左下角：2.5D 深沉暗紫杉木魔杖（点击轻挥魔杖整理桌面，杖尖迸发翠金星芒） -->
    <button type="button" class="desk-prop prop-yew-wand" data-prop-action="tidy" aria-label="挥动魔杖整理桌面卡牌">
      <svg viewBox="0 0 440 132" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="yewCyl" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#8c5a3c"/>
            <stop offset="24%" stop-color="#59331d"/>
            <stop offset="68%" stop-color="#2e180c"/>
            <stop offset="100%" stop-color="#140904"/>
          </linearGradient>
          <linearGradient id="yewHandle" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#7a4c30"/>
            <stop offset="30%" stop-color="#472614"/>
            <stop offset="72%" stop-color="#241108"/>
            <stop offset="100%" stop-color="#0f0603"/>
          </linearGradient>
          <linearGradient id="wandGoldRing" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#fff0bc"/>
            <stop offset="45%" stop-color="#bf913a"/>
            <stop offset="100%" stop-color="#422a0b"/>
          </linearGradient>
          <radialGradient id="wandTipGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#d4ffe8" stop-opacity="0.92"/>
            <stop offset="42%" stop-color="#2fa36b" stop-opacity="0.46"/>
            <stop offset="100%" stop-color="#2fa36b" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <g class="prop-wand-body">
          <g transform="translate(8 22) rotate(-6.5 210 58)" opacity="0.62">
            <path d="M18,52 C38,44 76,48 106,53 L392,55 L392,62 L106,71 C76,77 38,81 18,73 C10,67 10,58 18,52 Z" fill="#020505"/>
          </g>

          <g transform="translate(0 8) rotate(-6.5 210 58)">
            <polygon points="96,51 392,54.5 392,60.5 96,70" fill="url(#yewCyl)"/>
            <line x1="102" y1="53.5" x2="388" y2="56" stroke="#c99672" stroke-width="1.3" opacity="0.55"/>
            <path d="M148,57 Q195,55 245,58 M265,61 Q310,60 355,58" fill="none" stroke="#170a04" stroke-width="1.3" opacity="0.72"/>

            <path d="M18,50 C34,42 62,46 82,50 C92,51 100,48 106,50 L106,71 C98,73 90,70 80,71 C60,75 34,79 18,71 C10,65 10,56 18,50 Z"
                  fill="url(#yewHandle)"/>
            <path d="M24,52 C42,48 64,51 86,52" fill="none" stroke="#b37f5b" stroke-width="1.6" opacity="0.52" stroke-linecap="round"/>
            <path d="M26,64 C44,68 66,66 84,65" fill="none" stroke="#0d0502" stroke-width="2.4" opacity="0.75" stroke-linecap="round"/>
            <path d="M52,48 C56,56 56,64 52,72" fill="none" stroke="#140903" stroke-width="2" opacity="0.65"/>

            <rect x="102" y="49" width="11" height="23" rx="3" fill="url(#wandGoldRing)"/>
            <line x1="105" y1="50" x2="105" y2="71" stroke="#fff4cc" stroke-width="1.3" opacity="0.7"/>
            <rect x="134" y="51" width="7" height="19" rx="2" fill="url(#wandGoldRing)"/>

            <circle cx="394" cy="57.5" r="15" fill="url(#wandTipGlow)"/>
            <circle cx="393" cy="57.5" r="2.6" fill="#e6fff2"/>
          </g>
        </g>

        <!-- 挥杖整理卡牌时的魔法星爆特效 -->
        <g class="wand-spell-burst" transform="translate(394 46)">
          <circle class="wand-shockwave" cx="0" cy="0" r="8" fill="none" stroke="#7ef5bd" stroke-width="2.6"/>
          <polygon class="wand-star-core" points="0,-24 4,-5 24,0 4,5 0,24 -4,5 -24,0 -4,-5" fill="#fff7d6"/>
          <circle class="wand-spark-dot s1" cx="-24" cy="-18" r="3.4" fill="#6bf2ba"/>
          <circle class="wand-spark-dot s2" cx="22" cy="-20" r="3.2" fill="#f7d87c"/>
          <circle class="wand-spark-dot s3" cx="28" cy="14" r="3.5" fill="#6bf2ba"/>
          <circle class="wand-spark-dot s4" cx="-18" cy="22" r="2.8" fill="#fff0bc"/>
          <circle class="wand-spark-dot s5" cx="4" cy="-32" r="2.4" fill="#d4ffe8"/>
        </g>
      </svg>
      <span class="desk-prop-label">紫杉木魔杖 · 整理桌面</span>
    </button>

    <!-- 右下角：2.5D 玻璃穹顶黄铜指南针（点击居中视角，指针急速回北并泛起金环） -->
    <button type="button" class="desk-prop prop-astrolabe" data-prop-action="center" aria-label="点击指南针居中书桌视角">
      <svg viewBox="0 0 216 216" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="watchBezel" cx="32%" cy="28%" r="72%">
            <stop offset="0%" stop-color="#fff0bd"/>
            <stop offset="25%" stop-color="#cfa24a"/>
            <stop offset="65%" stop-color="#6e4b19"/>
            <stop offset="100%" stop-color="#261706"/>
          </radialGradient>
          <radialGradient id="watchDial" cx="44%" cy="42%" r="64%">
            <stop offset="0%" stop-color="#1a3436"/>
            <stop offset="55%" stop-color="#0d1c1e"/>
            <stop offset="100%" stop-color="#050b0c"/>
          </radialGradient>
          <linearGradient id="glassDome" x1="15%" y1="10%" x2="70%" y2="75%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
            <stop offset="32%" stop-color="#c9f0f5" stop-opacity="0.10"/>
            <stop offset="55%" stop-color="#ffffff" stop-opacity="0"/>
            <stop offset="100%" stop-color="#2fa36b" stop-opacity="0.06"/>
          </linearGradient>
        </defs>

        <circle cx="116" cy="126" r="76" fill="#020505" opacity="0.64"/>
        <circle cx="106" cy="24" r="13" fill="none" stroke="url(#watchBezel)" stroke-width="6"/>
        <rect x="96" y="30" width="20" height="14" rx="3" fill="url(#watchBezel)" stroke="#241606" stroke-width="1.4"/>

        <circle cx="106" cy="114" r="74" fill="url(#watchBezel)"/>
        <circle cx="106" cy="114" r="65" fill="#1e1306"/>
        <circle cx="106" cy="114" r="62" fill="url(#watchDial)" stroke="#d9ae55" stroke-width="1.8"/>

        <circle cx="106" cy="114" r="52" fill="none" stroke="#cfa34e" stroke-width="1" stroke-dasharray="2 5" opacity="0.8"/>
        <circle cx="106" cy="114" r="36" fill="none" stroke="#cfa34e" stroke-width="1.2" opacity="0.45"/>
        <line x1="106" y1="56" x2="106" y2="68" stroke="#f5dfa0" stroke-width="2.6"/>
        <line x1="106" y1="160" x2="106" y2="172" stroke="#f5dfa0" stroke-width="2.6"/>
        <line x1="48" y1="114" x2="60" y2="114" stroke="#f5dfa0" stroke-width="2.6"/>
        <line x1="152" y1="114" x2="164" y2="114" stroke="#f5dfa0" stroke-width="2.6"/>
        <polygon points="106,74 114,106 146,114 114,122 106,154 98,122 66,114 98,106"
                 fill="#153230" stroke="#cfa34e" stroke-width="1.2" opacity="0.85"/>

        <!-- 3D 棱面双色立体指针（外层用于点击回北特效旋转，内层维持自然微幅摆动） -->
        <g class="prop-needle-spin-wrap">
          <g class="prop-needle-drift">
            <polygon points="109,68 115,117 109,164 103,117" fill="#020606" opacity="0.65"/>
            <polygon points="106,64 113,114 106,114" fill="#1a6b48"/>
            <polygon points="106,64 99,114 106,114" fill="#4ce09d"/>
            <polygon points="106,162 113,114 106,114" fill="#9c8a66"/>
            <polygon points="106,162 99,114 106,114" fill="#f5ecd6"/>
            <circle cx="106" cy="114" r="7.5" fill="url(#watchBezel)" stroke="#1b1105" stroke-width="1.4"/>
            <circle cx="104" cy="112" r="2.2" fill="#fff8de" opacity="0.85"/>
          </g>
        </g>

        <!-- 点击居中时在表盘泛起的校准金环 -->
        <circle class="compass-pulse-ring" cx="106" cy="114" r="30" fill="none" stroke="#f7df99" stroke-width="3"/>

        <circle cx="106" cy="114" r="61" fill="url(#glassDome)"/>
        <path d="M62,92 A52,52 0 0,1 124,64 C102,74 80,86 62,92 Z" fill="#ffffff" opacity="0.22"/>
        <path d="M52,102 A56,56 0 0,1 136,64" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.32" stroke-linecap="round"/>
      </svg>
      <span class="desk-prop-label">黄铜指南针 · 居中视角</span>
    </button>
  `;
}

/**
 * 标题页专属纹章：盘蛇日记本 × 1942 暗金弯月
 */
export function getTitleCrestSvg() {
  return `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <circle cx="60" cy="60" r="54" fill="#0c191c" stroke="#cfa34e" stroke-width="1.6"/>
      <circle cx="60" cy="60" r="47" fill="none" stroke="#2fa36b" stroke-width="1" stroke-dasharray="4 4" opacity="0.72"/>
      <path d="M77,25 A34,34 0 1,0 77,95 A26,26 0 1,1 77,25 Z" fill="#cfa34e" opacity="0.22"/>
      <rect x="37" y="29" width="44" height="58" rx="3" fill="#131c20" stroke="#e3ded2" stroke-width="2"/>
      <rect x="37" y="29" width="9" height="58" fill="#080d0f"/>
      <polygon points="71,29 81,29 81,39" fill="#cfa34e"/>
      <polygon points="71,87 81,87 81,77" fill="#cfa34e"/>
      <path d="M27,76 C24,58 40,56 58,58 C78,60 92,50 86,36 C81,26 66,28 62,38"
            fill="none" stroke="#2fa36b" stroke-width="6.5" stroke-linecap="round"/>
      <polygon points="56,36 67,31 66,43 58,42" fill="#2fa36b" stroke="#e3ded2" stroke-width="1"/>
      <circle cx="61" cy="36.5" r="1.4" fill="#e0525d"/>
      <polygon points="60,10 62,16 68,18 62,20 60,26 58,20 52,18 58,16" fill="#ebd08a"/>
    </svg>
  `;
}

/**
 * 动词行动槽（Verb Station）实机风格木刻方砖板（100×100）
 * 严格遵循《密教模拟器》：明亮高饱和纯色底板 + 粗黑版画矢量图标 + 放射刻痕
 */
export function getVerbSvg(artId) {
  const scenes = {
    // 研习：古金黄底板 + 放射古籍与鹅毛笔
    verb_study: `
      <rect width="100" height="100" fill="#e8c338"/>
      <!-- 顶部放射光线 -->
      <line x1="50" y1="8" x2="50" y2="18" stroke="#0c0f11" stroke-width="3.4"/>
      <line x1="28" y1="14" x2="34" y2="23" stroke="#0c0f11" stroke-width="3.2"/>
      <line x1="72" y1="14" x2="66" y2="23" stroke="#0c0f11" stroke-width="3.2"/>
      <line x1="15" y1="28" x2="24" y2="33" stroke="#0c0f11" stroke-width="2.8"/>
      <line x1="85" y1="28" x2="76" y2="33" stroke="#0c0f11" stroke-width="2.8"/>
      <!-- 摊开的厚重典籍 -->
      <path d="M14,76 L48,68 L48,34 L14,42 Z" fill="#0c0f11"/>
      <path d="M86,76 L52,68 L52,34 L86,42 Z" fill="none" stroke="#0c0f11" stroke-width="4.5" stroke-linejoin="miter"/>
      <line x1="58" y1="45" x2="79" y2="50" stroke="#0c0f11" stroke-width="3"/>
      <line x1="58" y1="54" x2="77" y2="58" stroke="#0c0f11" stroke-width="3"/>
      <line x1="58" y1="62" x2="73" y2="65" stroke="#0c0f11" stroke-width="2.6"/>
      <!-- 中央光羽笔 -->
      <path d="M22,52 L41,47 M22,60 L39,56" stroke="#e8c338" stroke-width="2.5"/>
      <polygon points="48,25 52,25 51,78 49,78" fill="#0c0f11"/>
      <rect x="12" y="81" width="76" height="4.5" fill="#0c0f11"/>
    `,
    // 周旋：珊瑚玫瑰粉底板 + 双面假面与红酒高脚杯
    verb_converse: `
      <rect width="100" height="100" fill="#e26e73"/>
      <!-- 放射短刻痕（呼应密教 Talk 图标语言） -->
      <line x1="16" y1="16" x2="24" y2="22" stroke="#0c0f11" stroke-width="3"/>
      <line x1="84" y1="16" x2="76" y2="22" stroke="#0c0f11" stroke-width="3"/>
      <line x1="12" y1="48" x2="21" y2="48" stroke="#0c0f11" stroke-width="3"/>
      <line x1="88" y1="48" x2="79" y2="48" stroke="#0c0f11" stroke-width="3"/>
      <!-- 粗黑剧场假面 -->
      <path d="M25,24 L75,24 L70,58 C68,74 50,84 50,84 C50,84 32,74 30,58 Z" fill="#0c0f11"/>
      <!-- 左半反白假面雕刻 -->
      <path d="M50,29 L69,29 L65,57 C64,69 50,78 50,78 Z" fill="#e26e73"/>
      <polygon points="34,42 46,45 36,50" fill="#e26e73"/>
      <polygon points="65,42 53,45 63,50" fill="#0c0f11"/>
      <path d="M39,63 Q50,70 61,62" fill="none" stroke="#e26e73" stroke-width="3.2"/>
      <path d="M50,66 Q56,66 61,62" fill="none" stroke="#0c0f11" stroke-width="3.2"/>
    `,
    // 夜游：神秘亮紫底板 + 哥特尖拱与手提夜灯
    verb_explore: `
      <rect width="100" height="100" fill="#9942d6"/>
      <!-- 哥特尖拱剪影 -->
      <path d="M18,90 L18,44 C18,22 50,10 50,10 C50,10 82,22 82,44 L82,90"
            fill="none" stroke="#0c0f11" stroke-width="5.5"/>
      <line x1="10" y1="90" x2="90" y2="90" stroke="#0c0f11" stroke-width="4.5"/>
      <!-- 悬垂黑铁提灯 -->
      <line x1="50" y1="12" x2="50" y2="34" stroke="#0c0f11" stroke-width="3.8"/>
      <polygon points="38,34 62,34 66,68 34,68" fill="#0c0f11"/>
      <polygon points="44,41 56,41 58,61 42,61" fill="#9942d6"/>
      <polygon points="50,44 54,53 50,59 46,53" fill="#0c0f11"/>
      <!-- 灯辉刻线 -->
      <line x1="24" y1="52" x2="31" y2="52" stroke="#0c0f11" stroke-width="3"/>
      <line x1="69" y1="52" x2="76" y2="52" stroke="#0c0f11" stroke-width="3"/>
      <line x1="50" y1="73" x2="50" y2="83" stroke="#0c0f11" stroke-width="3.2"/>
    `,
    // 秘仪：猩红底板 + 裂魂菱形与盘蛇法阵
    verb_ritual: `
      <rect width="100" height="100" fill="#ca3a46"/>
      <circle cx="50" cy="50" r="37" fill="none" stroke="#0c0f11" stroke-width="4.2"/>
      <polygon points="50,14 82,69 18,69" fill="none" stroke="#0c0f11" stroke-width="3.6"/>
      <polygon points="50,86 18,31 82,31" fill="none" stroke="#0c0f11" stroke-width="3.2"/>
      <polygon points="50,30 62,50 50,70 38,50" fill="#0c0f11"/>
      <polyline points="52,29 47,48 54,53 48,71" fill="none" stroke="#ca3a46" stroke-width="3.5"/>
    `,
    // 学期时钟：焦橙底板 + 经典木刻沙漏（致敬密教 Time Passes）
    verb_term: `
      <rect width="100" height="100" fill="#d16c27"/>
      <rect x="22" y="13" width="56" height="7" fill="#0c0f11"/>
      <rect x="22" y="80" width="56" height="7" fill="#0c0f11"/>
      <polygon points="28,20 72,20 50,50" fill="none" stroke="#0c0f11" stroke-width="4.5" stroke-linejoin="miter"/>
      <polygon points="28,80 72,80 50,50" fill="none" stroke="#0c0f11" stroke-width="4.5" stroke-linejoin="miter"/>
      <polygon points="37,26 63,26 50,43" fill="#0c0f11"/>
      <polygon points="34,76 66,76 50,58" fill="#0c0f11"/>
      <line x1="50" y1="48" x2="50" y2="62" stroke="#0c0f11" stroke-width="3.2" stroke-dasharray="3 3"/>
    `,
    // 邓布利多的凝视：电光青蓝底板 + 半月形眼镜与冷峻凝视
    verb_watch: `
      <rect width="100" height="100" fill="#3da8cc"/>
      <!-- 放射透视射线 -->
      <line x1="50" y1="10" x2="50" y2="24" stroke="#0c0f11" stroke-width="3.5"/>
      <line x1="25" y1="16" x2="33" y2="27" stroke="#0c0f11" stroke-width="3.2"/>
      <line x1="75" y1="16" x2="67" y2="27" stroke="#0c0f11" stroke-width="3.2"/>
      <line x1="50" y1="76" x2="50" y2="90" stroke="#0c0f11" stroke-width="3.5"/>
      <!-- 半月形眼镜粗黑剪影 -->
      <path d="M12,44 L45,44 A16.5,16.5 0 0,1 12,44 Z" fill="#0c0f11"/>
      <path d="M55,44 L88,44 A16.5,16.5 0 0,1 55,44 Z" fill="#0c0f11"/>
      <path d="M44,44 Q50,36 56,44" fill="none" stroke="#0c0f11" stroke-width="4.2"/>
      <!-- 镜片内凌厉瞳仁 -->
      <circle cx="28.5" cy="51" r="4.6" fill="#3da8cc"/>
      <circle cx="71.5" cy="51" r="4.6" fill="#3da8cc"/>
      <circle cx="28.5" cy="51" r="2" fill="#0c0f11"/>
      <circle cx="71.5" cy="51" r="2" fill="#0c0f11"/>
    `,
  };

  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${scenes[artId] || scenes.verb_study}</svg>`;
}

/**
 * 其余卡牌：严格对照《密教模拟器》实机图鉴（鲜明纯色底 + 精细浅白/黑线神秘学纹章、剪纸风器物与套色地点）
 */
export function getCardSvg(artId) {
  const medallion = (bg, glow, innerPath, ringColor = '#f4efe2') => `
    <defs>
      <radialGradient id="g_${artId}" cx="50%" cy="50%" r="54%">
        <stop offset="0%" stop-color="${glow}" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="${bg}" stop-opacity="1"/>
      </radialGradient>
    </defs>
    <rect width="120" height="120" fill="url(#g_${artId})"/>
    <circle cx="60" cy="60" r="46" fill="none" stroke="${ringColor}" stroke-width="1.3" opacity="0.82"/>
    <circle cx="60" cy="60" r="41" fill="none" stroke="${ringColor}" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.7"/>
    <circle cx="60" cy="60" r="29" fill="none" stroke="${ringColor}" stroke-width="1.1" opacity="0.55"/>
    <circle cx="60" cy="14" r="2.2" fill="${ringColor}"/>
    <circle cx="60" cy="106" r="2.2" fill="${ringColor}"/>
    <circle cx="14" cy="60" r="2.2" fill="${ringColor}"/>
    <circle cx="106" cy="60" r="2.2" fill="${ringColor}"/>
    ${innerPath}
  `;

  const art = {
    // 特质：敏锐心智（致敬密教 Reason：亮天青底 + 粗黑双环几何目与折光剪纸）
    sharp_mind: `
      <rect width="120" height="120" fill="#4cb5d4"/>
      <polygon points="0,120 120,76 120,120" fill="#2e8aa8"/>
      <polygon points="60,16 102,60 60,104 18,60" fill="#0d1317"/>
      <polygon points="60,26 90,60 60,94 30,60" fill="#ece6d8"/>
      <polygon points="60,26 90,60 60,94" fill="#a8bcc4"/>
      <circle cx="60" cy="60" r="14" fill="#0d1317"/>
      <polygon points="60,49 65,60 60,71 55,60" fill="#4cb5d4"/>
      <line x1="60" y1="6" x2="60" y2="14" stroke="#0d1317" stroke-width="2.5"/>
      <line x1="60" y1="106" x2="60" y2="114" stroke="#0d1317" stroke-width="2.5"/>
      <line x1="6" y1="60" x2="14" y2="60" stroke="#0d1317" stroke-width="2.5"/>
      <line x1="106" y1="60" x2="114" y2="60" stroke="#0d1317" stroke-width="2.5"/>
    `,
    // 特质：蛇佬腔低语（致敬密教 Way: The Wood / Moth 亮翡翠纯色底 + 神秘剪纸盘蛇）
    parseltongue: medallion(
      '#17875c',
      '#39d193',
      `
        <path d="M36,84 C32,64 52,66 60,56 C70,44 64,28 84,32" fill="none" stroke="#0b1511" stroke-width="9" stroke-linecap="round"/>
        <path d="M36,84 C32,64 52,66 60,56 C70,44 64,28 84,32" fill="none" stroke="#f0ebe0" stroke-width="2" stroke-dasharray="5 5"/>
        <polygon points="78,24 94,32 79,40" fill="#0b1511"/>
        <circle cx="84" cy="31" r="1.8" fill="#f0ebe0"/>
        <path d="M93,32 L101,28 M93,32 L101,36" stroke="#f0ebe0" stroke-width="1.6"/>
        <path d="M26,48 Q38,42 46,48 M26,56 Q36,51 43,56" fill="none" stroke="#f0ebe0" stroke-width="1.5"/>
      `
    ),
    // 器物：斯莱特林级长徽章（致敬密教 Wildering Mirror / Dappled Mask：复古羊皮纸底 + 粗黑银绿剪纸盾徽）
    prefect_badge: `
      <rect width="120" height="120" fill="#d9d1be"/>
      <polygon points="0,0 120,0 120,42 0,68" fill="#c7beaa"/>
      <path d="M30,16 L90,16 L90,62 C90,88 60,104 60,104 C60,104 30,88 30,62 Z" fill="#0e1614"/>
      <path d="M36,22 L84,22 L84,60 C84,81 60,96 60,96 C60,96 36,81 36,60 Z" fill="#1b7853"/>
      <path d="M60,22 L84,22 L84,60 C84,81 60,96 60,96 Z" fill="#104f36"/>
      <text x="60" y="72" text-anchor="middle" fill="#f2ece0" font-family="Georgia, serif" font-size="44" font-weight="700">P</text>
      <circle cx="20" cy="24" r="2" fill="#0e1614"/>
      <circle cx="100" cy="96" r="2" fill="#0e1614"/>
    `,
    // 契机：鼻涕虫请柬（致敬密教 The Flayed Tantra / Vital Pigment：珊瑚红底 + 剪纸倾斜请柬与蜡封）
    slug_invitation: `
      <rect width="120" height="120" fill="#de5d62"/>
      <polygon points="0,120 120,64 120,120" fill="#b84247"/>
      <g transform="rotate(-7 60 60)">
        <rect x="16" y="28" width="88" height="62" fill="#efe9db" stroke="#0d1113" stroke-width="3.5"/>
        <polygon points="16,28 60,64 104,28" fill="#d6cebc" stroke="#0d1113" stroke-width="2.5"/>
        <circle cx="60" cy="62" r="13" fill="#0d1113"/>
        <circle cx="60" cy="62" r="9.5" fill="#e6b22e"/>
        <text x="60" y="67" text-anchor="middle" fill="#0d1113" font-family="Georgia, serif" font-size="13" font-weight="700">S</text>
      </g>
    `,
    // 契机：O.W.L.s 备考课表（致敬密教 Scholar 卡：明亮赭黄底 + 简练黑线圆环与鹅毛卷轴）
    owls_schedule: `
      <rect width="120" height="120" fill="#e6c335"/>
      <circle cx="42" cy="40" r="21" fill="none" stroke="#0d1113" stroke-width="2.6"/>
      <circle cx="78" cy="40" r="21" fill="none" stroke="#0d1113" stroke-width="2.6"/>
      <circle cx="42" cy="40" r="4" fill="#0d1113"/>
      <circle cx="78" cy="40" r="4" fill="#0d1113"/>
      <rect x="24" y="68" width="72" height="34" fill="#f0eadb" stroke="#0d1113" stroke-width="3"/>
      <line x1="34" y1="80" x2="86" y2="80" stroke="#0d1113" stroke-width="2.5"/>
      <line x1="34" y1="90" x2="72" y2="90" stroke="#0d1113" stroke-width="2.5"/>
    `,
    // 秘识 I：精炼课堂笔记（致敬密教 A Sexton's Secret：钢青灰蓝纯色底 + 精细白线神秘学印章）
    class_notes: medallion(
      '#587787',
      '#84a9bc',
      `
        <rect x="37" y="38" width="46" height="44" fill="none" stroke="#f4efe2" stroke-width="2"/>
        <line x1="60" y1="38" x2="60" y2="82" stroke="#f4efe2" stroke-width="2"/>
        <line x1="43" y1="50" x2="54" y2="50" stroke="#f4efe2" stroke-width="1.6"/>
        <line x1="43" y1="59" x2="54" y2="59" stroke="#f4efe2" stroke-width="1.6"/>
        <line x1="43" y1="68" x2="52" y2="68" stroke="#f4efe2" stroke-width="1.6"/>
        <polygon points="71,48 79,68 63,68" fill="none" stroke="#f4efe2" stroke-width="1.8"/>
      `
    ),
    // 时势：模范生声望（致敬密教 A Watchman's Secret：耀眼明金底 + 白线双桂冠星芒）
    model_reputation: medallion(
      '#d9a31e',
      '#f7d65c',
      `
        <polygon points="60,26 67,52 94,60 67,68 60,94 53,68 26,60 53,52" fill="#f7f2e4"/>
        <circle cx="60" cy="60" r="8" fill="#d9a31e"/>
      `
    ),
    // 秘识 II：深邃魔咒心得（致敬密教 A Locksmith's Secret：鲜明幽紫底 + 精致白线交错六芒与钥孔）
    deep_spellcraft: medallion(
      '#8b3ec2',
      '#c37cf5',
      `
        <polygon points="60,24 91,78 29,78" fill="none" stroke="#f5f0e6" stroke-width="2.2"/>
        <polygon points="60,96 91,42 29,42" fill="none" stroke="#f5f0e6" stroke-width="1.6"/>
        <circle cx="60" cy="56" r="6" fill="#f5f0e6"/>
        <polygon points="57,60 63,60 65,73 55,73" fill="#f5f0e6"/>
      `
    ),
    // 秘识 II：禁书残页（致敬密教 A Smith's Secret：焦橙朱砂底 + 粗白线铁链锁书印）
    forbidden_scroll: medallion(
      '#d95a29',
      '#f58b56',
      `
        <rect x="40" y="34" width="40" height="52" fill="none" stroke="#f7f1e3" stroke-width="2.3"/>
        <line x1="30" y1="42" x2="90" y2="78" stroke="#f7f1e3" stroke-width="2.4" stroke-dasharray="5 3"/>
        <line x1="30" y1="78" x2="90" y2="42" stroke="#f7f1e3" stroke-width="2.4" stroke-dasharray="5 3"/>
        <circle cx="60" cy="60" r="6.5" fill="#f7f1e3"/>
      `
    ),
    // 秘识 III：禁忌灵魂注疏（致敬密教 A Red Secret：正猩红底 + 白线双生裂魂印章）
    soul_treatise: medallion(
      '#c93040',
      '#f26170',
      `
        <polygon points="60,24 84,60 60,96 36,60" fill="none" stroke="#f7f1e3" stroke-width="2.4"/>
        <polyline points="62,24 54,55 66,64 57,96" fill="none" stroke="#f7f1e3" stroke-width="3"/>
        <circle cx="46" cy="60" r="4" fill="#f7f1e3"/>
        <circle cx="74" cy="60" r="4" fill="#f7f1e3"/>
      `
    ),
    // 秘识 IV：魂器密语（致敬密教最高阶秘识：暗洋红/深血红底 + 裂魂与七星环）
    horcrux_hint: medallion(
      '#6b132b',
      '#c92a54',
      `
        <polygon points="60,26 78,60 60,94 42,60" fill="#f7f0e2"/>
        <polyline points="61,24 55,54 66,63 58,96" fill="none" stroke="#6b132b" stroke-width="4.2"/>
        <circle cx="30" cy="34" r="2.5" fill="#f7d65c"/>
        <circle cx="90" cy="34" r="2.5" fill="#f7d65c"/>
        <circle cx="24" cy="60" r="2.5" fill="#f7d65c"/>
        <circle cx="96" cy="60" r="2.5" fill="#f7d65c"/>
        <circle cx="30" cy="86" r="2.5" fill="#f7d65c"/>
        <circle cx="90" cy="86" r="2.5" fill="#f7d65c"/>
      `
    ),
    // 地点：古老家谱档案（致敬密教 Morland's Shop / 羊皮挂毯套色剪纸）
    lineage_archive: `
      <rect width="120" height="120" fill="#215242"/>
      <rect x="0" y="0" width="120" height="32" fill="#0d241d"/>
      <line x1="60" y1="22" x2="60" y2="96" stroke="#ece5d5" stroke-width="3.5"/>
      <line x1="28" y1="54" x2="92" y2="54" stroke="#ece5d5" stroke-width="3.5"/>
      <line x1="28" y1="54" x2="28" y2="92" stroke="#ece5d5" stroke-width="3"/>
      <line x1="92" y1="54" x2="92" y2="92" stroke="#ece5d5" stroke-width="3"/>
      <circle cx="60" cy="24" r="10" fill="#e6b22e" stroke="#0c1112" stroke-width="2.5"/>
      <circle cx="28" cy="92" r="9" fill="#ece5d5" stroke="#0c1112" stroke-width="2.5"/>
      <circle cx="92" cy="92" r="9" fill="#d9454f" stroke="#0c1112" stroke-width="2.5"/>
      <line x1="82" y1="82" x2="102" y2="102" stroke="#0c1112" stroke-width="3.5"/>
    `,
    // 身世：姓氏的污点（致敬密教 A Knife's Secret / 荒凉石碑剪纸）
    riddle_doubt: `
      <rect width="120" height="120" fill="#63707a"/>
      <polygon points="0,84 120,70 120,120 0,120" fill="#14191e"/>
      <path d="M32,102 L32,44 C32,20 88,20 88,44 L88,102 Z" fill="#0c1014"/>
      <path d="M60,24 C77,24 86,33 86,44 L86,102 L60,102 Z" fill="#2d3740"/>
      <polyline points="60,22 53,54 66,68 56,104" fill="none" stroke="#ece5d5" stroke-width="3.5"/>
      <circle cx="22" cy="24" r="10" fill="#ece5d5"/>
    `,
    // 密室回响：继承人的回响（致敬密教 Empty Mithraeum：深翠青套色石雕巨蛇剪影）
    heir_rumor: `
      <rect width="120" height="120" fill="#0d2a2b"/>
      <polygon points="60,8 106,120 14,120" fill="#18605e"/>
      <polygon points="60,8 106,120 60,120" fill="#0f4142"/>
      <path d="M34,120 L40,42 L60,24 L80,42 L86,120 Z" fill="#081214"/>
      <polygon points="43,58 55,63 44,68" fill="#5bf0b3"/>
      <polygon points="77,58 65,63 76,68" fill="#5bf0b3"/>
      <path d="M46,88 L60,98 L74,88" fill="none" stroke="#5bf0b3" stroke-width="3"/>
    `,
    // 危机：一丝疑云（致敬密教 Dread / Mystique：灼橙红底 + 巨大黑白剪纸监视之眼）
    suspicion_card: `
      <rect width="120" height="120" fill="#de702c"/>
      <polygon points="0,60 120,10 120,110" fill="#0d1216"/>
      <path d="M16,60 C34,32 86,32 104,60 C86,88 34,88 16,60 Z" fill="#f0eadb" stroke="#0d1216" stroke-width="4"/>
      <circle cx="60" cy="60" r="17" fill="#3da8cc" stroke="#0d1216" stroke-width="3.5"/>
      <circle cx="60" cy="60" r="7.5" fill="#0d1216"/>
    `,
  };

  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">${art[artId] || art.sharp_mind}</svg>`;
}
