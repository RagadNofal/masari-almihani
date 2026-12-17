/* =========================================================
   ملف البيانات – data.js
   هنا كل المحتوى القابل للتعديل: معلومات الموقع، نصوص الشخصية،
   المجالات (التخصصات)، والأسئلة.
   لا يحتاج تعديل هذا الملف أي معرفة بالبرمجة: غيّري النص بين
   علامتي التنصيص "..." فقط، وانتبهي للفواصل في نهاية كل سطر.
   ========================================================= */

/* ---------- معلومات عامة عن الموقع والمشروع ---------- */
const SITE = {
  name: "مساري المهني",
  slogan: "من المهارة إلى الريادة",
  motto: "نتقن المهارة… ونستثمر في المستقبل",
  tagline: "اكتشف المجال المهني اللي بيناسبك في دقيقة واحدة",
  event: "ملتقى التعليم المهني التقني – BTEC",
  school: "مدرسة أم عمارة الثانوية الشاملة للبنات",
  directorate: "مديرية التربية والتعليم للواء سحاب",
  teacher: "رغد يحيى نوفل",
  // رابط الموقع بعد النشر (يُستخدم في المشاركة عبر واتساب).
  // إذا تركتِه فارغًا "" سيأخذ الموقع رابطه الحالي تلقائيًا.
  url: "",
  // أسماء الطالبات (نص مؤقت – استبدليه بالأسماء الحقيقية)
  students: [
    "اسم الطالبة الأولى",
    "اسم الطالبة الثانية",
    "اسم الطالبة الثالثة",
    "اسم الطالبة الرابعة"
  ]
};

/* ---------- الشخصية الإرشادية «مُرشدة» ----------
   مرسومة كقطع منفصلة (راس، جفون، جسم، وكل إيد من كتف وكوع ورسغ) في assets/mascot/rig
   وكل قطعة تدور حول مفصلها، فالحركة ناعمة بدل تبديل الصور.
*/
const MASCOT = {
  name: "مُرشدة",
  alt: "مُرشدة، الشخصية الإرشادية للموقع",
  image: "assets/mascot/murshida.webp",   // الصورة الكاملة الثابتة (قبل تحميل القطع، ولمن يفضّل تقليل الحركة)

  // قطع الشخصية ومفاصلها: كل قطعة صورة شفافة، والمفاصل نقاط الدوران. الحركات نفسها في app.js (Rig)
  rig: {
    path: "assets/mascot/rig/",
    // القطعة: [يسار، أعلى، عرض، ارتفاع] كنسب مئوية من مساحة الشخصية
    layers: {
      "body": [26.808, 20.056, 47.275, 79.525],
      "head": [38.598, 0.419, 23.804, 23.76],
      "lids": [42.603, 8.595, 16.018, 3.284],
      "upper-l": [28.699, 21.523, 12.236, 18.099],
      "fore-l": [23.804, 33.403, 14.683, 16.771],
      "hand-l": [22.247, 48.498, 8.676, 10.832],
      "upper-r": [60.289, 21.593, 12.013, 18.029],
      "fore-r": [62.625, 33.403, 13.904, 16.771],
      "hand-r": [67.964, 48.777, 9.789, 10.482],
      "wave-l": [18.687, 47.729, 10.79, 9.434],
      "wave-r": [71.746, 47.729, 10.79, 9.434],
      "show-r": [72.191, 48.498, 8.899, 10.203]
    },
    // المفصل: [يسار، أعلى] بالنسبة المئوية (s كتف، e كوع، w رسغ | l يسار الصورة، r يمينها)
    joints: {
      neck: [50.501, 19.706],
      sl: [36.374, 24.458],
      el: [33.593, 36.478],
      wl: [27.253, 49.196],
      sr: [64.739, 24.458],
      er: [67.519, 36.478],
      wr: [73.86, 49.196],
      lid: [50.501, 8.805],
      feet: [50.501, 99.79]
    }
  },

  // أي حركة تعمل في كل قسم من الرحلة
  placeAnimation: {
    home: "welcome",
    quiz: "point",
    result: "cheer",
    btec: "guide",
    field: "guide"
  },

  // نصوص الفقاعة لكل قسم من الرحلة
  messages: {
    home: "أهلًا! أنا مُرشدة، خلّيني أساعدك تكتشف مسارك. اضغط على الزر!",
    question: "اختار الصورة اللي بتشبهك أكثر",
    deeper: "عرفت ميولك! هلأ أسئلة أدق شوي",
    switched: "ولا يهمك، خلينا نجرّب إشي ثاني",
    lastQuestion: "ضايل سؤال واحد!",
    result: "مبروك! هاد مسارك 🎉",
    btec: "تعال نتعرف على تخصصات BTEC، انزل لتحت 👇",
    guide: "اضغط على «التفاصيل» لتعرف عن التخصص أكثر",
    schools: "اختار تخصصك، وبفرجيك وين بتدرسه بسحاب 📍",
    finish: "وصلنا للقمة سوا! 💜"
  },
  // عبارات عشوائية بعد اختيار كل إجابة
  reactions: ["حلو!", "اختيار ممتاز!", "يا سلام!", "كمّل، أنت ماشي صح!", "عجبني اختيارك!", "برافو!"]
};

/* ---------- معلومة عامة عن برنامج BTEC (أعلى دليل التخصصات) ---------- */
const BTEC_INFO = {
  title: "شو هو BTEC؟",
  text: "برنامج BTEC مسار مهني قائم على المشاريع العملية. المستوى الثاني يُدرَّس في الصف العاشر، والمستوى الثالث في الصفين الحادي عشر والثاني عشر.",
  certificates: [
    "الشهادة المدرسية من وزارة التربية والتعليم",
    "شهادة BTEC معتمدة من Pearson",
    "شهادة مزاولة مهنة"
  ],
  after: "ويستطيع الخريج الالتحاق بسوق العمل أو بالجامعة."
};

