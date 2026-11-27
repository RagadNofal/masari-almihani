/* =========================================================
   مدارس BTEC في مديرية التربية والتعليم للواء سحاب – schools.js
   المصدر: خريطة وزارة التربية والتعليم «المدارس المهنية حسب التخصص»
   https://moe-jordan.maps.arcgis.com/apps/dashboards/e913f8d7df3141459be94d14d90e3f71
   (الرابط موجود في موقع BTEC الرسمي: btec.moe.gov.jo)
   نُقلت البيانات كما هي من طبقات الخريطة (14 تخصص) بتاريخ 25/11/2026.

   طريقة التعديل:
   - name: اسم المدرسة كما في بيانات الوزارة
   - gender: "f" مدرسة طالبات | "m" مدرسة طلاب
   - lat / lng: موقع المدرسة على الخريطة
   - map: رابط الموقع على خرائط Google (من بيانات الوزارة)
   - fields: التخصصات (نفس رموز FIELDS في data.js)
       sections: عدد الشعب | isNew: true إذا كان التخصص «مستحدث» في بيانات الوزارة
   ========================================================= */

const SCHOOLS_INFO = {
  directorate: "لواء سحاب",
  source: "خريطة وزارة التربية والتعليم: المدارس المهنية حسب التخصص",
  sourceUrl: "https://moe-jordan.maps.arcgis.com/apps/dashboards/e913f8d7df3141459be94d14d90e3f71",
  updated: "25/11/2026",
  center: [31.868, 36.008] // مركز الخريطة (سحاب)
};

const SCHOOLS = [
  {
    name: "أم عمارة الثانوية الشاملة للبنات",
    gender: "f", lat: 31.872965, lng: 36.000239,
    map: "https://goo.gl/maps/CKHVQxPt8QH2ZpKTA",
    fields: [{ id: "IT", sections: 1 }, { id: "BUS", sections: 1 }]
  },
  {
    name: "حفصة بنت عمر الثانوية الشاملة المختلطة",
    gender: "f", lat: 31.877779, lng: 35.998812,
    map: "https://goo.gl/maps/2hdrqywPmoLmrAqa7",
    fields: [{ id: "IT", sections: 1 }, { id: "BUS", sections: 1 }]
  },
  {
    name: "عائشة أم المؤمنين الثانوية الشاملة المختلطة",
    gender: "f", lat: 31.86974089, lng: 35.99222884,
    map: "https://goo.gl/maps/Gf88w1uWroERaMNNA",
    fields: [{ id: "IT", sections: 1 }, { id: "BUS", sections: 1 }]
  },
  {
    name: "رفيدة الأسلمية الثانوية الشاملة للبنات",
    gender: "f", lat: 31.87612276, lng: 36.01306316,
    map: "https://maps.app.goo.gl/8Srz3fGEoTHNHkGr9",
    fields: [{ id: "IT", sections: 1 }, { id: "HSC", isNew: true }]
  },
  {
    name: "سحاب الثانوية الشاملة للبنات",
    gender: "f", lat: 31.871122, lng: 36.010236,
    map: "https://goo.gl/maps/qTod3Tbf2CFKvfGR9",
    fields: [{ id: "ART", sections: 2 }, { id: "BEA", sections: 2 }, { id: "MEDIA", isNew: true }]
  },
  {
    name: "الخنساء الثانوية المختلطة",
    gender: "f", lat: 31.891676, lng: 36.041407,
    map: "https://maps.app.goo.gl/JARC2wxSQLZ5QnjB6",
    fields: [{ id: "BEA", sections: 1, isNew: true }]
  },
  {
    name: "المعمورة الأساسية للبنات",
    gender: "f", lat: 31.877211, lng: 36.006936,
    map: "https://www.google.com/maps?q=31.877211,36.006936",
    fields: [{ id: "CARE", isNew: true }]
  },
  {
    name: "سحاب الثانوية الشاملة للبنين",
    gender: "m", lat: 31.85573, lng: 35.998047,
    map: "https://goo.gl/maps/tE1vD6tbxSYe637g8",
    fields: [{ id: "IT", sections: 1 }, { id: "BUS", sections: 1 }]
  },
  {
    name: "عثمان بن عفان الثانوية الشاملة للبنين",
    gender: "m", lat: 31.86829, lng: 36.01767,
    map: "https://goo.gl/maps/uS6nANyDWprwSGKE9",
    fields: [{ id: "IT", sections: 1 }, { id: "BUS", sections: 1 }]
  },
  {
    name: "سحاب الثانوية الصناعية للبنين",
    gender: "m", lat: 31.848991, lng: 36.007091,
    map: "https://goo.gl/maps/RF7Q7BWhzEGvrGDb6",
    fields: [{ id: "ENG", sections: 4 }, { id: "CON", sections: 2 }, { id: "SPO", isNew: true }]
  }
];

/* التخصصات المتوفرة في سحاب (تُحسب تلقائيًا) */
const SAHAB_FIELDS = [...new Set(SCHOOLS.flatMap((s) => s.fields.map((f) => f.id)))];
