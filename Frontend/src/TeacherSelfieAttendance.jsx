import React, { useState, useEffect, useRef } from 'react';

export default function TeacherSelfieAttendance({ apiBase, user }) {
  const isPrincipal = user.role === 'principal';
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState([]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [photo, setPhoto] = useState('');
  const [cameraOn, setCameraOn] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const loadLogs = async () => {
    try {
      const res = await fetch(`${apiBase}/api/teacher-attendance?date=${encodeURIComponent(date)}`);
      const json = await res.json();
      if (json.success) {
        setLogs(json.data || []);
        setSummary(json.summary || []);
      }
    } catch (e) {}
  };

  useEffect(() => {
    loadLogs();
    return () => stopCamera();
  }, [date]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 80);
    } catch {
      setStatusMsg('❌ कैमरा चालू नहीं हो सका, नीचे से फ़ोटो चुनें।');
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setCameraOn(false);
  };

  const captureSelfie = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    setPhoto(canvas.toDataURL('image/jpeg', 0.75));
    stopCamera();
  };

  const onFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  };

  const handleCheckIn = async () => {
    setStatusMsg('');
    if (!photo) return setStatusMsg('❌ पहले सेल्फ़ी लें या अपलोड करें।');
    const res = await fetch(`${apiBase}/api/teacher-attendance/check-in`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacherId: user.id, selfiePhoto: photo }),
    });
    const json = await res.json();
    if (json.success) {
      setStatusMsg(`✅ चेक-इन दर्ज (${json.data.checkInTime}) | स्थिति: ${json.data.status} | इस माह CL: ${json.monthlyCL}`);
      setPhoto('');
      loadLogs();
    } else {
      setStatusMsg('❌ ' + (json.message || 'चेक-इन विफल'));
    }
  };

  const handleCheckOut = async () => {
    setStatusMsg('');
    const res = await fetch(`${apiBase}/api/teacher-attendance/check-out`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacherId: user.id }),
    });
    const json = await res.json();
    if (json.success) {
      setStatusMsg(`✅ चेक-आउट दर्ज (${json.data.checkOutTime}) | स्थिति: ${json.data.status}`);
      loadLogs();
    } else {
      setStatusMsg('❌ ' + (json.message || 'चेक-आउट विफल'));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {user.role === 'teacher' && (
        <div style={card}>
          <h3 style={{ marginTop: 0, color: '#0f2942' }}>📸 सेल्फ़ी हाजिरी (स्कूल समय: 10:00 – 3:00)</h3>
          <div style={{ fontSize: 12, color: '#475569', marginBottom: 10 }}>
            नियम: <b>10:10</b> के बाद लेट (3 लेट = 1 CL) • <b>2:45 PM</b> से पहले चेक-आउट = हाफ़ डे
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            {!cameraOn ? (
              <button type="button" onClick={startCamera} style={{ ...btn, background: '#1d4ed8' }}>📷 कैमरा खोलें</button>
            ) : (
              <button type="button" onClick={captureSelfie} style={{ ...btn, background: '#059669' }}>● सेल्फ़ी खींचें</button>
            )}
            <label style={{ ...btn, background: '#475569', display: 'inline-flex', alignItems: 'center' }}>
              फ़ोटो चुनें
              <input type="file" accept="image/*" capture="user" onChange={onFilePick} hidden />
            </label>
          </div>

          {cameraOn && <video ref={videoRef} playsInline muted style={{ width: 220, height: 220, borderRadius: 12, objectFit: 'cover', marginBottom: 10 }} />}
          {photo && <img src={photo} alt="Selfie" style={{ width: 120, height: 120, borderRadius: 12, objectFit: 'cover', border: '2px solid #1d4ed8', marginBottom: 10 }} />}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" onClick={handleCheckIn} style={{ ...btn, background: '#16a34a' }}>✅ सेल्फ़ी चेक-इन</button>
            <button type="button" onClick={handleCheckOut} style={{ ...btn, background: '#d97706' }}>🚪 चेक-आउट</button>
          </div>
          {statusMsg && <div style={{ marginTop: 10, fontWeight: 700, color: '#0f2942' }}>{statusMsg}</div>}
        </div>
      )}

      <div style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          <h3 style={{ margin: 0, color: '#0f2942' }}>📋 टीचर सेल्फ़ी हाजिरी लॉग</h3>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ padding: 7, borderRadius: 8, border: '1px solid #cbd5e1' }} />
        </div>

        {logs.length === 0 ? (
          <div style={{ color: '#64748b', fontSize: 14 }}>इस तारीख़ की कोई टीचर हाजिरी नहीं है।</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
            {logs.map((r) => (
              <div key={r._id} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 12, background: '#f8fafc', display: 'flex', gap: 10, alignItems: 'center' }}>
                <img
                  src={r.selfiePhoto || '/school-logo.png'}
                  alt={r.teacherName}
                  style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', border: '1px solid #cbd5e1' }}
                />
                <div style={{ fontSize: 13 }}>
                  <div style={{ fontWeight: 800, color: '#0f172a' }}>{r.teacherName}</div>
                  <div>इन: <b>{r.checkInTime || '-'}</b> | आउट: <b>{r.checkOutTime || '-'}</b></div>
                  <div style={{ marginTop: 4, fontWeight: 700, color: r.status === 'Half Day' ? '#dc2626' : r.isLate ? '#d97706' : '#059669' }}>
                    {r.status} {r.clDeducted ? `• CL: ${r.clDeducted}` : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {isPrincipal && summary.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <h4 style={{ margin: '0 0 8px', color: '#0f2942' }}>मासिक लेट व CL सारांश</h4>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#0f2942', color: '#fff', textAlign: 'left' }}>
                  <th style={{ padding: 8 }}>टीचर</th>
                  <th style={{ padding: 8 }}>लेट</th>
                  <th style={{ padding: 8 }}>हाफ़ डे</th>
                  <th style={{ padding: 8 }}>CL कटी</th>
                </tr>
              </thead>
              <tbody>
                {summary.map((s) => (
                  <tr key={s.teacherId} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: 8 }}>{s.teacherName}</td>
                    <td style={{ padding: 8 }}>{s.lateCount}</td>
                    <td style={{ padding: 8 }}>{s.halfDays}</td>
                    <td style={{ padding: 8, fontWeight: 700, color: '#dc2626' }}>{s.clTaken}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const card = { background: '#ffffff', borderRadius: 14, padding: 18, border: '1px solid #e2e8f0', boxShadow: '0 4px 14px rgba(15,23,42,0.06)' };
const btn = { padding: '9px 14px', borderRadius: 8, border: 'none', color: '#fff', fontWeight: 700, cursor: 'pointer' };