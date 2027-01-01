import React, { useState, useEffect, useRef } from 'react';

export default function TeachersAndAttendance({ apiBase, user, initialView = 'attendance' }) {
  const [view, setView] = useState(initialView);
  const [teachers, setTeachers] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [editingTeacherId, setEditingTeacherId] = useState(null);
  const [newTeacher, setNewTeacher] = useState({ name: '', mobile: '', password: '', salary: '', assignedClasses: '' });
  const [leaveForm, setLeaveForm] = useState({ fromDate: '', toDate: '', reason: '' });

  const allowedClasses = user.role === 'teacher' && user.assignedClasses?.length
    ? user.assignedClasses
    : ['Nursery', 'KG-1', 'KG-2', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

  const [attClass, setAttClass] = useState(allowedClasses[0] || '5th');
  const [attDate, setAttDate] = useState(new Date().toISOString().slice(0, 10));
  const [students, setStudents] = useState([]);
  const [attMap, setAttMap] = useState({});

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

  const loadClassStudents = async () => {
    const res = await fetch(`${apiBase}/api/students?className=${encodeURIComponent(attClass)}`);
    const json = await res.json();
    if (json.success) {
      setStudents(json.data);
      const initial = {};
      json.data.forEach((s) => (initial[s._id] = 'Present'));
      setAttMap(initial);
    }
  };

  useEffect(() => {
    loadTeachersAndLeaves();
    loadMyTodayAtt();
  }, []);
  useEffect(() => { if (view === 'attendance') loadClassStudents(); }, [view, attClass]);

  const handleSaveTeacher = async (e) => {
    e.preventDefault();
    const payload = {
      ...newTeacher,
      salary: Number(newTeacher.salary) || 0,
      assignedClasses: newTeacher.assignedClasses.split(',').map((c) => c.trim()).filter(Boolean),
    };
    const url = editingTeacherId ? `${apiBase}/api/teachers/${editingTeacherId}` : `${apiBase}/api/teachers`;
    const method = editingTeacherId ? 'PUT' : 'POST';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    setEditingTeacherId(null);
    setNewTeacher({ name: '', mobile: '', password: '', salary: '', assignedClasses: '' });
    loadTeachersAndLeaves();
  };

  const handleEditTeacher = (t) => {
    setEditingTeacherId(t._id);
    setNewTeacher({ name: t.name, mobile: t.mobile, password: '', salary: t.salary, assignedClasses: (t.assignedClasses || []).join(', ') });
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

  const saveAttendanceToDB = async () => {
    const records = students.map((s) => ({
      studentId: s._id, name: s.name, scholarNo: s.scholarNo, mobile: s.mobile, status: attMap[s._id] || 'Present',
    }));
    const res = await fetch(`${apiBase}/api/attendance`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: attDate, className: attClass, records }),
    });
    const json = await res.json();
    alert(json.message || 'अटेंडेंस सेव हो गई!');
  };

  const sendWhatsAppAbsent = (s) => {
    if (!s.mobile) return alert('मोबाइल नंबर नहीं है');
    const msg = encodeURIComponent(`नमस्ते अभिभावक, माँ गायत्री विद्या मन्दिर, कपेली से सूचना: आज (${attDate}) आपका बच्चा ${s.name} (कक्षा ${s.className}) अनुपस्थित है।`);
    window.open(`https://wa.me/91${s.mobile}?text=${msg}`, '_blank');
  };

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
            <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
              <input type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)} style={{ ...inp, width: 170 }} />
              <select value={attClass} onChange={(e) => setAttClass(e.target.value)} style={{ ...inp, width: 140 }}>
                {allowedClasses.map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
              <button onClick={saveAttendanceToDB} style={{ ...btn, background: '#16a34a' }}>💾 अटेंडेंस सेव करें</button>
            </div>
            {students.map((s) => (
              <div key={s._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, background: '#F8FAFC', border: '1px solid #D8E2F0', color: '#0F172A', borderRadius: 8, marginBottom: 6 }}>
                <div><strong>{s.name}</strong> <small>({s.scholarNo})</small></div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => setAttMap({ ...attMap, [s._id]: 'Present' })} style={{ ...btnSm, background: attMap[s._id] === 'Present' ? '#16a34a' : '#334155' }}>उपस्थित</button>
                  <button onClick={() => setAttMap({ ...attMap, [s._id]: 'Absent' })} style={{ ...btnSm, background: attMap[s._id] === 'Absent' ? '#dc2626' : '#334155' }}>अनुपस्थित</button>
                  {user.role === 'principal' && attMap[s._id] === 'Absent' && (
                    <button onClick={() => sendWhatsAppAbsent(s)} style={{ ...btnSm, background: '#15803d' }}>WhatsApp</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {view === 'teachers' && (
        <>
          {user.role === 'principal' && (
            <div style={card}>
              <h3 style={{ marginTop: 0 }}>{editingTeacherId ? '✏️ टीचर एडिट करें' : '👩‍🏫 नया टीचर जोड़ें'}</h3>
              <form onSubmit={handleSaveTeacher} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8 }}>
                <input required placeholder="नाम" value={newTeacher.name} onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })} style={inp} />
                <input required placeholder="मोबाइल" value={newTeacher.mobile} onChange={(e) => setNewTeacher({ ...newTeacher, mobile: e.target.value })} style={inp} />
                <input type="password" required={!editingTeacherId} placeholder="पासवर्ड" value={newTeacher.password} onChange={(e) => setNewTeacher({ ...newTeacher, password: e.target.value })} style={inp} />
                <input placeholder="वेतन (₹)" value={newTeacher.salary} onChange={(e) => setNewTeacher({ ...newTeacher, salary: e.target.value })} style={inp} />
                <input placeholder="कक्षाएँ (जैसे: 1st, 2nd)" value={newTeacher.assignedClasses} onChange={(e) => setNewTeacher({ ...newTeacher, assignedClasses: e.target.value })} style={inp} />
                <button type="submit" style={{ ...btn, background: '#2563eb' }}>{editingTeacherId ? 'अपडेट करें' : 'टीचर जोड़ें'}</button>
              </form>
              <div style={{ marginTop: 12 }}>
                {teachers.map((t) => (
                  <div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 8, background: '#F8FAFC', border: '1px solid #D8E2F0', color: '#0F172A', borderRadius: 6, marginBottom: 4 }}>
                    <span style={{ fontSize: 13 }}><strong>{t.name}</strong> | 📞 {t.mobile} | कक्षाएँ: {(t.assignedClasses || []).join(', ')} | ₹{t.salary}</span>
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