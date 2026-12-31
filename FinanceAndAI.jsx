import React, { useState, useEffect } from 'react';

export default function FinanceAndAI({ apiBase, user }) {
  const [expenses, setExpenses] = useState([]);
  const [expForm, setExpForm] = useState({ title: '', category: 'General', amount: '', date: new Date().toISOString().slice(0, 10) });
  const [promoteClass, setPromoteClass] = useState('5th');
  const [aiQuery, setAiQuery] = useState('');
  const [aiReply, setAiReply] = useState('');

  const loadExpenses = async () => {
    const res = await fetch(`${apiBase}/expenses`);
    const json = await res.json();
    if (json.success) setExpenses(json.data);
  };
  useEffect(() => { loadExpenses(); }, []);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    await fetch(`${apiBase}/expenses`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...expForm, amount: Number(expForm.amount) || 0 }) });
    setExpForm({ title: '', category: 'General', amount: '', date: new Date().toISOString().slice(0, 10) }); loadExpenses();
  };
  const handleDeleteExpense = async (id) => { await fetch(`${apiBase}/expenses/${id}`, { method: 'DELETE' }); loadExpenses(); };

  const handlePromote = async () => {
    if (!window.confirm(`क्या आप कक्षा ${promoteClass} के सभी छात्रों को अगली कक्षा (2027-28) में प्रमोट करना चाहते हैं?`)) return;
    const res = await fetch(`${apiBase}/students/promote`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fromClass: promoteClass, newSession: '2027-28' }) });
    const json = await res.json();
    if (json.success) alert(`✅ ${json.promotedCount} छात्र ${json.fromClass} से ${json.nextClass} में प्रमोट हो गए!`);
    else alert('❌ ' + json.message);
  };

  const runAI = async (queryText) => {
    const q = (queryText || aiQuery).toLowerCase();
    const res = await fetch(`${apiBase}/dashboard/summary`);
    const s = await res.json();
    let answer = `माँ गायत्री विद्या मन्दिर की रिपोर्ट: कुल छात्र ${s.totalStudents}, कुल टीचर ${s.totalTeachers}, आज की उपस्थिति ${s.attendancePercent}%, आज जमा फीस ₹${s.todayCollection}, और कुल बकाया फीस ₹${s.totalDue} है।`;
    if (q.includes('जन्मदिन') || q.includes('birthday')) {
      answer = s.birthdayStudents?.length ? `आज ${s.birthdayStudents.map((b) => b.name).join(', ')} का जन्मदिन है।` : 'आज किसी छात्र का जन्मदिन नहीं है।';
    }
    setAiReply(answer);
    if ('speechSynthesis' in window) { const utter = new SpeechSynthesisUtterance(answer); utter.lang = 'hi-IN'; window.speechSynthesis.speak(utter); }
  };

  const totalExpense = expenses.reduce((sum, x) => sum + (Number(x.amount) || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={card}>
        <h3 style={{ marginTop: 0 }}>🤖 माँ गायत्री AI असिस्टेंट</h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input placeholder="जैसे: आज की पूरी स्कूल रिपोर्ट बताओ या जन्मदिन बताओ" value={aiQuery} onChange={(e) => setAiQuery(e.target.value)} style={{ ...inp, flex: 1, minWidth: 220 }} />
          <button onClick={() => runAI()} style={{ ...btn, background: '#7c3aed' }}>पूछें व सुनें 🔊</button>
        </div>
        {aiReply && <div style={{ marginTop: 10, padding: 10, background: '#0f172a', borderRadius: 8 }}>{aiReply}</div>}
      </div>

      {user.role === 'principal' && (
        <div style={{ ...card, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <strong>🚀 छात्र प्रमोशन (2027-28):</strong>
            <select value={promoteClass} onChange={(e) => setPromoteClass(e.target.value)} style={{ ...inp, width: 120 }}>
              {['Nursery', 'KG-1', 'KG-2', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th'].map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
            <button onClick={handlePromote} style={{ ...btn, background: '#ea580c' }}>प्रमोट करें</button>
          </div>
          <a href={`${apiBase}/backup/json`} target="_blank" rel="noreferrer" style={{ ...btn, background: '#0f766e', textDecoration: 'none' }}>⬇️ पूरा डेटा बैकअप डाउनलोड</a>
        </div>
      )}

      <div style={card}>
        <h3 style={{ marginTop: 0 }}>📉 स्कूल खर्च रिकॉर्ड (कुल खर्च: ₹{totalExpense})</h3>
        <form onSubmit={handleAddExpense} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8, marginBottom: 12 }}>
          <input required placeholder="खर्च का नाम" value={expForm.title} onChange={(e) => setExpForm({ ...expForm, title: e.target.value })} style={inp} />
          <select value={expForm.category} onChange={(e) => setExpForm({ ...expForm, category: e.target.value })} style={inp}><option value="General">सामान्य</option><option value="Salary">वेतन</option><option value="Electricity">बिजली बिल</option><option value="Stationery">स्टेशनरी</option><option value="Maintenance">मरम्मत</option></select>
          <input required type="number" placeholder="राशि (₹)" value={expForm.amount} onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })} style={inp} />
          <input type="date" value={expForm.date} onChange={(e) => setExpForm({ ...expForm, date: e.target.value })} style={inp} />
          <button type="submit" style={{ ...btn, background: '#2563eb' }}>खर्च जोड़ें</button>
        </form>
        {expenses.map((x) => (
          <div key={x._id} style={{ display: 'flex', justifyContent: 'space-between', padding: 8, background: '#0f172a', borderRadius: 6, marginBottom: 4 }}>
            <span><strong>{x.title}</strong> ({x.category}) — ₹{x.amount} <small style={{ color: '#94a3b8' }}>[{x.date}]</small></span>
            <button onClick={() => handleDeleteExpense(x._id)} style={{ ...btnSm, background: '#dc2626' }}>हटाएँ</button>
          </div>
        ))}
      </div>
    </div>
  );
}


const card = { background: '#ffffff', borderRadius: 14, padding: 18, border: '1px solid #e2e8f0', boxShadow: '0 4px 14px rgba(15,23,42,0.06)', color: '#0f172a' };
const inp = { padding: '9px 11px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#f8fafc', color: '#0f172a', width: '100%', boxSizing: 'border-box' };
const btn = { padding: '9px 14px', borderRadius: 8, border: 'none', color: '#ffffff', fontWeight: 700, cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.12)' };
const btnSm = { padding: '5px 10px', borderRadius: 6, border: 'none', color: '#ffffff', fontSize: 12, fontWeight: 600, cursor: 'pointer' };
const th = { padding: 10, borderBottom: '2px solid #cbd5e1', color: '#ffffff' };
const td = { padding: 10, borderBottom: '1px solid #e2e8f0', color: '#0f172a' };