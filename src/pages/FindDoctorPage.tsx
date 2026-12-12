import { useState, useEffect } from 'react'
import { Search, Filter, Star, Clock, User, ChevronRight, MapPin } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { doctorsApi, departmentsApi, type Doctor } from '../api/doctors'

const defaultSpecialties = ['All', 'Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Oncology', 'Dermatology', 'Primary Care', 'Ophthalmology', 'Psychiatry', 'Gastroenterology', 'Endocrinology', 'Chief Executive Officer', 'Chief Medical Officer', 'Chief Nursing Officer', 'Chief Operating Officer']

const fallbackDoctors = [
  { id: 1, name: 'Dr. Sarah Mitchell', specialty: 'Cardiology', rating: 4.9, reviews: 312, location: 'Main Campus', available: 'Today', languages: ['English', 'Spanish'], accepting: true },
  { id: 2, name: 'Dr. James Rivera', specialty: 'Neurology', rating: 4.8, reviews: 189, location: 'North Clinic', available: 'Mon', languages: ['English', 'Spanish'], accepting: true },
  { id: 3, name: 'Dr. Priya Nair', specialty: 'Pediatrics', rating: 5.0, reviews: 427, location: 'Main Campus', available: 'Today', languages: ['English', 'Hindi', 'Malayalam'], accepting: true },
  { id: 4, name: 'Dr. Thomas Chen', specialty: 'Orthopedics', rating: 4.7, reviews: 256, location: 'East Medical Center', available: 'Tue', languages: ['English', 'Manrin'], accepting: true },
  { id: 5, name: 'Dr. Amara Okafor', specialty: 'Oncology', rating: 4.9, reviews: 178, location: 'Main Campus', available: 'Wed', languages: ['English', 'Yoruba'], accepting: false },
  { id: 6, name: 'Dr. Lisa Hartmann', specialty: 'Dermatology', rating: 4.6, reviews: 203, location: 'North Clinic', available: 'Today', languages: ['English', 'German'], accepting: true },
  { id: 7, name: 'Dr. Marcus Webb', specialty: 'Primary Care', rating: 4.8, reviews: 341, location: 'East Medical Center', available: 'Today', languages: ['English'], accepting: true },
  { id: 8, name: 'Dr. Yuki Tanaka', specialty: 'Ophthalmology', rating: 4.9, reviews: 267, location: 'Main Campus', available: 'Thu', languages: ['English', 'Japanese'], accepting: true },
  { id: 9, name: 'Dr. Rafael Gomez', specialty: 'Psychiatry', rating: 4.7, reviews: 145, location: 'North Clinic', available: 'Today', languages: ['English', 'Spanish', 'Portuguese'], accepting: true },
  { id: 10, name: 'Dr. Nadia Shah', specialty: 'Gastroenterology', rating: 4.8, reviews: 198, location: 'East Medical Center', available: 'Fri', languages: ['English', 'Urdu'], accepting: true },
  { id: 11, name: 'Dr. Brian Kowalski', specialty: 'Endocrinology', rating: 4.6, reviews: 122, location: 'Main Campus', available: 'Mon', languages: ['English', 'Polish'], accepting: false },
  { id: 12, name: 'Dr. Chloe Dupont', specialty: 'Cardiology', rating: 4.9, reviews: 289, location: 'North Clinic', available: 'Today', languages: ['English', 'French'], accepting: true },
  { id: 13, name: 'Dr. Arbind Patel', specialty: 'Chief Executive Officer', rating: 4.9, reviews: 312, location: 'Main Campus', available: 'Mon', languages: ['English'], accepting: true },
  { id: 14, name: 'Dr. Basant Kumar Patel', specialty: 'Chief Medical Officer', rating: 4.9, reviews: 312, location: 'Main Campus', available: 'Tue', languages: ['English'], accepting: true },
  { id: 15, name: 'Ms. Shalika Yadav', specialty: 'Chief Nursing Officer', rating: 4.8, reviews: 245, location: 'Main Campus', available: 'Wed', languages: ['English'], accepting: true },
  { id: 16, name: 'Mr. Anil Kumar', specialty: 'Chief Operating Officer', rating: 4.8, reviews: 198, location: 'Main Campus', available: 'Thu', languages: ['English'], accepting: true },
]

