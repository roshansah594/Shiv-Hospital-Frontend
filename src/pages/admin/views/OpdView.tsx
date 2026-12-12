import React, { useState } from 'react';
import { Clock, Plus, Search } from 'lucide-react';
import type { OpdVisit } from '../../../api/opd';

interface OpdViewProps {
  visits: OpdVisit[];
  onAddVisit: (visit: Partial<OpdVisit>) => Promise<void>;
  onUpdateStatus: (id: number, status: OpdVisit['status']) => Promise<void>;
}

export const OpdView: React.FC<OpdViewProps> = ({ visits, onAddVisit, onUpdateStatus }) => {
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    patientName: '',
    patientUid: 'PAT-000001',
    doctorName: 'Dr. Sneha Patel',
    specialty: 'Primary Care',
    symptoms: '',
  });

  const filtered = visits.filter((v) => {
    const q = search.toLowerCase();
    return v.patientName.toLowerCase().includes(q) || v.visitNumber.toLowerCase().includes(q) || v.doctorName.toLowerCase().includes(q);
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAddVisit({
      ...form,
      patientId: 1,
      doctorId: 2,
      visitDate: new Date().toISOString().slice(0, 10),
      queueNumber: visits.length + 1,
      status: 'WAITING',
    });
    setShowModal(false);
    setForm({ patientName: '', patientUid: 'PAT-000001', doctorName: 'Dr. Sneha Patel', specialty: 'Primary Care', symptoms: '' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={22} color="var(--brand-teal)" />
            Outpatient Department (OPD) & Token Queue
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Real-time outpatient consultation token tracking, clinical triage, and consultation status
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
          <Plus size={16} /> Issue OPD Token
        </button>
      </div>

      <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
        <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
          <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--gray-400)' }} />
          <input
            type="text"
            placeholder="Search by token #, patient, or physician..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '14px', fontSize: '12.5px' }}>
          <span>Waiting: <strong>{visits.filter((v) => v.status === 'WAITING').length}</strong></span>
          <span>In Consultation: <strong>{visits.filter((v) => v.status === 'IN_CONSULTATION').length}</strong></span>
          <span>Completed: <strong>{visits.filter((v) => v.status === 'COMPLETED').length}</strong></span>
        </div>
      </div>

      <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                {['Token #', 'Visit ID', 'Patient Name & UID', 'Consultant Doctor', 'Chief Symptoms', 'Status', 'Workflow Action'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((v, idx) => (
                <tr key={v.id} style={{ borderBottom: idx < filtered.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ display: 'inline-flex', width: '28px', height: '28px', borderRadius: '50%', background: 'var(--brand-teal-light)', color: 'var(--brand-teal)', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '12px' }}>
                      {v.queueNumber}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 600, color: 'var(--gray-500)' }}>
                    {v.visitNumber}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <strong style={{ color: 'var(--gray-900)' }}>{v.patientName}</strong>
                    <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>{v.patientUid}</div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ color: 'var(--gray-800)', fontWeight: 500 }}>{v.doctorName}</div>
                    <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>{v.specialty}</div>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-600)', fontSize: '12.5px' }}>
                    {v.symptoms || 'General Checkup'}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span
                      style={{
                        padding: '3px 8px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '11px',
                        fontWeight: 600,
                        background: v.status === 'COMPLETED' ? 'var(--success-light)' : v.status === 'IN_CONSULTATION' ? 'var(--warning-light)' : 'var(--gray-100)',
                        color: v.status === 'COMPLETED' ? 'var(--success)' : v.status === 'IN_CONSULTATION' ? 'var(--warning)' : 'var(--gray-700)',
                      }}
                    >
                      {v.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {v.status === 'WAITING' && (
                      <button
                        onClick={() => onUpdateStatus(v.id, 'IN_CONSULTATION')}
                        style={{ padding: '4px 10px', fontSize: '11.5px', background: 'var(--warning-light)', color: 'var(--warning)', border: '1px solid var(--warning)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}
                      >
                        Call Patient
                      </button>
                    )}
                    {v.status === 'IN_CONSULTATION' && (
                      <button
                        onClick={() => onUpdateStatus(v.id, 'COMPLETED')}
                        style={{ padding: '4px 10px', fontSize: '11.5px', background: 'var(--success-light)', color: 'var(--success)', border: '1px solid var(--success)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}
                      >
                        Mark Completed
                      </button>
                    )}
                    {v.status === 'COMPLETED' && (
                      <span style={{ color: 'var(--gray-400)', fontSize: '12px' }}>Done</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '460px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <h4 style={{ margin: '0 0 16px' }}>Generate OPD Consultation Token</h4>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label>Patient Full Name *</label>
                <input className="input" required value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Attending Consultant *</label>
                <input className="input" required value={form.doctorName} onChange={(e) => setForm({ ...form, doctorName: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Chief Symptoms / Complaints</label>
                <textarea className="input" rows={3} placeholder="Brief clinical complaint..." value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px' }}>Issue Token</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
