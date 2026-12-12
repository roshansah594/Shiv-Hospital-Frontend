import React, { useState } from 'react';
import { Users, Search, Phone, Mail, UserPlus, X, Calendar } from 'lucide-react';
import type { Patient } from '../../../api/patients';

interface PatientsViewProps {
  patients: Patient[];
  onAddPatient: (patient: Partial<Patient>) => Promise<void>;
}

const formatAppointmentDate = (value?: string | null) => {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return {
    date: parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    time: parsed.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }),
  };
};

const formatAppointmentStatus = (status?: string | null) => {
  if (!status) return '';
  return status
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const PatientsView: React.FC<PatientsViewProps> = ({ patients, onAddPatient }) => {
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    gender: 'MALE',
    dateOfBirth: '1990-01-01',
    bloodGroup: 'O_POSITIVE',
    phone: '',
    email: '',
    address: '',
    insuranceInfo: '',
  });

  const filtered = patients.filter((p) => {
    const q = search.toLowerCase();
    const fullName = `${p.firstName} ${p.lastName}`.toLowerCase();
    return fullName.includes(q) || p.patientUid.toLowerCase().includes(q) || p.phone.includes(q);
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onAddPatient(formData);
      setShowModal(false);
      setFormData({
        firstName: '',
        lastName: '',
        gender: 'MALE',
        dateOfBirth: '1990-01-01',
        bloodGroup: 'O_POSITIVE',
        phone: '',
        email: '',
        address: '',
        insuranceInfo: '',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={22} color="var(--brand-teal)" />
            Patient Registry & Records Management
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Centralized database of registered hospital inpatients, outpatients, and emergency admissions
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
          <UserPlus size={16} /> Register New Patient
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', background: '#fff' }}>
        <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
          <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--gray-400)' }} />
          <input
            type="text"
            placeholder="Search by Patient Name, UID or Phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
          />
        </div>
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
          Showing <strong>{filtered.length}</strong> of <strong>{patients.length}</strong> registered patients
        </div>
      </div>

      {/* Patient Table */}
      <div style={{ background: '#fff', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                {[
                  'UID',
                  'Full Name',
                  'Gender & DOB',
                  'Blood Group',
                  'Contact Details',
                  'Insurance Coverage',
                  'Appointment Date',
                ].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '12px 14px',
                      textAlign: 'left',
                      fontWeight: 600,
                      color: 'var(--gray-600)',
                      fontSize: '11px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--gray-400)' }}>
                    No patient records matched your search query.
                  </td>
                </tr>
              ) : (
                filtered.map((p, idx) => {
                  const appointment = formatAppointmentDate(p.appointmentDate);
                  const appointmentStatus = formatAppointmentStatus(p.appointmentStatus);
                  const insuranceText = p.insuranceInfo?.trim();
                  return (
                    <tr key={p.id} style={{ borderBottom: idx < filtered.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                      <td style={{ padding: '12px 14px', fontFamily: 'monospace', fontWeight: 600, fontSize: '12.5px', color: 'var(--brand-teal)', whiteSpace: 'nowrap' }}>
                        {p.patientUid}
                      </td>
                      <td style={{ padding: '12px 14px', minWidth: '140px' }}>
                        <strong style={{ color: 'var(--gray-900)', display: 'block', whiteSpace: 'nowrap' }}>{p.firstName} {p.lastName}</strong>
                        {p.address && <div style={{ fontSize: '11.5px', color: 'var(--gray-500)', marginTop: '2px' }}>{p.address}</div>}
                      </td>
                      <td style={{ padding: '12px 14px', color: 'var(--gray-600)', whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 600, fontSize: '12px', color: 'var(--gray-700)' }}>{p.gender}</div>
                        <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '2px' }}>{p.dateOfBirth}</div>
                      </td>
                      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap' }}>
                        <span className="badge badge-teal" style={{ fontSize: '11px', whiteSpace: 'nowrap' }}>
                          {p.bloodGroup?.replace('_', ' ') || 'N/A'}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', color: 'var(--gray-700)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap' }}>
                          <Phone size={12} color="var(--gray-400)" style={{ flexShrink: 0 }} /> {p.phone}
                        </div>
                        {p.email && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11.5px', color: 'var(--gray-500)', marginTop: '2px', whiteSpace: 'nowrap' }}>
                            <Mail size={12} color="var(--gray-400)" style={{ flexShrink: 0 }} /> {p.email}
                          </div>
                        )}
                      </td>
                      <td
                        style={{
                          padding: '12px 14px',
                          fontSize: '12.5px',
                          color: insuranceText ? 'var(--gray-600)' : 'var(--gray-400)',
                          minWidth: '140px',
                          textAlign: insuranceText ? 'left' : 'center',
                        }}
                      >
                        {insuranceText || '—'}
                      </td>
                      <td style={{ padding: '12px 14px', whiteSpace: 'nowrap', textAlign: appointment ? 'left' : 'center' }}>
                        {appointment ? (
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 600, color: 'var(--gray-800)' }}>
                              <Calendar size={12} color="var(--brand-teal)" style={{ flexShrink: 0 }} />
                              <span>{appointment.date}</span>
                            </div>
                            <div style={{ fontSize: '11.5px', color: 'var(--gray-500)', marginTop: '2px' }}>
                              {appointment.time}{appointmentStatus ? ` · ${appointmentStatus}` : ''}
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--gray-400)' }}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Registering New Patient */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '560px', maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '28px', background: '#fff', border: '1px solid var(--gray-300)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UserPlus size={18} color="var(--brand-teal)" />
                Register New Hospital Patient
              </h4>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>First Name *</label>
                  <input className="input" required value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input className="input" required value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Gender *</label>
                  <select className="input" value={formData.gender} onChange={(e) => setFormData({ ...formData, gender: e.target.value })}>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Date of Birth *</label>
                  <input type="date" className="input" required value={formData.dateOfBirth} onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Phone Number *</label>
                  <input type="tel" inputMode="numeric" maxLength={10} pattern="[0-9]{10}" className="input" required placeholder="10-digit mobile number" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} />
                </div>
                <div className="form-group">
                  <label>Blood Group</label>
                  <select className="input" value={formData.bloodGroup} onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}>
                    <option value="A_POSITIVE">A Positive (A+)</option>
                    <option value="A_NEGATIVE">A Negative (A-)</option>
                    <option value="B_POSITIVE">B Positive (B+)</option>
                    <option value="B_NEGATIVE">B Negative (B-)</option>
                    <option value="AB_POSITIVE">AB Positive (AB+)</option>
                    <option value="AB_NEGATIVE">AB Negative (AB-)</option>
                    <option value="O_POSITIVE">O Positive (O+)</option>
                    <option value="O_NEGATIVE">O Negative (O-)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Email Address *</label>
                <input type="email" className="input" required placeholder="patient@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Residential Address</label>
                <input className="input" placeholder="Street, City, Pin Code" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Insurance Provider</label>
                <input className="input" placeholder="e.g. Star Health #..." value={formData.insuranceInfo} onChange={(e) => setFormData({ ...formData, insuranceInfo: e.target.value })} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '8px 20px' }}>
                  {saving ? 'Registering...' : 'Save Patient'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
