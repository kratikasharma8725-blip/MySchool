import React, { useState, useEffect, useRef } from 'react';

const NCERT_SYLLABUS = {
  '1st': {
    'हिन्दी (रिमझिम / सारंगी)': ['झूला', 'आम की कहानी', 'आम की टोकरी', 'पत्ते ही पत्ते', 'पकौड़ी', 'छुक-छुक गाड़ी', 'रसोईघर', 'चूहों! म्याऊँ सो रही है', 'बंदर और गिलहरी', 'पगड़ी', 'पतंग', 'गेंद-बल्ला', 'बंदर गया खेत में भाग', 'एक बुढ़िया', 'मैं भी...', 'लालू और पीलू'],
    'English (Marigold / Mridang)': ['A Happy Child', 'Three Little Pigs', 'After a Bath', 'The Bubble, the Straw and the Shoe', 'One Little Kitten', 'Lalu and Peelu', 'Once I Saw a Little Bird', 'Mittu and the Yellow Mango', 'Merry-Go-Round', 'Circle'],
    'गणित (Math-Magic / Joyful Maths)': ['आकृतियाँ और स्थान', 'एक से नौ तक की संख्याएँ', 'जोड़', 'घटाव', 'दस से बीस तक की संख्याएँ', 'समय', 'माप', '21 से 50 तक संख्याएँ', 'आँकड़ों का उपयोग', 'पैटर्न', 'मुद्रा'],
  },
  '2nd': {
    'हिन्दी (रिमझिम / सारंगी)': ['ऊँट चला', 'भालू ने खेली फुटबॉल', 'म्याऊँ, म्याऊँ!!', 'अधिक बलवान कौन?', 'दोस्त की मदद', 'बहुत हुआ', 'मेरी किताब', 'तितली और कली', 'बुलबुल', 'मीठी सारंगी', 'टेसू राजा बीच बाजार', 'बस के नीचे बाघ'],
    'English (Marigold / Mridang)': ['First Day at School', 'Haldi’s Adventure', 'I am Lucky!', 'I Want', 'A Smile', 'The Wind and the Sun', 'Rain', 'Storm in the Garden', 'Zoo Manners', 'Funny Bunny'],
    'गणित (Math-Magic / Joyful Maths)': ['क्या है लंबा, क्या है गोल?', 'गिनो मगर समूह में', 'तुम कितना वजन उठा सकते हो?', 'दस-दस में गिनो', 'पैटर्न', 'पैरों के निशान', 'जग और मग', 'करो मजे दस के साथ', 'मजेदार दिन', 'अंक जोड़ो', 'रेखाएँ ही रेखाएँ', 'लेना और देना'],
  },
  '3rd': {
    'हिन्दी (रिमझिम / वीणा)': ['कक्कू', 'शेखीबाज मक्खी', 'चाँद वाली अम्मा', 'मन करता है', 'बहादुर बित्तो', 'हमसे सब कहते', 'टिपटिपवा', 'बंदर बाँट', 'अक्ल बड़ी या भैंस', 'मीरा बहन और बाघ'],
    'English (Marigold / Santoor)': ['Good Morning', 'The Magic Garden', 'Bird Talk', 'Nina and the Baby Sparrows', 'Little by Little', 'The Enormous Turnip', 'Sea Song', 'The Balloon Man'],
    'गणित (Math-Magic)': ['देखें किधर से', 'संख्याओं की उछल-कूद', 'कुछ लेना कुछ देना', 'क्या लंबा क्या छोटा', 'आकृतियों का कमाल', 'लेन-देन का खेल', 'समय-समय की बात', 'कौन किससे भारी?'],
    'पर्यावरण अध्ययन (EVS)': ['डाल-डाल पर ताल-ताल पर', 'पौधों की परी', 'पानी रे पानी', 'हमारा पहला स्कूल', 'छोटू का घर', 'खाना अपना-अपना', 'बादल आए, बारिश लाए'],
  },
  '4th': {
    'हिन्दी (रिमझिम)': ['मन के भोले-भाले बादल', 'जैसा सवाल वैसा जवाब', 'किरमिच की गेंद', 'पापा जब बच्चे थे', 'दोस्त की पोशाक', 'नाव बनाओ नाव बनाओ', 'दान का हिसाब', 'स्वतंत्रता की ओर'],
    'English (Marigold)': ['Wake Up!', 'Neha’s Alarm Clock', 'Noses', 'The Little Fir Tree', 'Run!', 'Alice in Wonderland', 'Helen Keller'],
    'गणित (Math-Magic)': ['ईंटों से बनी इमारत', 'लंबा और छोटा', 'भोपाल की सैर', 'टिक-टिक-टिक', 'दुनिया कुछ ऐसी दिखती है', 'कबाड़ीवाली', 'आधा और चौथाई'],
    'पर्यावरण अध्ययन (EVS)': ['चलो चलें स्कूल!', 'नंदू हाथी', 'अमृता की कहानी', 'अनीता की मधुमक्खियाँ', 'ओमना का सफर', 'नानी के घर तक'],
  },
  '5th': {
    'हिन्दी (रिमझिम)': ['राख की रस्सी', 'फसलों के त्योहार', 'खिलौनेवाला', 'नन्हा फनकार', 'जहाँ चाह वहाँ राह', 'चिट्ठी का सफर', 'एक माँ की बेबसी'],
    'English (Marigold)': ['Ice-cream Man', 'Wonderful Waste!', 'Teamwork', 'Flying Together', 'My Shadow', 'Robinson Crusoe', 'Rip Van Winkle'],
    'गणित (Math-Magic)': ['मछली उछली', 'आकृतियाँ और कोण', 'कितने वर्ग?', 'हिस्से और पूरे', 'गुणनखंड और गुणज', 'नक्शा', 'डिब्बे और स्केच'],
    'पर्यावरण अध्ययन (EVS)': ['कैसे पहचाना चींटी ने दोस्त को?', 'कहानी सपेरों की', 'चखने से पचने तक', 'बीज, बीज, बीज', 'पानी के प्रयोग'],
  },
  '6th': {
    'इतिहास (History - हमारे अतीत I)': ['क्या, कब, कहाँ और कैसे?', 'आखेट-खाद्य संग्रह से भोजन उत्पादन तक', 'आरंभिक नगर (हड़प्पा सभ्यता)', 'क्या बताती हैं हमें किताबें और कब्रें', 'राज्य, राजा और एक प्राचीन गणराज्य', 'नए प्रश्न नए विचार', 'राज्य से साम्राज्य (अशोक)', 'गाँव, शहर और व्यापार', 'नए साम्राज्य और राज्य'],
    'भूगोल (Geography)': ['सौरमंडल में पृथ्वी', 'ग्लोब: अक्षांश एवं देशांतर', 'पृथ्वी की गतियाँ', 'मानचित्र', 'पृथ्वी के प्रमुख परिमंडल', 'हमारा देश: भारत'],
    'नागरिक शास्त्र (Civics)': ['विविधता की समझ', 'सरकार क्या है?', 'पंचायती राज', 'गाँव का प्रशासन', 'नगर प्रशासन'],
    'विज्ञान (Science)': ['भोजन के घटक', 'वस्तुओं के समूह बनाना', 'पदार्थों का पृथक्करण', 'पौधों को जानिए', 'शरीर में गति', 'सजीव – विशेषताएँ एवं आवास', 'प्रकाश – छायाएँ एवं परावर्तन', 'विद्युत तथा परिपथ', 'चुंबकों द्वारा मनोरंजन'],
    'गणित (Mathematics)': ['अपनी संख्याओं की जानकारी', 'पूर्ण संख्याएँ', 'पूर्णांक', 'भिन्न', 'दशमलव', 'क्षेत्रमिति', 'बीजगणित', 'अनुपात और समानुपात'],
    'हिन्दी (वसंत भाग 1)': ['वह चिड़िया जो', 'बचपन', 'नादान दोस्त', 'चाँद से थोड़ी-सी गप्पें', 'साथी हाथ बढ़ाना', 'झाँसी की रानी'],
    'English (Honeysuckle)': ['Who Did Patrick’s Homework?', 'How the Dog Found Himself a New Master!', 'Taro’s Reward', 'Kalpana Chawla', 'Fair Play', 'The Banyan Tree'],
  },
  '7th': {
    'इतिहास (History - हमारे अतीत II)': ['हज़ार वर्षों के दौरान हुए परिवर्तनों की पड़ताल', 'राजा और उनके राज्य', 'दिल्ली: बारहवीं से पंद्रहवीं शताब्दी', 'मुग़ल: सोलहवीं से सत्रहवीं शताब्दी', 'जनजातियाँ, खानाबदोश और समुदाय', 'ईश्वर से अनुराग (भक्ति व सूफी)', 'क्षेत्रीय संस्कृतियों का निर्माण', 'अठारहवीं शताब्दी में नए राजनैतिक गठन'],
    'भूगोल (Geography)': ['पर्यावरण', 'हमारी पृथ्वी के अंदर', 'हमारी बदलती पृथ्वी', 'वायु', 'जल', 'मानव पर्यावरण', 'रेगिस्तान में जीवन'],
    'नागरिक शास्त्र (Civics)': ['समानता', 'स्वास्थ्य में सरकार की भूमिका', 'राज्य शासन कैसे काम करता है', 'लड़के और लड़कियों के रूप में बड़ा होना', 'औरतों ने बदली दुनिया', 'बाज़ार में एक कमीज़'],
    'विज्ञान (Science)': ['पादपों में पोषण', 'प्राणियों में पोषण', 'ऊष्मा', 'अम्ल, क्षारक और लवण', 'भौतिक एवं रासायनिक परिवर्तन', 'जीवों में श्वसन', 'गति एवं समय', 'विद्युत धारा और इसके प्रभाव', 'प्रकाश'],
    'गणित (Mathematics)': ['पूर्णांक', 'भिन्न एवं दशमलव', 'सरल समीकरण', 'रेखा एवं कोण', 'त्रिभुज और उसके गुण', 'परिमेय संख्याएँ', 'परिमाप और क्षेत्रफल', 'घातांक और घात'],
    'हिन्दी (वसंत भाग 2)': ['हम पंछी उन्मुक्त गगन के', 'हिमालय की बेटियाँ', 'कठपुतली', 'मिठाईवाला', 'शाम-एक किसान', 'रहीम के दोहे'],
    'English (Honeycomb)': ['Three Questions', 'A Gift of Chappals', 'Gopal and the Hilsa Fish', 'Quality', 'Expert Detectives', 'A Homage to our Brave Soldiers'],
  },
  '8th': {
    'इतिहास (History - हमारे अतीत III)': ['कैसे, कब और कहाँ', 'व्यापार से साम्राज्य तक', 'ग्रामीण क्षेत्र पर शासन चलाना', 'आदिवासी, दीकु और एक स्वर्ण युग', 'जब जनता बगावत करती है (1857)', 'राष्ट्र को शिक्षित करना', 'महिलाएँ, जाति एवं सुधार', 'राष्ट्रीय आंदोलन का संघटन (1870–1947)'],
    'भूगोल (Geography)': ['संसाधन', 'भूमि, मृदा, जल और वन्य जीवन', 'कृषि', 'उद्योग', 'मानव संसाधन'],
    'नागरिक शास्त्र (Civics)': ['भारतीय संविधान', 'धर्मनिरपेक्षता की समझ', 'संसद तथा कानूनों का निर्माण', 'न्यायपालिका', 'हाशियाकरण की समझ', 'कानून और सामाजिक न्याय'],
    'विज्ञान (Science)': ['फसल उत्पादन एवं प्रबंध', 'सूक्ष्मजीव: मित्र एवं शत्रु', 'कोयला और पेट्रोलियम', 'दहन और ज्वाला', 'पौधे एवं जंतुओं का संरक्षण', 'किशोरावस्था की ओर', 'बल तथा दाब', 'घर्षण', 'ध्वनि', 'प्रकाश'],
    'गणित (Mathematics)': ['परिमेय संख्याएँ', 'एक चर वाले रैखिक समीकरण', 'चतुर्भुजों को समझना', 'वर्ग और वर्गमूल', 'घन और घनमूल', 'बीजीय व्यंजक', 'क्षेत्रमिति', 'घातांक और घात'],
    'हिन्दी (वसंत भाग 3)': ['लाख की चूड़ियाँ', 'बस की यात्रा', 'दीवानों की हस्ती', 'भगवान के डाकिए', 'कबीर की साखियाँ', 'जहाँ पहिया है'],
    'English (Honeydew)': ['The Best Christmas Present in the World', 'The Tsunami', 'Glimpses of the Past', 'The Summit Within', 'A Short Monsoon Diary'],
  },
};

