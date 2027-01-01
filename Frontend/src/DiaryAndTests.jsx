import React, { useState, useEffect } from 'react';

export default function DiaryAndTests({ apiBase, user }) {
  const [tab, setTab] = useState('diary');
  const [diaryList, setDiaryList] = useState([]);
  const [diaryForm, setDiaryForm] = useState({ date: new Date().toISOString().slice(0, 10), className: '5th', subject: '', homework: '', photo: '' });
  const [students, setStudents] = useState([]);
  const [tests, setTests] = useState([]);
  const [testForm, setTestForm] = useState({ className: '5th', month: 'दिसंबर 2026', subject: 'गणित', maxMarks: 20, studentId: '', obtainedMarks: '' });
  const [bonafideStudentId, setBonafideStudentId] = useState('');
  const [bonafidePurpose, setBonafidePurpose] = useState('छात्रवृत्ति / बैंक खाता हेतु');
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const loadDiary = async () => { const res = await fetch(`${apiBase}/api/diary`); const json = await res.json(); if (json.success) setDiaryList(json.data); };
  const loadStudents = async () => {
    const res = await fetch(`${apiBase}/api/students`); const json = await res.json();
    if (json.success) { setStudents(json.data); if (json.data.length > 0 && !bonafideStudentId) setBonafideStudentId(json.data[0]._id); }
  };
  const loadTests = async () => {
    const res = await fetch(`${apiBase}/api/tests?className=${encodeURIComponent(testForm.className)}&month=${encodeURIComponent(testForm.month)}`);
    const json = await res.json(); if (json.success) setTests(json.data);
  };
  useEffect(() => { loadDiary(); loadStudents(); }, []);
  useEffect(() => { if (tab === 'tests') loadTests(); }, [tab, testForm.className, testForm.month]);

  const handleDiaryPhoto = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader(); reader.onload = () => setDiaryForm((prev) => ({ ...prev, photo: reader.result })); reader.readAsDataURL(file);
  };
  const handleSaveDiary = async (e) => {
    e.preventDefault();
    await fetch(`${apiBase}/api/diary`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...diaryForm, teacherName: user.name }) });
    setDiaryForm({ ...diaryForm, subject: '', homework: '', photo: '' }); loadDiary();
  };
  const handleDeleteDiary = async (id) => { await fetch(`${apiBase}/api/diary/${id}`, { method: 'DELETE' }); loadDiary(); };

  const handleSaveTest = async (e) => {
    e.preventDefault(); const stu = students.find((s) => s._id === testForm.studentId); if (!stu) return alert('कृपया छात्र चुनें');
    await fetch(`${apiBase}/api/tests`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...testForm, studentName: stu.name, maxMarks: Number(testForm.maxMarks) || 20, obtainedMarks: Number(testForm.obtainedMarks) || 0 }) });
    setTestForm({ ...testForm, obtainedMarks: '' }); loadTests();
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    const res = await fetch(`${apiBase}/api/auth/change-password`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ teacherId: user.id, oldPassword: oldPass, newPassword: newPass }) });
    const json = await res.json(); alert(json.message); if (json.success) { setOldPass(''); setNewPass(''); }
  };

  const bStudent = students.find((s) => s._id === bonafideStudentId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <style>{`@media print { body * { visibility: hidden; } #bonafide-print, #bonafide-print * { visibility: visible; } #bonafide-print { position: absolute; left: 0; top: 0; width: 100%; background: #fff !important; color: #000 !important; } }`}</style>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button onClick={() => setTab('diary')} style={{ ...btn, background: tab === 'diary' ? '#2563eb' : '#334155' }}>📘 डिजिटल डायरी / होमवर्क</button>
        <button onClick={() => setTab('tests')} style={{ ...btn, background: tab === 'tests' ? '#2563eb' : '#334155' }}>🏆 मासिक टेस्ट व टॉपर लिस्ट</button>
        <button onClick={() => setTab('bonafide')} style={{ ...btn, background: tab === 'bonafide' ? '#2563eb' : '#334155' }}>📄 बोनाफ़ाइड सर्टिफिकेट</button>
        {user.role === 'teacher' && <button onClick={() => setTab('password')} style={{ ...btn, background: tab === 'password' ? '#2563eb' : '#334155' }}>🔐 पासवर्ड बदलें</button>}
      </div>
      {tab === 'diary' && (
        <div style={card}>
          <h3 style={{ marginTop: 0 }}>📘 डिजिटल डायरी और होमवर्क</h3>
          {(user.role === 'principal' || user.role === 'teacher') && (
            <form onSubmit={handleSaveDiary} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input type="date" value={diaryForm.date} onChange={(e) => setDiaryForm({ ...diaryForm, date: e.target.value })} style={{ ...inp, maxWidth: 160 }} />
                <select value={diaryForm.className} onChange={(e) => setDiaryForm({ ...diaryForm, className: e.target.value })} style={{ ...inp, maxWidth: 120 }}>{['Nursery', 'KG-1', 'KG-2', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'].map((c) => (<option key={c} value={c}>{c}</option>))}</select>
                <input required placeholder="विषय" value={diaryForm.subject} onChange={(e) => setDiaryForm({ ...diaryForm, subject: e.target.value })} style={{ ...inp, flex: 1 }} />
              </div>
              <textarea required placeholder="होमवर्क लिखें..." value={diaryForm.homework} onChange={(e) => setDiaryForm({ ...diaryForm, homework: e.target.value })} style={inp} />
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}><input type="file" accept="image/*" onChange={handleDiaryPhoto} style={{ color: '#cbd5e1' }} /><button type="submit" style={{ ...btn, background: '#16a34a' }}>होमवर्क सेव करें</button></div>
            </form>
          )}
          {diaryList.map((d) => (<div key={d._id} style={{ background: '#0f172a', padding: 12, borderRadius: 8, marginBottom: 8 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><strong>कक्षा {d.className} — {d.subject} <small style={{ color: '#94a3b8' }}>({d.date})</small></strong>{(user.role === 'principal' || user.role === 'teacher') && <button onClick={() => handleDeleteDiary(d._id)} style={{ ...btnSm, background: '#dc2626' }}>हटाएँ</button>}</div><p style={{ margin: '6px 0' }}>{d.homework}</p>{d.photo && <img src={d.photo} alt="Homework" style={{ maxWidth: 220, borderRadius: 6 }} />}</div>))}
        </div>
      )}
      {tab === 'tests' && (
        <div style={card}>
          <h3 style={{ marginTop: 0 }}>🏆 मासिक टेस्ट व टॉपर लिस्ट</h3>
          {(user.role === 'principal' || user.role === 'teacher') && (
            <form onSubmit={handleSaveTest} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginBottom: 14 }}>
              <select value={testForm.className} onChange={(e) => setTestForm({ ...testForm, className: e.target.value })} style={inp}>{['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'].map((c) => (<option key={c} value={c}>{c}</option>))}</select>
              <input value={testForm.month} onChange={(e) => setTestForm({ ...testForm, month: e.target.value })} placeholder="माह" style={inp} />
              <input value={testForm.subject} onChange={(e) => setTestForm({ ...testForm, subject: e.target.value })} placeholder="विषय" style={inp} />
              <select required value={testForm.studentId} onChange={(e) => setTestForm({ ...testForm, studentId: e.target.value })} style={inp}><option value="">-- छात्र चुनें --</option>{students.filter((s) => s.className === testForm.className).map((s) => (<option key={s._id} value={s._id}>{s.name}</option>))}</select>
              <input type="number" placeholder="पूर्णांक" value={testForm.maxMarks} onChange={(e) => setTestForm({ ...testForm, maxMarks: e.target.value })} style={inp} />
              <input type="number" required placeholder="प्राप्तांक" value={testForm.obtainedMarks} onChange={(e) => setTestForm({ ...testForm, obtainedMarks: e.target.value })} style={inp} />
              <button type="submit" style={{ ...btn, background: '#16a34a' }}>अंक सेव करें</button>
            </form>
          )}
          {tests.map((t, idx) => (<div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', padding: 10, background: idx === 0 ? '#064e3b' : '#0f172a', borderRadius: 8, marginBottom: 6 }}><span>{idx === 0 ? '🥇 ' : `${idx + 1}. `}<strong>{t.studentName}</strong> — {t.subject} ({t.month})</span><strong>{t.obtainedMarks} / {t.maxMarks}</strong></div>))}
        </div>
      )}
      {tab === 'bonafide' && (
        <div style={card}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
            <select value={bonafideStudentId} onChange={(e) => setBonafideStudentId(e.target.value)} style={{ ...inp, maxWidth: 260 }}>{students.map((s) => (<option key={s._id} value={s._id}>{s.name} ({s.className})</option>))}</select>
            <input value={bonafidePurpose} onChange={(e) => setBonafidePurpose(e.target.value)} placeholder="उद्देश्य" style={{ ...inp, maxWidth: 260 }} />
            <button onClick={() => window.print()} style={{ ...btn, background: '#16a34a' }}>🖨️ प्रिंट करें</button>
          </div>
          {bStudent && (
            <div id="bonafide-print" style={{ background: '#fff', color: '#000', padding: 28, borderRadius: 10, border: '3px solid #0f2942', maxWidth: 720 }}>
              <div style={{ textAlign: 'center', borderBottom: '2px solid #0f2942', paddingBottom: 10 }}>
                <img src="/school-logo.png" alt="Logo" onError={(e) => (e.target.style.display = 'none')} style={{ width: 60, height: 60, objectFit: 'contain' }} />
                <h2 style={{ margin: '4px 0', color: '#0f2942' }}>माँ गायत्री विद्या मन्दिर</h2>
                <div style={{ fontSize: 12 }}>ग्राम पोस्ट कपेली, तहसील माकड़न, जिला उज्जैन (म.प्र.) | U-DISE: 23210503806</div>
                <h3 style={{ margin: '10px 0 0', textDecoration: 'underline' }}>अध्ययन प्रमाण-पत्र (Bonafide Certificate)</h3>
              </div>
              <p style={{ fontSize: 16, lineHeight: 2.2, marginTop: 20 }}>प्रमाणित किया जाता है कि <strong>{bStudent.name}</strong> पिता/माता श्री <strong>{bStudent.fatherName}</strong> हमारे विद्यालय <strong>माँ गायत्री विद्या मन्दिर, कपेली</strong> में सत्र <strong>{bStudent.session || '2026-27'}</strong> में कक्षा <strong>{bStudent.className}</strong> ({bStudent.medium} Medium) का/की नियमित छात्र/छात्रा है। जन्मतिथि <strong>{bStudent.dob || '-'}</strong> तथा स्कॉलर नंबर <strong>{bStudent.scholarNo}</strong> है।</p>
              <p style={{ fontSize: 15 }}>यह प्रमाण-पत्र <strong>{bonafidePurpose}</strong> के लिए जारी किया जा रहा है।</p>
              <div style={{ marginTop: 48, display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 14 }}><span>दिनांक: {new Date().toISOString().slice(0, 10)}</span><span>प्रधानाध्यापक हस्ताक्षर व मुहर</span></div>
            </div>
          )}
        </div>
      )}
      {tab === 'password' && user.role === 'teacher' && (
        <div style={card}>
          <h3 style={{ marginTop: 0 }}>🔐 अपना पासवर्ड बदलें</h3>
          <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 340 }}>
            <input type="password" required placeholder="पुराना पासवर्ड" value={oldPass} onChange={(e) => setOldPass(e.target.value)} style={inp} />
            <input type="password" required placeholder="नया पासवर्ड" value={newPass} onChange={(e) => setNewPass(e.target.value)} style={inp} />
            <button type="submit" style={{ ...btn, background: '#2563eb' }}>पासवर्ड अपडेट करें</button>
          </form>
        </div>
      )}
    </div>
  );
}


const card = { background: '#ffffff', borderRadius: 14, padding: 18, border: '1px solid #e2e8f0', boxShadow: '0 4px 14px rgba(15,23,42,0.06)', color: '#0f172a' };
const inp = { padding: '9px 11px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#f8fafc', color: '#0f172a', width: '100%', boxSizing: 'border-box' };
const btn = { padding: '9px 14px', borderRadius: 8, border: 'none', color: '#ffffff', fontWeight: 700, cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.12)' };
const btnSm = { padding: '5px 10px', borderRadius: 6, border: 'none', color: '#ffffff', fontSize: 12, fontWeight: 600, cursor: 'pointer' };
const th = { padding: 10, borderBottom: '2px solid #cbd5e1', color: '#ffffff' };
const td = { padding: 10, borderBottom: '1px solid #e2e8f0', color: '#0f172a' };