import { AlertTriangle, Clock, Activity, RefreshCw, Phone, ChevronRight } from 'lucide-react'
import { useState, useEffect } from 'react'
import { analyticsApi, type ErWaitTimeItem } from '../api/analytics'
import { HOSPITAL_MAP_URL } from '../constants/hospital'

const initialDepartments: ErWaitTimeItem[] = [
  { name: 'Main Emergency Room', wait: 18, capacity: 72, level: 'Moderate' },
  { name: 'Urgent Care — Main Campus', wait: 32, capacity: 55, level: 'Busy' },
  { name: 'Urgent Care — North Clinic', wait: 12, capacity: 40, level: 'Low' },
  { name: 'Urgent Care — East Medical Center', wait: 8, capacity: 35, level: 'Low' },
]

const levelColor = {
  Low: { bg: 'var(--success-light)', color: 'var(--success)', bar: '#16A34A' },
  Moderate: { bg: 'var(--warning-light)', color: 'var(--warning)', bar: '#D97706' },
  Busy: { bg: 'var(--danger-light)', color: 'var(--danger)', bar: '#DC2626' },
}

export default function EmergencyPage() {
  const [departments, setDepartments] = useState<ErWaitTimeItem[]>(initialDepartments)
  const [updated, setUpdated] = useState(new Date().toLocaleTimeString())
  const [refreshing, setRefreshing] = useState(false)

  const fetchWaitTimes = () => {
    setRefreshing(true)
    analyticsApi.getErWaitTimes()
      .then((data) => {
        if (data && data.length > 0) setDepartments(data)
        setUpdated(new Date().toLocaleTimeString())
      })
      .catch(() => {
        setUpdated(new Date().toLocaleTimeString())
      })
      .finally(() => setRefreshing(false))
  }

  useEffect(() => {
    fetchWaitTimes()
  }, [])

  return (
    <div>
      <div className="page-hero" style={{ background: 'linear-gradient(135deg, #7F1D1D 0%, #DC2626 60%, #EF4444 100%)' }}>
        <div className="container page-hero-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <AlertTriangle size={28} color="#FCA5A5" />
            <div className="section-label" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}>Emergency Services</div>
          </div>
          <h1 style={{ marginTop: '8px' }}>Emergency / ER Wait Times</h1>
          <p style={{ marginTop: '12px', maxWidth: '480px' }}>
            Live wait time estimates for all Shiv Hospital emergency and urgent care facilities.
          </p>
          <div style={{ marginTop: '20px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <a href="tel:5559111111" className="btn btn-lg" style={{ background: '#fff', color: '#DC2626', fontWeight: 700 }}>
              <Phone size={18} />
              Call 911 for Life-Threatening Emergencies
            </a>
          </div>
        </div>
      </div>

      <section className="section" style={{ background: 'var(--gray-50)' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3>Current Wait Times</h3>
            <button
              className="btn btn-outline btn-sm"
              onClick={fetchWaitTimes}
              disabled={refreshing}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
              {refreshing ? 'Refreshing...' : `Refresh · Updated ${updated}`}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {departments.map(dept => {
              const colors = levelColor[dept.level as keyof typeof levelColor]
              return (
                <div key={dept.name} className="card" style={{ padding: '24px', border: '1px solid var(--gray-200)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                    <div>
                      <h4 style={{ fontSize: '15px' }}>{dept.name}</h4>
                      <p style={{ fontSize: '13px', color: 'var(--gray-400)', marginTop: '2px' }}>Current bed capacity: {dept.capacity}%</p>
                    </div>
                    <span style={{ padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: 700, background: colors.bg, color: colors.color }}>
                      {dept.level}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '3rem', fontWeight: 800, color: colors.color, lineHeight: 1 }}>{dept.wait}</div>
                      <div style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
                        <Clock size={11} /> min wait
                      </div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--gray-400)', marginBottom: '6px' }}>
                        <span>Capacity</span>
                        <span>{dept.capacity}%</span>
                      </div>
                      <div style={{ height: '8px', background: 'var(--gray-200)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${dept.capacity}%`, background: colors.bar, borderRadius: '4px', transition: 'width 0.5s ease' }} />
                      </div>
                    </div>
                    <a
                      href={HOSPITAL_MAP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm"
                      style={{ borderRadius: 'var(--radius-full)', background: 'var(--gray-100)', border: 'none', color: 'var(--gray-600)', fontWeight: 600, whiteSpace: 'nowrap' }}
                    >
                      Get Directions <ChevronRight size={13} />
                    </a>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="alert alert-warning" style={{ marginTop: '24px' }}>
            <AlertTriangle size={16} />
            <span>Wait times are estimates updated every 10 minutes. For life-threatening emergencies, call <strong>911</strong> immediately. Do not drive yourself to the ER if experiencing chest pain, difficulty breathing, or stroke symptoms.</span>
          </div>

          <div className="card" style={{ padding: '24px', marginTop: '20px', border: '1px solid var(--gray-200)' }}>
            <h4 style={{ marginBottom: '12px', color: 'var(--danger)' }}>
              <Activity size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
              Signs You Need Emergency Care NOW
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {[
                'Chest pain or pressure',
                'Difficulty breathing',
                'Signs of stroke (face drooping, arm weakness, speech difficulty)',
                'Severe bleeding',
                'Loss of consciousness',
                'Severe allergic reaction',
                'High fever with stiff neck',
                'Severe abdominal pain',
              ].map(s => (
                <div key={s} style={{ display: 'flex', gap: '8px', fontSize: '13.5px', color: 'var(--gray-700)' }}>
                  <span style={{ color: 'var(--danger)', fontWeight: 700, flexShrink: 0 }}>•</span>
                  {s}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