/* ---------- تخصصات BTEC (13 تخصصًا) ----------
   المحتوى مراجَع مع وصف مسارات BTEC في الأردن (وزارة التربية والتعليم وPearson)
   لكل مجال:
   - icon: اسم أيقونة من مكتبة Lucide (lucide.dev/icons)
   - scene: رسمة المشهد الكبيرة للتخصص داخل assets/scenes
            (إذا لم يوجد الملف، يُعرض المشهد المرسوم بالكود تلقائيًا)
   - color / soft / ink: اللون الأساسي، والخلفية الفاتحة، ولون النص الغامق للمجال
*/
const FIELDS = {
  IT: {
    id: "IT",
    scene: "assets/scenes/it.png",
    name: "تكنولوجيا المعلومات",
    icon: "monitor",
    // أيقونة مرسومة بدل أيقونة Lucide (تظهر بجانب اسم التخصص وفي النتيجة)
    iconImage: "assets/fields/it/icon-code.webp",
    // خلفية مشهد التخصص
    background: "assets/fields/it/background.webp",
    // عناصر المشهد: مكانها وعرضها بالنسبة المئوية من صندوق الرسمة
    // speed: سرعة البارالاكس (موجب = أبطأ/أبعد، سالب = أسرع/أقرب)
    // motion: حركة دائمة خفيفة: float (طفو)، drift (انسياب)، spin (دوران بطيء)، أو "" بدون حركة
    art: [
      { src: "assets/fields/it/circuit.webp", alt: "", left: -6, top: 6,  width: 112, speed: 0.25,  motion: "drift" },
      { src: "assets/fields/it/server.webp",  alt: "", left: 2,  top: 56, width: 22,  speed: 0.12,  motion: "float" },
      { src: "assets/fields/it/desktop.webp", alt: "", left: 21, top: 14, width: 58,  speed: 0,     motion: "" },
      { src: "assets/fields/it/chip.webp",    alt: "", left: 79, top: 2,  width: 18,  speed: -0.2,  motion: "spin" },
      { src: "assets/fields/it/phone.webp",   alt: "", left: 75, top: 40, width: 15,  speed: -0.12, motion: "float" }
    ],
    color: "#7C6CF2",
    soft: "#EEEBFE",
    ink: "#4B3BB8",
    description: "بتتعلم البرمجة وتطوير البرمجيات، والشبكات، وأمن المعلومات، وكيف تتعامل مع البيانات والتقنيات الرقمية.",
    jobs: ["مطوّر مواقع وتطبيقات", "فني دعم وشبكات", "مختص أمن معلومات", "مُدخل ومحلل بيانات"],
    study: [
      "البرمجة وتطوير البرمجيات",
      "الشبكات",
      "إدارة أنظمة المعلومات",
      "أمن المعلومات والأمن السيبراني",
      "البيانات والتقنيات الرقمية"
    ],
    skills: ["التفكير المنطقي", "البرمجة", "الدعم الفني", "العمل على مشاريع تقنية ضمن فريق"],
    paths: {
      work: "فني دعم أو شبكات، أو مطوّر مواقع في الشركات والمؤسسات.",
      business: "تصميم مواقع ومتاجر إلكترونية، أو تقديم خدمات صيانة وبرمجة.",
      university: "بتقدر تكمل جامعة بالتخصصات المسموحة لمسار تكنولوجيا المعلومات (دبلوم أو بكالوريوس تطبيقي)، واللي بيحددها مجلس التعليم العالي."
    }
  },

  BUS: {
    id: "BUS",
    scene: "assets/scenes/business.png",
    name: "الأعمال",
    icon: "briefcase",
    iconImage: "assets/fields/business/icon-briefcase.webp",
    background: "assets/fields/it/background.webp",
    // frames: شخصية متحركة مثل GIF (ملفات الإطارات بالترتيب) و frameMs: مدة كل إطار بالمللي ثانية
    art: [
      { src: "assets/fields/business/chart.webp",      alt: "", left: 50, top: 34, width: 36, speed: 0,     motion: "" },
      { src: "assets/fields/business/calculator.webp", alt: "", left: 78, top: 12, width: 11, speed: -0.15, motion: "spin" },
      { src: "assets/fields/business/coins.webp",      alt: "", left: 76, top: 62, width: 17, speed: -0.08, motion: "float" },
      {
        src: "assets/fields/business/frames/stand.webp", alt: "طالبة أعمال تعرض الرسم البياني",
        left: 12, top: -4, width: 40, speed: 0.05, motion: "",
        frames: ["stand", "present-a", "present-b", "present-c", "present-b", "present-a"].map((n) => `assets/fields/business/frames/${n}.webp`),
        frameMs: [1400, 140, 140, 1700, 140, 140]
      }
    ],
    color: "#E2779F",
    soft: "#FCEAF1",
    ink: "#9E3563",
    description: "بتتعلم كيف تشتغل المؤسسات، وكيف تسوّق وتخطط لمشروع، وتتواصل مع العملاء وتدير الخدمات اللوجستية.",
    jobs: ["مسوّق", "موظف مبيعات", "موظف خدمة عملاء", "رائد أعمال"],
    study: [
      "كيف تعمل المؤسسات",
      "التسويق",
      "ريادة الأعمال",
      "تخطيط الأعمال",
      "الخدمات اللوجستية",
      "التواصل مع العملاء"
    ],
    skills: ["التخطيط والتنظيم", "التواصل والإقناع", "العمل بفريق", "التفكير الريادي"],
    paths: {
      work: "في الشركات والمتاجر بأقسام المبيعات والتسويق وخدمة العملاء.",
      business: "فتح متجر أو مشروع تجاري صغير، أو متجر إلكتروني.",
      university: "بتقدر تكمل جامعة بالتخصصات المسموحة لمسار الأعمال (دبلوم أو بكالوريوس تطبيقي)، واللي بيحددها مجلس التعليم العالي."
    }
  },

  CARE: {
    id: "CARE",
    scene: "assets/scenes/care.png",
    name: "الرعاية والتعليم في الطفولة المبكرة",
    icon: "baby",
    iconImage: "assets/fields/care/teddy-book.webp",
    background: "assets/fields/it/background.webp",
    // أخصائية رعاية الطفولة تقرأ قصة ثم ترفع نظرها وتحكي للأطفال (مثل GIF)
    art: [
      { src: "assets/fields/care/icon-firstaid.webp", alt: "", left: 74, top: 4,  width: 13, speed: -0.15, motion: "spin" },
      { src: "assets/fields/care/teddy-book.webp",  alt: "", left: 58, top: 46, width: 30, speed: 0,     motion: "" },
      { src: "assets/fields/care/blocks.webp",      alt: "", left: 82, top: 64, width: 15, speed: -0.08, motion: "float" },
      {
        src: "assets/fields/care/frames/read.webp", alt: "أخصائية رعاية طفولة تقرأ قصة للأطفال",
        left: 10, top: -2, width: 48, speed: 0.05, motion: "",
        frames: ["read", "read-hand", "look", "talk", "wave", "talk", "look", "read-hand"].map((n) => `assets/fields/care/frames/${n}.webp`),
        frameMs: [1500, 160, 160, 500, 1500, 160, 160, 160]
      }
    ],
    color: "#EE9A78",
    soft: "#FDEEE7",
    ink: "#A04A2A",
    description: "بتتعلم كيف ترعى الأطفال بسنواتهم الأولى، وتفهم نموّهم واحتياجاتهم، وتجهّز لهم بيئات تعلّم آمنة.",
    jobs: ["مربٍّ في حضانة أو روضة", "مساعد معلم رياض أطفال", "مشرف أنشطة أطفال", "جليس أطفال محترف"],
    study: [
      "رعاية الأطفال في السنوات الأولى",
      "نمو الطفل ومراحل تطوره",
      "احتياجات الطفل",
      "بيئات التعلّم واللعب"
    ],
    skills: ["الصبر والتعاطف", "التواصل مع الأطفال وأهلهم", "تنظيم أنشطة للأطفال", "الملاحظة والانتباه للسلامة"],
    paths: {
      work: "في الحضانات ورياض الأطفال ومراكز الأطفال.",
      business: "فتح حضانة أو مركز أنشطة للأطفال.",
      university: "بتقدر تكمل جامعة بالتخصصات المسموحة لمسار الطفولة المبكرة (دبلوم أو بكالوريوس تطبيقي)، واللي بيحددها مجلس التعليم العالي."
    }
  },

  ENG: {
    id: "ENG",
    scene: "assets/scenes/engineering.png",
    name: "الهندسة",
    icon: "cog",
    iconImage: "assets/fields/engineering/icon-gear.webp",
    background: "assets/fields/it/background.webp",
    // الفني يبتسم، يمسك المفك وينظر إليه، يشد براغي لوحة التحكم، ثم يبتسم من جديد
    art: [
      { src: "assets/fields/engineering/circuit.webp", alt: "", left: 50, top: 6,  width: 30, speed: 0,     motion: "" },
      { src: "assets/fields/engineering/gears.webp",   alt: "", left: 79, top: -4, width: 20, speed: -0.15, motion: "float" },
      { src: "assets/fields/engineering/vehicle.webp", alt: "", left: 74, top: 44, width: 24, speed: -0.1,  motion: "drift" },
      { src: "assets/fields/engineering/design.webp",  alt: "", left: 50, top: 64, width: 20, speed: -0.08, motion: "float" },
      {
        src: "assets/fields/engineering/frames/smile.webp", alt: "فني كهرباء يشد براغي لوحة تحكم كهربائية فيها محرك وبكرة",
        left: 6, top: -10, width: 42, speed: 0.05, motion: "",
        frames: ["smile", "hold", "work", "smile-b", "smile-c"].map((n) => `assets/fields/engineering/frames/${n}.webp`),
        frameMs: [1500, 900, 1400, 220, 220]
      }
    ],
    color: "#6FA05A",
    soft: "#EAF4E5",
    ink: "#3B6A2A",
    description: "بتتعلم التصميم والتصنيع والمبادئ الكهربائية والميكانيكية، وبالصفين الحادي عشر والثاني عشر بتتخصص بوحدة من: الكهرباء العامة، أو الميكانيك العام، أو تكنولوجيا المركبات.",
    jobs: ["فني كهرباء", "فني إلكترونيات", "فني صيانة مركبات", "فني تصنيع ولحام"],
    study: [
      "المبادئ الميكانيكية والكهربائية والإلكترونية",
      "تصميم وتصنيع المنتجات",
      "الكهرباء: الأنظمة ثلاثية الطور والدوائر الإلكترونية",
      "الميكانيك: تقنيات اللحام، والمركبات: أنظمة التصنيع الحديثة"
    ],
    skills: ["قراءة المخططات", "استخدام الأدوات بأمان", "الدقة وحل الأعطال", "التفكير العملي"],
    paths: {
      work: "في المصانع والورش وشركات المقاولات والصيانة.",
      business: "فتح ورشة صيانة، أو تقديم خدمات تمديدات كهربائية وتركيب.",
      university: "بتقدر تكمل جامعة بالتخصصات المسموحة لمسار الهندسة (دبلوم أو بكالوريوس تطبيقي)، واللي بيحددها مجلس التعليم العالي."
    }
  },

  MEDIA: {
    id: "MEDIA",
    scene: "assets/scenes/media.png",
    name: "الوسائط الإبداعية",
    icon: "clapperboard",
    background: "assets/fields/it/background.webp",
    // المصوّر يبتسم، يرفع الكاميرا، يغمّض عين ويصوّر «كليك»، ثم ينزّلها (مثل GIF)
    iconImage: "assets/fields/media/camera.webp",
    art: [
      { src: "assets/fields/media/editing.webp", alt: "", left: 44, top: 16, width: 46, speed: 0,     motion: "" },
      { src: "assets/fields/media/camera.webp",  alt: "", left: 76, top: -2, width: 19, speed: -0.15, motion: "spin" },
      { src: "assets/fields/media/tablet.webp",  alt: "", left: 50, top: 76, width: 17, speed: -0.1,  motion: "drift" },
      { src: "assets/fields/media/mic.webp",     alt: "", left: 81, top: 66, width: 16, speed: -0.08, motion: "float" },
      {
        src: "assets/fields/media/frames/stand.webp", alt: "مصوّر يحمل كاميرا ويلتقط صورة",
        left: 10, top: -6, width: 30, speed: 0.05, motion: "",
        frames: ["stand", "stand-b", "shoot", "aim", "shoot-b", "aim", "shoot", "stand-b"].map((n) => `assets/fields/media/frames/${n}.webp`),
        frameMs: [1500, 160, 220, 900, 260, 700, 200, 160]
      }
    ],
    color: "#B46BD6",
    soft: "#F5EAFB",
    ink: "#76379A",
    description: "بتتعلم تنتج فيديو وصوت ومحتوى رقمي ووسائط تفاعلية، وتدير مشروعك الإبداعي من الفكرة للنشر.",
    jobs: ["محرر فيديو (مونتير)", "مصوّر فيديو", "صانع محتوى رقمي", "منتج صوت وبودكاست"],
    study: [
      "إنتاج الفيديو والصوت",
      "صناعة المحتوى الرقمي",
      "الرسومات والوسائط التفاعلية",
      "إدارة المشاريع الإبداعية"
    ],
    skills: ["سرد القصص", "التصوير والمونتاج", "الإبداع والعمل بفريق", "الالتزام بمواعيد التسليم"],
    paths: {
      work: "في شركات الإعلام والإنتاج والإعلان، وأقسام التسويق الرقمي.",
      business: "إنتاج فيديوهات ومحتوى رقمي للشركات، أو العمل الحر في صناعة المحتوى.",
      university: "بتقدر تكمل جامعة بالتخصصات المسموحة لمسار الوسائط الإبداعية (دبلوم أو بكالوريوس تطبيقي)، واللي بيحددها مجلس التعليم العالي."
    }
  },

  ART: {
    id: "ART",
    scene: "assets/scenes/art.png",
    name: "الفن والتصميم",
    icon: "brush",
    iconImage: "assets/fields/art/palette.webp",
    background: "assets/fields/it/background.webp",
    // الفنانة تبتسم وترفع الفرشاة، تنظر لدفترها وترسم البتراء، ثم ترفع نظرها (مثل GIF)
    art: [
      { src: "assets/fields/art/easel.webp",      alt: "", left: 50, top: 4,  width: 27, speed: 0,     motion: "" },
      { src: "assets/fields/art/palette.webp",    alt: "", left: 78, top: 2,  width: 19, speed: -0.15, motion: "spin" },
      { src: "assets/fields/art/shapes.webp",     alt: "", left: 79, top: 56, width: 16, speed: -0.08, motion: "float" },
      { src: "assets/fields/art/sketchbook.webp", alt: "", left: 40, top: 66, width: 15, speed: -0.1,  motion: "drift" },
      {
        src: "assets/fields/art/frames/pose.webp", alt: "فنانة ترسم البتراء في دفترها",
        left: 9, top: -6, width: 34, speed: 0.05, motion: "",
        frames: ["pose", "pose-b", "look", "paint", "paint-b", "paint", "paint-b", "look", "pose-b"].map((n) => `assets/fields/art/frames/${n}.webp`),
        frameMs: [1400, 300, 220, 380, 380, 380, 600, 220, 300]
      }
    ],
    color: "#E0A23A",
    soft: "#FCF2E1",
    ink: "#875610",
    description: "بتتعلم تحوّل أفكارك لتصاميم ومنتجات بصرية: رسم، تصميم جرافيكي، تصوير فوتوغرافي، وتصميم أزياء وواجهات.",
    jobs: ["مصمم جرافيك", "مصوّر فوتوغرافي", "مصمم أزياء", "مصمم واجهات مواقع (UI)"],
    study: [
      "التصميم الجرافيكي",
      "التصوير الفوتوغرافي",
      "تصميم الأزياء والمنسوجات",
      "الرسم",
      "الطباعة ثلاثية الأبعاد",
      "تصميم واجهات المواقع وتجربة المستخدم"
    ],
    skills: ["الإبداع والحس الفني", "الرسم اليدوي والرقمي", "استخدام برامج التصميم", "عرض الأفكار وتقديمها"],
    paths: {
      work: "في مكاتب التصميم والإعلان، واستوديوهات التصوير، ودور الأزياء.",
      business: "فتح استوديو تصميم أو تصوير، أو بيع تصاميمك ومنتجاتك الفنية.",
      university: "بتقدر تكمل جامعة بالتخصصات المسموحة لمسار الفن والتصميم (دبلوم أو بكالوريوس تطبيقي)، واللي بيحددها مجلس التعليم العالي."
    }
  },

  AGR: {
    id: "AGR",
    name: "الزراعة",
    icon: "sprout",
    color: "#7FA14A",
    soft: "#EEF4E3",
    ink: "#476325",
    description: "بتتعلم الزراعة بطريقة عملية: الإنتاج النباتي والحيواني، وكيف تدير مشروع زراعي.",
    jobs: ["فني إنتاج نباتي", "فني إنتاج حيواني", "مشرف مزرعة أو مشتل", "صاحب مشروع زراعي"],
    study: ["الإنتاج النباتي", "الإنتاج الحيواني", "التطبيقات الزراعية العملية", "إدارة المشاريع الزراعية"],
    skills: ["العمل الميداني", "المسؤولية وإدارة الوقت", "الملاحظة والبحث", "العمل المستقل"],
    paths: {
      work: "في المزارع والمشاتل ومشاريع الإنتاج الحيواني.",
      business: "فتح مشروع زراعي أو مشتل أو مزرعة إنتاج.",
      university: "بتقدر تكمل جامعة بالتخصصات المسموحة لمسار الزراعة (دبلوم أو بكالوريوس تطبيقي)، واللي بيحددها مجلس التعليم العالي."
    }
  },

  HOS: {
    id: "HOS",
    name: "الضيافة",
    icon: "concierge-bell",
    color: "#C77DBA",
    soft: "#F7ECF5",
    ink: "#84407A",
    description: "بتتعلم كيف تستقبل الضيوف وتقدّم خدمة مميزة في الفنادق والمطاعم، وكيف تنْدار المنشآت الفندقية.",
    jobs: ["موظف استقبال فندقي", "موظف خدمة ضيوف", "مشرف مطعم", "منسّق فعاليات"],
    study: ["خدمة الضيوف والاستقبال", "خدمات الطعام والشراب", "إدارة الفنادق", "مهارات التواصل والضيافة"],
    skills: ["اللباقة والتواصل", "العمل تحت الضغط", "الترتيب والتنظيم", "العمل بفريق"],
    paths: {
      work: "في الفنادق والمطاعم وقاعات المناسبات.",
      business: "فتح مطعم أو مقهى أو خدمة تنظيم مناسبات.",
      university: "بتقدر تكمل جامعة بالتخصصات المسموحة لمسار الضيافة (دبلوم أو بكالوريوس تطبيقي)، واللي بيحددها مجلس التعليم العالي."
    }
  },

  BEA: {
    id: "BEA",
    name: "الشعر والتجميل",
    icon: "scissors",
    iconImage: "assets/fields/beauty/hairtools.webp",
    background: "assets/fields/it/background.webp",
    // مصففة الشعر تبتسم، ثم تسرّح شعر رأس التدريب من فوق لتحت، وترجع تبتسم (مثل GIF)
    art: [
      { src: "assets/fields/beauty/vanity.webp",    alt: "", left: 52, top: -2, width: 23, speed: 0,     motion: "" },
      { src: "assets/fields/beauty/hairtools.webp", alt: "", left: 78, top: 2,  width: 19, speed: -0.15, motion: "spin" },
      { src: "assets/fields/beauty/makeup.webp",    alt: "", left: 75, top: 42, width: 24, speed: -0.08, motion: "float" },
      { src: "assets/fields/beauty/haircare.webp",  alt: "", left: 54, top: 70, width: 18, speed: -0.1,  motion: "drift" },
      {
        src: "assets/fields/beauty/frames/smile.webp", alt: "مصففة شعر تسرّح شعر رأس التدريب",
        left: 4, top: -8, width: 38, speed: 0.05, motion: "",
        frames: ["smile", "brush", "brush-b", "brush-c", "brush-b", "brush", "smile-b"].map((n) => `assets/fields/beauty/frames/${n}.webp`),
        frameMs: [1300, 350, 350, 450, 350, 350, 1100]
      }
    ],
    color: "#EC8FB9",
    soft: "#FDEDF4",
    ink: "#A33D6D",
    description: "بتتعلم العناية بالشعر والبشرة والتجميل بطريقة احترافية وآمنة، وكيف تتعامل مع العملاء.",
    jobs: ["مصفف شعر", "خبير تجميل ومكياج", "أخصائي عناية بالبشرة", "صاحب صالون"],
    study: ["العناية بالشعر وتصفيفه", "العناية بالبشرة", "المكياج", "الصحة والسلامة في الصالون"],
    skills: ["الدقة والذوق", "التواصل مع العملاء", "الالتزام بالنظافة والسلامة", "الإبداع"],
    paths: {
      work: "في صالونات التجميل ومراكز العناية.",
      business: "فتح صالون تجميل أو تقديم خدمات تجميل خاصة.",
      university: "بتقدر تكمل جامعة بالتخصصات المسموحة لمسار الشعر والتجميل (دبلوم أو بكالوريوس تطبيقي)، واللي بيحددها مجلس التعليم العالي."
    }
  },

  CON: {
    id: "CON",
    name: "الإنشاءات والبيئة العمرانية",
    icon: "brick-wall",
    iconImage: "assets/fields/construction/helmet.webp",
    background: "assets/fields/it/background.webp",
    // المهندسة تقرأ من التابلت، ترفع رأسها وتلوّح، ثم تعود للتابلت (مثل GIF)
    art: [
      { src: "assets/fields/construction/construction.webp", alt: "", left: 44, top: 14, width: 52, speed: 0,     motion: "" },
      { src: "assets/fields/construction/compass.webp",      alt: "", left: 84, top: -2, width: 12, speed: -0.15, motion: "spin" },
      { src: "assets/fields/construction/helmet.webp",       alt: "", left: 38, top: 72, width: 13, speed: -0.08, motion: "float" },
      {
        src: "assets/fields/construction/frames/read.webp", alt: "مهندسة موقع تقرأ مخطط البناء على التابلت",
        left: 12, top: -10, width: 30, speed: 0.05, motion: "",
        frames: ["read", "read-b", "read-c", "look", "smile", "wave", "smile", "look"].map((n) => `assets/fields/construction/frames/${n}.webp`),
        frameMs: [1300, 180, 180, 160, 300, 1500, 160, 160]
      }
    ],
    color: "#C9925A",
    soft: "#F8EFE5",
    ink: "#7A5228",
    description: "بتتعلم أساسيات البناء والتشييد، وقراءة المخططات، ومواد البناء، والسلامة في مواقع العمل.",
    jobs: ["مراقب موقع", "فني بناء وتشطيبات", "مساعد مهندس موقع", "فني قياس ومساحة"],
    study: ["مبادئ البناء والتشييد", "قراءة المخططات", "مواد البناء", "السلامة في مواقع العمل"],
    skills: ["الدقة في القياس", "العمل الميداني", "الالتزام بالسلامة", "العمل بفريق"],
    paths: {
      work: "في شركات المقاولات ومواقع البناء.",
      business: "تقديم خدمات تشطيب وصيانة مبانٍ.",
      university: "بتقدر تكمل جامعة بالتخصصات المسموحة لمسار الإنشاءات والبيئة العمرانية (دبلوم أو بكالوريوس تطبيقي)، واللي بيحددها مجلس التعليم العالي."
    }
  },

  TOU: {
    id: "TOU",
    name: "السفر والسياحة",
    icon: "luggage",
    color: "#5AA9C9",
    soft: "#E6F4F8",
    ink: "#276B85",
    description: "بتتعلم عن قطاع السياحة والسفر، والمواقع السياحية، وكيف تخدم السائح وتنظّم الرحلات.",
    jobs: ["مرشد سياحي", "موظف مكتب سياحة وسفر", "منظّم رحلات", "موظف خدمة عملاء في السياحة"],
    study: ["قطاع السياحة والسفر", "الوجهات والمواقع السياحية", "الإرشاد السياحي", "خدمة العملاء وتنظيم الرحلات"],
    skills: ["التواصل واللغات", "التخطيط والتنظيم", "التعامل مع الناس", "حب الاستكشاف"],
    paths: {
      work: "في مكاتب السياحة والسفر والمواقع السياحية.",
      business: "فتح مكتب سياحة أو تنظيم رحلات وجولات.",
      university: "بتقدر تكمل جامعة بالتخصصات المسموحة لمسار السفر والسياحة (دبلوم أو بكالوريوس تطبيقي)، واللي بيحددها مجلس التعليم العالي."
    }
  },

  ESP: {
    id: "ESP",
    name: "الرياضات الإلكترونية وتقنياتها",
    icon: "trophy",
    color: "#6C7CF0",
    soft: "#ECEEFE",
    ink: "#3B44B0",
    description: "بيعرّفك على عالم الرياضات الإلكترونية: تنظيم البطولات، وصناعة المحتوى، والجانب التقني والتجاري للألعاب.",
    jobs: ["منظّم بطولات وفعاليات", "صانع محتوى ألعاب", "فني دعم تقني للفعاليات", "مدير مجتمع ألعاب"],
    study: ["صناعة الرياضات الإلكترونية", "تنظيم الفعاليات والبطولات", "صناعة المحتوى والبث", "الجوانب التقنية للألعاب"],
    skills: ["العمل بفريق", "التخطيط والتنظيم", "المهارات التقنية", "التواصل مع الجمهور"],
    paths: {
      work: "في شركات الألعاب والفعاليات والإعلام الرقمي.",
      business: "تنظيم بطولات وفعاليات ألعاب أو صناعة محتوى.",
      university: "بتقدر تكمل جامعة بالتخصصات المسموحة لمسار الرياضات الإلكترونية (دبلوم أو بكالوريوس تطبيقي)، واللي بيحددها مجلس التعليم العالي."
    }
  },

  HSC: {
    id: "HSC",
    name: "الرعاية الصحية والاجتماعية",
    icon: "heart-pulse",
    iconImage: "assets/fields/health/care.webp",
    isNew: true, // اعتمدته الوزارة حديثًا
    background: "assets/fields/it/background.webp",
    // مقدّمة الرعاية تساعد الجدة على القيام من الكرسي والمشي، ثم تعيدها لتجلس
    art: [
      { src: "assets/fields/health/care.webp",       alt: "", left: 57, top: 2,  width: 25, speed: 0,     motion: "" },
      { src: "assets/fields/health/wheelchair.webp", alt: "", left: 83, top: -2, width: 15, speed: -0.15, motion: "float" },
      { src: "assets/fields/health/armchair.webp",   alt: "", left: 82, top: 42, width: 16, speed: -0.1,  motion: "drift" },
      { src: "assets/fields/health/toys.webp",       alt: "", left: 58, top: 62, width: 21, speed: -0.08, motion: "float" },
      {
        src: "assets/fields/health/frames/sit.webp", alt: "مقدّمة رعاية تساعد جدة على القيام من الكرسي والمشي بالعكازة",
        left: 4, top: -6, width: 50, speed: 0.05, motion: "",
        frames: ["sit", "sit-b", "rise", "stand", "walk", "stand", "rise", "sit-b"].map((n) => `assets/fields/health/frames/${n}.webp`),
        frameMs: [1400, 500, 450, 500, 1500, 450, 450, 500]
      }
    ],
    color: "#E2697A",
    soft: "#FCEBEE",
    ink: "#9C2F40",
    description: "بتتعلم كيف تقدّم الدعم والرعاية للناس اللي بيحتاجوا مساعدة لأسباب صحية أو نفسية أو اجتماعية: كبار السن، والأطفال، وذوي الإعاقة، وتحسّن نوعية حياتهم.",
    jobs: ["مساعد رعاية صحية", "مقدّم رعاية لكبار السن", "مساعد في مراكز ذوي الإعاقة", "مساعد اجتماعي في المؤسسات"],
    study: [
      "النمو عبر مراحل الحياة",
      "التشريح وعلم وظائف الأعضاء للرعاية الصحية",
      "الحفاظ على نمط حياة صحي",
      "التدريب العملي في مؤسسات الرعاية"
    ],
    skills: ["التعاطف والصبر", "التواصل مع الناس", "الملاحظة والمسؤولية", "العمل بفريق"],
    paths: {
      work: "في مؤسسات الرعاية الصحية والاجتماعية بالقطاعين العام والخاص.",
      business: "تقديم خدمات رعاية منزلية لكبار السن أو مركز دعم مجتمعي.",
      university: "بتقدر تكمل جامعة بالتخصصات المسموحة لمسار الرعاية الصحية والاجتماعية (دبلوم أو بكالوريوس تطبيقي)، واللي بيحددها مجلس التعليم العالي."
    }
  },

  SPO: {
    id: "SPO",
    name: "الرياضة",
    icon: "dumbbell",
    iconImage: "assets/fields/sport/medal.webp",
    background: "assets/fields/it/background.webp",
    // اللاعبة تمسك الكرة، تنزل استعدادًا، ترفعها، تقفز وترميها، ثم ترجع (مثل GIF)
    art: [
      { src: "assets/fields/sport/hoop.webp",      alt: "", left: 46, top: -2, width: 27, speed: 0,     motion: "" },
      { src: "assets/fields/sport/medal.webp",     alt: "", left: 79, top: 0,  width: 12, speed: -0.15, motion: "spin" },
      { src: "assets/fields/sport/stopwatch.webp", alt: "", left: 79, top: 36, width: 16, speed: -0.08, motion: "float" },
      { src: "assets/fields/sport/gear.webp",      alt: "", left: 72, top: 66, width: 23, speed: -0.1,  motion: "drift" },
      {
        src: "assets/fields/sport/frames/stand.webp", alt: "لاعبة كرة سلة تقفز وترمي الكرة",
        left: 9, top: -10, width: 30, speed: 0.05, motion: "",
        frames: ["stand", "ready", "aim", "jump", "release", "release", "stand"].map((n) => `assets/fields/sport/frames/${n}.webp`),
        frameMs: [1300, 320, 300, 200, 500, 400, 200]
      }
    ],
    isNew: true, // اعتمدته الوزارة حديثًا
    color: "#3FA7A0",
    soft: "#E4F5F3",
    ink: "#1F6A64",
    description: "بتتعلم عن التدريب الرياضي واللياقة البدنية: جسم الإنسان، والتغذية، وتصميم برامج التمارين، وإدارة المنشآت الرياضية.",
    jobs: ["مدرب لياقة بدنية", "مدرب شخصي", "مساعد في إدارة نادٍ رياضي", "منظّم أنشطة رياضية"],
    study: [
      "مبادئ اللياقة البدنية واختبارها",
      "التشريح وعلم وظائف الأعضاء للرياضة",
      "التغذية للنشاط البدني",
      "التدريب الشخصي وتصميم البرامج"
    ],
    skills: ["القيادة والتحفيز", "العمل الجماعي", "التواصل الفعّال", "الالتزام والانضباط"],
    paths: {
      work: "في الأندية والصالات الرياضية ومراكز اللياقة.",
      business: "فتح صالة لياقة أو تقديم تدريب شخصي.",
      university: "بتقدر تكمل جامعة بالتخصصات المسموحة لمسار الرياضة (دبلوم أو بكالوريوس تطبيقي)، واللي بيحددها مجلس التعليم العالي."
    }
  }
};

