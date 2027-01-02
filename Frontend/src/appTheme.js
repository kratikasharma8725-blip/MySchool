export const API_BASE = import.meta.env.VITE_API_BASE ||
  (import.meta.env.DEV ? 'http://localhost:5003' : window.location.origin);

// -------------------- Theme Colors (फोटो के अनुसार) --------------------
export const COLORS = {
  navyTop: '#073B8C',
  navyMid: '#0D47A1',
  bgLight: '#F2F6FC',
  white: '#FFFFFF',
  border: '#D8E2F0',
  textDark: '#0F172A',
  textMuted: '#475569',
  blue: '#0B5ED7',
  green: '#0E9F6E',
  purple: '#6D28D9',
  orange: '#D97706',
  red: '#DC2626',
  teal: '#0284C7',
  pink: '#DB2777',
};

export const T = {
  hi: {
    schoolName: 'माँ गायत्री विद्या मन्दिर',
    subLine: 'कपेली, उज्जैन (म.प्र.)',
    tagline: 'उज्जवल कल के लिए आज सीखें',
    logout: 'लॉगआउट',
    backDash: '← डैशबोर्ड पर वापस',
    presentToday: 'आज की उपस्थिति',
    absentToday: 'अनुपस्थित',
    teacherAtt: 'टीचर आए',
    todayFee: 'आज की फीस संग्रह',
    totalDue: 'कुल बकाया फीस',
    students: 'एडमिशन (छात्र)',
    teachers: 'शिक्षक (टीचर)',
    attendance: 'उपस्थिति (हाजिरी)',
    fees: 'फीस प्रबंधन',
    academic: 'पाठ्यक्रम (सिलेबस)',
    documents: 'मार्कशीट व टीसी',
    documentsTeacher: 'मार्कशीट',
    finance: 'आय-खर्च व AI',
    extras: 'टाइमटेबल व गैलरी',
    homework: 'होमवर्क',
    personalDiary: 'डिजिटल डायरी',
    teacherTests: 'मासिक टेस्ट',
    notices: 'सूचना (नोटिस)',
    dueFeeAlert: 'बकाया फीस लिस्ट',
    absentAlert: 'अनुपस्थित रिमाइंडर',
    whatsapp: 'WhatsApp',
    sms: 'SMS',
    aiPlaceholder: 'पूछिए... मैं आपकी सहायता के लिए हूँ।',
    askBtn: 'बोलें / पूछें',
    dashboard: 'डैशबोर्ड',
    langToggle: 'English में बदलें',
  },
  en: {
    schoolName: 'Maa Gayatri Vidhya Mandir',
    subLine: 'Kapeli, Ujjain (M.P.)',
    tagline: 'Ujjwal Kal Ke Liye Aaj Seekhen',
    logout: 'Logout',
    backDash: '← Back to Dashboard',
    presentToday: 'Present Today',
    absentToday: 'Absent',
    teacherAtt: 'Teachers Present',
    todayFee: 'Today Collection',
    totalDue: 'Total Pending Fee',
    students: 'Admission',
    teachers: 'Teachers',
    attendance: 'Attendance',
    fees: 'Fees',
    academic: 'Syllabus',
    documents: 'Marksheet & TC',
    documentsTeacher: 'Marksheet',
    finance: 'Finance & AI',
    extras: 'Timetable & Gallery',
    homework: 'Homework',
    personalDiary: 'Digital Diary',
    teacherTests: 'Monthly Test',
    notices: 'Notice',
    dueFeeAlert: 'Due Fee List',
    absentAlert: 'Absent Reminders',
    whatsapp: 'WhatsApp',
    sms: 'SMS',
    aiPlaceholder: 'Ask... I am here to help you.',
    askBtn: 'Ask / Speak',
    dashboard: 'Dashboard',
    langToggle: 'हिंदी',
  },
};

export const getISTDateKey = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  const ist = new Date(d.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
};

export const getAvatarSrc = (u) =>
  u?.photo ||
  (u?.role === 'teacher'
    ? '/teacher-avatar.png'
    : u?.role === 'principal'
      ? '/principal-avatar.png'
      : '/school-logo.png');

export const softCard = (bg, color) => ({
  background: bg,
  color,
  padding: 14,
  borderRadius: 14,
  textAlign: 'center',
  border: `1px solid ${color}33`,
  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
});

export const rolePill = (active, bg) => ({
  padding: '12px 14px',
  borderRadius: 12,
  border: active ? '2px solid #FDE047' : 'none',
  background: bg,
  color: '#FFFFFF',
  fontWeight: 800,
  fontSize: 14,
  cursor: 'pointer',
  boxShadow: active ? '0 4px 14px rgba(0,0,0,0.22)' : 'none',
});

export const pillBtn = (bg) => ({
  padding: '8px 14px',
  borderRadius: 10,
  border: 'none',
  background: bg,
  color: '#fff',
  fontWeight: 700,
  cursor: 'pointer',
  fontSize: 13,
});

export const backBtnStyle = {
  padding: '8px 14px',
  borderRadius: 10,
  border: `1px solid ${COLORS.border}`,
  background: '#FFFFFF',
  color: COLORS.navyTop,
  fontWeight: 700,
  cursor: 'pointer',
  marginBottom: 14,
};

export const whiteCard = {
  background: '#FFFFFF',
  borderRadius: 16,
  padding: 16,
  border: `1px solid ${COLORS.border}`,
  boxShadow: '0 4px 14px rgba(7,59,140,0.06)',
};

export const inpLight = {
  padding: '10px 12px',
  borderRadius: 10,
  border: `1px solid ${COLORS.border}`,
  fontSize: 14,
  width: '100%',
  boxSizing: 'border-box',
  background: '#FFFFFF',
  color: COLORS.textDark,
};

export function parseExcelDOB(value) {
  if (value === null || value === undefined || value === '') return '';

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const yyyy = value.getUTCFullYear();
    const mm = String(value.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(value.getUTCDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  if (typeof value === 'number' && value > 1000 && value < 60000) {
    const utcDays = Math.floor(value - 25569);
    const d = new Date(utcDays * 86400 * 1000);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  const str = String(value).trim();
  const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    const dd = dmy[1].padStart(2, '0');
    const mm = dmy[2].padStart(2, '0');
    const yyyy = dmy[3];
    return `${yyyy}-${mm}-${dd}`;
  }

  const ymd = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (ymd) {
    return `${ymd[1]}-${ymd[2].padStart(2, '0')}-${ymd[3].padStart(2, '0')}`;
  }

  return '';
}

export function formatDOB_DDMMYYYY(dobValue) {
  if (!dobValue) return '-';
  const str = String(dobValue).trim();

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) return str;

  const ymd = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymd) return `${ymd[3]}/${ymd[2]}/${ymd[1]}`;

  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str;
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}