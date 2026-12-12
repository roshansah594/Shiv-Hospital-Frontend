import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Calendar, ChevronRight, ChevronLeft, Clock, User, CheckCircle, AlertCircle, MapPin } from 'lucide-react'
import { doctorsApi, type Doctor } from '../api/doctors'
import { appointmentsApi } from '../api/appointments'
import { HOSPITAL_ADDRESS } from '../constants/hospital'
import './AppointmentsPage.css'

const initialDoctors = [
  { id: 1, name: 'Dr. Arbind Patel', specialty: 'Chief Executive Officer' },
  { id: 2, name: 'Dr. Basant Kumar Patel', specialty: 'Chief Medical Officer' },
  { id: 3, name: 'Ms. Shalika Yadav', specialty: 'Chief Nursing Officer' },
  { id: 4, name: 'Mr. Anil Kumar', specialty: 'Chief Operating Officer' },
]

const defaultTimeSlots = ['8:00 AM', '9:00 AM', '10:00 AM', '10:30 AM', '11:00 AM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '4:30 PM']

const visitTypes = ['New Patient', 'Follow-Up', 'Annual Physical', 'Urgent Concern', 'Telehealth']

type Step = 1 | 2 | 3 | 4

export interface AppointmentRecord {
  id: string
  rawId?: number
  patient: string
  doctor: string
  time: string
  type: string
  status: 'Scheduled' | 'Checked In' | 'In Progress' | 'Completed' | 'Cancelled' | 'No Show'
  department?: string
  date?: string
  tokenNumber?: string
}

interface FormData {
  doctorId?: number
  doctor: string
  visitType: string
  date: string
  time: string
  firstName: string
  lastName: string
  dob: string
  phone: string
  email: string
  insurance: string
  reason: string
}

interface AppointmentRouteState {
  fromPortal?: boolean
  prefill?: Partial<Pick<FormData, 'firstName' | 'lastName' | 'dob' | 'phone' | 'email' | 'insurance'>>
}

function getLocalDateString(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export default function AppointmentsPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const routeState = (location.state as AppointmentRouteState | null) ?? null
  const prefill = routeState?.prefill
  const fromPortal = Boolean(routeState?.fromPortal)

  const [step, setStep] = useState<Step>(1)
  const [doctorList, setDoctorList] = useState(initialDoctors)
  const [slots, setSlots] = useState<string[]>(defaultTimeSlots)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmedAppointment, setConfirmedAppointment] = useState<any | null>(null)
  const [form, setForm] = useState<FormData>({
    doctor: '',
    visitType: '',
    date: '',
    time: '',
    firstName: prefill?.firstName || '',
    lastName: prefill?.lastName || '',
    dob: prefill?.dob || '',
    phone: prefill?.phone || '',
    email: prefill?.email || '',
    insurance: prefill?.insurance || '',
    reason: '',
  })
  const [submitted, setSubmitted] = useState(false)

  const getFilteredSlots = (allSlots: string[], selectedDate: string) => {
    if (!selectedDate) return allSlots

    const now = new Date()
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

    // If selected date is in the future, all doctor slots are valid
    if (selectedDate !== todayStr) {
      return allSlots
    }

    // Selected date is TODAY: Filter out past time slots
    const currentM = now.getHours() * 60 + now.getMinutes()

    return allSlots.filter((slot) => {
      const match = slot.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i)
      if (!match) return false
      let [_, hStr, mStr, meridiem] = match
      let h = parseInt(hStr, 10)
      const m = parseInt(mStr, 10)
      if (meridiem) {
        if (meridiem.toUpperCase() === 'PM' && h < 12) h += 12
        if (meridiem.toUpperCase() === 'AM' && h === 12) h = 0
      }
      const slotMinutes = h * 60 + m
      return slotMinutes > currentM + 15 // At least 15 minutes ahead of current time
    })
  }

  const activeSlots = getFilteredSlots(slots, form.date)

  const parseTimeToISO = (dateStr: string, timeStr: string) => {
    const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i)
    if (match) {
      let [_, hStr, mStr, meridiem] = match
      let h = parseInt(hStr, 10)
      const m = parseInt(mStr, 10)
      if (meridiem) {
        if (meridiem.toUpperCase() === 'PM' && h < 12) h += 12
        if (meridiem.toUpperCase() === 'AM' && h === 12) h = 0
      }
      return `${dateStr}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`
    }
    return `${dateStr}T09:00:00`
  }

  useEffect(() => {
    doctorsApi.list({ accepting: true })
      .then((docs: Doctor[]) => {
        if (docs && docs.length > 0) {
          setDoctorList(docs.map((d: Doctor) => ({
            id: d.id,
            name: d.name,
            specialty: d.specialty,
          })))
        }
      })
      .catch(() => { /* keep default */ })
  }, [])

  // Dynamic slot loading when doctor and date change
  useEffect(() => {
    if (form.doctorId && form.date) {
      setLoadingSlots(true)
      appointmentsApi.getSlots(form.doctorId, form.date)
        .then((res) => {
          if (res && res.availableSlots && res.availableSlots.length > 0) {
            setSlots(res.availableSlots)
          } else {
            setSlots([])
          }
        })
        .catch(() => {
          setSlots(defaultTimeSlots)
        })
        .finally(() => setLoadingSlots(false))
    }
  }, [form.doctorId, form.date])

  const update = (field: keyof FormData, value: string | number) => {
    setForm(prev => {
      const next = { ...prev, [field]: value }
      if (field === 'date') {
        // If date changes, check if previous time is still in filtered slots
        const remaining = getFilteredSlots(slots, String(value))
        if (!remaining.includes(next.time)) {
          next.time = ''
        }
      }
      return next
    })
  }

  const handleDoctorSelect = (docName: string) => {
    const selectedDoc = doctorList.find(d => d.name === docName)
    setForm(prev => ({
      ...prev,
      doctor: docName,
      doctorId: selectedDoc?.id,
    }))
  }

  const canProceed1 = form.doctor && form.visitType
  const canProceed2 = form.date && form.time && activeSlots.includes(form.time)
  const canProceed3 = form.firstName && form.lastName && form.dob && /^\d{10}$/.test(form.phone) && form.email

  const handleSubmit = async () => {
    setError(null)
    if (!/^\d{10}$/.test(form.phone)) {
      setError('Enter a valid 10-digit mobile number.')
      return
    }
    setSubmitting(true)

    try {
      const visitTypeMap: Record<string, string> = {
        'New Patient': 'NEW_PATIENT',
        'Follow-Up': 'FOLLOW_UP',
        'Annual Physical': 'ANNUAL_PHYSICAL',
        'Urgent Concern': 'URGENT_CONCERN',
        'Telehealth': 'TELEHEALTH',
      }

      const selectedDoc = doctorList.find(d => d.name === form.doctor || d.id === form.doctorId)
      const doctorId = selectedDoc?.id || form.doctorId || 1

      const result: any = await appointmentsApi.create({
        doctorId,
        dateTime: parseTimeToISO(form.date, form.time),
        visitType: visitTypeMap[form.visitType] || 'NEW_PATIENT',
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        dateOfBirth: form.dob,
        phone: form.phone.trim(),
        email: form.email.trim(),
        insurance: form.insurance?.trim() || undefined,
        reason: form.reason?.trim() || undefined,
      })

      // Successfully saved to MySQL backend!
      setConfirmedAppointment(result)

      // Also persist in local storage for browser cache reactivity
      const localRecord: AppointmentRecord = {
        id: result?.appointmentNumber || `A-${Date.now().toString().slice(-6)}`,
        patient: `${form.firstName} ${form.lastName}`,
        doctor: form.doctor,
        time: `${form.date} ${form.time}`,
        type: form.visitType,
        status: 'Scheduled',
        tokenNumber: result?.tokenNumber,
      }
      const stored = window.localStorage.getItem('shiv-hospital-appointments')
      let list: AppointmentRecord[] = []
      if (stored) {
        try {
          const parsed = JSON.parse(stored)
          if (Array.isArray(parsed)) list = parsed
        } catch { /* ignore */ }
      }
      window.localStorage.setItem('shiv-hospital-appointments', JSON.stringify([...list, localRecord]))

      setSubmitting(false)
      setSubmitted(true)
      setStep(4)
    } catch (err: any) {
      console.error('Appointment booking failed:', err)
      setError(err?.message || 'Could not schedule appointment. Please check details or choose another slot.')
      setSubmitting(false)
    }
  }

  const steps = [
    { num: 1, label: 'Select Doctor' },
    { num: 2, label: 'Pick Date & Time' },
    { num: 3, label: 'Your Information' },
    { num: 4, label: 'Confirmation' },
  ]

  if (submitted && step === 4) {
    const aptNumber = confirmedAppointment?.appointmentNumber || confirmedAppointment?.id || 'APT-000001'
    const tokenNo = confirmedAppointment?.tokenNumber || 'T-001'
    const patUid = confirmedAppointment?.patient?.patientUid

    return (
      <div>
        <div className="page-hero">
          <div className="container page-hero-content">
            <h1>Schedule an Appointment</h1>
          </div>
        </div>
        <section className="section">
          <div className="container" style={{ maxWidth: '580px' }}>
            <div className="card" style={{ padding: '48px', textAlign: 'center', border: '1px solid var(--gray-200)' }}>
              <div style={{ width: '80px', height: '80px', background: 'var(--success-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                <CheckCircle size={40} color="var(--success)" />
              </div>
              <h2 style={{ color: 'var(--success)' }}>Appointment Confirmed!</h2>
              <p style={{ marginTop: '12px', fontSize: '15px' }}>
                Your appointment with <strong>{form.doctor}</strong> has been saved in the hospital system.
              </p>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', margin: '20px 0' }}>
                <div style={{ background: 'var(--brand-teal-light)', color: 'var(--brand-teal)', padding: '8px 16px', borderRadius: 'var(--radius-sm)', fontWeight: 700, fontSize: '14px' }}>
                  ID: {aptNumber}
                </div>
                <div style={{ background: '#fef3c7', color: '#b45309', padding: '8px 16px', borderRadius: 'var(--radius-sm)', fontWeight: 700, fontSize: '14px' }}>
                  Daily Token: {tokenNo}
                </div>
              </div>

              <div style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius-md)', padding: '20px', marginTop: '16px', textAlign: 'left' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
                  <div style={{ display: 'flex', gap: '12px' }}><Calendar size={16} color="var(--brand-teal)" /><span><strong>Date & Time:</strong> {form.date} at {form.time}</span></div>
                  <div style={{ display: 'flex', gap: '12px' }}><User size={16} color="var(--brand-teal)" /><span><strong>Patient:</strong> {form.firstName} {form.lastName} {patUid ? `(${patUid})` : ''}</span></div>
                  <div style={{ display: 'flex', gap: '12px' }}><Clock size={16} color="var(--brand-teal)" /><span><strong>Consultation Type:</strong> {form.visitType}</span></div>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <MapPin size={16} color="var(--brand-teal)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>
                      <strong>Location:</strong>{' '}
                      <a href={HOSPITAL_ADDRESS.mapUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--brand-teal)', fontWeight: 600 }}>
                        {HOSPITAL_ADDRESS.full}
                      </a>
                    </span>
                  </div>
                </div>
              </div>

              <div className="alert alert-info" style={{ marginTop: '20px', textAlign: 'left' }}>
                <AlertCircle size={16} />
                <span>Confirmation sent to <strong>{form.email}</strong>. Please arrive 15 minutes before your token time.</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '24px', flexWrap: 'wrap' }}>
                {fromPortal && (
                  <button className="btn btn-outline" onClick={() => navigate('/patient-portal')}>
                    Back to Patient Portal
                  </button>
                )}
                <button className="btn btn-primary" onClick={() => {
                  setSubmitted(false)
                  setConfirmedAppointment(null)
                  setStep(1)
                  setForm({
                    doctor: '',
                    visitType: '',
                    date: '',
                    time: '',
                    firstName: prefill?.firstName || '',
                    lastName: prefill?.lastName || '',
                    dob: prefill?.dob || '',
                    phone: prefill?.phone || '',
                    email: prefill?.email || '',
                    insurance: prefill?.insurance || '',
                    reason: '',
                  })
                }}>
                  Book Another Appointment
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div>
      <div className="page-hero">
        <div className="container page-hero-content">
          <div className="section-label" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}><Calendar size={14} /> Appointments</div>
          <h1 style={{ marginTop: '8px' }}>Schedule an Appointment</h1>
          <p style={{ marginTop: '12px', maxWidth: '480px' }}>Book online in minutes. Same-day appointments often available.</p>
        </div>
      </div>

      <section className="section" style={{ background: 'var(--gray-50)', paddingTop: '40px' }}>
        <div className="container" style={{ maxWidth: '720px' }}>
          {/* Step indicator */}
          <div className="appointment-steps" style={{ display: 'flex', justifyContent: 'center', marginBottom: '40px', gap: '0' }}>
            {steps.map((s, i) => (
              <div key={s.num} className="appointment-step" style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '50%',
                    background: step >= s.num ? 'var(--brand-teal)' : '#fff',
                    border: `2px solid ${step >= s.num ? 'var(--brand-teal)' : 'var(--gray-200)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: step >= s.num ? '#fff' : 'var(--gray-400)',
                    fontWeight: 700, fontSize: '14px',
                  }}>{s.num}</div>
                  <span className="appointment-step__label" style={{ fontSize: '11px', fontWeight: 500, color: step >= s.num ? 'var(--brand-teal)' : 'var(--gray-400)', whiteSpace: 'nowrap' }}>{s.label}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className="appointment-step__connector" style={{ width: '80px', height: '2px', background: step > s.num ? 'var(--brand-teal)' : 'var(--gray-200)', margin: '0 8px', marginBottom: '22px' }} />
                )}
              </div>
            ))}
          </div>

          <div className="card" style={{ padding: '36px', border: '1px solid var(--gray-200)' }}>
            {/* Step 1 */}
            {step === 1 && (
              <div>
                <h3 style={{ marginBottom: '24px' }}>Choose Your Doctor & Visit Type</h3>
                <div className="form-group" style={{ marginBottom: '24px' }}>
                  <label htmlFor="appt-doctor">Select Doctor</label>
                  <select id="appt-doctor" className="input" value={form.doctor} onChange={e => handleDoctorSelect(e.target.value)}>
                    <option value="">-- Select a physician --</option>
                    {doctorList.map(d => <option key={d.id} value={d.name}>{d.name} — {d.specialty}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: '24px' }}>
                  <label>Visit Type</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '8px' }}>
                    {visitTypes.map(vt => (
                      <button
                        key={vt}
                        onClick={() => update('visitType', vt)}
                        className="btn btn-sm"
                        style={{
                          borderRadius: 'var(--radius-full)',
                          background: form.visitType === vt ? 'var(--brand-teal)' : '#fff',
                          color: form.visitType === vt ? '#fff' : 'var(--gray-600)',
                          border: `1px solid ${form.visitType === vt ? 'var(--brand-teal)' : 'var(--gray-200)'}`,
                        }}
                      >
                        {vt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <div>
                <h3 style={{ marginBottom: '24px' }}>Select Date & Time</h3>
                <div className="form-group" style={{ marginBottom: '24px' }}>
                  <label htmlFor="appt-date">Preferred Date</label>
                  <input
                    id="appt-date"
                    type="date"
                    className="input"
                    value={form.date}
                    min={getLocalDateString()}
                    onChange={e => update('date', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Available Time Slots {loadingSlots ? '(Checking availability...)' : ''}</label>
                  {!form.date ? (
                    <div style={{ marginTop: '10px', fontSize: '13px', color: 'var(--gray-500)' }}>
                      Please select a preferred date above to view open consultation slots.
                    </div>
                  ) : activeSlots.length === 0 ? (
                    <div className="alert alert-info" style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <AlertCircle size={16} />
                      <span>
                        All appointment consultation slots for {form.date} have concluded or are in the past. Please select tomorrow or an upcoming date.
                      </span>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginTop: '10px' }}>
                      {activeSlots.map(slot => (
                        <button
                          key={slot}
                          onClick={() => update('time', slot)}
                          className="btn btn-sm"
                          style={{
                            borderRadius: 'var(--radius-md)',
                            background: form.time === slot ? 'var(--brand-teal)' : '#fff',
                            color: form.time === slot ? '#fff' : 'var(--gray-600)',
                            border: `1px solid ${form.time === slot ? 'var(--brand-teal)' : 'var(--gray-200)'}`,
                            justifyContent: 'center',
                          }}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 3 */}
            {step === 3 && (
              <div>
                <h3 style={{ marginBottom: '24px' }}>Your Information</h3>
                {error && (
                  <div className="alert alert-danger" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertCircle size={18} />
                    <span>{error}</span>
                  </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                  <div className="form-group">
                    <label htmlFor="appt-fname">First Name *</label>
                    <input id="appt-fname" className="input" value={form.firstName} onChange={e => update('firstName', e.target.value)} placeholder="First name" />
                  </div>
                  <div className="form-group">
                    <label htmlFor="appt-lname">Last Name *</label>
                    <input id="appt-lname" className="input" value={form.lastName} onChange={e => update('lastName', e.target.value)} placeholder="Last name" />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                  <div className="form-group">
                    <label htmlFor="appt-dob">Date of Birth *</label>
                    <input id="appt-dob" type="date" className="input" value={form.dob} onChange={e => update('dob', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="appt-phone">Phone *</label>
                    <input id="appt-phone" type="tel" inputMode="numeric" maxLength={10} pattern="[0-9]{10}" className="input" value={form.phone} onChange={e => update('phone', e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile number" />
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label htmlFor="appt-email">Email Address *</label>
                  <input id="appt-email" type="email" className="input" value={form.email} onChange={e => update('email', e.target.value)} placeholder="you@example.com" />
                </div>
                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label htmlFor="appt-insurance">Insurance Provider</label>
                  <input id="appt-insurance" className="input" value={form.insurance} onChange={e => update('insurance', e.target.value)} placeholder="e.g. Blue Cross, Aetna" />
                </div>
                <div className="form-group">
                  <label htmlFor="appt-reason">Reason for Visit</label>
                  <textarea id="appt-reason" className="input" rows={3} value={form.reason} onChange={e => update('reason', e.target.value)} placeholder="Briefly describe your symptoms or reason for the visit..." style={{ resize: 'vertical' }} />
                </div>
              </div>
            )}

            {/* Navigation */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px' }}>
              {step > 1 ? (
                <button className="btn btn-outline" onClick={() => setStep(s => (s - 1) as Step)}>
                  <ChevronLeft size={16} /> Back
                </button>
              ) : <div />}
              {step < 3 ? (
                <button
                  className="btn btn-primary"
                  disabled={step === 1 ? !canProceed1 : !canProceed2}
                  onClick={() => setStep(s => (s + 1) as Step)}
                >
                  Continue <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  className="btn btn-primary"
                  disabled={!canProceed3 || submitting}
                  onClick={handleSubmit}
                >
                  {submitting ? 'Confirming...' : 'Confirm Appointment'} <CheckCircle size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
