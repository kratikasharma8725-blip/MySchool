import React from 'react';
import { API_BASE, COLORS, backBtnStyle, inpLight, pillBtn, softCard, whiteCard } from './appTheme';

import BirthdayBanner from './BirthdayBanner';

function isBirthdayNotice(n) {
  return (
    n?.category === 'birthday' ||
    /जन्मदिन|birthday|🎂/i.test(`${n?.title || ''} ${n?.message || ''}`)
  );
}

function formatISTDate(raw) {
  if (!raw) return '';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export default function ParentDashboard({
  user,
  txt,
  activeTab,
  setActiveTab,
  renderThreeLineMenu,
  unreadCount,
  notifOpen,
  setNotifOpen,
  notificationsList,
  readNotifIds,
  markNotifRead,
  markAllNotifsRead,
  aiQuery,
  setAiQuery,
  askAI,
  aiReply,
  todayNotices = [],
  diaryList = [],
  mcqTests = [],
  selectedAnswers = {},
  setSelectedAnswers,
  testResult,
  setTestResult,
  syllabus = [],
  notices = [],
  parentMarksheetPhoto,
  principalBirthday = null,
  teacherBirthdays = [],
}) {
  const totalFee = Number(user.totalFee) || 0;
  const prevDue = Number(user.previousDue) || 0;
  const paidFee = Number(user.paidFee) || 0;
  const pendingFee = Math.max(0, totalFee + prevDue - paidFee);

  const feedNotices = Array.isArray(todayNotices) && todayNotices.length > 0 ? todayNotices : notices;
  const birthdayItems = feedNotices.filter(isBirthdayNotice);
  const regularItems = feedNotices.filter((n) => !isBirthdayNotice(n));

  return (
    <div style={{ minHeight: '100vh', background: COLORS.bgLight, color: COLORS.textDark, fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ background: `linear-gradient(90deg, ${COLORS.navyTop}, ${COLORS.navyMid})`, color: '#fff', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {renderThreeLineMenu()}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <img src="/school-logo.png" alt="Logo" onError={(e) => (e.target.style.display = 'none')} style={{ width: 32, height: 32 }} />
          <span style={{ fontWeight: 800, fontSize: 15 }}>{txt.schoolName}</span>
        </div>
        <span style={{ fontSize: 18 }}>🔔</span>
      </header>

      <main style={{ maxWidth: 960, margin: '0 auto', padding: 14 }}>
        {activeTab !== 'dashboard' && (
          <button onClick={() => setActiveTab('dashboard')} style={backBtnStyle}>{txt.backDash}</button>
        )}

        {activeTab === 'dashboard' && (
          <>
            <div
              style={{
                position: 'relative',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: '#FFFFFF',
                border: `1px solid ${COLORS.border}`,
                borderRadius: 14,
                padding: '10px 14px',
                marginBottom: 12,
              }}
            >
              <strong style={{ color: COLORS.navyTop, fontSize: 13 }}>
                🔔 नोटिफिकेशन ({unreadCount} नए)
              </strong>

              <button
                type="button"
                onClick={() => setNotifOpen((p) => !p)}
                style={{
                  position: 'relative',
                  background: COLORS.navyTop,
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: 10,
                  padding: '7px 14px',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                🔔
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: -6,
                      right: -6,
                      minWidth: 20,
                      height: 20,
                      padding: '0 5px',
                      borderRadius: 999,
                      background: '#EF4444',
                      color: '#fff',
                      fontSize: 11,
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 52,
                    right: 0,
                    width: 340,
                    maxWidth: '94vw',
                    maxHeight: 380,
                    overflowY: 'auto',
                    background: '#FFFFFF',
                    color: COLORS.textDark,
                    borderRadius: 14,
                    border: `1px solid ${COLORS.border}`,
                    boxShadow: '0 14px 32px rgba(15, 39, 71, 0.22)',
                    zIndex: 1000,
                    padding: 12,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <strong style={{ color: COLORS.navyTop, fontSize: 14 }}>नोटिफिकेशन ({unreadCount} नए)</strong>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotifsRead}
                        style={{ background: 'none', border: 'none', color: COLORS.blue, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                      >
                        सभी पढ़ें
                      </button>
                    )}
                  </div>

                  {notificationsList.length === 0 ? (
                    <div style={{ fontSize: 13, color: COLORS.textMuted, padding: '12px 6px', textAlign: 'center' }}>
                      अभी कोई नोटिफिकेशन नहीं है।
                    </div>
                  ) : (
                    notificationsList.map((item) => {
                      const isUnread = !readNotifIds.includes(item.id);
                      return (
                        <div
                          key={item.id}
                          onClick={() => {
                            markNotifRead(item.id);
                            setNotifOpen(false);
                            setActiveTab('notices');
                          }}
                          style={{
                            padding: 10,
                            borderRadius: 10,
                            marginBottom: 8,
                            cursor: 'pointer',
                            background: isUnread ? '#FFFBEB' : '#F8FAFC',
                            border: `1px solid ${isUnread ? '#F59E0B' : COLORS.border}`,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 3 }}>
                            <span style={{ fontSize: 11, fontWeight: 800, color: '#92400E' }}>{item.tag}</span>
                            {isUnread && <span style={{ fontSize: 10, fontWeight: 800, color: '#DC2626' }}>NEW</span>}
                          </div>
                          <div style={{ fontSize: 13, fontWeight: 800, color: COLORS.navyTop }}>{item.title}</div>
                          <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 2 }}>{item.message}</div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <div style={{ background: '#FFFFFF', borderRadius: 16, padding: 12, marginBottom: 14, border: `1px solid ${COLORS.border}`, boxShadow: '0 4px 12px rgba(7,59,140,0.06)' }}>
              <div style={{ fontWeight: 800, color: COLORS.navyTop, marginBottom: 6 }}>🤖 माँ गायत्री का AI Assistant</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input value={aiQuery} onChange={(e) => setAiQuery(e.target.value)} placeholder={txt.aiPlaceholder} style={{ ...inpLight, flex: 1 }} />
                <button onClick={() => askAI()} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: COLORS.blue, color: '#fff', fontWeight: 700, cursor: 'pointer' }}>{txt.askBtn}</button>
              </div>
              {aiReply && <div style={{ marginTop: 8, fontSize: 13, color: COLORS.navyTop, background: '#E8F1FD', padding: 8, borderRadius: 8 }}>{aiReply}</div>}
            </div>

            {/* birthday banner for teacher, principal & self */}
            <BirthdayBanner
              mode="parent"
              user={user}
              principalBirthday={principalBirthday}
              teacherBirthdays={teacherBirthdays}
            />

            <div style={{ background: '#FFFFFF', padding: 14, borderRadius: 16, marginBottom: 14, border: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', gap: 14 }}>
              <img src={user.photo || '/school-logo.png'} alt="Student" style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: `3px solid ${COLORS.navyMid}` }} />
              <div>
                <h3 style={{ margin: 0, color: COLORS.navyTop }}>{user.name}</h3>
                <div style={{ fontSize: 13, color: COLORS.textMuted }}>Class: {user.className} | Scholar No: {user.scholarNo}</div>
                <div style={{ fontSize: 12, color: COLORS.textMuted }}>पिता: {user.fatherName || '-'}</div>
              </div>
            </div>

            {feedNotices.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                {birthdayItems.map((b, idx) => (
                  <div
                    key={b._id || b.id || `bday-${idx}`}
                    onClick={() => setActiveTab('notices')}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: '#FEF3C7',
                      border: '1.5px solid #F59E0B',
                      color: '#78350F',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    🎂 जन्मदिन विशेष: <strong>{b.title || 'शुभकामनाएँ'}</strong> —{' '}
                    {b.message || b.body || b.description || ''}
                  </div>
                ))}

                {regularItems.length > 0 && (
                  <div
                    onClick={() => setActiveTab('notices')}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: '#FFFBEB',
                      border: '1px solid #F59E0B',
                      color: '#78350F',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    {regularItems.map((n, idx) => {
                      const formattedDate = formatISTDate(n?.date || n?.createdAt);
                      return (
                        <div key={n._id || n.id || `notice-${idx}`}>
                          📢 आज की सूचना{formattedDate ? ` (${formattedDate})` : ''}:{' '}
                          <strong>{n?.title ? `${n.title} — ` : ''}</strong>
                          {n?.message || n?.body || n?.description || ''}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              <div style={softCard('#FDECEC', '#B91C1C')}><div>पिछला बकाया</div><strong style={{ fontSize: 20 }}>₹{prevDue}</strong></div>
              <div style={softCard('#E8F1FD', '#1D4ED8')}><div>इस साल की फीस</div><strong style={{ fontSize: 20 }}>₹{totalFee}</strong></div>
              <div style={softCard('#E8F8F0', '#047857')}><div>कुल जमा</div><strong style={{ fontSize: 20 }}>₹{paidFee}</strong></div>
              <div style={softCard('#FFF3E0', '#D97706')}><div>बाकी फीस</div><strong style={{ fontSize: 20 }}>₹{pendingFee}</strong></div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 14 }}>
              {[
                { id: 'homework', icon: '📘', l: txt.homework, c: COLORS.blue },
                { id: 'diary', icon: '📓', l: txt.personalDiary, c: COLORS.purple },
                { id: 'marksheet', icon: '📄', l: 'Marksheet', c: COLORS.green },
                { id: 'academic', icon: '📚', l: 'Syllabus', c: COLORS.teal },
                { id: 'tests', icon: '🎥', l: 'Test/Video', c: COLORS.orange },
                { id: 'notices', icon: '🔔', l: txt.notices, c: COLORS.red },
              ].map((b) => (
                <button key={b.id} onClick={() => setActiveTab(b.id)} style={{ background: '#FFFFFF', border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: '14px 8px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}>
                  <span style={{ fontSize: 24 }}>{b.icon}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: b.c }}>{b.l}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {activeTab === 'homework' && (
          <div style={whiteCard}>
            <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>📘 {txt.homework} ({user.className})</h3>
            {diaryList.filter((d) => !d.studentId).map((d) => (
              <div key={d._id} style={{ padding: 12, background: '#F8FAFC', border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 8 }}>
                <strong>{d.subject}</strong> <small>({d.date})</small><p style={{ margin: '6px 0' }}>{d.homework}</p>
                {d.photo && <img src={d.photo} alt="Diary" style={{ maxWidth: '100%', maxHeight: 220, borderRadius: 8, marginTop: 8, display: 'block' }} />}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'diary' && (
          <div style={whiteCard}>
            <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>📓 {txt.personalDiary}</h3>
            {diaryList.filter((d) => d.studentId === user.id).map((d) => (
              <div key={d._id} style={{ padding: 12, background: '#FFF3E0', border: '1px solid #F59E0B', borderRadius: 10, marginBottom: 8 }}>
                <strong>{d.subject}</strong> <small>({d.date})</small><p style={{ margin: '6px 0' }}>{d.homework}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'tests' && (
          <div style={whiteCard}>
            <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>✅ ऑनलाइन मासिक टेस्ट (टिक लगाएँ)</h3>
            {testResult && (
              <div style={{ background: '#E8F8F0', color: '#047857', padding: 12, borderRadius: 10, marginBottom: 12, fontWeight: 800 }}>
                🎉 आपका स्कोर: {testResult.score} / {testResult.total}
              </div>
            )}
            {mcqTests.length === 0 ? (
              <div style={{ color: COLORS.textMuted }}>अभी कोई ऑनलाइन टेस्ट उपलब्ध नहीं है।</div>
            ) : (
              mcqTests.map((t) => (
                <div key={t._id} style={{ border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 14, marginBottom: 14 }}>
                  <h4 style={{ margin: '0 0 8px', color: COLORS.navyTop }}>{t.title} — {t.subject}</h4>
                  {t.questions.map((q, qIdx) => (
                    <div key={qIdx} style={{ marginBottom: 12 }}>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>{qIdx + 1}. {q.question}</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {q.options.map((opt, oIdx) => (
                          <label key={oIdx} style={{ fontSize: 14, cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name={`${t._id}_${qIdx}`}
                              checked={selectedAnswers[`${t._id}_${qIdx}`] === oIdx}
                              onChange={() =>
                                setSelectedAnswers((prev) => ({
                                  ...prev,
                                  [`${t._id}_${qIdx}`]: oIdx,
                                }))
                              }
                            />{' '}
                            {opt}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={async () => {
                      const ansArray = t.questions.map((_, qIdx) => selectedAnswers[`${t._id}_${qIdx}`] ?? -1);
                      const res = await fetch(`${API_BASE}/api/mcq-submit`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          testId: t._id,
                          studentId: user.id,
                          studentName: user.name,
                          className: user.className,
                          answers: ansArray,
                        }),
                      });
                      const json = await res.json();
                      if (json.success) {
                        setTestResult({ score: json.score, total: json.total });
                        alert(`🎉 टेस्ट जमा हो गया! आपका स्कोर: ${json.score} / ${json.total}`);
                      }
                    }}
                    style={pillBtn(COLORS.green)}
                  >
                    सबमिट करें (ऑटो रिजल्ट देखें)
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'academic' && (
          <div style={whiteCard}>
            <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>📚 NCERT सिलेबस ({user.className} - {user.medium || 'Hindi'})</h3>
            {syllabus.map((s) => (
              <div key={s._id} style={{ padding: 10, borderBottom: `1px solid ${COLORS.border}` }}>
                <strong>{s.subject}:</strong> {s.chapter}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'notices' && (
          <div style={whiteCard}>
            <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>🔔 {txt.notices}</h3>
            {notices.length === 0 ? (
              <div style={{ color: COLORS.textMuted }}>अभी कोई सूचना उपलब्ध नहीं है।</div>
            ) : (
              notices.map((n, idx) => {
                const isBday = isBirthdayNotice(n);
                return (
                  <div
                    key={n._id || n.id || `n-${idx}`}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      marginBottom: 8,
                      background: isBday ? '#FFFBEB' : '#FFFFFF',
                      border: `1px solid ${isBday ? '#F59E0B' : COLORS.border}`,
                    }}
                  >
                    <strong style={{ color: isBday ? '#92400E' : COLORS.navyTop }}>
                      {isBday ? '🎂 ' : ''}
                      {n.title}:
                    </strong>{' '}
                    {n.message}
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'marksheet' && (
          <div style={whiteCard}>
            <h3 style={{ color: COLORS.navyTop, marginTop: 0 }}>
              📄 Marksheet — {user.name} (Scholar No: {user.scholarNo})
            </h3>
            {parentMarksheetPhoto ? (
              <img
                src={parentMarksheetPhoto}
                alt={`${user.name} Marksheet`}
                style={{
                  width: '100%',
                  maxWidth: 794,
                  height: 'auto',
                  display: 'block',
                  margin: '0 auto',
                  borderRadius: 10,
                  border: `1px solid ${COLORS.border}`,
                }}
              />
            ) : (
              <div style={{ color: COLORS.textMuted, padding: 16, textAlign: 'center' }}>
                अभी इस छात्र की मार्कशीट अपलोड नहीं हुई है।
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}