import React from 'react';
import { COLORS, inpLight, rolePill } from './appTheme';

export default function LoginScreen({
  lang,
  setLang,
  role,
  setRole,
  scholarNo,
  setScholarNo,
  mobile,
  setMobile,
  pin,
  setPin,
  loginError,
  handleLogin,
}) {
  const loginText = {
    hi: {
      school: 'माँ गायत्री विद्या मन्दिर',
      sub: 'कपेली, उज्जैन (म.प्र.)',
      tagline: 'उज्जवल कल के लिए आज सीखें',
      principal: '👑 प्रिंसिपल लॉगिन',
      teacher: '👩‍🏫 टीचर लॉगिन',
      parent: '👨‍👩‍👧 पैरेंट / स्टूडेंट लॉगिन',
      scholar: 'स्कॉलर नंबर',
      mobile: 'मोबाइल नंबर',
      pin: 'Principal PIN',
      pass: 'पासवर्ड',
      submit: 'लॉगिन करें',
    },
    en: {
      school: 'Maa Gayatri Vidhya Mandir',
      sub: 'Kapeli, Ujjain (M.P.)',
      tagline: 'Ujjwal Kal Ke Liye Aaj Seekhen',
      principal: '👑 Principal Login',
      teacher: '👩‍🏫 Teacher Login',
      parent: '👨‍👩‍👧 Parent / Student Login',
      scholar: 'Scholar No.',
      mobile: 'Mobile No.',
      pin: 'Principal PIN',
      pass: 'Password',
      submit: 'Login',
    },
  }[lang];

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundImage: `linear-gradient(rgba(7, 59, 140, 0.55), rgba(7, 59, 140, 0.72)), url('/school-building.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.96)',
          borderRadius: 24,
          padding: '24px 26px',
          width: '100%',
          maxWidth: 400,
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.3)',
          border: `2px solid ${COLORS.border}`,
          textAlign: 'center',
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginBottom: 4 }}>
          <button
            type="button"
            onClick={() => setLang('hi')}
            style={{
              padding: '4px 10px',
              borderRadius: 12,
              border: '1px solid #0B5ED7',
              background: lang === 'hi' ? '#0B5ED7' : '#FFFFFF',
              color: lang === 'hi' ? '#FFFFFF' : '#0B5ED7',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            हिंदी
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            style={{
              padding: '4px 10px',
              borderRadius: 12,
              border: '1px solid #0B5ED7',
              background: lang === 'en' ? '#0B5ED7' : '#FFFFFF',
              color: lang === 'en' ? '#FFFFFF' : '#0B5ED7',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            English
          </button>
        </div>

        <img
          src="/school-logo.png"
          alt="Logo"
          onError={(e) => (e.target.style.display = 'none')}
          style={{ width: 88, height: 88, objectFit: 'contain' }}
        />
        <h2 style={{ margin: '6px 0 2px', color: COLORS.navyTop, fontWeight: 900, fontSize: 22 }}>
          {loginText.school}
        </h2>
        <p style={{ margin: '0 0 6px', fontSize: 13, color: COLORS.textMuted, fontWeight: 600 }}>
          {loginText.sub}
        </p>

        <div
          style={{
            background: 'transparent',
            color: COLORS.navyTop,
            padding: '4px 0 12px',
            fontSize: 13,
            fontWeight: 800,
          }}
        >
          {loginText.tagline}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <button
            type="button"
            onClick={() => setRole('principal')}
            style={{ ...rolePill(role === 'principal', COLORS.navyMid), width: '72%', padding: '9px 12px' }}
          >
            {loginText.principal}
          </button>
          <button
            type="button"
            onClick={() => setRole('teacher')}
            style={{ ...rolePill(role === 'teacher', COLORS.green), width: '72%', padding: '9px 12px' }}
          >
            {loginText.teacher}
          </button>
          <button
            type="button"
            onClick={() => setRole('parent')}
            style={{ ...rolePill(role === 'parent', COLORS.purple), width: '72%', padding: '9px 12px' }}
          >
            {loginText.parent}
          </button>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {role === 'parent' && (
            <input
              required
              placeholder={loginText.scholar}
              value={scholarNo}
              onChange={(e) => setScholarNo(e.target.value)}
              style={inpLight}
            />
          )}
          {(role === 'teacher' || role === 'parent') && (
            <input
              required
              type="tel"
              placeholder={loginText.mobile}
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              style={inpLight}
            />
          )}
          {(role === 'principal' || role === 'teacher') && (
            <input
              required
              type="password"
              placeholder={role === 'principal' ? loginText.pin : loginText.pass}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              style={inpLight}
            />
          )}
          {loginError && <div style={{ color: COLORS.red, fontSize: 13, fontWeight: 600 }}>{loginError}</div>}
          <button
            type="submit"
            style={{
              width: '100%',
              padding: 12,
              borderRadius: 12,
              border: 'none',
              background: COLORS.navyTop,
              color: '#fff',
              fontWeight: 800,
              fontSize: 15,
              cursor: 'pointer',
            }}
          >
            {loginText.submit}
          </button>
        </form>
      </div>
    </div>
  );
}