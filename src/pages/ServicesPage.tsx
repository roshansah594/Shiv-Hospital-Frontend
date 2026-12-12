import { Heart, Brain, Baby, Bone, Eye, Stethoscope, Activity, Wind, Droplets, Zap, ShieldPlus, Microscope, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const services = [
  {
    icon: Stethoscope,
    name: 'Primary Care',
    color: '#1B7A8A',
    desc: 'Your first stop for health concerns. Our primary care physicians provide comprehensive wellness exams, preventive care, chronic disease management, and referrals.',
    features: ['Annual physicals', 'Immunizations', 'Chronic disease management', 'Preventive screenings'],
  },
  {
    icon: Heart,
    name: 'Cardiology',
    color: '#EF4444',
    desc: 'Expert care for your heart and cardiovascular system, from routine screenings to complex interventional procedures.',
    features: ['EKG & Echocardiograms', 'Stress Testing', 'Cardiac Catheterization', 'Heart Failure Management'],
  },
  {
    icon: Brain,
    name: 'Neurology',
    color: '#8B5CF6',
    desc: 'Diagnosis and treatment of disorders of the brain, spinal cord, nerves, and muscles.',
    features: ['Stroke Treatment', 'Epilepsy Care', 'Migraine Management', 'Memory Disorders'],
  },
  {
    icon: Baby,
    name: 'Pediatrics',
    color: '#F59E0B',
    desc: 'Specialized care for infants, children, and adolescents from birth through age 18.',
    features: ['Well-child visits', 'Vaccinations', 'Developmental screening', 'Adolescent health'],
  },
  {
    icon: Bone,
    name: 'Orthopedics',
    color: '#3B82F6',
    desc: 'Comprehensive care for musculoskeletal conditions, sports injuries, and joint replacement surgery.',
    features: ['Joint Replacement', 'Sports Medicine', 'Spine Surgery', 'Physical Therapy'],
  },
  {
    icon: Eye,
    name: 'Ophthalmology',
    color: '#10B981',
    desc: 'Complete eye care including routine exams, medical treatment, and surgical procedures.',
    features: ['LASIK Consultations', 'Cataract Surgery', 'Glaucoma Treatment', 'Retinal Care'],
  },
  {
    icon: Activity,
    name: 'Oncology',
    color: '#EC4899',
    desc: 'Compassionate, cutting-edge cancer care including medical oncology, radiation, and surgical oncology.',
    features: ['Chemotherapy', 'Radiation Therapy', 'Surgical Oncology', 'Palliative Care'],
  },
  {
    icon: Wind,
    name: 'Pulmonology',
    color: '#06B6D4',
    desc: 'Diagnosis and treatment of lung and respiratory conditions.',
    features: ['Asthma Management', 'COPD Care', 'Sleep Studies', 'Pulmonary Function Testing'],
  },
  {
    icon: Droplets,
    name: 'Nephrology',
    color: '#6366F1',
    desc: 'Expert care for kidney disease, high blood pressure, and electrolyte disorders.',
    features: ['Dialysis Services', 'Kidney Disease Mgmt', 'Hypertension', 'Transplant Support'],
  },
  {
    icon: Zap,
    name: 'Emergency Medicine',
    color: '#F97316',
    desc: '24/7 emergency and trauma care staffed by board-certified emergency physicians.',
    features: ['24/7 Availability', 'Trauma Center', 'Stroke Response', 'Cardiac Emergency'],
  },
  {
    icon: ShieldPlus,
    name: "Women's Health",
    color: '#A855F7',
    desc: 'Comprehensive care tailored to women at every stage of life.',
    features: ['OB/GYN', 'Mammography', 'Prenatal Care', 'Menopause Management'],
  },
  {
    icon: Microscope,
    name: 'Radiology & Imaging',
    color: '#14B8A6',
    desc: 'State-of-the-art diagnostic imaging including MRI, CT, PET, and ultrasound.',
    features: ['MRI & CT Scans', 'PET Scans', 'Ultrasound', 'Interventional Radiology'],
  },
]

export default function ServicesPage() {
  const navigate = useNavigate()
  return (
    <div>
      <div className="page-hero">
        <div className="container page-hero-content">
          <div className="section-label" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}>Specialties</div>
          <h1 style={{ marginTop: '8px' }}>Our Services & Specialties</h1>
          <p style={{ marginTop: '12px', maxWidth: '520px' }}>
            World-class care across 25+ medical specialties, all under one roof.
          </p>
        </div>
      </div>

      <section className="section" style={{ background: 'var(--gray-50)' }}>
        <div className="container">
          <div className="grid-3">
            {services.map(svc => (
              <div key={svc.name} className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }} id={`service-${svc.name.replace(/\s+/g, '-').replace(/[^\w-]/g, '').toLowerCase()}`}>
                <div style={{ height: '8px', background: svc.color }} />
                <div style={{ padding: '28px' }}>
                  <div style={{ width: '56px', height: '56px', borderRadius: 'var(--radius-md)', background: svc.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', color: svc.color, marginBottom: '16px' }}>
                    <svc.icon size={26} />
                  </div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{svc.name}</h3>
                  <p style={{ fontSize: '14px', marginBottom: '16px' }}>{svc.desc}</p>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '20px' }}>
                    {svc.features.map(f => (
                      <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--gray-700)' }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: svc.color, flexShrink: 0 }} />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    className="btn btn-sm"
                    style={{ borderRadius: 'var(--radius-full)', background: svc.color + '18', color: svc.color, border: 'none', fontWeight: 600 }}
                    onClick={() => navigate('/appointments')}
                  >
                    Schedule <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Insurance */}
      <section className="section">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2>We Accept Most Insurance Plans</h2>
          <p style={{ marginTop: '12px', color: 'var(--gray-500)' }}>Including Medicare, Medicaid, and most major private insurers.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center', marginTop: '32px' }}>
            {['Medicare', 'Medicaid', 'Blue Cross', 'Aetna', 'Cigna', 'United Health', 'Humana', 'Kaiser', 'Anthem', 'Tricare'].map(ins => (
              <span key={ins} className="badge badge-teal" style={{ fontSize: '14px', padding: '8px 20px' }}>{ins}</span>
            ))}
          </div>
          <p style={{ marginTop: '24px', fontSize: '14px', color: 'var(--gray-500)' }}>
            Not seeing your plan? <span style={{ color: 'var(--brand-teal)', cursor: 'pointer', fontWeight: 600 }} onClick={() => navigate('/contact')}>Contact us</span> to verify coverage.
          </p>
        </div>
      </section>
    </div>
  )
}
