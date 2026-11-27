/* =========================================================
   ملف المشاهد – scenes.js
   رسومات SVG مسطحة لكل تخصص، مقسومة إلى طبقات.
   كل طبقة تتحرك بسرعة مختلفة عند السكرول (Parallax).
   إذا وضعتِ رسمة جاهزة في assets/scenes سيستخدمها الموقع بدل الرسمة الوسطى.
   ========================================================= */

const SCENES = (function () {
  "use strict";

  /* ---------- أشكال مساعدة ---------- */

  // ترس بعدد أسنان محدد (للهندسة)
  function gear(cx, cy, r, teeth, fill, cls) {
    const pts = [];
    const inner = r * 0.78;
    for (let i = 0; i < teeth * 2; i++) {
      const rad = i % 2 === 0 ? r : inner;
      const a1 = (Math.PI * i) / teeth - Math.PI / teeth / 2.4;
      const a2 = (Math.PI * i) / teeth + Math.PI / teeth / 2.4;
      pts.push(`${(cx + rad * Math.cos(a1)).toFixed(1)},${(cy + rad * Math.sin(a1)).toFixed(1)}`);
      pts.push(`${(cx + rad * Math.cos(a2)).toFixed(1)},${(cy + rad * Math.sin(a2)).toFixed(1)}`);
    }
    return `<g class="${cls || ""}" style="transform-origin:${cx}px ${cy}px">
      <polygon points="${pts.join(" ")}" fill="${fill}"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.32}" fill="#F6F4FF"/></g>`;
  }

  // ورقة شجر (للمقدمة)
  const leaf = (x, y, s, rot, fill) =>
    `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0,0 C25,-38 80,-40 110,0 C80,38 25,38 0,0Z" fill="${fill}"/>`;

  // نجمة لامعة صغيرة
  const sparkle = (x, y, s, fill) =>
    `<path class="twinkle-svg" transform="translate(${x} ${y}) scale(${s})" d="M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3Z" fill="${fill}"/>`;

  // نوافذ مبنى
  function windows(x, y, w, h, color) {
    let out = "";
    for (let yy = y + 12; yy < y + h - 16; yy += 26) {
      for (let xx = x + 10; xx < x + w - 14; xx += 22) {
        out += `<rect x="${xx}" y="${yy}" width="11" height="14" rx="2" fill="${color}"/>`;
      }
    }
    return out;
  }

  /* ---------- طبقات الخلفية المشتركة ----------
     نفس أسلوب مشهد الرئيسية: الجبال البعيدة (صورة) + تلال خضراء بلون التلال في الصور،
     حتى تبدو كل الأقسام جزءًا من نفس الطبيعة. */

  // التلال الخضراء (عرض 1200 × 400): تلّة خلفية فاتحة وتلّة أمامية أغمق، وتتلاشى في الأسفل
  function hills(id) {
    return `<svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <defs>
        <linearGradient id="hb-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93AB5E"/><stop offset="1" stop-color="#7A964C"/></linearGradient>
        <linearGradient id="hf-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6F8E42"/><stop offset="1" stop-color="#5A7734"/></linearGradient>
        <linearGradient id="hs-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6F4FF" stop-opacity="0"/><stop offset="1" stop-color="#F6F4FF"/></linearGradient>
      </defs>
      <path fill="url(#hb-${id})" d="M0,110 C170,40 350,95 520,72 C700,48 860,122 1020,82 C1110,60 1160,70 1200,80 V400 H0Z"/>
      <path fill="#7B5D9E" opacity=".18" d="M0,150 C240,100 420,170 640,140 C860,112 1000,180 1200,140 V400 H0Z"/>
      <path fill="url(#hf-${id})" d="M0,190 C220,130 420,192 640,162 C860,132 1000,202 1200,162 V400 H0Z"/>
      <rect x="0" y="250" width="1200" height="150" fill="url(#hs-${id})"/>
    </svg>`;
  }

  // المقدمة: أوراق خضراء صغيرة في الزوايا وتلاشٍ إلى لون الخلفية
  function fore(id, f) {
    return `<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g opacity=".9">
        ${leaf(-20, 770, 1.4, -60, "#6E9B4A")}${leaf(10, 795, 1.1, -30, "#8DAA5E")}${leaf(40, 805, 1, -80, "#4F7536")}
        ${leaf(1220, 770, 1.4, -120, "#6E9B4A")}${leaf(1190, 800, 1.1, -150, "#8DAA5E")}${leaf(1160, 810, .9, -100, "#4F7536")}
      </g>
    </svg>`;
  }

  /* ---------- رسومات التخصصات (عرض 600 × 500) ----------
     back: العناصر الكبيرة الخلفية | front: عناصر صغيرة عائمة أمامها */
  const ART = {
    IT: (f) => ({
      back: `
        <rect x="60" y="170" width="76" height="230" rx="10" fill="#7E66E6"/>
        ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="72" y="${190 + i * 34}" width="52" height="20" rx="4" fill="#EEEAFE"/><circle class="blink" style="animation-delay:${i * .3}s" cx="114" cy="${200 + i * 34}" r="4" fill="${i % 2 ? "#5CCBA6" : f.color}"/>`).join("")}
        <rect x="160" y="80" width="320" height="215" rx="18" fill="#6C4FE0"/>
        <rect x="174" y="94" width="292" height="187" rx="10" fill="#F6F4FF"/>
        <g class="code-lines">
          <rect x="194" y="116" width="90" height="12" rx="6" fill="${f.color}"/><rect x="294" y="116" width="60" height="12" rx="6" fill="#F29BBE"/>
          <rect x="214" y="142" width="140" height="12" rx="6" fill="#A99BF0"/><rect x="364" y="142" width="50" height="12" rx="6" fill="#A99BEF"/>
          <rect x="214" y="168" width="70" height="12" rx="6" fill="#5CCBA6"/><rect x="294" y="168" width="110" height="12" rx="6" fill="#A99BF0"/>
          <rect x="194" y="194" width="120" height="12" rx="6" fill="${f.color}"/>
          <rect x="214" y="220" width="160" height="12" rx="6" fill="#E4DEFA"/>
          <rect class="caret" x="384" y="218" width="6" height="16" rx="2" fill="#2A2346"/>
        </g>
        <rect x="295" y="295" width="50" height="55" fill="#5638C9"/>
        <rect x="245" y="345" width="150" height="14" rx="7" fill="#6C4FE0"/>
        <rect x="20" y="400" width="560" height="16" rx="8" fill="#A99BF0"/>`,
      front: `
        <g class="float-a"><path d="M455,92 a32,32 0 0 1 62,-8 a26,26 0 0 1 20,48 h-80 a22,22 0 0 1 -2,-40z" fill="#fff" stroke="#E4DEFA" stroke-width="3"/>
          <path d="M478,118 q20,-16 40,0 M486,127 q12,-9 24,0" stroke="${f.ink}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="498" cy="135" r="4" fill="${f.ink}"/></g>
        <g class="float-b"><path d="M400,330 h150 l14,62 h-178z" fill="#5638C9"/><rect x="410" y="338" width="130" height="44" rx="4" fill="#EEEAFE"/>
          <rect x="420" y="348" width="60" height="8" rx="4" fill="${f.color}"/><rect x="420" y="362" width="90" height="8" rx="4" fill="#A99BEF"/>
          <rect x="376" y="390" width="198" height="10" rx="5" fill="#6C4FE0"/></g>
        <g class="float-c" font-family="monospace" font-weight="700" fill="${f.ink}" opacity=".55"><text x="40" y="110" font-size="34">1</text><text x="100" y="60" font-size="26">0</text><text x="540" y="250" font-size="28">1</text></g>
        ${sparkle(150, 40, 1.2, "#A99BF0")}${sparkle(560, 180, 1, f.color)}`
    }),

    BUS: (f) => ({
      back: `
        <rect x="60" y="150" width="80" height="250" rx="6" fill="#6A55D6"/>${windows(60, 150, 80, 250, "#EEEAFE")}
        <rect x="146" y="90" width="90" height="310" rx="6" fill="#6C4FE0"/>${windows(146, 90, 90, 310, "#FFF3C9")}
        <rect x="242" y="200" width="70" height="200" rx="6" fill="#8F7BEA"/>${windows(242, 200, 70, 200, "#EEEAFE")}
        <g class="bars">
          <rect class="bar" x="350" y="300" width="40" height="100" rx="8" fill="${f.color}" style="--h:100"/>
          <rect class="bar" x="405" y="250" width="40" height="150" rx="8" fill="#A99BF0" style="--h:150"/>
          <rect class="bar" x="460" y="200" width="40" height="200" rx="8" fill="${f.color}" style="--h:200"/>
          <rect class="bar" x="515" y="140" width="40" height="260" rx="8" fill="#6C4FE0" style="--h:260"/>
        </g>
        <polyline points="360,250 425,215 480,170 545,95" fill="none" stroke="${f.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M545,95 l-24,4 l16,18z" fill="${f.ink}"/>
        <rect x="20" y="400" width="560" height="16" rx="8" fill="#A99BF0"/>`,
      front: `
        <g class="float-b"><rect x="70" y="330" width="120" height="80" rx="12" fill="${f.ink}"/><rect x="108" y="312" width="44" height="24" rx="8" fill="none" stroke="${f.ink}" stroke-width="8"/>
          <rect x="70" y="358" width="120" height="8" fill="#176F76"/><rect x="120" y="352" width="20" height="20" rx="4" fill="#FFF3C9"/></g>
        <g class="float-a"><circle cx="510" cy="80" r="40" fill="#fff" stroke="#E4DEFA" stroke-width="3"/><path d="M510,80 V40 A40,40 0 0 1 548,92 Z" fill="${f.color}"/><path d="M510,80 L548,92 A40,40 0 0 1 490,115 Z" fill="#A99BEF"/></g>
        <g class="float-c">${[0, 1, 2, 3].map((i) => `<ellipse cx="470" cy="${395 - i * 12}" rx="30" ry="9" fill="#FFD66B" stroke="#E0A92E" stroke-width="2"/>`).join("")}
          ${[0, 1, 2].map((i) => `<ellipse cx="530" cy="${395 - i * 12}" rx="30" ry="9" fill="#FFD66B" stroke="#E0A92E" stroke-width="2"/>`).join("")}</g>
        ${sparkle(330, 60, 1.2, f.color)}${sparkle(40, 120, 1, "#A99BF0")}`
    }),

    CARE: (f) => ({
      back: `
        <circle cx="80" cy="290" r="60" fill="#5CCBA6" opacity=".7"/><rect x="74" y="320" width="12" height="80" fill="#8a6a50" opacity=".6"/>
        <rect x="170" y="140" width="270" height="260" rx="10" fill="#fff" stroke="#E4DEFA" stroke-width="4"/>
        <rect x="170" y="140" width="270" height="40" rx="10" fill="${f.color}"/>
        <circle cx="305" cy="232" r="40" fill="${f.soft}"/><path d="M293,204 h24 v16 h16 v24 h-16 v16 h-24 v-16 h-16 v-24 h16z" fill="${f.ink}"/>
        ${[0, 1, 2].map((i) => `<rect x="${195 + i * 80}" y="290" width="44" height="34" rx="6" fill="#EEEAFE"/>`).join("")}
        <rect x="282" y="340" width="46" height="60" rx="6" fill="#A99BF0"/>
        <rect x="20" y="400" width="560" height="16" rx="8" fill="#A99BF0"/>`,
      front: `
        <g class="float-a heartbeat"><path d="M500,130 C470,105 450,80 470,60 C485,45 500,55 500,70 C500,55 515,45 530,60 C550,80 530,105 500,130Z" fill="${f.color}"/></g>
        <g class="float-b" font-family="Cairo, sans-serif" font-weight="800" font-size="30" text-anchor="middle">
          <rect x="60" y="340" width="56" height="56" rx="8" fill="#5B8DEF"/><text x="88" y="380" fill="#fff">أ</text>
          <rect x="120" y="340" width="56" height="56" rx="8" fill="#A99BEF"/><text x="148" y="380" fill="#fff">ب</text>
          <rect x="90" y="282" width="56" height="56" rx="8" fill="${f.color}"/><text x="118" y="322" fill="#fff">ت</text></g>
        <g class="float-c"><path d="M450,300 q0,60 40,60 q40,0 40,-60" fill="none" stroke="${f.ink}" stroke-width="7" stroke-linecap="round"/>
          <circle cx="450" cy="296" r="7" fill="${f.ink}"/><circle cx="530" cy="296" r="7" fill="${f.ink}"/><path d="M490,360 v20" stroke="${f.ink}" stroke-width="7"/><circle cx="490" cy="392" r="16" fill="#fff" stroke="${f.ink}" stroke-width="6"/></g>
        ${sparkle(420, 50, 1.1, "#A99BF0")}${sparkle(60, 180, 1, f.color)}`
    }),

    // الهندسة: لوحة كهرباء ودائرة ولمبة (كهرباء)، وتروس ومفتاح (ميكانيك)، وسيارة (تكنولوجيا المركبات)
    ENG: (f) => ({
      back: `
        <rect x="170" y="80" width="200" height="250" rx="14" fill="#fff" stroke="${f.ink}" stroke-width="6"/>
        <path d="M282,110 L238,200 h40 l-22,90 l70,-112 h-44 l26,-68z" fill="#FFD66B" stroke="#E0A92E" stroke-width="4" stroke-linejoin="round"/>
        <g fill="none" stroke="${f.color}" stroke-width="6" stroke-linecap="round"><path d="M370,140 h70 v-40 M370,260 h90 v60"/></g>
        <circle cx="440" cy="92" r="10" fill="${f.ink}"/><circle cx="460" cy="328" r="10" fill="${f.ink}"/>
        <g class="blink"><circle cx="470" cy="210" r="28" fill="#FFF3C9" stroke="#E0A92E" stroke-width="4"/><rect x="458" y="236" width="24" height="18" rx="4" fill="#645C82"/></g>
        <path d="M370,200 h72" stroke="${f.color}" stroke-width="6" stroke-linecap="round"/>
        <rect x="20" y="400" width="560" height="16" rx="8" fill="#A99BF0"/>`,
      front: `
        ${gear(110, 300, 62, 10, f.color, "spin")}
        ${gear(190, 370, 40, 8, "#6C4FE0", "spin-rev")}
        <g class="float-a" transform="rotate(40 520 100)"><rect x="510" y="70" width="20" height="110" rx="10" fill="${f.ink}"/>
          <circle cx="520" cy="60" r="28" fill="${f.ink}"/><rect x="510" y="26" width="20" height="30" fill="#F6F4FF"/></g>
        <g class="float-b"><path d="M380,380 l20,-36 h96 l26,36 h18 v24 h-180 v-24z" fill="${f.color}"/><rect x="408" y="352" width="34" height="22" rx="4" fill="#EAF4E5"/><rect x="450" y="352" width="34" height="22" rx="4" fill="#EAF4E5"/>
          <circle cx="410" cy="404" r="16" fill="#2A2346"/><circle cx="510" cy="404" r="16" fill="#2A2346"/><circle cx="410" cy="404" r="6" fill="#ccc"/><circle cx="510" cy="404" r="6" fill="#ccc"/></g>
        ${sparkle(560, 160, 1.2, "#A99BF0")}${sparkle(60, 120, 1, f.color)}`
    }),

    MEDIA: (f) => ({
      back: `
        <g class="float-c" transform="rotate(-12 300 70)"><rect x="80" y="40" width="440" height="60" fill="#2A2346" opacity=".85"/>
          ${Array.from({ length: 11 }, (_, i) => `<rect x="${92 + i * 40}" y="48" width="18" height="10" rx="2" fill="#F6F4FF"/><rect x="${92 + i * 40}" y="82" width="18" height="10" rx="2" fill="#F6F4FF"/>`).join("")}</g>
        <rect x="160" y="170" width="290" height="190" rx="28" fill="${f.color}"/>
        <rect x="200" y="148" width="80" height="34" rx="10" fill="${f.ink}"/>
        <circle cx="305" cy="265" r="70" fill="${f.ink}"/><circle cx="305" cy="265" r="52" fill="#EEEAFE"/><circle cx="305" cy="265" r="30" fill="#5B8DEF"/><circle cx="292" cy="252" r="9" fill="#fff"/>
        <circle class="blink" cx="415" cy="200" r="10" fill="#FFF3C9"/>
        <rect x="20" y="400" width="560" height="16" rx="8" fill="#A99BF0"/>`,
      front: `
        <g class="float-b"><rect x="468" y="290" width="54" height="86" rx="27" fill="${f.ink}"/>
          <path d="M478,310 h34 M478,326 h34 M478,342 h34" stroke="#F5EAFB" stroke-width="4" stroke-linecap="round"/>
          <path d="M456,350 a39,39 0 0 0 78,0" fill="none" stroke="${f.ink}" stroke-width="7" stroke-linecap="round"/>
          <path d="M495,389 v20 M470,410 h50" stroke="${f.ink}" stroke-width="7" stroke-linecap="round"/></g>
        <g class="float-a"><circle cx="90" cy="300" r="40" fill="#fff" stroke="#E4DEFA" stroke-width="3"/><path d="M78,280 l34,20 l-34,20z" fill="${f.ink}"/></g>
        ${sparkle(520, 120, 1.4, "#F29BBE")}${sparkle(80, 160, 1.1, f.color)}${sparkle(560, 230, .9, "#A99BF0")}`
    }),

    // الفن والتصميم: حامل رسم عليه لوحة، ولوحة ألوان، وكوب فراشي
    ART: (f) => ({
      back: `
        <path d="M230,420 L300,96 M370,420 L300,96 M300,96 L300,420" stroke="#8A6A50" stroke-width="10" stroke-linecap="round"/>
        <rect x="190" y="118" width="220" height="168" rx="8" fill="#fff" stroke="${f.ink}" stroke-width="6"/>
        <rect x="202" y="130" width="196" height="144" rx="4" fill="#FDE7D3"/>
        <circle cx="352" cy="168" r="20" fill="#FFD66B"/>
        <polygon points="204,272 256,192 298,240 338,200 396,272" fill="#B46BD6"/>
        <path d="M204,272 C250,240 310,262 396,246 V272 Z" fill="#8DAA5E"/>
        <rect x="196" y="292" width="208" height="12" rx="6" fill="#8A6A50"/>
        <rect x="20" y="400" width="560" height="16" rx="8" fill="#A99BF0"/>`,
      front: `
        <g class="float-b"><path d="M420,330 c40,-40 140,-30 150,30 c6,40 -40,40 -50,30 c-14,-14 -30,4 -24,20 c6,18 -20,32 -50,20 c-40,-16 -50,-70 -26,-100z" fill="#fff" stroke="#E4DEFA" stroke-width="3"/>
          <circle cx="460" cy="340" r="11" fill="#F29BBE"/><circle cx="495" cy="322" r="11" fill="#5B8DEF"/><circle cx="532" cy="336" r="11" fill="#5CCBA6"/><circle cx="470" cy="378" r="11" fill="${f.color}"/></g>
        <g class="float-a"><rect x="66" y="326" width="64" height="74" rx="12" fill="${f.color}"/>
          <path d="M84,328 L74,258 M100,328 L100,250 M116,328 L128,262" stroke="#8A6A50" stroke-width="6" stroke-linecap="round"/>
          <circle cx="74" cy="254" r="8" fill="#F29BBE"/><circle cx="100" cy="246" r="8" fill="#5B8DEF"/><circle cx="128" cy="258" r="8" fill="#5CCBA6"/></g>
        ${sparkle(150, 60, 1.2, f.color)}${sparkle(470, 140, 1.1, "#F29BBE")}${sparkle(560, 240, .9, "#A99BF0")}`
    }),

    // الرعاية الصحية والاجتماعية: مركز رعاية عليه قلب ونبض، وكرسي متحرك، وسماعة طبيب
    HSC: (f) => ({
      back: `
        <rect x="150" y="120" width="300" height="280" rx="12" fill="#fff" stroke="#E4DEFA" stroke-width="4"/>
        <rect x="150" y="120" width="300" height="46" rx="12" fill="${f.color}"/>
        <path d="M300,268 C258,236 232,210 250,186 C264,168 288,174 300,192 C312,174 336,168 350,186 C368,210 342,236 300,268Z" fill="${f.soft}" stroke="${f.ink}" stroke-width="5"/>
        <polyline class="pulse-line" points="186,300 240,300 256,276 276,326 296,286 310,300 414,300" fill="none" stroke="${f.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        ${[0, 1, 2].map((i) => `<rect x="${178 + i * 86}" y="326" width="58" height="34" rx="6" fill="#EEEAFE"/>`).join("")}
        <rect x="20" y="400" width="560" height="16" rx="8" fill="#A99BF0"/>`,
      front: `
        <g class="float-b" fill="none" stroke="${f.ink}" stroke-width="8" stroke-linecap="round">
          <circle cx="110" cy="370" r="34"/><path d="M84,300 v40 h56 l20,40"/><path d="M84,296 h-14"/><circle cx="160" cy="388" r="8" fill="${f.ink}"/></g>
        <g class="float-c"><path d="M460,300 q0,60 40,60 q40,0 40,-60" fill="none" stroke="${f.ink}" stroke-width="7" stroke-linecap="round"/>
          <circle cx="460" cy="296" r="7" fill="${f.ink}"/><circle cx="540" cy="296" r="7" fill="${f.ink}"/><path d="M500,360 v20" stroke="${f.ink}" stroke-width="7"/><circle cx="500" cy="392" r="16" fill="#fff" stroke="${f.ink}" stroke-width="6"/></g>
        <g class="float-a heartbeat"><path d="M520,120 C494,98 476,76 494,58 C507,45 520,54 520,68 C520,54 533,45 546,58 C564,76 546,98 520,120Z" fill="${f.color}"/></g>
        ${sparkle(90, 120, 1.1, "#A99BF0")}${sparkle(470, 220, 1, f.color)}`
    }),

    // الرياضة: دمبل، وساعة توقيت، وكرة، وكأس فوق منصة
    SPO: (f) => ({
      back: `
        <rect x="170" y="300" width="90" height="100" rx="6" fill="#A99BF0"/><rect x="260" y="250" width="90" height="150" rx="6" fill="${f.color}"/><rect x="350" y="330" width="90" height="70" rx="6" fill="#8F7BEA"/>
        <g font-family="sans-serif" font-weight="800" font-size="40" fill="#fff" text-anchor="middle"><text x="215" y="362">2</text><text x="305" y="315">1</text><text x="395" y="378">3</text></g>
        <g class="float-c"><path d="M270,130 h70 v40 a35,35 0 0 1 -70,0z" fill="#FFD66B" stroke="#E0A92E" stroke-width="4"/>
          <path d="M270,140 h-20 a18,18 0 0 0 20,30 M340,140 h20 a18,18 0 0 1 -20,30" fill="none" stroke="#E0A92E" stroke-width="6"/>
          <rect x="297" y="205" width="16" height="22" fill="#E0A92E"/><rect x="278" y="226" width="54" height="14" rx="4" fill="${f.ink}"/></g>
        <rect x="20" y="400" width="560" height="16" rx="8" fill="#A99BF0"/>`,
      front: `
        <g class="float-b"><rect x="60" y="356" width="120" height="14" rx="7" fill="#645C82"/>
          <rect x="52" y="330" width="22" height="66" rx="6" fill="${f.ink}"/><rect x="166" y="330" width="22" height="66" rx="6" fill="${f.ink}"/>
          <rect x="34" y="340" width="18" height="46" rx="5" fill="${f.color}"/><rect x="188" y="340" width="18" height="46" rx="5" fill="${f.color}"/></g>
        <g class="float-a"><circle cx="500" cy="110" r="44" fill="#fff" stroke="${f.ink}" stroke-width="6"/><rect x="490" y="54" width="20" height="12" rx="3" fill="${f.ink}"/>
          <path class="tick" style="transform-origin:500px 110px" d="M500,110 V78" stroke="${f.color}" stroke-width="6" stroke-linecap="round"/><circle cx="500" cy="110" r="5" fill="${f.ink}"/></g>
        <g class="float-c"><circle cx="510" cy="350" r="40" fill="#fff" stroke="#2A2346" stroke-width="4"/><path d="M510,330 l18,13 -7,21 h-22 l-7,-21z" fill="#2A2346"/></g>
        ${sparkle(120, 140, 1.2, "#A99BF0")}${sparkle(430, 220, 1, f.color)}`
    }),

    // الشعر والتجميل: مرآة صالون، ومقص، ومشط، ومجفف شعر وأدوات مكياج
    BEA: (f) => ({
      back: `
        <ellipse cx="300" cy="210" rx="120" ry="150" fill="#fff" stroke="${f.color}" stroke-width="14"/>
        <ellipse cx="300" cy="210" rx="96" ry="126" fill="${f.soft}"/>
        <path d="M250,150 q30,-30 60,0" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/>
        <rect x="170" y="360" width="260" height="40" rx="8" fill="${f.ink}"/>
        <rect x="20" y="400" width="560" height="16" rx="8" fill="#A99BF0"/>`,
      front: `
        <g class="float-a" fill="none" stroke="${f.ink}" stroke-width="7" stroke-linecap="round"><circle cx="78" cy="160" r="20"/><circle cx="78" cy="220" r="20"/><path d="M94,172 L160,236 M94,208 L160,144"/></g>
        <g class="float-b"><rect x="440" y="320" width="120" height="26" rx="8" fill="${f.color}"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${448 + i * 12}" y="346" width="5" height="28" rx="2" fill="${f.color}"/>`).join("")}</g>
        <g class="float-c"><path d="M470,110 h70 a28,28 0 0 1 0,56 h-70z" fill="${f.ink}"/><rect x="480" y="166" width="24" height="64" rx="8" fill="${f.ink}"/><circle cx="540" cy="138" r="14" fill="${f.soft}"/></g>
        <g class="float-b"><rect x="70" y="330" width="26" height="70" rx="6" fill="#B46BD6"/><rect x="74" y="306" width="18" height="28" rx="6" fill="#D9669B"/>
          <rect x="112" y="350" width="50" height="50" rx="10" fill="#FFD66B"/><circle cx="137" cy="375" r="13" fill="#F4B39A"/></g>
        ${sparkle(400, 60, 1.2, f.color)}${sparkle(200, 60, 1, "#A99BF0")}`
    }),

    // الإنشاءات والبيئة العمرانية: مبنى قيد الإنشاء، ورافعة، وطوب، وخوذة
    CON: (f) => ({
      back: `
        <rect x="200" y="190" width="200" height="210" fill="${f.soft}" stroke="${f.ink}" stroke-width="6"/>
        <g fill="${f.color}">${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${222 + c * 60}" y="${212 + r * 60}" width="38" height="38" rx="3"/>`).join("")).join("")}</g>
        <g stroke="${f.ink}" stroke-width="4" fill="none"><path d="M200,190 v-60 h200 v60 M266,130 v60 M333,130 v60 M200,160 h200"/></g>
        <rect x="470" y="60" width="16" height="340" fill="#FFD66B" stroke="#E0A92E" stroke-width="3"/>
        <rect x="330" y="56" width="230" height="14" fill="#FFD66B" stroke="#E0A92E" stroke-width="3"/>
        <g class="swing" style="transform-origin:370px 70px"><line x1="370" y1="70" x2="370" y2="110" stroke="#2A2346" stroke-width="3"/><rect x="345" y="110" width="50" height="16" rx="3" fill="${f.ink}"/></g>
        <rect x="20" y="400" width="560" height="16" rx="8" fill="#A99BF0"/>`,
      front: `
        <g class="float-b">${[[60, 374], [104, 374], [82, 352], [126, 352], [104, 330]].map(([x, y]) => `<rect x="${x}" y="${y}" width="42" height="20" rx="3" fill="#D98A5F" stroke="#A85A32" stroke-width="2"/>`).join("")}</g>
        <g class="float-a"><path d="M490,400 a60,52 0 0 1 120,0z" transform="translate(-40 0)" fill="#FFD66B" stroke="#E0A92E" stroke-width="3"/><rect x="438" y="396" width="144" height="14" rx="7" fill="#E0A92E"/></g>
        ${sparkle(120, 120, 1.2, "#A99BF0")}${sparkle(560, 200, 1, f.color)}`
    })
  };

  // مشهد عام لقسم الاختبار والرئيسية (ألوان أزرق أساسي)
  const BASE = { color: "#A99BF0", soft: "#EEEAFE", ink: "#5638C9" };

  /* ---------- بناء المشهد الكامل ----------
     يعيد HTML لطبقات المشهد. كل طبقة لها data-speed:
     رقم موجب = تتحرك أبطأ من الصفحة (بعيدة)، سالب = أسرع (قريبة). */
  function build(id, f, opts) {
    const o = opts || {};

    // تخصص له صور جاهزة (مثل تكنولوجيا المعلومات): خلفية صورة + عناصر مرتبة بالنسب المئوية
    // art-item: حركة البارالاكس | art-in: حركة الدخول | img: الحركة الدائمة (طفو، انسياب…)
    if (f.art && f.art.length) {
      const items = f.art.map((it) => it.drawing ? `
          <div class="art-item" data-speed="${it.speed || 0}" style="left:${it.left}%;top:${it.top}%;width:${it.width}%">
            <div class="art-in"><svg viewBox="0 0 600 500" class="art-drawing">${ART[f.id](f).back}${ART[f.id](f).front}</svg></div>
          </div>` : `
          <div class="art-item" data-speed="${it.speed || 0}" style="left:${it.left}%;top:${it.top}%;width:${it.width}%">
            <div class="art-in"><img src="${it.src}" alt="${it.alt || ""}" loading="lazy" class="${it.motion ? "m-" + it.motion : ""}"${it.frames ? ` data-frames='${JSON.stringify(it.frames)}' data-frame-ms='${JSON.stringify(it.frameMs || [])}'` : ""}></div>
          </div>`).join("");
      return `
      <div class="scene-bg" aria-hidden="true">
        <div class="layer sc-photo" data-speed="0.2" style="background-image:url('${f.background}')"></div>
        <div class="scene-art has-items">${items}
        </div>
        <div class="bubbles">${"<span></span>".repeat(8)}</div>
      </div>`;
    }

    // باقي التخصصات: الرسومات المبنية بالكود فوق الجبال والتلال
    const art = o.field && ART[o.field] ? ART[o.field](f) : null;
    return `
      <div class="scene-bg" aria-hidden="true">
        <div class="layer sc-far" data-speed="0.3"></div>
        <div class="layer sc-hills" data-speed="0.15">${hills(id)}</div>
        ${art ? `
        <div class="scene-art" data-speed="0.05">
          <div class="layer art-back"><svg viewBox="0 0 600 500" preserveAspectRatio="xMidYMax meet">${art.back}</svg></div>
          <div class="layer art-front" data-speed="-0.12"><svg viewBox="0 0 600 500" preserveAspectRatio="xMidYMax meet">${art.front}</svg></div>
          ${o.scene ? `<img class="art-image" data-src="${o.scene}" alt="" hidden>` : ""}
        </div>` : ""}
        <div class="layer layer-fore sc-fore" data-speed="-0.2">${fore(id, f)}</div>
        <div class="bubbles">${"<span></span>".repeat(8)}</div>
      </div>`;
  }

  return { build, BASE, ART };
})();
