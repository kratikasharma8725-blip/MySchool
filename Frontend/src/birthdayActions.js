export function buildBirthdayWishText(person) {
  const roleLine =
    person?.personType === 'teacher'
      ? `${person.name} (शिक्षक/शिक्षिका)`
      : `${person?.name || ''} (कक्षा ${person?.className || '-'})`;

  return (
    `🎂 जन्मदिन की हार्दिक शुभकामनाएँ!\n` +
    `प्रिय ${roleLine},\n` +
    `माँ गायत्री विद्या मन्दिर स्कूल की तरफ से आपको जन्मदिन की ढेर सारी शुभकामनाएँ! ` +
    `ईश्वर आपको उत्तम स्वास्थ्य, उज्जवल भविष्य और सफलता प्रदान करें।`
  );
}

function normalizeIndianMobile(mobile) {
  const clean = String(mobile || '').replace(/\D/g, '');
  if (!clean) return '';
  if (clean.length === 10) return `91${clean}`;
  return clean;
}

export function sendWhatsAppWish(mobile, message) {
  const phone = normalizeIndianMobile(mobile);
  if (!phone) {
    alert('मोबाइल नंबर उपलब्ध नहीं है');
    return;
  }
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
}

export function sendSMSWish(mobile, message) {
  const phone = normalizeIndianMobile(mobile);
  if (!phone) {
    alert('मोबाइल नंबर उपलब्ध नहीं है');
    return;
  }
  window.open(`sms:+${phone}?body=${encodeURIComponent(message)}`, '_blank');
}



export async function sendBirthdayToDashboard({
  apiBase,
  audience, // 'Parents' | 'Teachers' | 'All'
  person,
  message,
  onSuccess,
}) {
  try {
    const nowIST = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
    const res = await fetch(`${apiBase}/api/notices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `🎂 जन्मदिन की शुभकामनाएँ — ${person?.name || ''}`,
        message,
        audience,
        category: 'birthday',
        date: nowIST.toISOString().slice(0, 10),
        createdAt: new Date().toISOString(),
      }),
    });
    const json = await res.json();
    if (json?.success) {
      alert(
        audience === 'Parents'
          ? '✅ बधाई Parent Dashboard पर भेज दी गई!'
          : audience === 'Teachers'
            ? '✅ बधाई Teacher Dashboard पर भेज दी गई!'
            : '✅ बधाई Dashboard पर भेज दी गई!'
      );
      onSuccess?.();
    } else {
      alert('❌ भेजने में समस्या आई');
    }
  } catch (err) {
    alert('❌ सर्वर से कनेक्ट नहीं हो सका');
  }
}