/* ترتيب عرض التخصصات */
/* أولًا التخصصات المتوفرة في مدارس لواء سحاب، ثم باقي تخصصات الوزارة (14 تخصص) */
const FIELD_ORDER = ["IT", "BUS", "CARE", "ENG", "MEDIA", "ART", "HSC", "SPO", "BEA", "CON", "AGR", "HOS", "TOU", "ESP"];
/* التخصصات التي لها مشهد كامل (والباقي يظهر كبطاقات في قسم «تخصصات أخرى») */
const MAIN_FIELDS = ["IT", "BUS", "CARE", "ENG", "MEDIA", "ART", "HSC", "SPO", "BEA", "CON"]; // كل تخصصات سحاب

/* غلاف كرت كل تخصص بالدليل: رسمات من نفس مشهد التخصص، من الخلف للأمام.
   left / bottom / width = نسب مئوية من مساحة الرسمة */
const FIELD_COVERS = {
  IT:    [{ src: "it/desktop", left: 3, bottom: 13, width: 84 }, { src: "it/phone", left: 73, bottom: 3, width: 24 }],
  BUS:   [{ src: "business/chart", left: 3, bottom: 3, width: 58 }, { src: "business/frames/stand", left: 55, bottom: 2, width: 45 }],
  CARE:  [{ src: "care/teddy-book", left: 2, bottom: 3, width: 46 }, { src: "care/frames/read", left: 41, bottom: 2, width: 56 }],
  ENG:   [{ src: "engineering/gears", left: 2, bottom: 3, width: 42 }, { src: "engineering/frames/smile", left: 37, bottom: 2, width: 60 }],
  MEDIA: [{ src: "media/editing", left: 2, bottom: 3, width: 62 }, { src: "media/frames/stand", left: 60, bottom: 2, width: 36 }],
  ART:   [{ src: "art/easel", left: 6, bottom: 3, width: 47 }, { src: "art/frames/pose", left: 54, bottom: 2, width: 41 }],
  HSC:   [{ src: "health/frames/sit", left: 8, bottom: 2, width: 84 }],
  SPO:   [{ src: "sport/hoop", left: 4, bottom: 3, width: 56 }, { src: "sport/frames/stand", left: 55, bottom: 2, width: 43 }],
  BEA:   [{ src: "beauty/vanity", left: 4, bottom: 3, width: 44 }, { src: "beauty/frames/smile", left: 45, bottom: 2, width: 50 }],
  CON:   [{ src: "construction/construction", left: -4, bottom: 3, width: 84 }, { src: "construction/frames/read", left: 62, bottom: 2, width: 38 }]
};

