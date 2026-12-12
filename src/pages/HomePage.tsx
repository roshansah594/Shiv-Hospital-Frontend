import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Calendar, User, Shield, Users, Award,
  Heart, Stethoscope, Brain, Baby, Bone, Eye,
  ArrowRight, Star, ChevronRight, Phone, Clock,
  CheckCircle, MapPin
} from 'lucide-react'
import { doctorsApi, type Doctor } from '../api/doctors'
import { analyticsApi } from '../api/analytics'
import { HOSPITAL_ADDRESS } from '../constants/hospital'
import './HomePage.css'

const services = [
  { icon: Heart, label: 'Cardiology', desc: 'Heart health & vascular care', color: '#EF4444' },
  { icon: Brain, label: 'Neurology', desc: 'Brain & nervous system', color: '#8B5CF6' },
  { icon: Baby, label: 'Pediatrics', desc: 'Care for children & teens', color: '#F59E0B' },
  { icon: Bone, label: 'Orthopedics', desc: 'Joints, bones & sports medicine', color: '#3B82F6' },
  { icon: Eye, label: 'Ophthalmology', desc: 'Eye care & vision health', color: '#10B981' },
  { icon: Stethoscope, label: 'Primary Care', desc: 'Your health partner for life', color: '#1B7A8A' },
]

const initialDoctors = [
  { name: 'Dr. Sarah Mitchell', specialty: 'Cardiologist', rating: 4.9, reviews: 312, img: null, available: 'Available Today' },
  { name: 'Dr. James Rivera', specialty: 'Neurologist', rating: 4.8, reviews: 189, img: null, available: 'Next: Mon' },
  { name: 'Dr. Priya Nair', specialty: 'Pediatrician', rating: 5.0, reviews: 427, img: null, available: 'Available Today' },
  { name: 'Dr. Thomas Chen', specialty: 'Orthopedic Surgeon', rating: 4.7, reviews: 256, img: null, available: 'Next: Tue' },
]

const testimonials = [
  {
    text: "The care I received was exceptional. The staff was warm and professional, and Dr. Mitchell caught something two other hospitals had missed. I truly feel Shiv Hospital saved my life.",
    name: 'Margaret Thompson',
    role: 'Patient since 2019',
    stars: 5,
  },
  {
    text: 'Scheduling was a breeze through the patient portal. My kids see Dr. Nair and she is amazing — patient, thorough, and truly cares about our whole family.',
    name: 'Carlos Mendez',
    role: 'Patient since 2021',
    stars: 5,
  },
  {
    text: 'After my knee surgery with Dr. Chen, I was back on the tennis court in 10 weeks. The physical therapy team here is world-class. Highly recommend.',
    name: 'Linda Park',
    role: 'Patient since 2020',
    stars: 5,
  },
]

const initialStats = [
  { num: '50+', label: 'Years of Service' },
  { num: '120+', label: 'Specialist Physicians' },
  { num: '200K+', label: 'Patients Served' },
  { num: '98%', label: 'Patient Satisfaction' },
]

