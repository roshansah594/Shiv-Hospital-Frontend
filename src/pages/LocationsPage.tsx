import { MapPin, Phone, Clock, Car, Bus, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { HOSPITAL_ADDRESS } from '../constants/hospital'

const locations = [
  {
    id: 1,
    name: HOSPITAL_ADDRESS.facilityName,
    address: HOSPITAL_ADDRESS.full,
    mapUrl: HOSPITAL_ADDRESS.mapUrl,
    phone: '+977-9821176872',
    hours: { weekday: '8:00 AM – 6:00 PM', sunday: 'Closed (Urgent Care Open)', saturday: '9:00 AM – 2:00 PM' },
    services: ['Emergency Room', 'Cardiology', 'Oncology', 'Neurology', 'Surgery', 'ICU'],
    parking: 'Free parking garage with 500 spaces. Valet available at Main Entrance.',
    transit: 'Harsaha stop',
    primary: true,
  },
  
 
]

export default function LocationsPage() {
  const navigate = useNavigate()
  return (
    <div>
      <div className="page-hero">
        <div className="container page-hero-content">
          <div className="section-label" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}><MapPin size={14} /> Locations</div>
          <h1 style={{ marginTop: '8px' }}>Find Us Near You</h1>
          <p style={{ marginTop: '12px', maxWidth: '480px' }}>Our Harsaha facility serves the greater Rautahat community.</p>
        </div>
      </div>

      <section className="section" style={{ background: 'var(--gray-50)' }}>
        <div className="container">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {locations.map(loc => (
              <div key={loc.id} className="card" style={{ border: `2px solid ${loc.primary ? 'var(--brand-teal)' : 'var(--gray-200)'}`, overflow: 'hidden' }} id={`location-${loc.id}`}>
                {loc.primary && (
                  <div style={{ background: 'var(--brand-teal)', color: '#fff', padding: '6px 20px', fontSize: '12px', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    Main Facility
                  </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0' }}>
                  {/* Info */}
                  <div style={{ padding: '28px', borderRight: '1px solid var(--gray-100)' }}>
                    <h3 style={{ color: 'var(--brand-teal)', marginBottom: '12px' }}>{loc.name}</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px', color: 'var(--gray-600)' }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                        <MapPin size={16} color="var(--brand-teal)" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <a href={loc.mapUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--gray-600)' }}>{loc.address}</a>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <Phone size={16} color="var(--brand-teal)" />
                        <a href={`tel:${loc.phone}`} style={{ color: 'var(--brand-teal)', fontWeight: 600 }}>{loc.phone}</a>
                      </div>
                    </div>
                    <button
                      className="btn btn-primary btn-sm"
                      style={{ marginTop: '20px' }}
                      onClick={() => navigate('/appointments')}
                    >
                      Book Here <ChevronRight size={14} />
                    </button>
                  </div>

                  {/* Hours */}
                  <div style={{ padding: '28px', borderRight: '1px solid var(--gray-100)' }}>
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                      <Clock size={16} color="var(--brand-teal)" /> Hours
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13.5px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--gray-500)' }}>Sun – Fri</span>
                        <span style={{ fontWeight: 600 }}>{loc.hours.weekday}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--gray-500)' }}>Saturday</span>
                        <span style={{ fontWeight: 600 }}>{loc.hours.saturday}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--gray-500)' }}>Sunday</span>
                        <span style={{ fontWeight: 600, color: loc.hours.sunday === 'Closed' ? 'var(--gray-400)' : 'var(--danger)' }}>{loc.hours.sunday}</span>
                      </div>
                    </div>
                    <div style={{ marginTop: '16px', padding: '12px', background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)' }}>
                      <p style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Services</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {loc.services.map(s => (
                          <span key={s} className="tag" style={{ fontSize: '11px' }}>{s}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Getting here */}
                  <div style={{ padding: '28px' }}>
                    <h4 style={{ marginBottom: '16px' }}>Getting Here</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '13.5px', color: 'var(--gray-600)' }}>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <Car size={16} color="var(--brand-teal)" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>{loc.parking}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <Bus size={16} color="var(--brand-teal)" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>{loc.transit}</span>
                      </div>
                    </div>
                    <a
                      href={loc.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${loc.name}, ${loc.address} on Google Maps`}
                      style={{ marginTop: '20px', height: '120px', background: 'var(--brand-teal-xlight)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', border: '1px dashed var(--brand-teal-light)', cursor: 'pointer', textDecoration: 'none' }}
                    >
                      <MapPin size={24} color="var(--brand-teal)" />
                      <span style={{ fontSize: '12px', color: 'var(--gray-500)' }}>View on Map</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
