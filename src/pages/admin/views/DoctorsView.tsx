import React, { useState } from 'react';
import { AlertCircle, Stethoscope, Plus, Search, Star, Phone, Mail, CheckCircle2, XCircle, Trash2 } from 'lucide-react';
import type { Doctor } from '../../../api/doctors';

interface DoctorsViewProps {
  doctors: Doctor[];
  onAddDoctor: (doc: Partial<Doctor>) => Promise<void>;
  onDeleteDoctor: (id: number) => Promise<void>;
  onToggleAccepting?: (id: number) => void;
}

export const DoctorsView: React.FC<DoctorsViewProps> = ({ doctors, onAddDoctor, onDeleteDoctor, onToggleAccepting }) => {
  const [search, setSearch] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [deletingDoctorId, setDeletingDoctorId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    specialty: 'Cardiology',
    department: 'Cardiology',
    email: '',
    phone: '',
    consultationFee: 1000,
  });

  const specialties = ['All', ...Array.from(new Set(doctors.map((d) => d.specialty).filter(Boolean)))];

  const filtered = doctors
    .filter((d) => {
      const q = search.toLowerCase();
      const matchesSearch = d.name.toLowerCase().includes(q) || (d.specialty && d.specialty.toLowerCase().includes(q));
      const matchesSpec = selectedSpecialty === 'All' || d.specialty === selectedSpecialty;
      return matchesSearch && matchesSpec;
    })
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));

  const handleDeleteDoctor = async (doctor: Doctor) => {
    if (!window.confirm(`Remove ${doctor.name}'s profile from the active roster? Medical history will be retained.`)) {
      return;
    }

    setDeleteError('');
    setDeletingDoctorId(doctor.id);
    try {
      await onDeleteDoctor(doctor.id);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Unable to remove the doctor profile.');
    } finally {
      setDeletingDoctorId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      await onAddDoctor(form);
      setShowModal(false);
      setForm({
        firstName: '',
        lastName: '',
        specialty: 'Cardiology',
        department: 'Cardiology',
        email: '',
        phone: '',
        consultationFee: 1000,
      });
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Unable to create the doctor account.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Stethoscope size={22} color="var(--brand-teal)" />
            Medical Staff & Doctor Roster
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Credentialed medical practitioners, department affiliations, and consultation schedules
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
          <Plus size={16} /> Add Medical Practitioner
        </button>
      </div>

      {deleteError && (
        <div className="alert alert-danger" role="alert" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={16} />
          <span>{deleteError}</span>
        </div>
      )}

      {/* Filters */}
      <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', background: '#fff' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: '280px', maxWidth: '100%' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--gray-400)' }} />
            <input
              type="text"
              placeholder="Search by doctor name or specialty..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
            />
          </div>
          <select
            className="input"
            value={selectedSpecialty}
            onChange={(e) => setSelectedSpecialty(e.target.value)}
            style={{ padding: '8px 12px', fontSize: '13px', width: '200px' }}
          >
            {specialties.map((s) => (
              <option key={s} value={s}>{s === 'All' ? 'All Specialties' : s}</option>
            ))}
          </select>
        </div>
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
          Showing <strong>{filtered.length}</strong> doctors
        </div>
      </div>

      {/* Doctor Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
        {filtered.map((d) => (
          <div key={d.id} className="card" style={{ padding: '20px', border: '1px solid var(--gray-200)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span style={{ fontSize: '11px', fontFamily: 'monospace', color: 'var(--gray-400)' }}>{d.employeeId}</span>
                  <h4 style={{ margin: '2px 0 4px', color: 'var(--gray-900)' }}>{d.name}</h4>
                  <span className="badge badge-teal" style={{ fontSize: '11.5px' }}>{d.specialty}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#FEF3C7', padding: '3px 8px', borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: 700, color: '#B45309' }}>
                  <Star size={13} fill="#F59E0B" color="#F59E0B" /> {d.rating || 4.9}
                </div>
              </div>

              <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12.5px', color: 'var(--gray-600)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Phone size={13} color="var(--gray-400)" /> {d.phone || '+91 (020) 2567-8900'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Mail size={13} color="var(--gray-400)" /> {d.email || 'doctor@shivhospital.com'}
                </div>
              </div>
            </div>

            <div style={{ paddingTop: '12px', borderTop: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--gray-500)', display: 'block' }}>Consultation Fee</span>
                <strong style={{ fontSize: '14px', color: 'var(--gray-900)' }}>₹{d.consultationFee || 1000}</strong>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: d.accepting ? 'var(--success)' : 'var(--danger)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {d.accepting ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                  {d.accepting ? 'Accepting' : 'Full'}
                </span>
                {onToggleAccepting && (
                  <button
                    onClick={() => onToggleAccepting(d.id)}
                    style={{ padding: '3px 8px', fontSize: '11px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', background: '#fff', cursor: 'pointer' }}
                  >
                    Toggle
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteDoctor(d)}
                  disabled={deletingDoctorId !== null}
                  aria-label={`Delete ${d.name}'s profile`}
                  title="Delete Doctor Profile"
                  style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--danger)', background: '#fff', color: 'var(--danger)', cursor: deletingDoctorId !== null ? 'not-allowed' : 'pointer', opacity: deletingDoctorId !== null ? 0.6 : 1, fontSize: '11px' }}
                >
                  <Trash2 size={13} />
                  {deletingDoctorId === d.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '500px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <h4 style={{ margin: '0 0 16px' }}>Add Credentialed Doctor</h4>
            {saveError && (
              <div className="alert alert-danger" role="alert" style={{ marginBottom: '14px' }}>
                <AlertCircle size={16} /> {saveError}
              </div>
            )}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>First Name *</label>
                  <input className="input" required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input className="input" required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Specialty *</label>
                  <input className="input" required value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Consultation Fee (₹)</label>
                  <input type="number" className="input" value={form.consultationFee} onChange={(e) => setForm({ ...form, consultationFee: Number(e.target.value) })} />
                </div>
              </div>

              <div className="form-group">
                <label>Email Address *</label>
                <input type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '8px 20px' }}>
                  {saving ? 'Adding...' : 'Add Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
