import React, { useState, useEffect, useMemo } from 'react';

export default function Documents({ apiBase, user ,hideTC, hideAdmitCard, docmode }) {
  const [students, setStudents] = useState([]);
  const [mode, setMode] = useState('bulk'); // 'single' | 'bulk'
  const [selectedClass, setSelectedClass] = useState('All');
  const [selectedId, setSelectedId] = useState('');
  
  const role = String(user?.role || '').toLowerCase();
  const isPrincipal = role === 'principal';
  const isTeacher = role === 'teacher';

  const [docType, setDocType] = useState('marksheet'); // 'idcard' | 'marksheet' | 'tc' | 'admitcard'

  const isParentMarksheetOnly =
    mode === 'marksheetOnly' || (role === 'parent' && (hideTC || hideAdmitCard));
  const showTC =
    isPrincipal || (!isTeacher && !(hideTC || mode === 'noTC' || isParentMarksheetOnly));
  const showAdmitCard =
    isPrincipal || (!isTeacher && !(hideAdmitCard || isParentMarksheetOnly));

    useEffect(() => {
    if (isTeacher && (docType === 'tc' || docType === 'admitcard')) {
      setDocType('marksheet');
    }
  }, [isTeacher, docType]);

  const [form, setForm] = useState({
    name: '',
    className: '',
    scholarNo: '',
    fatherName: '',
    motherName: '',
    dob: '',
    dobWords: '',
    mobile: '',
    samagraId: '',
    penNo: '',
    apaarId: '',
    caste: '',
    medium: 'Hindi',
    attendance: '',
    photo: '',
    tcNo: '',
    tcDate: new Date().toISOString().slice(0, 10),
    admissionDate: '',
    leavingDate: new Date().toISOString().slice(0, 10),
    result: 'उत्तीर्ण (PASSED)',
    conduct: 'उत्तम',
    reason: 'अभिभावक के अनुरोध पर',
    receiverName: '',
    relation: 'पिता',
    promotedTo: '',
    issueDate: new Date().toISOString().slice(0, 10),
    examType: 'त्रैमासिक परीक्षा',
    examSession: '2026-27',
    rollNo: '',
    admitBg: '',
  });

  const [marks, setMarks] = useState([
    { subject: 'हिन्दी (Hindi)', annual: 0, half: 0, project: 0 },
    { subject: 'अंग्रेजी (English)', annual: 0, half: 0, project: 0 },
    { subject: 'गणित (Mathematics)', annual: 0, half: 0, project: 0 },
    { subject: 'पर्यावरण / विज्ञान (EVS / Science)', annual: 0, half: 0, project: 0 },
    { subject: 'सामाजिक विज्ञान (Social Science)', annual: 0, half: 0, project: 0 },
    { subject: 'संस्कृत / सा. ज्ञान (Sanskrit / GK)', annual: 0, half: 0, project: 0 },
  ]);

  const [admitSchedule, setAdmitSchedule] = useState([
    { date: '05/03/2027', day: 'शुक्रवार', time: '10:30 AM - 01:00 PM', subject: 'हिन्दी (Hindi)' },
    { date: '08/03/2027', day: 'सोमवार', time: '10:30 AM - 01:00 PM', subject: 'अंग्रेजी (English)' },
    { date: '10/03/2027', day: 'बुधवार', time: '10:30 AM - 01:00 PM', subject: 'गणित (Mathematics)' },
    { date: '12/03/2027', day: 'शुक्रवार', time: '10:30 AM - 01:00 PM', subject: 'पर्यावरण / विज्ञान (EVS / Science)' },
    { date: '15/03/2027', day: 'सोमवार', time: '10:30 AM - 01:00 PM', subject: 'सामाजिक विज्ञान (Social Science)' },
    { date: '17/03/2027', day: 'बुधवार', time: '10:30 AM - 01:00 PM', subject: 'संस्कृत / सा. ज्ञान (Sanskrit / GK)' },
  ]);

  useEffect(() => {
    fetch(`${apiBase}/api/students`)
      .then((r) => r.json())
      .then((j) => {
        if (j.success) {
          const list = j.data || [];
          setStudents(list);
          if (list.length > 0) {
            setSelectedClass(list[0].className || 'All');
          }
        }
      })
      .catch(() => {});
  }, [apiBase]);

  const classOptions = useMemo(() => {
    return Array.from(new Set(students.map((s) => s.className).filter(Boolean)));
  }, [students]);

  const classStudents = useMemo(() => {
    if (selectedClass === 'All') return students;
    return students.filter((s) => s.className === selectedClass);
  }, [students, selectedClass]);

  const handleSelectStudent = (id) => {
    setSelectedId(id);
    const s = students.find((x) => x._id === id);
    if (!s) return;
    setForm((prev) => ({
      ...prev,
      name: s.name || '',
      className: s.className || '',
      scholarNo: s.scholarNo || '',
      rollNo: s.scholarNo || '',
      fatherName: s.fatherName || '',
      motherName: s.motherName || '',
      dob: s.dob || '',
      mobile: s.mobile || '',
      samagraId: s.samagraId || '',
      penNo: s.penNo || '',
      apaarId: s.apaarId || '',
      caste: s.caste || '',
      medium: s.medium || 'Hindi',
      photo: s.photo || '',
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm((p) => ({ ...p, photo: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleAdmitBgChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm((p) => ({ ...p, admitBg: reader.result }));
    reader.readAsDataURL(file);
  };

  const updateMark = (idx, field, val) => {
    setMarks((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [field]: Number(val) || 0 } : m))
    );
  };

  const updateScheduleRow = (idx, field, val) => {
    setAdmitSchedule((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row))
    );
  };

  const addScheduleRow = () => {
    setAdmitSchedule((prev) => [
      ...prev,
      { date: '', day: '', time: '10:30 AM - 01:00 PM', subject: '' },
    ]);
  };

  const removeScheduleRow = (idx) => {
    setAdmitSchedule((prev) => prev.filter((_, i) => i !== idx));
  };

  const getGrade = (tot) => {
    if (tot >= 85) return 'A+';
    if (tot >= 75) return 'A';
    if (tot >= 63) return 'B';
    if (tot >= 43) return 'C';
    if (tot >= 33) return 'D';
    return 'F';
  };

  const grandTotal = marks.reduce((s, m) => s + m.annual + m.half + m.project, 0);
  const percentage = ((grandTotal / 600) * 100).toFixed(1);
  const overallGrade = getGrade(Number(percentage));

  const activeList = mode === 'bulk' ? classStudents : [{ ...form, _id: selectedId || 'single' }];

  const renderDocument = (stu, idx) => {
    const isLast = idx === activeList.length - 1;
    const pageBreakStyle = !isLast
      ? { pageBreakAfter: 'always', breakAfter: 'page', marginBottom: 28 }
      : {};

    // 1. ID CARD
    if (docType === 'idcard') {
      return (
        <div
          key={stu._id || idx}
          className="print-area"
          style={{ position: 'relative',width: 400,
            height: 550,
            margin: '0 auto 24px',
            backgroundImage: 'url(/idcard-bg.png)',
            backgroundSize: '100% 100%',
            backgroundRepeat: 'no-repeat',
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            fontFamily: 'Arial, sans-serif',
            fontWeight: 700,
            color: '#0F172A',
            breakInside: 'avoid',
            ...pageBreakStyle,
          }}
        >
          {stu.photo && (
            <img
              src={stu.photo}
              alt="Student"
              style={{
                position: 'absolute',
                top: 230,
                left: 34,
                width: 96,
                height: 118,
                objectFit: 'cover',
                borderRadius: 6,
              }}
            />
          )}
          <div style={{ position: 'absolute', top: 247, left: 192, fontSize: 15 }}>{stu.name}</div>
          <div style={{ position: 'absolute', top: 284, left: 186, fontSize: 15 }}>{stu.className}</div>
          <div style={{ position: 'absolute', top: 320, left: 222, fontSize: 15, color: '#b91c1c' }}>{stu.scholarNo}</div>
          <div style={{ position: 'absolute', top: 372, left: 140, fontSize: 15 }}>{stu.fatherName}</div>
          <div style={{ position: 'absolute', top: 410, left: 82, fontSize: 15 }}>{stu.dob}</div>
          <div style={{ position: 'absolute', top: 446, left: 98, fontSize: 15 }}>{stu.mobile}</div>
        </div>
      );
    }

    // 2. MARKSHEET (ऑटोमेटिक कोड से — बिना फोटो/बैकग्राउंड इमेज)
    if (docType === 'marksheet') {
      return (
        <div
          key={stu._id || idx}
          className="print-area"
          style={{
            width: 794,
            minHeight: 1050,
            margin: '0 auto 24px',
            padding: 24,
            background: '#FFFFFF',
            border: '3px solid #0F2942',
            outline: '2px solid #CA8A04',
            outlineOffset: -8,
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            fontFamily: 'Arial, sans-serif',
            color: '#0F172A',
            boxSizing: 'border-box',
            breakInside: 'avoid',
            ...pageBreakStyle,
          }}
        >
          {/* टॉप बार */}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, color: '#0F2942', marginBottom: 6 }}>
            <div>U-DISE Code: 23210503806</div>
            <div>सत्र (Session): {form.examSession || '2026 - 2027'}</div>
          </div>

          {/* स्कूल हेडर */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 8 }}>
            <img
              src="/school-logo.png"
              alt="Logo"
              onError={(e) => (e.currentTarget.style.display = 'none')}
              style={{ width: 64, height: 64, objectFit: 'contain' }}
            />
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ margin: 0, color: '#0F2942', fontWeight: 900, fontSize: 24 }}>माँ गायत्री विद्या मंदिर</h2>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#B45309', letterSpacing: 1 }}>
                MAA GAYATRI VIDHYA MANDIR
              </div>
              <div style={{ fontSize: 11.5, color: '#334155', marginTop: 2 }}>
                ग्राम पोस्ट कपेली, तहसील माकड़ोन, जिला उज्जैन (म.प्र.) | Kapeli, Tehsil Makdone, Dist. Ujjain (M.P.)
              </div>
            </div>
          </div>

          {/* बैनर */}
          <div
            style={{
              background: '#0F2942',
              color: '#FDE047',
              textAlign: 'center',
              padding: '8px 12px',
              borderRadius: 6,
              border: '2px solid #CA8A04',
              marginBottom: 10,
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 800 }}>
              वार्षिक परीक्षा परिणाम सह अंकसूची (सत्र: {form.examSession || '2026-27'})
            </div>
            <div style={{ fontSize: 11.5, color: '#FFFFFF', fontWeight: 700, letterSpacing: 0.5 }}>
              ANNUAL EXAMINATION RESULT & SCORE CARD (SESSION: {form.examSession || '2026-27'})
            </div>
          </div>

          {/* कक्षा बैज */}
          <div style={{ textAlign: 'center', marginBottom: 12 }}>
            <span
              style={{
                display: 'inline-block',
                border: '2px solid #0F2942',
                padding: '4px 28px',
                borderRadius: 6,
                fontWeight: 800,
                fontSize: 14,
                background: '#F8FAFC',
              }}
            >
              कक्षा / CLASS : {stu.className || '___________________'}
            </span>
          </div>

          {/* छात्र विवरण टेबल */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, marginBottom: 14 }}>
            <tbody>
              <tr>
                <td style={msLabel}>विद्यार्थी का नाम / Student Name</td>
                <td style={msVal}>{stu.name}</td>
                <td style={msLabel}>समग्र आईडी / Samagra ID</td>
                <td style={msVal}>{stu.samagraId}</td>
              </tr>
              <tr>
                <td style={msLabel}>पिता का नाम / Father&apos;s Name</td>
                <td style={msVal}>{stu.fatherName}</td>
                <td style={{ ...msLabel, color: '#b91c1c' }}>स्कॉलर नं. / Scholar No.</td>
                <td style={{ ...msVal, color: '#b91c1c', fontWeight: 800 }}>{stu.scholarNo}</td>
              </tr>
              <tr>
                <td style={msLabel}>माता का नाम / Mother&apos;s Name</td>
                <td style={msVal}>{stu.motherName}</td>
                <td style={msLabel}>जन्म तिथि / DOB</td>
                <td style={msVal}>{stu.dob}</td>
              </tr>
              <tr>
                <td style={msLabel}>माध्यम / Medium</td>
                <td style={msVal}>{stu.medium || 'Hindi'}</td>
                <td style={msLabel}>उपस्थिति / Attendance</td>
                <td style={msVal}>{form.attendance}</td>
              </tr>
            </tbody>
          </table>

          {/* विषयवार अंक टेबल */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, marginBottom: 14 }}>
            <thead>
              <tr style={{ background: '#0F2942', color: '#FFFFFF' }}>
                <th style={msTh}>क्र. S.No.</th>
                <th style={{ ...msTh, textAlign: 'left' }}>विषय (Subject)</th>
                <th style={msTh}>पूर्णांक (M.M. 100)</th>
                <th style={msTh}>वार्षिक (M.M. 60)</th>
                <th style={msTh}>अर्धवार्षिक (M.M. 20)</th>
                <th style={msTh}>प्रोजेक्ट (M.M. 20)</th>
                <th style={msTh}>कुल प्राप्तांक (Total)</th>
                <th style={msTh}>ग्रेड (Grade)</th>
              </tr>
            </thead>
            <tbody>
              {marks.map((m, i) => {
                const tot = m.annual + m.half + m.project;
                return (
                  <tr key={i}>
                    <td style={msTdCenter}>{i + 1}.</td>
                    <td style={{ ...msTd, fontWeight: 700 }}>{m.subject}</td>
                    <td style={msTdCenter}>100</td>
                    <td style={msTdCenter}>{m.annual}</td>
                    <td style={msTdCenter}>{m.half}</td>
                    <td style={msTdCenter}>{m.project}</td>
                    <td style={{ ...msTdCenter, fontWeight: 800, color: '#b91c1c' }}>{tot}</td>
                    <td style={{ ...msTdCenter, fontWeight: 800 }}>{getGrade(tot)}</td>
                  </tr>
                );
              })}
              <tr style={{ background: '#FEF9C3', fontWeight: 800 }}>
                <td style={msTdCenter}></td>
                <td style={{ ...msTd, textAlign: 'right' }}>महायोग / GRAND TOTAL :</td>
                <td style={msTdCenter}>600</td>
                <td style={msTdCenter}></td>
                <td style={msTdCenter}></td>
                <td style={msTdCenter}></td>
                <td style={{ ...msTdCenter, color: '#b91c1c' }}>{grandTotal}</td>
                <td style={msTdCenter}>{overallGrade}</td>
              </tr>
            </tbody>
          </table>

          {/* परिणाम व ग्रेडिंग स्केल */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
            <div style={{ flex: 1.3, border: '1.5px solid #0F2942', borderRadius: 6, padding: 10, fontSize: 12, lineHeight: 1.7 }}>
              <div><strong>परीक्षा परिणाम (Result) :</strong> {form.result || 'उत्तीर्ण (PASSED) / पूरक (SUPPLEMENTARY) / अनुत्तीर्ण (FAILED)'}</div>
              <div><strong>कुल प्रतिशत (Percentage) :</strong> <span style={{ color: '#b91c1c', fontWeight: 800 }}>{percentage} %</span></div>
              <div><strong>समग्र ग्रेड (Overall Grade) :</strong> <span style={{ fontWeight: 800 }}>{overallGrade}</span></div>
            </div>
            <div style={{ flex: 1, border: '1.5px solid #0F2942', borderRadius: 6, padding: 10, fontSize: 11.5, lineHeight: 1.55 }}>
              <div style={{ textAlign: 'center', fontWeight: 800, color: '#0F2942', marginBottom: 4 }}>Grading Scale</div>
              <div>A+ : 85% से अधिक &nbsp;|&nbsp; A : 75% से 85%</div>
              <div>B : 63% से 74% &nbsp;|&nbsp; C : 43% से 62%</div>
              <div>D : 33% से 42% &nbsp;|&nbsp; F : 33% से कम - अनुत्तीर्ण</div>
            </div>
          </div>

          {/* उत्तीर्ण मापदंड */}
          <div style={{ border: '1px solid #94A3B8', background: '#F8FAFC', borderRadius: 6, padding: 8, fontSize: 11.5, marginBottom: 12 }}>
            <strong>उत्तीर्ण होने के मापदंड :</strong> वार्षिक परीक्षा परिणाम में न्यूनतम 20 अंक, प्रोजेक्ट कार्य में न्यूनतम 7 अंक, तथा लिखित परीक्षा (वार्षिक + अर्धवार्षिक) में न्यूनतम 27 अंक आवश्यक हैं।
          </div>

          {/* कक्षोन्नति */}
          <div style={{ border: '1.5px solid #0F2942', borderRadius: 6, padding: '8px 12px', fontSize: 12.5, fontWeight: 700, marginBottom: 48 }}>
            कक्षोन्नति (Promotion) : विद्यार्थी को अगली कक्षा <strong>{form.promotedTo || '____________'}</strong> में कक्षोन्नत किया गया।
            &nbsp;&nbsp;&nbsp; दिनांक : <strong>{form.issueDate}</strong>
          </div>

          {/* हस्ताक्षर */}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 800, paddingTop: 12 }}>
            <div style={{ borderTop: '1.5px solid #0F2942', paddingTop: 6, width: 240, textAlign: 'center' }}>
              हस्ताक्षर कक्षाध्यापक<br />(Class Teacher&apos;s Signature)
            </div>
            <div style={{ borderTop: '1.5px solid #0F2942', paddingTop: 6, width: 240, textAlign: 'center' }}>
              हस्ताक्षर प्राचार्य एवं सील<br />(Principal&apos;s Signature &amp; Seal)
            </div>
          </div>
        </div>
      );
    }

    // 3. TC (ऑटोमेटिक कोड से — बिना फोटो/बैकग्राउंड इमेज)
    if (docType === 'tc') {
      return (
        <div
          key={stu._id || idx}
          className="print-area"
          style={{
            width: 794,
            minHeight: 1050,
            margin: '0 auto 24px',
            padding: 22,
            background: '#FFFFFF',
            border: '3px solid #0F2942',
            outline: '2px solid #CA8A04',
            outlineOffset: -8,
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            fontFamily: 'Arial, sans-serif',
            color: '#0F172A',
            boxSizing: 'border-box',
            breakInside: 'avoid',
            ...pageBreakStyle,
          }}
        >
          {/* स्कूल हेडर */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 6 }}>
            <img
              src="/school-logo.png"
              alt="Logo"
              onError={(e) => (e.currentTarget.style.display = 'none')}
              style={{ width: 56, height: 56, objectFit: 'contain' }}
            />
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ margin: 0, color: '#0F2942', fontWeight: 900, fontSize: 22 }}>
                माँ गायत्री विद्या मंदिर / MAA GAYATRI VIDHYA MANDIR
              </h2>
              <div style={{ fontSize: 11, color: '#334155', marginTop: 2 }}>
                कपेली, तहसील माकड़ोन, जिला उज्जैन (म.प्र.) | Kapeli, Tehsil Makdone, Dist. Ujjain (M.P.) | U-DISE: 23210503806
              </div>
            </div>
          </div>

          <div
            style={{
              background: '#0F2942',
              color: '#FDE047',
              textAlign: 'center',
              padding: '6px 12px',
              borderRadius: 6,
              fontWeight: 800,
              fontSize: 14,
              marginBottom: 10,
            }}
          >
            स्थानांतरण प्रमाण पत्र (Transfer Certificate)
          </div>

          {/* ऊपर के क्रमांक व IDs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 18px', fontSize: 12, fontWeight: 700, marginBottom: 10 }}>
            <div>सरल क्रमांक / टी.सी. क्रमांक (Sr. No. / T.C. No.): <span style={{ color: '#b91c1c' }}>{form.tcNo}</span></div>
            <div>दिनांक (Date): {form.tcDate}</div>
            <div>स्कॉलर क्रमांक (Scholar No.): <span style={{ color: '#b91c1c' }}>{stu.scholarNo}</span></div>
            <div>समग्र आईडी (Samagra ID): {stu.samagraId}</div>
            <div>पैन नंबर (PEN No.): {stu.penNo || form.penNo}</div>
            <div>अपार आईडी (APAAR ID): {stu.apaarId || form.apaarId}</div>
          </div>

          {/* 1 से 11 तक विवरण */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, marginBottom: 10 }}>
            <tbody>
              <tr><td style={tcLbl}>1. छात्र / छात्रा का नाम (Student Name):</td><td style={tcVal}><strong>{stu.name}</strong></td></tr>
              <tr><td style={tcLbl}>2. माता का नाम (Mother&apos;s Name):</td><td style={tcVal}>{stu.motherName}</td></tr>
              <tr><td style={tcLbl}>3. पिता का नाम (Father&apos;s Name):</td><td style={tcVal}>{stu.fatherName}</td></tr>
              <tr>
                <td style={tcLbl}>4. जन्म तिथि अंकों में (DOB in Figures):</td>
                <td style={tcVal}>{stu.dob} &nbsp;&nbsp; <strong>(शब्दों में / In Words):</strong> {form.dobWords}</td>
              </tr>
              <tr><td style={tcLbl}>5. जाति / श्रेणी (Caste / Category):</td><td style={tcVal}>{stu.caste || form.caste}</td></tr>
              <tr><td style={tcLbl}>6. पिछली कक्षा जिसमें अध्ययनरत था (Last Class Studied):</td><td style={tcVal}>{stu.className}</td></tr>
              <tr><td style={tcLbl}>7. विद्यालय में प्रवेश तिथि (Date of Admission):</td><td style={tcVal}>{form.admissionDate}</td></tr>
              <tr><td style={tcLbl}>8. विद्यालय छोड़ने की तिथि (Date of Leaving):</td><td style={tcVal}>{form.leavingDate}</td></tr>
              <tr><td style={tcLbl}>9. परीक्षा परिणाम - उत्तीर्ण / अनुत्तीर्ण (Result):</td><td style={tcVal}>{form.result}</td></tr>
              <tr><td style={tcLbl}>10. आचरण (Conduct / Character):</td><td style={tcVal}>{form.conduct}</td></tr>
              <tr><td style={tcLbl}>11. टी.सी. जारी करने का कारण (Reason for Leaving):</td><td style={tcVal}>{form.reason}</td></tr>
            </tbody>
          </table>

          {/* प्रमाण पत्र पंक्ति */}
          <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: 6, padding: 8, textAlign: 'center', fontSize: 11.5, fontWeight: 700, marginBottom: 34 }}>
            प्रमाणित किया जाता है कि छात्र/छात्रा का विद्यालय में रिकॉर्ड एवं आचरण संतोषजनक रहा है।<br />
            <span style={{ color: '#475569' }}>(Certified that the student&apos;s record and conduct in school have been satisfactory.)</span>
          </div>

          {/* हस्ताक्षर */}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800, marginBottom: 14 }}>
            <div style={{ borderTop: '1px solid #0F2942', paddingTop: 4, width: 210, textAlign: 'center' }}>कक्षा शिक्षक हस्ताक्षर (Class Teacher Sign)</div>
            <div style={{ borderTop: '1px solid #0F2942', paddingTop: 4, width: 210, textAlign: 'center' }}>लिपिक हस्ताक्षर (Clerk Sign)</div>
            <div style={{ borderTop: '1px solid #0F2942', paddingTop: 4, width: 230, textAlign: 'center' }}>प्रधानाचार्य हस्ताक्षर व मोहर (Principal Sign &amp; Seal)</div>
          </div>

          {/* कट लाइन */}
          <div style={{ borderTop: '2px dashed #475569', textAlign: 'center', fontSize: 11, fontWeight: 700, color: '#475569', padding: '6px 0', marginBottom: 8 }}>
            ✂ कैंची कट लाइन / यहाँ से फाड़ें (Cut Here)
          </div>

          {/* प्राप्ति रसीद (पावती) */}
          <div style={{ border: '1.5px solid #0F2942', borderRadius: 6, padding: 12, fontSize: 12, lineHeight: 1.9 }}>
            <div style={{ textAlign: 'center', fontWeight: 800, color: '#0F2942', marginBottom: 6 }}>
              प्राप्ति रसीद (टी.सी. पावती / Acknowledgement)
            </div>
            <div>
              मुझे छात्र/छात्रा (I have received T.C. of Student) <strong>{stu.name}</strong> &nbsp;
              कक्षा (Class) <strong>{stu.className}</strong> का स्थानांतरण प्रमाण पत्र
            </div>
            <div>
              टी.सी. क्रमांक (T.C. No.) <strong>{form.tcNo || '________'}</strong> &nbsp;&nbsp;
              दिनांक (Date) <strong>{form.tcDate}</strong> प्राप्त हुआ।
            </div>
            <div>
              प्राप्तकर्ता का नाम (Receiver&apos;s Name): <strong>{form.receiverName || stu.fatherName}</strong> &nbsp;&nbsp;
              छात्र से संबंध (Relation): <strong>{form.relation}</strong> &nbsp;&nbsp;
              दिनांक (Date): <strong>{form.tcDate}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, fontWeight: 800, fontSize: 11.5 }}>
              <div style={{ borderTop: '1px solid #0F2942', paddingTop: 4, width: 280, textAlign: 'center' }}>
                प्राप्तकर्ता / पालक (अभिभावक) के हस्ताक्षर (Parent/Guardian Signature)
              </div>
              <div style={{ borderTop: '1px solid #0F2942', paddingTop: 4, width: 280, textAlign: 'center' }}>
                हस्ताक्षर प्राप्ति प्रदाता (कार्यालय प्रभारी) (Office In-charge Signature)
              </div>
            </div>
          </div>
        </div>
      );
    }

    // 4. ADMIT CARD (प्रवेश पत्र)
    return (
      <div
        key={stu._id || idx}
        className="print-area"
        style={{
          width: 794,
          minHeight: 540,
          margin: '0 auto 24px',
          padding: 28,
          background: form.admitBg ? `url(${form.admitBg}) center/100% 100% no-repeat` : '#FFFFFF',
          border: '3px solid #0F2942',
          borderRadius: 10,
          boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          fontFamily: 'Arial, sans-serif',
          color: '#0F172A',
          boxSizing: 'border-box',
          breakInside: 'avoid',
          ...pageBreakStyle,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, borderBottom: '2px solid #0F2942', paddingBottom: 10, marginBottom: 14 }}>
          <img
            src="/school-logo.png"
            alt="Logo"
            onError={(e) => (e.currentTarget.style.display = 'none')}
            style={{ width: 64, height: 64, objectFit: 'contain' }}
          />
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ margin: 0, color: '#0F2942', fontWeight: 900, fontSize: 22 }}>माँ गायत्री विद्या मन्दिर</h2>
            <div style={{ fontSize: 12, color: '#334155', marginTop: 2 }}>
              ग्राम पोस्ट कपेली, तहसील माकड़न, जिला उज्जैन (म.प्र.) | U-DISE: 23210503806
            </div>
            <div style={{ marginTop: 6, fontSize: 15, fontWeight: 800, color: '#b91c1c' }}>
              प्रवेश पत्र (ADMIT CARD) — {form.examType} ({form.examSession})
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 14, marginBottom: 14 }}>
          <div
            style={{
              flex: 1,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 8,
              fontSize: 14,
              background: 'rgba(248, 250, 252, 0.92)',
              padding: 12,
              borderRadius: 6,
              border: '1px solid #94A3B8',
            }}
          >
            <div><strong>छात्र का नाम:</strong> {stu.name}</div>
            <div><strong>रोल / स्कॉलर नं.:</strong> <span style={{ color: '#b91c1c', fontWeight: 700 }}>{mode === 'single' ? (form.rollNo || stu.scholarNo) : (stu.scholarNo || idx + 1)}</span></div>
            <div><strong>पिता का नाम:</strong> {stu.fatherName}</div>
            <div><strong>कक्षा:</strong> <span style={{ fontWeight: 800 }}>{stu.className}</span> ({stu.medium || 'Hindi'})</div>
            <div><strong>माता का नाम:</strong> {stu.motherName}</div>
            <div><strong>जन्म तिथि:</strong> {stu.dob}</div>
            <div><strong>समग्र ID:</strong> {stu.samagraId}</div>
            <div><strong>मोबाइल नं.:</strong> {stu.mobile}</div>
          </div>

          <div
            style={{
              width: 96,
              height: 118,
              border: '2px solid #0F2942',
              borderRadius: 6,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#F8FAFC',
              fontSize: 11,
              color: '#64748B',
            }}
          >
            {stu.photo ? (
              <img src={stu.photo} alt="Student" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              'फोटो चिपकाएँ'
            )}
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, background: 'rgba(255,255,255,0.94)' }}>
          <thead>
            <tr style={{ background: '#0F2942', color: '#FFFFFF' }}>
              <th style={{ padding: 8, border: '1px solid #0F2942' }}>क्र.</th>
              <th style={{ padding: 8, border: '1px solid #0F2942' }}>दिनांक (Date)</th>
              <th style={{ padding: 8, border: '1px solid #0F2942' }}>वार (Day)</th>
              <th style={{ padding: 8, border: '1px solid #0F2942' }}>समय (Time)</th>
              <th style={{ padding: 8, border: '1px solid #0F2942' }}>विषय (Subject)</th>
              <th style={{ padding: 8, border: '1px solid #0F2942' }}>पर्यवेक्षक हस्ता.</th>
            </tr>
          </thead>
          <tbody>
            {admitSchedule.map((row, rIdx) => (
              <tr key={rIdx}>
                <td style={{ padding: 7, border: '1px solid #475569', textAlign: 'center' }}>{rIdx + 1}</td>
                <td style={{ padding: 7, border: '1px solid #475569', textAlign: 'center', fontWeight: 700 }}>{row.date}</td>
                <td style={{ padding: 7, border: '1px solid #475569', textAlign: 'center' }}>{row.day}</td>
                <td style={{ padding: 7, border: '1px solid #475569', textAlign: 'center' }}>{row.time}</td>
                <td style={{ padding: 7, border: '1px solid #475569', fontWeight: 700 }}>{row.subject}</td>
                <td style={{ padding: 7, border: '1px solid #475569' }}></td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ marginTop: 12, fontSize: 12, lineHeight: 1.6 }}>
          <strong>निर्देश:</strong> 1. परीक्षा कक्ष में प्रवेश पत्र लाना अनिवार्य है। 2. परीक्षा शुरू होने से 15 मिनट पहले उपस्थित हों। 3. अपना पेन, पेंसिल व स्केल साथ लाएँ।
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 42, fontSize: 13, fontWeight: 700 }}>
          <div>कक्षा शिक्षक हस्ताक्षर</div>
          <div>परीक्षा प्रभारी</div>
          <div>प्रधानाध्यापक हस्ताक्षर व मुहर</div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ padding: 16, background: '#F8FAFC', minHeight: '100vh' }}>
      <style>{`
        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          html, body, #root {
            height: auto !important;
            min-height: auto !important;
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .no-print, nav, aside, header, footer {
            display: none !important;
          }
          .print-container {
            width: 100% !important;
            overflow: visible !important;
          }
          .print-area {
            display: block !important;
            position: relative !important;
            box-shadow: none !important;
            outline: none !important;
            margin: 0 auto !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }
      `}</style>

      <div
        className="no-print"
        style={{
          background: '#FFFFFF',
          padding: 16,
          borderRadius: 12,
          border: '1px solid #D8E2F0',
          marginBottom: 16,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          alignItems: 'center',
        }}
      >
        <button
          onClick={() => setMode('bulk')}
          style={{ ...tabBtn(mode === 'bulk'), background: mode === 'bulk' ? '#7c3aed' : '#E2E8F0', color: mode === 'bulk' ? '#fff' : '#0F172A' }}
        >
          📚 पूरी कक्षा एक साथ
        </button>
        <button onClick={() => setMode('single')} style={tabBtn(mode === 'single')}>
          👤 एक छात्र
        </button>

        {mode === 'bulk' ? (
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            style={{ ...inp, fontWeight: 700, borderColor: '#7c3aed' }}
          >
            <option value="All">सभी कक्षाएँ ({students.length} छात्र)</option>
            {classOptions.map((c) => {
              const cnt = students.filter((s) => s.className === c).length;
              return (
                <option key={c} value={c}>
                  कक्षा {c} ({cnt} छात्र)
                </option>
              );
            })}
          </select>
        ) : (
          <select value={selectedId} onChange={(e) => handleSelectStudent(e.target.value)} style={inp}>
            <option value="">-- छात्र चुनें (डेटा ऑटो-फिल) --</option>
            {students.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.className}) {s.scholarNo ? `- ${s.scholarNo}` : ''}
              </option>
            ))}
          </select>
        )}

       <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
  <button type="button" onClick={() => setDocType('marksheet')} style={tabBtn(docType === 'marksheet')}>
    📄 मार्कशीट
  </button>

  {showTC && (
    <button type="button" onClick={() => setDocType('tc')} style={tabBtn(docType === 'tc')}>
      TC
    </button>
  )}

  {showAdmitCard && (
    <button type="button" onClick={() => setDocType('admitcard')} style={tabBtn(docType === 'admitcard')}>
      Admit Card
    </button>
  )}

  <button type="button" onClick={() => setDocType('idcard')} style={tabBtn(docType === 'idcard')}>
    🪪 आईडी कार्ड
  </button>
