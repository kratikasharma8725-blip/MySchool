
import { useState } from 'react';
import { Menu, X, Phone, Mail, ChevronDown } from 'lucide-react';
import styles from './Navbar.module.css';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={styles.header}>
      <div className={styles.topBar}>
        <div className={styles.topInner}>
          <div className={styles.topContact}>
            <a href="tel:+919876543210">
              <Phone size={14} />
              <span>Contact School</span>
            </a>
            <a href="mailto:info@mgvmkapeli.edu.in">
              <Mail size={14} />
              <span>info@mgvmkapeli.edu.in</span>
            </a>
          </div>
          <span className={styles.motto}>विद्या ददाति विनयम्</span>
        </div>
      </div>

      <div className={styles.mainNav}>
        <div className={styles.navInner}>
          <a href="#home" className={styles.brand} onClick={closeMenu}>
            <div className={styles.logoPlaceholder}>MGVM</div>
            <div className={styles.brandText}>
              <strong>माँ गायत्री विद्या मंदिर</strong>
              <span>MAA GAYATRI VIDYA MANDIR</span>
              <small>KAPELI, UJJAIN (M.P.)</small>
            </div>
          </a>

          <button
            className={styles.menuButton}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>

          <nav className={`${styles.navLinks} ${menuOpen ? styles.showMenu : ''}`}>
            <a href="#home" onClick={closeMenu}>Home</a>
            <a href="#about" onClick={closeMenu}>About Us</a>
            <a href="#academics" onClick={closeMenu}>Academics</a>
            <a href="#facilities" onClick={closeMenu}>Facilities</a>
            <a href="#gallery" onClick={closeMenu}>Gallery</a>
            <a href="#contact" onClick={closeMenu}>Contact</a>
            <a href="#admission" className={styles.admissionButton} onClick={closeMenu}>
              Admission Enquiry
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
