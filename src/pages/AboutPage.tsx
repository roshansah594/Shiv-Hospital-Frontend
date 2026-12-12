import { Shield, Users, Award, Heart, Leaf, Globe, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const milestones = [
  { year: '2077', event: 'Shiv Hospital\'s Community Clinic opens with 5 physicians' },
  { year: '2078', event: 'Expanded to full hospital with 20 beds' },
  { year: '2079', event: 'Opened dedicated Cardiac Care Center' },
  { year: '2080', event: 'Launched Community Outreach & Free Clinic program' },
  { year: '2081', event: 'Achieved Magnet® Nursing Excellence recognition' },
  { year: '2082', event: 'Opened state-of-the-art Cancer Care Pavilion' },
  { year: '2083', event: 'Expanded new branch' },
]

const leadership = [
  { initials: 'DA', name: 'Dr. Arbind Patel', title: 'Chief Executive Officer', since: 'Since 2069' },
  { initials: 'DB', name: 'Dr. Basant Kumar Patel', title: 'Chief Medical Officer', since: 'Since 2071' },
  { initials: 'MS', name: 'Ms. Shalika Yadav', title: 'Chief Nursing Officer', since: 'Since 2070' },
  { initials: 'MA', name: 'Mr. Anil Kumar', title: 'Chief Operating Officer', since: 'Since 2072' },
]

const values = [
  { icon: Heart, title: 'Compassion', desc: 'We treat every patient with empathy, dignity, and genuine care.' },
  { icon: Shield, title: 'Integrity', desc: 'Honesty and transparency guide everything we do.' },
  { icon: Award, title: 'Excellence', desc: 'We pursue the highest standards in clinical outcomes and patient experience.' },
  { icon: Users, title: 'Community', desc: 'We serve and invest in the wellbeing of our entire community.' },
  { icon: Leaf, title: 'Innovation', desc: 'We embrace new technologies and approaches to improve care.' },
  { icon: Globe, title: 'Inclusion', desc: 'We welcome and respect people of all backgrounds.' },
]

export default function AboutPage() {
  const navigate = useNavigate()
  return (
    <div>
      <div className="page-hero">
        <div className="container page-hero-content">
          <div className="section-label" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}>Our Story</div>
          <h1 style={{ marginTop: '8px' }}>About Shiv Hospital Pvt.Ltd.</h1>
          <p style={{ marginTop: '12px', maxWidth: '560px', fontSize: '1.05rem' }}>
            For over 6 years, we've been more than a hospital — we're a trusted partner in your family's health journey.
          </p>
        </div>
      </div>

      {/* Mission */}
      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', gap: '64px' }}>
            <div>
              <div className="section-label"><Shield size={14} /> Our Mission</div>
              <h2 className="section-title" style={{ marginTop: '12px' }}>Dedicated to Your Wellbeing Since 2077</h2>
              <p style={{ marginTop: '16px', fontSize: '1rem' }}>
                Shiv Hospital Pvt.Ltd. was founded on the belief that every person deserves access to exceptional, compassionate healthcare regardless of their background or means.
              </p>
              <p style={{ marginTop: '16px', fontSize: '1rem' }}>
                Today we operate three full-service facilities and dozens of specialty clinics, employing over 12 healthcare professionals dedicated to keeping our community healthy.
              </p>
              <div style={{ marginTop: '32px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={() => navigate('/services')}>Our Services <ChevronRight size={16} /></button>
                <button className="btn btn-outline" onClick={() => navigate('/find-a-doctor')}>Find a Doctor</button>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { icon: Shield, label: 'Mission', text: 'To improve the health and wellbeing of the communities we serve through compassionate, high-quality care.' },
                { icon: Globe, label: 'Vision', text: 'To be the most trusted healthcare partner in every community we serve.' },
                { icon: Heart, label: 'Promise', text: 'Every patient, every time — treated with the dignity and respect they deserve.' },
              ].map(item => (
                <div key={item.label} className="card" style={{ padding: '24px', display: 'flex', gap: '16px', alignItems: 'flex-start', border: '1px solid var(--gray-200)' }}>
                  <div className="icon-box"><item.icon size={22} /></div>
                  <div>
                    <h4 style={{ color: 'var(--brand-teal)' }}>{item.label}</h4>
                    <p style={{ fontSize: '14px', marginTop: '4px' }}>{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section" style={{ background: 'var(--gray-50)' }}>
        <div className="container">
          <div className="section-label"><Heart size={14} /> What We Stand For</div>
          <h2 className="section-title">Our Core Values</h2>
          <p className="section-sub">The principles that guide every interaction, every decision, every day.</p>
          <div className="grid-3">
            {values.map(v => (
              <div key={v.title} className="card" style={{ padding: '28px', border: '1px solid var(--gray-200)' }}>
                <div className="icon-box" style={{ marginBottom: '16px' }}><v.icon size={22} /></div>
                <h4>{v.title}</h4>
                <p style={{ fontSize: '14px', marginTop: '8px' }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="section">
        <div className="container">
          <div className="section-label"><Award size={14} /> Our Journey</div>
          <h2 className="section-title">6+ Years of Milestones</h2>
          <div style={{ marginTop: '48px', position: 'relative' }}>
            <div style={{ position: 'absolute', left: '90px', top: 0, bottom: 0, width: '2px', background: 'var(--brand-teal-light)' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {milestones.map(m => (
                <div key={m.year} style={{ display: 'flex', gap: '32px', alignItems: 'flex-start' }}>
                  <div style={{ width: '80px', textAlign: 'right', fontWeight: 700, color: 'var(--brand-teal)', fontSize: '15px', paddingTop: '4px', flexShrink: 0 }}>{m.year}</div>
                  <div style={{ position: 'relative', paddingLeft: '32px' }}>
                    <div style={{ position: 'absolute', left: '-7px', top: '8px', width: '14px', height: '14px', borderRadius: '50%', background: 'var(--brand-teal)', border: '3px solid #fff', boxShadow: '0 0 0 2px var(--brand-teal)' }} />
                    <p style={{ fontSize: '15px', color: 'var(--gray-700)' }}>{m.event}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="section" style={{ background: 'var(--gray-50)' }}>
        <div className="container">
          <div className="section-label"><Users size={14} /> Leadership</div>
          <h2 className="section-title">Our Executive Team</h2>
          <div className="grid-4" style={{ marginTop: '40px' }}>
            {leadership.map(l => (
              <div key={l.name} className="card" style={{ textAlign: 'center', border: '1px solid var(--gray-200)' }}>
                <div style={{ height: '120px', background: 'linear-gradient(135deg, var(--brand-teal-light), var(--brand-teal-xlight))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px', fontWeight: 700, color: 'var(--brand-teal)' }}>
                  {l.initials}
                </div>
                <div style={{ padding: '20px' }}>
                  <h4 style={{ fontSize: '15px' }}>{l.name}</h4>
                  <p style={{ fontSize: '13px', color: 'var(--brand-teal)', marginTop: '4px', fontWeight: 600 }}>{l.title}</p>
                  <p style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: '4px' }}>{l.since}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
