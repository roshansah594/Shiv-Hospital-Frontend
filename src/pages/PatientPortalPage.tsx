import { useEffect, useState } from 'react'
import {
  User,
  Lock,
  FileText,
  Calendar,
  CalendarPlus,
  Pill,
  Activity,
  CreditCard,
  Bell,
  LogOut,
  ChevronRight,
  CheckCircle,
  KeyRound,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  Download,
  Sparkles,
  X,
} from 'lucide-react'
import { authApi } from '../api/auth'
import { patientsApi, type PatientPortalData } from '../api/patients'
import {
  laboratoryApi,
  type HospitalLabNotification,
  type ManagedLabReport,
} from '../api/laboratory'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

type Screen = 'login' | 'register' | 'register-otp' | 'forgot' | 'forgot-otp' | 'reset-password' | 'portal'

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatTime(value: string): string {
  return new Date(value).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(value)
}

function formatStatus(value: string): string {
  return value
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function PortalEmptyState({ message }: { message: string }) {
  return (
    <div className="card" style={{ padding: '48px', textAlign: 'center', border: '1px solid var(--gray-200)', color: 'var(--gray-500)' }}>
      <p>{message}</p>
    </div>
  )
}

export default function PatientPortalPage() {
  const { user, loading: authLoading, login: authLogin, logout: authLogout } = useAuth()
  const navigate = useNavigate()
  const [screen, setScreen] = useState<Screen>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [portalData, setPortalData] = useState<PatientPortalData | null>(null)
  const [portalLoading, setPortalLoading] = useState(false)
  const [portalLoadedForUserId, setPortalLoadedForUserId] = useState<number | null>(null)
  const [portalLoadError, setPortalLoadError] = useState('')
  const [portalReload, setPortalReload] = useState(0)
  const [publishedReports, setPublishedReports] = useState<ManagedLabReport[]>([])
  const [patientNotifications, setPatientNotifications] = useState<HospitalLabNotification[]>([])
  const [labCategoryFilter, setLabCategoryFilter] = useState('All')
  const [labSortOrder, setLabSortOrder] = useState<'desc' | 'asc'>('desc')
  const [selectedLabReport, setSelectedLabReport] = useState<ManagedLabReport | null>(null)
  const [patientFilePreviewUrl, setPatientFilePreviewUrl] = useState<string | null>(null)
  const [patientFileLoading, setPatientFileLoading] = useState(false)

  const isPatientSession = !authLoading && Boolean(
    user && user.roles.includes('Patient') && !user.roles.some((role) => role !== 'Patient')
  )
  const activeScreen: Screen = isPatientSession && screen === 'login' ? 'portal' : screen
  const isPortalLoading =
    portalLoading ||
    (activeScreen === 'portal' && Boolean(user?.id) && portalLoadedForUserId !== user?.id && !portalLoadError)

  // Registration state
  const [showRegPassword, setShowRegPassword] = useState(false)
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false)
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [regForm, setRegForm] = useState({
    fullName: '',
    mrn: '',
    dob: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [regOtp, setRegOtp] = useState('')
  const [regPatientName, setRegPatientName] = useState('')

  // Forgot password state
  const [forgotIdentifier, setForgotIdentifier] = useState('')
  const [forgotOtp, setForgotOtp] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')

  useEffect(() => {
    if (activeScreen !== 'portal' || !user?.id) return

    let active = true
    Promise.all([
      patientsApi.getMyPortalData(),
      laboratoryApi.listPatientPublishedReports().catch(() => [] as ManagedLabReport[]),
      laboratoryApi.listPatientNotifications().catch(() => [] as HospitalLabNotification[]),
    ])
      .then(([data, reports, notifs]) => {
        if (active) {
          setPortalData(data)
          setPublishedReports(reports)
          setPatientNotifications(notifs)
          setPortalLoadError('')
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setPortalData(null)
          setPortalLoadError(
            err instanceof Error ? err.message : 'Unable to load your patient records.'
          )
        }
      })
      .finally(() => {
        if (active) {
          setPortalLoadedForUserId(user.id)
          setPortalLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [activeScreen, user?.id, portalReload])

  const handleLogin = async () => {
    if (!username || !password) {
      setError('Please enter your email, employee ID, patient MRN, and password.')
      return
    }
    setError('')
    setSuccessMsg('')
    setSubmitting(true)

    try {
      const res = await authApi.login(username.trim(), password)
      if (res.user.roles.length === 0) {
        throw new Error('This account has no portal role assigned. Please contact an administrator.')
      }
      if (res.user.roles.some((role) => role !== 'Patient')) {
        authLogin(res.accessToken, res.user)
        navigate('/admin')
        return
      }
      authLogin(res.accessToken, res.user)
      setPortalData(null)
      setPortalLoadError('')
      setPortalLoading(true)
      setScreen('portal')
    } catch (err: any) {
      setError(err?.message || 'Invalid credentials. Please verify your login details.')
    } finally {
      setSubmitting(false)
    }
  }

  // Step 1: Request Registration OTP
  const handleRequestRegisterOtp = async () => {
    setError('')
    setSuccessMsg('')

    if (!regForm.mrn.trim()) {
      setError('Hospital MRN / Patient ID is required.')
      return
    }
    if (!regForm.dob) {
      setError('Date of birth is required to verify your medical record.')
      return
    }
    if (!regForm.fullName.trim()) {
      setError('Full Name is required.')
      return
    }
    if (!regForm.email.trim()) {
      setError('Email address is required and must match your hospital record.')
      return
    }
    if (!/^\d{10}$/.test(regForm.phone)) {
      setError('Enter a valid 10-digit mobile number.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regForm.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    if (regForm.password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (!/[A-Z]/.test(regForm.password)) {
      setError('Password must contain at least one uppercase letter.')
      return
    }
    if (!/[a-z]/.test(regForm.password)) {
      setError('Password must contain at least one lowercase letter.')
      return
    }
    if (!/[0-9]/.test(regForm.password)) {
      setError('Password must contain at least one number.')
      return
    }
    if (regForm.password !== regForm.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const res = await authApi.requestPatientRegisterOtp({
        mrn: regForm.mrn.trim(),
        dob: regForm.dob,
        phone: regForm.phone.trim(),
        email: regForm.email.trim(),
      })
      setRegPatientName(res.patientName || 'Patient')
      setSuccessMsg(res.message)
      setRegOtp('')
      setScreen('register-otp')
    } catch (err: any) {
      setError(err?.message || 'Verification failed. Please check your MRN and Date of Birth.')
    } finally {
      setSubmitting(false)
    }
  }

  // Step 2: Complete Registration with OTP
  const handleCompleteRegistration = async () => {
    setError('')
    setSuccessMsg('')

    if (!regOtp.trim() || regOtp.trim().length < 4) {
      setError('Please enter the 6-digit OTP code sent to your email address.')
      return
    }
    if (!/^\d{10}$/.test(regForm.phone)) {
      setError('Enter a valid 10-digit mobile number.')
      return
    }

    setSubmitting(true)
    try {
      const res = await authApi.completePatientRegistration({
        mrn: regForm.mrn.trim(),
        otp: regOtp.trim(),
        password: regForm.password,
        email: regForm.email.trim(),
        phone: regForm.phone.trim(),
      })

      setSuccessMsg(res.message || 'Account registered successfully! Please log in.')
      setUsername('')
      setPassword('')
      setShowLoginPassword(false)
      setRegForm({
        fullName: '',
        mrn: '',
        dob: '',
        phone: '',
        email: '',
        password: '',
        confirmPassword: '',
      })
      setRegOtp('')
      setRegPatientName('')
      setShowRegPassword(false)
      setShowRegConfirmPassword(false)
      setScreen('login')
    } catch (err: any) {
      setError(err?.message || 'OTP verification failed. Please check the code and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // Step 1 Forgot Password: Request Reset OTP
  const handleRequestForgotOtp = async () => {
    setError('')
    setSuccessMsg('')

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotIdentifier.trim())) {
      setError('Please enter a valid email address registered to your account.')
      return
    }

    setSubmitting(true)
    try {
      const res = await authApi.requestForgotPassword(forgotIdentifier.trim())
      setSuccessMsg(res.message)
      setScreen('forgot-otp')
    } catch (err: any) {
      setError(err?.message || 'Could not process request.')
    } finally {
      setSubmitting(false)
    }
  }

  // Step 2 Forgot Password: Verify OTP
  const handleVerifyForgotOtp = async () => {
    setError('')
    setSuccessMsg('')

    if (!forgotOtp.trim()) {
      setError('Please enter the 6-digit verification code.')
      return
    }

    setSubmitting(true)
    try {
      const res = await authApi.verifyResetOtp(forgotIdentifier.trim(), forgotOtp.trim())
      setResetToken(res.resetToken)
      setScreen('reset-password')
    } catch (err: any) {
      setError(err?.message || 'Invalid or expired OTP code.')
    } finally {
      setSubmitting(false)
    }
  }

  // Step 3 Forgot Password: Reset with new password
  const handleResetPassword = async () => {
    setError('')
    setSuccessMsg('')

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const res = await authApi.resetPassword(resetToken, newPassword)
      setSuccessMsg(res.message || 'Password reset successfully! Please sign in with your new password.')
      setUsername('')
      setPassword('')
      setScreen('login')
    } catch (err: any) {
      setError(err?.message || 'Password reset failed. Please request a new link.')
    } finally {
      setSubmitting(false)
    }
  }

  // ═══════════════════════════════════════════════════════════
  // SCREEN: REGISTER
  // ═══════════════════════════════════════════════════════════
  if (activeScreen === 'register') {
    return (
      <div key="screen-register">
        <div className="page-hero">
          <div className="container page-hero-content">
            <div className="section-label" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}><ShieldCheck size={14} /> New Portal Registration</div>
            <h1 style={{ marginTop: '8px' }}>Patient Registration</h1>
            <p style={{ marginTop: '12px' }}>Link your hospital medical record to an online patient portal account.</p>
          </div>
        </div>
        <section className="section" style={{ background: 'var(--gray-50)' }}>
          <div className="container" style={{ maxWidth: '520px' }}>
            <div className="card" style={{ padding: '36px', border: '1px solid var(--gray-200)' }}>
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <div style={{ width: '56px', height: '56px', background: 'var(--brand-teal-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: 'var(--brand-teal)' }}>
                  <User size={26} />
                </div>
                <h3>Verify Hospital Record</h3>
                <p style={{ fontSize: '14px', marginTop: '4px', color: 'var(--gray-500)' }}>
                  Enter your hospital MRN (e.g. PAT-000001) and Date of Birth to link your patient profile.
                </p>
              </div>

              {error && (
                <div className="alert alert-danger" style={{ marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label>Hospital MRN / Patient ID *</label>
                    <input
                      className="input"
                      placeholder="e.g. PAT-000001"
                      value={regForm.mrn}
                      onChange={e => setRegForm({ ...regForm, mrn: e.target.value.toUpperCase() })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Date of Birth *</label>
                    <input
                      type="date"
                      className="input"
                      value={regForm.dob}
                      onChange={e => setRegForm({ ...regForm, dob: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="reg-full-name">Full Name *</label>
                  <input
                    id="reg-full-name"
                    name="reg-full-name"
                    className="input"
                    autoComplete="off"
                    placeholder="Full name as on hospital records"
                    value={regForm.fullName}
                    onChange={e => setRegForm({ ...regForm, fullName: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label>Mobile Number *</label>
                    <input
                      type="tel"
                      className="input"
                      inputMode="numeric"
                      maxLength={10}
                      pattern="[0-9]{10}"
                      placeholder="10-digit mobile number"
                      value={regForm.phone}
                      onChange={e => setRegForm({ ...regForm, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    />
                    <small style={{ display: 'block', marginTop: '4px', color: 'var(--gray-500)' }}>
                      Enter 10 digits without a country code.
                    </small>
                  </div>
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      className="input"
                      placeholder="you@example.com"
                      value={regForm.email}
                      onChange={e => setRegForm({ ...regForm, email: e.target.value })}
                    />
                    <small style={{ display: 'block', marginTop: '4px', color: 'var(--gray-500)' }}>
                      Use the email address registered with the hospital.
                    </small>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label>Password *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        id="reg-password"
                        name="reg-password"
                        type={showRegPassword ? 'text' : 'password'}
                        className="input"
                        autoComplete="new-password"
                        placeholder="8+ chars, uppercase, lowercase, number"
                        value={regForm.password}
                        onChange={e => setRegForm({ ...regForm, password: e.target.value })}
                        onCopy={e => e.preventDefault()}
                        onCut={e => e.preventDefault()}
                        style={{ paddingRight: '36px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        style={{
                          position: 'absolute',
                          right: '8px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--gray-400)',
                          display: 'flex',
                          alignItems: 'center',
                          padding: '4px',
                        }}
                      >
                        {showRegPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Confirm Password *</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        id="reg-confirm-password"
                        name="reg-confirm-password"
                        type={showRegConfirmPassword ? 'text' : 'password'}
                        className="input"
                        autoComplete="new-password"
                        placeholder="Confirm password"
                        value={regForm.confirmPassword}
                        onChange={e => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                        onPaste={e => e.preventDefault()}
                        onDrop={e => e.preventDefault()}
                        style={{ paddingRight: '36px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                        style={{
                          position: 'absolute',
                          right: '8px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--gray-400)',
                          display: 'flex',
                          alignItems: 'center',
                          padding: '4px',
                        }}
                      >
                        {showRegConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {regForm.confirmPassword && (
                      <div style={{ fontSize: '11px', marginTop: '4px', fontWeight: 500, color: regForm.password === regForm.confirmPassword ? 'var(--success)' : '#e11d48' }}>
                        {regForm.password === regForm.confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                      </div>
                    )}
                  </div>
                </div>
                <small style={{ color: 'var(--gray-500)' }}>
                  Use at least 8 characters, including an uppercase letter, a lowercase letter, and a number.
                </small>

                <button
                  className="btn btn-primary"
                  style={{ justifyContent: 'center', marginTop: '8px' }}
                  onClick={handleRequestRegisterOtp}
                  disabled={submitting}
                >
                  {submitting ? 'Verifying...' : 'Verify & Send OTP'} <ChevronRight size={16} />
                </button>
              </div>

              <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '13px' }}>
                <span
                  style={{ color: 'var(--brand-teal)', cursor: 'pointer', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  onClick={() => { setError(''); setSuccessMsg(''); setUsername(''); setPassword(''); setScreen('login'); }}
                >
                  <ArrowLeft size={14} /> Back to Sign In
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    )
  }

  // ═══════════════════════════════════════════════════════════
  // SCREEN: REGISTER OTP VERIFICATION
  // ═══════════════════════════════════════════════════════════
  if (activeScreen === 'register-otp') {
    return (
      <div>
        <div className="page-hero">
          <div className="container page-hero-content">
            <h1 style={{ marginTop: '8px' }}>Enter Verification Code</h1>
            <p style={{ marginTop: '12px' }}>Verify your identity to activate your portal account.</p>
          </div>
        </div>
        <section className="section" style={{ background: 'var(--gray-50)' }}>
          <div className="container" style={{ maxWidth: '440px' }}>
            <div className="card" style={{ padding: '36px', border: '1px solid var(--gray-200)', textAlign: 'center' }}>
              <div style={{ width: '56px', height: '56px', background: 'var(--brand-teal-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: 'var(--brand-teal)' }}>
                <KeyRound size={26} />
              </div>
              <h3>Confirm Verification Code</h3>
              <p style={{ fontSize: '14px', marginTop: '6px', color: 'var(--gray-500)' }}>
                A 6-digit OTP code was emailed to the address you entered for <strong>{regPatientName}</strong> ({regForm.mrn}).
              </p>

              {error && (
                <div className="alert alert-danger" style={{ margin: '16px 0', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <div style={{ margin: '20px 0' }}>
                <input
                  className="input"
                  placeholder="Enter 6-digit OTP"
                  style={{ textAlign: 'center', fontSize: '22px', letterSpacing: '4px', fontWeight: 700 }}
                  maxLength={6}
                  value={regOtp}
                  onChange={e => setRegOtp(e.target.value.replace(/\D/g, ''))}
                  onKeyDown={e => e.key === 'Enter' && handleCompleteRegistration()}
                />
              </div>

              <button
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={handleCompleteRegistration}
                disabled={submitting}
              >
                {submitting ? 'Activating...' : 'Activate Account'}
              </button>

              <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span
                  style={{ color: 'var(--gray-500)', cursor: 'pointer' }}
                  onClick={() => { setError(''); setScreen('register'); }}
                >
                  <ArrowLeft size={14} style={{ verticalAlign: 'middle' }} /> Change Info
                </span>
                <span
                  style={{ color: 'var(--brand-teal)', cursor: 'pointer', fontWeight: 600 }}
                  onClick={handleRequestRegisterOtp}
                >
                  Resend OTP
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    )
  }

  // ═══════════════════════════════════════════════════════════
  // SCREEN: FORGOT PASSWORD (STEP 1)
  // ═══════════════════════════════════════════════════════════
  if (activeScreen === 'forgot') {
    return (
      <div>
        <div className="page-hero">
          <div className="container page-hero-content">
            <h1 style={{ marginTop: '8px' }}>Reset Your Password</h1>
            <p style={{ marginTop: '12px' }}>We will send a one-time verification code to recover your account.</p>
          </div>
        </div>
        <section className="section" style={{ background: 'var(--gray-50)' }}>
          <div className="container" style={{ maxWidth: '440px' }}>
            <div className="card" style={{ padding: '36px', border: '1px solid var(--gray-200)' }}>
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <div style={{ width: '56px', height: '56px', background: 'var(--brand-teal-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: 'var(--brand-teal)' }}>
                  <KeyRound size={26} />
                </div>
                <h3>Account Recovery</h3>
                <p style={{ fontSize: '14px', marginTop: '6px', color: 'var(--gray-500)' }}>
                  Enter the email address registered to your account
                </p>
              </div>

              {error && (
                <div className="alert alert-danger" style={{ marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    className="input"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={forgotIdentifier}
                    onChange={e => setForgotIdentifier(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleRequestForgotOtp()}
                  />
                </div>

                <button
                  className="btn btn-primary"
                  style={{ justifyContent: 'center' }}
                  onClick={handleRequestForgotOtp}
                  disabled={submitting}
                >
                  {submitting ? 'Sending...' : 'Send Verification Code'}
                </button>
              </div>

              <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '13px' }}>
                <span
                  style={{ color: 'var(--brand-teal)', cursor: 'pointer', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  onClick={() => { setError(''); setSuccessMsg(''); setUsername(''); setPassword(''); setScreen('login'); }}
                >
                  <ArrowLeft size={14} /> Back to Sign In
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    )
  }

  // ═══════════════════════════════════════════════════════════
  // SCREEN: FORGOT PASSWORD OTP (STEP 2)
  // ═══════════════════════════════════════════════════════════
  if (activeScreen === 'forgot-otp') {
    return (
      <div>
        <div className="page-hero">
          <div className="container page-hero-content">
            <h1 style={{ marginTop: '8px' }}>Verify Code</h1>
            <p style={{ marginTop: '12px' }}>Enter the 6-digit code dispatched to your account.</p>
          </div>
        </div>
        <section className="section" style={{ background: 'var(--gray-50)' }}>
          <div className="container" style={{ maxWidth: '440px' }}>
            <div className="card" style={{ padding: '36px', border: '1px solid var(--gray-200)', textAlign: 'center' }}>
              <div style={{ width: '56px', height: '56px', background: 'var(--brand-teal-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: 'var(--brand-teal)' }}>
                <Lock size={26} />
              </div>
              <h3>Enter Reset Code</h3>
              <p style={{ fontSize: '14px', marginTop: '6px', color: 'var(--gray-500)' }}>
                If an account matches this email, a code was sent to its registered address: <strong>{forgotIdentifier}</strong>
              </p>

              {error && (
                <div className="alert alert-danger" style={{ margin: '16px 0', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <div style={{ margin: '20px 0' }}>
                <input
                  className="input"
                  placeholder="Enter 6-digit OTP"
                  style={{ textAlign: 'center', fontSize: '22px', letterSpacing: '4px', fontWeight: 700 }}
                  maxLength={6}
                  value={forgotOtp}
                  onChange={e => setForgotOtp(e.target.value.replace(/\D/g, ''))}
                  onKeyDown={e => e.key === 'Enter' && handleVerifyForgotOtp()}
                />
              </div>

              <button
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={handleVerifyForgotOtp}
                disabled={submitting}
              >
                {submitting ? 'Verifying...' : 'Verify Code'}
              </button>

              <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '13px' }}>
                <span
                  style={{ color: 'var(--brand-teal)', cursor: 'pointer', fontWeight: 600 }}
                  onClick={handleRequestForgotOtp}
                >
                  Resend Code
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    )
  }

  // ═══════════════════════════════════════════════════════════
  // SCREEN: RESET PASSWORD (STEP 3)
  // ═══════════════════════════════════════════════════════════
  if (activeScreen === 'reset-password') {
    return (
      <div>
        <div className="page-hero">
          <div className="container page-hero-content">
            <h1 style={{ marginTop: '8px' }}>Create New Password</h1>
            <p style={{ marginTop: '12px' }}>Choose a secure password for your portal account.</p>
          </div>
        </div>
        <section className="section" style={{ background: 'var(--gray-50)' }}>
          <div className="container" style={{ maxWidth: '440px' }}>
            <div className="card" style={{ padding: '36px', border: '1px solid var(--gray-200)' }}>
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <div style={{ width: '56px', height: '56px', background: 'var(--brand-teal-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: 'var(--brand-teal)' }}>
                  <ShieldCheck size={26} />
                </div>
                <h3>Set New Password</h3>
                <p style={{ fontSize: '14px', marginTop: '6px', color: 'var(--gray-500)' }}>
                  Must contain 8+ characters, uppercase, lowercase, and numbers
                </p>
              </div>

              {error && (
                <div className="alert alert-danger" style={{ marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group">
                  <label>New Password *</label>
                  <input
                    type="password"
                    className="input"
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    onCopy={e => e.preventDefault()}
                    onCut={e => e.preventDefault()}
                  />
                </div>
                <div className="form-group">
                  <label>Confirm New Password *</label>
                  <input
                    type="password"
                    className="input"
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={confirmNewPassword}
                    onChange={e => setConfirmNewPassword(e.target.value)}
                    onPaste={e => e.preventDefault()}
                    onDrop={e => e.preventDefault()}
                    onKeyDown={e => e.key === 'Enter' && handleResetPassword()}
                  />
                </div>

                <button
                  className="btn btn-primary"
                  style={{ justifyContent: 'center' }}
                  onClick={handleResetPassword}
                  disabled={submitting}
                >
                  {submitting ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    )
  }

  // ═══════════════════════════════════════════════════════════
  // SCREEN: LOGIN
  // ═══════════════════════════════════════════════════════════
  if (activeScreen === 'login') {
    return (
      <div key="screen-login">
        <div className="page-hero">
          <div className="container page-hero-content">
            <div className="section-label" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}><User size={14} /> Secure Access</div>
            <h1 style={{ marginTop: '8px' }}>Patient Portal</h1>
            <p style={{ marginTop: '12px' }}>Access your health records, appointments, and care team.</p>
          </div>
        </div>
        <section className="section" style={{ background: 'var(--gray-50)' }}>
          <div className="container" style={{ maxWidth: '440px' }}>
            <div className="card" style={{ padding: '40px', border: '1px solid var(--gray-200)' }}>
              <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                <div style={{ width: '64px', height: '64px', background: 'var(--brand-teal-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: 'var(--brand-teal)' }}>
                  <Lock size={28} />
                </div>
                <h3>Sign In to Your Portal</h3>
                <p style={{ fontSize: '14px', marginTop: '6px' }}>HIPAA-compliant secure access</p>
              </div>

              {successMsg && (
                <div className="alert alert-success" style={{ marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <CheckCircle size={16} />
                  <span>{successMsg}</span>
                </div>
              )}

              {error && (
                <div className="alert alert-danger" style={{ marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group">
                  <label htmlFor="portal-username">Email, Employee ID, or Patient MRN</label>
                  <input
                    key="portal-login-username"
                    id="portal-username"
                    name="portal-login-identifier"
                    className="input"
                    autoComplete="off"
                    placeholder="Email, DOC-000001, STF-000001, or PAT-000001"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="portal-password">Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      key="portal-login-password"
                      id="portal-password"
                      name="portal-login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      className="input"
                      autoComplete="new-password"
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleLogin()}
                      style={{ paddingRight: '36px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      style={{
                        position: 'absolute',
                        right: '8px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--gray-400)',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '4px',
                      }}
                    >
                      {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <button
                  className="btn btn-primary"
                  style={{ justifyContent: 'center' }}
                  onClick={handleLogin}
                  id="portal-login-btn"
                  disabled={submitting}
                >
                  {submitting ? 'Signing In...' : 'Sign In'}
                </button>
              </div>

              <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '13px', color: 'var(--gray-400)' }}>
                <span
                  style={{ color: 'var(--brand-teal)', cursor: 'pointer', fontWeight: 600 }}
                  onClick={() => { setError(''); setSuccessMsg(''); setScreen('forgot'); }}
                >
                  Forgot Password?
                </span>
                {' · '}
                <span
                  style={{ color: 'var(--brand-teal)', cursor: 'pointer', fontWeight: 600 }}
                  onClick={() => { setError(''); setSuccessMsg(''); setScreen('register'); }}
                >
                  First Time? Register
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    )
  }

  // Portal dashboard
  const tabs = [
    { id: 'dashboard', icon: Activity, label: 'Dashboard' },
    { id: 'visits', icon: FileText, label: 'Visit History' },
    { id: 'medications', icon: Pill, label: 'Medications' },
    { id: 'labs', icon: Activity, label: 'Lab Results' },
    { id: 'appointments', icon: Calendar, label: 'Appointments' },
    { id: 'billing', icon: CreditCard, label: 'Billing' },
    { id: 'messages', icon: Bell, label: 'Messages' },
  ]

  const nextAppointment = portalData?.nextAppointment
  const outstandingInvoices = portalData?.invoices.filter(invoice =>
    invoice.balanceAmount > 0 && !['PAID', 'CANCELLED'].includes(invoice.status)
  ) ?? []
  const outstandingBalance = outstandingInvoices.reduce(
    (total, invoice) => total + invoice.balanceAmount,
    0
  )
  const careProvider = nextAppointment
    ? { name: nextAppointment.doctorName, specialty: nextAppointment.doctorSpecialty }
    : portalData?.visits[0]
      ? { name: portalData.visits[0].doctorName, specialty: portalData.visits[0].doctorSpecialty }
      : null

  const handleBookFutureAppointment = () => {
    navigate('/appointments', {
      state: {
        fromPortal: true,
        prefill: portalData
          ? {
              firstName: portalData.patient.firstName,
              lastName: portalData.patient.lastName,
              dob: portalData.patient.dateOfBirth ? String(portalData.patient.dateOfBirth).split('T')[0] : '',
              phone: portalData.patient.phone || '',
              email: portalData.patient.email || '',
              insurance: portalData.patient.insuranceInfo || '',
            }
          : undefined,
      },
    })
  }

  return (
    <div style={{ background: 'var(--gray-50)', minHeight: '100vh' }}>
      {/* Portal header */}
      <div style={{ background: 'var(--brand-teal)', padding: '16px 0', color: '#fff' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.92)', fontWeight: 500, lineHeight: 1.3, marginBottom: '2px' }}>Welcome back,</p>
            <h3 style={{ color: '#fff', fontSize: '18px' }}>
              {portalData
                ? `${portalData.patient.firstName} ${portalData.patient.lastName}`
                : user
                  ? `${user.firstName} ${user.lastName}`
                  : 'Patient Portal'}
            </h3>
          </div>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', fontSize: '13px' }}>
            <span style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
              {portalData?.patient.patientUid || 'Loading patient record'}
            </span>
            <button className="btn btn-ghost btn-sm" onClick={async () => {
              await authLogout()
              setPortalData(null)
              setPortalLoadedForUserId(null)
              setPortalLoadError('')
              setPortalLoading(false)
              setUsername('')
              setPassword('')
              setShowLoginPassword(false)
              setScreen('login')
            }} id="portal-logout-btn">
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '32px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '24px', alignItems: 'start' }}>
          {/* Sidebar */}
          <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                id={`portal-tab-${tab.id}`}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px 16px', border: 'none', background: activeTab === tab.id ? 'var(--brand-teal-xlight)' : 'transparent', color: activeTab === tab.id ? 'var(--brand-teal)' : 'var(--gray-600)', fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: activeTab === tab.id ? 600 : 400, cursor: 'pointer', borderLeft: `3px solid ${activeTab === tab.id ? 'var(--brand-teal)' : 'transparent'}`, textAlign: 'left', transition: 'all 0.15s',
                }}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div>
            {isPortalLoading && <PortalEmptyState message="Loading your patient records..." />}
            {!isPortalLoading && portalLoadError && (
              <div className="alert alert-danger" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                <span>{portalLoadError}</span>
                <button className="btn btn-primary btn-sm" onClick={() => {
                  setPortalLoadError('')
                  setPortalLoading(true)
                  setPortalReload(value => value + 1)
                }}>
                  Retry
                </button>
              </div>
            )}
            {!isPortalLoading && !portalLoadError && !portalData && (
              <PortalEmptyState message="No patient record is linked to this account." />
            )}
            {portalData && !isPortalLoading && !portalLoadError && (
              <>
                {activeTab === 'dashboard' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                      {[
                        {
                          label: 'Next Appointment',
                          value: nextAppointment ? formatDate(nextAppointment.dateTime) : 'None scheduled',
                          sub: nextAppointment
                            ? `${formatTime(nextAppointment.dateTime)} with ${nextAppointment.doctorName}`
                            : 'No future appointment is recorded.',
                          icon: Calendar,
                          color: 'var(--brand-teal)',
                          action: (
                            <button
                              type="button"
                              id="portal-book-appointment-btn"
                              className="btn btn-primary btn-sm"
                              style={{ width: '100%', justifyContent: 'center' }}
                              onClick={handleBookFutureAppointment}
                            >
                              <CalendarPlus size={14} /> Book Future Appointment
                            </button>
                          ),
                        },
                        {
                          label: 'Prescriptions',
                          value: String(portalData.prescriptions.length),
                          sub: 'Recorded prescriptions',
                          icon: Pill,
                          color: '#8B5CF6',
                          action: null,
                        },
                        {
                          label: 'Outstanding Balance',
                          value: formatCurrency(outstandingBalance),
                          sub: `${outstandingInvoices.length} unpaid invoice${outstandingInvoices.length === 1 ? '' : 's'}`,
                          icon: CreditCard,
                          color: '#F59E0B',
                          action: null,
                        },
                      ].map(summary => (
                        <div key={summary.label} className="card" style={{ padding: '20px', border: '1px solid var(--gray-200)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
                          <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                            <div style={{ width: '44px', height: '44px', background: summary.color + '18', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: summary.color, flexShrink: 0 }}>
                              <summary.icon size={20} />
                            </div>
                            <div>
                              <p style={{ fontSize: '12px', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>{summary.label}</p>
                              <p style={{ fontSize: '20px', fontWeight: 800, color: 'var(--gray-900)', lineHeight: 1.2 }}>{summary.value}</p>
                              <p style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: '2px' }}>{summary.sub}</p>
                            </div>
                          </div>
                          {summary.action}
                        </div>
                      ))}
                    </div>

                    <div className="card" style={{ padding: '24px', border: '1px solid var(--gray-200)' }}>
                      <h4 style={{ marginBottom: '16px' }}>Your Care Team</h4>
                      {careProvider ? (
                        <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                          <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'var(--brand-teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                            <User size={24} />
                          </div>
                          <div>
                            <p style={{ fontWeight: 600 }}>{careProvider.name}</p>
                            {careProvider.specialty && (
                              <p style={{ fontSize: '13px', color: 'var(--brand-teal)' }}>{careProvider.specialty}</p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <p style={{ color: 'var(--gray-500)' }}>No care team is recorded in your patient history.</p>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'visits' && (
                  <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
                    <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-200)' }}>
                      <h4>Visit History</h4>
                    </div>
                    {portalData.visits.length === 0 ? (
                      <p style={{ padding: '24px', color: 'var(--gray-500)' }}>No visits are recorded for your patient account.</p>
                    ) : portalData.visits.map(visit => (
                      <div key={visit.id} style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-100)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', gap: '12px' }}>
                          <span style={{ fontWeight: 600, fontSize: '15px' }}>{visit.title}</span>
                          <span className="tag">{formatDate(visit.date)}</span>
                        </div>
                        <p style={{ fontSize: '13px', color: 'var(--brand-teal)', marginBottom: '6px' }}>{visit.doctorName}</p>
                        {visit.details && <p style={{ fontSize: '13.5px', color: 'var(--gray-600)' }}>{visit.details}</p>}
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'medications' && (
                  <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
                    <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-200)' }}>
                      <h4>Prescriptions</h4>
                    </div>
                    {portalData.prescriptions.length === 0 ? (
                      <p style={{ padding: '24px', color: 'var(--gray-500)' }}>No prescriptions are recorded for your patient account.</p>
                    ) : portalData.prescriptions.map(prescription => (
                      <div key={prescription.id} style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-100)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '12px' }}>
                          <p style={{ fontWeight: 600 }}>{prescription.doctorName}</p>
                          <span className="tag">{formatDate(prescription.date)}</span>
                        </div>
                        {prescription.items.length === 0 ? (
                          <p style={{ color: 'var(--gray-500)' }}>No medication items are listed on this prescription.</p>
                        ) : prescription.items.map(item => (
                          <div key={item.id} style={{ padding: '10px 0', borderTop: '1px solid var(--gray-100)' }}>
                            <p style={{ fontWeight: 600 }}>{item.name} · {item.dosage}</p>
                            <p style={{ fontSize: '13px', color: 'var(--gray-500)', marginTop: '3px' }}>
                              {item.frequency} · {item.duration}
                            </p>
                            {item.instructions && <p style={{ fontSize: '13px', color: 'var(--gray-600)', marginTop: '3px' }}>{item.instructions}</p>}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'labs' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {/* Published AI-Assisted Laboratory Reports */}
                    <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
                      <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                        <div>
                          <h4 style={{ margin: 0 }}>Published Laboratory Reports ({publishedReports.length})</h4>
                          <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: 'var(--gray-500)' }}>
                            Clinician-approved laboratory reports with original documents and AI-assisted explanations
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <select
                            className="input"
                            aria-label="Filter reports by category"
                            value={labCategoryFilter}
                            onChange={(e) => setLabCategoryFilter(e.target.value)}
                            style={{ width: 'auto', padding: '6px 10px', fontSize: '12.5px' }}
                          >
                            {['All', ...Array.from(new Set(publishedReports.map(r => r.testCategory).filter(Boolean) as string[]))].map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                          <select
                            className="input"
                            aria-label="Sort reports by date"
                            value={labSortOrder}
                            onChange={(e) => setLabSortOrder(e.target.value as 'asc' | 'desc')}
                            style={{ width: 'auto', padding: '6px 10px', fontSize: '12.5px' }}
                          >
                            <option value="desc">Newest First</option>
                            <option value="asc">Oldest First</option>
                          </select>
                        </div>
                      </div>

                      {(() => {
                        const visibleReports = publishedReports
                          .filter(r => labCategoryFilter === 'All' || r.testCategory === labCategoryFilter)
                          .sort((a, b) => {
                            const da = new Date(a.reportDate || a.uploadedAt).getTime()
                            const db = new Date(b.reportDate || b.uploadedAt).getTime()
                            return labSortOrder === 'asc' ? da - db : db - da
                          })

                        if (visibleReports.length === 0) {
                          return (
                            <p style={{ padding: '24px', color: 'var(--gray-500)' }}>
                              No published laboratory reports are available for your account yet.
                            </p>
                          )
                        }

                        return visibleReports.map(rep => {
                          const outsideCount = rep.parameters.filter(p => !['NORMAL', 'UNKNOWN'].includes(p.status)).length
                          return (
                            <div key={rep.id} style={{ padding: '18px 24px', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                              <div style={{ flex: 1, minWidth: '240px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                  <span style={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: 700, color: 'var(--brand-teal)' }}>{rep.reportUid}</span>
                                  <strong style={{ fontSize: '15px', color: 'var(--gray-900)' }}>{rep.testName || rep.fileName}</strong>
                                  {rep.testCategory && <span className="badge badge-teal" style={{ fontSize: '11px' }}>{rep.testCategory}</span>}
                                  <span className="badge" style={{ background: 'var(--success-light)', color: 'var(--success)', fontSize: '11px' }}>
                                    Reviewed &amp; Published
                                  </span>
                                  {outsideCount > 0 && (
                                    <span className="badge badge-orange" style={{ fontSize: '11px' }}>
                                      {outsideCount} Parameter{outsideCount === 1 ? '' : 's'} Outside Range
                                    </span>
                                  )}
                                </div>
                                <p style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '4px' }}>
                                  Test Date: {rep.reportDate ? formatDate(rep.reportDate) : '—'} · Uploaded: {formatDate(rep.uploadedAt)}
                                </p>
                                {rep.analysis?.reportSummary && (
                                  <p style={{ fontSize: '13px', color: 'var(--gray-700)', marginTop: '6px' }}>
                                    {rep.analysis.reportSummary}
                                  </p>
                                )}
                              </div>
                              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={async () => {
                                    if (patientFilePreviewUrl) {
                                      URL.revokeObjectURL(patientFilePreviewUrl)
                                      setPatientFilePreviewUrl(null)
                                    }
                                    setSelectedLabReport(rep)
                                    setPatientFileLoading(true)
                                    try {
                                      const [detail, blob] = await Promise.all([
                                        laboratoryApi.getPatientPublishedReport(rep.reportUid).catch(() => rep),
                                        laboratoryApi.fetchPatientReportFile(rep.reportUid, false),
                                      ])
                                      setSelectedLabReport(detail)
                                      setPatientFilePreviewUrl(URL.createObjectURL(blob))
                                    } catch {
                                      // preview optional if download works
                                    } finally {
                                      setPatientFileLoading(false)
                                    }
                                  }}
                                >
                                  <Eye size={14} /> View Report &amp; Explanation
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={async () => {
                                    const blob = await laboratoryApi.fetchPatientReportFile(rep.reportUid, true)
                                    const url = URL.createObjectURL(blob)
                                    const link = document.createElement('a')
                                    link.href = url
                                    link.download = rep.fileName || rep.reportUid
                                    document.body.appendChild(link)
                                    link.click()
                                    link.remove()
                                    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
                                  }}
                                >
                                  <Download size={14} /> Download
                                </button>
                              </div>
                            </div>
                          )
                        })
                      })()}
                    </div>

                    {/* Existing Lab Orders & Recorded Values */}
                    <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
                      <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-200)' }}>
                        <h4>Diagnostic Order Results</h4>
                      </div>
                      {portalData.labResults.length === 0 ? (
                        <p style={{ padding: '24px', color: 'var(--gray-500)' }}>No lab orders are recorded for your patient account.</p>
                      ) : portalData.labResults.map(lab => (
                        <div key={lab.id} style={{ padding: '16px 24px', borderBottom: '1px solid var(--gray-100)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontWeight: 600, fontSize: '14px' }}>{lab.testName}</p>
                            <p style={{ fontSize: '12px', color: 'var(--gray-400)' }}>
                              Ordered {formatDate(lab.orderedAt)}
                              {lab.normalRange ? ` · Reference: ${lab.normalRange}` : ''}
                            </p>
                            {lab.result?.remarks && <p style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{lab.result.remarks}</p>}
                          </div>
                          {lab.result ? (
                            <>
                              <p style={{ fontSize: '18px', fontWeight: 700, color: 'var(--gray-800)' }}>
                                {lab.result.value}{lab.result.unit ? ` ${lab.result.unit}` : ''}
                              </p>
                              <span className={`badge ${lab.result.isAbnormal ? 'badge-orange' : 'badge-teal'}`}>
                                {lab.result.isAbnormal ? 'Abnormal' : 'Result available'}
                              </span>
                            </>
                          ) : (
                            <span className="tag">{formatStatus(lab.status)}</span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Modal: Published Report Details, Original File & AI Explanation */}
                    {selectedLabReport && (
                      <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1150, padding: '16px' }}>
                        <div className="card" style={{ width: '980px', maxWidth: '100%', maxHeight: '92vh', overflowY: 'auto', padding: '24px', background: '#fff' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', borderBottom: '1px solid var(--gray-200)', paddingBottom: '12px', marginBottom: '14px' }}>
                            <div>
                              <h4 style={{ margin: 0 }}>{selectedLabReport.testName || selectedLabReport.fileName}</h4>
                              <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--gray-500)' }}>
                                Report ID: <strong>{selectedLabReport.reportUid}</strong> · Category: {selectedLabReport.testCategory || 'General'} · Test Date: {selectedLabReport.reportDate ? formatDate(selectedLabReport.reportDate) : '—'}
                              </p>
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={async () => {
                                  const blob = await laboratoryApi.fetchPatientReportFile(selectedLabReport.reportUid, true)
                                  const url = URL.createObjectURL(blob)
                                  const link = document.createElement('a')
                                  link.href = url
                                  link.download = selectedLabReport.fileName || selectedLabReport.reportUid
                                  document.body.appendChild(link)
                                  link.click()
                                  link.remove()
                                  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
                                }}
                              >
                                <Download size={14} /> Download Original
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (patientFilePreviewUrl) {
                                    URL.revokeObjectURL(patientFilePreviewUrl)
                                    setPatientFilePreviewUrl(null)
                                  }
                                  setSelectedLabReport(null)
                                }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-500)' }}
                              >
                                <X size={20} />
                              </button>
                            </div>
                          </div>

                          {/* Mandatory Medical Disclaimer */}
                          <div className="alert" style={{ background: 'var(--warning-light)', border: '1px solid #fde68a', color: '#78350f', fontSize: '12.5px', marginBottom: '16px' }}>
                            This AI-generated explanation is intended to help you understand your laboratory report. It is not a medical diagnosis or a substitute for professional medical advice. Please consult your doctor for interpretation and treatment decisions.
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px', alignItems: 'start' }}>
                            {/* Left: Original Uploaded File */}
                            <div className="card" style={{ border: '1px solid var(--gray-200)', padding: '14px' }}>
                              <strong style={{ fontSize: '13px', display: 'block', marginBottom: '8px' }}>
                                Original Uploaded Document ({selectedLabReport.fileName})
                              </strong>
                              {patientFileLoading ? (
                                <p style={{ fontSize: '13px', color: 'var(--gray-400)', padding: '32px', textAlign: 'center' }}>Loading original document...</p>
                              ) : patientFilePreviewUrl ? (
                                selectedLabReport.mimeType === 'application/pdf' ? (
                                  <iframe
                                    src={patientFilePreviewUrl}
                                    title={`Lab Report ${selectedLabReport.reportUid}`}
                                    style={{ width: '100%', height: '380px', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-sm)' }}
                                  />
                                ) : (
                                  <img
                                    src={patientFilePreviewUrl}
                                    alt={`Lab Report ${selectedLabReport.reportUid}`}
                                    style={{ width: '100%', maxHeight: '380px', objectFit: 'contain', borderRadius: 'var(--radius-sm)' }}
                                  />
                                )
                              ) : (
                                <p style={{ fontSize: '12.5px', color: 'var(--gray-500)' }}>Use Download Original above to view your document.</p>
                              )}
                            </div>

                            {/* Right: AI Explanation + Parameters + Clinician Review */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                              {selectedLabReport.analysis && (
                                <div className="card" style={{ border: '1px solid var(--brand-teal-light)', background: 'var(--brand-teal-xlight)', padding: '14px' }}>
                                  <strong style={{ fontSize: '13px', color: 'var(--brand-teal-dark)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Sparkles size={15} /> AI-Assisted Report Explanation
                                  </strong>
                                  {selectedLabReport.analysis.reportSummary && (
                                    <p style={{ fontSize: '13px', marginTop: '6px', color: 'var(--gray-800)', fontWeight: 600 }}>
                                      {selectedLabReport.analysis.reportSummary}
                                    </p>
                                  )}
                                  {selectedLabReport.analysis.overallExplanation && (
                                    <p style={{ fontSize: '13px', marginTop: '6px', color: 'var(--gray-700)' }}>
                                      {selectedLabReport.analysis.overallExplanation}
                                    </p>
                                  )}
                                  {selectedLabReport.analysis.attentionPoints.length > 0 && (
                                    <div style={{ marginTop: '8px', fontSize: '12.5px', color: '#92400e' }}>
                                      <strong>Important Attention Points:</strong>
                                      <ul style={{ margin: '4px 0 0 18px' }}>
                                        {selectedLabReport.analysis.attentionPoints.map((pt, i) => <li key={i}>{pt}</li>)}
                                      </ul>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Parameter Breakdown */}
                              <div className="card" style={{ border: '1px solid var(--gray-200)', padding: '14px' }}>
                                <strong style={{ fontSize: '13px', display: 'block', marginBottom: '8px' }}>
                                  Laboratory Parameters ({selectedLabReport.parameters.length})
                                </strong>
                                {selectedLabReport.parameters.length === 0 ? (
                                  <p style={{ fontSize: '12.5px', color: 'var(--gray-500)' }}>See the original document for test measurements.</p>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {selectedLabReport.parameters.map((param, idx) => {
                                      const isOutside = !['NORMAL', 'UNKNOWN'].includes(param.status)
                                      return (
                                        <div
                                          key={param.id ?? idx}
                                          style={{
                                            padding: '10px 12px',
                                            borderRadius: 'var(--radius-sm)',
                                            border: `1px solid ${isOutside ? '#fecaca' : 'var(--gray-200)'}`,
                                            background: isOutside ? '#fff7ed' : 'var(--gray-50)',
                                          }}
                                        >
                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                            <strong style={{ fontSize: '13px' }}>{param.parameterName}</strong>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                              <span style={{ fontWeight: 700, fontSize: '13.5px' }}>
                                                {param.measuredValue}{param.unit ? ` ${param.unit}` : ''}
                                              </span>
                                              <span className={`badge ${isOutside ? 'badge-orange' : 'badge-teal'}`} style={{ fontSize: '11px' }}>
                                                {param.status === 'NORMAL' ? 'Within Range' : param.status.replace(/_/g, ' ')}
                                              </span>
                                            </div>
                                          </div>
                                          <div style={{ fontSize: '11.5px', color: 'var(--gray-500)', marginTop: '2px' }}>
                                            Supplied Reference Range: {param.referenceRange || 'Not supplied in report'}
                                          </div>
                                          {param.explanation && (
                                            <div style={{ fontSize: '12.5px', color: 'var(--gray-700)', marginTop: '4px' }}>
                                              {param.explanation}
                                            </div>
                                          )}
                                        </div>
                                      )
                                    })}
                                  </div>
                                )}
                              </div>

                              {/* Separate Clinician / Professional Review Comments */}
                              <div className="card" style={{ border: '1px solid var(--gray-200)', padding: '14px' }}>
                                <strong style={{ fontSize: '13px', display: 'block', marginBottom: '6px' }}>
                                  Professional Review Status
                                </strong>
                                {selectedLabReport.reviews.length > 0 ? (
                                  selectedLabReport.reviews.slice(0, 2).map(rev => (
                                    <div key={rev.id} style={{ fontSize: '12.5px', color: 'var(--gray-700)', marginBottom: '4px' }}>
                                      <strong>{rev.reviewStatus}</strong> by {rev.reviewerName || 'Shiv Hospital Laboratory'} on {formatDate(rev.reviewedAt)}
                                      {rev.professionalComments && (
                                        <div style={{ marginTop: '2px', color: 'var(--gray-600)' }}>
                                          Clinician Note: {rev.professionalComments}
                                        </div>
                                      )}
                                    </div>
                                  ))
                                ) : (
                                  <p style={{ fontSize: '12.5px', color: 'var(--gray-500)' }}>Approved &amp; Published for patient access.</p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'appointments' && (
                  <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
                    <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <h4>Appointments</h4>
                      <button
                        type="button"
                        id="portal-tab-book-appointment-btn"
                        className="btn btn-primary btn-sm"
                        onClick={handleBookFutureAppointment}
                      >
                        <CalendarPlus size={14} /> Book Future Appointment
                      </button>
                    </div>
                    {portalData.appointments.length === 0 ? (
                      <p style={{ padding: '24px', color: 'var(--gray-500)' }}>No appointments are recorded for your patient account.</p>
                    ) : portalData.appointments.map(appointment => (
                      <div key={appointment.id} style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
                        <div>
                          <p style={{ fontWeight: 600 }}>{formatStatus(appointment.visitType)}</p>
                          <p style={{ fontSize: '13px', color: 'var(--brand-teal)', marginTop: '4px' }}>{appointment.doctorName}</p>
                          {appointment.doctorSpecialty && <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{appointment.doctorSpecialty}</p>}
                          <p style={{ fontSize: '13px', color: 'var(--gray-600)', marginTop: '4px' }}>
                            {formatDate(appointment.dateTime)} · {formatTime(appointment.dateTime)}
                          </p>
                        </div>
                        <span className="tag">{formatStatus(appointment.status)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'billing' && (
                  <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
                    <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-200)' }}>
                      <h4>Billing</h4>
                    </div>
                    {portalData.invoices.length === 0 ? (
                      <p style={{ padding: '24px', color: 'var(--gray-500)' }}>No issued invoices are recorded for your patient account.</p>
                    ) : portalData.invoices.map(invoice => (
                      <div key={invoice.id} style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-100)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
                          <div>
                            <p style={{ fontWeight: 600 }}>{invoice.invoiceNumber}</p>
                            <p style={{ fontSize: '13px', color: 'var(--gray-500)', marginTop: '4px' }}>{formatDate(invoice.date)}</p>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <span className="tag">{formatStatus(invoice.status)}</span>
                            <p style={{ fontWeight: 600, marginTop: '6px' }}>Balance: {formatCurrency(invoice.balanceAmount)}</p>
                          </div>
                        </div>
                        <p style={{ fontSize: '13px', color: 'var(--gray-600)', marginTop: '8px' }}>
                          Total {formatCurrency(invoice.netAmount)} · Paid {formatCurrency(invoice.paidAmount)}
                        </p>
                        {invoice.items.length > 0 && (
                          <ul style={{ margin: '8px 0 0 18px', color: 'var(--gray-500)', fontSize: '13px' }}>
                            {invoice.items.map(item => (
                              <li key={item.id}>{item.description} — {formatCurrency(item.amount)}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'messages' && (
                  patientNotifications.length === 0 ? (
                    <PortalEmptyState message="No published laboratory notifications or messages yet." />
                  ) : (
                    <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
                      <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-200)' }}>
                        <h4>Notifications ({patientNotifications.length})</h4>
                      </div>
                      {patientNotifications.map(notif => (
                        <div
                          key={notif.id}
                          style={{
                            padding: '16px 24px',
                            borderBottom: '1px solid var(--gray-100)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '14px',
                            background: notif.isRead ? '#fff' : 'var(--brand-teal-xlight)',
                          }}
                        >
                          <div>
                            <p style={{ fontWeight: 600, fontSize: '14px', color: 'var(--gray-900)' }}>{notif.title}</p>
                            <p style={{ fontSize: '13px', color: 'var(--gray-600)', marginTop: '2px' }}>{notif.message}</p>
                            <p style={{ fontSize: '11.5px', color: 'var(--gray-400)', marginTop: '4px' }}>
                              {formatDate(notif.createdAt)} · {formatTime(notif.createdAt)}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={async () => {
                              if (!notif.isRead) {
                                await laboratoryApi.markNotificationRead(notif.id).catch(() => {})
                                setPatientNotifications(prev => prev.map(x => x.id === notif.id ? { ...x, isRead: true } : x))
                              }
                              setActiveTab('labs')
                            }}
                          >
                            View Lab Reports
                          </button>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
