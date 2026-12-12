import { Routes, Route, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ChatbotWidget from './components/ChatbotWidget'
import HomePage from './pages/HomePage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import FindDoctorPage from './pages/FindDoctorPage'
import ServicesPage from './pages/ServicesPage'
import AppointmentsPage from './pages/AppointmentsPage'
import LocationsPage from './pages/LocationsPage'
import PatientPortalPage from './pages/PatientPortalPage'
import AdminPage from './pages/AdminPage'
import EmergencyPage from './pages/EmergencyPage'

function AppContent() {
  const { pathname } = useLocation()
  const { isAuthenticated, user } = useAuth()
  const staffRoles = ['Admin', 'Hospital Management', 'Doctor', 'Nurse', 'Receptionist', 'Laboratory Staff', 'Pharmacist', 'Accountant']
  const isAdminSection = pathname.startsWith('/admin')
    && isAuthenticated
    && Boolean(user?.roles.some((role) => staffRoles.includes(role)))

  return (
    <div className="page-wrapper">
      {!isAdminSection && <Navbar />}
      <main className="page-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/find-a-doctor" element={<FindDoctorPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/locations" element={<LocationsPage />} />
          <Route path="/patient-portal" element={<PatientPortalPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/emergency" element={<EmergencyPage />} />
          <Route path="*" element={
            <div style={{ textAlign: 'center', padding: '120px 24px' }}>
              <h1 style={{ fontSize: '6rem', color: 'var(--brand-teal)', lineHeight: 1 }}>404</h1>
              <h2 style={{ marginTop: '16px' }}>Page Not Found</h2>
              <p style={{ color: 'var(--gray-500)', marginTop: '8px' }}>Sorry, we couldn't find that page.</p>
              <a href="/" className="btn btn-primary" style={{ marginTop: '24px', display: 'inline-flex' }}>
                Go Home
              </a>
            </div>
          } />
        </Routes>
      </main>
      {!isAdminSection && <Footer />}
      {!isAdminSection && <ChatbotWidget />}
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
