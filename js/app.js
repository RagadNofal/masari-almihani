/* =========================================================
   ملف المنطق – app.js
   الموقع صفحة واحدة طويلة على شكل رحلة:
   الرئيسية ← الاختبار ← النتيجة ← دليل التخصصات ← مدارس سحاب
   - GSAP + ScrollTrigger: حركات السكرول وطبقات البارالاكس.
   - الشخصية «مُرشدة» ترافق الزائر وتغيّر وضعيتها حسب القسم.
   كل النصوص والأسئلة موجودة في data.js، والرسومات في scenes.js
   ========================================================= */

(function () {
  "use strict";

  /* ---------- أدوات مساعدة ---------- */
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger, window.ScrollToPlugin || {});
  // على الموبايل: شريط العنوان لما يختفي ويرجع ما يعيد حساب الحركات (كان يعمل قفزات)
  if (hasGSAP) ScrollTrigger.config({ ignoreMobileResize: true });

  let currentKey = "home"; // القسم الظاهر حاليًا (home / quiz / result / btec / field / schools)

  const icon = (name) => `<i data-lucide="${name}" aria-hidden="true"></i>`;
  const fieldStyle = (f) => `--c:${f.color};--c-soft:${f.soft};--c-ink:${f.ink}`;
  // أيقونة التخصص: صورة مرسومة إن وُجدت (iconImage)، وإلا أيقونة Lucide
  const fieldIcon = (f) => (f.iconImage ? `<img src="${f.iconImage}" alt="">` : icon(f.icon));
  const iconClass = (f) => (f.iconImage ? " is-img" : "");
  const refreshIcons = () => { if (window.lucide) window.lucide.createIcons(); };
  const siteUrl = () => SITE.url || location.href.split("#")[0];

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // سكرول ناعم إلى قسم معيّن، ثم تنفيذ دالة عند الوصول
  function scrollToTarget(target, onDone) {
    const el = typeof target === "string" ? $(target) : target;
    if (!el) return;
    if (hasGSAP && window.ScrollToPlugin && !reducedMotion) {
      gsap.to(window, { duration: 1.2, ease: "power2.inOut", scrollTo: { y: el, autoKill: false }, onComplete: onDone });
    } else {
      el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      if (onDone) setTimeout(onDone, reducedMotion ? 0 : 900);
    }
  }

  /* =========================================================
     مشغّل الإطارات: يجعل الشخصية تتحرك مثل صورة GIF
     يبدّل صورة <img> بين إطارات الحركة حسب المدة المحددة لكل إطار
     ========================================================= */

  // هيكل مُرشدة: قطع شفافة فوق بعضها، وكل مفصل (كتف، كوع، رسغ، رقبة) يدور لحاله بحركة ناعمة من GSAP
  function Rig(root) {
    const still = { play() {}, walk() {}, nod() {}, sleep() {} };
    if (!hasGSAP || reducedMotion) return still; // تبقى الصورة الثابتة الموجودة في الصفحة

    const { path, layers, joints } = MASCOT.rig;
    const group = (parent, joint) => {
      const g = document.createElement("span");
      g.className = "rig-g";
      if (joint) g.style.transformOrigin = `${joints[joint][0]}% ${joints[joint][1]}%`;
      parent.append(g);
      return g;
    };
    const images = [];
    const layer = (parent, name) => {
      const img = new Image();
      const [x, y, w, h] = layers[name];
      img.alt = ""; img.draggable = false; img.className = "rig-i";
      img.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
      img.src = path + name + ".webp";
      images.push(img);
      parent.append(img);
      return img;
    };

    const stage = document.createElement("span");
    stage.className = "rig-stage";
    const walkG = group(stage, "feet"), jumpG = group(walkG, "feet"), breathG = group(jumpG, "feet");

    // كل إيد: الكتف > الكوع > الرسغ، ومعها أكثر من شكل للكف
    const makeArm = (side, hands) => {
      const sway = group(breathG, "s" + side), shoulder = group(sway, "s" + side);
      layer(shoulder, "upper-" + side);
      const elbow = group(shoulder, "e" + side), wrist = group(elbow, "w" + side);
      layer(elbow, "fore-" + side);
      const arm = { side, dir: side === "l" ? 1 : -1, sway, shoulder, elbow, wrist, hands: {} };
      hands.forEach((h) => { arm.hands[h] = layer(wrist, `${h}-${side}`); });
      gsap.set(Object.values(arm.hands), { autoAlpha: 0 });
      gsap.set(arm.hands.hand, { autoAlpha: 1 });
      return arm;
    };
    const L = makeArm("l", ["hand", "wave"]), R = makeArm("r", ["hand", "wave", "show"]);
    const headG = group(breathG, "neck"), nodG = group(headG, "neck");
    layer(nodG, "head");
    const lids = layer(nodG, "lids");
    gsap.set(lids, { autoAlpha: 0, transformOrigin: "50% 0%" });
    layer(breathG, "body");

    // ---------- حركات دائمة خفيفة: تنفّس وتمايل ورمش ----------
    const life = gsap.timeline({ paused: true });
    life.add(gsap.to(breathG, { scaleY: 1.009, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 }), 0);
    life.add(gsap.fromTo(L.sway, { rotation: -.4 }, { rotation: 1.6, duration: 2.3, ease: "sine.inOut", yoyo: true, repeat: -1 }), 0);
    life.add(gsap.fromTo(R.sway, { rotation: .4 }, { rotation: -1.6, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 }), 0);
    const blink = () => {
      gsap.timeline()
        .set(lids, { autoAlpha: 1, scaleY: .35 })
        .to(lids, { scaleY: 1, duration: .07, ease: "power1.in" })
        .to(lids, { scaleY: .35, duration: .11, ease: "power1.out" }, "+=.05")
        .set(lids, { autoAlpha: 0 });
      gsap.delayedCall(gsap.utils.random(2.2, 5.2), blink);
    };

    // ---------- لبنات الحركة ----------
    // يودّي الإيد لوضعية: زاوية الكتف والكوع والرسغ، وشكل الكف (يتبدّل بنص الحركة وهي سريعة)
    const armTo = (tl, arm, [s, e, w = 0], hand, dur, at, ease = "power2.inOut") => {
      const k = arm.dir;
      tl.to(arm.shoulder, { rotation: s * k, duration: dur, ease }, at)
        .to(arm.elbow, { rotation: e * k, duration: dur, ease }, at + dur * .06)
        .to(arm.wrist, { rotation: w * k, duration: dur * 1.1, ease: "power2.out" }, at + dur * .1);
      const swap = at + dur * .42;
      Object.entries(arm.hands).forEach(([name, img]) => tl.to(img, { autoAlpha: name === hand ? 1 : 0, duration: .1, ease: "none" }, swap));
    };
    const DOWN = [0, 0, 0], WAVE = [38, 112, 0], SHOW = [16, 98, 0], UP = [98, 62, 0];
    const head = (tl, rotation, dur, at) => tl.to(headG, { rotation, duration: dur, ease: "power2.inOut" }, at);
    const rest = (tl, at, dur = .65) => { armTo(tl, L, DOWN, "hand", dur, at); armTo(tl, R, DOWN, "hand", dur, at); head(tl, 0, dur, at); };

    const wave = (tl, at, swings) => {
      armTo(tl, L, WAVE, "wave", .7, at, "back.out(1.15)");
      head(tl, -3, .6, at + .05);
      const t = at + .62;
      tl.to(L.elbow, { rotation: 96, duration: .26, ease: "sine.inOut", yoyo: true, repeat: swings * 2 - 1 }, t)
        .to(L.wrist, { rotation: -9, duration: .26, ease: "sine.inOut", yoyo: true, repeat: swings * 2 - 1 }, t + .06);
      return t + .52 * swings;
    };
    const show = (tl, at, hold) => {
      armTo(tl, R, SHOW, "show", .75, at, "back.out(1.1)");
      head(tl, 3, .65, at + .05);
      tl.to(R.elbow, { rotation: -105, duration: .7, ease: "sine.inOut", yoyo: true, repeat: Math.max(1, Math.round(hold / .7)) }, at + .85);
      return at + .85 + hold;
    };
    // قفزة فرح: تنزل شوي، تنط، وتهبط بنعومة
    const jump = (tl, at) => {
      armTo(tl, L, UP, "wave", .34, at + .08, "power2.out");
      armTo(tl, R, UP, "wave", .34, at + .08, "power2.out");
      tl.to(jumpG, { scaleY: .95, scaleX: 1.025, duration: .13, ease: "power2.out" }, at)
        .to(jumpG, { scaleY: 1.02, scaleX: .99, yPercent: -6, duration: .24, ease: "power2.out" }, at + .13)
        .to(jumpG, { yPercent: 0, scaleY: 1, scaleX: 1, duration: .2, ease: "power2.in" }, at + .37)
        .to(jumpG, { scaleY: .965, scaleX: 1.018, duration: .09, ease: "power1.out" }, at + .57)
        .to(jumpG, { scaleY: 1, scaleX: 1, duration: .3, ease: "back.out(2)" }, at + .66);
      return at + .96;
    };

    // الحركات الكاملة (الأسماء من MASCOT.placeAnimation). كل دالة ترجع وقت نهاية الدورة
    const moves = {
      welcome(tl) { const t = wave(tl, .2, 4); rest(tl, t + .1); return t + 3; },
      idle(tl) { rest(tl, 0); head(tl, 2.5, 1, 2.6); head(tl, 0, 1, 4.6); const t = wave(tl, 7, 2); rest(tl, t + .1); return t + .8; },
      point(tl) { rest(tl, 0); const t = show(tl, .5, 2.8); rest(tl, t); return t + 2.6; },
      guide(tl) { rest(tl, 0); const t = show(tl, .5, 2.8); rest(tl, t); head(tl, -2.5, .9, t + 1.6); head(tl, 0, .9, t + 3.2); return t + 4.6; },
      react(tl) { return jump(tl, 0) + .12; },
      cheer(tl) { return jump(tl, 0) + .1; }
    };

    let current = null, ready = false, queued = null, asleep = false;
    // play("welcome") تشغيل متكرر | play("react", { times: 1, then: fn }) تشغيل محدود ثم دالة
    function play(name, opts = {}) {
      if (!moves[name]) return;
      if (!ready) { queued = [name, opts]; return; }
      if (current) current.kill();
      gsap.to(jumpG, { yPercent: 0, scaleX: 1, scaleY: 1, duration: .15 }); // إذا انقطعت قفزة بنصها
      let round = 0;
      const run = () => {
        const tl = gsap.timeline();
        const end = moves[name](tl);
        tl.call(() => {
          round++;
          if (opts.times && round >= opts.times) { if (opts.then) opts.then(); }
          else run();
        }, null, end);
        tl.paused(asleep);
        current = tl;
      };
      run();
    }

    // المشي مع السكرول: خطوات خفيفة، وترجع تثبت بنعومة لما يوقف
    const steps = gsap.timeline({ paused: true, repeat: -1 })
      .fromTo(walkG, { yPercent: 0, rotation: -1.1 }, { yPercent: -1.6, rotation: 0, duration: .13, ease: "sine.out", immediateRender: false })
      .to(walkG, { yPercent: 0, rotation: 1.1, duration: .13, ease: "sine.in" })
      .to(walkG, { yPercent: -1.6, rotation: 0, duration: .13, ease: "sine.out" })
      .to(walkG, { yPercent: 0, rotation: -1.1, duration: .13, ease: "sine.in" });
    let stopTimer = null;
    function walk() {
      if (!ready || asleep) return;
      if (steps.paused()) steps.play();
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => {
        steps.pause();
        gsap.to(walkG, { yPercent: 0, rotation: 0, duration: .3, ease: "power2.out", overwrite: false });
      }, 220);
    }

    // إيماءة صغيرة بالراس لما تحكي
    function nod() {
      if (!ready || asleep) return;
      gsap.timeline().to(nodG, { yPercent: .7, rotation: 1.2, duration: .16, ease: "power2.out" }).to(nodG, { yPercent: 0, rotation: 0, duration: .45, ease: "back.out(2.2)" });
    }

    // ما نبدّل الصورة الثابتة إلا لما تجهز كل القطع، عشان ما تبين ناقصة
    Promise.all(images.map((img) => img.decode())).then(() => {
      root.append(stage);
      root.classList.add("is-live");
      ready = true;
      life.paused(asleep);
      gsap.delayedCall(1.6, blink);
      if (queued) play(...queued);
    }).catch(() => {});

    // توقف كل الحركة لما تكون مخفية (توفير للبطارية)، وترجع تكمل لما تظهر
    function sleep(on) {
      asleep = on;
      if (ready) life.paused(on);
      if (current) current.paused(on);
    }

    return { play, walk, nod, sleep };
  }

  /* ---------- شخصيات المشاهد المتحركة (مثل GIF) ----------
     أي صورة فيها data-frames تتبدّل بين إطاراتها حسب data-frame-ms */
  function playSceneFrames(root) {
    $$("img[data-frames]", root).forEach((img) => {
      if (img.dataset.playing) return;
      img.dataset.playing = "1";
      const frames = JSON.parse(img.dataset.frames);
      const ms = JSON.parse(img.dataset.frameMs || "[]");
      frames.forEach((src) => { new Image().src = src; }); // تحميل مسبق حتى لا تومض
      if (reducedMotion) return;
      let i = 0;
      const next = () => {
        img.src = frames[i];
        const wait = ms[i] || 400;
        i = (i + 1) % frames.length;
        setTimeout(next, wait);
      };
      next();
    });
  }

  /* =========================================================
     الشخصية المرافقة «مُرشدة»
     ========================================================= */
  const companion = {
    el: $("#companion"),
    rigEl: $("#companion-rig"),
    bubble: $("#companion-bubble"),
    btn: $("#companion-btn"),
    sprite: null,
    place: "idle",     // حركة القسم الحالي
    busy: false,       // أثناء حركة خاصة (فرحة أو احتفال) لا نغيّر الحركة
    quietTimer: null,

    init() {
      this.sprite = Rig(this.rigEl);
      this.sprite.play("idle");
    },

    // تشغيل حركة القسم (حسب MASCOT.placeAnimation في data.js)
    setPlace(key) {
      const anim = MASCOT.placeAnimation[key] || "idle";
      if (anim === this.place) return;
      this.place = anim;
      if (!this.busy) this.playPlace();
    },

    playPlace() {
      // الاحتفال يتكرر 3 مرات فقط ثم تقف بهدوء
      if (this.place === "cheer") this.sprite.play("cheer", { times: 3, then: () => this.sprite.play("idle") });
      else this.sprite.play(this.place);
    },

    // كبيرة في أول الرئيسية، صغيرة في الزاوية بعدها (مع إخفاء فقاعة الترحيب)
    setBig(big) {
      this.el.classList.toggle("is-big", big);
      if (big) this.say(MASCOT.messages.home, 0);
      else if (this.bubble.textContent === MASCOT.messages.home) this.el.classList.add("is-quiet");
    },

    show() { this.el.classList.remove("is-hidden"); },
    hide() { this.el.classList.add("is-hidden"); },

    say(text, hideAfter = 4500) {
      // أثناء الاختبار تظهر الرسالة داخل بطاقة السؤال بدل الفقاعة
      if (currentKey === "quiz") {
        const hint = $("#quiz-hint");
        hint.textContent = text;
        hint.classList.remove("is-pop"); void hint.offsetWidth; hint.classList.add("is-pop");
        this.el.classList.add("is-quiet");
        return;
      }
      this.bubble.textContent = text;
      this.sprite.nod();
      this.el.classList.remove("is-quiet");
      this.bubble.classList.remove("is-pop"); void this.bubble.offsetWidth; this.bubble.classList.add("is-pop");
      clearTimeout(this.quietTimer);
      // hideAfter = 0 تعني أن الفقاعة تبقى ظاهرة
      if (hideAfter) this.quietTimer = setTimeout(() => this.el.classList.add("is-quiet"), hideAfter);
    },

    // خطوات صغيرة أثناء السكرول وكأنها تمشي معك
    walk() { this.sprite.walk(); },

    // فرحة قصيرة بعد اختيار إجابة، ثم تعود لحركة القسم
    react(withMessage = true) {
      if (withMessage) {
        const list = MASCOT.reactions;
        this.say(list[Math.floor(Math.random() * list.length)], 3000);
      }
      this.busy = true;
      this.sprite.play("react", { times: 1, then: () => { this.busy = false; this.playPlace(); } });
    },

    celebrate() {
      this.busy = false;
      this.place = "";
      this.setPlace("result");
    }
  };

  /* =========================================================
     الاختبار
     ========================================================= */
  // answers: رمز المجموعة بالأسئلة العامة، ورمز التخصص بالأسئلة الأدق، أو NONE
  const NONE = "NONE";
  const GENERAL_N = QUIZ_GENERAL.length;
  const quiz = { index: 0, answers: [], orders: {}, locked: false, done: false };

  function resetQuiz() {
    quiz.index = 0;
    quiz.answers = [];
    quiz.orders = {};
    quiz.locked = false;
    quiz.done = false;
    renderTrack();
  }

  // يرتب الاختيارات من الأقوى للأضعف حسب أوزان الأسئلة
  function rank(ids) {
    const scores = {};
    ids.forEach((id, i) => { scores[id] = (scores[id] || 0) + QUIZ_WEIGHTS[i]; });
    return Object.keys(scores).sort((a, b) => scores[b] - scores[a]);
  }

  // خطوات الاختبار حسب أجوبة الطالب لحد هلأ: العامة، وبعدها أسئلة المجموعة الأقرب
  function quizSteps() {
    const steps = QUIZ_GENERAL.map((q, n) => ({ key: "general" + n, q }));
    const general = quiz.answers.slice(0, GENERAL_N);
    if (general.length < GENERAL_N) return steps;
    const groups = rank(general);
    const add = (group, from, to) => QUIZ_DEEP[group].slice(from, to).forEach((q, k) =>
      steps.push({ key: group + (from + k), q, group, canSkip: group === groups[0] && from + k === 0 }));
    const second = groups[1] || QUIZ_GROUPS[groups[0]].next;
    if (quiz.answers[GENERAL_N] === NONE) { add(groups[0], 0, 1); add(second, 0, 3); }
    else add(groups[0], 0, 3);
    return steps;
  }

  const quizTotal = () => Math.max(quizSteps().length, GENERAL_N * 2);

  function stepOptions(step) {
    if (!quiz.orders[step.key]) quiz.orders[step.key] = shuffle(step.q.options);
    return quiz.orders[step.key];
  }

  function renderTrack() {
    $("#track-stops").innerHTML = Array.from({ length: quizTotal() }, (_, i) => `<li>${i + 1}</li>`).join("");
  }

  function updateTrack() {
    const total = quizTotal();
    if ($$("#track-stops li").length !== total) renderTrack();
    const answered = quiz.answers.length;
    $("#track-fill").style.transform = `scaleX(${Math.min(answered, total - 1) / (total - 1)})`;
    $$("#track-stops li").forEach((li, i) => {
      li.classList.toggle("is-done", !!quiz.answers[i] && i !== quiz.index);
      li.classList.toggle("is-current", i === quiz.index && !quiz.done);
    });
  }

  // direction: 1 = للأمام، -1 = للخلف
  function renderQuestion(direction = 0) {
    const steps = quizSteps();
    const total = quizTotal();
    const i = quiz.index;
    const step = steps[i];

    $("#progress-label").textContent = `السؤال ${i + 1} من ${total}`;
    $("#quiz-back").disabled = i === 0;
    $("#question-title").textContent = step.q.text;

    const box = $("#options");
    box.classList.remove("is-locked");
    box.classList.toggle("is-deep", !!step.group);
    box.innerHTML = stepOptions(step).map((opt) => {
      const f = FIELDS[step.group ? opt.id : QUIZ_GROUPS[opt.id].color];
      const wide = opt.image.startsWith("hero/"); // مناظر الطبيعة تغطي مساحة الصورة كلها
      const selected = quiz.answers[i] === opt.id;
      return `
        <button type="button" class="option${selected ? " is-selected" : ""}" data-answer="${opt.id}"
                style="${fieldStyle(f)}" aria-pressed="${selected}">
          <span class="option-art${wide ? " is-wide" : ""}" aria-hidden="true"><img src="assets/${opt.image}" alt=""></span>
          <span class="option-text">${opt.text}</span>
        </button>`;
    }).join("");
    const skip = $("#quiz-skip");
    skip.hidden = !step.canSkip;
    skip.setAttribute("aria-pressed", String(quiz.answers[i] === NONE));
    updateTrack();
    quiz.locked = false;
    // نجهّز صور السؤال الجاي من هلأ عشان تطلع فورًا
    // (أول سؤال: بعد ما تخلص الصفحة تتحمّل، عشان ما نزاحم أول شاشة)
    const warm = () => { if (steps[i + 1]) stepOptions(steps[i + 1]).forEach((o) => { new Image().src = `assets/${o.image}`; }); };
    if (document.readyState === "complete") warm(); else window.addEventListener("load", warm, { once: true });

    // حركة دخول السؤال: في الاتجاه العربي، التقدم يأتي من اليسار
    if (hasGSAP && !reducedMotion) {
      gsap.fromTo("#question", { x: direction * -50, opacity: direction ? 0 : 1 }, { x: 0, opacity: 1, duration: .45, ease: "power3.out", clearProps: "transform,opacity" });
      gsap.from("#options .option", { y: 24, opacity: 0, duration: .45, stagger: .06, ease: "power3.out", delay: .05, clearProps: "transform,opacity" });
    }

    if (direction > 0) {
      if (i === GENERAL_N) companion.say(MASCOT.messages.deeper, 3500);
      else if (i === GENERAL_N + 1 && quiz.answers[GENERAL_N] === NONE) companion.say(MASCOT.messages.switched, 3500);
    }
    if (i === total - 1) companion.say(MASCOT.messages.lastQuestion, 3500);
    if (direction) $("#question-title").focus({ preventScroll: true });
  }

  function goToQuestion(newIndex, direction) {
    const swap = () => { quiz.index = newIndex; renderQuestion(direction); };
    if (hasGSAP && !reducedMotion) {
      gsap.to("#question", { x: direction * 50, opacity: 0, duration: .25, ease: "power2.in", onComplete: swap });
    } else swap();
  }

  // إذا رجع الطالب وغيّر جواب بيحدد الطريق، الأجوبة الأدق اللي بعده ما عاد إلها معنى
  function setAnswer(i, id) {
    const old = quiz.answers[i];
    quiz.answers[i] = id;
    if (old === undefined || old === id) return;
    if (i < GENERAL_N) quiz.answers.length = Math.min(quiz.answers.length, GENERAL_N);
    else if (old === NONE || id === NONE) quiz.answers.length = i + 1;
  }

  function skipGroup() {
    if (quiz.locked) return;
    quiz.locked = true;
    setAnswer(quiz.index, NONE);
    goToQuestion(quiz.index + 1, 1);
  }

  function chooseOption(btn) {
    if (quiz.locked) return;
    quiz.locked = true;
    $$("#options .option").forEach((b) => { b.classList.remove("is-selected"); b.setAttribute("aria-pressed", "false"); });
    btn.classList.add("is-selected");
    btn.setAttribute("aria-pressed", "true");
    $("#options").classList.add("is-locked");
    if (hasGSAP && !reducedMotion) gsap.fromTo(btn, { scale: 1 }, { scale: 1.06, duration: .18, yoyo: true, repeat: 1, clearProps: "transform" });

    setAnswer(quiz.index, btn.dataset.answer);
    companion.react();
    updateTrack();

    setTimeout(() => {
      if (quiz.index < quizSteps().length - 1) goToQuestion(quiz.index + 1, 1);
      else finishQuiz();
    }, reducedMotion ? 300 : 750);
  }

  /* =========================================================
     النتيجة
     ========================================================= */
  const schoolsCount = (id) => SCHOOLS.filter((s) => s.fields.some((x) => x.id === id)).length;
  const schoolsText = (n) => (n === 1 ? "مدرسة وحدة" : n === 2 ? "مدرستين" : `${n} مدارس`);

  // top: التخصص الأنسب | others: باقي تخصصات المجموعة، الأقرب أولًا | reasons: اختيارات الطالب اللي وصّلته
  function computeResult() {
    const steps = quizSteps();
    const group = steps[steps.length - 1].group;
    const start = steps.length - GENERAL_N;
    const ranked = rank(quiz.answers.slice(start));
    const top = ranked[0];
    const ids = QUIZ_DEEP[group][0].options.map((o) => o.id);
    const others = ranked.slice(1).concat(ids.filter((id) => !ranked.includes(id)));
    const picked = (id) => steps.filter((st, i) => st.group === group && quiz.answers[i] === id)
      .map((st) => st.q.options.find((o) => o.id === id));
    const general = steps.filter((st, i) => !st.group && quiz.answers[i] === group)
      .map((st) => st.q.options.find((o) => o.id === group));
    return { top, others, picked, reasons: picked(top).concat(general).slice(0, 4) };
  }

  // مشهد التخصص داخل كرت أو نافذة: رسماته كاملة فوق الجبال، بدون حركة السكرول
  function fieldScene(id, key) {
    const f = FIELDS[id];
    const art = f.art && f.art.length ? f : { ...f, art: WINDOW_ART[id], background: FIELDS.IT.background };
    return `<div class="fd-scene" style="--art:${ART_ASPECT[id]}">${SCENES.build(key, art, { field: id }).replace(/ data-speed="[^"]*"/g, "")}</div>`;
  }

  // رسمة صغيرة تمثّل التخصص: الشخصية من كرته، أو أكبر رسمة بمشهده
  function fieldPicture(id) {
    const cover = (FIELD_COVERS[id] || []).slice(-1)[0];
    return cover ? `assets/fields/${cover.src}.webp` : WINDOW_ART[id].slice().sort((a, b) => b.width - a.width)[0].src;
  }

  let resultTriggers = [];

  function renderResult() {
    const { top, others, picked, reasons } = computeResult();
    const lead = FIELDS[top];
    const here = schoolsCount(top) > 0;
    const nearest = here ? "" : others.find((id) => schoolsCount(id)) || "";
    const shareLink = "https://wa.me/?text=" + encodeURIComponent(`طلع مساري المهني: ${lead.name}! جرّب أنت كمان: ${siteUrl()}`);
    const section = $("#result");

    section.setAttribute("style", fieldStyle(lead));

    $("#result-content").innerHTML = `
      <article class="result-card" data-reveal>
        ${fieldScene(top, "result")}
        <div class="result-body">
          <p class="result-kicker">مسارك الأنسب هو</p>
          <h2 class="result-name" id="result-title" tabindex="-1">${lead.name}</h2>
          <p class="result-desc">${lead.description}</p>
          <h3 class="result-sub">طلعلك لأنك اخترت</h3>
          <ul class="result-why">${reasons.map((o) => `<li><img src="assets/${o.image}" alt=""${o.image.startsWith("hero/") ? ' class="is-wide"' : ""}><span>${o.text}</span></li>`).join("")}</ul>
          ${nearest ? `<p class="result-note">${icon("info")}<span>هاد التخصص مش متوفر حاليًا بمدارس لواء سحاب. الأقرب إله ومتوفر: <strong>${FIELDS[nearest].name}</strong></span></p>` : ""}
          <div class="result-main">
            <button class="btn btn-primary" type="button" id="learn-more">${icon("book-open")} شوف تفاصيل التخصص</button>
            <a class="btn btn-outline" href="#schools" id="where-btn">${icon("map-pin")} ${here ? `وين بدرسه؟ (${schoolsText(schoolsCount(top))})` : `وين بدرس ${FIELDS[nearest].name}؟`}</a>
          </div>
        </div>
      </article>

      <section class="near" aria-labelledby="others-title" data-reveal>
        <h3 id="others-title">تخصصات قريبة من ميولك</h3>
        <div class="near-grid">${others.map((id) => {
          const n = schoolsCount(id), why = picked(id)[0];
          return `<button type="button" class="near-card" data-near="${id}" style="${fieldStyle(FIELDS[id])}">
              <span class="near-art" aria-hidden="true"><img src="${fieldPicture(id)}" alt=""></span>
              <span class="near-body">
                <strong>${FIELDS[id].name}</strong>
                ${why ? `<small>اخترت «${why.text}»</small>` : ""}
                <small>${n ? `${schoolsText(n)} بسحاب` : "مش متوفر حاليًا بسحاب"}</small>
              </span>${icon("chevron-left")}</button>`;
        }).join("")}</div>
      </section>

      <div class="result-tools" data-reveal>
        <button type="button" id="card-btn">${icon("image-down")} احفظ بطاقة نتيجتي</button>
        <a href="${shareLink}" target="_blank" rel="noopener">${icon("share-2")} شارك نتيجتك</a>
        <button type="button" id="retake-btn">${icon("rotate-ccw")} أعد الاختبار</button>
      </div>`;

    refreshIcons();
    loadSceneImages(section);
    playSceneFrames(section);
    section.classList.remove("is-shown");
    section.hidden = false;

    // إعادة بناء حركات قسم النتيجة
    resultTriggers.forEach((t) => t.kill());
    resultTriggers = setupSection(section).concat(setupReveal(section), setupSplit(section));
    if (hasGSAP) ScrollTrigger.refresh();

    $("#retake-btn").addEventListener("click", retakeQuiz);
    $("#card-btn").addEventListener("click", () => openResultCard(top));
    $("#where-btn").addEventListener("click", (e) => {
      e.preventDefault();
      finder.select(here ? top : nearest, true);
      scrollToTarget("#schools");
    });
    $("#learn-more").addEventListener("click", () => openDetails(top));
    $$("#result [data-near]").forEach((b) => b.addEventListener("click", () => openDetails(b.dataset.near)));
  }

  /* ---------- بطاقة النتيجة: صورة تُصنع في المتصفح وتُحفظ أو تُشارك ---------- */
  let cardUrl = null;
  async function openResultCard(id) {
    const btn = $("#card-btn");
    const label = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = "لحظة، عم نجهّز بطاقتك…";
    try {
      const cv = await ResultCard.make(id);
      const blob = await ResultCard.toBlob(cv);
      if (cardUrl) URL.revokeObjectURL(cardUrl);
      cardUrl = URL.createObjectURL(blob);
      const fileName = `مساري-المهني-${FIELDS[id].name}.png`;
      const file = typeof File === "function" ? new File([blob], fileName, { type: "image/png" }) : null;
      const canShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));

      let dlg = $("#card-dialog");
      if (!dlg) {
        dlg = document.createElement("dialog");
        dlg.id = "card-dialog";
        dlg.className = "card-dialog";
        dlg.setAttribute("aria-labelledby", "card-dialog-title");
        document.body.appendChild(dlg);
        dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // الضغط خارج البطاقة يغلقها
      }
      dlg.innerHTML = `
        <h2 id="card-dialog-title">بطاقة نتيجتك جاهزة 🎉</h2>
        <img src="${cardUrl}" alt="بطاقة نتيجة الاختبار: ${FIELDS[id].name}">
        <div class="card-dialog-actions">
          <a class="btn btn-primary" href="${cardUrl}" download="${fileName}">${icon("download")} نزّل الصورة</a>
          ${canShare ? `<button class="btn btn-whatsapp" type="button" data-card-share>${icon("share-2")} شاركها</button>` : ""}
          <button class="btn btn-outline" type="button" data-card-close>${icon("x")} إغلاق</button>
        </div>
        <p class="card-dialog-note">الصورة بتنعمل على جهازك، وما بنحفظ أي معلومة عنك.</p>`;
      refreshIcons();
      dlg.querySelector("[data-card-close]").addEventListener("click", () => dlg.close());
      const shareBtn = dlg.querySelector("[data-card-share]");
      if (shareBtn) shareBtn.addEventListener("click", () => {
        navigator.share({ files: [file], title: SITE.name, text: `طلع مساري المهني: ${FIELDS[id].name}! جرّب أنت كمان: ${siteUrl()}` }).catch(() => {});
      });
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    } catch (err) {
      companion.say("ما زبطت البطاقة هالمرة، جرّب كمان مرة 🙏", 4000);
    } finally {
      btn.disabled = false;
      btn.innerHTML = label;
    }
  }

  // ختام الرحلة: الكلام والزر حسب نتيجة الطالب إن وُجدت
  function renderFinish() {
    const f = quiz.done ? FIELDS[computeResult().top] : null;
    const share = "https://wa.me/?text=" + encodeURIComponent(`جرّب مساري المهني واكتشف تخصص BTEC الأنسب إلك: ${siteUrl()}`);
    $("#finish-content").innerHTML = `
      <h2 class="section-title" id="finish-title">مسارك بيبدأ من هون</h2>
      <p>${f ? `طلعلك <strong>${f.name}</strong>. احكي مع أهلك ومعلمينك${schoolsCount(f.id) ? "، واسأل المدرسة اللي بتدرّسه" : " عنه"}.` : "6 أسئلة بالصور، وبتعرف تخصص BTEC الأنسب إلك ووين بتدرسه."}</p>
      <div class="finish-actions">
        <a class="btn btn-primary" href="${f ? "#result" : "#quiz"}" data-scroll>${f ? `${icon("arrow-up")} ارجع لنتيجتي` : `ابدأ الاختبار ${icon("arrow-left")}`}</a>
        <a class="btn btn-outline" href="${share}" target="_blank" rel="noopener">${icon("share-2")} شارك الموقع</a>
      </div>`;
    refreshIcons();
  }

  function finishQuiz() {
    quiz.done = true;
    updateTrack();
    renderResult();
    renderFinish();
    scrollToTarget("#result", () => {
      $("#result").classList.add("is-shown");
      currentKey = "result";
      companion.say(MASCOT.messages.result, 4000);
      companion.celebrate();
      // على الموبايل والتابلت: بتهنّيه وبتنزل عشان ما تغطي النتيجة
      setTimeout(() => {
        if (currentKey === "result" && matchMedia("(max-width: 899px)").matches) { companion.el.classList.add("is-away"); companion.sprite.sleep(true); }
      }, 4500);
      launchConfetti([FIELDS[computeResult().top].color]);
      $("#result-title").focus({ preventScroll: true });
    });
  }

  function retakeQuiz() {
    resetQuiz();
    renderQuestion(0);
    renderFinish();
    scrollToTarget("#quiz", () => {
      $("#result").hidden = true;
      resultTriggers.forEach((t) => t.kill());
      resultTriggers = [];
      if (hasGSAP) ScrollTrigger.refresh();
    });
  }

  function launchConfetti(colors) {
    if (reducedMotion || typeof window.confetti !== "function") return;
    const base = { particleCount: 70, spread: 70, startVelocity: 38, colors: colors.concat(["#3A8DDE", "#8EC5F5", "#FFFFFF"]), disableForReducedMotion: true };
    window.confetti({ ...base, origin: { y: .55 } });
    setTimeout(() => {
      window.confetti({ ...base, particleCount: 40, angle: 60, origin: { x: 0, y: .7 } });
      window.confetti({ ...base, particleCount: 40, angle: 120, origin: { x: 1, y: .7 } });
    }, 300);
  }

  /* =========================================================
     دليل التخصصات: مقدمة BTEC + مشهد كامل لكل تخصص
     ========================================================= */
  function renderGuide() {
    $("#btec-info").innerHTML = `
      <h3>${icon("graduation-cap")} ${BTEC_INFO.title}</h3>
      <p>${BTEC_INFO.text}</p>
      <ul>${BTEC_INFO.certificates.map((c) => `<li>${icon("award")} ${c}</li>`).join("")}</ul>
      <p>${BTEC_INFO.after}</p>`;
    // شبكة التخصصات المتوفرة بسحاب: كل كرت مشهد صغير من التخصص، والضغط عليه بيفتح نافذة التفاصيل
    const sahabN = (id) => SCHOOLS.filter((s) => s.fields.some((x) => x.id === id)).length;
    $("#field-grid").innerHTML = MAIN_FIELDS.map((id) => {
      const f = FIELDS[id], n = sahabN(id);
      return `
        <button type="button" class="fcard" id="field-${id}" data-open="${id}" style="${fieldStyle(f)}">
          <span class="fcard-art" aria-hidden="true">${(FIELD_COVERS[id] || []).map((p) =>
            `<img src="assets/fields/${p.src}.webp" alt="" loading="lazy" style="left:${p.left}%;bottom:${p.bottom}%;width:${p.width}%">`).join("")}</span>
          <span class="fcard-plate">
            <strong class="fcard-name">${f.name}${f.isNew ? ' <span class="new-tag">جديد</span>' : ""}</strong>
            <span class="fcard-meta">${icon("map-pin")} ${n === 1 ? "مدرسة وحدة" : n === 2 ? "مدرستين" : n + " مدارس"} بسحاب</span>
          </span>
        </button>`;
    }).join("");
    const others = FIELD_ORDER.filter((id) => !MAIN_FIELDS.includes(id));
    $("#field-other").innerHTML = `
      <p class="fother-title">${icon("info")} تخصصات BTEC مش متوفرة حاليًا بمدارس سحاب</p>
      <div class="fother-list">${others.map((id) => {
        const f = FIELDS[id];
        return `<button type="button" id="field-${id}" data-open="${id}" style="${fieldStyle(f)}"><span class="jump-icon${iconClass(f)}">${fieldIcon(f)}</span>${f.name}</button>`;
      }).join("")}</div>`;
    $("#btec").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-open]");
      if (btn) openDetails(btn.dataset.open);
    });
    const dlg = $("#field-dialog");
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg || e.target.closest("[data-close]")) dlg.close();
      const w = e.target.closest("[data-where]");
      if (w) { dlg.close(); finder.select(w.dataset.where, true); scrollToTarget("#schools"); }
      const tab = e.target.closest("[data-tab]");
      if (tab) selectTab(tab.dataset.tab);
      const next = e.target.closest("[data-next]");
      if (next) openDetails(next.dataset.next, $("#fd-body [aria-selected=true]").dataset.tab); // نضل على نفس القسم عشان المقارنة تسهل
    });
    dlg.addEventListener("keydown", (e) => {
      const step = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
      if (!step || !e.target.matches("[role=tab]")) return;
      e.preventDefault();
      const ids = DETAIL_TABS.map((t) => t.id);
      selectTab(ids[(ids.indexOf(e.target.dataset.tab) + step + ids.length) % ids.length], true);
    });
  }

  // تفاصيل التخصص (شو بيدرس، المهارات، الطريق بعد الثانوية) – مشتركة بين المشاهد والبطاقات
  function detailsHtml(f) {
    const id = f.id;
    return `
      <button type="button" class="btn btn-outline details-btn" aria-expanded="false" aria-controls="details-${id}" data-details="${id}">
        التفاصيل: شو بتدرس وشو طريقك ${icon("chevron-down")}
      </button>
      <div class="details" id="details-${id}">
        <div><div class="details-grid">
          <div><p class="field-sub">${icon("book-open")} شو بيدرس الطالب</p>
            <ul class="list">${f.study.map((s) => `<li>${s}</li>`).join("")}</ul></div>
          <div><p class="field-sub">${icon("star")} المهارات اللي بيكتسبها</p>
            <ul class="chips">${f.skills.map((s) => `<li>${s}</li>`).join("")}</ul></div>
          <div><p class="field-sub">${icon("signpost")} طريقه بعد الثانوية</p>
            <div class="paths">
              <div class="path-item">${icon("building-2")}<div><strong>سوق العمل</strong><p>${f.paths.work}</p></div></div>
              <div class="path-item">${icon("rocket")}<div><strong>المشروع الخاص</strong><p>${f.paths.business}</p></div></div>
              <div class="path-item">${icon("graduation-cap")}<div><strong>الجامعة</strong><p>${f.paths.university}</p></div></div>
            </div></div>
        </div></div>
      </div>`;
  }

  /* ---------- نافذة التخصص: الرسمة والوصف بجهة، و3 أقسام بالجهة الثانية ---------- */
  const DETAIL_TABS = [
    { id: "study", label: "شو بتدرس" },
    { id: "work", label: "شو بتشتغل" },
    { id: "after", label: "بعد الثانوية" }
  ];

  function detailPanel(tab, f) {
    const info = FIELD_INFO[f.id] || {};
    if (tab === "study") {
      const list = (units) => `<ul>${units.map((u) => `<li>${u}</li>`).join("")}</ul>`;
      const more = (title, body) => `<details class="fd-units"><summary>${title}${icon("chevron-down")}</summary>${body}</details>`;
      const tracks = Object.entries(info.tracks || {}).map(([name, units]) => `<h4>${name}</h4>${list(units)}`).join("");
      return `
        <h3>أهم المواضيع</h3>
        <ul class="fd-topics">${f.study.map((s) => `<li>${icon("check")}<span>${s}</span></li>`).join("")}</ul>
        ${info.units2 ? `
          <h3>الوحدات بكل صف</h3>
          ${more("الصف العاشر", list(info.units2))}
          ${more("الحادي عشر والثاني عشر", list(info.units3) + tracks)}
          <p class="fd-source">المصدر: موقع برنامج BTEC بوزارة التربية والتعليم</p>` : ""}`;
    }
    if (tab === "work") return `
        <h3>مهن ممكن تشتغلها</h3>
        <ul class="fd-jobs">${f.jobs.map((j, k) => `<li>${icon(JOB_ICONS[f.id][k])}<span>${j}</span></li>`).join("")}</ul>
        <h3>المهارات اللي بتكتسبها</h3>
        <ul class="fd-topics">${f.skills.map((s) => `<li>${icon("star")}<span>${s}</span></li>`).join("")}</ul>`;
    return `
        <h3>قدّامك 3 طرق</h3>
        <ol class="fd-road">
          <li>${icon("building-2")}<div><strong>سوق العمل</strong><p>${f.paths.work}</p></div></li>
          <li>${icon("rocket")}<div><strong>مشروعك الخاص</strong><p>${f.paths.business}</p></div></li>
          <li>${icon("graduation-cap")}<div><strong>الجامعة</strong><p>${f.paths.university}</p></div></li>
        </ol>`;
  }

  function selectTab(tab, focus) {
    $$("#fd-body [role=tab]").forEach((b) => {
      const on = b.dataset.tab === tab;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus({ preventScroll: true });
    });
    $$("#fd-body [role=tabpanel]").forEach((p) => { p.hidden = p.dataset.panel !== tab; p.scrollTop = 0; });
    // على الموبايل: إذا كنا نازلين بالتفاصيل، نرجع لأول القسم الجديد
    const scroll = $("#fd-body .fd-scroll"), top = $("#fd-body .fd-main").offsetTop;
    if (scroll.scrollTop > top) scroll.scrollTop = top;
  }

  function openDetails(id, tab = "study") {
    const f = FIELDS[id], n = schoolsCount(id);
    const order = MAIN_FIELDS.concat(FIELD_ORDER.filter((x) => !MAIN_FIELDS.includes(x)));
    const nextId = order[(order.indexOf(id) + 1) % order.length];
    const dlg = $("#field-dialog");
    dlg.setAttribute("style", fieldStyle(f));
    $("#fd-body").innerHTML = `
      <button type="button" class="fd-close" data-close aria-label="إغلاق">${icon("x")}</button>
      <div class="fd-scroll">
        <div class="fd-side">
          ${fieldScene(id, "fd-" + id)}
          <div class="fd-intro">
            <h2 id="fd-title" tabindex="-1" autofocus>${f.name}</h2>
            <p>${f.description}</p>
          </div>
        </div>
        <div class="fd-main">
          <div class="fd-tabs" role="tablist" aria-label="تفاصيل ${f.name}">${DETAIL_TABS.map((t) =>
            `<button type="button" role="tab" id="fd-tab-${t.id}" data-tab="${t.id}" aria-controls="fd-panel-${t.id}">${t.label}</button>`).join("")}</div>
          ${DETAIL_TABS.map((t) =>
            `<div class="fd-panel" role="tabpanel" id="fd-panel-${t.id}" data-panel="${t.id}" aria-labelledby="fd-tab-${t.id}" tabindex="0">${detailPanel(t.id, f)}</div>`).join("")}
        </div>
      </div>
      <div class="fd-foot">
        ${n
          ? `<button type="button" class="btn btn-primary" data-where="${id}">${icon("map-pin")} وين بدرسه؟ <span>(${schoolsText(n)})</span></button>`
          : `<p class="fd-none">${icon("info")} مش متوفر حاليًا بمدارس لواء سحاب</p>`}
        <button type="button" class="fd-next" data-next="${nextId}" aria-label="التخصص التالي: ${FIELDS[nextId].name}"><span>التالي<small>${FIELDS[nextId].name}</small></span>${icon("arrow-left")}</button>
      </div>`;
    selectTab(tab);
    refreshIcons();
    playSceneFrames($("#fd-body"));
    if (!dlg.open) dlg.showModal();
    else $("#fd-title").focus({ preventScroll: true });
  }


  // إذا وُجدت رسمة جاهزة في assets/scenes تُعرض بدل الرسمة المبنية بالكود
  function loadSceneImages(root) {
    $$(".art-image[data-src]", root).forEach((img) => {
      const probe = new Image();
      probe.onload = () => { img.src = probe.src; img.hidden = false; img.parentElement.classList.add("has-image"); };
      probe.src = img.dataset.src;
    });
  }


  /* =========================================================
     مدارس سحاب: اختار التخصص ← تظهر المدارس اللي بتدرّسه وموقعها
     البيانات في schools.js (من خريطة وزارة التربية والتعليم)
     الخريطة: مكتبة Leaflet مع خرائط OpenStreetMap، وتُحمَّل فقط لما نوصل للقسم
     ========================================================= */
  const finder = {
    field: "",      // التخصص المختار ("" = كل التخصصات)
    gender: "all",  // all | f | m
    map: null,
    markers: [],

    init() {
      const other = FIELD_ORDER.filter((id) => !SAHAB_FIELDS.includes(id));
      $("#schools-intro").innerHTML = `
        في <strong>${SCHOOLS.length} مدارس</strong> بلواء سحاب فيها <strong>${SAHAB_FIELDS.length} تخصصات</strong> من تخصصات BTEC.
        اختار التخصص، وبتطلعلك المدارس اللي بتدرّسه وموقعها على الخريطة.`;
      $("#finder-fields").innerHTML =
        `<button type="button" class="ff-btn" data-field="" aria-pressed="true">${icon("layout-grid")}<span>كل التخصصات</span></button>` +
        FIELD_ORDER.filter((id) => SAHAB_FIELDS.includes(id)).map((id) => {
          const f = FIELDS[id];
          return `<button type="button" class="ff-btn" data-field="${id}" aria-pressed="false" style="${fieldStyle(f)}">
              <span class="ff-icon">${icon(f.icon)}</span><span>${f.name}</span></button>`;
        }).join("");
      const link = `<a href="${SCHOOLS_INFO.sourceUrl}" target="_blank" rel="noopener">`;
      $("#finder-missing").innerHTML = `<h3 class="fn-title">${icon("map-pin-off")} مش متوفرة حاليًا بمدارس سحاب</h3>
        <ul class="fn-tags">${other.map((id) => `<li style="${fieldStyle(FIELDS[id])}">${icon(FIELDS[id].icon)} ${FIELDS[id].name}</li>`).join("")}</ul>
        <p>بتقدر تشوف مدارسها بباقي المديريات على ${link}خريطة الوزارة ${icon("external-link")}</a></p>`;

      $("#finder-fields").addEventListener("click", (e) => {
        const b = e.target.closest(".ff-btn");
        if (b) this.select(b.dataset.field);
      });
      $("#finder-gender").addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        this.gender = b.dataset.gender;
        $$("#finder-gender button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        this.render();
      });
      // الضغط على بطاقة مدرسة يحرّك الخريطة إليها
      $("#finder-list").addEventListener("click", (e) => {
        const card = e.target.closest("[data-school]");
        if (!card || e.target.closest("a")) return;
        this.focus(Number(card.dataset.school));
      });
      this.render();

      // تحميل الخريطة عند الاقتراب من القسم
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); this.loadMap(); }
      }, { rootMargin: "400px 0px" });
      io.observe($("#schools"));
    },

    // fromOutside: لما نيجي من المحادثة أو النتيجة نرجّع فلتر نوع المدرسة لـ«الكل» حتى تظهر كل المدارس
    select(id, fromOutside) {
      this.field = id || "";
      if (fromOutside) {
        this.gender = "all";
        $$("#finder-gender button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.gender === "all")));
      }
      $$("#finder-fields .ff-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.field === this.field)));
      this.render();
    },

    list() {
      return SCHOOLS.map((s, i) => ({ ...s, i }))
        .filter((s) => (!this.field || s.fields.some((x) => x.id === this.field)) && (this.gender === "all" || s.gender === this.gender));
    },

    render() {
      const items = this.list();
      const f = this.field ? FIELDS[this.field] : null;
      $("#finder-count").textContent = items.length
        ? `${items.length > 2 ? items.length + " مدارس" : items.length === 2 ? "مدرستان" : "مدرسة واحدة"}${f ? " فيها " + f.name : ""}`
        : "ما في مدارس بهاد الاختيار، جرّب تغيّر الفلتر";
      $("#finder-list").innerHTML = items.map((s, n) => `
        <li class="school-card" data-school="${s.i}">
          <div class="school-side"><span class="school-num" aria-hidden="true">${n + 1}</span>${s.gender === "f" ? "طالبات" : "طلاب"}</div>
          <div class="school-body">
            <h3><button type="button" class="school-name" aria-label="${s.name}: اعرضها على الخريطة">${s.name}</button></h3>
            <ul class="school-fields">
              ${s.fields.map((x) => `<li class="${x.id === this.field ? "is-match" : ""}" style="${fieldStyle(FIELDS[x.id])}">
                ${FIELDS[x.id].name}${x.sections > 1 ? ` <small>(${x.sections === 2 ? "شعبتين" : x.sections + " شعب"})</small>` : ""}${x.isNew ? " <em>جديد</em>" : ""}</li>`).join("")}
            </ul>
          </div>
          <a class="school-map" href="${s.map}" target="_blank" rel="noopener" aria-label="موقع ${s.name} على خرائط Google">${icon("map-pin")}<span>الموقع</span></a>
        </li>`).join("");
      refreshIcons();
      this.drawMarkers(items);
      if (hasGSAP) ScrollTrigger.refresh();
    },

    loadMap() {
      if (window.L) { this.makeMap(); return; }
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
      document.head.appendChild(css);
      const js = document.createElement("script");
      js.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
      js.onload = () => this.makeMap();
      js.onerror = () => { $("#finder-map").hidden = true; }; // بدون إنترنت: القائمة تكفي
      document.head.appendChild(js);
    },

    makeMap() {
      this.map = L.map("finder-map", { scrollWheelZoom: false, zoomControl: true }).setView(SCHOOLS_INFO.center, 13);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
      }).addTo(this.map);
      this.drawMarkers(this.list());
    },

    drawMarkers(items) {
      if (!this.map) return;
      this.markers.forEach((m) => m.remove());
      this.markers = items.map((s, n) => {
        const color = this.field ? FIELDS[this.field].ink : "#6C4FE0";
        const m = L.marker([s.lat, s.lng], {
          title: s.name,
          icon: L.divIcon({ className: "map-pin", html: `<span style="background:${color}"><b>${n + 1}</b></span>`, iconSize: [34, 42], iconAnchor: [17, 40] })
        }).addTo(this.map);
        const box = document.createElement("div"); // textContent حتى يبقى النص آمنًا
        box.className = "map-pop";
        const b = document.createElement("strong"); b.textContent = s.name;
        const p = document.createElement("p"); p.textContent = s.fields.map((x) => FIELDS[x.id].name).join("، ");
        box.append(b, p);
        m.bindPopup(box);
        m.schoolIndex = s.i;
        return m;
      });
      if (items.length) this.map.fitBounds(L.latLngBounds(items.map((s) => [s.lat, s.lng])).pad(0.25), { maxZoom: 15 });
    },

    // من المحادثة: الخريطة ممكن تكون لسا عم تتحمّل، فبنستناها شوي
    focusWhenReady(i, tries = 20) {
      if (this.markers.length) this.focus(i);
      else if (tries && !$("#finder-map").hidden) setTimeout(() => this.focusWhenReady(i, tries - 1), 250);
    },

    focus(i) {
      const m = this.markers.find((x) => x.schoolIndex === i);
      if (!m) return;
      $("#finder-map").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      this.map.setView(m.getLatLng(), 15);
      m.openPopup();
    }
  };

  /* =========================================================
     حركات السكرول (GSAP + ScrollTrigger)
     ========================================================= */

  // البارالاكس: كل طبقة تتحرك بمقدار يعتمد على data-speed
  function setupSection(section) {
    if (!hasGSAP || reducedMotion) return [];
    const tweens = [];
    const amp = Math.min(window.innerHeight, 900) * 0.5;
    const isHero = section.classList.contains("hero");

    $$("[data-speed]", section).forEach((layer) => {
      const speed = Number(layer.dataset.speed);
      const t = isHero
        ? gsap.to(layer, { y: speed * amp * 1.6, ease: "none", scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true } })
        : gsap.fromTo(layer, { y: -speed * amp }, { y: speed * amp, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true } });
      tweens.push(t.scrollTrigger);
    });

    // رسمة التخصص تكبر بلطف عند الوصول إليها
    const art = $(".scene-art", section);
    if (art && !isHero && !art.closest(".fd-scene")) {
      // عناصر الصور تدخل واحدًا بعد الآخر: تصعد وتكبر وتستقر بارتداد خفيف
      const items = art.classList.contains("has-items");
      const t = gsap.from(items ? $$(".art-in", art) : art.children, items
        ? { y: 70, scale: .55, rotation: -6, opacity: 0, transformOrigin: "50% 100%", duration: 1.1, ease: "back.out(1.6)", stagger: .14,
            scrollTrigger: { trigger: section, start: "top 65%", toggleActions: "play none none reverse" } }
        : { scale: .8, opacity: 0, transformOrigin: "50% 100%", duration: 1, ease: "back.out(1.4)", stagger: .12,
        scrollTrigger: { trigger: section, start: "top 65%", toggleActions: "play none none reverse" } });
      tweens.push(t.scrollTrigger);
    }

    // بطاقة التخصص تنزلق من اليمين (بداية القراءة بالعربي)
    const panel = $("[data-panel]", section);
    if (panel) {
      const t = gsap.from(panel, { x: 80, opacity: 0, duration: .9, ease: "power3.out",
        scrollTrigger: { trigger: panel, start: "top 85%", toggleActions: "play none none reverse" } });
      tweens.push(t.scrollTrigger);
    }
    return tweens;
  }

  // ظهور العناصر بحركة fade + slide
  function setupReveal(root) {
    if (!hasGSAP || reducedMotion) return [];
    return $$("[data-reveal]", root).map((el) =>
      gsap.from(el, { y: 50, opacity: 0, duration: .9, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none reverse" } }).scrollTrigger);
  }

  // تقسيم العنوان إلى كلمات، كل كلمة داخل «قناع» حتى تصعد من خلفه
  function splitWords(el) {
    if (el.dataset.splitDone) return $$(".word > span", el);
    el.innerHTML = el.textContent.trim().split(/\s+/)
      .map((w) => `<span class="word"><span>${w}</span></span>`).join(" ");
    el.dataset.splitDone = "1";
    return $$(".word > span", el);
  }

  // عناوين الأقسام: تظهر كلمة كلمة عند الوصول إليها
  function setupSplit(root) {
    if (!hasGSAP || reducedMotion) return [];
    return $$("[data-split]", root).filter((el) => !el.closest("#home")).map((el) =>
      gsap.from(splitWords(el), { yPercent: 110, duration: .9, ease: "power4.out", stagger: .08,
        scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none reverse" } }).scrollTrigger);
  }

  /* ---------- الرئيسية: افتتاح + رحلة داخل المشهد ----------
     1) عند فتح الموقع: الكلمات تصعد واحدة واحدة، والخط الذهبي يُرسم.
     2) عند السكرول: نثبّت الرئيسية، ونتحرك «داخل» المشهد الثابت خلف الصفحة:
        الطريق (الأقرب) يكبر بسرعة،
        الجبال القريبة أقل، والجبال البعيدة بالكاد تتحرك ← فيظهر عمق الطبقات.
     3) على الحاسوب: الطبقات تتحرك مع الماوس بمقادير مختلفة. */
  function setupHero() {
    const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
    intro
      .from(".hero-far", { yPercent: 25, opacity: 0, duration: 1.4 }, 0)
      .from(".hero-near", { yPercent: 30, duration: 1.4 }, .1)
      .from(".hero-road", { yPercent: 40, duration: 1.3 }, .25)
      .from(splitWords($(".hero-title")), { yPercent: 115, duration: 1.1, stagger: .12 }, .4)
      .from(splitWords($(".hero-slogan")), { yPercent: 115, duration: .9, stagger: .07 }, .7)
      .from(".hero-actions", { y: 24, opacity: 0, duration: .8 }, 1);

    // الرحلة داخل المشهد عند السكرول: بدون تثبيت (pin) عشان الصفحة ما «تعلق»،
    // الحركة ماشية مع السكرول الطبيعي طول ما الرئيسية على الشاشة
    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: "#home", start: "top top", end: "bottom top", scrub: .3 }
    })
      .to(".hero-text", { yPercent: -30, opacity: 0, duration: .5 }, 0)
      .to(".hero-clouds", { yPercent: -25 }, 0)
      .to(".hero-glow", { opacity: .6 }, 0)   // شفافية بس (تكبير التدرّج كان يعيد الرسم كل إطار)
      // نبدأ من قيم صريحة حتى لا تتأثر بقيم حركة الافتتاح
      // الجبال تكبر وترتفع لأننا نقترب منها
      .fromTo(".hero-far", { scale: 1, yPercent: 0 }, { scale: 1.12, yPercent: -10, immediateRender: false }, 0)
      .fromTo(".hero-near", { scale: 1, yPercent: 0 }, { scale: 1.2, yPercent: -8, immediateRender: false }, 0)
      .fromTo(".hero-road", { scale: 1, yPercent: 0 }, { scale: 1.35, yPercent: 6, immediateRender: false }, 0);

    // مُرشدة تصغر وتنتقل للزاوية بمجرد أن يبدأ الزائر بالسكرول
    ScrollTrigger.create({
      trigger: "#home", start: "top top", end: "+=25%",
      onLeave: () => companion.setBig(false),
      onEnterBack: () => companion.setBig(true)
    });

    // تحريك الطبقات مع الماوس (حاسوب فقط)
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const depth = [[".hero-clouds svg", 8], [".hero-far img", 10], [".hero-near img", 22], [".hero-road img", 34]];
      const movers = depth.map(([sel, d]) => ({ d, x: gsap.quickTo(sel, "x", { duration: .8, ease: "power3" }), y: gsap.quickTo(sel, "y", { duration: .8, ease: "power3" }) }));
      $("#home").addEventListener("pointermove", (e) => {
        const nx = e.clientX / window.innerWidth - .5;
        const ny = e.clientY / window.innerHeight - .5;
        movers.forEach((m) => { m.x(-nx * m.d); m.y(-ny * m.d * .4); });
      });
    }
  }

  function setupScrollStory() {
    if (!hasGSAP || reducedMotion) return;

    setupHero();
    $$("section.story").forEach((s) => { if (s.id !== "result" && s.id !== "home") setupSection(s); });
    setupReveal(document);
    setupSplit(document);

    // الختام: الطريق بيطلع مع السكرول لحد القمة، وبعدها بيرتفع العلم
    gsap.timeline({ scrollTrigger: { trigger: "#finish", start: "top 45%", end: "bottom bottom", scrub: .6 } })
      .fromTo(".finish-path", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", ease: "none", duration: 1 })
      .fromTo(".finish-flag", { scaleY: 0 }, { scaleY: 1, ease: "back.out(2)", duration: .16 }, .86);

    // شريط تقدّم الرحلة
    gsap.to("#journey-fill", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .3 } });
  }

  /* =========================================================
     متابعة القسم الحالي: وضعية الشخصية ورسائلها
     ========================================================= */
  const greeted = {};

  function enterSection(section) {
    const key = section.dataset.mascot;
    currentKey = key;
    // مُرشدة ظاهرة دائمًا: كبيرة في الرئيسية، وتصغر بعدها
    if (key !== "home") companion.setBig(false);
    companion.setPlace(key);
    // على الموبايل تنزل مُرشدة وقت الأسئلة عشان ما تغطي الخيارات (CSS: .is-tucked)
    const tucked = key === "quiz" || key === "btec";
    companion.el.classList.toggle("is-tucked", tucked);
    // بقسم المدارس تنزل كمان، ويظهر بدلها زر محادثة صغير على اليمين بعيد عن أزرار «الموقع» (CSS: .is-mini)
    const mini = key === "schools";
    companion.el.classList.toggle("is-mini", mini);
    chat.fab.classList.toggle("is-on", mini);
    companion.el.classList.remove("is-away");
    companion.sprite.sleep((tucked && window.matchMedia("(max-width: 639px)").matches) || (mini && window.matchMedia("(max-width: 1439px)").matches));

    $$(".topnav a").forEach((a) => {
      const target = a.getAttribute("href").slice(1);
      a.classList.toggle("is-active", target === section.id || (target === "btec" && key === "field" && section.id !== "schools"));
    });

    // عند ترك الرئيسية تختفي فقاعة الترحيب
    if (key !== "home" && companion.bubble.textContent === MASCOT.messages.home) companion.el.classList.add("is-quiet");
    if (greeted[key]) return;
    greeted[key] = true;
    if (key === "quiz") {
      companion.say(MASCOT.messages.question, 5000);
      const opts = $("#options");
      opts.classList.add("hint-pulse");
      setTimeout(() => opts.classList.remove("hint-pulse"), 5000);
    } else if (MASCOT.messages[key === "field" ? "guide" : key] && key !== "result") {
      companion.say(MASCOT.messages[key === "field" ? "guide" : key], key === "home" ? 0 : 4500);
    }
  }

  function watchSections() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) enterSection(e.target); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    $$("section.story").forEach((s) => io.observe(s));

    // الأقسام البعيدة عن الشاشة توقف حركاتها المتكررة (CSS: .is-away) فالسكرول يضل سلس
    const away = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle("is-away", !e.isIntersecting));
    }, { rootMargin: "150px 0px" });
    $$("section.story").forEach((s) => away.observe(s));
  }

  // المشي مع السكرول + خلفية الشريط العلوي
  function watchScroll() {
    let lastY = window.scrollY;
    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 2) companion.walk();
      $("#topbar").classList.toggle("is-solid", y > 40);
      lastY = y;
    }, { passive: true });
  }

  /* =========================================================
     المحادثة مع «مُرشدة» (Chatbot)
     الأجوبة يحددها ChatBrain في chatbot.js من بيانات data.js
     ========================================================= */
  const chat = {
    el: $("#chat"),
    fab: $("#chat-fab"),
    log: $("#chat-log"),
    suggest: $("#chat-suggest"),
    form: $("#chat-form"),
    input: $("#chat-input"),
    greeted: false,
    busy: false,
    asked: new Set(),   // الأسئلة اللي انسألت أو انعرضت، عشان ما تتكرر
    place: "",          // القسم اللي انعرضت أسئلته آخر مرة
    said: {},           // جملة القسم بتنحكى مرة وحدة
    after: [],          // الأسئلة المكمّلة لآخر جواب
    folded: false,      // الزائر خبّى الأسئلة المقترحة؟ (بنحترم اختياره لحد ما يرجّعها)

    init() {
      $("#chat-title").textContent = CHATBOT.title;
      $("#chat-sub").textContent = CHATBOT.subtitle;
      this.input.placeholder = CHATBOT.placeholder;

      companion.btn.addEventListener("click", () => this.toggle());
      this.fab.addEventListener("click", () => this.toggle());
      $("#chat-close").addEventListener("click", () => this.toggle(false));
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !this.el.hidden) this.toggle(false); });

      this.form.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = this.input.value.trim();
        if (q) { this.input.value = ""; this.ask(q); }
      });
      this.suggest.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.q) { this.ask(b.dataset.q); return; }
        if (b.classList.contains("chat-fold")) { // إخفاء / إظهار الأسئلة عشان تبين المحادثة أكثر
          this.folded = !this.folded;
          this.foldSuggestions();
          b.focus({ preventScroll: true });
          return;
        }
        this.showSuggestions(this.pick(this.suggest.querySelectorAll("[data-q]").length)); // «غيّر الأسئلة»
        this.suggest.querySelector(".chat-more").focus({ preventScroll: true });
      });
      this.log.addEventListener("click", (e) => {
        const b = e.target.closest("[data-action]");
        if (b) this.runAction(b.dataset.action);
      });
    },

    toggle(open = this.el.hidden) {
      this.el.hidden = !open;
      document.body.classList.toggle("chat-open", open);
      [companion.btn, this.fab].forEach((b) => b.setAttribute("aria-expanded", String(open)));
      if (!open) {
        // ترجع كبيرة إذا كنا ما زلنا في أعلى الرئيسية
        if (currentKey === "home" && window.scrollY < 40) companion.setBig(true);
        (this.fab.getClientRects().length ? this.fab : companion.btn).focus({ preventScroll: true }); // الزر الظاهر منهم
        return;
      }
      companion.setBig(false); // تصغر حتى تظهر المحادثة بجانبها
      companion.el.classList.add("is-quiet");
      if (!this.greeted) {
        this.greeted = true;
        this.addMessage(CHATBOT.greeting, "bot");
      }
      // الأسئلة المقترحة حسب القسم اللي واقف عنده الزائر ونتيجته
      const place = currentKey + (this.result() || "");
      if (place !== this.place && !this.busy) {
        this.place = place;
        const key = currentKey === "result" && this.result() && !schoolsCount(this.result()) ? "resultAway" : currentKey;
        const line = (currentKey !== "result" || this.result()) && CHAT_PLACE_LINES[key];
        if (line && !this.said[place]) {
          this.said[place] = true;
          this.addMessage(line.replace("{f}", this.result() ? FIELDS[this.result()].name : ""), "bot");
        }
        this.after = [];
        this.showSuggestions(this.pick(4));
      }
      // على الحاسوب نضع المؤشر في خانة الكتابة مباشرة (على الموبايل لا نفتح لوحة المفاتيح فجأة)
      if (window.matchMedia("(pointer: fine)").matches) this.input.focus();
      else $("#chat-close").focus({ preventScroll: true });
    },

    // إضافة رسالة (نستخدم textContent حتى لا يُنفَّذ أي كود يكتبه الزائر)
    addMessage(text, who, actions = []) {
      const msg = document.createElement("div");
      msg.className = "msg " + who;
      msg.textContent = text;
      if (actions.length) {
        const row = document.createElement("div");
        row.className = "msg-actions";
        actions.forEach((a) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.dataset.action = a;
          btn.textContent = a === "quiz" ? "ابدأ الاختبار"
            : a === "guide" ? "افتح دليل التخصصات"
            : a === "schools" ? "افتح مدارس سحاب"
            : a.startsWith("school") ? "شوفها على الخريطة"
            : "اعرف أكثر: " + FIELDS[a.split(":")[1]].name;
          row.appendChild(btn);
        });
        msg.appendChild(row);
      }
      this.log.appendChild(msg);
      this.log.scrollTop = this.log.scrollHeight;
      return msg;
    },

    showSuggestions(list) {
      this.suggest.innerHTML = list.length
        ? `<div class="chat-suggest-head"><p id="chat-suggest-title">أسئلة مقترحة</p>
            <button type="button" class="chat-more">${icon("refresh-cw")} غيّرها</button>
            <button type="button" class="chat-fold" aria-controls="chat-suggest-list">${icon("chevron-down")}<span></span></button></div>
          <div class="chat-suggest-list${list === HELP_CHOOSE ? " is-grid" : ""}" id="chat-suggest-list" role="group" aria-labelledby="chat-suggest-title">
            ${list.map((q) => `<button type="button" data-q="${q}">${q} ${icon("chevron-left")}</button>`).join("")}</div>`
        : "";
      refreshIcons();
      this.foldSuggestions();
    },

    foldSuggestions() {
      const fold = this.suggest.querySelector(".chat-fold");
      this.suggest.classList.toggle("is-folded", this.folded);
      if (fold) {
        fold.setAttribute("aria-expanded", String(!this.folded));
        fold.querySelector("span").textContent = this.folded ? "إظهار" : "إخفاء";
        fold.setAttribute("aria-label", this.folded ? "إظهار الأسئلة المقترحة" : "إخفاء الأسئلة المقترحة");
      }
      this.showLast();
    },

    // نبيّن بداية آخر سؤال وجوابه كامل (الأسئلة المقترحة بتصغّر مساحة المحادثة)
    showLast() {
      const asked = [...this.log.querySelectorAll(".msg.user")].pop();
      const last = this.log.lastElementChild;
      if (!last) return;
      const bottom = this.log.scrollHeight - this.log.clientHeight;
      const from = asked && last.offsetHeight + asked.offsetHeight + 24 > this.log.clientHeight ? last : asked;
      this.log.scrollTop = from ? Math.min(bottom, from.offsetTop - this.log.offsetTop - 8) : bottom;
    },

    result: () => (quiz.done ? computeResult().top : null),

    // اختيار أسئلة ما انعرضت قبل: مكمّلة للجواب + من القسم الحالي + عامة
    pick(n) {
      const items = ChatBrain.suggest({ place: currentKey, result: this.result(), after: this.after, skip: this.asked, n });
      items.forEach((q) => this.asked.add(q));
      return items;
    },

    // سؤال الزائر ← «مُرشدة تكتب…» ← الجواب
    ask(question) {
      if (this.busy) return;
      this.busy = true;
      this.asked.add(question);
      this.addMessage(question, "user");
      this.showSuggestions([]);
      const typing = this.addMessage("", "bot typing");
      typing.innerHTML = "<span></span><span></span><span></span>";
      typing.setAttribute("aria-label", "مُرشدة تكتب");

      const answer = ChatBrain.reply(question, { result: this.result() });
      const wait = reducedMotion ? 150 : Math.min(500 + answer.text.length * 6, 1400);
      setTimeout(() => {
        typing.remove();
        this.addMessage(answer.text, "bot", answer.actions || []);
        this.after = answer.next || [];
        // «بحب…»: كل الخيارات بتظهر سوا، وغير هيك 3 أسئلة متنوعة
        this.showSuggestions(this.after === HELP_CHOOSE ? HELP_CHOOSE : this.pick(3));
        companion.react(false); // فرحة صغيرة من الشخصية مع كل جواب
        this.busy = false;
      }, wait);
    },

    // أزرار تحت الجواب: فتح الاختبار أو قسم تخصص
    runAction(action) {
      this.toggle(false);
      if (action === "quiz") { scrollToTarget("#quiz"); return; }
      if (action === "guide") { scrollToTarget("#btec"); return; }
      if (action.startsWith("school:")) {
        finder.select("", true);
        scrollToTarget("#schools", () => finder.focusWhenReady(Number(action.split(":")[1])));
        return;
      }
      if (action.startsWith("schools")) { finder.select(action.split(":")[1] || "", true); scrollToTarget("#schools"); return; }
      const id = action.split(":")[1];
      scrollToTarget("#field-" + id, () => openDetails(id));
    }
  };

  /* =========================================================
     التشغيل
     ========================================================= */
  function init() {
    companion.init();
    chat.init();
    renderTrack();
    $("#quiz-hint").textContent = MASCOT.messages.question;
    resetQuiz();
    renderQuestion(0);
    renderGuide();
    finder.init();
    renderFinish();
    $("#site-credit").innerHTML = `من عمل طالبات تخصص تكنولوجيا المعلومات BTEC<br>${SITE.school}<br>بإشراف المعلمة <strong>${SITE.teacher}</strong>&nbsp;💜`;
    refreshIcons();

    // روابط التنقل داخل الصفحة
    document.addEventListener("click", (e) => {
      const link = e.target.closest("a[data-scroll]");
      if (!link) return;
      e.preventDefault();
      scrollToTarget(link.getAttribute("href"));
    });
    $("#options").addEventListener("click", (e) => {
      const btn = e.target.closest(".option");
      if (btn) chooseOption(btn);
    });
    $("#quiz-skip").addEventListener("click", skipGroup);
    $("#quiz-back").addEventListener("click", () => { if (quiz.index > 0) goToQuestion(quiz.index - 1, -1); });

    setupScrollStory();
    watchSections();
    watchScroll();
    // إعادة حساب المواقع بعد تحميل الخطوط والصور
    window.addEventListener("load", () => { if (hasGSAP) ScrollTrigger.refresh(); });
  }

  init();
})();
