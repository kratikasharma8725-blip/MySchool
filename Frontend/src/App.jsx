import React, { useState, useEffect, useMemo, useRef } from 'react';
import Students from './Students';
import TeachersAndAttendance from './TeachersAndAttendance';
import Documents from './Documents';
import Fees from './Fees';
import Extras from './Extras';
import ClassPromotionCard from './ClassPromotionCard';
import LoginScreen from './LoginScreen';
import StudentDashboard from './StudentDashboard';
import ParentDashboard from './ParentDashboard';
import PrincipalTeacherTabs from './PrincipalTeacherTabs';
import BirthdayBanner from './BirthdayBanner';
import {
  sendWhatsAppWish,
  sendSMSWish,
  sendBirthdayToDashboard,
} from './birthdayActions';
import {
  API_BASE,
  COLORS,
  T,
  getISTDateKey,
  getAvatarSrc,
  softCard,
  backBtnStyle,
  inpLight,
} from './appTheme';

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
  const [feeReminders, setFeeReminders] = useState([]);
  const [aiQuery, setAiQuery] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [aiInputOpen, setAiInputOpen] = useState(false);
  const aiInputRef = useRef(null);

  //birthday banner usestate
  const [todayBirthdays, setTodayBirthdays] = useState([]);
const [principalBirthday, setPrincipalBirthday] = useState(null);
const [teacherBirthdays, setTeacherBirthdays] = useState([]);
const [studentBirthdays, setStudentBirthdays] = useState([]);

  const [notices, setNotices] = useState([]);
  const [newNotice, setNewNotice] = useState({ title: '', message: '' });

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

  //birthday card related
  const dedupeBirthdays = (items = []) => {
  const seen = new Set();
  return (Array.isArray(items) ? items : []).filter((item) => {
    const type = item?.personType || (item?.className ? 'student' : 'teacher');
    const id = String(item?._id || item?.id || item?.name || '');
    const key = `${type}-${id}`;
    if (!id || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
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

      const audience =
        user.role === 'teacher' ? 'Teachers' : user.role === 'principal' ? 'All' : 'Parents';

      const noticeQs = new URLSearchParams({
        audience,
      }).toString();

      const [res, bRes, nRes] = await Promise.all([
        fetch(`${API_BASE}/api/dashboard/summary?${qs}`, { cache: 'no-store' }),
        fetch(`${API_BASE}/api/birthdays/today`, { cache: 'no-store' }).catch(() => null),
        fetch(`${API_BASE}/api/notices?${noticeQs}`, { cache: 'no-store' }).catch(() => null),
      ]);

      const json = await res.json();
      if (json.success) setSummary(json);

      if (bRes && bRes.ok) {
        const bJson = await bRes.json();
        if (bJson.success) {
          const allStudents = bJson.students || [];
          const normClass = (v = '') =>
            String(v).toLowerCase().replace(/^class\s*/i, '').replace(/\s+/g, ' ').trim();
          const teacherClsSet = new Set(classList.map(normClass).filter(Boolean));

          const matchedStudents =
            user.role === 'teacher' && teacherClsSet.size > 0
              ? allStudents.filter((s) => teacherClsSet.has(normClass(s.className)))
              : allStudents;

          const uniqueTeachers = dedupeBirthdays(
            (bJson.teachers || []).map((t) => ({ ...t, personType: 'teacher' }))
          );
          const uniqueStudents = dedupeBirthdays(
            (matchedStudents.length ? matchedStudents : allStudents).map((s) => ({
              ...s,
              personType: 'student',
            }))
          );
          const uniqueCombined = dedupeBirthdays([
            ...uniqueTeachers,
            ...uniqueStudents,
            ...(bJson.data || []),
          ]);

          setTodayBirthdays(uniqueCombined);
          setPrincipalBirthday(bJson.principalBirthday || null);
          setTeacherBirthdays(uniqueTeachers);
          setStudentBirthdays(uniqueStudents);
        }
      }

      if (nRes && nRes.ok) {
        const nJson = await nRes.json();
        const raw = Array.isArray(nJson?.data) ? nJson.data : [];
        const seen = new Set();
        const uniqueAll = raw.filter((n) => {
          const idKey = n?._id || n?.id ? String(n._id || n.id) : '';
          const textKey = `${(n?.title || '').trim().toLowerCase()}|${(n?.message || n?.body || '').trim().toLowerCase()}`;
          if ((idKey && seen.has(idKey)) || seen.has(textKey)) return false;
          if (idKey) seen.add(idKey);
          seen.add(textKey);
          return true;
        });

        setNotices(uniqueAll);
      }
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
    const audience =
      user?.role === 'teacher' ? 'Teachers' : user?.role === 'principal' ? 'All' : 'Parents';
    const qs = new URLSearchParams({ audience }).toString();
    const res = await fetch(`${API_BASE}/api/notices?${qs}`, { cache: 'no-store' });
    const json = await res.json();
    if (json.success) {
      const raw = Array.isArray(json.data) ? json.data : [];
      const seen = new Set();
      const uniqueNotices = raw.filter((n) => {
        const idKey = n?._id || n?.id ? String(n._id || n.id) : '';
        const textKey = `${(n?.title || '').trim().toLowerCase()}|${(n?.message || n?.body || '').trim().toLowerCase()}`;
        if ((idKey && seen.has(idKey)) || seen.has(textKey)) return false;
        if (idKey) seen.add(idKey);
        seen.add(textKey);
        return true;
      });
      setNotices(uniqueNotices);
    }
  } catch (e) {}
};

  const [dismissedNoticeIds, setDismissedNoticeIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('mgvm_dismissed_notices') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [showNoticeHistory, setShowNoticeHistory] = useState(true);

  const getNoticeId = (n, idx = 0) =>
    String(
      n?._id ||
        n?.id ||
        `${(n?.title || '').trim()}|${(n?.message || n?.body || '').trim()}|${n?.createdAt || n?.date || idx}`
    );

  const dedupeNotices = (list = []) => {
    const seen = new Set();
    return (Array.isArray(list) ? list : []).filter((n, idx) => {
      const id = getNoticeId(n, idx);
      const textKey = `${(n?.title || '').trim().toLowerCase()}|${(n?.message || n?.body || '').trim().toLowerCase()}`;
      if (seen.has(id) || seen.has(textKey)) return false;
      seen.add(id);
      seen.add(textKey);
      return true;
    });
  };

  const dismissNoticeFromDashboard = (notice, idx = 0) => {
    const id = getNoticeId(notice, idx);
    setDismissedNoticeIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem('mgvm_dismissed_notices', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const restoreDashboardNotices = () => {
    setDismissedNoticeIds([]);
    try {
      localStorage.removeItem('mgvm_dismissed_notices');
    } catch {}
  };

  const dismissedSet = new Set(dismissedNoticeIds);
  const noticeHistoryList = dedupeNotices(notices);

  const dashboardNotices = noticeHistoryList.filter((n, idx) => {
    const id = getNoticeId(n, idx);
    if (user?.role === 'principal' && dismissedSet.has(id)) return false;
    return true;
  });

  const todayISTKey = getISTDateKey(new Date());
  const todayNotices = dashboardNotices.filter((n) => {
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
      const names = dedupeBirthdays([
        ...(teacherBirthdays || []),
        ...(studentBirthdays || []),
        ...(summary.birthdayStudents || []),
      ]).map((b) => b.name).filter(Boolean);

      reply = names.length
        ? `आज ${names.join(', ')} का जन्मदिन है।`
        : 'आज किसी का जन्मदिन नहीं है।';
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

  if (!user) {
    return (
      <LoginScreen
        lang={lang}
        setLang={setLang}
        role={role}
        setRole={setRole}
        scholarNo={scholarNo}
        setScholarNo={setScholarNo}
        mobile={mobile}
        setMobile={setMobile}
        pin={pin}
        setPin={setPin}
        loginError={loginError}
        handleLogin={handleLogin}
      />
    );
  }

  if (user.role === 'parent') {
    return (
      <ParentDashboard
        user={user}
        txt={txt}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        renderThreeLineMenu={renderThreeLineMenu}
        unreadCount={unreadCount}
        notifOpen={notifOpen}
        setNotifOpen={setNotifOpen}
        notificationsList={notificationsList}
        readNotifIds={readNotifIds}
        markNotifRead={markNotifRead}
        markAllNotifsRead={markAllNotifsRead}
        aiQuery={aiQuery}
        setAiQuery={setAiQuery}
        askAI={askAI}
        aiReply={aiReply}
        todayNotices={todayNotices}
        diaryList={diaryList}
        mcqTests={mcqTests}
        selectedAnswers={selectedAnswers}
        setSelectedAnswers={setSelectedAnswers}
        testResult={testResult}
        setTestResult={setTestResult}
        syllabus={syllabus}
        notices={notices}
        parentMarksheetPhoto={parentMarksheetPhoto}
        principalBirthday={principalBirthday}
        teacherBirthdays={teacherBirthdays}
      />
    );
  }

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

            {/* Birthday banner principal */}
               {user.role === 'principal' && (
  <BirthdayBanner
    mode="principal"
    user={user}
    principalBirthday={principalBirthday}
    teacherBirthdays={teacherBirthdays}
    studentBirthdays={studentBirthdays}
    birthdays={[
      ...(teacherBirthdays || []).map((t) => ({ ...t, personType: 'teacher' })),
      ...(todayBirthdays.length > 0
        ? todayBirthdays
        : (summary?.birthdayStudents || []).map((s) => ({
            id: s.id,
            personType: 'student',
            name: s.name,
            className: s.className,
            dob: s.dob,
            mobile: s.mobile || '',
          }))),
    ]}
    onSendWhatsApp={sendWhatsAppWish}
    onSendSMS={sendSMSWish}
    onSendToDashboard={(audience, person, message) =>
      sendBirthdayToDashboard({
        apiBase: API_BASE,
        audience,
        person,
        message,
        onSuccess: loadDashboard,
      })
    }
  />
)}

            {/* Notice banner */}
            {todayNotices.length > 0 && (() => {
  const isBirthdayNotice = (n) =>
    n?.category === 'birthday' ||
    /जन्मदिन|birthday|🎂/i.test(`${n?.title || ''} ${n?.message || ''}`);

  const birthdayItems = todayNotices.filter(isBirthdayNotice);
  const regularItems = todayNotices.filter((n) => !isBirthdayNotice(n));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
      {birthdayItems.map((b, idx) => (
        <div
          key={b._id || b.id || `bday-${idx}`}
          onClick={() => setActiveTab('notices')}
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            background: '#FEF3C7',
            border: '1.5px solid #F59E0B',
            color: '#78350F',
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          🎂 जन्मदिन विशेष: <strong>{b.title || 'शुभकामनाएँ'}</strong> —{' '}
          {b.message || b.body || b.description || ''}
        </div>
      ))}

      {regularItems.length > 0 && (
        <div
          onClick={() => setActiveTab('notices')}
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            background: '#FFFBEB',
            border: '1px solid #F59E0B',
            color: '#78350F',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
         {regularItems.map((n, idx) => {
            const raw = n?.date || n?.createdAt;
            const formattedDate = raw
              ? new Date(raw).toLocaleDateString('en-IN', {
                  timeZone: 'Asia/Kolkata',
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                })
              : '';

            return (
              <div
                key={n._id || n.id || `notice-${idx}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 10,
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  marginBottom: 6,
                }}
              >
                <div>
                  📢 आज की सूचना{formattedDate ? ` (${formattedDate})` : ''}:{' '}
                  <strong>{n?.title ? `${n.title} — ` : ''}</strong>
                  {n?.message || n?.body || n?.description || ''}
                </div>

                {user?.role === 'principal' && (
                  <button
                    type="button"
                    onClick={() => dismissNoticeFromDashboard(n, idx)}
                    style={{
                      background: '#FEE2E2',
                      color: '#991B1B',
                      border: '1px solid #FCA5A5',
                      borderRadius: 6,
                      padding: '4px 9px',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    हटाएँ
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
})()}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 18 }}>
              <div style={softCard('#E8F8F0', '#047857')}>
                <div>{user.role === 'teacher' ? `Class Present (${profileClassText || 'Assigned'})` : txt.presentToday}</div>
                <strong style={{ fontSize: 22 }}>{summary?.todayPresent ?? 0} / {summary?.totalStudents ?? 0}</strong>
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

        <PrincipalTeacherTabs
          activeTab={activeTab}
          user={user}
          txt={txt}
          pendingFeeList={pendingFeeList}
          summary={summary}
          sendWhatsApp={sendWhatsApp}
          sendSMS={sendSMS}
          setFeeReminders={setFeeReminders}
          hwForm={hwForm}
          setHwForm={setHwForm}
          saveClassHomework={saveClassHomework}
          diaryList={diaryList}
          pDiaryForm={pDiaryForm}
          setPDiaryForm={setPDiaryForm}
          allStudents={allStudents}
          handleDiaryPhotoChange={handleDiaryPhotoChange}
          savePersonalDiary={savePersonalDiary}
          mcqForm={mcqForm}
          setMcqForm={setMcqForm}
          mcqQuestions={mcqQuestions}
          setMcqQuestions={setMcqQuestions}
          loadMcqTests={loadMcqTests}
          newNotice={newNotice}
          setNewNotice={setNewNotice}
          loadNotices={loadNotices}
          newNotif={newNotif}
          setNewNotif={setNewNotif}
          notices={notices}
          sylFilter={sylFilter}
          setSylFilter={setSylFilter}
          syllabus={syllabus}
        />

        {activeTab === 'students' && <Students apiBase={API_BASE} lang={lang} user={user} />}
        {(activeTab === 'teachers' || activeTab === 'attendance') && (
          <TeachersAndAttendance
            apiBase={API_BASE}
            lang={lang}
            user={user}
            initialView={activeTab}
            onAttendanceSaved={loadDashboard}
          />
        )}
        {activeTab === 'documents' && <Documents apiBase={API_BASE} lang={lang} user={user} />}
        {activeTab === 'fees' && <Fees apiBase={API_BASE} user={user} />}
        {activeTab === 'finance' && <FinanceAndAI apiBase={API_BASE} user={user} />}
        {activeTab === 'extras' && <Extras apiBase={API_BASE} user={user} />}
      </main>
    </div>
  );
}