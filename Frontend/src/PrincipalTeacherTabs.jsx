import React from 'react';
import { API_BASE, COLORS, getISTDateKey, inpLight, pillBtn, whiteCard } from './appTheme';

export default function PrincipalTeacherTabs({
  activeTab,
  user,
  txt,
  pendingFeeList,
  summary,
  sendWhatsApp,
  sendSMS,
  setFeeReminders,
  hwForm,
  setHwForm,
  saveClassHomework,
  diaryList,
  pDiaryForm,
  setPDiaryForm,
  allStudents,
  handleDiaryPhotoChange,
  savePersonalDiary,
  mcqForm,
  setMcqForm,
  mcqQuestions,
  setMcqQuestions,
  loadMcqTests,
  newNotice,
  setNewNotice,
  loadNotices,
  newNotif,
  setNewNotif,
  notices,
  sylFilter,
  setSylFilter,
  syllabus,
  dismissedNoticeIds = [],
  onRestoreDashboardNotices,
  onDismissDashboardNotice,
}) {
  const isPrincipal = String(user?.role || '').trim().toLowerCase() === 'principal';

  if (activeTab === 'dueDashboard') {
    return (
      <div style={whiteCard}>
        <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>📢 {txt.dueFeeAlert} ({pendingFeeList.length})</h3>
        {pendingFeeList.map((s) => {
          const msg = `नमस्ते अभिभावक, माँ गायत्री विद्या मन्दिर, कपेली से अनुरोध है कि आपके बच्चे ${s.name} (कक्षा ${s.className}) की बकाया फीस ₹${s.due} शीघ्र जमा करें।`;
          return (
            <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: 10, background: '#F8FAFC', border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 8 }}>
              <div><strong>{s.name}</strong> ({s.className}) — <span style={{ color: COLORS.red, fontWeight: 700 }}>₹{s.due}</span> | 📞 {s.mobile || '-'}</div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => sendWhatsApp(s.mobile, msg)} style={pillBtn(COLORS.green)}>{txt.whatsapp}</button>
                <button onClick={() => sendSMS(s.mobile, msg)} style={pillBtn(COLORS.blue)}>{txt.sms}</button>

                <button
                  type="button"
                  onClick={() => {
                    try {
                      const targetStudent = s || null;
                      if (!targetStudent) {
                        console.warn('Student item scope में नहीं मिला; DOM fallback चेक हो रहा है।');
                      }

                      const storageKey = 'mgvm_in_app_fee_reminders_v1';
                      const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');

                      const dueAmt = Number(
                        targetStudent?.dueAmount ??
                          targetStudent?.pendingFee ??
                          targetStudent?.feeDue ??
                          targetStudent?.balance ??
                          0
                      );

                      const dueDate =
                        (typeof selectedDueDate !== 'undefined' && selectedDueDate) ||
                        new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);

                      const studentName =
                        targetStudent?.name || targetStudent?.studentName || 'Student';

                      const newReminder = {
                        id: String(Date.now()),
                        studentId: String(
                          targetStudent?._id ||
                            targetStudent?.id ||
                            targetStudent?.scholarNo ||
                            targetStudent?.rollNo ||
                            studentName
                        ),
                        studentName,
                        className: targetStudent?.className || targetStudent?.class || '',
                        mobile: String(targetStudent?.mobile || targetStudent?.phone || '').replace(
                          /\D/g,
                          ''
                        ),
                        dueAmount: dueAmt,
                        dueDate,
                        message: `₹${dueAmt.toLocaleString('en-IN')} फीस बकाया है। कृपया ${dueDate} तक फीस जमा करें।`,
                        createdAt: new Date().toISOString(),
                        seen: false,
                      };

                      const updated = [newReminder, ...existing];
                      localStorage.setItem(storageKey, JSON.stringify(updated));

                      if (typeof setFeeReminders === 'function') {
                        setFeeReminders(updated);
                      }

                      window.dispatchEvent(new Event('mgvm_fee_reminder_updated'));

                      console.log('Reminder saved:', newReminder);
                      setTimeout(() => {
                        alert(
                          `सफलतापूर्वक रिमाइंडर भेज दिया गया: ${newReminder.studentName} (${newReminder.dueDate})`
                        );
                      }, 0);
                    } catch (err) {
                      console.error('Reminder error:', err);
                      setTimeout(() => {
                        alert('रिमाइंडर सेव नहीं हो पाया: ' + err.message);
                      }, 0);
                    }
                  }}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white"
                >
                  App Reminder भेजें
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (activeTab === 'absentDashboard') {
    return (
      <div style={whiteCard}>
        <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>🚨 {txt.absentAlert} ({summary.absentStudentsList?.length || 0})</h3>
        {(summary.absentStudentsList || []).length === 0 ? (
          <div>आज कोई छात्र अनुपस्थित नहीं है।</div>
        ) : (
          summary.absentStudentsList.map((a, i) => {
            const msg = `नमस्ते अभिभावक, माँ गायत्री विद्या मन्दिर, कपेली से सूचना: आज आपका बच्चा ${a.name} (कक्षा ${a.className}) अनुपस्थित है।`;
            return (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: 10, background: '#F8FAFC', border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 8 }}>
                <div><strong>{a.name}</strong> ({a.className}) | 📞 {a.mobile || '-'}</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => sendWhatsApp(a.mobile, msg)} style={pillBtn(COLORS.green)}>{txt.whatsapp}</button>
                  <button onClick={() => sendSMS(a.mobile, msg)} style={pillBtn(COLORS.blue)}>{txt.sms}</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    );
  }

  if (activeTab === 'homework') {
    return (
      <div style={whiteCard}>
        <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>📘 {txt.homework}</h3>
        <form onSubmit={saveClassHomework} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
          <select value={hwForm.className} onChange={(e) => setHwForm({ ...hwForm, className: e.target.value })} style={inpLight}>
            {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map((c) => (<option key={c} value={c}>{c}</option>))}
          </select>
          <input required placeholder="विषय (Subject)" value={hwForm.subject} onChange={(e) => setHwForm({ ...hwForm, subject: e.target.value })} style={inpLight} />
          <textarea required placeholder="होमवर्क लिखें..." value={hwForm.homework} onChange={(e) => setHwForm({ ...hwForm, homework: e.target.value })} style={inpLight} />
          <button type="submit" style={pillBtn(COLORS.blue)}>पूरी क्लास को भेजें</button>
        </form>
        {diaryList.filter((d) => !d.studentId).map((d) => (
          <div key={d._id} style={{ background: '#F8FAFC', border: `1px solid ${COLORS.border}`, padding: 10, borderRadius: 8, marginBottom: 6 }}>
            <strong>{d.className} | {d.subject}</strong> ({d.date}): {d.homework}
          </div>
        ))}
      </div>
    );
  }

  if (activeTab === 'personalDiary') {
    return (
      <div style={whiteCard}>
        <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>📓 {txt.personalDiary}</h3>
        <form onSubmit={savePersonalDiary} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
          <select
            required
            value={pDiaryForm.studentId}
            onChange={(e) => setPDiaryForm({ ...pDiaryForm, studentId: e.target.value })}
            style={inpLight}
          >
            <option value="">-- छात्र चुनें --</option>
            {allStudents.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.className}) - {s.scholarNo}
              </option>
            ))}
          </select>
          <input
            required
            placeholder="विषय / शीर्षक"
            value={pDiaryForm.subject}
            onChange={(e) => setPDiaryForm({ ...pDiaryForm, subject: e.target.value })}
            style={inpLight}
          />
          <textarea
            required
            placeholder="केवल इस छात्र के लिए होमवर्क / संदेश लिखें..."
            value={pDiaryForm.homework}
            onChange={(e) => setPDiaryForm({ ...pDiaryForm, homework: e.target.value })}
            style={inpLight}
          />
          <label style={{ fontSize: 13, fontWeight: 700, color: COLORS.navyTop }}>
            🖼️ गैलरी से फोटो अपलोड करें (वैकल्पिक):
          </label>
          <input type="file" accept="image/*" onChange={handleDiaryPhotoChange} style={inpLight} />
          {pDiaryForm.photo && (
            <img src={pDiaryForm.photo} alt="Preview" style={{ width: 120, borderRadius: 8, border: `1px solid ${COLORS.border}` }} />
          )}
          <button type="submit" style={pillBtn(COLORS.orange)}>पर्सनल डायरी भेजें</button>
        </form>

        {diaryList
          .filter((d) => d.studentId)
          .map((d) => (
            <div key={d._id} style={{ background: '#FFF3E0', border: '1px solid #F59E0B', padding: 10, borderRadius: 8, marginBottom: 6 }}>
              <strong>{d.studentName} ({d.className}) | {d.subject}</strong> <small>({d.date})</small>
              <p style={{ margin: '6px 0' }}>{d.homework}</p>
              {d.photo && (
                <img src={d.photo} alt="Diary" style={{ maxWidth: '100%', maxHeight: 220, borderRadius: 8, marginTop: 8, display: 'block' }} />
              )}
            </div>
          ))}
      </div>
    );
  }

  if (activeTab === 'teacherTests') {
    return (
      <div style={whiteCard}>
        <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>✅ ऑटो-चेक मासिक टेस्ट बनाएँ (टिक लगाने वाला)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginBottom: 12 }}>
          <select value={mcqForm.className} onChange={(e) => setMcqForm({ ...mcqForm, className: e.target.value })} style={inpLight}>
            {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map((c) => (<option key={c} value={c}>{c}</option>))}
          </select>
          <input placeholder="विषय (Subject)" value={mcqForm.subject} onChange={(e) => setMcqForm({ ...mcqForm, subject: e.target.value })} style={inpLight} />
          <input placeholder="टेस्ट का नाम (जैसे: दिसंबर टेस्ट)" value={mcqForm.title} onChange={(e) => setMcqForm({ ...mcqForm, title: e.target.value })} style={inpLight} />
        </div>

        {mcqQuestions.map((q, qIdx) => (
          <div key={qIdx} style={{ background: '#F8FAFC', border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 12, marginBottom: 10 }}>
            <input
              placeholder={`प्रश्न ${qIdx + 1} लिखें...`}
              value={q.question}
              onChange={(e) => {
                const updated = [...mcqQuestions];
                updated[qIdx].question = e.target.value;
                setMcqQuestions(updated);
              }}
              style={{ ...inpLight, marginBottom: 8 }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {['A', 'B', 'C', 'D'].map((optLabel, oIdx) => (
                <input
                  key={oIdx}
                  placeholder={`विकल्प ${optLabel}`}
                  value={q.options[oIdx]}
                  onChange={(e) => {
                    const updated = [...mcqQuestions];
                    updated[qIdx].options[oIdx] = e.target.value;
                    setMcqQuestions(updated);
                  }}
                  style={inpLight}
                />
              ))}
            </div>
            <div style={{ marginTop: 8, fontSize: 13 }}>
              <strong>सही उत्तर चुनें: </strong>
              <select
                value={q.correctIndex}
                onChange={(e) => {
                  const updated = [...mcqQuestions];
                  updated[qIdx].correctIndex = Number(e.target.value);
                  setMcqQuestions(updated);
                }}
                style={{ padding: '4px 8px', borderRadius: 6 }}
              >
                <option value={0}>विकल्प A</option>
                <option value={1}>विकल्प B</option>
                <option value={2}>विकल्प C</option>
                <option value={3}>विकल्प D</option>
              </select>
            </div>
          </div>
        ))}

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setMcqQuestions([...mcqQuestions, { question: '', options: ['', '', '', ''], correctIndex: 0 }])}
            style={pillBtn(COLORS.blue)}
          >
            + एक और प्रश्न जोड़ें
          </button>
          <button
            type="button"
            onClick={async () => {
              if (!mcqForm.subject || !mcqForm.title) return alert('विषय और टेस्ट का नाम भरें');
              await fetch(`${API_BASE}/api/mcq-tests`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...mcqForm, teacherName: user.name, questions: mcqQuestions }),
              });
              alert('✅ टिक लगाने वाला टेस्ट बच्चों के डैशबोर्ड पर भेज दिया गया!');
              setMcqForm({ ...mcqForm, subject: '', title: '' });
              setMcqQuestions([{ question: '', options: ['', '', '', ''], correctIndex: 0 }]);
              loadMcqTests();
            }}
            style={pillBtn(COLORS.green)}
          >
            💾 टेस्ट सेव करें व भेजें
          </button>
        </div>
      </div>
    );
  }

  if (activeTab === 'notices') {
    const dismissedSet = new Set(Array.isArray(dismissedNoticeIds) ? dismissedNoticeIds : []);
    const getNoticeKey = (n, idx) =>
      String(n?._id || n?.id || `${(n?.title || '').trim()}|${(n?.message || n?.body || '').trim()}|${n?.date || idx}`);

    return (
      <div style={whiteCard}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
          <h3 style={{ color: COLORS.navyTop, margin: 0 }}>🔔 {txt.notices} ({notices.length})</h3>
          {isPrincipal && dismissedSet.size > 0 && typeof onRestoreDashboardNotices === 'function' && (
            <button
              type="button"
              onClick={onRestoreDashboardNotices}
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: `1px solid ${COLORS.border}`,
                background: '#EFF6FF',
                color: '#1D4ED8',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              डैशबोर्ड पर वापस लाएँ ({dismissedSet.size})
            </button>
          )}
        </div>

        {isPrincipal && (
          <>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await fetch(`${API_BASE}/api/notices`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ ...newNotice, date: getISTDateKey(new Date()) }),
                });
                setNewNotice({ title: '', message: '' });
                await loadNotices();
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}
            >
              <input
                placeholder="शीर्षक"
                value={newNotice.title}
                onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                style={inpLight}
              />
              <textarea
                placeholder="संदेश"
                value={newNotice.message}
                onChange={(e) => setNewNotice({ ...newNotice, message: e.target.value })}
                style={inpLight}
              />
              <button type="submit" style={pillBtn(COLORS.blue)}>सेव करें</button>
            </form>

            <div style={{ background: '#F8FAFC', border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 12, marginBottom: 16 }}>
              <h4 style={{ margin: '0 0 8px', color: COLORS.navyTop }}>📣 लाइव नोटिफिकेशन भेजें</h4>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                {[
                  { label: '📝 परीक्षा', category: 'exam', targetRole: 'all', title: 'परीक्षा सूचना', message: 'आगामी परीक्षाएँ शीघ्र प्रारंभ होने वाली हैं। कृपया तैयारी रखें।' },
                  { label: '💰 किस्त/फीस', category: 'fee', targetRole: 'student', title: 'मासिक फीस किस्त', message: 'इस महीने की किस्त आ गई है। कृपया समय पर फीस जमा करें।' },
                  { label: '🚫 छुट्टी नियम', category: 'leave', targetRole: 'teacher', title: 'अवकाश निर्देश', message: 'निर्धारित अवधि में छुट्टी स्वीकृत नहीं की जाएगी।' },
                  { label: '🪔 दीपावली', category: 'festival', targetRole: 'all', title: 'शुभ दीपावली 🪔', message: 'आप सभी को दीपावली की हार्दिक शुभकामनाएँ!' },
                  { label: '🎄 क्रिसमस', category: 'festival', targetRole: 'all', title: 'मेरी क्रिसमस 🎄', message: 'क्रिसमस डे की हार्दिक शुभकामनाएँ!' },
                ].map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => setNewNotif({ title: t.title, message: t.message, category: 'exam' === t.category ? 'exam' : t.category, targetRole: t.targetRole })}
                    style={{ padding: '5px 10px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newNotif.title.trim() || !newNotif.message.trim()) return;

                  const payload = {
                    ...newNotif,
                    date: getISTDateKey(new Date()),
                    createdAt: new Date().toISOString(),
                  };

                  try {
                    await fetch(`${API_BASE}/api/notifications`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(payload),
                    });
                  } catch (_) {}

                  const key = 'mgvm_principal_notifications_v1';
                  const existing = JSON.parse(localStorage.getItem(key) || '[]');
                  const updated = [{ id: `notif_${Date.now()}`, ...payload }, ...existing];
                  localStorage.setItem(key, JSON.stringify(updated));
                  window.dispatchEvent(new Event('mgvm_notifications_updated'));

                  setNewNotif({ title: '', message: '', category: 'exam', targetRole: 'all' });
                  alert('✅ नोटिफिकेशन भेज दिया गया है!');
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <select
                    value={newNotif.targetRole}
                    onChange={(e) => setNewNotif({ ...newNotif, targetRole: e.target.value })}
                    style={inpLight}
                  >
                    <option value="all">सभी को (Teacher + Parent/Student)</option>
                    <option value="teacher">केवल Teacher को</option>
                    <option value="student">केवल Parent / Student को</option>
                  </select>

                  <select
                    value={newNotif.category}
                    onChange={(e) => setNewNotif({ ...newNotif, category: e.target.value })}
                    style={inpLight}
                  >
                    <option value="exam">परीक्षा (Exam)</option>
                    <option value="fee">फीस / किस्त (Fee)</option>
                    <option value="leave">छुट्टी नियम (Leave)</option>
                    <option value="festival">त्यौहार (Festival)</option>
                    <option value="general">सामान्य (General)</option>
                  </select>
                </div>

                <input
                  required
                  placeholder="नोटिफिकेशन शीर्षक"
                  value={newNotif.title}
                  onChange={(e) => setNewNotif({ ...newNotif, title: e.target.value })}
                  style={inpLight}
                />
                <textarea
                  required
                  placeholder="संदेश लिखें..."
                  value={newNotif.message}
                  onChange={(e) => setNewNotif({ ...newNotif, message: e.target.value })}
                  style={inpLight}
                />
                <button type="submit" style={pillBtn(COLORS.navyMid)}>नोटिफिकेशन भेजें</button>
              </form>
            </div>
          </>
        )}

        {notices.map((n, idx) => {
          const noticeKey = getNoticeKey(n, idx);
          const isHiddenOnDashboard = isPrincipal && dismissedSet.has(noticeKey);
          return (
            <div
              key={n._id || n.id || idx}
              style={{
                background: isHiddenOnDashboard ? '#FFFBEB' : '#F8FAFC',
                border: `1px solid ${isHiddenOnDashboard ? '#FCD34D' : COLORS.border}`,
                padding: 10,
                borderRadius: 8,
                marginBottom: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <div>
                  <strong>{n.title}</strong> <small>({n.date})</small>
                </div>
                {isPrincipal && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 999,
                        background: isHiddenOnDashboard ? '#FEF3C7' : '#DCFCE7',
                        color: isHiddenOnDashboard ? '#92400E' : '#166534',
                      }}
                    >
                      {isHiddenOnDashboard ? 'डैशबोर्ड से हटाया गया' : 'डैशबोर्ड पर दिख रहा'}
                    </span>
                    {!isHiddenOnDashboard && typeof onDismissDashboardNotice === 'function' && (
                      <button
                        type="button"
                        onClick={() => onDismissDashboardNotice(n, idx)}
                        style={{
                          padding: '3px 8px',
                          borderRadius: 6,
                          border: '1px solid #FCA5A5',
                          background: '#FEE2E2',
                          color: '#991B1B',
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        हटाएँ
                      </button>
                    )}
                  </div>
                )}
              </div>
              <p style={{ margin: '4px 0 0' }}>{n.message}</p>
            </div>
          );
        })}
      </div>
    );
  }

  if (activeTab === 'academic') {
    return (
      <div style={whiteCard}>
        <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>📚 {txt.academic}</h3>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <select value={sylFilter.className} onChange={(e) => setSylFilter({ ...sylFilter, className: e.target.value })} style={inpLight}>
            {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map((c) => (<option key={c} value={c}>{c}</option>))}
          </select>
          <select value={sylFilter.medium} onChange={(e) => setSylFilter({ ...sylFilter, medium: e.target.value })} style={inpLight}>
            <option value="Hindi">Hindi Medium</option><option value="English">English Medium</option>
          </select>
        </div>
        {syllabus.map((s) => (
          <div key={s._id} style={{ background: '#F8FAFC', border: `1px solid ${COLORS.border}`, padding: 10, borderRadius: 8, marginBottom: 6 }}>
            <strong>{s.subject}:</strong> {s.chapter}
          </div>
        ))}
      </div>
    );
  }

  return null;
}