export default function HomePage() {
  const [query, setQuery] = useState('')
  const [doctorList, setDoctorList] = useState(initialDoctors)
  const [statsList, setStatsList] = useState(initialStats)
  const navigate = useNavigate()

  useEffect(() => {
    doctorsApi.list({ accepting: true })
      .then((docs) => {
        if (docs && docs.length > 0) {
          setDoctorList(docs.slice(0, 4).map((d: Doctor) => ({
            name: d.name,
            specialty: d.specialty,
            rating: d.rating,
            reviews: d.reviews,
            img: null,
            available: d.available || 'Available Today',
          })))
        }
      })
      .catch(() => { /* keep defaults */ })

    analyticsApi.getSummary()
      .then((s) => {
        if (s) {
          setStatsList([
            { num: s.yearsOfService || '6+', label: 'Years of Service' },
            { num: `${s.totalDoctors || 16}+`, label: 'Specialist Physicians' },
            { num: `${s.totalPatients || 200}+`, label: 'Patients Served' },
            { num: s.patientSatisfaction || '98%', label: 'Patient Satisfaction' },
          ])
        }
      })
      .catch(() => { /* keep defaults */ })
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) navigate(`/find-a-doctor?q=${encodeURIComponent(query)}`)
  }

  return (
    <div>
      {/* ─── HERO ─── */}
      <section className="hero">
        <div className="hero-overlay" />
        <div className="container hero-content">
          <div className="hero-text animate-fade-up">
            <div className="hero-badge">
              <CheckCircle size={14} />
              Trusted Community Healthcare Since 2077
            </div>
            <h1 className="hero-title">
              Your Health,<br />
              <span className="hero-title-accent">Our Priority</span>
            </h1>
            <p className="hero-sub">
              Compassionate, patient-centered care for your entire family —<br />
              from preventive wellness to specialized treatment.
            </p>

            {/* Search bar */}
            <form className="hero-search" onSubmit={handleSearch}>
              <Search size={20} className="hero-search-icon" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search for a Doctor, Service, or Condition"
                className="hero-search-input"
                id="hero-search"
              />
              <button type="submit" className="hero-search-btn">Search</button>
            </form>

            {/* CTAs */}
            <div className="hero-actions">
              <button
                className="btn btn-primary btn-lg"
                id="hero-schedule-btn"
                onClick={() => navigate('/appointments')}
              >
                <Calendar size={18} />
                Schedule an Appointment
              </button>
              <button
                className="btn btn-ghost btn-lg"
                id="hero-portal-btn"
                onClick={() => navigate('/patient-portal')}
              >
                <User size={18} />
                Access Patient Portal
              </button>
            </div>

            {/* Quick links */}
            <div className="hero-quick">
              <span onClick={() => navigate('/emergency')} className="hero-quick-link">
                <Phone size={12} /> ER Wait Times
              </span>
              <span onClick={() => navigate('/locations')} className="hero-quick-link">
                <MapPin size={12} /> Find a Location
              </span>
              <span onClick={() => navigate('/services')} className="hero-quick-link">
                <Stethoscope size={12} /> Our Services
              </span>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="hero-scroll-indicator">
          <div className="hero-scroll-dot" />
        </div>
      </section>

      {/* ─── ABOUT STRIP ─── */}
      <section className="about-strip">
        <div className="container">
          <div className="about-strip-card">
            <h2 className="about-strip-title">Shiv Hospital Pvt.Ltd.: Dedicated to Your Wellbeing</h2>
            <div className="grid-3" style={{ marginTop: '32px' }}>
              {[
                {
                  icon: Shield,
                  title: 'Our Commitment to Care',
                  desc: "For over 50 years, Shiv Hospital has provided compassionate, state-of-the-art medical services. Our focus is on preventive care and a patient-centered experience.",
                },
                {
                  icon: Users,
                  title: 'Serving Our Community',
                  desc: 'A trusted health partner. We improve local health and wellness through outreach programs and education initiatives throughout the region.',
                },
                {
                  icon: Award,
                  title: 'Award-Winning Quality',
                  desc: 'Consistently recognized for excellence in care, safety protocols, and innovation, maintaining the highest standards of medical excellence.',
                },
              ].map(item => (
                <div key={item.title} className="about-item">
                  <div className="icon-box">
                    <item.icon size={24} />
                  </div>
                  <div>
                    <h4>{item.title}</h4>
                    <p style={{ marginTop: '6px', fontSize: '14px' }}>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── STATS ─── */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {statsList.map(s => (
              <div key={s.label} className="stat-box">
                <div className="stat-num">{s.num}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SERVICES ─── */}
      <section className="section services-section">
        <div className="container">
          <div className="section-label"><Stethoscope size={14} /> Our Specialties</div>
          <h2 className="section-title">Comprehensive Care for Every Need</h2>
          <p className="section-sub">
            From routine checkups to complex procedures, our specialists are here for you.
          </p>
          <div className="grid-3">
            {services.map(svc => (
              <div
                key={svc.label}
                className="service-card card"
                onClick={() => navigate('/services')}
                style={{ cursor: 'pointer' }}
                id={`service-${svc.label.toLowerCase().replace(/ /g, '-')}`}
              >
                <div className="service-icon" style={{ background: svc.color + '18', color: svc.color }}>
                  <svc.icon size={28} />
                </div>
                <div className="service-body">
                  <h4>{svc.label}</h4>
                  <p style={{ fontSize: '14px', marginTop: '4px' }}>{svc.desc}</p>
                  <span className="service-link">
                    Learn more <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <button className="btn btn-primary" onClick={() => navigate('/services')}>
              View All Services <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* ─── DOCTORS ─── */}
      <section className="section doctors-section">
        <div className="container">
          <div className="section-label"><User size={14} /> Our Physicians</div>
          <h2 className="section-title">Meet Our Expert Doctors</h2>
          <p className="section-sub">
            Board-certified specialists committed to your health and recovery.
          </p>
          <div className="grid-4">
            {doctorList.map(doc => (
              <div key={doc.name} className="doctor-card card" id={`doctor-${doc.name.replace(/ /g, '-').toLowerCase()}`}>
                <div className="doctor-avatar">
                  <User size={40} />
                </div>
                <div className="doctor-body">
                  <span className={`availability-badge ${doc.available.includes('Today') ? 'available-today' : 'available-soon'}`}>
                    <Clock size={11} /> {doc.available}
                  </span>
                  <h4>{doc.name}</h4>
                  <p className="doctor-specialty">{doc.specialty}</p>
                  <div className="doctor-rating">
                    <Star size={13} fill="#F59E0B" color="#F59E0B" />
                    <span className="rating-num">{doc.rating}</span>
                    <span className="rating-count">({doc.reviews} reviews)</span>
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ width: '100%', justifyContent: 'center', marginTop: '12px' }}
                    onClick={() => navigate('/appointments')}
                  >
                    Book Appointment
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <button className="btn btn-outline" onClick={() => navigate('/find-a-doctor')}>
              Find a Doctor <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* ─── CTA BANNER ─── */}
      <section className="cta-banner">
        <div className="container">
          <div className="cta-content">
            <div>
              <h2>Ready to Take Control of Your Health?</h2>
              <p style={{ color: 'rgba(255,255,255,0.8)', marginTop: '8px' }}>
                Schedule your appointment today and experience the Shiv Hospital difference.
              </p>
            </div>
            <div className="cta-actions">
              <button className="btn btn-lg" style={{ background: '#fff', color: 'var(--brand-teal)' }} onClick={() => navigate('/appointments')}>
                <Calendar size={18} />
                Book Appointment
              </button>
              <button className="btn btn-ghost btn-lg" onClick={() => navigate('/contact')}>
                <Phone size={18} />
                Call Us Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section className="section testimonials-section">
        <div className="container">
          <div className="section-label"><Star size={14} /> Patient Stories</div>
          <h2 className="section-title">What Our Patients Say</h2>
          <p className="section-sub">Real experiences from the people we serve.</p>
          <div className="grid-3">
            {testimonials.map((t, i) => (
              <div key={i} className="testimonial-card card">
                <div className="testimonial-stars">
                  {Array.from({ length: t.stars }).map((_, j) => (
                    <Star key={j} size={14} fill="#F59E0B" color="#F59E0B" />
                  ))}
                </div>
                <p className="testimonial-text">"{t.text}"</p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div className="testimonial-name">{t.name}</div>
                    <div className="testimonial-role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOURS & LOCATION ─── */}
      <section className="section hours-section">
        <div className="container">
          <div className="hours-grid">
            <div className="hours-card card">
              <h3><Clock size={20} /> Hours of Operation</h3>
              <div className="hours-list">
                {[
                { day: 'Sunday – Friday', time: '8:00 AM – 6:00 PM' },
                { day: 'Saturday', time: '9:00 AM – 2:00 PM' },
                { day: 'Urgent Care', time: '24 Hours / 7 Days' },
                { day: 'Emergency Room', time: '24 Hours / 7 Days' },
                ].map(h => (
                  <div key={h.day} className="hours-row">
                    <span className="hours-day">{h.day}</span>
                    <span className="hours-time">{h.time}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="hours-card card">
              <h3><MapPin size={20} /> Find Us</h3>
              <div className="map-placeholder">
                <div className="map-inner">
                  <MapPin size={40} color="var(--brand-teal)" />
                  <p><strong>{HOSPITAL_ADDRESS.street}</strong></p>
                  <p>{HOSPITAL_ADDRESS.region}</p>
                  <a
                    href={HOSPITAL_ADDRESS.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: '16px' }}
                  >
                    Get Directions
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
