/* =========================================================
   «عقل» المساعدة مُرشدة – chatbot.js
   يعمل داخل المتصفح فقط (بدون خادم وبدون ذكاء اصطناعي خارجي):
   1) نوحّد كتابة السؤال (الهمزات، التاء المربوطة، التشكيل…)
   2) نبحث عن اسم تخصص + نوع السؤال (شو بدرس، الوحدات، المهن،
      الجامعة، المدارس…) فنبني الجواب تلقائيًا من FIELDS (data.js)
      و FIELD_INFO (knowledge.js) و SCHOOLS (schools.js)
   3) نتذكر آخر تخصص سُئل عنه، فسؤال مثل «طيب شو المهن؟» يُفهم
   4) وإلا نبحث في الأسئلة الجاهزة (CHATBOT.faq + EXTRA_FAQ)
   5) وإذا لم نجد شيئًا نعتذر بلطف ونقترح أسئلة
   ========================================================= */

const ChatBrain = (function () {
  "use strict";

  const INFO = typeof FIELD_INFO !== "undefined" ? FIELD_INFO : {};
  const FAQ = CHATBOT.faq.concat(typeof EXTRA_FAQ !== "undefined" ? EXTRA_FAQ : []);
  let lastField = null; // آخر تخصص دار عنه الحديث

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
    const next = [`شو بدرس طالب ${f.name}؟`, "أي تخصص بناسبني؟"];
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

  /* ---------- الرد على سؤال الزائر ---------- */
  function reply(question) {
    const text = normalize(question);
    const words = text.split(" ");
    if (!text) return { text: CHATBOT.fallback, next: CHATBOT.suggestions };

    // 1) هل ذكر تخصصًا؟
    // أسئلة عن «الحقول الأكاديمية» أو «المواد المشتركة» ليست عن تخصص BTEC بعينه
    const generic = has(text, words, ["حقل", "حقول", "مواد مشتركه", "المواد المشتركه", "مواد ثقافيه"]);
    let fields = generic ? [] : FIELD_ORDER.filter((id) => FIELD_WORDS[id] && FIELD_WORDS[id].some((w) => contains(text, words, w)));
    // «الرياضات الإلكترونية» أدق من «الرياضة»، و«الرعاية الصحية والاجتماعية» أدق من «الطفولة»
    if (fields.includes("ESP")) fields = fields.filter((id) => id !== "SPO");
    if (fields.includes("HSC") && !contains(text, words, "طفوله")) fields = fields.filter((id) => id !== "CARE");
    // «السفر والسياحة» تذكر «الضيافة» أحيانًا، و«تصميم» داخل «تصميم المواقع» تعني تكنولوجيا المعلومات
    if (fields.includes("IT") && fields.includes("ART") && contains(text, words, "مواقع")) fields = fields.filter((id) => id !== "ART");
    // «تكنولوجيا» وحدها قد تأتي ضمن «تكنولوجيا المركبات» أو «الرياضات الإلكترونية وتقنياتها»
    if (fields.includes("IT") && fields.length > 1 && !has(text, words, FIELD_WORDS.IT.filter((w) => w !== "تكنولوجيا"))) fields = fields.filter((id) => id !== "IT");
    const aspect = (ASPECTS.find(([, kws]) => kws.some((w) => contains(text, words, w))) || [])[0];

    if (fields.length >= 2 && !aspect) {
      // مقارنة بين تخصصين
      lastField = fields[0];
      return {
        text: fields.slice(0, 2).map((id) => `${FIELDS[id].name}:\n${FIELDS[id].description}`).join("\n\n"),
        actions: fields.slice(0, 2).map((id) => "field:" + id),
        next: ["أي تخصص بناسبني؟"]
      };
    }
    if (fields.length) return fieldAnswer(fields[0], aspect, text, words);

    // 2) سؤال قصير بدون اسم تخصص؟ نكمل على آخر تخصص (مثل: «طيب شو المهن؟»)
    const followUp = words.length <= 3 || words[0] === "طيب" || /^و/.test(words[0]);
    if (lastField && aspect && followUp && !generic && !text.includes("تخصص") && aspect !== "hard") {
      return fieldAnswer(lastField, aspect, text, words);
    }

    // 3) البحث في الأسئلة الجاهزة: الجواب صاحب أكثر كلمات متطابقة
    let best = null, bestScore = 0;
    FAQ.forEach((item) => {
      const score = item.keywords.reduce((sum, kw) => {
        if (!contains(text, words, kw)) return sum;
        const k = normalize(kw);
        return sum + (k.includes(" ") ? 2 : k.length > 5 ? 1.5 : 1);
      }, 0);
      if (score > bestScore) { best = item; bestScore = score; }
    });
    if (best) lastField = null; // سؤال عام: ننسى التخصص السابق
    if (best) return { text: best.answer, actions: best.actions || [], next: best.next || [] };

    // 4) لم نفهم السؤال
    return { text: CHATBOT.fallback, actions: [], next: CHATBOT.suggestions };
  }

  return { reply, normalize, reset: () => { lastField = null; } };
})();

// للتجربة من الطرفية (Node.js) فقط، لا يؤثر على الموقع
if (typeof module !== "undefined") module.exports = ChatBrain;
