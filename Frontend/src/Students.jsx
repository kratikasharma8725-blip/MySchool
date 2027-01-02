import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';

import { parseExcelDOB, formatDOB_DDMMYYYY } from './appTheme';

export default function Students({ apiBase, lang, user }) {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  const [form, setForm] = useState({
    scholarNo: '', name: '', fatherName: '', motherName: '', dob: '', mobile: '',
    className: '1st', medium: 'Hindi', samagraId: '', aadhaarNo: '', penNo: '',
    apaarId: '', previousDue: 0, totalFee: 0, photo: '',
  });

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraOn, setCameraOn] = useState(false);

  const loadStudents = async () => {
    try {
      const q = `?search=${encodeURIComponent(search)}&className=${encodeURIComponent(classFilter)}`;
      const res = await fetch(`${apiBase}/api/students${q}`);
      const json = await res.json();
      if (json.success) setStudents(json.data);
    } catch (err) {}
  };

  useEffect(() => { loadStudents(); }, [search, classFilter]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) { videoRef.current.srcObject = stream; setCameraOn(true); }
    } catch (err) { alert('कैमरा अनुमति नहीं मिली'); }
  };

  const capturePhoto = () => {
    const video = videoRef.current; const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = 240; canvas.height = 240;
    canvas.getContext('2d').drawImage(video, 0, 0, 240, 240);
    setForm((prev) => ({ ...prev, photo: canvas.toDataURL('image/jpeg', 0.7) }));
    stopCamera();
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraOn(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setStatusMsg('');
    const url = editingId ? `${apiBase}/api/students/${editingId}` : `${apiBase}/api/students`;
    const method = editingId ? 'PUT' : 'POST';
    try {
      const res = await fetch(url, {
        method, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, previousDue: Number(form.previousDue) || 0, totalFee: Number(form.totalFee) || 0 }),
      });
      const json = await res.json();
      if (json.success) {
        setStatusMsg(editingId ? '✅ रिकॉर्ड अपडेट हो गया' : '✅ नया एडमिशन सेव हो गया');
        resetForm(); loadStudents();
      } else setStatusMsg('❌ ' + (json.message || 'Error'));
    } catch (err) { setStatusMsg('❌ सर्वर से कनेक्ट नहीं हो सका'); }
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ scholarNo: '', name: '', fatherName: '', motherName: '', dob: '', mobile: '', className: '1st', medium: 'Hindi', samagraId: '', aadhaarNo: '', penNo: '', apaarId: '', previousDue: 0, totalFee: 0, photo: '' });
  };

  const handleEdit = (s) => {
    setEditingId(s._id);
    setForm({
      scholarNo: s.scholarNo || '', name: s.name || '', fatherName: s.fatherName || '', motherName: s.motherName || '',
      dob: (() => {
        const raw = String(s.dob || '').trim();
        const dmy = raw.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
        if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
        return raw.slice(0, 10);
      })(),
      mobile: s.mobile || '', className: s.className || '1st', medium: s.medium || 'Hindi',
      samagraId: s.samagraId || '', aadhaarNo: s.aadhaarNo || '', penNo: s.penNo || '', apaarId: s.apaarId || '',
      previousDue: s.previousDue || 0, totalFee: s.totalFee || 0, photo: s.photo || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('क्या आप इस छात्र का रिकॉर्ड हटाना चाहते हैं?')) return;
    await fetch(`${apiBase}/api/students/${id}`, { method: 'DELETE' });
    loadStudents();
  };

  const handleExcelUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const wb = XLSX.read(evt.target.result, { type: 'binary', cellDates: false });
        const sheetName = wb.SheetNames.includes('Students List') ? 'Students List' : wb.SheetNames[0];
        const ws = wb.Sheets[sheetName];

        const matrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

        const headerRowIndex = matrix.findIndex((row) =>
          row.some((cell) => {
            const text = String(cell || '').trim().toLowerCase();
            return text === 'student name' || text === 's.no.' || text === 'छात्र का नाम';
          })
        );

        if (headerRowIndex === -1) {
          alert('Excel में "Student Name" या "S.No." वाली हेडर लाइन नहीं मिली!');
          return;
        }

        const headers = matrix[headerRowIndex].map((h) => String(h || '').trim());
        const dobHeaderKeys = [
          'dob', 'date of birth', 'birthdate', 'birth date',
          'd.o.b', 'd.o.b.', 'd ob', 'janm tithi', 'जन्म तिथि', 'जन्म दिनांक',
        ];

        const rows = matrix
          .slice(headerRowIndex + 1)
          .filter((r) => r.some((cell) => String(cell || '').trim() !== ''))
          .map((r) => {
            const obj = {};
            headers.forEach((h, idx) => {
              if (!h) return;
              const normHeader = h.toLowerCase().replace(/\s+/g, ' ').trim();
              const rawVal = r[idx] !== undefined ? r[idx] : '';

              if (dobHeaderKeys.includes(normHeader)) {
                const isoDob = parseExcelDOB(rawVal);
                const formattedDob = isoDob ? formatDOB_DDMMYYYY(isoDob) : String(rawVal).trim();
                obj[h] = formattedDob;
                obj.dob = formattedDob;
              } else {
                obj[h] = String(rawVal).trim();
              }
            });
            return obj;
          });

        const res = await fetch(`${apiBase}/api/students/bulk-import`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rows }),
        });

        const json = await res.json();
        if (json.success) {
          alert(
            `✅ Excel अपलोड सफल!\nकुल नए छात्र जोड़े गए: ${json.added}\nअपडेट/मर्ज हुए: ${json.updated || json.merged || 0}`
          );
          loadStudents();
        } else {
          alert('❌ अपलोड एरर: ' + (json.message || 'अज्ञात त्रुटि'));
        }
      } catch (err) {
        alert('Excel पढ़ने में त्रुटि: ' + err.message);
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  const downloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([
      {
        'Scholar No': '101',
        'Student Name': 'Rahul',
        'Father Name': 'Rajesh',
        'Mother Name': 'Sunita',
        DOB: '15/08/2015',
        Mobile: '9876543210',
        Class: '5th',
        'Samagra ID': '123456789',
        PEN: '1122334455',
        'APAAR ID': '998877665544',
      },
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(wb, 'MGVM_UDISE_Template.xlsx');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={card}>
        <h3 style={{ marginTop: 0 }}>{editingId ? '✏️ छात्र रिकॉर्ड एडिट करें' : '🎓 नया एडमिशन फॉर्म'}</h3>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
          <input required placeholder="स्कॉलर नंबर" value={form.scholarNo} onChange={(e) => setForm({ ...form, scholarNo: e.target.value })} style={inp} />
          <input required placeholder="छात्र का नाम" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inp} />
          <input placeholder="पिता का नाम" value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} style={inp} />
          <input placeholder="माता का नाम" value={form.motherName} onChange={(e) => setForm({ ...form, motherName: e.target.value })} style={inp} />
          <input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} style={inp} />
          <input placeholder="मोबाइल नंबर" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} style={inp} />
          <select value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} style={inp}>
            {['Nursery', 'KG-1', 'KG-2', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'].map((c) => (<option key={c} value={c}>{c}</option>))}
          </select>
          <select value={form.medium} onChange={(e) => setForm({ ...form, medium: e.target.value })} style={inp}>
            <option value="Hindi">Hindi Medium</option><option value="English">English Medium</option>
          </select>
          <input placeholder="समग्र ID" value={form.samagraId} onChange={(e) => setForm({ ...form, samagraId: e.target.value })} style={inp} />
          <input placeholder="PEN नंबर" value={form.penNo} onChange={(e) => setForm({ ...form, penNo: e.target.value })} style={inp} />
          <input placeholder="APAAR ID" value={form.apaarId} onChange={(e) => setForm({ ...form, apaarId: e.target.value })} style={inp} />
          <input placeholder="[Aadhaar Redacted]" value={form.aadhaarNo} onChange={(e) => setForm({ ...form, aadhaarNo: e.target.value })} style={inp} />
          <input type="number" placeholder="पिछला बकाया (₹)" value={form.previousDue} onChange={(e) => setForm({ ...form, previousDue: e.target.value })} style={inp} />
          <input type="number" placeholder="कुल सत्र फीस (₹)" value={form.totalFee} onChange={(e) => setForm({ ...form, totalFee: e.target.value })} style={inp} />
          <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            {form.photo && <img src={form.photo} alt="Student" style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover' }} />}
            {!cameraOn ? <button type="button" onClick={startCamera} style={{ ...btn, background: '#0284c7' }}>📷 लाइव फोटो लें</button> : (
              <><video ref={videoRef} autoPlay playsInline style={{ width: 140, borderRadius: 8 }} /><button type="button" onClick={capturePhoto} style={{ ...btn, background: '#16a34a' }}>कैप्चर करें</button><button type="button" onClick={stopCamera} style={{ ...btn, background: '#dc2626' }}>बंद करें</button></>
            )}
            <canvas ref={canvasRef} style={{ display: 'none' }} />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10, alignItems: 'center' }}>
            <button type="submit" style={{ ...btn, background: '#2563eb' }}>{editingId ? 'अपडेट करें' : 'सेव करें'}</button>
            {editingId && <button type="button" onClick={resetForm} style={{ ...btn, background: '#64748b' }}>रद्द करें</button>}
            {statusMsg && <span>{statusMsg}</span>}
          </div>
        </form>
      </div>

      {user.role === 'principal' && (
        <div style={{ ...card, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <strong>📊 UDISE Excel:</strong>
          <button type="button" onClick={downloadTemplate} style={{ ...btn, background: '#0f766e' }}>⬇️ टेम्पलेट डाउनलोड</button>
          <label style={{ ...btn, background: '#7c3aed', cursor: 'pointer' }}>⬆️ Excel अपलोड व मर्ज<input type="file" accept=".xlsx,.xls" onChange={handleExcelUpload} style={{ display: 'none' }} /></label>
        </div>
      )}

      <div style={card}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
          <input placeholder="नाम, स्कॉलर नंबर या समग्र ID से खोजें..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inp, flex: 1, minWidth: 200 }} />
          <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} style={{ ...inp, width: 140 }}>
            <option value="All">सभी कक्षाएँ</option>
            {['Nursery', 'KG-1', 'KG-2', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'].map((c) => (<option key={c} value={c}>{c}</option>))}
          </select>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#f1f5f9', textAlign: 'left' }}>
                <th style={th}>स्कॉलर नं.</th>
                <th style={th}>नाम</th>
                <th style={th}>पिता का नाम</th>
                <th style={th}>DOB</th>
                <th style={th}>कक्षा</th>
                <th style={th}>मोबाइल</th>
                <th style={th}>बकाया</th>
                <th style={th}>एक्शन</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => {
                const due = (Number(s.totalFee) || 0) + (Number(s.previousDue) || 0) - (Number(s.paidFee) || 0);
                return (
                  <tr key={s._id} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={td}>{s.scholarNo}</td>
                    <td style={td}>{s.name}</td>
                    <td style={td}>{s.fatherName}</td>
                    <td style={td}>{formatDOB_DDMMYYYY(s.dob)}</td>
                    <td style={td}>{s.className}</td>
                    <td style={td}>{s.mobile}</td>
                    <td style={{ ...td, color: due > 0 ? '#f87171' : '#34d399', fontWeight: 700 }}>₹{due}</td>
                    <td style={td}>
                      <button onClick={() => handleEdit(s)} style={{ ...btnSm, background: '#2563eb' }}>Edit</button>{' '}
                      {user.role === 'principal' && (
                        <button onClick={() => handleDelete(s._id)} style={{ ...btnSm, background: '#dc2626' }}>Delete</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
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
const th = { padding: 8, borderBottom: '1px solid #cbd5e1', background: '#f1f5f9', color: '#0f2942' };
const td = { padding: 8, borderBottom: '1px solid #e2e8f0', color: '#0f172a' };