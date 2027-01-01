import React, { useState, useEffect } from 'react';

export default function Extras({ apiBase, user }) {
  const [tab, setTab] = useState('salary');
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [salaryMonth, setSalaryMonth] = useState('दिसंबर 2026');
  const [deduction, setDeduction] = useState(0);
  const [ttClass, setTtClass] = useState('5th');
  const [timetable, setTimetable] = useState([]);
  const [ttForm, setTtForm] = useState({ day: 'Monday', period: '1st', subject: '', teacherName: '', time: '10:00 AM' });
  const [gallery, setGallery] = useState([]);
  const [galForm, setGalForm] = useState({ title: '', imageUrl: '' });

  const loadAll = async () => {
    const [tRes, gRes] = await Promise.all([fetch(`${apiBase}/api/teachers`), fetch(`${apiBase}/api/gallery`)]);
    const tJson = await tRes.json(); const gJson = await gRes.json();
    if (tJson.success) { setTeachers(tJson.data); if (tJson.data.length > 0 && !selectedTeacherId) setSelectedTeacherId(tJson.data[0]._id); }
    if (gJson.success) setGallery(gJson.data);
  };
  const loadTimetable = async () => {
    const res = await fetch(`${apiBase}/api/timetable?className=${encodeURIComponent(ttClass)}`);
    const json = await res.json(); if (json.success) setTimetable(json.data);
  };
  useEffect(() => { loadAll(); }, []);
  useEffect(() => { if (tab === 'timetable') loadTimetable(); }, [tab, ttClass]);

  const selectedTeacher = teachers.find((t) => t._id === selectedTeacherId);
  const netSalary = selectedTeacher ? Math.max(0, (Number(selectedTeacher.salary) || 0) - (Number(deduction) || 0)) : 0;

  const handleAddTimetable = async (e) => {
    e.preventDefault();
    await fetch(`${apiBase}/api/timetable`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...ttForm, className: ttClass }) });
    setTtForm({ ...ttForm, subject: '', teacherName: '' }); loadTimetable();
  };
  const handleDeleteTT = async (id) => { await fetch(`${apiBase}/api/timetable/${id}`, { method: 'DELETE' }); loadTimetable(); };

  const handlePhotoSelect = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader(); reader.onload = () => setGalForm((prev) => ({ ...prev, imageUrl: reader.result })); reader.readAsDataURL(file);
  };
  const handleAddPhoto = async (e) => {
    e.preventDefault(); if (!galForm.title || !galForm.imageUrl) return alert('शीर्षक और फोटो दोनों चुनें');
    await fetch(`${apiBase}/api/gallery`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(galForm) });
    setGalForm({ title: '', imageUrl: '' }); loadAll();
  };
  const handleDeletePhoto = async (id) => { await fetch(`${apiBase}/api/gallery/${id}`, { method: 'DELETE' }); loadAll(); };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <style>{`@media print { body * { visibility: hidden; } #salary-slip-print, #salary-slip-print * { visibility: visible; } #salary-slip-print { position: absolute; left: 0; top: 0; width: 100%; background: #fff !important; color: #000 !important; } }`}</style>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button onClick={() => setTab('salary')} style={{ ...btn, background: tab === 'salary' ? '#2563eb' : '#334155' }}>💵 सैलरी स्लिप</button>
        <button onClick={() => setTab('timetable')} style={{ ...btn, background: tab === 'timetable' ? '#2563eb' : '#334155' }}>🗓️ टाइमटेबल</button>
        <button onClick={() => setTab('gallery')} style={{ ...btn, background: tab === 'gallery' ? '#2563eb' : '#334155' }}>🖼️ फोटो गैलरी</button>
      </div>
      {tab === 'salary' && (
        <div style={card}>
          <h3 style={{ marginTop: 0 }}>💵 टीचर सैलरी स्लिप जनरेटर</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
            <select value={selectedTeacherId} onChange={(e) => setSelectedTeacherId(e.target.value)} style={{ ...inp, maxWidth: 240 }}>{teachers.map((t) => (<option key={t._id} value={t._id}>{t.name} (₹{t.salary})</option>))}</select>
            <input value={salaryMonth} onChange={(e) => setSalaryMonth(e.target.value)} placeholder="माह" style={{ ...inp, maxWidth: 180 }} />
            <input type="number" value={deduction} onChange={(e) => setDeduction(e.target.value)} placeholder="कटौती (₹)" style={{ ...inp, maxWidth: 160 }} />
            <button onClick={() => window.print()} style={{ ...btn, background: '#16a34a' }}>🖨️ प्रिंट स्लिप</button>
          </div>
          {selectedTeacher && (
            <div id="salary-slip-print" style={{ background: '#fff', color: '#000', padding: 20, borderRadius: 10, border: '2px solid #0f2942', maxWidth: 620 }}>
              <div style={{ textAlign: 'center', borderBottom: '2px solid #0f2942', paddingBottom: 8 }}><h2 style={{ margin: 0, color: '#0f2942' }}>माँ गायत्री विद्या मन्दिर — वेतन पर्ची</h2><div style={{ fontSize: 12 }}>कपेली, माकड़न, जिला उज्जैन | माह: {salaryMonth}</div></div>
              <div style={{ marginTop: 14, fontSize: 14, lineHeight: 2 }}><div><strong>शिक्षक:</strong> {selectedTeacher.name}</div><div><strong>मोबाइल:</strong> {selectedTeacher.mobile}</div><div><strong>मूल वेतन:</strong> ₹{selectedTeacher.salary}</div><div><strong>कटौती:</strong> ₹{deduction}</div><div style={{ fontSize: 17, fontWeight: 800, color: '#0f2942' }}>शुद्ध देय वेतन: ₹{netSalary}</div></div>
              <div style={{ marginTop: 36, display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}><span>शिक्षक हस्ताक्षर</span><span>प्रधानाध्यापक हस्ताक्षर व मुहर</span></div>
            </div>
          )}
        </div>
      )}
      {tab === 'timetable' && (
        <div style={card}>
          <h3 style={{ marginTop: 0 }}>🗓️ स्कूल टाइमटेबल</h3>
          <div style={{ marginBottom: 12 }}><select value={ttClass} onChange={(e) => setTtClass(e.target.value)} style={{ ...inp, maxWidth: 160 }}>{['Nursery', 'KG-1', 'KG-2', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'].map((c) => (<option key={c} value={c}>कक्षा {c}</option>))}</select></div>
          {user.role === 'principal' && (
            <form onSubmit={handleAddTimetable} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8, marginBottom: 14 }}>
              <select value={ttForm.day} onChange={(e) => setTtForm({ ...ttForm, day: e.target.value })} style={inp}>{['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => (<option key={d} value={d}>{d}</option>))}</select>
              <input placeholder="पीरियड" value={ttForm.period} onChange={(e) => setTtForm({ ...ttForm, period: e.target.value })} style={inp} />
              <input placeholder="समय" value={ttForm.time} onChange={(e) => setTtForm({ ...ttForm, time: e.target.value })} style={inp} />
              <input required placeholder="विषय" value={ttForm.subject} onChange={(e) => setTtForm({ ...ttForm, subject: e.target.value })} style={inp} />
              <input placeholder="टीचर नाम" value={ttForm.teacherName} onChange={(e) => setTtForm({ ...ttForm, teacherName: e.target.value })} style={inp} />
              <button type="submit" style={{ ...btn, background: '#2563eb' }}>जोड़ें</button>
            </form>
          )}
          {timetable.map((item) => (<div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', padding: 10, background: '#0f172a', borderRadius: 8, marginBottom: 6 }}><span><strong>{item.day}</strong> | {item.period} ({item.time}) — <strong>{item.subject}</strong> ({item.teacherName})</span>{user.role === 'principal' && <button onClick={() => handleDeleteTT(item._id)} style={{ ...btnSm, background: '#dc2626' }}>हटाएँ</button>}</div>))}
        </div>
      )}
      {tab === 'gallery' && (
        <div style={card}>
          <h3 style={{ marginTop: 0 }}>🖼️ स्कूल फोटो गैलरी</h3>
          {user.role === 'principal' && (
            <form onSubmit={handleAddPhoto} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
              <input required placeholder="शीर्षक" value={galForm.title} onChange={(e) => setGalForm({ ...galForm, title: e.target.value })} style={{ ...inp, maxWidth: 260 }} />
              <input type="file" accept="image/*" onChange={handlePhotoSelect} style={{ color: '#cbd5e1' }} />
              <button type="submit" style={{ ...btn, background: '#16a34a' }}>अपलोड करें</button>
            </form>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            {gallery.map((g) => (<div key={g._id} style={{ background: '#0f172a', borderRadius: 8, overflow: 'hidden', border: '1px solid #334155' }}><img src={g.imageUrl} alt={g.title} style={{ width: '100%', height: 150, objectFit: 'cover' }} /><div style={{ padding: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div><div style={{ fontSize: 13, fontWeight: 700 }}>{g.title}</div><div style={{ fontSize: 11, color: '#94a3b8' }}>{g.date}</div></div>{user.role === 'principal' && <button onClick={() => handleDeletePhoto(g._id)} style={{ ...btnSm, background: '#dc2626' }}>हटाएँ</button>}</div></div>))}
          </div>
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