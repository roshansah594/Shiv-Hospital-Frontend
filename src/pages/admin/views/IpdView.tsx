import React, { useState } from 'react';
import { HeartPulse, Plus, Search, BedDouble } from 'lucide-react';
import type { Admission } from '../../../api/ipd';

interface IpdViewProps {
  admissions: Admission[];
  onAdmitPatient: (data: Partial<Admission>) => Promise<void>;
  onDischargePatient: (id: number, summary: string) => Promise<void>;
}

export const IpdView: React.FC<IpdViewProps> = ({ admissions, onAdmitPatient, onDischargePatient }) => {
  const [search, setSearch] = useState('');
  const [showAdmitModal, setShowAdmitModal] = useState(false);
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [selectedAdmission, setSelectedAdmission] = useState<Admission | null>(null);
  const [dischargeSummary, setDischargeSummary] = useState('');

  const [form, setForm] = useState({
    patientName: '',
    patientUid: 'PAT-000001',
    bedNumber: 'GWA-02',
    wardName: 'General Ward A',
    admittingDoctorName: 'Dr. Rajesh Rao',
    reasonForAdmission: '',
  });

  const filtered = admissions.filter((a) => {
    const q = search.toLowerCase();
    return a.patientName.toLowerCase().includes(q) || a.admissionNumber.toLowerCase().includes(q) || a.wardName.toLowerCase().includes(q);
  });

  const handleAdmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAdmitPatient({
      ...form,
      patientId: 1,
      bedId: 2,
      admittingDoctorId: 1,
      admissionDate: new Date().toISOString().slice(0, 10),
      status: 'ADMITTED',
    });
    setShowAdmitModal(false);
    setForm({ patientName: '', patientUid: 'PAT-000001', bedNumber: 'GWA-02', wardName: 'General Ward A', admittingDoctorName: 'Dr. Rajesh Rao', reasonForAdmission: '' });
  };

  const handleDischarge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdmission) return;
    await onDischargePatient(selectedAdmission.id, dischargeSummary);
    setShowDischargeModal(false);
    setSelectedAdmission(null);
    setDischargeSummary('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <HeartPulse size={22} color="var(--brand-teal)" />
            Inpatient Department (IPD) & Admissions
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Hospital inpatient census, bed allocation, clinical monitoring, and formal discharge clearance
          </p>
        </div>
        <button onClick={() => setShowAdmitModal(true)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
          <Plus size={16} /> Admit Inpatient
        </button>
      </div>

      <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
        <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
          <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--gray-400)' }} />
          <input
            type="text"
            placeholder="Search by admission #, patient, ward..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
          />
        </div>
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
          Currently Admitted: <strong>{admissions.filter((a) => a.status === 'ADMITTED').length}</strong> patients
        </div>
      </div>

      <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                {['Admission #', 'Patient Name & UID', 'Assigned Bed & Ward', 'Admitting Consultant', 'Admission Date', 'Status', 'Action'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((a, idx) => (
                <tr key={a.id} style={{ borderBottom: idx < filtered.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                  <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 600, color: 'var(--brand-teal)' }}>
                    {a.admissionNumber}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <strong style={{ color: 'var(--gray-900)' }}>{a.patientName}</strong>
                    <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>{a.patientUid}</div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <BedDouble size={14} color="var(--brand-teal)" />
                      <strong>{a.bedNumber}</strong>
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--gray-500)' }}>{a.wardName}</div>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-800)' }}>
                    {a.admittingDoctorName}
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>
                    {a.admissionDate}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span
                      style={{
                        padding: '3px 8px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '11px',
                        fontWeight: 600,
                        background: a.status === 'ADMITTED' ? 'var(--warning-light)' : 'var(--success-light)',
                        color: a.status === 'ADMITTED' ? 'var(--warning)' : 'var(--success)',
                      }}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {a.status === 'ADMITTED' ? (
                      <button
                        onClick={() => { setSelectedAdmission(a); setShowDischargeModal(true); }}
                        style={{ padding: '4px 10px', fontSize: '11.5px', background: 'var(--brand-teal-light)', color: 'var(--brand-teal)', border: '1px solid var(--brand-teal)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}
                      >
                        Process Discharge
                      </button>
                    ) : (
                      <span style={{ fontSize: '11.5px', color: 'var(--gray-400)' }}>Discharged</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAdmitModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '480px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <h4 style={{ margin: '0 0 16px' }}>Admit Patient to Ward</h4>
            <form onSubmit={handleAdmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label>Patient Full Name *</label>
                <input className="input" required value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Bed Number *</label>
                  <input className="input" required value={form.bedNumber} onChange={(e) => setForm({ ...form, bedNumber: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Ward Name *</label>
                  <input className="input" required value={form.wardName} onChange={(e) => setForm({ ...form, wardName: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Admitting Consultant *</label>
                <input className="input" required value={form.admittingDoctorName} onChange={(e) => setForm({ ...form, admittingDoctorName: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Indication / Clinical Reason</label>
                <textarea className="input" rows={3} value={form.reasonForAdmission} onChange={(e) => setForm({ ...form, reasonForAdmission: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowAdmitModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px' }}>Complete Admission</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDischargeModal && selectedAdmission && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '480px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <h4 style={{ margin: '0 0 8px' }}>Discharge Clearance: {selectedAdmission.patientName}</h4>
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--gray-500)' }}>
              Bed: {selectedAdmission.bedNumber} ({selectedAdmission.wardName})
            </p>
            <form onSubmit={handleDischarge} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label>Discharge Summary & Instructions *</label>
                <textarea className="input" rows={4} required placeholder="Post-discharge medications, follow-up date, and dietary advice..." value={dischargeSummary} onChange={(e) => setDischargeSummary(e.target.value)} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowDischargeModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px' }}>Authorize Discharge</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
