import React, { useState, useEffect, useRef } from 'react';

const getISTDateStr = (d = new Date()) => {
  const ist = new Date(d.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
};

const ATT_HISTORY_KEY = 'mgvm_student_attendance_history_v1';

const normalizeDobInput = (val = '') => {
  const s = String(val).trim();
  const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) return `${dmy[1].padStart(2, '0')}/${dmy[2].padStart(2, '0')}/${dmy[3]}`;
  const ymd = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (ymd) return `${ymd[3].padStart(2, '0')}/${ymd[2].padStart(2, '0')}/${ymd[1]}`;
  return s;
};

const dobToInputDate = (val = '') => {
  const s = String(val).trim();
  const ymd = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (ymd) return `${ymd[1]}-${ymd[2].padStart(2, '0')}-${ymd[3].padStart(2, '0')}`;
  const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  return '';
};

export default function TeachersAndAttendance({
  apiBase,
  user,
  initialView = 'attendance',
  onAttendanceSaved,
}) {
  const [view, setView] = useState(initialView);
  const [teachers, setTeachers] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [editingTeacherId, setEditingTeacherId] = useState(null);
  const [newTeacher, setNewTeacher] = useState({
    name: '',
    mobile: '',
    dob: '',
    password: '',
    salary: '',
    assignedClasses: '',
  });
  const [leaveForm, setLeaveForm] = useState({ fromDate: '', toDate: '', reason: '' });

  const allowedClasses = user.role === 'teacher' && user.assignedClasses?.length
    ? user.assignedClasses
    : ['Nursery', 'KG-1', 'KG-2', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

  const [attClass, setAttClass] = useState(allowedClasses[0] || '5th');
  const [attDate, setAttDate] = useState(getISTDateStr());
  const [students, setStudents] = useState([]);
  const [attMap, setAttMap] = useState({});
  const [savedNotice, setSavedNotice] = useState('');
  const [savingAtt, setSavingAtt] = useState(false);

  const [attHistory, setAttHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(ATT_HISTORY_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [selfieData, setSelfieData] = useState('');
  const [attType, setAttType] = useState('Check-in');
  const [myLogs, setMyLogs] = useState([]);

  const loadTeachersAndLeaves = async () => {
    const [tRes, lRes] = await Promise.all([fetch(`${apiBase}/api/teachers`), fetch(`${apiBase}/api/leaves`)]);
    const tJson = await tRes.json();
    const lJson = await lRes.json();
    if (tJson.success) setTeachers(tJson.data);
    if (lJson.success) setLeaves(lJson.data);
  };

  const loadMyTodayAtt = async () => {
    if (!user.id) return;
    try {
      const res = await fetch(`${apiBase}/api/teacher-attendance/today/${user.id}`);
      const json = await res.json();
      if (json.success) setMyLogs(json.data);
    } catch (e) {}
  };

  const loadAttendanceHistory = async (cls = attClass) => {
    try {
      const res = await fetch(`${apiBase}/api/attendance/history?className=${encodeURIComponent(cls)}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          const normalized = json.data.map((row) => {
            const recs = Array.isArray(row.records) ? row.records : [];
            const present = row.presentCount ?? recs.filter((r) => r.status === 'Present').length;
            const absent = row.absentCount ?? recs.filter((r) => r.status === 'Absent').length;
            return {
              id: row._id || `${row.date}_${row.className}`,
              date: row.date,
              className: row.className || cls,
              presentCount: present,
              absentCount: absent,
              totalCount: row.totalCount ?? recs.length,
              records: recs,
            };
          });
          setAttHistory(normalized);
          localStorage.setItem(ATT_HISTORY_KEY, JSON.stringify(normalized));
          return;
        }
      }
    } catch (e) {}

    try {
      const local = JSON.parse(localStorage.getItem(ATT_HISTORY_KEY) || '[]');
      setAttHistory(Array.isArray(local) ? local : []);
    } catch {
      setAttHistory([]);
    }
  };

  const loadClassStudents = async () => {
    const res = await fetch(`${apiBase}/api/students?className=${encodeURIComponent(attClass)}`);
    const json = await res.json();
    if (json.success) {
      setStudents(json.data);
      setAttMap({});
    }
  };

  useEffect(() => {
    loadTeachersAndLeaves();
    loadMyTodayAtt();
  }, []);

  useEffect(() => {
    if (view === 'attendance') {
      setSavedNotice('');
      loadClassStudents();
      loadAttendanceHistory(attClass);
    }
  }, [view, attClass]);

  const handleSaveTeacher = async (e) => {
    e.preventDefault();
    const payload = {
      ...newTeacher,
      dob: normalizeDobInput(newTeacher.dob),
      salary: Number(newTeacher.salary) || 0,
      assignedClasses: newTeacher.assignedClasses.split(',').map((c) => c.trim()).filter(Boolean),
    };
    const url = editingTeacherId ? `${apiBase}/api/teachers/${editingTeacherId}` : `${apiBase}/api/teachers`;
    const method = editingTeacherId ? 'PUT' : 'POST';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    setEditingTeacherId(null);
    setNewTeacher({ name: '', mobile: '', dob: '', password: '', salary: '', assignedClasses: '' });
    loadTeachersAndLeaves();
  };

  const handleEditTeacher = (t) => {
    setEditingTeacherId(t._id);
    setNewTeacher({
      name: t.name,
      mobile: t.mobile,
      dob: dobToInputDate(t.dob),
      password: '',
      salary: t.salary,
      assignedClasses: (t.assignedClasses || []).join(', '),
    });
  };

  const handleDeleteTeacher = async (id) => {
    if (!window.confirm('क्या आप इस टीचर को हटाना चाहते हैं?')) return;
    await fetch(`${apiBase}/api/teachers/${id}`, { method: 'DELETE' });
    loadTeachersAndLeaves();
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    await fetch(`${apiBase}/api/leaves`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...leaveForm, teacherId: user.id, teacherName: user.name }),
    });
    setLeaveForm({ fromDate: '', toDate: '', reason: '' });
    alert('छुट्टी आवेदन भेज दिया गया!');
    loadTeachersAndLeaves();
  };

  const updateLeaveStatus = async (id, status) => {
    await fetch(`${apiBase}/api/leaves/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
    loadTeachersAndLeaves();
  };

  const startSelfieCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) { videoRef.current.srcObject = stream; setCameraOn(true); }
    } catch (err) { alert('कैमरा अनुमति नहीं मिली! ब्राउज़र में Camera Allow करें।'); }
  };

  const takeSelfie = async () => {
    const v = videoRef.current; const c = canvasRef.current;
    if (!v || !c) return;
    c.width = 240; c.height = 240; c.getContext('2d').drawImage(v, 0, 0, 240, 240);
    const img = c.toDataURL('image/jpeg', 0.7);
    setSelfieData(img);
    if (v.srcObject) v.srcObject.getTracks().forEach((t) => t.stop());
    setCameraOn(false);

    const res = await fetch(`${apiBase}/api/teacher-attendance`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacherId: user.id, teacherName: user.name, photo: img, type: attType }),
    });
    const json = await res.json();
    alert(json.message || 'टीचर सेल्फी हाजिरी सेव हो गई!');
    loadMyTodayAtt();
  };

  const setStudentStatus = (studentId, status) => {
    setAttMap((prev) => {
      if (prev[studentId]) return prev;
      return { ...prev, [studentId]: status };
    });
    setSavedNotice('');
  };

  const resetStudentStatus = (studentId) => {
    setAttMap((prev) => {
      const next = { ...prev };
      delete next[studentId];
      return next;
    });
    setSavedNotice('');
  };

  const saveAttendanceToDB = async () => {
    const markedStudents = students.filter((s) => attMap[s._id] === 'Present' || attMap[s._id] === 'Absent');
    if (markedStudents.length === 0) {
      return alert('पहले कम से कम एक छात्र की उपस्थित या अनुपस्थिति चुनें।');
    }

    setSavingAtt(true);
    try {
      const records = markedStudents.map((s) => ({
        studentId: s._id,
        name: s.name,
        scholarNo: s.scholarNo,
        mobile: s.mobile,
        status: attMap[s._id],
      }));
      const presentTotal = records.filter((r) => r.status === 'Present').length;
      const absentTotal = records.length - presentTotal;

      const res = await fetch(`${apiBase}/api/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: attDate, className: attClass, records }),
      });
      const json = await res.json();

      const entry = {
        id: `${attDate}_${attClass}`,
        date: attDate,
        className: attClass,
        presentCount: presentTotal,
        absentCount: absentTotal,
        totalCount: records.length,
        savedAt: new Date().toISOString(),
        records,
      };

      setAttHistory((prev) => {
        const filtered = prev.filter((item) => !(item.date === attDate && item.className === attClass));
        const next = [entry, ...filtered].sort((a, b) => String(b.date).localeCompare(String(a.date)));
        localStorage.setItem(ATT_HISTORY_KEY, JSON.stringify(next));
        return next;
      });

      if (onAttendanceSaved) {
        await onAttendanceSaved();
      }
      setSavedNotice(
        `✅ हाज़िरी दर्ज हो गई (${attClass}, ${attDate}) — उपस्थित: ${presentTotal}, अनुपस्थित: ${absentTotal}`
      );
      alert(json.message || 'अटेंडेंस सेव हो गई!');
    } finally {
      setSavingAtt(false);
    }
  };

  const sendWhatsAppAbsent = (s) => {
    if (!s.mobile) return alert('मोबाइल नंबर नहीं है');
    const msg = encodeURIComponent(`नमस्ते अभिभावक, माँ गायत्री विद्या मन्दिर, कपेली से सूचना: आज (${attDate}) आपका बच्चा ${s.name} (कक्षा ${s.className}) अनुपस्थित है।`);
    window.open(`https://wa.me/91${s.mobile}?text=${msg}`, '_blank');
  };

  const presentCount = Object.values(attMap).filter((v) => v === 'Present').length;
  const absentCount = Object.values(attMap).filter((v) => v === 'Absent').length;

  const visibleHistory = attHistory
    .filter((h) => !attClass || h.className === attClass)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => setView('attendance')} style={{ ...btn, background: view === 'attendance' ? '#2563eb' : '#334155' }}>✅ अटेंडेंस हब व सेल्फी</button>
        <button onClick={() => setView('teachers')} style={{ ...btn, background: view === 'teachers' ? '#2563eb' : '#334155' }}>👩‍🏫 टीचर व छुट्टी मैनेजमेंट</button>
      </div>

      {view === 'attendance' && (
        <>
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>📸 टीचर लाइव सेल्फी (Check-in / Check-out)</h3>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <button onClick={() => setAttType('Check-in')} style={{ ...btnSm, background: attType === 'Check-in' ? '#16a34a' : '#334155' }}>Check-in चुनें</button>
              <button onClick={() => setAttType('Check-out')} style={{ ...btnSm, background: attType === 'Check-out' ? '#ea580c' : '#334155' }}>Check-out चुनें</button>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              {!cameraOn ? <button onClick={startSelfieCamera} style={{ ...btn, background: '#0284c7' }}>कैमरा खोलें ({attType})</button> : (
                <><video ref={videoRef} autoPlay playsInline style={{ width: 160, borderRadius: 8 }} /><button onClick={takeSelfie} style={{ ...btn, background: '#16a34a' }}>सेल्फी लेकर {attType} करें</button></>
              )}
              {selfieData && <img src={selfieData} alt="Selfie" style={{ width: 70, height: 70, borderRadius: 8 }} />}
              <canvas ref={canvasRef} style={{ display: 'none' }} />
            </div>
            {myLogs.length > 0 && (
              <div style={{ marginTop: 12, fontSize: 13, background: '#F8FAFC', border: '1px solid #D8E2F0', color: '#0F172A', padding: 10, borderRadius: 8 }}>
                <strong>आज का आपका समय रिकॉर्ड:</strong>
                {myLogs.map((l) => (
                  <div key={l._id} style={{ marginTop: 4 }}>
                    <span style={{ color: l.type === 'Check-in' ? '#34d399' : '#fb923c', fontWeight: 700 }}>{l.type}:</span> {l.time} ({l.date})
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={card}>
            <h3 style={{ marginTop: 0 }}>📋 छात्र दैनिक हाजिरी</h3>
            <div style={{ display: 'flex', gap: 10, marginBottom: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <input type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)} style={{ ...inp, width: 170 }} />
              <select value={attClass} onChange={(e) => setAttClass(e.target.value)} style={{ ...inp, width: 140 }}>
                {allowedClasses.map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
              <button onClick={saveAttendanceToDB} disabled={savingAtt} style={{ ...btn, background: '#16a34a', opacity: savingAtt ? 0.7 : 1 }}>
                {savingAtt ? 'सेव हो रहा है...' : '💾 अटेंडेंस सेव करें'}
              </button>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>
                उपस्थित: {presentCount} | अनुपस्थित: {absentCount}
              </span>
            </div>

            {savedNotice && (
              <div style={{ marginBottom: 10, padding: '8px 12px', borderRadius: 8, background: '#DCFCE7', border: '1px solid #16A34A', color: '#14532D', fontWeight: 700, fontSize: 13 }}>
                {savedNotice}
              </div>
            )}

            {students.map((s) => {
              const currentStatus = attMap[s._id];
              const isLocked = Boolean(currentStatus);
              const isPresent = currentStatus === 'Present';
              const isAbsent = currentStatus === 'Absent';

              return (
                <div
                  key={s._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 10,
                    background: isPresent ? '#F0FDF4' : isAbsent ? '#FEF2F2' : '#F8FAFC',
                    border: isPresent ? '1px solid #15803D' : isAbsent ? '1px solid #B91C1C' : '1px solid #D8E2F0',
                    color: '#0F172A',
                    borderRadius: 8,
                    marginBottom: 6,
                  }}
                >
                  <div>
                    <strong>{s.name}</strong> <small>({s.scholarNo})</small>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => setStudentStatus(s._id, 'Present')}
                      style={{
                        ...btnSm,
                        fontWeight: 700,
                        background: isPresent ? '#15803D' : '#DCFCE7',
                        color: isPresent ? '#FFFFFF' : '#166534',
                        border: isPresent ? '2px solid #052E16' : '1px solid #86EFAC',
                        cursor: isLocked ? 'default' : 'pointer',
                      }}
                    >
                      {isPresent ? '✓ उपस्थित (लॉक)' : 'उपस्थिति'}
                    </button>

                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => setStudentStatus(s._id, 'Absent')}
                      style={{
                        ...btnSm,
                        fontWeight: 700,
                        background: isAbsent ? '#B91C1C' : '#FEE2E2',
                        color: isAbsent ? '#FFFFFF' : '#991B1B',
                        border: isAbsent ? '2px solid #450A0A' : '1px solid #FCA5A5',
                        cursor: isLocked ? 'default' : 'pointer',
                      }}
                    >
                      {isAbsent ? '✕ अनुपस्थित (लॉक)' : 'अनुपस्थिति'}
                    </button>

                    {isLocked && (
                      <button
                        type="button"
                        onClick={() => resetStudentStatus(s._id)}
                        style={{ ...btnSm, background: '#475569', color: '#FFFFFF' }}
                      >
                        बदलें
                      </button>
                    )}

                    {user.role === 'principal' && isAbsent && (
                      <button onClick={() => sendWhatsAppAbsent(s)} style={{ ...btnSm, background: '#15803d' }}>
                        WhatsApp
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid #D8E2F0' }}>
              <h4 style={{ margin: '0 0 10px', color: '#0F172A' }}>
                🗂️ हाजिरी हिस्ट्री — {attClass} (तारीख़वार रिकॉर्ड)
              </h4>
              {visibleHistory.length === 0 ? (
                <div style={{ fontSize: 13, color: '#64748B' }}>अभी कोई तारीख़वार हिस्ट्री सेव नहीं है।</div>
              ) : (
                visibleHistory.map((h) => (
                  <div
                    key={h.id || `${h.date}_${h.className}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8,
                      padding: '10px 12px',
                      background: '#F8FAFC',
                      border: '1px solid #D8E2F0',
                      borderRadius: 8,
                      marginBottom: 6,
                      fontSize: 13,
                    }}
                  >
                    <div>
                      <strong>📅 {h.date}</strong> — कक्षा {h.className}
                    </div>
                    <div style={{ display: 'flex', gap: 10, fontWeight: 700 }}>
                      <span style={{ color: '#15803D' }}>उपस्थित: {h.presentCount}</span>
                      <span style={{ color: '#B91C1C' }}>अनुपस्थित: {h.absentCount}</span>
                      <span style={{ color: '#334155' }}>कुल: {h.totalCount}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {view === 'teachers' && (
        <>
          {user.role === 'principal' && (
            <div style={card}>
              <h3 style={{ marginTop: 0 }}>{editingTeacherId ? '✏️ टीचर एडिट करें' : '👩‍🏫 नया टीचर जोड़ें'}</h3>
              <form onSubmit={handleSaveTeacher} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, alignItems: 'end' }}>
                <label style={fieldLabel}>
                  नाम
                  <input required placeholder="नाम" value={newTeacher.name} onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })} style={inp} />
                </label>
                <label style={fieldLabel}>
                  मोबाइल
                  <input required placeholder="मोबाइल" value={newTeacher.mobile} onChange={(e) => setNewTeacher({ ...newTeacher, mobile: e.target.value })} style={inp} />
                </label>
                <label style={fieldLabel}>
                  जन्म तिथि (DOB)
                  <input
                    type="date"
                    max={getISTDateStr()}
                    value={newTeacher.dob}
                    onChange={(e) => setNewTeacher({ ...newTeacher, dob: e.target.value })}
                    style={inp}
                  />
                </label>
                <label style={fieldLabel}>
                  पासवर्ड
                  <input type="password" required={!editingTeacherId} placeholder="पासवर्ड" value={newTeacher.password} onChange={(e) => setNewTeacher({ ...newTeacher, password: e.target.value })} style={inp} />
                </label>
                <label style={fieldLabel}>
                  वेतन (₹)
                  <input placeholder="वेतन (₹)" value={newTeacher.salary} onChange={(e) => setNewTeacher({ ...newTeacher, salary: e.target.value })} style={inp} />
                </label>
                <label style={fieldLabel}>
                  कक्षाएँ
                  <input placeholder="कक्षाएँ (जैसे: 1st, 2nd)" value={newTeacher.assignedClasses} onChange={(e) => setNewTeacher({ ...newTeacher, assignedClasses: e.target.value })} style={inp} />
                </label>
                <button type="submit" style={{ ...btn, background: '#2563eb' }}>{editingTeacherId ? 'अपडेट करें' : 'टीचर जोड़ें'}</button>
              </form>
              <div style={{ marginTop: 12 }}>
                {teachers.map((t) => (
                  <div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 8, background: '#F8FAFC', border: '1px solid #D8E2F0', color: '#0F172A', borderRadius: 6, marginBottom: 4 }}>
                    <span style={{ fontSize: 13 }}>
                      <strong>{t.name}</strong> | 📞 {t.mobile} | 🎂 DOB: {t.dob || '-'} | कक्षाएँ: {(t.assignedClasses || []).join(', ')} | ₹{t.salary}
                    </span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => handleEditTeacher(t)} style={{ ...btnSm, background: '#2563eb' }}>Edit</button>
                      <button onClick={() => handleDeleteTeacher(t._id)} style={{ ...btnSm, background: '#dc2626' }}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {user.role === 'teacher' && (
            <div style={card}>
              <h3 style={{ marginTop: 0 }}>📝 छुट्टी का आवेदन</h3>
              <form onSubmit={handleLeaveSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input type="date" required value={leaveForm.fromDate} onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })} style={inp} />
                  <input type="date" required value={leaveForm.toDate} onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })} style={inp} />
                </div>
                <input required placeholder="कारण लिखें" value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} style={inp} />
                <button type="submit" style={{ ...btn, background: '#2563eb' }}>आवेदन भेजें</button>
              </form>
            </div>
          )}

          <div style={card}>
            <h3 style={{ marginTop: 0 }}>📅 छुट्टी आवेदनों की सूची</h3>
            {leaves.map((l) => (
              <div key={l._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, background: '#F8FAFC', border: '1px solid #D8E2F0', color: '#0F172A', borderRadius: 8, marginBottom: 6 }}>
                <div><strong>{l.teacherName}</strong> ({l.fromDate} से {l.toDate}) — {l.reason} <strong>[{l.status}]</strong></div>
                {user.role === 'principal' && l.status === 'Pending' && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => updateLeaveStatus(l._id, 'Approved')} style={{ ...btnSm, background: '#16a34a' }}>स्वीकार</button>
                    <button onClick={() => updateLeaveStatus(l._id, 'Rejected')} style={{ ...btnSm, background: '#dc2626' }}>अस्वीकार</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const card = {
  background: '#FFFFFF',
  color: '#0F172A',
  borderRadius: 16,
  padding: 16,
  border: '1px solid #D8E2F0',
  boxShadow: '0 4px 14px rgba(7,59,140,0.06)',
};
const fieldLabel = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  fontSize: 12,
  fontWeight: 700,
  color: '#334155',
};
const inp = {
  padding: '9px 11px',
  borderRadius: 8,
  border: '1px solid #CBD5E1',
  background: '#FFFFFF',
  color: '#0F172A',
  width: '100%',
  boxSizing: 'border-box',
};
const btn = {
  padding: '9px 14px',
  borderRadius: 8,
  border: 'none',
  color: '#FFFFFF',
  fontWeight: 700,
  cursor: 'pointer',
};
const btnSm = {
  padding: '5px 10px',
  borderRadius: 6,
  border: 'none',
  color: '#FFFFFF',
  fontSize: 12,
  cursor: 'pointer',
};