// Labels for the fixed words on the page. The course text itself is never translated.
// A document can override any label with a "labels" map, which also covers other languages.

export const LABEL_KEYS = [
  'instructor', 'office', 'hours', 'email', 'meets', 'credits', 'prerequisites', 'materials',
  'about', 'outcomes', 'grading', 'keyDates', 'schedule', 'scheduleCont', 'policies', 'policiesCont',
  'week', 'dates', 'topic', 'readings', 'due', 'glance', 'page', 'of', 'weeks', 'moreDates',
];

const EN = {
  instructor: 'Instructor', office: 'Office', hours: 'Office hours', email: 'Email', meets: 'Meets',
  credits: 'Credits', prerequisites: 'Prerequisites', materials: 'Materials',
  about: 'About this course', outcomes: 'What you will learn', grading: 'How you are graded',
  keyDates: 'Key dates', schedule: 'Week by week', scheduleCont: 'Week by week, continued',
  policies: 'Course policies', policiesCont: 'Course policies, continued',
  week: 'Week', dates: 'Starts', topic: 'Topic', readings: 'Readings', due: 'Due', glance: 'At a glance',
  page: 'Page', of: 'of', weeks: 'weeks', moreDates: 'more dates in the schedule',
};

const LABELS = {
  en: EN,
  ar: {
    instructor: 'المدرّس', office: 'المكتب', hours: 'الساعات المكتبية', email: 'البريد الإلكتروني', meets: 'موعد اللقاء',
    credits: 'الساعات المعتمدة', prerequisites: 'المتطلبات السابقة', materials: 'المواد',
    about: 'عن المقرر', outcomes: 'ماذا ستتعلم', grading: 'توزيع الدرجات',
    keyDates: 'مواعيد مهمة', schedule: 'الجدول أسبوعًا بأسبوع', scheduleCont: 'الجدول (تابع)',
    policies: 'سياسات المقرر', policiesCont: 'سياسات المقرر (تابع)',
    week: 'الأسبوع', dates: 'يبدأ', topic: 'الموضوع', readings: 'القراءات', due: 'التسليم', glance: 'نظرة سريعة',
    page: 'صفحة', of: 'من', weeks: 'أسبوعًا', moreDates: 'مواعيد أخرى في الجدول',
  },
  es: {
    instructor: 'Docente', office: 'Despacho', hours: 'Tutorías', email: 'Correo', meets: 'Clases',
    credits: 'Créditos', prerequisites: 'Requisitos', materials: 'Materiales',
    about: 'Sobre el curso', outcomes: 'Qué aprenderás', grading: 'Cómo se evalúa',
    keyDates: 'Fechas clave', schedule: 'Semana a semana', scheduleCont: 'Semana a semana, continuación',
    policies: 'Normas del curso', policiesCont: 'Normas del curso, continuación',
    week: 'Semana', dates: 'Inicio', topic: 'Tema', readings: 'Lecturas', due: 'Entrega', glance: 'De un vistazo',
    page: 'Página', of: 'de', weeks: 'semanas', moreDates: 'fechas más en el calendario',
  },
  fr: {
    instructor: 'Enseignant', office: 'Bureau', hours: 'Permanences', email: 'Courriel', meets: 'Cours',
    credits: 'Crédits', prerequisites: 'Prérequis', materials: 'Matériel',
    about: 'À propos du cours', outcomes: 'Ce que vous apprendrez', grading: 'Évaluation',
    keyDates: 'Dates clés', schedule: 'Semaine par semaine', scheduleCont: 'Semaine par semaine, suite',
    policies: 'Règles du cours', policiesCont: 'Règles du cours, suite',
    week: 'Semaine', dates: 'Début', topic: 'Sujet', readings: 'Lectures', due: 'À rendre', glance: 'En un coup d’œil',
    page: 'Page', of: 'sur', weeks: 'semaines', moreDates: 'autres dates dans le calendrier',
  },
  de: {
    instructor: 'Dozent:in', office: 'Büro', hours: 'Sprechstunde', email: 'E-Mail', meets: 'Termine',
    credits: 'Kreditpunkte', prerequisites: 'Voraussetzungen', materials: 'Materialien',
    about: 'Über den Kurs', outcomes: 'Was Sie lernen', grading: 'Bewertung',
    keyDates: 'Wichtige Termine', schedule: 'Woche für Woche', scheduleCont: 'Woche für Woche, Fortsetzung',
    policies: 'Kursregeln', policiesCont: 'Kursregeln, Fortsetzung',
    week: 'Woche', dates: 'Beginn', topic: 'Thema', readings: 'Lektüre', due: 'Abgabe', glance: 'Auf einen Blick',
    page: 'Seite', of: 'von', weeks: 'Wochen', moreDates: 'weitere Termine im Plan',
  },
};

/** Labels for a language tag, with the document's own overrides on top. English fills any gap. */
export function labelsFor(lang, overrides = {}) {
  const base = LABELS[String(lang || 'en').toLowerCase().split('-')[0]] || EN;
  const out = { ...EN, ...base };
  for (const [k, v] of Object.entries(overrides || {})) if (typeof v === 'string' && v.trim()) out[k] = v;
  return out;
}

export const LANGUAGES = Object.keys(LABELS);