/* ---------- نافذة تفاصيل التخصص ----------
   JOB_ICONS: أيقونة لكل مهنة بنفس ترتيب jobs
   WINDOW_ART: رسمات التخصصات اللي ما إلها art (نفس طريقة art)
   ART_ASPECT: نسبة عرض صندوق الرسمات لارتفاعه، محسوبة بحيث ما ينقص إشي من الشخصية (عدّلها إذا غيّرت art)
*/
const JOB_ICONS = {
  IT: ["code-xml", "network", "shield-check", "chart-column"],
  BUS: ["megaphone", "shopping-bag", "headset", "lightbulb"],
  CARE: ["blocks", "school", "party-popper", "baby"],
  ENG: ["zap", "cpu", "car", "factory"],
  MEDIA: ["film", "video", "clapperboard", "mic"],
  ART: ["pen-tool", "camera", "shirt", "app-window"],
  HSC: ["stethoscope", "heart-handshake", "accessibility", "users"],
  SPO: ["dumbbell", "user-check", "building-2", "calendar-check"],
  BEA: ["scissors", "brush", "sparkles", "store"],
  CON: ["hard-hat", "paint-roller", "clipboard-check", "ruler"],
  AGR: ["sprout", "egg", "trees", "tractor"],
  HOS: ["concierge-bell", "smile", "utensils", "calendar-check"],
  TOU: ["map", "plane", "route", "headset"],
  ESP: ["trophy", "gamepad-2", "wrench", "users"]
};