export default function StudentDashboard({ user, setActiveTab }) {
  const [subView, setSubView] = useState('dashboard'); // dashboard | ncert
  const [privacyBlur, setPrivacyBlur] = useState(false);

  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const [notices, setNotices] = useState([]);

  const [selectedClass, setSelectedClass] = useState(
    NCERT_SYLLABUS[user.className] ? user.className : '7th'
  );
  const [expandedSubject, setExpandedSubject] = useState('');

  useEffect(() => {
    const handleContextMenu = (e) => e.preventDefault();
    const handleKeyDown = (e) => {
      if (
        e.key === 'PrintScreen' ||
        (e.ctrlKey && ['p', 'P', 's', 'S', 'c', 'C'].includes(e.key))
      ) {
        e.preventDefault();
        setPrivacyBlur(true);
        navigator.clipboard?.writeText('स्क्रीनशॉट व कॉपी प्रतिबंधित है — MGVM ERP').catch(() => {});
        setTimeout(() => setPrivacyBlur(false), 1800);
      }
    };
    const onBlur = () => setPrivacyBlur(true);
    const onFocus = () => setPrivacyBlur(false);

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  useEffect(() => {
    fetch('http://localhost:5003/api/notices')
      .then((r) => r.json())
      .then((j) => {
        if (j.success && Array.isArray(j.data)) setNotices(j.data);
      })
      .catch(() => {});
  }, []);

  const prevDue = Number(user.previousDue) || 0;
  const currentYearFee = Number(user.totalFee) || 6000;
  const paidFee = Number(user.paidFee) || 0;
  const totalRemainingFee = Math.max(0, prevDue + currentYearFee - paidFee);

  const askAI = (rawQuery) => {
    const q = String(rawQuery || aiQuestion).trim();
    if (!q) return;
    const ql = q.toLowerCase();

    let reply = `${user.name} जी, आप फीस, पिछला बकाया, जमा फीस, स्कॉलर नंबर, कक्षा, या NCERT सिलेबस के बारे में पूछ सकते हैं।`;
    if (ql.includes('पिछला') || ql.includes('previous')) {
      reply = `आपका पिछला बकाया ₹${prevDue} है।`;
    } else if (ql.includes('जमा') || ql.includes('paid')) {
      reply = `अभी तक ₹${paidFee} फीस जमा हुई है।`;
    } else if (ql.includes('फीस') || ql.includes('fee') || ql.includes('बाकी') || ql.includes('due')) {
      reply = `पिछला बकाया ₹${prevDue}, इस साल की फीस ₹${currentYearFee}, जमा ₹${paidFee}, और कुल बाकी फीस ₹${totalRemainingFee} है।`;
    } else if (ql.includes('स्कॉलर') || ql.includes('scholar')) {
      reply = `आपका स्कॉलर नंबर ${user.scholarNo} है।`;
    } else if (ql.includes('कक्षा') || ql.includes('class')) {
      reply = `आप कक्षा ${user.className} में हैं।`;
    } else if (ql.includes('ncert') || ql.includes('सिलेबस') || ql.includes('इतिहास') || ql.includes('history')) {
      setSubView('ncert');
      reply = `कक्षा 1 से 8 तक का NCERT सिलेबस खोल दिया गया है।`;
    }

    setAiAnswer(reply);
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(reply);
      u.lang = 'hi-IN';
      window.speechSynthesis.speak(u);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है।');
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = 'hi-IN';
    rec.onresult = (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript || '';
      setAiQuestion(spoken);
      askAI(spoken);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const topPills = [
    { id: 'dashboard', label: '🏠 डैशबोर्ड', onClick: () => { setSubView('dashboard'); setActiveTab('dashboard'); }, active: subView === 'dashboard' },
    { id: 'diarytests', label: '📘 होमवर्क', onClick: () => setActiveTab('diarytests') },
    { id: 'diary', label: '📖 डिजिटल डायरी', onClick: () => setActiveTab('diarytests') },
    { id: 'documents', label: '📄 मार्कशीट', onClick: () => setActiveTab('documents') },
    { id: 'weeklytest', label: '📝 टेस्ट/वीडियो', onClick: () => setActiveTab('weeklytest') },
    { id: 'ncert', label: '📚 NCERT (1-8)', onClick: () => setSubView('ncert'), active: subView === 'ncert' },
  ];

  return (
    <div
      style={{
        userSelect: 'none',
        WebkitUserSelect: 'none',
        filter: privacyBlur ? 'blur(16px)' : 'none',
        transition: 'filter 0.2s ease',
        position: 'relative',
      }}
    >
      <style>{`@media print { .mgvm-student-wrap { display: none !important; } }`}</style>

      {/* Dynamic Watermark */}
      <div
        style={{
          pointerEvents: 'none',
          position: 'fixed',
          inset: 0,
          zIndex: 2,
          opacity: 0.04,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 56,
          alignItems: 'center',
          justifyItems: 'center',
          transform: 'rotate(-20deg)',
          fontSize: 16,
          fontWeight: 800,
          color: '#0f2942',
        }}
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i}>{user.name} • {user.scholarNo}</div>
        ))}
      </div>

      <div className="mgvm-student-wrap" style={{ position: 'relative', zIndex: 5, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Horizontal Pill Navigation */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
          {topPills.map((p) => (
            <button
              key={p.id}
              onClick={p.onClick}
              style={{
                padding: '9px 16px',
                borderRadius: 999,
                border: p.active ? 'none' : '1px solid #cbd5e1',
                background: p.active ? '#1d4ed8' : '#ffffff',
                color: p.active ? '#ffffff' : '#0f2942',
                fontWeight: 700,
                fontSize: 13,
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(15,23,42,0.06)',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        {subView === 'dashboard' && (
          <>
            {/* Student Profile + 4 Fee Cards */}
            <div
              style={{
                background: '#ffffff',
                border: '2px solid #1d4ed8',
                borderRadius: 18,
                padding: 18,
                boxShadow: '0 8px 22px rgba(29,78,216,0.08)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16, flexWrap: 'wrap' }}>
                <img
                  src={user.photo || '/school-logo.png'}
                  alt={user.name}
                  draggable={false}
                  style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', border: '2px solid #f59e0b', background: '#fff' }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 900, fontSize: 19, color: '#0f172a', textTransform: 'uppercase' }}>{user.name}</div>
                  <div style={{ fontSize: 13, color: '#334155', marginTop: 2 }}>
                    कक्षा: <strong>{user.className}</strong> | स्कॉलर नं.: <strong>{user.scholarNo}</strong>
                  </div>
                  <div style={{ fontSize: 13, color: '#475569' }}>
                    पिता: <strong>{user.fatherName || '-'}</strong>
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(130px, 1fr))', gap: 12 }}>
                <FeeBox title="पिछला बकाया" value={`₹${prevDue}`} bg="#fff7ed" border="#fdba74" color="#c2410c" />
                <FeeBox title="इस साल की फीस (2026-27)" value={`₹${currentYearFee}`} bg="#eff6ff" border="#93c5fd" color="#1d4ed8" />
                <FeeBox title="जमा फीस" value={`₹${paidFee}`} bg="#ecfdf5" border="#86efac" color="#15803d" />
                <FeeBox title="कुल बाकी फीस" value={`₹${totalRemainingFee}`} bg="#fef2f2" border="#fca5a5" color="#dc2626" />
              </div>
            </div>

            {/* Personal AI Assistant Box */}
            <div
              style={{
                background: 'linear-gradient(135deg, #172554 0%, #1e3a8a 100%)',
                borderRadius: 18,
                padding: 18,
                color: '#fff',
                boxShadow: '0 8px 20px rgba(23,37,84,0.22)',
              }}
            >
              <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>🤖</span>
                <span>माँ गायत्री पर्सनल AI असिस्टेंट</span>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); askAI(); }} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="पूछें: मेरी कुल बाकी फीस कितनी है?"
                  style={{
                    flex: 1,
                    minWidth: 180,
                    padding: '11px 14px',
                    borderRadius: 10,
                    border: '1px solid rgba(255,255,255,0.25)',
                    background: 'rgba(15,23,42,0.55)',
                    color: '#fff',
                    fontSize: 14,
                    outline: 'none',
                  }}
                />
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  title="बोलकर पूछें"
                  style={{
                    width: 44,
                    height: 42,
                    borderRadius: 10,
                    border: 'none',
                    background: listening ? '#ef4444' : '#334155',
                    color: '#fff',
                    fontSize: 18,
                    cursor: 'pointer',
                  }}
                >
                  🎤
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '11px 16px',
                    borderRadius: 10,
                    border: 'none',
                    background: '#0284c7',
                    color: '#fff',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  पूछें AI से
                </button>
              </form>

              {aiAnswer && (
                <div style={{ marginTop: 12, background: 'rgba(255,255,255,0.14)', padding: 12, borderRadius: 10, fontSize: 14 }}>
                  {aiAnswer}
                </div>
              )}
            </div>

            {/* Quick Action */}
            <div style={{ background: '#ffffff', borderRadius: 18, padding: 18, border: '1px solid #e2e8f0', boxShadow: '0 4px 14px rgba(15,23,42,0.05)' }}>
              <div style={{ fontWeight: 800, fontSize: 16, color: '#0f172a', marginBottom: 12 }}>⚡ क्विक एक्शन</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(130px, 1fr))', gap: 12 }}>
                <button
                  onClick={() => setActiveTab('documents')}
                  style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14, padding: '20px 12px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}
                >
                  <span style={{ fontSize: 32 }}>📄</span>
                  <span style={{ fontWeight: 800, fontSize: 16, color: '#0f172a' }}>मार्कशीट</span>
                </button>
                <button
                  onClick={() => setActiveTab('diarytests')}
                  style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14, padding: '20px 12px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}
                >
                  <span style={{ fontSize: 32 }}>📚</span>
                  <span style={{ fontWeight: 800, fontSize: 16, color: '#0f172a' }}>होमवर्क</span>
                </button>
              </div>
            </div>

            {/* Notice Board */}
            <div style={{ background: '#ffffff', borderRadius: 18, padding: 18, border: '1px solid #e2e8f0', boxShadow: '0 4px 14px rgba(15,23,42,0.05)' }}>
              <div style={{ fontWeight: 800, fontSize: 16, color: '#0f172a', marginBottom: 10 }}>📢 महत्वपूर्ण सूचना / नोटिस बोर्ड</div>
              {notices.length === 0 ? (
                <div style={{ color: '#475569', fontSize: 14 }}>अभी कोई सूचना नहीं है।</div>
              ) : (
                notices.slice(0, 4).map((n) => (
                  <div key={n._id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 10, marginBottom: 8 }}>
                    <strong style={{ color: '#0f2942' }}>{n.title}</strong>
                    <div style={{ fontSize: 13, color: '#334155', marginTop: 2 }}>{n.message}</div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {subView === 'ncert' && (
          <div style={{ background: '#ffffff', borderRadius: 18, padding: 18, border: '1px solid #e2e8f0' }}>
            <h3 style={{ marginTop: 0, color: '#0f2942' }}>📚 NCERT सिलेबस (कक्षा 1 से 8)</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              {Object.keys(NCERT_SYLLABUS).map((cls) => (
                <button
                  key={cls}
                  onClick={() => { setSelectedClass(cls); setExpandedSubject(''); }}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 999,
                    border: '1px solid #059669',
                    background: selectedClass === cls ? '#059669' : '#f0fdf4',
                    color: selectedClass === cls ? '#fff' : '#065f46',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  कक्षा {cls}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {Object.entries(NCERT_SYLLABUS[selectedClass] || {}).map(([sub, chapters]) => {
                const open = expandedSubject === sub || expandedSubject === '';
                return (
                  <div key={sub} style={{ border: '1px solid #cbd5e1', borderRadius: 10, overflow: 'hidden' }}>
                    <button
                      onClick={() => setExpandedSubject(expandedSubject === sub ? '' : sub)}
                      style={{ width: '100%', padding: '11px 14px', background: '#f1f5f9', border: 'none', textAlign: 'left', fontWeight: 800, color: '#0f2942', cursor: 'pointer' }}
                    >
                      📖 {sub} ({chapters.length})
                    </button>
                    {open && (
                      <ol style={{ margin: 0, padding: '10px 28px', lineHeight: 1.85, fontSize: 14 }}>
                        {chapters.map((c, i) => <li key={i}>{c}</li>)}
                      </ol>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function FeeBox({ title, value, bg, border, color }) {
  return (
    <div style={{ background: bg, border: `1.5px solid ${border}`, borderRadius: 14, padding: '14px 10px', textAlign: 'center' }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>{title}</div>
      <div style={{ fontSize: 22, fontWeight: 900, color, marginTop: 6 }}>{value}</div>
    </div>
  );
}