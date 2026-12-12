import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin, Heart } from 'lucide-react'
import { HOSPITAL_ADDRESS } from '../constants/hospital'
import './Footer.css'

const FacebookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
)
const TwitterIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
)
const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
)
const YoutubeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.95C5.12 20 12 20 12 20s6.88 0 8.59-.47a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white"/></svg>
)

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="container">
          <div className="footer-grid">
            {/* Brand */}
            <div className="footer-brand">
              <div className="footer-logo">
                <img className="footer-logo-image" src="/my-logo.png" alt="Shiv Hospital Pvt.Ltd." />
              </div>
              <p className="footer-tagline">
                Compassionate care for your entire family. Serving the community for over 6 years with excellence, innovation, and heart.
              </p>
              <div className="footer-socials">
                <a href="#" aria-label="Facebook"><FacebookIcon /></a>
                <a href="#" aria-label="Twitter"><TwitterIcon /></a>
                <a href="#" aria-label="Instagram"><InstagramIcon /></a>
                <a href="#" aria-label="YouTube"><YoutubeIcon /></a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="footer-col">
              <h4>Quick Links</h4>
              <ul>
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/services">Our Services</Link></li>
                <li><Link to="/find-a-doctor">Find a Doctor</Link></li>
                <li><Link to="/appointments">Book Appointment</Link></li>
                <li><Link to="/patient-portal">Patient Portal</Link></li>
                <li><Link to="/locations">Locations</Link></li>
                <li><Link to="/emergency">Emergency/ER</Link></li>
              </ul>
            </div>

            {/* Services */}
            <div className="footer-col">
              <h4>Our Services</h4>
              <ul>
                <li><Link to="/services">Primary Care</Link></li>
                <li><Link to="/services">Cardiology</Link></li>
                <li><Link to="/services">Orthopedics</Link></li>
                <li><Link to="/services">Pediatrics</Link></li>
                <li><Link to="/services">Women's Health</Link></li>
                <li><Link to="/services">Mental Health</Link></li>
                <li><Link to="/services">Radiology & Imaging</Link></li>
              </ul>
            </div>

            {/* Contact */}
            <div className="footer-col">
              <h4>Contact Us</h4>
              <ul className="footer-contact">
                <li>
                  <MapPin size={15}/>
                  <a
                    href={HOSPITAL_ADDRESS.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${HOSPITAL_ADDRESS.full} on Google Maps`}
                  >
                    {HOSPITAL_ADDRESS.street}<br/>{HOSPITAL_ADDRESS.region}
                  </a>
                </li>
                <li>
                  <Phone size={15}/>
                  <a href="tel:+9779821176872">(+977-9821176872)</a>
                </li>
                <li>
                  <Mail size={15}/>
                  <a href="mailto:shivhospital459@gmail.com">shivhospital459@gmail.com</a>
                </li>
              </ul>
              <div className="footer-hours">
                <strong>Hours</strong>
                <span>Sun–Fri: 8:00 AM – 6:00 PM</span>
                <span>Sat: 9:00 AM – 2:00 PM</span>
                <span>Urgent Care: 24/7</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>© 2026 Shiv Hospital Pvt.Ltd. All rights reserved.</span>
          <div className="footer-bottom-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Accessibility</a>
            <a href="#">HIPAA Notice</a>
          </div>
          <span className="footer-made">
            Made with <Heart size={12} fill="currentColor" /> for our community
          </span>
        </div>
      </div>
    </footer>
  )
}