const WINDOW_ART = {
  AGR: [
    { src: "assets/quiz/tree.svg", left: 0, top: 6, width: 44, motion: "" },
    { src: "assets/quiz/barn.svg", left: 30, top: 22, width: 62, motion: "" },
    { src: "assets/quiz/wheat.svg", left: 73, top: 44, width: 26, motion: "float" }
  ],
  HOS: [
    { src: "assets/quiz/cloche.svg", left: 24, top: 20, width: 60, motion: "" },
    { src: "assets/quiz/bell.svg", left: 0, top: 48, width: 30, motion: "float" },
    { src: "assets/fields/health/armchair.webp", left: 78, top: 42, width: 24, motion: "" }
  ],
  TOU: [
    { src: "assets/quiz/map.svg", left: 22, top: 6, width: 62, motion: "" },
    { src: "assets/quiz/suitcase.svg", left: 0, top: 40, width: 40, motion: "" },
    { src: "assets/fields/media/camera.webp", left: 78, top: 50, width: 24, motion: "float" }
  ],
  ESP: [
    { src: "assets/fields/it/desktop.webp", left: 22, top: 0, width: 58, motion: "" },
    { src: "assets/quiz/gamepad.svg", left: 4, top: 50, width: 40, motion: "float" },
    { src: "assets/fields/sport/medal.webp", left: 80, top: 8, width: 18, motion: "" }
  ]
};

