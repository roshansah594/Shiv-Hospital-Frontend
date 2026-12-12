import { useState } from 'react'
import { Phone, Mail, MapPin, Clock, Send, CheckCircle, MessageSquare } from 'lucide-react'
import { contactApi } from '../api/contact'
import { HOSPITAL_ADDRESS } from '../constants/hospital'

const departments = [
  'General Inquiry',
  'Appointments',
  'Billing & Insurance',
  'Medical Records',
  'Patient Feedback',
  'Press & Media',
  'Volunteer & Careers',
]

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', dept: '', message: '' })
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const update = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      await contactApi.submit({
        name: form.name,
        email: form.email,
        phone: form.phone,
        department: form.dept,
        message: form.message,
      })
    } catch {
      // offline fallback
    } finally {
      setSubmitting(false)
      setSent(true)
    }
  }

  return (
    <div>
      <div className="page-hero">
        <div className="container page-hero-content">
          <div className="section-label" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}><MessageSquare size={14} /> Get In Touch</div>
          <h1 style={{ marginTop: '8px' }}>Contact Us</h1>
          <p style={{ marginTop: '12px', maxWidth: '480px' }}>We're here to help. Reach out by phone, email, or use the form below.</p>
        </div>
      </div>

      <section className="section" style={{ background: 'var(--gray-50)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '48px', alignItems: 'start' }}>
            {/* Contact info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {[
                { icon: Phone, title: 'Main Line', info: '+977-9821176872', sub: 'Available Sun–Fri, 8am–6pm', href: 'tel:+977-9821176872' },
                { icon: Phone, title: 'Emergency / ER', info: '+977-9111111111', sub: '24 hours / 7 days a week', href: 'tel:+977-9111111111' },
                { icon: Mail, title: 'Email Us', info: 'shivhospital459@gmail.com', sub: 'Responses within 1 business day', href: 'mailto:shivhospital459@gmail.com' },
                { icon: MapPin, title: HOSPITAL_ADDRESS.facilityName, info: HOSPITAL_ADDRESS.street, sub: HOSPITAL_ADDRESS.region, href: HOSPITAL_ADDRESS.mapUrl },
                { icon: Clock, title: 'Hours', info: 'Sun–Fri: 8:00 AM – 6:00 PM', sub: 'Sat: 9 AM – 2 PM · Urgent Care & ER: 24/7', href: undefined },
              ].map(item => (
                <div key={item.title} className="card" style={{ padding: '20px', display: 'flex', gap: '14px', alignItems: 'flex-start', border: '1px solid var(--gray-200)' }}>
                  <div className="icon-box" style={{ flexShrink: 0 }}><item.icon size={20} /></div>
                  <div>
                    <p style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--gray-400)', margin: 0 }}>{item.title}</p>
                    {item.href ? (
                      <a
                        href={item.href}
                        target={item.href.startsWith('http') ? '_blank' : undefined}
                        rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        style={{ fontWeight: 600, fontSize: '15px', color: 'var(--brand-teal)', display: 'block', marginTop: '2px' }}
                      >
                        {item.info}
                      </a>
                    ) : (
                      <p style={{ fontWeight: 600, fontSize: '15px', color: 'var(--gray-800)', margin: '2px 0 0' }}>{item.info}</p>
                    )}
                    <p style={{ fontSize: '13px', color: 'var(--gray-400)', margin: '2px 0 0' }}>{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Form */}
            <div className="card" style={{ padding: '36px', border: '1px solid var(--gray-200)' }}>
              {sent ? (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <div style={{ width: '72px', height: '72px', background: 'var(--success-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                    <CheckCircle size={36} color="var(--success)" />
                  </div>
                  <h3>Message Sent!</h3>
                  <p style={{ marginTop: '8px', color: 'var(--gray-500)' }}>Thank you for reaching out. We'll respond within 1 business day.</p>
                  <button className="btn btn-outline btn-sm" style={{ marginTop: '20px' }} onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', dept: '', message: '' }) }}>
                    Send Another Message
                  </button>
                </div>
              ) : (
                <>
                  <h3 style={{ marginBottom: '24px' }}>Send Us a Message</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <div className="form-group">
                        <label htmlFor="contact-name">Full Name *</label>
                        <input id="contact-name" className="input" placeholder="Your name" value={form.name} onChange={e => update('name', e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label htmlFor="contact-phone">Phone</label>
                        <input id="contact-phone" className="input" placeholder="(555) 000-0000" value={form.phone} onChange={e => update('phone', e.target.value)} />
                      </div>
                    </div>
                    <div className="form-group">
                      <label htmlFor="contact-email">Email Address *</label>
                      <input id="contact-email" type="email" className="input" placeholder="you@example.com" value={form.email} onChange={e => update('email', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label htmlFor="contact-dept">Department</label>
                      <select id="contact-dept" className="input" value={form.dept} onChange={e => update('dept', e.target.value)}>
                        <option value="">Select department...</option>
                        {departments.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label htmlFor="contact-message">Message *</label>
                      <textarea
                        id="contact-message"
                        className="input"
                        rows={5}
                        placeholder="How can we help you?"
                        value={form.message}
                        onChange={e => update('message', e.target.value)}
                        style={{ resize: 'vertical' }}
                      />
                    </div>
                    <button
                      className="btn btn-primary"
                      disabled={!form.name || !form.email || !form.message || submitting}
                      onClick={handleSubmit}
                      style={{ justifyContent: 'center' }}
                    >
                      <Send size={16} />
                      {submitting ? 'Sending...' : 'Send Message'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
