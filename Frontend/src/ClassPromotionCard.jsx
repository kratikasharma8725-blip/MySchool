import React, { useState } from 'react';

const CLASS_FLOW = [
  { from: 'Nursery', to: 'LKG' },
  { from: 'LKG', to: 'UKG' },
  { from: 'UKG', to: '1st' },
  { from: '1st', to: '2nd' },
  { from: '2nd', to: '3rd' },
  { from: '3rd', to: '4th' },
  { from: '4th', to: '5th' },
  { from: '5th', to: '6th' },
  { from: '6th', to: '7th' },
  { from: '7th', to: '8th' },
];

const PROMOTION_WINDOW = {
  startMonth: 4, // अप्रैल
  endMonth: 6,   // जून
};

function isPromotionWindowOpen(date = new Date()) {
  const month = date.getMonth() + 1;
  return month >= PROMOTION_WINDOW.startMonth && month <= PROMOTION_WINDOW.endMonth;
}

export default function ClassPromotionCard({ apiBase = '', onPromoted }) {
  const [fromClass, setFromClass] = useState('1st');
  const [session, setSession] = useState('2027-28');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const windowOpen = isPromotionWindowOpen();
  const matched = CLASS_FLOW.find((c) => c.from === fromClass);
  const toClass = matched ? matched.to : 'Next';

  const handlePromote = async () => {
    if (!windowOpen) {
      setStatusMsg('🔒 अभी सत्र प्रमोशन लॉक है। यह अप्रैल–जून के बीच अपने आप ऑन होगा।');
      return;
    }

    const ok = window.confirm(
      `क्या आप ${fromClass} के सभी पास बच्चों को ${toClass} (सत्र ${session}) में प्रमोट करना चाहते हैं?`
    );
    if (!ok) return;

    setLoading(true);
    setStatusMsg('');
    try {
      const base = apiBase || '';
      const res = await fetch(`${base}/api/students/promote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromClass, toClass, session }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Promotion failed');
      }
      setStatusMsg(`✅ ${data.promotedCount ?? 0} बच्चे ${fromClass} से ${toClass} में प्रमोट हो गए।`);
      if (typeof onPromoted === 'function') onPromoted(data);
    } catch (err) {
      setStatusMsg(`❌ ${err.message || 'प्रमोशन में समस्या आई'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#FFFFFF', borderRadius: 16, padding: 14, border: '1px solid #CBD5E1', marginBottom: 14 }}>
      <div style={{ fontWeight: 800, fontSize: 15, color: '#0F2747', marginBottom: 8 }}>
        🎓 Class Promotion (नया सत्र {session})
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <select
          value={fromClass}
          disabled={!windowOpen}
          onChange={(e) => setFromClass(e.target.value)}
          style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1', background: windowOpen ? '#fff' : '#F1F5F9' }}
        >
          {CLASS_FLOW.map((c) => (
            <option key={c.from} value={c.from}>{c.from}</option>
          ))}
        </select>
        <span style={{ fontWeight: 700 }}>→ {toClass}</span>
        <input
          value={session}
          disabled={!windowOpen}
          onChange={(e) => setSession(e.target.value)}
          placeholder="2027-28"
          style={{ width: 95, padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1', background: windowOpen ? '#fff' : '#F1F5F9' }}
        />
        <button
          type="button"
          disabled={loading || !windowOpen}
          onClick={handlePromote}
          style={{
            padding: '8px 14px',
            borderRadius: 8,
            border: 'none',
            background: windowOpen ? '#0F766E' : '#94A3B8',
            color: '#fff',
            fontWeight: 700,
            cursor: windowOpen ? 'pointer' : 'not-allowed',
          }}
        >
          {!windowOpen ? '🔒 Locked' : loading ? 'Promoting...' : 'Promote All'}
        </button>
      </div>
      {!windowOpen && !statusMsg && (
        <div style={{ marginTop: 8, fontSize: 12, color: '#64748B', fontWeight: 600 }}>
          अप्रैल–जून के सत्र बदलाव समय में यह अपने आप अनलॉक हो जाएगा।
        </div>
      )}
      {statusMsg && <div style={{ marginTop: 8, fontSize: 13, fontWeight: 700 }}>{statusMsg}</div>}
    </div>
  );
}