
import { MapPin, Phone, Mail, ArrowUpRight } from 'lucide-react';
import styles from './Footer.module.css';

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerMain}>
        <div className={styles.container}>
          <div className={styles.footerGrid}>
            <div className={styles.schoolInfo}>
              <div className={styles.footerBrand}>
                <div className={styles.logoPlaceholder}>MGVM</div>
                <div>
                  <h3>माँ गायत्री विद्या मंदिर</h3>
                  <span>MAA GAYATRI VIDYA MANDIR</span>
                </div>
              </div>
              <p>
                ज्ञान, संस्कार और अनुशासन के साथ विद्यार्थियों के
                सर्वांगीण विकास की ओर एक कदम।
              </p>
              <strong className={styles.footerMotto}>विद्या ददाति विनयम्</strong>
            </div>

            <div className={styles.footerLinks}>
              <h3>Quick Links</h3>
              <a href="#home">Home</a>
              <a href="#about">About Our School</a>
              <a href="#academics">Academics</a>
              <a href="#facilities">Facilities</a>
              <a href="#gallery">School Gallery</a>
            </div>

            <div className={styles.footerLinks}>
              <h3>Useful Links</h3>
              <a href="#admission">Admission Enquiry</a>
              <a href="#contact">Contact Us</a>
              <a href="#home">School Information</a>
              <a href="#home">Notices & Updates</a>
            </div>

            <div className={styles.footerContact}>
              <h3>Contact Information</h3>
              <div>
                <MapPin />
                <span>Kapeli, Ujjain, Madhya Pradesh, India</span>
              </div>
              <div>
                <Phone />
                <span>School office contact details to be added</span>
              </div>
              <div>
                <Mail />
                <span>Official email to be added</span>
              </div>
              <a href="#contact" className={styles.contactLink}>
                Get in Touch <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.footerBottom}>
        <div className={styles.container}>
          <p>© {new Date().getFullYear()} Maa Gayatri Vidya Mandir, Kapeli. All Rights Reserved.</p>
          <span>Designed for Learning & Growth</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
