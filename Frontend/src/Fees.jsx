import React, { useState, useEffect } from 'react';

export default function Fees({ apiBase, user }) {
  const [students, setStudents] = useState([]);
  const [fees, setFees] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [amount, setAmount] = useState('');
  const [feeType, setFeeType] = useState('Installment');
  const [mode, setMode] = useState('Cash');
  const [upiId, setUpiId] = useState('9575283773@ybl');
  const [upiRef, setUpiRef] = useState('');
  const [note, setNote] = useState('');
  const [receipt, setReceipt] = useState(null);

  const loadData = async () => {
    const [sRes, fRes] = await Promise.all([fetch(`${apiBase}/api/students`), fetch(`${apiBase}/api/fees`)]);
    const sJson = await sRes.json(); const fJson = await fRes.json();
    if (sJson.success) setStudents(sJson.data);
    if (fJson.success) setFees(fJson.data);
  };
  useEffect(() => { loadData(); }, []);

  const selectedStudent = students.find((s) => s._id === selectedId);
  const studentDue = selectedStudent ? Math.max(0, (Number(selectedStudent.totalFee) || 0) + (Number(selectedStudent.previousDue) || 0) - (Number(selectedStudent.paidFee) || 0)) : 0;

  const handlePayFee = async (e) => {
    e.preventDefault(); if (!selectedStudent || !amount) return;
    const res = await fetch(`${apiBase}/api/fees`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: selectedStudent._id, studentName: selectedStudent.name, className: selectedStudent.className, amount: Number(amount), feeType, mode, upiRef, date: new Date().toISOString().slice(0, 10), note }),
    });
    const json = await res.json();
    if (json.success) { setReceipt(json.data); setAmount(''); setUpiRef(''); setNote(''); loadData(); }
  };

  const handleDeleteFee = async (id) => {
    if (!window.confirm('क्या आप इस फीस रसीद को हटाना चाहते हैं?')) return;
    await fetch(`${apiBase}/api/fees/${id}`, { method: 'DELETE' }); loadData();
  };

  const sendWhatsAppReminder = (s) => {
    const due = Math.max(0, (Number(s.totalFee) || 0) + (Number(s.previousDue) || 0) - (Number(s.paidFee) || 0));
    if (!s.mobile) return alert('मोबाइल नंबर नहीं है');
    const msg = encodeURIComponent(`नमस्ते अभिभावक,\nमाँ गायत्री विद्या मन्दिर, कपेली से अनुरोध है कि आपके बच्चे ${s.name} (कक्षा ${s.className}) की बकाया फीस ₹${due} शीघ्र जमा करें।\nUPI ID: ${upiId}`);
    window.open(`https://wa.me/91${s.mobile}?text=${msg}`, '_blank');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <style>{`@media print { body * { visibility: hidden; } #fee-receipt-print, #fee-receipt-print * { visibility: visible; } #fee-receipt-print { position: absolute; left: 0; top: 0; width: 100%; background: #fff !important; color: #000 !important; } }`}</style>
      {user.role === 'principal' && (
        <div style={card}>
          <h3 style={{ marginTop: 0 }}>💰 फीस जमा करें व UPI QR</h3>
          <form onSubmit={handlePayFee} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
            <select required value={selectedId} onChange={(e) => setSelectedId(e.target.value)} style={inp}><option value="">-- छात्र चुनें --</option>{students.map((s) => (<option key={s._id} value={s._id}>{s.name} ({s.className}) - {s.scholarNo}</option>))}</select>
            <input type="number" required placeholder="राशि (₹)" value={amount} onChange={(e) => setAmount(e.target.value)} style={inp} />
            <select value={feeType} onChange={(e) => setFeeType(e.target.value)} style={inp}><option value="Installment">किस्त</option><option value="Monthly">मासिक</option><option value="Annual">वार्षिक</option><option value="Exam">परीक्षा</option><option value="Transport">वाहन</option></select>
            <select value={mode} onChange={(e) => setMode(e.target.value)} style={inp}><option value="Cash">नकद (Cash)</option><option value="UPI">UPI</option><option value="Online">Online</option></select>
            <input placeholder="UPI ID" value={upiId} onChange={(e) => setUpiId(e.target.value)} style={inp} />
            <input placeholder="UPI Ref / टिप्पणी" value={upiRef} onChange={(e) => setUpiRef(e.target.value)} style={inp} />
            <button type="submit" style={{ ...btn, background: '#16a34a' }}>फीस जमा करें व रसीद बनाएँ</button>
          </form>
          {selectedStudent && (
            <div style={{ marginTop: 12, padding: 10, background: '#0f172a', borderRadius: 8, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div><strong>{selectedStudent.name}</strong> | कुल: ₹{(Number(selectedStudent.totalFee) || 0) + (Number(selectedStudent.previousDue) || 0)} | जमा: ₹{selectedStudent.paidFee || 0} | <span style={{ color: '#f87171', fontWeight: 700 }}>बकाया: ₹{studentDue}</span></div>
              <button type="button" onClick={() => sendWhatsAppReminder(selectedStudent)} style={{ ...btnSm, background: '#15803d' }}>WhatsApp रिमाइंडर</button>
            </div>
          )}
          {mode === 'UPI' && upiId && (
            <div style={{ marginTop: 12, textAlign: 'center', background: '#fff', color: '#000', padding: 12, borderRadius: 8, maxWidth: 260 }}>
              <div style={{ fontWeight: 800, fontSize: 13 }}>माँ गायत्री विद्या मन्दिर UPI</div>
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(`upi://pay?pa=${upiId}&pn=MGVM&am=${amount || ''}&cu=INR`)}`} alt="UPI QR" style={{ margin: '8px 0' }} />
              <div style={{ fontSize: 12 }}>{upiId}</div>
            </div>
          )}
        </div>
      )}
      {receipt && (
        <div id="fee-receipt-print" style={{ background: '#fff', color: '#000', padding: 20, borderRadius: 10, border: '2px solid #0f2942' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #0f2942', paddingBottom: 8 }}>
            <div><h2 style={{ margin: 0, color: '#0f2942' }}>माँ गायत्री विद्या मन्दिर — शुल्क रसीद</h2><div style={{ fontSize: 12 }}>कपेली, माकड़न, जिला उज्जैन (म.प्र.)</div></div>
            <div style={{ textAlign: 'right', fontSize: 13 }}><div><strong>रसीद नं.:</strong> {receipt.receiptNo}</div><div><strong>दिनांक:</strong> {receipt.date}</div></div>
          </div>
          <div style={{ marginTop: 12, fontSize: 15, lineHeight: 1.9 }}><div><strong>छात्र:</strong> {receipt.studentName} | <strong>कक्षा:</strong> {receipt.className}</div><div><strong>जमा राशि:</strong> ₹{receipt.amount} ({receipt.mode}) — {receipt.feeType}</div>{receipt.upiRef && <div><strong>UPI Ref:</strong> {receipt.upiRef}</div>}</div>
          <div style={{ marginTop: 28, display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}><span>अभिभावक हस्ताक्षर</span><span>प्राप्तकर्ता हस्ताक्षर</span></div>
          <button onClick={() => window.print()} style={{ ...btn, background: '#2563eb', marginTop: 14 }}>🖨️ A4 रसीद प्रिंट करें</button>
        </div>
      )}
      <div style={card}>
        <h3 style={{ marginTop: 0 }}>📜 फीस जमा इतिहास</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead><tr style={{ background: '#0f172a', textAlign: 'left' }}><th style={th}>रसीद नं.</th><th style={th}>छात्र</th><th style={th}>कक्षा</th><th style={th}>राशि</th><th style={th}>मोड</th><th style={th}>दिनांक</th><th style={th}>एक्शन</th></tr></thead>
            <tbody>{fees.map((f) => (<tr key={f._id} style={{ borderBottom: '1px solid #334155' }}><td style={td}>{f.receiptNo}</td><td style={td}>{f.studentName}</td><td style={td}>{f.className}</td><td style={{ ...td, fontWeight: 700, color: '#34d399' }}>₹{f.amount}</td><td style={td}>{f.mode}</td><td style={td}>{f.date}</td><td style={td}><button onClick={() => setReceipt(f)} style={{ ...btnSm, background: '#2563eb' }}>रसीद</button> {user.role === 'principal' && <button onClick={() => handleDeleteFee(f._id)} style={{ ...btnSm, background: '#dc2626' }}>हटाएँ</button>}</td></tr>))}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


const card = { background: '#ffffff', color: '#0f172a', borderRadius: 12, padding: 16, border: '1px solid #cbd5e1', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' };
const inp = { padding: '9px 11px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', width: '100%', boxSizing: 'border-box' };
const btn = { padding: '9px 14px', borderRadius: 8, border: 'none', color: '#fff', fontWeight: 700, cursor: 'pointer' };
const btnSm = { padding: '4px 8px', borderRadius: 6, border: 'none', color: '#fff', fontSize: 12, cursor: 'pointer' };
const th = { padding: 8, background: '#f1f5f9', color: '#0f2942' };
const td = { padding: 8, borderBottom: '1px solid #e2e8f0' };