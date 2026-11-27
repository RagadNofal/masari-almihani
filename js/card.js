/* =========================================================
   بطاقة نتيجة الاختبار – card.js
   ترسم صورة (1080×1350) داخل المتصفح فقط باستخدام canvas:
   مشهد التخصص (الشخصية والأغراض) + اسم التخصص + نسبة التوافق
   + مدارس سحاب + شعار الملتقى.
   لا تُرسل أي بيانات لأي مكان: الصورة تُحفظ أو تُشارك من جهاز الطالب.

   لتغيير خلفية البطاقة بصورة جاهزة (مثلًا إطار مولّد بالذكاء الاصطناعي):
   ضعي مسار الصورة في CARD_FRAME أدناه، والنصوص والشخصية تُرسم فوقها.
   ========================================================= */

const ResultCard = (function () {
  "use strict";

  const W = 1080, H = 1350;
  const CARD_FRAME = ""; // مثال: "assets/card/frame.webp" (اتركيه فارغًا لاستخدام الخلفية المرسومة)
  const SKY = "assets/fields/it/background.webp";
  const HILLS = "assets/hero/mountains-far.webp";
  const FONT = '"IBM Plex Sans Arabic", system-ui, sans-serif';
  const DISPLAY = '"Reem Kufi", "IBM Plex Sans Arabic", sans-serif';
  const SCRIPT = '"Aref Ruqaa", serif';

  /* ---------- أدوات صغيرة ---------- */
  const imgCache = {};
  function loadImg(src) {
    if (!src) return Promise.resolve(null);
    if (!imgCache[src]) {
      imgCache[src] = new Promise((res) => {
        const im = new Image();
        im.decoding = "async";
        im.onload = () => res(im);
        im.onerror = () => res(null); // صورة ناقصة لا توقف البطاقة
        im.src = src;
      });
    }
    return imgCache[src];
  }

  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load(`700 80px ${DISPLAY}`),
      document.fonts.load(`600 36px ${FONT}`),
      document.fonts.load(`700 36px ${FONT}`),
      document.fonts.load(`700 56px ${SCRIPT}`)
    ]).catch(() => {});
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // تقسيم النص العربي إلى أسطر حسب العرض المتاح
  function wrap(ctx, text, maxW, maxLines) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
      else line = test;
    }
    if (line) lines.push(line);
    if (lines.length > maxLines) {
      lines.length = maxLines;
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S+$/, "") + "…";
    }
    return lines;
  }

  // رسم صورة داخل مستطيل مع الحفاظ على النسبة (مثل object-fit: cover)
  function drawCover(ctx, im, x, y, w, h, alignBottom) {
    const s = Math.max(w / im.width, h / im.height);
    const dw = im.width * s, dh = im.height * s;
    ctx.drawImage(im, x + (w - dw) / 2, alignBottom ? y + h - dh : y + (h - dh) / 2, dw, dh);
  }

  /* ---------- المشهد: شخصية التخصص وأغراضه ---------- */
  async function drawScene(ctx, f, box) {
    if (f.art && f.art.length) {
      // نرتّب العناصر كما في مشهد التخصص (نِسَب مئوية داخل مربع المشهد)
      const items = await Promise.all(f.art.map(async (it) => {
        if (it.drawing) return { it, im: await svgImage(f) };
        return { it, im: await loadImg(it.frames ? it.frames[0] : it.src) };
      }));
      // الشخصية (العنصر صاحب الإطارات) تُرسم أخيرًا فوق الأغراض
      items.sort((a, b) => (a.it.frames ? 1 : 0) - (b.it.frames ? 1 : 0));
      for (const { it, im } of items) {
        if (!im) continue;
        const w = box.w * it.width / 100;
        const h = w * (im.height / im.width);
        const x = box.x + box.w * it.left / 100;
        const y = box.y + box.h * it.top / 100;
        ctx.save();
        ctx.shadowColor = "rgba(60, 30, 110, .22)";
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 14;
        ctx.drawImage(im, x, y, w, h);
        ctx.restore();
      }
      return;
    }
    // تخصص بدون صور: نرسم رسمته المرسومة بالكود (SVG) إن وُجدت
    const im = await svgImage(f);
    if (im) {
      const w = box.w * 0.86, h = w * 500 / 600;
      ctx.drawImage(im, box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h);
      return;
    }
    // وإلا: شارة كبيرة بأيقونة التخصص وحولها أيقونات من أسئلة الاختبار
    await drawBadge(ctx, f, box);
  }

  // أيقونة Lucide كصورة (لونها أبيض أو لون التخصص)
  function iconImage(name, color, size) {
    if (typeof lucide === "undefined" || !lucide.icons) return Promise.resolve(null);
    const key = name.split("-").map((p) => p[0].toUpperCase() + p.slice(1)).join("");
    const node = lucide.icons[key];
    if (!node) return Promise.resolve(null);
    const el = lucide.createElement(node);
    el.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    el.setAttribute("width", size);
    el.setAttribute("height", size);
    el.setAttribute("stroke", color);
    el.setAttribute("stroke-width", "1.8");
    return loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(el)));
  }

  async function drawBadge(ctx, f, box) {
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2, r = 150;
    // هالة خفيفة
    const halo = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 2);
    halo.addColorStop(0, "rgba(255,255,255,.75)");
    halo.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(cx, cy, r * 2, 0, Math.PI * 2); ctx.fill();
    // الدائرة الرئيسية
    ctx.save();
    ctx.shadowColor = "rgba(60, 30, 110, .28)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    ctx.fillStyle = f.color;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.lineWidth = 10; ctx.strokeStyle = "rgba(255,255,255,.85)";
    ctx.beginPath(); ctx.arc(cx, cy, r - 14, 0, Math.PI * 2); ctx.stroke();
    const main = await iconImage(f.icon, "#ffffff", 180);
    if (main) ctx.drawImage(main, cx - 90, cy - 90, 180, 180);
    // أيقونات صغيرة تدور حول الشارة
    const names = [];
    QUESTIONS.forEach((q) => q.options.forEach((o) => {
      if (o.fields.includes(f.id) && o.icon && o.icon !== f.icon && !names.includes(o.icon)) names.push(o.icon);
    }));
    const small = await Promise.all(names.slice(0, 4).map((n) => iconImage(n, f.ink || f.color, 64)));
    small.forEach((im, k, arr) => {
      if (!im) return;
      const a = -Math.PI / 2 + (Math.PI * 2 / arr.length) * k + Math.PI / 4;
      const x = cx + Math.cos(a) * (r + 120), y = cy + Math.sin(a) * (r + 60);
      ctx.save();
      ctx.shadowColor = "rgba(60, 30, 110, .18)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(x, y, 58, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.drawImage(im, x - 32, y - 32, 64, 64);
    });
  }

  function svgImage(f) {
    if (typeof SCENES === "undefined" || !SCENES.ART || !SCENES.ART[f.id]) return Promise.resolve(null);
    const a = SCENES.ART[f.id](f);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500" width="1200" height="1000">${a.back}${a.front}</svg>`;
    return loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
  }

  /* ---------- البطاقة كاملة ---------- */
  async function make(id, opts) {
    const o = opts || {};
    const f = FIELDS[id];
    await fontsReady();
    const [frame, sky, hills] = await Promise.all([loadImg(CARD_FRAME), loadImg(SKY), loadImg(HILLS)]);

    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");
    ctx.direction = "rtl";

    // 1) الخلفية
    if (frame) {
      drawCover(ctx, frame, 0, 0, W, H);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#EDE6FF");
      g.addColorStop(0.55, f.soft || "#F6F4FF");
      g.addColorStop(1, "#F3E2EC");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      if (sky) {
        ctx.save();
        roundRect(ctx, 40, 150, W - 80, 640, 44);
        ctx.clip();
        drawCover(ctx, sky, 40, 150, W - 80, 640, true);
        ctx.restore();
      }
      if (hills) {
        ctx.globalAlpha = 0.55;
        drawCover(ctx, hills, 0, H - 260, W, 260, true);
        ctx.globalAlpha = 1;
      }
    }

    // 2) الرأس: اسم الموقع والملتقى
    ctx.textAlign = "center";
    ctx.fillStyle = "#4A2FB0";
    ctx.font = `700 54px ${DISPLAY}`;
    ctx.fillText(SITE.name, W / 2, 82);
    ctx.fillStyle = "#645C82";
    ctx.font = `600 28px ${FONT}`;
    ctx.fillText(SITE.event, W / 2, 126);

    // 3) المشهد
    await drawScene(ctx, f, { x: 60, y: 175, w: W - 120, h: 560 });

    // 4) لوحة النتيجة
    const px = 70, py = 760, pw = W - 140, ph = 470;
    ctx.save();
    ctx.shadowColor = "rgba(86, 56, 201, .18)";
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 16;
    roundRect(ctx, px, py, pw, ph, 40);
    ctx.fillStyle = "rgba(255, 255, 255, .95)";
    ctx.fill();
    ctx.restore();
    roundRect(ctx, px, py, pw, ph, 40);
    ctx.lineWidth = 4;
    ctx.strokeStyle = f.color;
    ctx.stroke();

    ctx.fillStyle = "#645C82";
    ctx.font = `600 32px ${FONT}`;
    ctx.fillText(o.tie ? "عندي أكثر من مسار بيناسبني، أولها" : "طلع مساري المهني الأنسب", W / 2, py + 62);

    ctx.fillStyle = f.ink || f.color;
    let size = 76;
    ctx.font = `700 ${size}px ${DISPLAY}`;
    while (ctx.measureText(f.name).width > pw - 80 && size > 44) { size -= 4; ctx.font = `700 ${size}px ${DISPLAY}`; }
    ctx.fillText(f.name, W / 2, py + 150);

    // نسبة التوافق
    if (o.percent != null) {
      const label = `نسبة التوافق ${o.percent}%`;
      ctx.font = `700 30px ${FONT}`;
      const tw = ctx.measureText(label).width + 56;
      roundRect(ctx, (W - tw) / 2, py + 180, tw, 54, 16);
      ctx.fillStyle = f.color;
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillText(label, W / 2, py + 218);
    }

    // وصف قصير
    ctx.fillStyle = "#2A2346";
    ctx.font = `500 30px ${FONT}`;
    const lines = wrap(ctx, f.description, pw - 110, 2);
    lines.forEach((l, k) => ctx.fillText(l, W / 2, py + 290 + k * 46));

    // مدارس سحاب
    const n = typeof SCHOOLS !== "undefined" ? SCHOOLS.filter((s) => s.fields.some((x) => x.id === id)).length : 0;
    ctx.fillStyle = "#4A2FB0";
    ctx.font = `700 28px ${FONT}`;
    const where = n ? `متوفر بلواء سحاب في ${n === 1 ? "مدرسة وحدة" : n === 2 ? "مدرستين" : n + " مدارس"}` : "تخصص BTEC معتمد من وزارة التربية والتعليم";
    ctx.fillText(where, W / 2, py + 410);

    // 5) شعار الملتقى
    ctx.fillStyle = "#4A2FB0";
    ctx.font = `700 50px ${SCRIPT}`;
    ctx.fillText(SITE.slogan, W / 2, H - 52);

    return cv;
  }

  // تحويل البطاقة إلى ملف صورة
  function toBlob(cv) {
    return new Promise((res) => cv.toBlob((b) => res(b), "image/png"));
  }

  return { make, toBlob };
})();
