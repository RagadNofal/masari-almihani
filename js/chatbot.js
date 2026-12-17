/* =========================================================
   «عقل» المساعدة مُرشدة – chatbot.js
   يعمل داخل المتصفح فقط (بدون خادم وبدون ذكاء اصطناعي خارجي):
   1) نوحّد كتابة السؤال (الهمزات، التاء المربوطة، التشكيل…)
   2) نبحث عن اسم تخصص + نوع السؤال (شو بدرس، الوحدات، المهن،
      الجامعة، المدارس…) فنبني الجواب تلقائيًا من FIELDS (data.js)
      و FIELD_INFO (knowledge.js) و SCHOOLS (schools.js)
   3) نتذكر آخر تخصص سُئل عنه، فسؤال مثل «طيب شو المهن؟» يُفهم
   4) وإلا نبحث في الأسئلة الجاهزة (CHATBOT.faq + EXTRA_FAQ)
   5) وإذا لم نجد شيئًا نصلّح الأخطاء الإملائية البسيطة ونجرب مرة ثانية، وإلا نعتذر بلطف
   6) suggest(): الأسئلة المقترحة حسب القسم ونتيجة الطالب، بدون تكرار اللي انسأل
   قبل التخصصات نفحص: اسم مدرسة، أسئلة الطلاب اليومية (MORE_FAQ)، و«بحب…» – من chat-more.js
   ========================================================= */