</div>

        <button
          onClick={() => window.print()}
          style={{ ...tabBtn(false), background: '#0f766e', color: '#fff', marginLeft: 'auto' }}
        >
          🖨️ {mode === 'bulk' ? `पूरी क्लास (${activeList.length}) की PDF डाउनलोड करें` : 'प्रिंट / PDF सेव करें'}
        </button>
      </div>

      <div
        className="no-print"
        style={{
          background: '#FFFFFF',
          padding: 16,
          borderRadius: 12,
          border: '1px solid #D8E2F0',
          marginBottom: 20,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 10,
        }}
      >
        {mode === 'single' && (
          <>
            <input placeholder="छात्र का नाम" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inp} />
            <input placeholder="कक्षा" value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} style={inp} />
            <input placeholder="स्कॉलर नं." value={form.scholarNo} onChange={(e) => setForm({ ...form, scholarNo: e.target.value })} style={inp} />
            <input placeholder="पिता का नाम" value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} style={inp} />
            <input placeholder="माता का नाम" value={form.motherName} onChange={(e) => setForm({ ...form, motherName: e.target.value })} style={inp} />
            <input placeholder="जन्म तिथि" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} style={inp} />
            <input placeholder="मोबाइल नं." value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} style={inp} />
            <input placeholder="समग्र ID" value={form.samagraId} onChange={(e) => setForm({ ...form, samagraId: e.target.value })} style={inp} />
            {docType === 'idcard' && (
              <label style={{ ...inp, cursor: 'pointer', background: '#EFF6FF', fontWeight: 600 }}>
                📷 छात्र फोटो बदलें
                <input type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: 'none' }} />
              </label>
            )}
          </>
        )}

        {docType === 'admitcard' && (
          <>
            <select value={form.examType} onChange={(e) => setForm({ ...form, examType: e.target.value })} style={{ ...inp, fontWeight: 700, borderColor: '#073B8C' }}>
              <option value="त्रैमासिक परीक्षा">त्रैमासिक परीक्षा (Quarterly)</option>
              <option value="अर्धवार्षिक परीक्षा">अर्धवार्षिक परीक्षा (Half-Yearly)</option>
              <option value="वार्षिक परीक्षा">वार्षिक परीक्षा (Annual)</option>
            </select>
            <input placeholder="सत्र (जैसे 2026-27)" value={form.examSession} onChange={(e) => setForm({ ...form, examSession: e.target.value })} style={inp} />
            {mode === 'single' && <input placeholder="रोल नं." value={form.rollNo} onChange={(e) => setForm({ ...form, rollNo: e.target.value })} style={inp} />}
            <label style={{ ...inp, cursor: 'pointer', background: '#FEF3C7', fontWeight: 600 }}>
              🖼️ प्रवेश पत्र बैकग्राउंड अपलोड
              <input type="file" accept="image/*" onChange={handleAdmitBgChange} style={{ display: 'none' }} />
            </label>
          </>
        )}

        {docType === 'tc' && (
          <>
            <input placeholder="टी.सी. क्रमांक" value={form.tcNo} onChange={(e) => setForm({ ...form, tcNo: e.target.value })} style={inp} />
            <input placeholder="जन्म तिथि (शब्दों में)" value={form.dobWords} onChange={(e) => setForm({ ...form, dobWords: e.target.value })} style={inp} />
            <input placeholder="PEN No." value={form.penNo} onChange={(e) => setForm({ ...form, penNo: e.target.value })} style={inp} />
            <input placeholder="APAAR ID" value={form.apaarId} onChange={(e) => setForm({ ...form, apaarId: e.target.value })} style={inp} />
            <input placeholder="प्रवेश तिथि" value={form.admissionDate} onChange={(e) => setForm({ ...form, admissionDate: e.target.value })} style={inp} />
            <input placeholder="छोड़ने की तिथि" value={form.leavingDate} onChange={(e) => setForm({ ...form, leavingDate: e.target.value })} style={inp} />
            <input placeholder="परिणाम" value={form.result} onChange={(e) => setForm({ ...form, result: e.target.value })} style={inp} />
            <input placeholder="आचरण" value={form.conduct} onChange={(e) => setForm({ ...form, conduct: e.target.value })} style={inp} />
            <input placeholder="टी.सी. कारण" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} style={inp} />
            <input placeholder="प्राप्तकर्ता का नाम" value={form.receiverName} onChange={(e) => setForm({ ...form, receiverName: e.target.value })} style={inp} />
          </>
        )}

        {docType === 'marksheet' && (
          <>
            <input placeholder="सत्र (जैसे 2026 - 2027)" value={form.examSession} onChange={(e) => setForm({ ...form, examSession: e.target.value })} style={inp} />
            <input placeholder="उपस्थिति (जैसे 180/200)" value={form.attendance} onChange={(e) => setForm({ ...form, attendance: e.target.value })} style={inp} />
            <input placeholder="परिणाम" value={form.result} onChange={(e) => setForm({ ...form, result: e.target.value })} style={inp} />
            <input placeholder="अगली कक्षा (कक्षोन्नति)" value={form.promotedTo} onChange={(e) => setForm({ ...form, promotedTo: e.target.value })} style={inp} />
            <input placeholder="दिनांक" value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} style={inp} />
          </>
        )}
      </div>

      {docType === 'marksheet' && (
        <div className="no-print" style={{ background: '#fff', padding: 14, borderRadius: 12, border: '1px solid #D8E2F0', marginBottom: 20, overflowX: 'auto' }}>
          <strong style={{ display: 'block', marginBottom: 8 }}>✏️ विषयवार अंक भरें / एडिट करें:</strong>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#F1F5F9' }}>
                <th style={th}>विषय</th>
                <th style={th}>वार्षिक (60)</th>
                <th style={th}>अर्धवार्षिक (20)</th>
                <th style={th}>प्रोजेक्ट (20)</th>
                <th style={th}>योग (100)</th>
                <th style={th}>ग्रेड</th>
              </tr>
            </thead>
            <tbody>
              {marks.map((m, i) => {
                const tot = m.annual + m.half + m.project;
                return (
                  <tr key={i}>
                    <td style={td}>{m.subject}</td>
                    <td style={td}><input type="number" max="60" min="0" value={m.annual} onChange={(e) => updateMark(i, 'annual', e.target.value)} style={numInp} /></td>
                    <td style={td}><input type="number" max="20" min="0" value={m.half} onChange={(e) => updateMark(i, 'half', e.target.value)} style={numInp} /></td>
                    <td style={td}><input type="number" max="20" min="0" value={m.project} onChange={(e) => updateMark(i, 'project', e.target.value)} style={numInp} /></td>
                    <td style={{ ...td, fontWeight: 700, color: '#b91c1c' }}>{tot}</td>
                    <td style={{ ...td, fontWeight: 700 }}>{getGrade(tot)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {docType === 'admitcard' && (
        <div className="no-print" style={{ background: '#fff', padding: 14, borderRadius: 12, border: '1px solid #D8E2F0', marginBottom: 20, overflowX: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <strong>✏️ प्रवेश पत्र टाइमटेबल एडिट करें ({form.examType} — {mode === 'bulk' ? `कक्षा ${selectedClass}` : `कक्षा ${form.className}`})</strong>
            <button type="button" onClick={addScheduleRow} style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: '#16a34a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
              + नया विषय जोड़ें
            </button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#F1F5F9' }}>
                <th style={th}>दिनांक (Date)</th>
                <th style={th}>वार (Day)</th>
                <th style={th}>समय (Time)</th>
                <th style={th}>विषय (Subject)</th>
                <th style={th}>हटाएँ</th>
              </tr>
            </thead>
            <tbody>
              {admitSchedule.map((row, i) => (
                <tr key={i}>
                  <td style={td}><input value={row.date} onChange={(e) => updateScheduleRow(i, 'date', e.target.value)} placeholder="DD/MM/YYYY" style={{ ...inp, width: 115 }} /></td>
                  <td style={td}><input value={row.day} onChange={(e) => updateScheduleRow(i, 'day', e.target.value)} placeholder="सोमवार" style={{ ...inp, width: 110 }} /></td>
                  <td style={td}><input value={row.time} onChange={(e) => updateScheduleRow(i, 'time', e.target.value)} placeholder="10:30 AM - 01:00 PM" style={{ ...inp, width: 155 }} /></td>
                  <td style={td}><input value={row.subject} onChange={(e) => updateScheduleRow(i, 'subject', e.target.value)} placeholder="विषय" style={{ ...inp, width: 190 }} /></td>
                  <td style={td}>
                    <button type="button" onClick={() => removeScheduleRow(i)} style={{ padding: '4px 8px', borderRadius: 6, border: 'none', background: '#dc2626', color: '#fff', cursor: 'pointer' }}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    <div className="print-container">
        {activeList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, background: '#fff', borderRadius: 12 }}>
            इस कक्षा में कोई छात्र नहीं मिला।
          </div>
        ) : (
          activeList.map((stu, idx) => renderDocument(stu, idx))
        )}
      </div>
    </div>
  );
}

const inp = { padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 13, background: '#fff' };
const numInp = { width: 60, padding: '4px 6px', borderRadius: 6, border: '1px solid #CBD5E1', textAlign: 'center' };
const th = { padding: 8, border: '1px solid #CBD5E1', textAlign: 'left' };
const td = { padding: 6, border: '1px solid #CBD5E1' };
const tabBtn = (active) => ({
  padding: '8px 14px',
  borderRadius: 8,
  border: 'none',
  fontWeight: 700,
  cursor: 'pointer',
  background: active ? '#073B8C' : '#E2E8F0',
  color: active ? '#fff' : '#0F172A',
});

// Marksheet table styles
const msLabel = { padding: '6px 10px', border: '1px solid #0F2942', background: '#F1F5F9', fontWeight: 700, width: '25%' };
const msVal = { padding: '6px 10px', border: '1px solid #0F2942', width: '25%' };
const msTh = { padding: '7px 6px', border: '1px solid #0F2942', textAlign: 'center', fontSize: 11.5 };
const msTd = { padding: '6px 8px', border: '1px solid #475569' };
const msTdCenter = { padding: '6px 6px', border: '1px solid #475569', textAlign: 'center' };

// TC table styles
const tcLbl = { padding: '5px 8px', border: '1px solid #CBD5E1', background: '#F8FAFC', fontWeight: 700, width: '44%' };
const tcVal = { padding: '5px 8px', border: '1px solid #CBD5E1', width: '56%' };