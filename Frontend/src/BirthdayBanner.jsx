import React from 'react';
import { COLORS, pillBtn } from './appTheme';

function isBirthdayToday(dob) {
  if (!dob) return false;
  const nowIST = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const todayMD = `${String(nowIST.getUTCMonth() + 1).padStart(2, '0')}-${String(
    nowIST.getUTCDate()
  ).padStart(2, '0')}`;

  const str = String(dob).trim();
  const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) return `${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}` === todayMD;

  const ymd = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (ymd) return `${ymd[2].padStart(2, '0')}-${ymd[3].padStart(2, '0')}` === todayMD;

  return false;
}

function dedupePeople(items = [], fallbackType = 'person') {
  const seen = new Set();
  return (Array.isArray(items) ? items : []).filter((person, idx) => {
    const type = person?.personType || (person?.className ? 'student' : fallbackType);
    const id = String(person?._id || person?.id || person?.name || idx);
    const key = `${type}-${id}`;
    if (!id || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function buildWishMessage(person) {
  const roleLine =
    person?.personType === 'teacher'
      ? `${person.name} (शिक्षक/शिक्षिका)`
      : `${person?.name || ''} (कक्षा ${person?.className || '-'})`;

  return (
    `🎂 जन्मदिन की हार्दिक शुभकामनाएँ!\n` +
    `प्रिय ${roleLine},\n` +
    `माँ गायत्री विद्या मन्दिर स्कूल, कपेली (उज्जैन) की तरफ से आपको जन्मदिन की ढेर सारी शुभकामनाएँ! ` +
    `ईश्वर आपको उत्तम स्वास्थ्य, उज्जवल भविष्य और सफलता प्रदान करें।`
  );
}

function GreetingCard({ badge = 'MGVM', title, subtitle, message }) {
  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #0F2942 0%, #1E3A8A 55%, #1D4ED8 100%)',
        borderRadius: 18,
        padding: 2,
        boxShadow: '0 10px 26px rgba(15, 41, 66, 0.16)',
      }}
    >
      <div
        style={{
          background: 'linear-gradient(180deg, #FFFFFF 0%, #FFFDF7 100%)',
          borderRadius: 16,
          padding: '16px 18px',
          border: '1px solid #FDE68A',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 0.8,
              color: '#0F2942',
              background: '#FEF3C7',
              border: '1px solid #F59E0B',
              padding: '4px 10px',
              borderRadius: 999,
            }}
          >
            {badge} • BIRTHDAY GREETING
          </span>
          <span style={{ fontSize: 16 }}>🎂</span>
        </div>

        <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: 20, fontWeight: 900, color: '#0F2942', lineHeight: 1.25 }}>
            {title}
          </div>
          {subtitle && (
            <div style={{ fontSize: 13, fontWeight: 700, color: '#475569', marginTop: 4 }}>
              {subtitle}
            </div>
          )}
          <div
            style={{
              marginTop: 10,
              paddingTop: 10,
              borderTop: '1px dashed #E2E8F0',
              fontSize: 14,
              fontWeight: 600,
              color: '#78350F',
              lineHeight: 1.5,
            }}
          >
            {message}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BirthdayBanner({
  mode = 'parent', // 'parent' | 'teacher' | 'principal'
  user,
  principalBirthday = null,
  teacherBirthdays = [],
  studentBirthdays = [],
  birthdays = [],
  onSendWhatsApp,
  onSendSMS,
  onSendToDashboard,
}) {
  const selfIsBirthday = user && isBirthdayToday(user.dob);

  // ---------------- 1. PARENT / STUDENT DASHBOARD ----------------
  if (mode === 'parent') {
    const uniqueTeachers = dedupePeople(teacherBirthdays, 'teacher');
    const hasTeachers = uniqueTeachers.length > 0;
    if (!selfIsBirthday && !principalBirthday && !hasTeachers) return null;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 14 }}>
        {selfIsBirthday && (
          <GreetingCard
            badge="MGVM"
            title={`Happy Birthday, ${user.name}!`}
            subtitle={user.className ? `कक्षा ${user.className}` : 'विद्यार्थी'}
            message="माँ गायत्री विद्या मन्दिर स्कूल की तरफ से आपको जन्मदिन की ढेर सारी शुभकामनाएँ!"
          />
        )}

        {principalBirthday && (
          <GreetingCard
            badge="PRINCIPAL"
            title={`आज आपके प्रिंसिपल (${principalBirthday.name}) का जन्मदिन है`}
            subtitle="माँ गायत्री विद्या मन्दिर"
            message="स्कूल परिवार की ओर से आदरणीय प्रिंसिपल को जन्मदिन की हार्दिक शुभकामनाएँ।"
          />
        )}

        {hasTeachers && (
          <GreetingCard
            badge="TEACHERS"
            title={`आज ${uniqueTeachers.map((t) => t.name).join(', ')} का जन्मदिन है`}
            subtitle="शिक्षक / शिक्षिका"
            message="माँ गायत्री विद्या मन्दिर स्कूल की तरफ से जन्मदिन की ढेर सारी शुभकामनाएँ।"
          />
        )}
      </div>
    );
  }

  // ---------------- 2. TEACHER DASHBOARD ----------------
  if (mode === 'teacher') {
    const uniqueStudents = dedupePeople(studentBirthdays, 'student');
    const hasStudents = uniqueStudents.length > 0;
    if (!selfIsBirthday && !principalBirthday && !hasStudents) return null;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 14 }}>
        {selfIsBirthday && (
          <GreetingCard
            badge="MGVM"
            title={`Happy Birthday, ${user.name}!`}
            subtitle="शिक्षक / शिक्षिका"
            message="माँ गायत्री विद्या मन्दिर स्कूल की तरफ से आपको जन्मदिन की ढेर सारी शुभकामनाएँ!"
          />
        )}

        {principalBirthday && (
          <GreetingCard
            badge="PRINCIPAL"
            title={`आज आपके प्रिंसिपल (${principalBirthday.name}) का जन्मदिन है`}
            subtitle="माँ गायत्री विद्या मन्दिर"
            message="स्कूल परिवार की ओर से हार्दिक शुभकामनाएँ।"
          />
        )}

        {hasStudents && (
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 16,
              padding: 14,
              boxShadow: '0 4px 14px rgba(15, 41, 66, 0.06)',
            }}
          >
            <div style={{ fontWeight: 800, color: COLORS.navyTop, fontSize: 14, marginBottom: 8 }}>
              आज के छात्र जन्मदिन ({uniqueStudents.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {uniqueStudents.map((s, idx) => (
                <div
                  key={`student-${s._id || s.id || s.name || idx}`}
                  style={{
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: 12,
                    padding: '10px 12px',
                  }}
                >
                  <div style={{ fontWeight: 800, color: COLORS.navyTop, fontSize: 14 }}>
                    {s.name} — Class {s.className || '-'}
                  </div>
                  <div style={{ fontSize: 12, color: COLORS.textMuted }}>
                    माँ गायत्री विद्या मन्दिर स्कूल की तरफ से जन्मदिन की शुभकामनाएँ
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------------- 3. PRINCIPAL DASHBOARD ----------------
  const list = dedupePeople(birthdays, 'teacher');
  if (!principalBirthday && list.length === 0) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 14 }}>
      {principalBirthday && (
        <GreetingCard
          badge="PRINCIPAL"
          title={`Happy Birthday, ${principalBirthday.name}!`}
          subtitle="माँ गायत्री विद्या मन्दिर"
          message="स्कूल परिवार की ओर से आपको जन्मदिन की ढेर सारी शुभकामनाएँ!"
        />
      )}

      {list.length > 0 && (
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 16,
            padding: 14,
            boxShadow: '0 4px 14px rgba(15, 41, 66, 0.06)',
          }}
        >
          <div style={{ marginBottom: 10 }}>
            <strong style={{ color: COLORS.navyTop, fontSize: 15 }}>
              आज के जन्मदिन ({list.length})
            </strong>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {list.map((person, idx) => {
              const type = person?.personType || (person?.className ? 'student' : 'teacher');
              const personId = person?._id || person?.id || person?.name || idx;
              const normalizedPerson = { ...person, personType: type, id: personId };
              const msg = buildWishMessage(normalizedPerson);
              const isTeacher = type === 'teacher';

              return (
                <div
                  key={`${type}-${personId}`}
                  style={{
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: 12,
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, color: COLORS.navyTop, fontSize: 14 }}>
                      {person.name}{' '}
                      <span
                        style={{
                          fontSize: 11,
                          padding: '2px 8px',
                          borderRadius: 999,
                          background: isTeacher ? '#EDE9FE' : '#DBEAFE',
                          color: isTeacher ? '#5B21B6' : '#1D4ED8',
                          marginLeft: 6,
                        }}
                      >
                        {isTeacher ? 'Teacher' : `Class ${person.className || '-'}`}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: COLORS.textMuted }}>
                      DOB: {person.dob || '-'} • 📞 {person.mobile || '-'}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => onSendWhatsApp?.(person.mobile, msg)}
                      style={pillBtn(COLORS.green)}
                    >
                      WhatsApp
                    </button>

                    <button
                      type="button"
                      onClick={() => onSendSMS?.(person.mobile, msg)}
                      style={pillBtn('#0284C7')}
                    >
                      SMS
                    </button>

                    <button
                      type="button"
                      onClick={() => onSendToDashboard?.('Parents', normalizedPerson, msg)}
                      style={pillBtn('#7C3AED')}
                    >
                      Parent Dashboard पर भेजें
                    </button>

                    <button
                      type="button"
                      onClick={() => onSendToDashboard?.('Teachers', normalizedPerson, msg)}
                      style={pillBtn('#0F766E')}
                    >
                      Teacher Dashboard पर भेजें
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}