const ART_ASPECT = { IT: 2.1, BUS: 1.23, CARE: 1.38, ENG: 1.72, MEDIA: 1.34, ART: 1.34, BEA: 1.5, CON: 1.49, HSC: 1.88, SPO: 1.55, AGR: 1.51, HOS: 1.6, TOU: 1.8, ESP: 1.5 };

/* ---------- أسئلة الاختبار ----------
   الاختبار متفرّع: كل طالب بيشوف 6 أسئلة.
   1) QUIZ_GENERAL: 3 أسئلة عامة للكل، وكل خيار فيها لمجموعة تخصصات (QUIZ_GROUPS).
   2) QUIZ_DEEP: 3 أسئلة أدق من المجموعة الأقرب للطالب، وكل خيار فيها لتخصص واحد.
   بأول سؤال أدق في زر «ولا وحدة بتشبهني» بينقل الطالب لثاني أقرب مجموعة (بيصيروا 7 أسئلة).
   السؤال الثالث بكل مرحلة وزنه أعلى (QUIZ_WEIGHTS)، فما بيصير تعادل.
   - text: النص | image: الرسمة من assets | color: التخصص اللي بياخذ الخيار لونه
   - next: المجموعة البديلة إذا كل أجوبة الطالب كانت من نفس المجموعة
   عند التعديل: كل مجموعة لازم يكون فيها تخصص واحد على الأقل متوفر بسحاب، وكل سؤال أدق فيه خيار لكل تخصص بالمجموعة.
   ترتيب الخيارات يُخلط تلقائيًا عند العرض.
*/
const QUIZ_WEIGHTS = [1, 1, 1.5];

const QUIZ_GROUPS = {
  TECH: { name: "تقنية", color: "IT", next: "CREATE" },
  BUILD: { name: "بناء وتصنيع", color: "ENG", next: "ACTIVE" },
  CARE: { name: "رعاية", color: "CARE", next: "PEOPLE" },
  CREATE: { name: "إبداع", color: "ART", next: "TECH" },
  PEOPLE: { name: "ناس وأعمال", color: "BUS", next: "CARE" },
  ACTIVE: { name: "حركة وطبيعة", color: "SPO", next: "BUILD" }
};

const QUIZ_GENERAL = [
  {
    text: "يوم مفتوح بالمدرسة، وين بتروح أول إشي؟",
    options: [
      { id: "TECH", text: "مختبر الحاسوب", image: "fields/it/desktop.webp" },
      { id: "BUILD", text: "ورشة العدد والأدوات", image: "fields/engineering/gears.webp" },
      { id: "CARE", text: "زاوية الإسعاف ومساعدة الصغار", image: "fields/care/icon-firstaid.webp" },
      { id: "CREATE", text: "ركن الرسم والتصميم", image: "fields/art/palette.webp" },
      { id: "PEOPLE", text: "بازار البيع واستقبال الزوار", image: "fields/business/handshake.webp" },
      { id: "ACTIVE", text: "الملعب والساحة", image: "fields/sport/hoop.webp" }
    ]
  },
  {
    text: "صارت مشاكل بنشاط المدرسة، أي وحدة بتحلّها؟",
    options: [
      { id: "TECH", text: "شاشة العرض ما اشتغلت", image: "fields/media/tablet.webp" },
      { id: "BUILD", text: "المنصة انكسرت", image: "fields/engineering/icon-gear.webp" },
      { id: "CARE", text: "طفل خايف وبيبكي", image: "fields/care/teddy-book.webp" },
      { id: "CREATE", text: "المكان شكله ممل", image: "fields/art/frames/paint.webp" },
      { id: "PEOPLE", text: "الضيوف وصلوا وما حدا استقبلهم", image: "fields/business/frames/present-c.webp" },
      { id: "ACTIVE", text: "المسابقات برّا بدها حدا يقودها", image: "fields/sport/stopwatch.webp" }
    ]
  },
  {
    text: "بدك تتدرّب أسبوع بشغل حقيقي، وين بتختار؟",
    options: [
      { id: "TECH", text: "شركة برامج وألعاب", image: "fields/it/phone.webp" },
      { id: "BUILD", text: "ورشة أو موقع بناء", image: "fields/construction/helmet.webp" },
      { id: "CARE", text: "مركز رعاية", image: "fields/health/care.webp" },
      { id: "CREATE", text: "استوديو تصميم", image: "fields/art/easel.webp" },
      { id: "PEOPLE", text: "شركة أو فندق", image: "fields/business/icon-briefcase.webp" },
      { id: "ACTIVE", text: "نادي رياضي أو مزرعة أو رحلات", image: "fields/sport/gear.webp" }
    ]
  }
];

