import React, { useState } from 'react';
import { FileSignature, Plus, Search, CheckCircle, Pill } from 'lucide-react';
import type { Prescription } from '../../../api/prescriptions';

interface PrescriptionsViewProps {
  prescriptions: Prescription[];
  onAddPrescription: (data: Partial<Prescription>) => Promise<void>;
  onDispensePrescription: (id: number) => Promise<void>;
}

export const PrescriptionsView: React.FC<PrescriptionsViewProps> = ({
  prescriptions,
  onAddPrescription,
  onDispensePrescription,
}) => {
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    patientName: '',
    patientUid: 'PAT-000001',
    doctorName: 'Dr. Rajesh Rao',
    diagnosis: '',
    medicineName: '',
    dosage: '1 tablet',
    frequency: 'Once daily',
    duration: '7 days',
  });

  const filtered = prescriptions.filter((p) => {
    const q = search.toLowerCase();
    return p.patientName.toLowerCase().includes(q) || p.prescriptionNumber.toLowerCase().includes(q) || p.doctorName.toLowerCase().includes(q);
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAddPrescription({
      patientName: form.patientName,
      patientUid: form.patientUid,
      doctorName: form.doctorName,
      diagnosis: form.diagnosis,
      status: 'PENDING',
      prescribedAt: new Date().toISOString().slice(0, 10),
      items: [
        {
          medicineName: form.medicineName,
          dosage: form.dosage,
          frequency: form.frequency,
          duration: form.duration,
        },
      ],
    });
    setShowModal(false);
    setForm({ patientName: '', patientUid: 'PAT-000001', doctorName: 'Dr. Rajesh Rao', diagnosis: '', medicineName: '', dosage: '1 tablet', frequency: 'Once daily', duration: '7 days' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileSignature size={22} color="var(--brand-teal)" />
            Digital Prescriptions & Rx Dispensing
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Physician drug orders, dosage regimens, patient administration instructions, and pharmacy dispensing
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
          <Plus size={16} /> Write Prescription
        </button>
      </div>

      <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
        <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
          <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--gray-400)' }} />
          <input
            type="text"
            placeholder="Search by Rx #, patient, physician..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
          />
        </div>
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
          Active Orders: <strong>{filtered.length}</strong> prescriptions
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {filtered.map((rx) => (
          <div key={rx.id} className="card" style={{ padding: '20px', border: '1px solid var(--gray-200)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--brand-teal)', fontSize: '12.5px' }}>{rx.prescriptionNumber}</span>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '11px',
                      fontWeight: 600,
                      background: rx.status === 'DISPENSED' ? 'var(--success-light)' : 'var(--warning-light)',
                      color: rx.status === 'DISPENSED' ? 'var(--success)' : 'var(--warning)',
                    }}
                  >
                    {rx.status}
                  </span>
                </div>
                <h4 style={{ margin: '6px 0 2px', color: 'var(--gray-900)' }}>
                  {rx.patientName} <span style={{ fontSize: '12px', fontWeight: 400, color: 'var(--gray-500)' }}>({rx.patientUid})</span>
                </h4>
                <div style={{ fontSize: '12.5px', color: 'var(--gray-600)' }}>
                  Prescribed by: <strong>{rx.doctorName}</strong> · Diagnosis: <strong>{rx.diagnosis || 'Clinical evaluation'}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '12px', color: 'var(--gray-400)' }}>{rx.prescribedAt}</span>
                {rx.status === 'PENDING' && (
                  <button
                    onClick={() => onDispensePrescription(rx.id)}
                    className="btn btn-primary"
                    style={{ padding: '5px 12px', fontSize: '12px' }}
                  >
                    <CheckCircle size={13} /> Dispense Rx
                  </button>
                )}
              </div>
            </div>

            <div style={{ marginTop: '14px', background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)', padding: '12px', border: '1px solid var(--gray-200)' }}>
              <div style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, color: 'var(--gray-500)', marginBottom: '8px' }}>
                Prescribed Medications ({rx.items.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {rx.items.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Pill size={13} color="var(--brand-teal)" />
                      <strong>{item.medicineName}</strong>
                      <span style={{ color: 'var(--gray-500)' }}>— {item.dosage}</span>
                    </div>
                    <div style={{ color: 'var(--gray-600)', fontSize: '12px' }}>
                      {item.frequency} for {item.duration}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '480px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <h4 style={{ margin: '0 0 16px' }}>Issue New Digital Prescription</h4>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Patient Name *</label>
                  <input className="input" required value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Prescribing Doctor *</label>
                  <input className="input" required value={form.doctorName} onChange={(e) => setForm({ ...form, doctorName: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Diagnosis / Indication</label>
                <input className="input" placeholder="e.g. Essential Hypertension" value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Drug / Medicine Name *</label>
                  <input className="input" required placeholder="e.g. Telmisartan 40mg" value={form.medicineName} onChange={(e) => setForm({ ...form, medicineName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Dosage</label>
                  <input className="input" value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Frequency</label>
                  <input className="input" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Duration</label>
                  <input className="input" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px' }}>Sign & Issue</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