const ChatBrain = (function () {
  "use strict";

  const INFO = typeof FIELD_INFO !== "undefined" ? FIELD_INFO : {};
  const FAQ = CHATBOT.faq.concat(typeof EXTRA_FAQ !== "undefined" ? EXTRA_FAQ : []);
  let lastField = null; // آخر تخصص دار عنه الحديث
  let misses = 0;       // كم مرة ما فهمنا (عشان تتغيّر صيغة الاعتذار)
  const turns = new Map(); // آخر صيغة استخدمناها لكل جواب متعدد الصيغ

  // القائمة بالدور (تبدأ من مكان عشوائي) عشان ما تتكرر نفس الجملة ورا بعض
  function rotate(items) {
    const i = turns.has(items) ? (turns.get(items) + 1) % items.length : Math.floor(Math.random() * items.length);
    turns.set(items, i);
    return items[i];
  }

  /* ---------- توحيد الكتابة ---------- */
  function normalize(text) {
    return String(text).toLowerCase()
      .replace(/[ً-ْـ]/g, "") // حذف التشكيل والتطويل
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/[؟،؛٪«»]/g, " ") // علامات الترقيم العربية
      .replace(/[^؀-ۿa-z0-9\s]/g, " ") // حذف علامات الترقيم والرموز
      .replace(/\s+/g, " ")
      .trim();
  }

  // هل الكلمة موجودة في السؤال؟ الكلمات القصيرة (3 أحرف أو أقل) يجب أن تكون كلمة كاملة،
  // مع السماح بالسوابق الشائعة: ال، و، ب، ل، بال، وال، لل
  const PREFIXES = ["", "ال", "و", "ب", "ل", "بال", "وال", "لل", "ف"];
  function contains(text, words, keyword) {
    const k = normalize(keyword);
    if (!k) return false;
    if (k.length <= 3 && !k.includes(" ")) return PREFIXES.some((p) => words.includes(p + k));
    return text.includes(k);
  }
  const has = (text, words, list) => list.some((w) => contains(text, words, w));

  /* ---------- أسماء التخصصات كما قد يكتبها الزائر ---------- */
  const FIELD_WORDS = {
    IT: ["تكنولوجيا المعلومات", "تكنولوجيا", "it", "اي تي", "حاسوب", "كمبيوتر", "برمجه", "مبرمج", "شبكات", "امن سيبراني", "ذكاء اصطناعي", "تطبيقات", "مواقع"],
    BUS: ["اعمال", "بزنس", "business", "تجاره", "اداره اعمال", "محاسبه", "تسويق", "بيزنس"],
    CARE: ["طفوله", "اطفال", "حضانه", "روضه", "رياض اطفال", "رعايه الطفوله", "مربيه"],
    HSC: ["رعايه صحيه", "صحيه", "صحه", "صحي", "كبار السن", "مسنين", "اعاقه", "اجتماعيه", "health"],
    SPO: ["رياضه", "لياقه", "تدريب رياضي", "مدرب", "جيم", "نادي رياضي", "sport"],
    ENG: ["هندسه", "هندسي", "engineering", "كهرباء", "كهربائي", "كهربائيه", "الكترونيات", "ميكانيك", "ميكانيكا", "سيارات", "مركبات", "مهندس", "لحام"],
    MEDIA: ["وسائط", "ابداعيه", "ميديا", "media", "اعلام", "محتوى", "فيديو", "مونتاج", "بودكاست", "يوتيوب"],
    ART: ["فن", "فنون", "رسم", "ارسم", "تصميم", "جرافيك", "ازياء", "فوتوغرافي", "ثلاثي الابعاد", "art", "ديزاين"],
    AGR: ["زراعه", "زراعي", "مزرعه", "نباتات", "مشتل", "انتاج حيواني", "حيوانات", "دواجن"],
    HOS: ["فندقه", "ضيافه", "فنادق", "فندق", "مطعم", "مطاعم", "طبخ", "شيف", "باريستا"],
    BEA: ["تجميل", "كوافير", "مكياج", "صالون", "بشره", "شعر وتجميل", "الشعر والتجميل", "حنا", "حناء", "اظافر"],
    CON: ["بناء", "انشاءات", "تشييد", "مقاولات", "عماره", "عمرانيه", "بيئه عمرانيه"],
    TOU: ["سياحه", "سياحي", "سفر والسياحه", "رحلات", "ارشاد سياحي", "مرشد سياحي", "طيران"],
    ESP: ["رياضات الكترونيه", "الرياضات الالكترونيه", "العاب الكترونيه", "ايسبورت", "esports", "بطولات", "جيمنج", "قيمنق"]
  };

  /* ---------- نوع السؤال عن التخصص (مرتبة حسب الأولوية) ---------- */
  const ASPECTS = [
    ["schools", ["مدرسه", "مدارس", "وين", "سحاب", "مكان", "اقرب"]],
    ["university", ["جامعه", "جامعات", "اكمل", "كليه", "بكالوريوس", "تعليم عالي", "تاهل", "اهلني", "يوهل", "تمريض", "علاج طبيعي"]],
    ["salary", ["راتب", "رواتب", "دخل", "معاش"]],
    ["hard", ["صعب", "صعبه", "سهل", "سهله", "صعوبه"]],
    ["since", ["جديد", "مستحدث", "امتى", "متى", "بلش", "اعتمد"]],
    ["extra", ["فرنسي", "فرنساوي", "لغه ثانيه"]],
    ["english", ["بالانجليزي", "بالانجليزيه", "english", "انجليزي اسمه", "اسمه"]],
    ["units", ["وحدات", "وحده", "منهاج", "مساقات", "بالتفصيل", "ساعات", "ساعه", "عاشر", "حادي عشر", "ثاني عشر", "مستوى"]],
    ["study", ["بدرس", "يدرس", "بيدرس", "بندرس", "دراسه", "مواد", "ماده", "بتعلم", "يتعلم", "بتعلمو", "شو فيه"]],
    ["skills", ["مهارات", "مهاره", "بكتسب", "يكتسب"]],
    ["business", ["مشروع", "رياده", "خاص"]],
    ["jobs", ["مهن", "مهنه", "وظايف", "وظائف", "وظيفه", "شغل", "اشتغل", "بشتغل", "يشتغل", "سوق", "مجالات العمل", "شتغل"]]
  ];

  const ENG_TRACKS = [
    ["الكهرباء العامة", ["كهرباء", "كهربائي", "كهربائيه", "الكترونيات"]],
    ["الميكانيك العام", ["ميكانيك", "ميكانيكا", "لحام"]],
    ["تكنولوجيا المركبات", ["سيارات", "مركبات", "سياره"]]
  ];

  const list = (items) => items.map((s) => "• " + s).join("\n");
  const sahabCount = (id) => (typeof SCHOOLS !== "undefined" ? SCHOOLS.filter((s) => s.fields.some((x) => x.id === id)).length : 0);

  /* ---------- جواب عن تخصص معيّن ---------- */
  function fieldAnswer(id, aspect, text, words) {
    const f = FIELDS[id];
    const info = INFO[id] || {};
    lastField = id;
    if (aspect === "schools") return schoolsAnswer(id, text, words);

    const more = {
      units: `شو وحدات ${f.name} بالتفصيل؟`,
      jobs: `شو مهن ${f.name}؟`,
      skills: `شو المهارات ب${f.name}؟`,
      university: `بقدر أكمل جامعة بعد ${f.name}؟`,
      schools: `وين بدرس ${f.name} بسحاب؟`,
      business: `مشروع خاص ب${f.name}`
    };
    if (!info.units3) delete more.units;
    const next = Object.keys(more).filter((k) => k !== aspect).slice(0, 3).map((k) => more[k]);
    const done = (text2) => ({ text: text2, actions: ["field:" + id], next });

    // الهندسة: سؤال عن مسار معيّن (كهرباء / ميكانيك / مركبات) أو عن فروعها
    if (id === "ENG" && info.tracks && !["jobs", "university", "salary", "since", "english"].includes(aspect)) {
      const track = ENG_TRACKS.find(([, kws]) => has(text, words, kws));
      if (track || has(text, words, ["فروع", "تخصصات الهندسه", "مسارات", "تفرع", "اتخصص"])) return engTracks(track && track[0], next);
    }

    switch (aspect) {
      case "units": return done(unitsText(f, info, text, words));
      case "study": {
        let t = `طالب ${f.name} بدرس:\n${list(f.study)}`;
        if (info.units3) t += `\n\nوبالمستوى الثالث (الحادي عشر والثاني عشر) من وحداته:\n${list(info.units3.slice(0, 5))}${info.units3.length > 5 ? "\n• …وغيرها" : ""}`;
        return done(t);
      }
      case "skills":
        return done(`ب${f.name} بتكتسب مهارات زي:\n${list(info.skills || f.skills)}`);
      case "jobs":
        return done(`بعد ${f.name} بتقدر تشتغل:\n${list(info.jobs || f.jobs)}\n\n${f.paths.work}`);
      case "university":
        return done(`${f.paths.university}${info.higher ? "\n" + info.higher : ""}\nوعشان تدخل الجامعة لازم تقدّم الامتحان الوزاري بالمواد المشتركة الأربع (30% من العلامة، و70% من مشاريعك العملية) وتحصّل معدل القبول المطلوب.`);
      case "business":
        return done(`فكرة مشروع خاص بمجال ${f.name}:\n${f.paths.business}\nوكثير من تخصصات BTEC فيها وحدة عن إنشاء المشاريع أو إدارتها، فبتتعلم الأساسيات وإنت بالمدرسة 💡`);
      case "salary":
        return done(`الرواتب بمجال ${f.name} بتختلف حسب المهنة والخبرة ومكان العمل، وما في أرقام رسمية ثابتة بقدر أعطيك إياها 🙏\nمن المهن بالمجال: ${(info.jobs || f.jobs).slice(0, 4).join("، ")}. وكل ما زادت مهاراتك وخبرتك، زادت فرصك.`);
      case "hard":
        return done(`${f.name} بيكون أسهل وأمتع إذا بتحب هالأشياء:\n${list((info.skills || f.skills).slice(0, 4))}\nالدراسة عملية ومشاريع، والمهم يكون المجال قريب من اهتماماتك. جرّب الاختبار إذا محتار 😉`);
      case "since":
        return done(`${f.name}${f.isNew ? " (تخصص جديد)" : ""}: ${info.since || "من تخصصات BTEC المعتمدة من وزارة التربية والتعليم"}.\n${sahabCount(id) ? `ومتوفر بـ ${sahabCount(id) === 1 ? "مدرسة وحدة" : sahabCount(id) === 2 ? "مدرستين" : sahabCount(id) + " مدارس"} بلواء سحاب.` : "وحاليًا مش متوفر بمدارس لواء سحاب."}`);
      case "extra":
        return done(info.note || `${f.name} ما فيه لغة إضافية؛ بتدرس مواد التخصص + المواد المشتركة (عربي، إنجليزي، إنجليزي وظيفي، تربية إسلامية، تاريخ الأردن، مهارات رقمية، تربية رياضية).`);
      case "english":
        return done(`اسم تخصص ${f.name} بالإنجليزي: ${info.en || "—"}`);
      default: {
        let t = `${f.name}${info.en ? ` (${info.en})` : ""}\n${f.description}\n\nمن المهن: ${(info.jobs || f.jobs).slice(0, 5).join("، ")}.`;
        const n = sahabCount(id);
        t += n ? `\nمتوفر بلواء سحاب في ${n === 1 ? "مدرسة وحدة" : n === 2 ? "مدرستين" : n + " مدارس"}.` : "\nحاليًا مش متوفر بمدارس لواء سحاب.";
        return done(t);
      }
    }
  }

  // الوحدات الدراسية: المستوى الثاني و/أو الثالث حسب السؤال
  function unitsText(f, info, text, words) {
    if (!info.units3) {
      return `تفاصيل وحدات ${f.name} مش منشورة لهلأ على موقع الوزارة.\nبس حسب الوزارة رح تتعلم:\n${list(info.skills || f.study)}`;
    }
    const wantL2 = has(text, words, ["عاشر", "مستوى الثاني", "مستوى ثاني", "level 2"]);
    const wantL3 = has(text, words, ["حادي عشر", "ثاني عشر", "مستوى الثالث", "مستوى ثالث", "level 3"]);
    const h = info.hours || {};
    const l2 = `المستوى الثاني (الصف العاشر${h.l2 ? "، " + h.l2 + " ساعة" : ""}):\n${list(info.units2)}`;
    let l3 = `المستوى الثالث (الحادي عشر والثاني عشر${h.l3 ? "، " + h.l3 + " ساعة" : ""}):\n${list(info.units3)}`;
    if (info.tracks) l3 += `\nوبعدها بتتخصص بمسار: ${Object.keys(info.tracks).join("، ")} (اسألني عن أي واحد).`;
    if (info.note) l3 += `\n${info.note}`;
    if (wantL2 && !wantL3) return `وحدات ${f.name} بـ${l2}`;
    if (wantL3 && !wantL2) return `وحدات ${f.name} بـ${l3}`;
    return `وحدات ${f.name} حسب موقع الوزارة:\n\n${l2}\n\n${l3}`;
  }

  // مسارات الهندسة بالمستوى الثالث
  function engTracks(track, next) {
    const t = INFO.ENG.tracks;
    if (track) {
      return {
        text: `مسار ${track} بالهندسة (المستوى الثالث):\nبتدرس الوحدات المشتركة:\n${list(INFO.ENG.units3)}\nوبعدين وحدات المسار:\n${list(t[track])}`,
        actions: ["field:ENG"], next: Object.keys(t).filter((k) => k !== track).map((k) => `شو بدرس بمسار ${k}؟`).concat(["وين بدرس الهندسة بسحاب؟"])
      };
    }
    return {
      text: `بالهندسة بتدرس بالصف العاشر أساسيات مشتركة، وبالمستوى الثالث (الحادي عشر والثاني عشر) بتتخصص بمسار من ثلاثة:\n${list(Object.keys(t))}\nوالكل بيدرس وحدات مشتركة: ${INFO.ENG.units3.join("، ")}.`,
      actions: ["field:ENG"], next: Object.keys(t).map((k) => `شو بدرس بمسار ${k}؟`)
    };
  }

  /* ---------- وين بدرس التخصص؟ (من بيانات SCHOOLS في schools.js) ---------- */
  function schoolsAnswer(id, text, words) {
    const f = FIELDS[id];
    let all = SCHOOLS.filter((s) => s.fields.some((x) => x.id === id));
    const next = [`شو بدرس طالب ${f.name}؟`, all.length ? "شو أسأل المدرسة قبل ما أسجل؟" : "ساعديني أختار تخصص"];
    if (!all.length) {
      return {
        text: `تخصص ${f.name} مش متوفر حاليًا بمدارس لواء سحاب حسب خريطة وزارة التربية والتعليم.\nبتقدر تشوف مدارسه بباقي المديريات على خريطة الوزارة، أو تسأل المرشد التربوي.`,
        actions: ["schools"], next
      };
    }
    // تصفية حسب الجنس إذا ذكره الزائر
    const girls = text && has(text, words, ["بنات", "طالبات", "للبنات", "بنت"]);
    const boys = text && has(text, words, ["بنين", "شباب", "ولاد", "طلاب", "للبنين", "ولد"]);
    let note = "";
    if (girls !== boys) {
      const g = girls ? "f" : "m";
      const filtered = all.filter((s) => s.gender === g);
      if (filtered.length) all = filtered;
      else note = `\n(ما في مدرسة ${girls ? "بنات" : "بنين"} فيها هالتخصص بسحاب، وهاي المدارس المتوفرة:)`;
    }
    const lines = all.map((s) => {
      const x = s.fields.find((y) => y.id === id);
      return `• ${s.name}${x.isNew ? " (تخصص مستحدث)" : ""}`;
    });
    return { text: `مدارس لواء سحاب اللي فيها ${f.name}:${note}\n${lines.join("\n")}`, actions: ["schools:" + id], next };
  }

  const countText = (n) => (n === 1 ? "مدرسة وحدة" : n === 2 ? "مدرستين" : n + " مدارس");

  /* ---------- سؤال عن مدرسة باسمها، أو عن مدارس البنات / البنين ---------- */
  function schoolByName(i) {
    const s = SCHOOLS[i];
    lastField = null;
    const names = s.fields.map((x) => FIELDS[x.id].name);
    return {
      text: `${s.name} (مدرسة ${s.gender === "f" ? "طالبات" : "طلاب"}) فيها:\n${list(s.fields.map((x) => FIELDS[x.id].name + (x.sections > 1 ? ` (${x.sections === 2 ? "شعبتين" : x.sections + " شعب"})` : "") + (x.isNew ? " (تخصص جديد)" : "")))}`,
      actions: ["school:" + i],
      next: [`شو بدرس طالب ${names[0]}؟`, names[1] ? `شو مهن ${names[1]}؟` : `شو مهن ${names[0]}؟`, "شو أسأل المدرسة قبل ما أسجل؟"]
    };
  }

  function schoolsOf(g, best) {
    const items = SCHOOLS.filter((s) => s.gender === g);
    lastField = null;
    return {
      text: `${best ? `ما في تخصص للبنات وتخصص للشباب؛ الأحسن هو اللي بيشبهك 💜 وهاي ` : ""}مدارس ${g === "f" ? "البنات" : "البنين"} بلواء سحاب اللي فيها BTEC (${items.length}):\n${list(items.map((s) => `${s.name}: ${s.fields.map((x) => FIELDS[x.id].name).join("، ")}`))}`,
      actions: ["schools"],
      next: [g === "f" ? "شو تخصصات أم عمارة؟" : "شو تخصصات سحاب الصناعية؟", "شو أسأل المدرسة قبل ما أسجل؟", "ساعديني أختار تخصص"]
    };
  }

  /* ---------- «بحب…» ← تخصصات قريبة ---------- */
  function interestAnswer(text, words) {
    if (/(^| )(ما|مش|مو) ب(حب|هتم)/.test(text)) return bestFaq(MORE_FAQ, "ساعديني اختار", ["ساعديني", "اختار"]);
    if (!has(text, words, ["بحب", "هوايتي", "بستمتع", "مهتم", "مهتمه", "شاطر", "شاطره"])) return null;
    const hit = CHAT_INTERESTS.find((x) => has(text, words, x.words));
    if (!hit) return null;
    lastField = hit.fields[0];
    const name = (id) => FIELDS[id].name;
    const lines = hit.fields.map((id) => `${name(id)}: ${FIELDS[id].description}${sahabCount(id) ? "" : " (مش متوفر حاليًا بسحاب)"}`);
    return {
      text: `${hit.fields.length > 1 ? "في تخصصين قراب من هالإشي" : "في تخصص قريب من هالإشي"} 👌\n${list(lines)}\n${hit.why}`,
      actions: hit.fields.map((id) => "field:" + id).concat(["quiz"]),
      next: (hit.fields[1] ? [`شو الفرق بين ${name(hit.fields[0])} و${name(hit.fields[1])}؟`] : [])
        .concat([`شو مهن ${name(hit.fields[0])}؟`, sahabCount(hit.fields[0]) ? `وين بدرس ${name(hit.fields[0])} بسحاب؟` : `شو بدرس طالب ${name(hit.fields[0])}؟`])
    };
  }

  /* ---------- مقارنة بين تخصصين ---------- */
  function compare(a, b) {
    lastField = null;
    const part = (id) => `${FIELDS[id].name}\n${FIELDS[id].description}\n• من المهن: ${((INFO[id] || {}).jobs || FIELDS[id].jobs).slice(0, 3).join("، ")}\n• بسحاب: ${sahabCount(id) ? countText(sahabCount(id)) : "مش متوفر حاليًا"}`;
    return {
      text: `${part(a)}\n\n${part(b)}`,
      actions: ["field:" + a, "field:" + b],
      next: [`شو بدرس طالب ${FIELDS[a].name}؟`, `شو بدرس طالب ${FIELDS[b].name}؟`, "ساعديني أختار تخصص"]
    };
  }

  // أفضل سؤال جاهز: صاحب أكثر كلمات متطابقة
  function bestFaq(items, text, words) {
    let best = null, bestScore = 0;
    items.forEach((item) => {
      const score = item.keywords.reduce((sum, kw) => {
        if (!contains(text, words, kw)) return sum;
        const k = normalize(kw);
        return sum + (k.includes(" ") ? 2 : k.length > 5 ? 1.5 : 1);
      }, 0);
      if (score > bestScore) { best = item; bestScore = score; }
    });
    if (!best) return null;
    lastField = null; // سؤال عام: ننسى التخصص السابق
    const answer = best.facts ? "هل بتعرف؟ 💡\n" + rotate(CHAT_FACTS) : Array.isArray(best.answer) ? rotate(best.answer) : best.answer;
    return { text: answer, actions: best.actions || [], next: best.next || [] };
  }

  /* ---------- الأخطاء الإملائية البسيطة: حرف ناقص أو زايد أو مبدّل ---------- */
  let vocab = null;
  function oneEdit(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }
  function words5() { // كلمات نعرفها (5 أحرف أو أكثر)
    if (!vocab) {
      vocab = new Set();
      const add = (kws) => kws.forEach((k) => normalize(k).split(" ").forEach((w) => { if (w.length >= 5) vocab.add(w); }));
      Object.values(FIELD_WORDS).forEach(add);
      ASPECTS.forEach(([, kws]) => add(kws));
      FAQ.concat(MORE_FAQ).forEach((x) => add(x.keywords));
      SCHOOL_NAMES.forEach(add);
    }
    return vocab;
  }
  function fixTypos(text) {
    words5();
    return text.split(" ").map((w) => {
      const pre = (w.match(/^(وال|بال|لل|ال)/) || [""])[0];
      const core = w.slice(pre.length);
      if (core.length < 5 || vocab.has(core) || vocab.has(w)) return w;
      const fixed = [...vocab].find((v) => oneEdit(core, v)) || [...vocab].find((v) => oneEdit(w, v));
      return fixed ? (oneEdit(core, fixed) ? pre : "") + fixed : w;
    }).join(" ");
  }

  /* ---------- الرد على سؤال الزائر ----------
     ctx.result: رمز تخصص نتيجة الاختبار إن وُجدت (عشان نفهم «تخصصي» و«نتيجتي») */
  function reply(question, ctx = {}) {
    let text = normalize(question);
    text = text.split(" ").map((w) => (/.{3}ا$/.test(w) && words5().has(w.replace(/^(وال|بال|لل|ال)/, "").replace(/ا$/, "ه")) ? w.replace(/ا$/, "ه") : w)).join(" "); // «هندسا» ← «هندسة»
    let answer = text && understand(text, ctx);
    if (text && !answer) {
      const fixed = fixTypos(text);
      if (fixed !== text) answer = understand(fixed, ctx);
    }
    if (answer) { misses = 0; return answer; }
    return { text: CHAT_FALLBACKS[misses++ % CHAT_FALLBACKS.length], actions: [], next: [], missed: true };
  }

  function understand(text, ctx) {
    const words = text.split(" ");

    // 0) أسئلة الطلاب اليومية، ثم أسماء المدارس، ثم «بحب…»
    const daily = bestFaq(MORE_FAQ, text, words);
    if (daily) return daily;
    const school = SCHOOL_NAMES.findIndex((names) => has(text, words, names));
    if (school >= 0) return schoolByName(school);
    const liked = interestAnswer(text, words);
    if (liked) return liked;

    // 1) هل ذكر تخصصًا؟
    // أسئلة عن «الحقول الأكاديمية» أو «المواد المشتركة» ليست عن تخصص BTEC بعينه
    const generic = has(text, words, ["حقل", "حقول", "مواد مشتركه", "المواد المشتركه", "مواد ثقافيه", "اسجل", "تسجيل", "شروط الالتحاق"]);
    let fields = generic ? [] : FIELD_ORDER.filter((id) => FIELD_WORDS[id] && FIELD_WORDS[id].some((w) => contains(text, words, w)));
    // «الرياضات الإلكترونية» أدق من «الرياضة»، و«الرعاية الصحية والاجتماعية» أدق من «الطفولة»
    if (fields.includes("ESP")) fields = fields.filter((id) => id !== "SPO");
    if (fields.includes("HSC") && !contains(text, words, "طفوله")) fields = fields.filter((id) => id !== "CARE");
    // «السفر والسياحة» تذكر «الضيافة» أحيانًا، و«تصميم» داخل «تصميم المواقع» تعني تكنولوجيا المعلومات
    if (fields.includes("IT") && fields.includes("ART") && contains(text, words, "مواقع")) fields = fields.filter((id) => id !== "ART");
    // «تكنولوجيا» وحدها قد تأتي ضمن «تكنولوجيا المركبات» أو «الرياضات الإلكترونية وتقنياتها»
    if (fields.includes("IT") && fields.length > 1 && !has(text, words, FIELD_WORDS.IT.filter((w) => w !== "تكنولوجيا"))) fields = fields.filter((id) => id !== "IT");
    const aspect = (ASPECTS.find(([, kws]) => kws.some((w) => contains(text, words, w))) || [])[0];
    // «وين بدرس تخصصي؟» بعد الاختبار: نقصد تخصص نتيجته
    if (!fields.length && ctx.result && has(text, words, ["تخصصي", "نتيجتي"])) fields = [ctx.result];

    const comparing = has(text, words, ["فرق", "قارن", "قارني", "مقارنه", "ولا", "احسن", "افضل"]);
    if (fields.includes("MEDIA") && fields.includes("ART") && contains(text, words, "فرق")) return bestFaq(FAQ, normalize("فرق بين الوسائط"), []);
    if (fields.length >= 2 && (!aspect || comparing)) return compare(fields[0], fields[1]);

    // مدارس البنات أو البنين بدون ذكر تخصص
    if (!fields.length && has(text, words, ["مدارس", "مدرسه", "تخصص", "تخصصات"])) {
      const girls = has(text, words, ["بنات", "طالبات", "بنت"]);
      const boys = has(text, words, ["بنين", "شباب", "ولاد", "اولاد"]);
      if (girls !== boys) return schoolsOf(girls ? "f" : "m", !has(text, words, ["مدارس", "مدرسه"]));
    }
    if (fields.length) return fieldAnswer(fields[0], aspect, text, words);

    // 2) سؤال قصير بدون اسم تخصص؟ نكمل على آخر تخصص (مثل: «طيب شو المهن؟»)
    const followUp = words.length <= 3 || words[0] === "طيب" || /^و/.test(words[0]);
    if (lastField && aspect && followUp && !generic && !text.includes("تخصص") && aspect !== "hard") {
      return fieldAnswer(lastField, aspect, text, words);
    }

    // 3) البحث في الأسئلة الجاهزة
    return bestFaq(FAQ, text, words);
  }

  /* ---------- الأسئلة المقترحة ----------
     place: القسم الحالي | result: تخصص النتيجة | after: أسئلة مرتبطة بآخر جواب
     skip: أسئلة انسألت أو انعرضت | n: العدد */
  const shuffled = (items) => items.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  function suggest({ place = "home", result = null, after = [], skip = new Set(), n = 3 } = {}) {
    const fill = (items) => (result ? items.map((q) => q.replace("{f}", FIELDS[result].name)) : items.filter((q) => !q.includes("{f}")))
      .filter((q) => !result || sahabCount(result) || !q.startsWith("وين بدرس " + FIELDS[result].name));
    const here = shuffled(fill((result && place !== "schools" ? CHAT_PLACES.result : []).concat(CHAT_PLACES[place === "field" ? "btec" : place] || [])));
    // بعد الجواب: سؤالين مكمّلين له + سؤال من موضوع جديد
    const pool = after.slice(0, Math.max(1, n - 1)).concat(here, shuffled(CHAT_PLACES.general), after);
    const unique = [...new Set(pool)];
    const fresh = unique.filter((q) => !skip.has(q));
    return (fresh.length >= n ? fresh : fresh.concat(unique.filter((q) => skip.has(q)))).slice(0, n);
  }

  return { reply, suggest, normalize, reset: () => { lastField = null; misses = 0; } };
})();

// للتجربة من الطرفية (Node.js) فقط، لا يؤثر على الموقع
if (typeof module !== "undefined") module.exports = ChatBrain;