const QUIZ_DEEP = {
  TECH: [
    {
      text: "فريقك بيعمل لعبة، أي جزء بتستلم؟",
      options: [
        { id: "IT", text: "تكتب الكود اللي بيشغّلها", image: "fields/it/icon-code.webp" },
        { id: "ESP", text: "تنظّم بطولة عليها", image: "fields/sport/medal.webp" },
        { id: "MEDIA", text: "تعمل فيديو الإعلان تبعها", image: "fields/media/camera.webp" }
      ]
    },
    {
      text: "شو بيشدّك تعرفه أكثر؟",
      options: [
        { id: "IT", text: "كيف تحمي الأجهزة من الاختراق", image: "fields/it/server.webp" },
        { id: "ESP", text: "كيف بتنعمل بطولات الألعاب", image: "quiz/gamepad.svg" },
        { id: "MEDIA", text: "كيف ينعمل المونتاج والصوت", image: "fields/media/editing.webp" }
      ]
    },
    {
      text: "أي يوم شغل بيناسبك أكثر؟",
      options: [
        { id: "IT", text: "تلاقي الغلط بالبرنامج وتصلّحه", image: "fields/it/chip.webp" },
        { id: "ESP", text: "تجهّز أجهزة البطولة وبثها المباشر", image: "fields/media/mic.webp" },
        { id: "MEDIA", text: "تصوّر فيديو وتجهّزه للنشر", image: "fields/media/frames/shoot.webp" }
      ]
    }
  ],
  BUILD: [
    {
      text: "قدّامك مشروع، أي جزء بتمسكه؟",
      options: [
        { id: "ENG", text: "تشغّل الماتور وتعرف ليش وقف", image: "fields/engineering/vehicle.webp" },
        { id: "CON", text: "تقرأ مخطط البيت وتتابع بناه", image: "fields/construction/frames/read.webp" },
        { id: "AGR", text: "تجهّز مشتل وتتابع نموّه", image: "quiz/sprout.svg" }
      ]
    },
    {
      text: "شو بيشدّك تعرفه أكثر؟",
      options: [
        { id: "ENG", text: "كيف بتشتغل الدوائر الكهربائية", image: "fields/engineering/circuit.webp" },
        { id: "CON", text: "شو المواد اللي بتخلي البناية قوية", image: "fields/construction/construction.webp" },
        { id: "AGR", text: "شو بيحتاج الزرع عشان ينتج أكثر", image: "quiz/wheat.svg" }
      ]
    },
    {
      text: "أي يوم شغل بيناسبك أكثر؟",
      options: [
        { id: "ENG", text: "تصلّح سيارة أو جهاز بالورشة", image: "fields/engineering/frames/work.webp" },
        { id: "CON", text: "تاخذ قياسات بموقع بناء", image: "fields/construction/compass.webp" },
        { id: "AGR", text: "تشرف على مزرعة", image: "quiz/barn.svg" }
      ]
    }
  ],
  CARE: [
    {
      text: "مين بتحب تساعد أول؟",
      options: [
        { id: "CARE", text: "طفل بأول يوم إله بالروضة", image: "fields/care/blocks.webp" },
        { id: "HSC", text: "كبير سن بده مساعدة بيومه", image: "fields/health/frames/sit.webp" },
        { id: "SPO", text: "شخص بده يرجّع لياقته", image: "fields/sport/frames/stand.webp" }
      ]
    },
    {
      text: "شو بيشدّك تعرفه أكثر؟",
      options: [
        { id: "CARE", text: "كيف الطفل بيتعلّم من اللعب", image: "fields/health/toys.webp" },
        { id: "HSC", text: "كيف نعتني بشخص مريض", image: "fields/care/stethoscope.webp" },
        { id: "SPO", text: "كيف ينعمل برنامج تمارين وتغذية", image: "fields/sport/gear.webp" }
      ]
    },
    {
      text: "أي يوم شغل بيناسبك أكثر؟",
      options: [
        { id: "CARE", text: "تجهّز نشاطات لصف روضة", image: "fields/care/frames/read.webp" },
        { id: "HSC", text: "تتابع احتياجات الناس بمركز رعاية", image: "fields/health/wheelchair.webp" },
        { id: "SPO", text: "تدرّب ناس بنادي رياضي", image: "fields/sport/stopwatch.webp" }
      ]
    }
  ],
  CREATE: [
    {
      text: "عندكم حفلة، شو بتستلم؟",
      options: [
        { id: "ART", text: "تصمّم بطاقة الدعوة", image: "fields/art/sketchbook.webp" },
        { id: "MEDIA", text: "تصوّرها وتعمل منها فيديو", image: "fields/media/camera.webp" },
        { id: "BEA", text: "تعمل التسريحات والمكياج", image: "fields/beauty/makeup.webp" }
      ]
    },
    {
      text: "شو بيشدّك تعرفه أكثر؟",
      options: [
        { id: "ART", text: "كيف ينعمل شعار أو قطعة ملابس", image: "fields/art/shapes.webp" },
        { id: "MEDIA", text: "كيف تحكي قصة بفيديو وصوت", image: "fields/media/editing.webp" },
        { id: "BEA", text: "كيف تعتني بالشعر والبشرة صح", image: "fields/beauty/haircare.webp" }
      ]
    },
    {
      text: "أي يوم شغل بيناسبك أكثر؟",
      options: [
        { id: "ART", text: "تصمّم إعلان أو واجهة موقع", image: "fields/media/tablet.webp" },
        { id: "MEDIA", text: "تسجّل حلقة بودكاست وتمنتجها", image: "fields/media/mic.webp" },
        { id: "BEA", text: "تغيّر ستايل زبون بالصالون", image: "fields/beauty/frames/brush.webp" }
      ]
    }
  ],
  PEOPLE: [
    {
      text: "بدكم تفتحوا فندق صغير، أي جزء بتستلم؟",
      options: [
        { id: "BUS", text: "خطة المشروع والتسويق", image: "fields/business/chart.webp" },
        { id: "HOS", text: "استقبال الضيوف وخدمتهم", image: "quiz/bell.svg" },
        { id: "TOU", text: "رحلات الضيوف وجولاتهم", image: "quiz/suitcase.svg" }
      ]
    },
    {
      text: "شو بيشدّك تعرفه أكثر؟",
      options: [
        { id: "BUS", text: "كيف الفكرة بتصير مشروع بيربح", image: "fields/business/coins.webp" },
        { id: "HOS", text: "كيف ينْدار مطعم أو فندق", image: "quiz/cloche.svg" },
        { id: "TOU", text: "كيف تعرّف سائح على الأردن", image: "quiz/map.svg" }
      ]
    },
    {
      text: "أي يوم شغل بيناسبك أكثر؟",
      options: [
        { id: "BUS", text: "تسوّق لمنتج وتتابع مبيعاته", image: "fields/business/calculator.webp" },
        { id: "HOS", text: "تتأكد إن كل ضيف مرتاح", image: "fields/health/armchair.webp" },
        { id: "TOU", text: "ترتّب رحلة لمجموعة سياح", image: "hero/road.webp" }
      ]
    }
  ],
  ACTIVE: [
    {
      text: "طالعين رحلة مدرسية، شو بتستلم؟",
      options: [
        { id: "SPO", text: "الألعاب والتحديات الرياضية", image: "fields/sport/medal.webp" },
        { id: "TOU", text: "الأماكن اللي بنزورها", image: "quiz/map.svg" },
        { id: "AGR", text: "نشاط زراعة الأشجار", image: "quiz/tree.svg" }
      ]
    },
    {
      text: "شو بيشدّك تعرفه أكثر؟",
      options: [
        { id: "SPO", text: "كيف الجسم بيصير أقوى", image: "fields/sport/frames/aim.webp" },
        { id: "TOU", text: "قصص الأماكن السياحية", image: "hero/mountains-near.webp" },
        { id: "AGR", text: "كيف تزرع وتربّي حيوانات", image: "quiz/sprout.svg" }
      ]
    },
    {
      text: "أي يوم شغل بيناسبك أكثر؟",
      options: [
        { id: "SPO", text: "تدرّب فريق رياضي", image: "fields/sport/frames/ready.webp" },
        { id: "TOU", text: "تكون مرشد لمجموعة سياح", image: "quiz/suitcase.svg" },
        { id: "AGR", text: "تشتغل بين الزرع والحيوانات", image: "quiz/barn.svg" }
      ]
    }
  ]
};

/* أيقونات Lucide اللي بتدور حول شارة النتيجة */
const RESULT_ICONS = {
  IT: ["gamepad-2", "puzzle", "laptop", "settings"],
  BUS: ["map", "clipboard-list", "coins", "trending-up"],
  CARE: ["heart-handshake", "blocks", "smile", "school"],
  ENG: ["wrench", "puzzle", "calculator", "hard-hat"],
  MEDIA: ["brush", "film", "palette", "sparkles"],
  ART: ["pen-tool", "frame", "clapperboard", "sparkles"],
  HSC: ["heart-handshake", "coffee", "leaf", "school"],
  SPO: ["trophy", "clipboard-list", "leaf", "mountain"],
  BEA: ["brush", "pen-tool", "palette", "sparkles"],
  CON: ["wrench", "hammer", "calculator", "building-2"],
  AGR: ["hammer", "leaf", "mountain", "trees"],
  HOS: ["map", "coffee", "luggage", "smile"],
  TOU: ["map", "camera", "coins", "mountain"],
  ESP: ["laptop", "film", "camera", "monitor"]
};



/* =========================================================
   المساعدة «مُرشدة» (Chatbot)
   تجاوب من هذه القائمة فقط، فلا تخترع معلومات.
   طريقة الإضافة: انسخي أي سؤال وعدّليه:
   - keywords: كلمات إذا وُجدت في سؤال الزائر يُختار هذا الجواب
               (اكتبيها بدون «ال» وبدون همزات، مثل: جامعه، اعمال)
   - answer: الجواب (استخدمي \n لسطر جديد، و • لنقطة في قائمة)
   - actions: (اختياري) أزرار تحت الجواب:
              "quiz" يفتح الاختبار، و "field:IT" يفتح تخصصًا
   - next: (اختياري) أسئلة مقترحة تظهر بعد الجواب
   أسئلة التخصصات (شو بدرس، المهارات، المهن، الجامعة…) تُجاب تلقائيًا
   من بيانات FIELDS أعلاه، فلا داعي لكتابتها هنا.
   ========================================================= */
