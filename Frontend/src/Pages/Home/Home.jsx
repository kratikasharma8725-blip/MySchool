import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Microscope,
  Monitor,
  Trophy,
  Bus,
  Library,
  Music,
  ShieldCheck,
  Users,
  CalendarDays,
  MapPin
} from 'lucide-react';

import styles from './Home.module.css';

function Home() {
  const facilities = [
    { icon: <Library />, title: 'Library', text: 'A learning space that encourages reading and knowledge.' },
    { icon: <Microscope />, title: 'Learning Activities', text: 'Activity-based opportunities to explore and understand.' },
    { icon: <Monitor />, title: 'Digital Learning', text: 'Technology-supported learning experiences.' },
    { icon: <Bus />, title: 'Transport', text: 'School transport information for students and parents.' },
    { icon: <Trophy />, title: 'Sports & Activities', text: 'Opportunities to develop skills, confidence and teamwork.' },
    { icon: <ShieldCheck />, title: 'Student Care', text: 'A safe, supportive and respectful learning environment.' }
  ];

  const academics = [
    { title: 'Primary Education', text: 'Building strong foundations through curiosity, care and learning.' },
    { title: 'Middle School', text: 'Developing knowledge, confidence and independent thinking.' },
    { title: 'Secondary Education', text: 'Preparing students for academic growth and future goals.' }
  ];

  return (
    <main>
      <section className={styles.hero} id="home">
        <div className={styles.heroOverlay}>
          <div className={styles.container}>
            <div className={styles.heroContent}>
              <span className={styles.eyebrow}>WELCOME TO MGVM</span>
              <h1>
                शिक्षा, संस्कार और
                <span> उज्ज्वल भविष्य</span>
              </h1>
              <p>
                माँ गायत्री विद्या मंदिर, कपेली में हम ज्ञान, अनुशासन,
                आत्मविश्वास और अच्छे संस्कारों के साथ विद्यार्थियों के
                सर्वांगीण विकास के लिए प्रतिबद्ध हैं।
              </p>
              <div className={styles.heroActions}>
                <a href="#about" className={styles.primaryButton}>
                  Explore Our School <ArrowRight size={17} />
                </a>
                <a href="#admission" className={styles.outlineButton}>
                  Admission Enquiry
                </a>
              </div>
              <div className={styles.heroNote}>
                <span>विद्या ददाति विनयम्</span>
                <span className={styles.noteLine}></span>
                <span>Knowledge brings humility</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.welcomeStrip}>
        <div className={styles.container}>
          <div>
            <span className={styles.stripLabel}>OUR COMMITMENT</span>
            <h2>Every child deserves the opportunity to learn and grow.</h2>
          </div>
          <a href="#contact" className={styles.stripLink}>
            Connect With Us <ArrowRight size={17} />
          </a>
        </div>
      </section>

      <section className={styles.aboutSection} id="about">
        <div className={styles.container}>
          <div className={styles.aboutGrid}>
            <div className={styles.aboutVisual}>
              <div className={styles.aboutImage}>
                <div className={styles.imageCaption}>
                  <span>MGVM</span>
                  <strong>Learning with values</strong>
                </div>
              </div>
              <div className={styles.aboutBadge}>
                <GraduationCap size={30} />
                <strong>ज्ञान • संस्कार • प्रगति</strong>
              </div>
            </div>

            <div className={styles.aboutContent}>
              <span className={styles.sectionEyebrow}>ABOUT OUR SCHOOL</span>
              <h2>A place where learning shapes character.</h2>
              <p>
                माँ गायत्री विद्या मंदिर, कपेली का उद्देश्य विद्यार्थियों को
                शिक्षा के साथ नैतिक मूल्यों, अनुशासन और जिम्मेदारी की भावना
                से जोड़ना है।
              </p>
              <p>
                हमारा प्रयास है कि प्रत्येक विद्यार्थी अपनी प्रतिभा को
                पहचाने, आत्मविश्वास के साथ आगे बढ़े और समाज का जिम्मेदार
                नागरिक बने।
              </p>
              <a href="#contact" className={styles.textLink}>
                Know More About Us <ArrowRight size={17} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.principalSection}>
        <div className={styles.container}>
          <div className={styles.principalCard}>
            <div className={styles.principalMark}>“</div>
            <div className={styles.principalText}>
              <span className={styles.sectionEyebrow}>MESSAGE FROM THE PRINCIPAL</span>
              <h2>Education is not only about learning facts, but also about building values.</h2>
              <p>
                हमारा विश्वास है कि हर बच्चा विशेष है। सही मार्गदर्शन,
                सकारात्मक वातावरण और निरंतर प्रयास से विद्यार्थी अपने
                सपनों को साकार कर सकते हैं। हम उनके उज्ज्वल भविष्य की
                यात्रा में सहयोगी बनने का प्रयास करते हैं।
              </p>
              <strong>Principal</strong>
              <span>माँ गायत्री विद्या मंदिर, कपेली</span>
            </div>
            <div className={styles.principalVisual}>
              <div className={styles.principalPlaceholder}>
                <GraduationCap size={55} />
                <span>Principal's Photo</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.academicsSection} id="academics">
        <div className={styles.container}>
          <div className={styles.sectionHeading}>
            <span className={styles.sectionEyebrow}>ACADEMIC PROGRAMMES</span>
            <h2>Learning at Every Stage</h2>
            <p>Supporting students as they grow, discover and achieve.</p>
          </div>

          <div className={styles.academicGrid}>
            {academics.map((item, index) => (
              <article className={styles.academicCard} key={item.title}>
                <span className={styles.academicNumber}>0{index + 1}</span>
                <div className={styles.academicIcon}><BookOpen size={25} /></div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <a href="#contact">Learn More <ArrowRight size={15} /></a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.facilitiesSection} id="facilities">
        <div className={styles.container}>
          <div className={styles.sectionHeading}>
            <span className={styles.sectionEyebrow}>SCHOOL FACILITIES</span>
            <h2>An Environment to Learn and Flourish</h2>
            <p>Opportunities and support for a well-rounded school experience.</p>
          </div>

          <div className={styles.facilityGrid}>
            {facilities.map((item) => (
              <article className={styles.facilityCard} key={item.title}>
                <div className={styles.facilityIcon}>{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.admissionSection} id="admission">
        <div className={styles.container}>
          <div className={styles.admissionContent}>
            <span className={styles.admissionEyebrow}>ADMISSIONS</span>
            <h2>Give your child a strong foundation for tomorrow.</h2>
            <p>
              Admission से संबंधित जानकारी के लिए स्कूल से संपर्क करें।
              हमारी टीम आपकी सहायता करेगी।
            </p>
            <a href="#contact" className={styles.admissionAction}>
              Enquire About Admission <ArrowRight size={17} />
            </a>
          </div>
          <div className={styles.admissionIcon}>
            <GraduationCap size={100} strokeWidth={1.2} />
          </div>
        </div>
      </section>

      <section className={styles.gallerySection} id="gallery">
        <div className={styles.container}>
          <div className={styles.sectionHeading}>
            <span className={styles.sectionEyebrow}>LIFE AT MGVM</span>
            <h2>Moments That Make Us</h2>
            <p>School activities, celebrations and learning moments.</p>
          </div>
          <div className={styles.galleryGrid}>
            <div className={`${styles.galleryTile} ${styles.galleryOne}`}>
              <span>School Activities</span>
            </div>
            <div className={`${styles.galleryTile} ${styles.galleryTwo}`}>
              <span>Learning Together</span>
            </div>
            <div className={`${styles.galleryTile} ${styles.galleryThree}`}>
              <span>Celebrations</span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.contactSection} id="contact">
        <div className={styles.container}>
          <div className={styles.contactCard}>
            <div>
              <span className={styles.sectionEyebrow}>GET IN TOUCH</span>
              <h2>We would be happy to hear from you.</h2>
              <p>
                स्कूल में प्रवेश, शैक्षणिक जानकारी या किसी अन्य जानकारी
                के लिए हमसे संपर्क करें।
              </p>
            </div>
            <div className={styles.contactDetails}>
              <div><MapPin /><span>Kapeli, Ujjain, Madhya Pradesh</span></div>
              <div><CalendarDays /><span>School office – Working days</span></div>
              <a href="mailto:">
                <Users /><span>Contact the school office</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;