import React, { useState, useEffect,useMemo, useRef } from 'react';
import Students from './Students';
import TeachersAndAttendance from './TeachersAndAttendance';
import Documents from './Documents';
import Fees from './Fees';
import Extras from './Extras';

import ClassPromotionCard from './ClassPromotionCard';
const API_BASE = window.location.origin;

// -------------------- Theme Colors (फोटो के अनुसार) --------------------
const COLORS = {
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

const T = {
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

export default function App() {
  const [lang, setLang] = useState('hi');
  const txt = T[lang];
  const [menuOpen, setMenuOpen] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('mgvm_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [role, setRole] = useState('principal');
  const [mobile, setMobile] = useState('');
  const [pin, setPin] = useState('');
  const [scholarNo, setScholarNo] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('dashboard');
  const [summary, setSummary] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    todayPresent: 0,
    todayAbsent: 0,
    absentStudentsList: [],
    todayTeacherPresent: 0,
    myTeacherAttMarked: false,
    todayCollection: 0,
    totalDue: 0,
    pendingLeaves: 0,
    birthdayStudents: [],
  });

  const [pendingFeeList, setPendingFeeList] = useState([]);
  const [aiQuery, setAiQuery] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [aiInputOpen, setAiInputOpen] = useState(false);
  const aiInputRef = useRef(null);

  const [notices, setNotices] = useState([]);
  const [newNotice, setNewNotice] = useState({ title: '', message: '' });

  //Notification Triger
const [newNotif, setNewNotif] = useState({
  title: '',
  message: '',
  category: 'exam',
  targetRole: 'all',
});

const [notifOpen, setNotifOpen] = useState(false);

const [manualNotifs, setManualNotifs] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('mgvm_principal_notifications_v1') || '[]');
  } catch {
    return [];
  }
});

const [readNotifIds, setReadNotifIds] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('mgvm_read_notifs_v1') || '[]');
  } catch {
    return [];
  }
});

useEffect(() => {
  const sync = () => {
    try {
      setManualNotifs(JSON.parse(localStorage.getItem('mgvm_principal_notifications_v1') || '[]'));
    } catch {}
  };
  window.addEventListener('mgvm_notifications_updated', sync);
  window.addEventListener('storage', sync);
  return () => {
    window.removeEventListener('mgvm_notifications_updated', sync);
    window.removeEventListener('storage', sync);
  };
}, []);

const notificationsList = useMemo(() => {
  const fromManual = (Array.isArray(manualNotifs) ? manualNotifs : []).map((m, i) => ({
    id: String(m.id || `manual_${i}`),
    tag:
      m.category === 'fee' ? 'फीस' :
      m.category === 'leave' ? 'छुट्टी' :
      m.category === 'exam' ? 'परीक्षा' :
      m.category === 'festival' ? 'त्यौहार' : 'सूचना',
    title: m.title || 'नया नोटिफिकेशन',
    message: m.message || '',
    date: m.date || m.createdAt || '',
    targetRole: m.targetRole || 'all',
  }));

  const fromNotices = (Array.isArray(notices) ? notices : []).map((n, i) => ({
    id: String(n._id || n.id || `notice_${i}`),
    tag: 'सूचना',
    title: n.title || 'नई सूचना',
    message: n.message || n.body || '',
    date: n.date || n.createdAt || '',
    targetRole: 'all',
  }));

  const merged = [...fromManual, ...fromNotices];
  return merged.filter((item) => {
    if (user?.role === 'principal') return true;
    if (user?.role === 'teacher') return item.targetRole !== 'student';
    return item.targetRole !== 'teacher';
  });
}, [manualNotifs, notices, user?.role]);

const unreadCount = notificationsList.filter((n) => !readNotifIds.includes(n.id)).length;

const markNotifRead = (id) => {
  setReadNotifIds((prev) => {
    if (prev.includes(id)) return prev;
    const next = [...prev, id];
    localStorage.setItem('mgvm_read_notifs_v1', JSON.stringify(next));
    return next;
  });
};

