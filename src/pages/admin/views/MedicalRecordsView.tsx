import React, { useState } from 'react';
import { FileSpreadsheet, Plus, Search } from 'lucide-react';
import type { MedicalRecord } from '../../../api/medicalRecords';

interface MedicalRecordsViewProps {
  records: MedicalRecord[];
  onAddRecord: (rec: Partial<MedicalRecord>) => Promise<void>;
}

export const MedicalRecordsView: React.FC<MedicalRecordsViewProps> = ({ records, onAddRecord }) => {
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    patientName: '',
    patientUid: 'PAT-000001',
    doctorName: 'Dr. Rajesh Rao',
    recordType: 'Progress Note',
    title: '',
    chiefComplaint: '',
    treatmentPlan: '',
  });

  const filtered = records.filter((r) => {
    const q = search.toLowerCase();
    return r.patientName.toLowerCase().includes(q) || r.recordNumber.toLowerCase().includes(q) || r.title.toLowerCase().includes(q);
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAddRecord({
      ...form,
      patientId: 1,
      doctorId: 1,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setShowModal(false);
    setForm({ patientName: '', patientUid: 'PAT-000001', doctorName: 'Dr. Rajesh Rao', recordType: 'Progress Note', title: '', chiefComplaint: '', treatmentPlan: '' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileSpreadsheet size={22} color="var(--brand-teal)" />
            Electronic Medical Records (EMR)
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Longitudinal patient charts, diagnostic assessments, clinical notes, and treatment histories
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
          <Plus size={16} /> New Clinical Record
        </button>
      </div>

      <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
        <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
          <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--gray-400)' }} />
          <input
            type="text"
            placeholder="Search clinical notes, diagnosis, or patient..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
          />
        </div>
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
          Total EMR Entries: <strong>{filtered.length}</strong>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {filtered.map((r) => (
          <div key={r.id} className="card" style={{ padding: '20px', border: '1px solid var(--gray-200)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--brand-teal)', fontSize: '12px' }}>{r.recordNumber}</span>
                  <span className="badge badge-teal" style={{ fontSize: '11px' }}>{r.recordType}</span>
                </div>
                <h4 style={{ margin: '6px 0 2px', color: 'var(--gray-900)' }}>{r.title}</h4>
                <div style={{ fontSize: '12.5px', color: 'var(--gray-600)' }}>
                  Patient: <strong>{r.patientName}</strong> ({r.patientUid}) · Physician: <strong>{r.doctorName}</strong>
                </div>
              </div>
              <span style={{ fontSize: '12px', color: 'var(--gray-400)' }}>{r.createdAt}</span>
            </div>

            <div style={{ marginTop: '14px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', background: 'var(--gray-50)', padding: '14px', borderRadius: 'var(--radius-sm)', fontSize: '12.5px' }}>
              <div>
                <strong style={{ color: 'var(--gray-700)', display: 'block', marginBottom: '2px' }}>Chief Complaint:</strong>
                <p style={{ margin: 0, color: 'var(--gray-600)' }}>{r.chiefComplaint || 'Patient presented for routine clinical evaluation'}</p>
              </div>
              <div>
                <strong style={{ color: 'var(--gray-700)', display: 'block', marginBottom: '2px' }}>Treatment Plan & Orders:</strong>
                <p style={{ margin: 0, color: 'var(--gray-600)' }}>{r.treatmentPlan || 'Conservative management with regular monitoring'}</p>
              </div>
            </div>

            {r.diagnoses && r.diagnoses.length > 0 && (
              <div style={{ marginTop: '10px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{ fontSize: '11.5px', color: 'var(--gray-500)', fontWeight: 600 }}>ICD Diagnoses:</span>
                {r.diagnoses.map((d) => (
                  <span key={d.id} className="tag" style={{ fontSize: '11px' }}>
                    {d.icdCode ? `${d.icdCode} - ` : ''}{d.description}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '520px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <h4 style={{ margin: '0 0 16px' }}>Create Electronic Medical Chart Note</h4>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Patient Name *</label>
                  <input className="input" required value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Attending Physician *</label>
                  <input className="input" required value={form.doctorName} onChange={(e) => setForm({ ...form, doctorName: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Chart Note Title *</label>
                <input className="input" required placeholder="e.g. Post-operative Knee Examination" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Chief Complaint</label>
                <textarea className="input" rows={2} value={form.chiefComplaint} onChange={(e) => setForm({ ...form, chiefComplaint: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Treatment Plan</label>
                <textarea className="input" rows={2} value={form.treatmentPlan} onChange={(e) => setForm({ ...form, treatmentPlan: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px' }}>Save EMR Record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