const CHATBOT = {
  title: "اسأل مُرشدة",
  subtitle: "عن التخصصات والوحدات والجامعة والمدارس",
  greeting: "أهلًا! أنا مُرشدة 👋 اسألني أي إشي عن BTEC: التخصصات ووحداتها، المواد المشتركة، طريقة التقييم، الجامعة، أو وين بتدرس بسحاب. أو اختار سؤال من تحت.",
  placeholder: "اكتب سؤالك هون…",
  fallback: "سؤال حلو! بس لسّا ما بعرف جوابه 🙈 جرّب تسألني مثلًا:\n• «شو وحدات الهندسة؟»\n• «كيف بتنحسب علامة التوجيهي؟»\n• «وين بدرس الفن والتصميم للبنات؟»\nأو اسأل المرشد التربوي بمدرستك.",

  // الأسئلة المقترحة عند فتح المحادثة
  suggestions: [
    "شو هو BTEC؟",
    "شو التخصصات الموجودة؟",
    "وين بدرس تخصصي بسحاب؟",
    "بقدر أكمل جامعة؟",
    "كيف بتنحسب علامة التوجيهي؟",
    "شو وحدات تكنولوجيا المعلومات؟",
    "أي تخصص بناسبني؟",
    "شو المواد المشتركة؟"
  ],

  faq: [
    {
      keywords: ["btec", "بتك", "بي تيك", "شو هو", "تعليم مهني", "مهني"],
      answer: "BTEC مسار مهني قائم على المشاريع العملية: بتتعلم بالتطبيق والتجربة مش بس بالحفظ.\nالمستوى الثاني بالصف العاشر، والمستوى الثالث بالصفين الحادي عشر والثاني عشر.",
      next: ["شو التخصصات الموجودة؟", "شو الشهادات اللي باخدها؟", "بقدر أكمل جامعة؟"]
    },
    {
      keywords: ["مستوى", "مستويات", "صف", "عاشر", "حادي عشر", "ثاني عشر", "سنه", "سنين"],
      answer: "• المستوى الثاني: بالصف العاشر.\n• المستوى الثالث: بالصفين الحادي عشر والثاني عشر.",
      next: ["شو هو BTEC؟", "شو التخصصات الموجودة؟"]
    },
    {
      keywords: ["شهاده", "شهادات", "بيرسون", "pearson", "مزاوله", "معتمد", "معتمده"],
      answer: "خريج BTEC بياخد 3 شهادات:\n• الشهادة المدرسية من وزارة التربية والتعليم\n• شهادة BTEC معتمدة من Pearson\n• شهادة مزاولة مهنة",
      next: ["بقدر أكمل جامعة؟", "شو بشتغل بعد التخرج؟"]
    },
    {
      keywords: ["جامعه", "جامعات", "اكمل", "اكمال", "دراسه جامعيه", "كليه", "بكالوريوس"],
      answer: "أكيد! خريج BTEC بيقدر يلتحق بسوق العمل أو بالجامعة.\nعشان تدخل الجامعة لازم تقدّم الامتحان العام وتحصل على معدل القبول، والتخصصات المسموحة لكل مسار بيحددها مجلس التعليم العالي.",
      next: ["بقدر أكمل جامعة بعد تكنولوجيا المعلومات؟", "بقدر أكمل جامعة بعد الأعمال؟", "شو الشهادات اللي باخدها؟"]
    },
    {
      keywords: ["توجيهي", "معدل", "علامات", "قبول موحد", "شروط القبول"],
      answer: "علامة الثانوية العامة لطالب BTEC: 70% من مشاريعه العملية بالحادي عشر والثاني عشر (بيدققها مدققون خارجيون)، و30% من امتحان وزاري بأربع مواد مشتركة: العربي، الإنجليزي، التربية الإسلامية، تاريخ الأردن، بيقدّمه بعد الصف الثاني عشر بطريقة شبيهة بالتوجيهي.\nأما معدلات القبول الجامعي فبتتغيّر كل سنة، فاسأل المرشد التربوي بمدرستك عن آخر التعليمات 👍",
      next: ["بقدر أكمل جامعة؟", "شو الشهادات اللي باخدها؟"]
    },
    {
      keywords: ["تخصصات", "مجالات", "مسارات", "شو في", "شو موجود", "كم تخصص"],
      answer: "تخصصات BTEC المعتمدة من وزارة التربية والتعليم 14 تخصص.\nالمتوفر منها بمدارس لواء سحاب (10):\n• تكنولوجيا المعلومات\n• الأعمال\n• الرعاية والتعليم في الطفولة المبكرة\n• الهندسة\n• الوسائط الإبداعية\n• الفن والتصميم\n• الرعاية الصحية والاجتماعية\n• الرياضة\n• الشعر والتجميل\n• الإنشاءات والبيئة العمرانية\nوباقي التخصصات: الزراعة، الضيافة، السفر والسياحة، الرياضات الإلكترونية وتقنياتها.",
      actions: ["schools", "guide"],
      next: ["أي تخصص بناسبني؟"]
    },
    {
      keywords: ["بناسبني", "يناسبني", "اختار", "محتار", "مش عارف", "ما بعرف", "انسب", "اختبار", "احسن تخصص", "افضل تخصص", "احسن", "افضل"],
      answer: "عشان تعرف شو بيناسبك، جرّب الاختبار: 6 أسئلة بس، وبالآخر بطلعلك المجال الأقرب إلك 😉",
      actions: ["quiz"]
    },
    {
      keywords: ["فرق بين الوسائط", "فرق الوسائط", "وسائط والفن"],
      answer: "• الوسائط الإبداعية: إنتاج فيديو وصوت ومحتوى رقمي ووسائط تفاعلية.\n• الفن والتصميم: رسم، تصميم جرافيكي، تصوير فوتوغرافي، أزياء، وتصميم واجهات.\nالأول أقرب لصناعة المحتوى، والثاني لبناء التصميم نفسه.",
      actions: ["field:MEDIA", "field:ART"]
    },
    {
      keywords: ["فرق", "اكاديمي", "علمي", "ادبي", "عادي"],
      answer: "التعليم المهني (BTEC) بركّز على المشاريع العملية والتطبيق، وبتطلع منه بمهارات جاهزة لسوق العمل، وبتقدر كمان تكمل جامعة.\nأما المسار الأكاديمي فبركّز أكثر على الدراسة النظرية.",
      next: ["شو هو BTEC؟", "بقدر أكمل جامعة؟"]
    },
    {
      keywords: ["تقييم", "تقيم", "بنتقيم", "بتقيم", "امتحان", "امتحانات", "مشاريع", "مشروع عملي", "كيف بندرس", "طريقه الدراسه"],
      answer: "الدراسة بـ BTEC قائمة على المشاريع العملية:\n• 70% من العلامة على المشاريع العملية بالصفين الحادي عشر والثاني عشر، وبيدققها مدققون خارجيون.\n• 30% على المواد الثقافية المشتركة.\nيعني بتتعلم وإنت بتطبّق.",
      next: ["شو هو BTEC؟", "شو التخصصات الموجودة؟"]
    },
    {
      keywords: ["سوق العمل", "بعد التخرج", "شغل", "وظيفه", "وظايف", "اشتغل", "مهن"],
      answer: "خريج BTEC بيطلع بمهارات عملية بتساعده يشتغل مباشرة، أو يفتح مشروعه الخاص، أو يكمل جامعة.\nاسألني عن مهن تخصص معيّن، مثلًا: «شو مهن الهندسة؟»",
      next: ["شو مهن تكنولوجيا المعلومات؟", "شو مهن الرعاية الصحية والاجتماعية؟"]
    },
    {
      keywords: ["مشروع خاص", "مشروعي", "رياده", "ريادي", "افتح مشروع"],
      answer: "BTEC بيعلّمك مهارات عملية بتساعدك تبدأ مشروعك الخاص، زي ما بيقول شعار الملتقى: من المهارة إلى الريادة 💡\nاسألني عن مشروع تخصص معيّن، مثلًا: «مشروع خاص بالوسائط المتعددة».",
      next: ["مشروع خاص بالأعمال", "مشروع خاص بالهندسة"]
    },
    {
      keywords: ["تمريض", "ممرض", "ممرضه", "طب", "طبيب", "دكتور"],
      answer: "BTEC ما فيه تخصص تمريض أو طب، بس الأقرب إله «الرعاية الصحية والاجتماعية»: بتتعلم تقدّم الرعاية والدعم لكبار السن والأطفال وذوي الإعاقة.\nوبلواء سحاب متوفر (تخصص مستحدث) في رفيدة الأسلمية الثانوية الشاملة للبنات.",
      actions: ["field:HSC", "schools"]
    },
    {
      keywords: ["مدرسه", "مدارس", "سحاب", "وين بدرس", "وين ادرس", "اقرب مدرسه", "خريطه"],
      answer: "بلواء سحاب في 10 مدارس فيها تخصصات BTEC، حسب خريطة وزارة التربية والتعليم.\nاختار التخصص بقسم «مدارس سحاب» وبتطلعلك المدارس اللي بتدرّسه وموقعها على الخريطة.\nأو اسألني مثلًا: «وين بدرس الهندسة؟»",
      actions: ["schools"],
      next: ["وين بدرس تكنولوجيا المعلومات؟", "وين بدرس الفن والتصميم؟"]
    },
    {
      keywords: ["مين انتي", "مين انت", "شو اسمك", "اسمك", "مرشده"],
      answer: "أنا مُرشدة 😊 دليلك بموقع «مساري المهني». بساعدك تكتشف مسارك وبجاوبك عن تخصصات BTEC.",
      next: ["شو هو BTEC؟", "أي تخصص بناسبني؟"]
    },
    {
      keywords: ["مين عمل", "مين صمم", "الموقع", "المشروع", "طالبات", "المدرسه"],
      answer: "هاد الموقع صممته وبرمجته طالبات تخصص تكنولوجيا المعلومات BTEC في مدرسة أم عمارة الثانوية الشاملة للبنات، بإشراف المعلمة رغد يحيى نوفل 💜"
    },
    {
      keywords: ["مرحبا", "مرحبتين", "هلا", "اهلا", "السلام", "هاي", "صباح", "مساء"],
      answer: "أهلين فيك! 👋 شو حابب تعرف؟",
      next: ["شو هو BTEC؟", "شو التخصصات الموجودة؟", "أي تخصص بناسبني؟"]
    },
    {
      keywords: ["شكرا", "يسلمو", "مشكوره", "مشكور", "تسلمي", "ثانكس"],
      answer: "العفو! 💜 بالتوفيق بمسارك."
    }
  ]
};
