import React, { useState, useEffect } from 'react';

const CLASSES = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

export default function WeeklyTest({ apiBase, user }) {
  const isStaff = user.role === 'principal' || user.role === 'teacher';
  const [tests, setTests] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [classFilter, setClassFilter] = useState(user.role === 'parent' ? user.className || '5th' : 'All');
  const [msg, setMsg] = useState('');

  // Teacher / Principal MCQ Builder
  const [title, setTitle] = useState('');
  const [className, setClassName] = useState(user.className || '5th');
  const [subject, setSubject] = useState('गणित');
  const [weekLabel, setWeekLabel] = useState('सप्ताह 1');
  const [questions, setQuestions] = useState([
    { question: '', options: ['', '', '', ''], correctIndex: 0 },
  ]);

  // Student Attempt State
  const [activeTest, setActiveTest] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [lastResult, setLastResult] = useState(null);

  const loadData = async () => {
    try {
      const q = classFilter && classFilter !== 'All' ? `?className=${encodeURIComponent(classFilter)}` : '';
      const attemptsQuery =
        user.role === 'parent' ? `?studentId=${encodeURIComponent(user.id)}` : '';
      const [tRes, aRes] = await Promise.all([
        fetch(`${apiBase}/api/weekly-tests${q}`),
        fetch(`${apiBase}/api/weekly-tests/attempts${attemptsQuery}`),
      ]);
      const tJson = await tRes.json();
      const aJson = await aRes.json();
      if (tJson.success) setTests(tJson.data);
      if (aJson.success) setAttempts(aJson.data);
    } catch (e) {}
  };

  useEffect(() => {
    loadData();
  }, [classFilter]);

  const addQuestionRow = () => {
    setQuestions((prev) => [...prev, { question: '', options: ['', '', '', ''], correctIndex: 0 }]);
  };

  const updateQuestionText = (qIdx, val) => {
    setQuestions((prev) => prev.map((q, i) => (i === qIdx ? { ...q, question: val } : q)));
  };

  const updateOptionText = (qIdx, oIdx, val) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const nextOpts = [...q.options];
        nextOpts[oIdx] = val;
        return { ...q, options: nextOpts };
      })
    );
  };

  const updateCorrectIndex = (qIdx, val) => {
    setQuestions((prev) => prev.map((q, i) => (i === qIdx ? { ...q, correctIndex: Number(val) } : q)));
  };

  const handleCreateTest = async (e) => {
    e.preventDefault();
    setMsg('');
    const validQuestions = questions.filter(
      (q) => q.question.trim() && q.options.every((o) => o.trim())
    );
    if (!validQuestions.length) {
      return setMsg('❌ कम से कम 1 पूरा ऑब्जेक्टिव प्रश्न और 4 विकल्प भरें।');
    }

    const res = await fetch(`${apiBase}/api/weekly-tests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        className,
        subject,
        weekLabel,
        createdBy: user.name,
        questions: validQuestions,
      }),
    });
    const json = await res.json();
    if (json.success) {
      setMsg('✅ वीकली टेस्ट प्रकाशित हो गया!');
      setTitle('');
      setQuestions([{ question: '', options: ['', '', '', ''], correctIndex: 0 }]);
      loadData();
    } else {
      setMsg('❌ ' + (json.message || 'सेव नहीं हो सका'));
    }
  };

  const handleDeleteTest = async (id) => {
    if (!window.confirm('क्या आप यह वीकली टेस्ट हटाना चाहते हैं?')) return;
    await fetch(`${apiBase}/api/weekly-tests/${id}`, { method: 'DELETE' });
    if (activeTest?._id === id) setActiveTest(null);
    loadData();
  };

  const startTest = (test) => {
    setActiveTest(test);
    setAnswers(new Array(test.questions.length).fill(-1));
    setLastResult(null);
    setMsg('');
  };

  const handleSubmitTest = async () => {
    if (!activeTest) return;
    const res = await fetch(`${apiBase}/api/weekly-tests/${activeTest._id}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: user.id,
        scholarNo: user.scholarNo,
        studentName: user.name,
        className: user.className,
        answers,
      }),
    });
    const json = await res.json();
    if (json.success) {
      setLastResult(json.data);
      setActiveTest(null);
      loadData();
    } else {
      setMsg('❌ ' + (json.message || 'सबमिट नहीं हो सका'));
    }
  };

  const getStudentAttempt = (testId) =>
    attempts.find(
      (a) => String(a.testId) === String(testId) && String(a.studentId) === String(user.id)
    );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {isStaff && (
        <div style={card}>
          <h3 style={{ marginTop: 0, color: '#0f2942' }}>📝 नया ऑब्जेक्टिव वीकली टेस्ट बनाएँ</h3>
          <form onSubmit={handleCreateTest} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8 }}>
              <input
                required
                placeholder="टेस्ट का शीर्षक"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={inp}
              />
              <select value={className} onChange={(e) => setClassName(e.target.value)} style={inp}>
                {CLASSES.map((c) => (
                  <option key={c} value={c}>कक्षा {c}</option>
                ))}
              </select>
              <input
                required
                placeholder="विषय (जैसे: गणित, विज्ञान)"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                style={inp}
              />
              <input
                placeholder="सप्ताह (जैसे: सप्ताह 1)"
                value={weekLabel}
                onChange={(e) => setWeekLabel(e.target.value)}
                style={inp}
              />
            </div>

            {questions.map((q, qIdx) => (
              <div
                key={qIdx}
                style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 10, padding: 12 }}
              >
                <div style={{ fontWeight: 700, marginBottom: 6, color: '#0f2942' }}>प्रश्न {qIdx + 1}</div>
                <input
                  required
                  placeholder="ऑब्जेक्टिव प्रश्न लिखें..."
                  value={q.question}
                  onChange={(e) => updateQuestionText(qIdx, e.target.value)}
                  style={{ ...inp, marginBottom: 8 }}
                />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
                  {q.options.map((opt, oIdx) => (
                    <input
                      key={oIdx}
                      required
                      placeholder={`विकल्प ${oIdx + 1}`}
                      value={opt}
                      onChange={(e) => updateOptionText(qIdx, oIdx, e.target.value)}
                      style={inp}
                    />
                  ))}
                </div>
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>सही उत्तर:</span>
                  <select
                    value={q.correctIndex}
                    onChange={(e) => updateCorrectIndex(qIdx, e.target.value)}
                    style={{ ...inp, width: 140 }}
                  >
                    <option value={0}>विकल्प 1</option>
                    <option value={1}>विकल्प 2</option>
                    <option value={2}>विकल्प 3</option>
                    <option value={3}>विकल्प 4</option>
                  </select>
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" onClick={addQuestionRow} style={{ ...btn, background: '#0284c7' }}>
                + प्रश्न जोड़ें
              </button>
              <button type="submit" style={{ ...btn, background: '#16a34a' }}>
                वीकली टेस्ट सेव करें
              </button>
              {msg && <span style={{ fontWeight: 700 }}>{msg}</span>}
            </div>
          </form>
        </div>
      )}

      {lastResult && (
        <div style={{ background: '#ecfdf5', border: '2px solid #10b981', color: '#065f46', padding: 16, borderRadius: 12, fontWeight: 700 }}>
          🎉 टेस्ट सबमिट हो गया! आपका स्कोर: <strong>{lastResult.score} / {lastResult.totalQuestions}</strong>
        </div>
      )}

      {activeTest && user.role === 'parent' && (
        <div style={{ ...card, border: '2px solid #2563eb' }}>
          <h3 style={{ marginTop: 0, color: '#1d4ed8' }}>
            ✍️ {activeTest.title} ({activeTest.subject})
          </h3>
          {activeTest.questions.map((q, qIdx) => (
            <div
              key={qIdx}
              style={{ background: '#f8fafc', padding: 12, borderRadius: 10, marginBottom: 10, border: '1px solid #e2e8f0' }}
            >
              <div style={{ fontWeight: 700, marginBottom: 8 }}>
                {qIdx + 1}. {q.question}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
                {q.options.map((opt, oIdx) => {
                  const selected = answers[qIdx] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setAnswers((prev) => prev.map((a, i) => (i === qIdx ? oIdx : a)))}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 8,
                        border: selected ? '2px solid #2563eb' : '1px solid #cbd5e1',
                        background: selected ? '#dbeafe' : '#ffffff',
                        color: '#0f172a',
                        fontWeight: selected ? 700 : 500,
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      {String.fromCharCode(65 + oIdx)}. {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={handleSubmitTest} style={{ ...btn, background: '#16a34a' }}>
              टेस्ट सबमिट करें
            </button>
            <button onClick={() => setActiveTest(null)} style={{ ...btn, background: '#64748b' }}>
              रद्द करें
            </button>
          </div>
          {msg && <div style={{ marginTop: 8, color: '#dc2626', fontWeight: 700 }}>{msg}</div>}
        </div>
      )}

      <div style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <h3 style={{ margin: 0, color: '#0f2942' }}>📋 उपलब्ध वीकली टेस्ट</h3>
          {isStaff && (
            <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} style={{ ...inp, width: 150 }}>
              <option value="All">सभी कक्षाएँ</option>
              {CLASSES.map((c) => (
                <option key={c} value={c}>कक्षा {c}</option>
              ))}
            </select>
          )}
        </div>

        {tests.length === 0 && (
          <div style={{ color: '#64748b', fontSize: 14 }}>अभी कोई वीकली टेस्ट उपलब्ध नहीं है।</div>
        )}

        {tests.map((test) => {
          const done = getStudentAttempt(test._id);
          return (
            <div
              key={test._id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: 12,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 10,
                marginBottom: 8,
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <div>
                <strong>{test.title}</strong> — {test.subject}{' '}
                <span style={{ fontSize: 12, color: '#475569' }}>
                  (कक्षा {test.className} | {test.weekLabel} | {test.questions?.length || 0} प्रश्न)
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {user.role === 'parent' && (
                  done ? (
                    <span style={{ background: '#dcfce7', color: '#166534', padding: '6px 12px', borderRadius: 8, fontWeight: 700, fontSize: 13 }}>
                      स्कोर: {done.score} / {done.totalQuestions}
                    </span>
                  ) : (
                    <button onClick={() => startTest(test)} style={{ ...btn, background: '#2563eb' }}>
                      टेस्ट शुरू करें
                    </button>
                  )
                )}
                {isStaff && (
                  <button onClick={() => handleDeleteTest(test._id)} style={{ ...btn, background: '#dc2626', padding: '6px 12px' }}>
                    हटाएँ
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {isStaff && attempts.length > 0 && (
        <div style={card}>
          <h3 style={{ marginTop: 0, color: '#0f2942' }}>🏆 छात्रों के वीकली टेस्ट परिणाम</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#0f2942', color: '#fff', textAlign: 'left' }}>
                  <th style={{ padding: 8 }}>छात्र</th>
                  <th style={{ padding: 8 }}>स्कॉलर नं.</th>
                  <th style={{ padding: 8 }}>कक्षा</th>
                  <th style={{ padding: 8 }}>स्कोर</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: 8 }}>{a.studentName}</td>
                    <td style={{ padding: 8 }}>{a.scholarNo || '-'}</td>
                    <td style={{ padding: 8 }}>{a.className}</td>
                    <td style={{ padding: 8, fontWeight: 700, color: '#059669' }}>
                      {a.score} / {a.totalQuestions}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

const card = { background: '#ffffff', borderRadius: 14, padding: 18, border: '1px solid #e2e8f0', boxShadow: '0 4px 14px rgba(15,23,42,0.06)', color: '#0f172a' };
const inp = { padding: '9px 11px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', width: '100%', boxSizing: 'border-box' };
const btn = { padding: '9px 14px', borderRadius: 8, border: 'none', color: '#ffffff', fontWeight: 700, cursor: 'pointer' };