const markAllNotifsRead = () => {
  const allIds = notificationsList.map((n) => n.id);
  setReadNotifIds(allIds);
  localStorage.setItem('mgvm_read_notifs_v1', JSON.stringify(allIds));
};

  const [syllabus, setSyllabus] = useState([]);
  const [sylFilter, setSylFilter] = useState({ className: '5th', medium: 'Hindi' });
  const [allStudents, setAllStudents] = useState([]);
  const [diaryList, setDiaryList] = useState([]);
  const [parentTests, setParentTests] = useState([]);

  const [parentMarksheetPhoto, setParentMarksheetPhoto] = useState('');

  const [mcqTests, setMcqTests] = useState([]);
  const [mcqForm, setMcqForm] = useState({ className: '5th', subject: '', title: '' });
  const [mcqQuestions, setMcqQuestions] = useState([
    { question: '', options: ['', '', '', ''], correctIndex: 0 },
  ]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [testResult, setTestResult] = useState(null);

  const loadMcqTests = async () => {
    const qs = user?.role === 'parent' ? `?className=${encodeURIComponent(user.className)}` : '';
    try {
      const res = await fetch(`${API_BASE}/api/mcq-tests${qs}`);
      const json = await res.json();
      if (json.success) setMcqTests(json.data);
    } catch (e) {}
  };

  const [hwForm, setHwForm] = useState({ className: '5th', subject: '', homework: '' });

  const [pDiaryForm, setPDiaryForm] = useState({
    studentId: '',
    subject: '',
    homework: '',
    photo: '',
  });

  const handleDiaryPhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPDiaryForm((prev) => ({ ...prev, photo: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const savePersonalDiary = async (e) => {
    e.preventDefault();
    const stu = allStudents.find((s) => s._id === pDiaryForm.studentId);
    if (!stu) return alert('कृपया एक छात्र चुनें');
    await fetch(`${API_BASE}/api/diary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: new Date().toISOString().slice(0, 10),
        className: stu.className,
        type: 'personal_diary',
        studentId: stu._id,
        studentName: stu.name,
        subject: pDiaryForm.subject,
        homework: pDiaryForm.homework,
        photo: pDiaryForm.photo || '',
        teacherName: user.name,
      }),
    });
    setPDiaryForm({ studentId: '', subject: '', homework: '', photo: '' });
    alert(`${stu.name} को फोटो सहित पर्सनल डिजिटल डायरी भेज दी गई!`);
    loadDiaryAndHomework();
  };

  const loadDashboard = async () => {
  if (!user) return;
  try {
    const classList =
      Array.isArray(user.assignedClasses) && user.assignedClasses.length > 0
        ? user.assignedClasses
        : user.className
          ? [user.className]
          : [];
    const qs = new URLSearchParams({
      role: user.role,
      classes: classList.join(','),
      teacherId: user.id || '',
    }).toString();
    const res = await fetch(`${API_BASE}/api/dashboard/summary?${qs}`, {
      cache: 'no-store',
    });
    const json = await res.json();
    if (json.success) setSummary(json);
  } catch (e) {}
};

  const loadPendingFeeList = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/fees/pending-list`);
      const json = await res.json();
      if (json.success) setPendingFeeList(json.data);
    } catch (e) {}
  };


   const loadNotices = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/notices`);
      const json = await res.json();
      if (json.success) setNotices(json.data);
    } catch (e) {}
  };


  {/* notice only 1 day */}
  const getISTDateKey = (value) => {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
    const ist = new Date(d.getTime() + 5.5 * 60 * 60 * 1000);
    return ist.toISOString().slice(0, 10);
  };

  const todayISTKey = getISTDateKey(new Date());
  const todayNotices = (Array.isArray(notices) ? notices : []).filter((n) => {
    const rawDate = n?.date || n?.createdAt || n?.updatedAt;
    if (!rawDate) return false;
    return getISTDateKey(rawDate) === todayISTKey;
  });


  const loadSyllabus = async () => {
    try {
      const cls = user?.role === 'parent' ? user.className : sylFilter.className;
      const med = user?.role === 'parent' ? user.medium || 'Hindi' : sylFilter.medium;
      const res = await fetch(
        `${API_BASE}/api/syllabus?className=${encodeURIComponent(cls)}&medium=${encodeURIComponent(med)}`
      );
      const json = await res.json();
      if (json.success) setSyllabus(json.data);
    } catch (e) {}
  };

  const loadStudentsForDiary = async () => {
    const res = await fetch(`${API_BASE}/api/students`);
    const json = await res.json();
    if (json.success) setAllStudents(json.data);
  };

  const loadDiaryAndHomework = async () => {
    const qs =
      user?.role === 'parent'
        ? `?className=${encodeURIComponent(user.className)}&studentId=${encodeURIComponent(user.id)}`
        : '';
    const res = await fetch(`${API_BASE}/api/diary${qs}`);
    const json = await res.json();
    if (json.success) setDiaryList(json.data);
  };

  // जब कोई modal या tab खुला हो, तो history में एक dummy state डालें
  const navGuardRef = React.useRef(false);


  useEffect(() => {
    if (user) {
      loadDashboard();
      loadNotices();
      loadMcqTests();
      loadDiaryAndHomework();
      if (user.role === 'principal') loadPendingFeeList();
      if (user.role === 'parent') {
        loadSyllabus();

             const qsStu = new URLSearchParams({
  studentId: user.id || '',
  scholarNo: user.scholarNo || '',
}).toString();
fetch(`${API_BASE}/api/marksheets?${qsStu}`)
  .then((r) => r.json())
  .then((j) => {
    if (j.success) {
      const list = Array.isArray(j.data) ? j.data : j.data ? [j.data] : [];
      const mine =
        list.find(
          (m) =>
            String(m.studentId || '') === String(user.id || '') ||
            String(m.scholarNo || '') === String(user.scholarNo || '')
        ) || list[0];
      setParentMarksheetPhoto(mine?.photo || mine?.imageUrl || mine?.marksheetUrl || '');
    }
  })
  .catch(() => {});



        fetch(`${API_BASE}/api/tests?className=${encodeURIComponent(user.className)}`)
          .then((r) => r.json())
          .then((j) => j.success && setParentTests(j.data));
      } else {
        loadStudentsForDiary();
      }
    }
  }, [user, activeTab]);

  useEffect(() => {
    if (activeTab === 'academic') loadSyllabus();
  }, [activeTab, sylFilter]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, mobile, pin, scholarNo }),
      });
      const json = await res.json();
      if (!json.success) return setLoginError(json.message || 'लॉगिन विफल रहा');

      localStorage.setItem('mgvm_user', JSON.stringify(json.user));
      setUser(json.user);

      setActiveTab('dashboard');
      setMenuOpen(false);
    } catch (err) {
      setLoginError('सर्वर से कनेक्ट नहीं हो सका (port 5003 चेक करें)');
    }
  };

  const sendWhatsApp = (phone, msg) => {
    if (!phone) return alert('मोबाइल नंबर नहीं है');
    window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };
  const sendSMS = (phone, msg) => {
    if (!phone) return alert('मोबाइल नंबर नहीं है');
    window.location.href = `sms:+91${phone}?body=${encodeURIComponent(msg)}`;
  };

   const handleSendReminderToDashboards = ({
  studentId,
  studentName,
  className,
  mobile,
  dueAmount,
  dueDate,
  message,
  alsoOpenWhatsApp = false,
  alsoOpenSMS = false,
}) => {
  const finalMsg =
    message ||
    `₹${Number(dueAmount || 0).toLocaleString("en-IN")} फीस बकाया है। कृपया ${dueDate || "निर्धारित तारीख"} तक फीस जमा करें।`;


 



  // 1) Parent + Student Dashboard के लिए इन-ऐप रिमाइंडर सेव
  const updated = sendInAppFeeReminder({
    studentId,
    studentName,
    className,
    mobile,
    dueAmount,
    dueDate,
    sentBy: user?.name || "Principal",
  });
  setFeeReminders(updated);

  // 2) आपका मौजूदा WhatsApp फ़ंक्शन
  if (alsoOpenWhatsApp && typeof sendWhatsApp === "function") {
    sendWhatsApp(mobile, finalMsg);
  }

  // 3) आपका मौजूदा SMS फ़ंक्शन
  if (alsoOpenSMS && typeof sendSMS === "function") {
    sendSMS(mobile, finalMsg);
  }
};




  const askAI = (customQuery) => {
    const queryText = typeof customQuery === 'string' ? customQuery : aiQuery;
    const q = queryText.toLowerCase();
    let reply =
      user.role === 'parent'
        ? `आपकी कुल बाकी फीस ₹${Math.max(
            0,
            (Number(user.totalFee) || 0) + (Number(user.previousDue) || 0) - (Number(user.paidFee) || 0)
          )} है।`
        : `कुल छात्र: ${summary.totalStudents}, उपस्थित: ${summary.todayPresent}, अनुपस्थित: ${summary.todayAbsent}, आज की फीस: ₹${summary.todayCollection}, बकाया: ₹${summary.totalDue}।`;
    if (q.includes('जन्मदिन') || q.includes('birthday')) {
      reply = summary.birthdayStudents?.length
        ? `आज ${summary.birthdayStudents.map((b) => b.name).join(', ')} का जन्मदिन है।`
        : 'आज किसी छात्र का जन्मदिन नहीं है।';
    }
    setAiReply(reply);
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(reply);
      u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(u);
    }
  };

  const startVoiceAI = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setAiInputOpen(true);
      setTimeout(() => aiInputRef.current?.focus(), 60);
      return alert('इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है, कृपया लिखकर पूछें।');
    }
    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setAiQuery(transcript);
      setAiInputOpen(true);
      askAI(transcript);
    };
    recognition.onerror = () => {
      setAiInputOpen(true);
      setTimeout(() => aiInputRef.current?.focus(), 60);
    };
    recognition.start();
  };

  const saveClassHomework = async (e) => {
    e.preventDefault();
    await fetch(`${API_BASE}/api/diary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: new Date().toISOString().slice(0, 10),
        className: hwForm.className,
        type: 'homework',
        studentId: '',
        subject: hwForm.subject,
        homework: hwForm.homework,
        teacherName: user.name,
      }),
    });
    setHwForm({ ...hwForm, subject: '', homework: '' });
    alert('कक्षा होमवर्क भेज दिया गया!');
    loadDiaryAndHomework();
  };

  // -------------------- 3-Line Menu (☰) --------------------
  const renderThreeLineMenu = () => (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.4)', borderRadius: 8, padding: '5px 10px', fontSize: 20, cursor: 'pointer', lineHeight: 1 }}
      >
        ☰
      </button>
      {menuOpen && (
        <div style={{ position: 'absolute', right: 0, top: 42, background: '#FFFFFF', border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 10, minWidth: 185, zIndex: 999, boxShadow: '0 10px 25px rgba(7,59,140,0.2)' }}>
          <button
            onClick={() => { setLang(lang === 'hi' ? 'en' : 'hi'); setMenuOpen(false); }}
            style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: 'none', background: COLORS.blue, color: '#fff', fontWeight: 700, cursor: 'pointer', marginBottom: 8, textAlign: 'left' }}
          >
            🌐 {txt.langToggle}
          </button>
          <button
            onClick={() => { localStorage.removeItem('mgvm_user'); setUser(null); setMenuOpen(false); }}
            style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: 'none', background: COLORS.red, color: '#fff', fontWeight: 700, cursor: 'pointer', textAlign: 'left' }}
          >
            🚪 {txt.logout}
          </button>
        </div>
      )}
    </div>
  );

  // ==================== 1. LOGIN SCREEN (अपडेटेड) ====================
  if (!user) {
    const loginText = {
      hi: {
        school: 'माँ गायत्री विद्या मन्दिर',
        sub: 'कपेली, उज्जैन (म.प्र.)',
        tagline: 'उज्जवल कल के लिए आज सीखें',
        principal: '👑 प्रिंसिपल लॉगिन',
        teacher: '👩‍🏫 टीचर लॉगिन',
        parent: '👨‍👩‍👧 पैरेंट / स्टूडेंट लॉगिन',
        scholar: 'स्कॉलर नंबर',
        mobile: 'मोबाइल नंबर',
        pin: 'Principal PIN',
        pass: 'पासवर्ड',
        submit: 'लॉगिन करें',
      },
      en: {
        school: 'Maa Gayatri Vidhya Mandir',
        sub: 'Kapeli, Ujjain (M.P.)',
        tagline: 'Ujjwal Kal Ke Liye Aaj Seekhen',
        principal: '👑 Principal Login',
        teacher: '👩‍🏫 Teacher Login',
        parent: '👨‍👩‍👧 Parent / Student Login',
        scholar: 'Scholar No.',
        mobile: 'Mobile No.',
        pin: 'Principal PIN',
        pass: 'Password',
        submit: 'Login',
      },
    }[lang];

    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundImage: `linear-gradient(rgba(7, 59, 140, 0.55), rgba(7, 59, 140, 0.72)), url('/school-building.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 18,
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.96)',
            borderRadius: 24,
            padding: '24px 26px',
            width: '100%',
            maxWidth: 400,
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.3)',
            border: `2px solid ${COLORS.border}`,
            textAlign: 'center',
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginBottom: 4 }}>
            <button
              type="button"
              onClick={() => setLang('hi')}
              style={{
                padding: '4px 10px',
                borderRadius: 12,
                border: '1px solid #0B5ED7',
                background: lang === 'hi' ? '#0B5ED7' : '#FFFFFF',
                color: lang === 'hi' ? '#FFFFFF' : '#0B5ED7',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              हिंदी
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              style={{
                padding: '4px 10px',
                borderRadius: 12,
                border: '1px solid #0B5ED7',
                background: lang === 'en' ? '#0B5ED7' : '#FFFFFF',
                color: lang === 'en' ? '#FFFFFF' : '#0B5ED7',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              English
            </button>
          </div>

          <img
            src="/school-logo.png"
            alt="Logo"
            onError={(e) => (e.target.style.display = 'none')}
            style={{ width: 88, height: 88, objectFit: 'contain' }}
          />
          <h2 style={{ margin: '6px 0 2px', color: COLORS.navyTop, fontWeight: 900, fontSize: 22 }}>
            {loginText.school}
          </h2>
          <p style={{ margin: '0 0 6px', fontSize: 13, color: COLORS.textMuted, fontWeight: 600 }}>
            {loginText.sub}
          </p>

          <div
            style={{
              background: 'transparent',
              color: COLORS.navyTop,
              padding: '4px 0 12px',
              fontSize: 13,
              fontWeight: 800,
            }}
          >
            {loginText.tagline}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <button
              type="button"
              onClick={() => setRole('principal')}
              style={{ ...rolePill(role === 'principal', COLORS.navyMid), width: '72%', padding: '9px 12px' }}
            >
              {loginText.principal}
            </button>
            <button
              type="button"
              onClick={() => setRole('teacher')}
              style={{ ...rolePill(role === 'teacher', COLORS.green), width: '72%', padding: '9px 12px' }}
            >
              {loginText.teacher}
            </button>
            <button
              type="button"
              onClick={() => setRole('parent')}
              style={{ ...rolePill(role === 'parent', COLORS.purple), width: '72%', padding: '9px 12px' }}
            >
              {loginText.parent}
            </button>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {role === 'parent' && (
              <input
                required
                placeholder={loginText.scholar}
                value={scholarNo}
                onChange={(e) => setScholarNo(e.target.value)}
                style={inpLight}
              />
            )}
            {(role === 'teacher' || role === 'parent') && (
              <input
                required
                type="tel"
                placeholder={loginText.mobile}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                style={inpLight}
              />
            )}
            {(role === 'principal' || role === 'teacher') && (
              <input
                required
                type="password"
                placeholder={role === 'principal' ? loginText.pin : loginText.pass}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                style={inpLight}
              />
            )}
            {loginError && <div style={{ color: COLORS.red, fontSize: 13, fontWeight: 600 }}>{loginError}</div>}
            <button
              type="submit"
              style={{
                width: '100%',
                padding: 12,
                borderRadius: 12,
                border: 'none',
                background: COLORS.navyTop,
                color: '#fff',
                fontWeight: 800,
                fontSize: 15,
                cursor: 'pointer',
              }}
            >
              {loginText.submit}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==================== 2. PARENT / STUDENT DASHBOARD (फोटो के अनुसार) ====================
  if (user.role === 'parent') {
    const totalFee = Number(user.totalFee) || 0;
    const prevDue = Number(user.previousDue) || 0;
    const paidFee = Number(user.paidFee) || 0;
    const pendingFee = Math.max(0, totalFee + prevDue - paidFee);

    return (
      <div style={{ minHeight: '100vh', background: COLORS.bgLight, color: COLORS.textDark, fontFamily: 'system-ui, sans-serif' }}>
        <header style={{ background: `linear-gradient(90deg, ${COLORS.navyTop}, ${COLORS.navyMid})`, color: '#fff', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {renderThreeLineMenu()}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <img src="/school-logo.png" alt="Logo" onError={(e) => (e.target.style.display = 'none')} style={{ width: 32, height: 32 }} />
            <span style={{ fontWeight: 800, fontSize: 15 }}>{txt.schoolName}</span>
          </div>
          <span style={{ fontSize: 18 }}>🔔</span>
        </header>

        <main style={{ maxWidth: 960, margin: '0 auto', padding: 14 }}>
          {activeTab !== 'dashboard' && (
            <button onClick={() => setActiveTab('dashboard')} style={backBtnStyle}>{txt.backDash}</button>
          )}

          {activeTab === 'dashboard' && (
            <>
            {/*NOTIFICATION BELL */}
            <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: '#FFFFFF',
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 14,
                  padding: '10px 14px',
                  marginBottom: 12,
                }}
              >
                <strong style={{ color: COLORS.navyTop, fontSize: 13 }}>
                  🔔 नोटिफिकेशन ({unreadCount} नए)
                </strong>

                <button
                  type="button"
                  onClick={() => setNotifOpen((p) => !p)}
                  style={{
                    position: 'relative',
                    background: COLORS.navyTop,
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: 10,
                    padding: '7px 14px',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  🔔
                  {unreadCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -6,
                        right: -6,
                        minWidth: 20,
                        height: 20,
                        padding: '0 5px',
                        borderRadius: 999,
                        background: '#EF4444',
                        color: '#fff',
                        fontSize: 11,
                        fontWeight: 800,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 52,
                      right: 0,
                      width: 340,
                      maxWidth: '94vw',
                      maxHeight: 380,
                      overflowY: 'auto',
                      background: '#FFFFFF',
                      color: COLORS.textDark,
                      borderRadius: 14,
                      border: `1px solid ${COLORS.border}`,
                      boxShadow: '0 14px 32px rgba(15, 39, 71, 0.22)',
                      zIndex: 1000,
                      padding: 12,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <strong style={{ color: COLORS.navyTop, fontSize: 14 }}>नोटिफिकेशन ({unreadCount} नए)</strong>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotifsRead}
                          style={{ background: 'none', border: 'none', color: COLORS.blue, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                        >
                          सभी पढ़ें
                        </button>
                      )}
                    </div>

                    {notificationsList.length === 0 ? (
                      <div style={{ fontSize: 13, color: COLORS.textMuted, padding: '12px 6px', textAlign: 'center' }}>
                        अभी कोई नोटिफिकेशन नहीं है।
                      </div>
                    ) : (
                      notificationsList.map((item) => {
                        const isUnread = !readNotifIds.includes(item.id);
                        return (
                          <div
                            key={item.id}
                            onClick={() => {
                              markNotifRead(item.id);
                              setNotifOpen(false);
                              setActiveTab('notices');
                            }}
                            style={{
                              padding: 10,
                              borderRadius: 10,
                              marginBottom: 8,
                              cursor: 'pointer',
                              background: isUnread ? '#FFFBEB' : '#F8FAFC',
                              border: `1px solid ${isUnread ? '#F59E0B' : COLORS.border}`,
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 3 }}>
                              <span style={{ fontSize: 11, fontWeight: 800, color: '#92400E' }}>{item.tag}</span>
                              {isUnread && <span style={{ fontSize: 10, fontWeight: 800, color: '#DC2626' }}>NEW</span>}
                            </div>
                            <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.navyTop }}>{item.title}</div>
                            <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 2 }}>{item.message}</div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              <div style={{ background: '#FFFFFF', borderRadius: 16, padding: 12, marginBottom: 14, border: `1px solid ${COLORS.border}`, boxShadow: '0 4px 12px rgba(7,59,140,0.06)' }}>
                <div style={{ fontWeight: 800, color: COLORS.navyTop, marginBottom: 6 }}>🤖 माँ गायत्री का AI Assistant</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input value={aiQuery} onChange={(e) => setAiQuery(e.target.value)} placeholder={txt.aiPlaceholder} style={{ ...inpLight, flex: 1 }} />
                  <button onClick={() => askAI()} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: COLORS.blue, color: '#fff', fontWeight: 700, cursor: 'pointer' }}>{txt.askBtn}</button>
                </div>
                {aiReply && <div style={{ marginTop: 8, fontSize: 13, color: COLORS.navyTop, background: '#E8F1FD', padding: 8, borderRadius: 8 }}>{aiReply}</div>}
              </div>

              <div style={{ background: '#FFFFFF', padding: 14, borderRadius: 16, marginBottom: 14, border: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', gap: 14 }}>
                <img src={user.photo || '/school-logo.png'} alt="Student" style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: `3px solid ${COLORS.navyMid}` }} />
                <div>
                  <h3 style={{ margin: 0, color: COLORS.navyTop }}>{user.name}</h3>
                  <div style={{ fontSize: 13, color: COLORS.textMuted }}>Class: {user.className} | Scholar No: {user.scholarNo}</div>
                  <div style={{ fontSize: 12, color: COLORS.textMuted }}>पिता: {user.fatherName || '-'}</div>
                </div>
              </div>
                

                {/* notice line render */}
              {todayNotices.length > 0 && (
  <div
    onClick={() => setActiveTab('notices')}
    style={{
      padding: '10px 14px',
      marginBottom: 14,
      borderRadius: 12,
      background: '#FFFBEB',
      border: '1px solid #F59E0B',
      color: '#78350F',
      fontSize: 13,
      fontWeight: 600,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      cursor: 'pointer',
    }}
  >
    {(() => {
      const raw = todayNotices[0]?.date || todayNotices[0]?.createdAt;
      const formattedDate = raw
        ? new Date(raw).toLocaleDateString('en-IN', {
            timeZone: 'Asia/Kolkata',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          })
        : '';

      return (
        <>
          📢 आज की सूचना{formattedDate ? ` (${formattedDate})` : ''}:{' '}
          <strong>{todayNotices[0]?.title ? `${todayNotices[0].title} — ` : ''}</strong>
          {todayNotices[0]?.message || todayNotices[0]?.body || todayNotices[0]?.description || ''}
        </>
      );
    })()}
  </div>
)}


              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                <div style={softCard('#FDECEC', '#B91C1C')}><div>पिछला बकाया</div><strong style={{ fontSize: 20 }}>₹{prevDue}</strong></div>
                <div style={softCard('#E8F1FD', '#1D4ED8')}><div>इस साल की फीस</div><strong style={{ fontSize: 20 }}>₹{totalFee}</strong></div>
                <div style={softCard('#E8F8F0', '#047857')}><div>कुल जमा</div><strong style={{ fontSize: 20 }}>₹{paidFee}</strong></div>
                <div style={softCard('#FFF3E0', '#D97706')}><div>बाकी फीस</div><strong style={{ fontSize: 20 }}>₹{pendingFee}</strong></div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 14 }}>
                {[
                  { id: 'homework', icon: '📘', l: txt.homework, c: COLORS.blue },
                  { id: 'diary', icon: '📓', l: txt.personalDiary, c: COLORS.purple },
                  { id: 'marksheet', icon: '📄', l: 'Marksheet', c: COLORS.green },
                  { id: 'academic', icon: '📚', l: 'Syllabus', c: COLORS.teal },
                  { id: 'tests', icon: '🎥', l: 'Test/Video', c: COLORS.orange },
                  { id: 'notices', icon: '🔔', l: txt.notices, c: COLORS.red },
                ].map((b) => (
                  <button key={b.id} onClick={() => setActiveTab(b.id)} style={{ background: '#FFFFFF', border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: '14px 8px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
                    <span style={{ fontSize: 24 }}>{b.icon}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: b.c }}>{b.l}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {activeTab === 'homework' && (
            <div style={whiteCard}>
              <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>📘 {txt.homework} ({user.className})</h3>
              {diaryList.filter((d) => !d.studentId).map((d) => (
                <div key={d._id} style={{ padding: 12, background: '#F8FAFC', border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 8 }}>
                  <strong>{d.subject}</strong> <small>({d.date})</small><p style={{ margin: '6px 0' }}>{d.homework}</p>
                  {d.photo && <img src={d.photo} alt="Diary" style={{ maxWidth: '100%', maxHeight: 220, borderRadius: 8, marginTop: 8, display: 'block' }} />}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'diary' && (
            <div style={whiteCard}>
              <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>📓 {txt.personalDiary}</h3>
              {diaryList.filter((d) => d.studentId === user.id).map((d) => (
                <div key={d._id} style={{ padding: 12, background: '#FFF3E0', border: '1px solid #F59E0B', borderRadius: 10, marginBottom: 8 }}>
                  <strong>{d.subject}</strong> <small>({d.date})</small><p style={{ margin: '6px 0' }}>{d.homework}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'tests' && (
            <div style={whiteCard}>
              <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>✅ ऑनलाइन मासिक टेस्ट (टिक लगाएँ)</h3>
              {testResult && (
                <div style={{ background: '#E8F8F0', color: '#047857', padding: 12, borderRadius: 10, marginBottom: 12, fontWeight: 800 }}>
                  🎉 आपका स्कोर: {testResult.score} / {testResult.total}
                </div>
              )}
              {mcqTests.length === 0 ? (
                <div style={{ color: COLORS.textMuted }}>अभी कोई ऑनलाइन टेस्ट उपलब्ध नहीं है।</div>
              ) : (
                mcqTests.map((t) => (
                  <div key={t._id} style={{ border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 14, marginBottom: 14 }}>
                    <h4 style={{ margin: '0 0 8px', color: COLORS.navyTop }}>{t.title} — {t.subject}</h4>
                    {t.questions.map((q, qIdx) => (
                      <div key={qIdx} style={{ marginBottom: 12 }}>
                        <div style={{ fontWeight: 700, marginBottom: 4 }}>{qIdx + 1}. {q.question}</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {q.options.map((opt, oIdx) => (
                            <label key={oIdx} style={{ fontSize: 14, cursor: 'pointer' }}>
                              <input
                                type="radio"
                                name={`${t._id}_${qIdx}`}
                                checked={selectedAnswers[`${t._id}_${qIdx}`] === oIdx}
                                onChange={() =>
                                  setSelectedAnswers((prev) => ({
                                    ...prev,
                                    [`${t._id}_${qIdx}`]: oIdx,
                                  }))
                                }
                              />{' '}
                              {opt}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={async () => {
                        const ansArray = t.questions.map((_, qIdx) => selectedAnswers[`${t._id}_${qIdx}`] ?? -1);
                        const res = await fetch(`${API_BASE}/api/mcq-submit`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            testId: t._id,
                            studentId: user.id,
                            studentName: user.name,
                            className: user.className,
                            answers: ansArray,
                          }),
                        });
                        const json = await res.json();
                        if (json.success) {
                          setTestResult({ score: json.score, total: json.total });
                          alert(`🎉 टेस्ट जमा हो गया! आपका स्कोर: ${json.score} / ${json.total}`);
                        }
                      }}
                      style={pillBtn(COLORS.green)}
                    >
                      सबमिट करें (ऑटो रिजल्ट देखें)
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'academic' && (
            <div style={whiteCard}>
              <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>📚 NCERT सिलेबस ({user.className} - {user.medium || 'Hindi'})</h3>
              {syllabus.map((s) => (
                <div key={s._id} style={{ padding: 10, borderBottom: `1px solid ${COLORS.border}` }}>
                  <strong>{s.subject}:</strong> {s.chapter}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'notices' && (
            <div style={whiteCard}>
              <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>🔔 {txt.notices}</h3>
              {notices.map((n) => (
                <div key={n._id} style={{ padding: 10, borderBottom: `1px solid ${COLORS.border}` }}>
                  <strong>{n.title}:</strong> {n.message}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'marksheet' && (
  <div style={whiteCard}>
    <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>
      📄 Marksheet — {user.name} (Scholar No: {user.scholarNo})
    </h3>
    {parentMarksheetPhoto ? (
      <img
        src={parentMarksheetPhoto}
        alt={`${user.name} Marksheet`}
        style={{
          width: '100%',
          maxWidth: 794,
          height: 'auto',
          display: 'block',
          margin: '0 auto',
          borderRadius: 10,
          border: `1px solid ${COLORS.border}`,
        }}
      />
    ) : (
      <div style={{ color: COLORS.textMuted, padding: 16, textAlign: 'center' }}>
        अभी इस छात्र की मार्कशीट अपलोड नहीं हुई है।
      </div>
    )}
  </div>
)}

        </main>
      </div>
    );
  }



  // ==================== 3. PRINCIPAL & TEACHER DASHBOARD (मूल लेआउट + सिर्फ़ स्टार्टिंग में प्रोफाइल) ====================
  const menuItems = [
    { id: 'students', label: txt.students, icon: '📝', bg: COLORS.blue, roles: ['principal', 'teacher'] },
    { id: 'teachers', label: txt.teachers, icon: '👩‍🏫', bg: COLORS.purple, roles: ['principal'] },
    { id: 'attendance', label: txt.attendance, icon: '✅', bg: COLORS.navyMid, roles: ['principal', 'teacher'] },
    { id: 'fees', label: txt.fees, icon: '💰', bg: COLORS.orange, roles: ['principal'] },
    { id: 'dueDashboard', label: txt.dueFeeAlert, icon: '📢', bg: COLORS.red, roles: ['principal'] },
    { id: 'absentDashboard', label: txt.absentAlert, icon: '🚨', bg: COLORS.pink, roles: ['principal'] },
    { id: 'homework', label: txt.homework, icon: '📘', bg: COLORS.green, roles: ['principal', 'teacher'] },
    { id: 'personalDiary', label: txt.personalDiary, icon: '📓', bg: COLORS.purple, roles: ['principal', 'teacher'] },
    { id: 'teacherTests', label: txt.teacherTests, icon: '🎥', bg: COLORS.teal, roles: ['principal', 'teacher'] },
    { id: 'academic', label: txt.academic, icon: '📚', bg: COLORS.navyMid, roles: ['principal', 'teacher'] },
    { id: 'documents', label: user.role === 'teacher' ? txt.documentsTeacher : txt.documents, icon: '📄', bg: COLORS.orange, roles: ['principal', 'teacher'] },
    { id: 'finance', label: txt.finance, icon: '🤖', bg: COLORS.purple, roles: ['principal'] },
    { id: 'extras', label: txt.extras, icon: '🗓️', bg: COLORS.navyTop, roles: ['principal', 'teacher'] },
    { id: 'notices', label: txt.notices, icon: '🔔', bg: COLORS.green, roles: ['principal', 'teacher'] },
  ].filter((item) => item.roles.includes(user.role));

  const profileClassText =
    (Array.isArray(user.assignedClasses) && user.assignedClasses.length > 0
      ? user.assignedClasses.join(', ')
      : user.className) || '';

  const assignedClassList = Array.isArray(user.assignedClasses) && user.assignedClasses.length > 0
    ? user.assignedClasses.map((c) => String(c).trim().toLowerCase())
    : user.className
      ? [String(user.className).trim().toLowerCase()]
      : [];

  const assignedStudentsCount =
    typeof students !== 'undefined' && Array.isArray(students)
      ? students.filter((s) =>
          assignedClassList.includes(String(s.className ?? s.class ?? '').trim().toLowerCase())
        ).length
      : (summary.assignedStudentsCount ?? summary.classStudents ?? 0);

  const teacherTotalStudents =
    user.role === 'teacher' ? assignedStudentsCount : summary.totalStudents;

  return (
    <div style={{ minHeight: '100vh', background: COLORS.bgLight, color: COLORS.textDark, fontFamily: 'system-ui, sans-serif' }}>
      <header
        style={{
          background: `linear-gradient(90deg, ${COLORS.navyTop}, ${COLORS.navyMid})`,
          color: '#fff',
          padding: '12px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img
            src="/school-logo.png"
            alt="Logo"
            onError={(e) => (e.target.style.display = 'none')}
            style={{ width: 38, height: 38 }}
          />
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>{txt.schoolName}</div>
            <div style={{ fontSize: 11, opacity: 0.9 }}>
              {txt.subLine} | {user.name} ({user.role.toUpperCase()})
            </div>
          </div>
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10 }}>
  <button
    type="button"
    onClick={() => setNotifOpen((p) => !p)}
    title="Notifications"
    style={{
      position: 'relative',
      background: 'transparent',
      border: 'none',
      padding: '4px 6px',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      lineHeight: 1,
    }}
  >
    <span style={{ fontSize: 22, color: '#FFFFFF' }}>🔔</span>
    {unreadCount > 0 && (
      <span
        style={{
          position: 'absolute',
          top: -1,
          right: -1,
          minWidth: 14,
          height: 14,
          padding: '0 3px',
          borderRadius: 999,
          background: '#EF4444',
          color: '#FFFFFF',
          fontSize: 9,
          fontWeight: 800,
          lineHeight: '14px',
          textAlign: 'center',
          border: `1.5px solid ${COLORS.navyTop}`,
          boxSizing: 'border-box',
        }}
      >
        {unreadCount > 99 ? '99+' : unreadCount}
      </span>
    )}
  </button>

  {renderThreeLineMenu()}

  {notifOpen && (
    <div
      style={{
        position: 'absolute',
        top: 44,
        right: 0,
        width: 340,
        maxWidth: '92vw',
        maxHeight: 380,
        overflowY: 'auto',
        background: '#FFFFFF',
        color: COLORS.textDark,
        borderRadius: 14,
        border: `1px solid ${COLORS.border}`,
        boxShadow: '0 14px 32px rgba(15, 39, 71, 0.25)',
        zIndex: 2000,
        padding: 12,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <strong style={{ color: COLORS.navyTop, fontSize: 14 }}>
          नोटिफिकेशन ({unreadCount} नए)
        </strong>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotifsRead}
            style={{
              background: 'none',
              border: 'none',
              color: COLORS.blue,
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            सभी पढ़ें
          </button>
        )}
      </div>

      {notificationsList.length === 0 ? (
        <div style={{ fontSize: 13, color: COLORS.textMuted, padding: '12px 6px', textAlign: 'center' }}>
          अभी कोई नोटिफिकेशन नहीं है।
        </div>
      ) : (
        notificationsList.map((item) => {
          const isUnread = !readNotifIds.includes(item.id);
          return (
            <div
              key={item.id}
              onClick={() => {
                markNotifRead(item.id);
                setNotifOpen(false);
                setActiveTab('notices');
              }}
              style={{
                padding: 10,
                borderRadius: 10,
                marginBottom: 8,
                cursor: 'pointer',
                background: isUnread ? '#FFFBEB' : '#F8FAFC',
                border: `1px solid ${isUnread ? '#F59E0B' : COLORS.border}`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 3 }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#92400E' }}>{item.tag}</span>
                {isUnread && <span style={{ fontSize: 10, fontWeight: 800, color: '#DC2626' }}>NEW</span>}
              </div>
              <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.navyTop }}>{item.title}</div>
              <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 2 }}>{item.message}</div>
            </div>
          );
        })
      )}
    </div>
  )}
</div>
      </header>

      <main style={{ maxWidth: 1080, margin: '0 auto', padding: 16 }}>
        {user.role === 'principal' && (
          <div style={{ background: '#FFFFFF', borderRadius: 16, padding: 14, marginBottom: 14, border: `1px solid ${COLORS.border}`, boxShadow: '0 4px 12px rgba(7,59,140,0.06)', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 24 }}>🤖</span>
            <input ref={aiInputRef} value={aiQuery} onChange={(e) => setAiQuery(e.target.value)} placeholder={txt.aiPlaceholder} style={{ ...inpLight, flex: 1, minWidth: 200 }} />
            <button type="button" onClick={startVoiceAI} style={{ padding: '9px 12px', borderRadius: 10, border: 'none', background: COLORS.navyMid, color: '#fff', fontWeight: 700, cursor: 'pointer' }}>🎤 बोलें</button>
            <button type="button" onClick={() => { setAiInputOpen((p) => !p); setTimeout(() => aiInputRef.current?.focus(), 60); }} style={{ padding: '9px 12px', borderRadius: 10, border: 'none', background: COLORS.purple, color: '#fff', fontWeight: 700, cursor: 'pointer' }}>⌨️ लिखें</button>
            <button onClick={() => askAI()} style={{ padding: '9px 16px', borderRadius: 10, border: 'none', background: COLORS.blue, color: '#fff', fontWeight: 700, cursor: 'pointer' }}>{txt.askBtn}</button>
            {aiInputOpen && !aiReply && <div style={{ width: '100%', fontSize: 12, color: COLORS.textMuted }}>लिखकर पूछें।</div>}
            {aiReply && <div style={{ width: '100%', fontSize: 13, color: COLORS.navyTop, background: '#E8F1FD', padding: 8, borderRadius: 8 }}>{aiReply}</div>}
          </div>
        )}

        {activeTab !== 'dashboard' && (
          <button onClick={() => setActiveTab('dashboard')} style={backBtnStyle}>{txt.backDash}</button>
        )}

        {activeTab === 'dashboard' && (
          <>
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: 16,
                padding: '12px 16px',
                marginBottom: 14,
                border: `1px solid ${COLORS.border}`,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                boxShadow: '0 4px 12px rgba(7,59,140,0.06)',
              }}
            >
              <img
                src={getAvatarSrc(user)}
                alt={user.name}
                onError={(e) => {
                  e.currentTarget.src = '/school-logo.png';
                }}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: `3px solid ${COLORS.navyMid}`,
                  flexShrink: 0,
                }}
              />
              <div style={{ lineHeight: 1.35 }}>
                <div style={{ fontSize: 17, fontWeight: 900, color: COLORS.navyTop }}>{user.name}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.textMuted }}>
                  {user.role === 'teacher'
                    ? `Teacher${profileClassText ? ` • Class: ${profileClassText}` : ''}`
                    : 'Principal'}
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.green }}>● Online</div>
              </div>
            </div>


            {/* teacher dashboard notice */}


            {todayNotices.length > 0 && (
  <div
    onClick={() => setActiveTab('notices')}
    style={{
      padding: '10px 14px',
      marginBottom: 14,
      borderRadius: 12,
      background: '#FFFBEB',
      border: '1px solid #F59E0B',
      color: '#78350F',
      fontSize: 13,
      fontWeight: 600,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      cursor: 'pointer',
    }}
  >
    {(() => {
      const raw = todayNotices[0]?.date || todayNotices[0]?.createdAt;
      const formattedDate = raw
        ? new Date(raw).toLocaleDateString('en-IN', {
            timeZone: 'Asia/Kolkata',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          })
        : '';

      return (
        <>
          📢 आज की सूचना{formattedDate ? ` (${formattedDate})` : ''}:{' '}
          <strong>{todayNotices[0]?.title ? `${todayNotices[0].title} — ` : ''}</strong>
          {todayNotices[0]?.message || todayNotices[0]?.body || todayNotices[0]?.description || ''}
        </>
      );
    })()}
  </div>
)}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 18 }}>
              <div style={softCard('#E8F8F0', '#047857')}>
                <div>{user.role === 'teacher' ? `Class Present (${profileClassText || 'Assigned'})` : txt.presentToday}</div>
                <strong style={{ fontSize: 22 }}>{summary?.todayPresent ?? 0} / {summary?.totalStudents?? 0 }</strong>
              </div>
              <div style={softCard('#FDECEC', '#B91C1C')}><div>{txt.absentToday}</div><strong style={{ fontSize: 22 }}>{summary.todayAbsent}</strong></div>
              <div style={softCard('#E8F1FD', '#1D4ED8')}>
                <div>{txt.teacherAtt}</div>
                <strong style={{ fontSize: 20 }}>{user.role === 'teacher' ? (summary.myTeacherAttMarked ? '✅ Marked' : '❌ Pending') : `${summary.todayTeacherPresent} / ${summary.totalTeachers}`}</strong>
              </div>
              {user.role === 'principal' && (
                <>
                  <div style={softCard('#F3E8FF', '#6D28D9')}><div>{txt.todayFee}</div><strong style={{ fontSize: 22 }}>₹{summary.todayCollection}</strong></div>
                  <div style={softCard('#FFF3E0', '#D97706')}><div>{txt.totalDue}</div><strong style={{ fontSize: 22 }}>₹{summary.totalDue}</strong></div>
                </>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  style={{ background: item.bg, border: 'none', borderRadius: 14, padding: '18px 14px', color: '#fff', display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, fontWeight: 700, cursor: 'pointer', boxShadow: '0 6px 14px rgba(0,0,0,0.1)' }}
                >
                  <span style={{ fontSize: 22 }}>{item.icon}</span><span>{item.label}</span>
                </button>
              ))}
            </div>

                {/* session promote */}
           {user.role === 'principal' && (
  <div
    style={{
      marginTop: 24,
      marginBottom: 24,
      paddingBottom: 8,
      clear: 'both',
      width: '100%',
      flexShrink: 0,
    }}
  >
    <ClassPromotionCard
      apiBase={API_BASE}
      onPromoted={() => {
        if (typeof loadDashboard === 'function') loadDashboard();
      }}
    />
  </div>
)}


          </>
        )}
      

        {activeTab === 'dueDashboard' && (
          <div style={whiteCard}>
            <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>📢 {txt.dueFeeAlert} ({pendingFeeList.length})</h3>
            {pendingFeeList.map((s) => {
              const msg = `नमस्ते अभिभावक, माँ गायत्री विद्या मन्दिर, कपेली से अनुरोध है कि आपके बच्चे ${s.name} (कक्षा ${s.className}) की बकाया फीस ₹${s.due} शीघ्र जमा करें।`;
              return (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: 10, background: '#F8FAFC', border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 8 }}>
                  <div><strong>{s.name}</strong> ({s.className}) — <span style={{ color: COLORS.red, fontWeight: 700 }}>₹{s.due}</span> | 📞 {s.mobile || '-'}</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => sendWhatsApp(s.mobile, msg)} style={pillBtn(COLORS.green)}>{txt.whatsapp}</button>
                    <button onClick={() => sendSMS(s.mobile, msg)} style={pillBtn(COLORS.blue)}>{txt.sms}</button>
                  
                         <button
  type="button"
  onClick={(e) => {
    try {
      // अगर आपके .map() में item, s, stu, या row है, तो यहाँ सबसे पहले वही रखें
      const targetStudent =
        (typeof item !== "undefined" && item) ||
        (typeof s !== "undefined" && s) ||
        (typeof stu !== "undefined" && stu) ||
        (typeof row !== "undefined" && row) ||
        null;

      if (!targetStudent) {
        console.warn("Student item scope में नहीं मिला; DOM fallback चेक हो रहा है।");
      }

      const storageKey = "mgvm_in_app_fee_reminders_v1";
      const existing = JSON.parse(localStorage.getItem(storageKey) || "[]");

      const dueAmt = Number(
        targetStudent?.dueAmount ??
          targetStudent?.pendingFee ??
          targetStudent?.feeDue ??
          targetStudent?.balance ??
          0
      );

      const dueDate =
        (typeof selectedDueDate !== "undefined" && selectedDueDate) ||
        new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);

      const studentName =
        targetStudent?.name || targetStudent?.studentName || "Student";

      const newReminder = {
        id: String(Date.now()),
        studentId: String(
          targetStudent?._id ||
            targetStudent?.id ||
            targetStudent?.scholarNo ||
            targetStudent?.rollNo ||
            studentName
        ),
        studentName,
        className: targetStudent?.className || targetStudent?.class || "",
        mobile: String(targetStudent?.mobile || targetStudent?.phone || "").replace(
          /\D/g,
          ""
        ),
        dueAmount: dueAmt,
        dueDate,
        message: `₹${dueAmt.toLocaleString("en-IN")} फीस बकाया है। कृपया ${dueDate} तक फीस जमा करें।`,
        createdAt: new Date().toISOString(),
        seen: false,
      };

      const updated = [newReminder, ...existing];
      localStorage.setItem(storageKey, JSON.stringify(updated));

      if (typeof setFeeReminders === "function") {
        setFeeReminders(updated);
      }

      window.dispatchEvent(new Event("mgvm_fee_reminder_updated"));

      // alert() से main thread block होता है; console + non-blocking UI feedback बेहतर है
      console.log("Reminder saved:", newReminder);
      setTimeout(() => {
        alert(
          `सफलतापूर्वक रिमाइंडर भेज दिया गया: ${newReminder.studentName} (${newReminder.dueDate})`
        );
      }, 0);
    } catch (err) {
      console.error("Reminder error:", err);
      setTimeout(() => {
        alert("रिमाइंडर सेव नहीं हो पाया: " + err.message);
      }, 0);
    }
  }}
  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white"
>
  App Reminder भेजें
</button>
                  
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'absentDashboard' && (
          <div style={whiteCard}>
            <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>🚨 {txt.absentAlert} ({summary.absentStudentsList?.length || 0})</h3>
            {(summary.absentStudentsList || []).length === 0 ? <div>आज कोई छात्र अनुपस्थित नहीं है।</div> : summary.absentStudentsList.map((a, i) => {
              const msg = `नमस्ते अभिभावक, माँ गायत्री विद्या मन्दिर, कपेली से सूचना: आज आपका बच्चा ${a.name} (कक्षा ${a.className}) अनुपस्थित है।`;
              return (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: 10, background: '#F8FAFC', border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 8 }}>
                  <div><strong>{a.name}</strong> ({a.className}) | 📞 {a.mobile || '-'}</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => sendWhatsApp(a.mobile, msg)} style={pillBtn(COLORS.green)}>{txt.whatsapp}</button>
                    <button onClick={() => sendSMS(a.mobile, msg)} style={pillBtn(COLORS.blue)}>{txt.sms}</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'homework' && (
          <div style={whiteCard}>
            <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>📘 {txt.homework}</h3>
            <form onSubmit={saveClassHomework} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
              <select value={hwForm.className} onChange={(e) => setHwForm({ ...hwForm, className: e.target.value })} style={inpLight}>
                {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
              <input required placeholder="विषय (Subject)" value={hwForm.subject} onChange={(e) => setHwForm({ ...hwForm, subject: e.target.value })} style={inpLight} />
              <textarea required placeholder="होमवर्क लिखें..." value={hwForm.homework} onChange={(e) => setHwForm({ ...hwForm, homework: e.target.value })} style={inpLight} />
              <button type="submit" style={pillBtn(COLORS.blue)}>पूरी क्लास को भेजें</button>
            </form>
            {diaryList.filter((d) => !d.studentId).map((d) => (
              <div key={d._id} style={{ background: '#F8FAFC', border: `1px solid ${COLORS.border}`, padding: 10, borderRadius: 8, marginBottom: 6 }}>
                <strong>{d.className} | {d.subject}</strong> ({d.date}): {d.homework}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'personalDiary' && (
          <div style={whiteCard}>
            <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>📓 {txt.personalDiary}</h3>
            <form onSubmit={savePersonalDiary} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
              <select
                required
                value={pDiaryForm.studentId}
                onChange={(e) => setPDiaryForm({ ...pDiaryForm, studentId: e.target.value })}
                style={inpLight}
              >
                <option value="">-- छात्र चुनें --</option>
                {allStudents.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.className}) - {s.scholarNo}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="विषय / शीर्षक"
                value={pDiaryForm.subject}
                onChange={(e) => setPDiaryForm({ ...pDiaryForm, subject: e.target.value })}
                style={inpLight}
              />
              <textarea
                required
                placeholder="केवल इस छात्र के लिए होमवर्क / संदेश लिखें..."
                value={pDiaryForm.homework}
                onChange={(e) => setPDiaryForm({ ...pDiaryForm, homework: e.target.value })}
                style={inpLight}
              />
              <label style={{ fontSize: 13, fontWeight: 700, color: COLORS.navyTop }}>
                🖼️ गैलरी से फोटो अपलोड करें (वैकल्पिक):
              </label>
              <input type="file" accept="image/*" onChange={handleDiaryPhotoChange} style={inpLight} />
              {pDiaryForm.photo && (
                <img src={pDiaryForm.photo} alt="Preview" style={{ width: 120, borderRadius: 8, border: `1px solid ${COLORS.border}` }} />
              )}
              <button type="submit" style={pillBtn(COLORS.orange)}>पर्सनल डायरी भेजें</button>
            </form>

            {diaryList
              .filter((d) => d.studentId)
              .map((d) => (
                <div key={d._id} style={{ background: '#FFF3E0', border: '1px solid #F59E0B', padding: 10, borderRadius: 8, marginBottom: 6 }}>
                  <strong>{d.studentName} ({d.className}) | {d.subject}</strong> <small>({d.date})</small>
                  <p style={{ margin: '6px 0' }}>{d.homework}</p>
                  {d.photo && (
                    <img src={d.photo} alt="Diary" style={{ maxWidth: '100%', maxHeight: 220, borderRadius: 8, marginTop: 8, display: 'block' }} />
                  )}
                </div>
              ))}
          </div>
        )}

        {activeTab === 'teacherTests' && (
          <div style={whiteCard}>
            <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>✅ ऑटो-चेक मासिक टेस्ट बनाएँ (टिक लगाने वाला)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginBottom: 12 }}>
              <select value={mcqForm.className} onChange={(e) => setMcqForm({ ...mcqForm, className: e.target.value })} style={inpLight}>
                {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
              <input placeholder="विषय (Subject)" value={mcqForm.subject} onChange={(e) => setMcqForm({ ...mcqForm, subject: e.target.value })} style={inpLight} />
              <input placeholder="टेस्ट का नाम (जैसे: दिसंबर टेस्ट)" value={mcqForm.title} onChange={(e) => setMcqForm({ ...mcqForm, title: e.target.value })} style={inpLight} />
            </div>

            {mcqQuestions.map((q, qIdx) => (
              <div key={qIdx} style={{ background: '#F8FAFC', border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 12, marginBottom: 10 }}>
                <input
                  placeholder={`प्रश्न ${qIdx + 1} लिखें...`}
                  value={q.question}
                  onChange={(e) => {
                    const updated = [...mcqQuestions];
                    updated[qIdx].question = e.target.value;
                    setMcqQuestions(updated);
                  }}
                  style={{ ...inpLight, marginBottom: 8 }}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {['A', 'B', 'C', 'D'].map((optLabel, oIdx) => (
                    <input
                      key={oIdx}
                      placeholder={`विकल्प ${optLabel}`}
                      value={q.options[oIdx]}
                      onChange={(e) => {
                        const updated = [...mcqQuestions];
                        updated[qIdx].options[oIdx] = e.target.value;
                        setMcqQuestions(updated);
                      }}
                      style={inpLight}
                    />
                  ))}
                </div>
                <div style={{ marginTop: 8, fontSize: 13 }}>
                  <strong>सही उत्तर चुनें: </strong>
                  <select
                    value={q.correctIndex}
                    onChange={(e) => {
                      const updated = [...mcqQuestions];
                      updated[qIdx].correctIndex = Number(e.target.value);
                      setMcqQuestions(updated);
                    }}
                    style={{ padding: '4px 8px', borderRadius: 6 }}
                  >
                    <option value={0}>विकल्प A</option>
                    <option value={1}>विकल्प B</option>
                    <option value={2}>विकल्प C</option>
                    <option value={3}>विकल्प D</option>
                  </select>
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setMcqQuestions([...mcqQuestions, { question: '', options: ['', '', '', ''], correctIndex: 0 }])}
                style={pillBtn(COLORS.blue)}
              >
                + एक और प्रश्न जोड़ें
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!mcqForm.subject || !mcqForm.title) return alert('विषय और टेस्ट का नाम भरें');
                  await fetch(`${API_BASE}/api/mcq-tests`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...mcqForm, teacherName: user.name, questions: mcqQuestions }),
                  });
                  alert('✅ टिक लगाने वाला टेस्ट बच्चों के डैशबोर्ड पर भेज दिया गया!');
                  setMcqForm({ ...mcqForm, subject: '', title: '' });
                  setMcqQuestions([{ question: '', options: ['', '', '', ''], correctIndex: 0 }]);
                  loadMcqTests();
                }}
                style={pillBtn(COLORS.green)}
              >
                💾 टेस्ट सेव करें व भेजें
              </button>
            </div>
          </div>
        )}

        {activeTab === 'students' && <Students apiBase={API_BASE} lang={lang} user={user} />}
        {(activeTab === 'teachers' || activeTab === 'attendance') && <TeachersAndAttendance apiBase={API_BASE} lang={lang} user={user} initialView={activeTab} onAttendanceSaved={loadDashboard} />}
        {activeTab === 'documents' && <Documents apiBase={API_BASE} lang={lang} user={user} />}
        {activeTab === 'fees' && <Fees apiBase={API_BASE} user={user} />}

      {activeTab === 'aiAssistant' && (
  <RoleAiAssistant
    role={user?.role === 'principal' ? 'principal' : 'teacher'}
    lang={lang}
    contextData={{
      schoolName: 'माँ गायत्री विद्या मंदिर',
      role: user?.role,
      studentsCount: students?.length || 0,
      teachersCount: teachers?.length || 0
    }}
  />
)}

        {activeTab === 'finance' && <FinanceAndAI apiBase={API_BASE} user={user} />}
        {activeTab === 'extras' && <Extras apiBase={API_BASE} user={user} />}

       {activeTab === 'notices' && (
          <div style={whiteCard}>
            <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>🔔 {txt.notices}</h3>
            {user.role === 'principal' && (
              <>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await fetch(`${API_BASE}/api/notices`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ ...newNotice, date: getISTDateKey(new Date()) }),
                    });
                    setNewNotice({ title: '', message: '' });
                    await loadNotices();
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}
                >
                  <input
                    placeholder="शीर्षक"
                    value={newNotice.title}
                    onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                    style={inpLight}
                  />
                  <textarea
                    placeholder="संदेश"
                    value={newNotice.message}
                    onChange={(e) => setNewNotice({ ...newNotice, message: e.target.value })}
                    style={inpLight}
                  />
                  <button type="submit" style={pillBtn(COLORS.blue)}>सेव करें</button>
                </form>

                {/* Notification for Principal */}
                <div style={{ background: '#F8FAFC', border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 12, marginBottom: 16 }}>
                  <h4 style={{ margin: '0 0 8px', color: COLORS.navyTop }}>📣 लाइव नोटिफिकेशन भेजें</h4>

                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                    {[
                      { label: '📝 परीक्षा', category: 'exam', targetRole: 'all', title: 'परीक्षा सूचना', message: 'आगामी परीक्षाएँ शीघ्र प्रारंभ होने वाली हैं। कृपया तैयारी रखें।' },
                      { label: '💰 किस्त/फीस', category: 'fee', targetRole: 'student', title: 'मासिक फीस किस्त', message: 'इस महीने की किस्त आ गई है। कृपया समय पर फीस जमा करें।' },
                      { label: '🚫 छुट्टी नियम', category: 'leave', targetRole: 'teacher', title: 'अवकाश निर्देश', message: 'निर्धारित अवधि में छुट्टी स्वीकृत नहीं की जाएगी।' },
                      { label: '🪔 दीपावली', category: 'festival', targetRole: 'all', title: 'शुभ दीपावली 🪔', message: 'आप सभी को दीपावली की हार्दिक शुभकामनाएँ!' },
                      { label: '🎄 क्रिसमस', category: 'festival', targetRole: 'all', title: 'मेरी क्रिसमस 🎄', message: 'क्रिसमस डे की हार्दिक शुभकामनाएँ!' },
                    ].map((t) => (
                      <button
                        key={t.label}
                        type="button"
                        onClick={() => setNewNotif({ title: t.title, message: t.message, category: t.category, targetRole: t.targetRole })}
                        style={{ padding: '5px 10px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!newNotif.title.trim() || !newNotif.message.trim()) return;

                      const payload = {
                        ...newNotif,
                        date: getISTDateKey(new Date()),
                        createdAt: new Date().toISOString(),
                      };

                      try {
                        await fetch(`${API_BASE}/api/notifications`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify(payload),
                        });
                      } catch (_) {}

                      const key = 'mgvm_principal_notifications_v1';
                      const existing = JSON.parse(localStorage.getItem(key) || '[]');
                      const updated = [{ id: `notif_${Date.now()}`, ...payload }, ...existing];
                      localStorage.setItem(key, JSON.stringify(updated));
                      window.dispatchEvent(new Event('mgvm_notifications_updated'));

                      setNewNotif({ title: '', message: '', category: 'exam', targetRole: 'all' });
                      alert('✅ नोटिफिकेशन भेज दिया गया है!');
                    }}
                    style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <select
                        value={newNotif.targetRole}
                        onChange={(e) => setNewNotif({ ...newNotif, targetRole: e.target.value })}
                        style={inpLight}
                      >
                        <option value="all">सभी को (Teacher + Parent/Student)</option>
                        <option value="teacher">केवल Teacher को</option>
                        <option value="student">केवल Parent / Student को</option>
                      </select>

                      <select
                        value={newNotif.category}
                        onChange={(e) => setNewNotif({ ...newNotif, category: e.target.value })}
                        style={inpLight}
                      >
                        <option value="exam">परीक्षा (Exam)</option>
                        <option value="fee">फीस / किस्त (Fee)</option>
                        <option value="leave">छुट्टी नियम (Leave)</option>
                        <option value="festival">त्यौहार (Festival)</option>
                        <option value="general">सामान्य (General)</option>
                      </select>
                    </div>

                    <input
                      required
                      placeholder="नोटिफिकेशन शीर्षक"
                      value={newNotif.title}
                      onChange={(e) => setNewNotif({ ...newNotif, title: e.target.value })}
                      style={inpLight}
                    />
                    <textarea
                      required
                      placeholder="संदेश लिखें..."
                      value={newNotif.message}
                      onChange={(e) => setNewNotif({ ...newNotif, message: e.target.value })}
                      style={inpLight}
                    />
                    <button type="submit" style={pillBtn(COLORS.navyMid)}>नोटिफिकेशन भेजें</button>
                  </form>
                </div>
              </>
            )}

            {notices.map((n, idx) => (
              <div
                key={n._id || n.id || idx}
                style={{ background: '#F8FAFC', border: `1px solid ${COLORS.border}`, padding: 10, borderRadius: 8, marginBottom: 6 }}
              >
                <strong>{n.title}</strong> <small>({n.date})</small>
                <p style={{ margin: '4px 0 0' }}>{n.message}</p>
              </div>
            ))}
          </div>
        )}


        {activeTab === 'academic' && (
          <div style={whiteCard}>
            <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>📚 {txt.academic}</h3>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <select value={sylFilter.className} onChange={(e) => setSylFilter({ ...sylFilter, className: e.target.value })} style={inpLight}>
                {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
              <select value={sylFilter.medium} onChange={(e) => setSylFilter({ ...sylFilter, medium: e.target.value })} style={inpLight}>
                <option value="Hindi">Hindi Medium</option><option value="English">English Medium</option>
              </select>
            </div>
            {syllabus.map((s) => (
              <div key={s._id} style={{ background: '#F8FAFC', border: `1px solid ${COLORS.border}`, padding: 10, borderRadius: 8, marginBottom: 6 }}>
                <strong>{s.subject}:</strong> {s.chapter}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

const getAvatarSrc = (u) =>
  u?.photo ||
  (u?.role === 'teacher'
    ? '/teacher-avatar.png'
    : u?.role === 'principal'
      ? '/principal-avatar.png'
      : '/school-logo.png');

const softCard = (bg, color) => ({
  background: bg,
  color,
  padding: 14,
  borderRadius: 14,
  textAlign: 'center',
  border: `1px solid ${color}33`,
  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
});
const rolePill = (active, bg) => ({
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
const pillBtn = (bg) => ({ padding: '8px 14px', borderRadius: 10, border: 'none', background: bg, color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 13 });
const backBtnStyle = { padding: '8px 14px', borderRadius: 10, border: `1px solid ${COLORS.border}`, background: '#FFFFFF', color: COLORS.navyTop, fontWeight: 700, cursor: 'pointer', marginBottom: 14 };
const whiteCard = { background: '#FFFFFF', borderRadius: 16, padding: 16, border: `1px solid ${COLORS.border}`, boxShadow: '0 4px 14px rgba(7,59,140,0.06)' };
const inpLight = { padding: '10px 12px', borderRadius: 10, border: `1px solid ${COLORS.border}`, fontSize: 14, width: '100%', boxSizing: 'border-box', background: '#FFFFFF', color: COLORS.textDark };