export default function FindDoctorPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [selectedSpec, setSelectedSpec] = useState('All')
  const [acceptingOnly, setAcceptingOnly] = useState(false)
  const [doctors, setDoctors] = useState(fallbackDoctors)
  const [specialties, setSpecialties] = useState(defaultSpecialties)

  useEffect(() => {
    doctorsApi.list()
      .then((docs: Doctor[]) => {
        if (docs && docs.length > 0) {
          setDoctors(docs.map((d: Doctor, idx: number) => ({
            id: d.id,
            name: d.name,
            specialty: d.specialty,
            rating: d.rating || 4.8,
            reviews: d.reviews || 200,
            location: d.department ? `${d.department} Dept` : 'Main Campus',
            available: d.available || (idx % 2 === 0 ? 'Today' : 'Mon'),
            languages: ['English', 'Nepali'],
            accepting: d.accepting ?? true,
          })))
        }
      })
      .catch(() => { /* keep fallback */ })

    departmentsApi.list()
      .then((depts) => {
        if (depts && depts.length > 0) {
          const names = ['All', ...depts.map((dp: any) => dp.name)]
          setSpecialties(Array.from(new Set(names)))
        }
      })
      .catch(() => { /* keep fallback */ })
  }, [])

  const filtered = doctors.filter(d => {
    const q = query.toLowerCase()
    const matchQuery = !q || d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q) || (d.location && d.location.toLowerCase().includes(q))
    const matchSpec = selectedSpec === 'All' || d.specialty === selectedSpec
    const matchAccepting = !acceptingOnly || d.accepting
    return matchQuery && matchSpec && matchAccepting
  })

  return (
    <div>
      <div className="page-hero">
        <div className="container page-hero-content">
          <div className="section-label" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}>Physician Directory</div>
          <h1 style={{ marginTop: '8px' }}>Find a Doctor</h1>
          <p style={{ marginTop: '12px', maxWidth: '500px' }}>Search from 120+ board-certified specialists and primary care physicians.</p>

          {/* Search */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '28px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#fff', borderRadius: 'var(--radius-full)', padding: '10px 20px', flex: '1', minWidth: '280px', maxWidth: '480px' }}>
              <Search size={18} color="var(--gray-400)" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Name, specialty, or condition..."
                id="doctor-search"
                style={{ border: 'none', outline: 'none', fontFamily: 'var(--font-sans)', fontSize: '15px', width: '100%', color: 'var(--gray-800)', background: 'transparent' }}
              />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', color: '#fff', padding: '10px 20px', borderRadius: 'var(--radius-full)', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}>
              <input type="checkbox" checked={acceptingOnly} onChange={e => setAcceptingOnly(e.target.checked)} style={{ accentColor: 'var(--brand-teal)' }} />
              Accepting New Patients
            </label>
          </div>
        </div>
      </div>

      <section className="section" style={{ background: 'var(--gray-50)', paddingTop: '40px' }}>
        <div className="container">
          {/* Specialty filter pills */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '32px' }}>
            <Filter size={16} color="var(--gray-400)" style={{ marginTop: '6px' }} />
            {specialties.map(s => (
              <button
                key={s}
                onClick={() => setSelectedSpec(s)}
                className="btn btn-sm"
                style={{
                  borderRadius: 'var(--radius-full)',
                  background: selectedSpec === s ? 'var(--brand-teal)' : '#fff',
                  color: selectedSpec === s ? '#fff' : 'var(--gray-600)',
                  border: `1px solid ${selectedSpec === s ? 'var(--brand-teal)' : 'var(--gray-200)'}`,
                  padding: '6px 14px',
                  fontSize: '13px',
                }}
              >
                {s}
              </button>
            ))}
          </div>

          <p style={{ fontSize: '14px', color: 'var(--gray-500)', marginBottom: '24px' }}>
            Showing <strong>{filtered.length}</strong> physicians
          </p>

          <div className="grid-3">
            {filtered.map(doc => (
              <div key={doc.id} className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }} id={`doctor-card-${doc.id}`}>
                <div style={{ height: '100px', background: 'linear-gradient(135deg, var(--brand-teal-light), var(--brand-teal-xlight))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--brand-teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '22px', fontWeight: 700 }}>
                    {doc.name.split(' ').filter((_, i) => i > 0).map(w => w[0]).join('').slice(0, 2)}
                  </div>
                </div>
                <div style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                    <h4 style={{ fontSize: '15px' }}>{doc.name}</h4>
                    <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: 'var(--radius-full)', background: doc.accepting ? 'var(--success-light)' : 'var(--gray-100)', color: doc.accepting ? 'var(--success)' : 'var(--gray-400)' }}>
                      {doc.accepting ? 'Accepting' : 'Closed'}
                    </span>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--brand-teal)', fontWeight: 600, marginBottom: '12px' }}>{doc.specialty}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', color: 'var(--gray-500)', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Star size={12} fill="#F59E0B" color="#F59E0B" />
                      <strong style={{ color: 'var(--gray-700)' }}>{doc.rating}</strong>
                      <span>({doc.reviews} reviews)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MapPin size={12} />
                      {doc.location}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Clock size={12} />
                      Next available: <strong style={{ color: 'var(--gray-700)' }}>{doc.available}</strong>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '16px' }}>
                    {doc.languages.map(l => (
                      <span key={l} className="tag">{l}</span>
                    ))}
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => navigate('/appointments')}
                    disabled={!doc.accepting}
                  >
                    Book Appointment <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--gray-400)' }}>
              <User size={48} />
              <p style={{ marginTop: '16px' }}>No doctors found matching your search.</p>
              <button className="btn btn-outline btn-sm" onClick={() => { setQuery(''); setSelectedSpec('All'); setAcceptingOnly(false) }} style={{ marginTop: '12px' }}>
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
