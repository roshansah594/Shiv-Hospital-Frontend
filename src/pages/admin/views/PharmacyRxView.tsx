import React, { useState } from 'react';
import { ClipboardList, Plus, CheckCircle, ShoppingCart, X, AlertCircle, Trash2 } from 'lucide-react';
import type { Medicine, PharmacyPrescription } from '../../../api/pharmacy';
import type { Patient } from '../../../api/patients';
import type { Doctor } from '../../../api/doctors';

interface PharmacyRxViewProps {
  prescriptions: PharmacyPrescription[];
  medicines: Medicine[];
  patients: Patient[];
  doctors: Doctor[];
  onCreatePrescription: (data: {
    patientId: number;
    doctorId: number;
    diagnosis?: string;
    notes?: string;
    items: Array<{
      medicineId: number;
      dosage: string;
      frequency: string;
      duration: string;
      quantity: number;
      instructions?: string;
    }>;
  }) => Promise<void>;
  onDispenseDirect: (prescriptionId: number) => Promise<void>;
  onLoadToPos: (rx: PharmacyPrescription) => void;
}

export const PharmacyRxView: React.FC<PharmacyRxViewProps> = ({
  prescriptions,
  medicines,
  patients,
  doctors,
  onCreatePrescription,
  onDispenseDirect,
  onLoadToPos,
}) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'DISPENSED'>('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [rxForm, setRxForm] = useState({
    patientId: patients[0]?.id || 1,
    doctorId: doctors[0]?.id || 1,
    diagnosis: '',
    notes: '',
  });
  const [rxItems, setRxItems] = useState([
    { medicineId: medicines[0]?.id || 1, dosage: '1 tab', frequency: 'Twice daily', duration: '5 days', quantity: 10 },
  ]);

  const filtered = prescriptions.filter((rx) => statusFilter === 'ALL' || rx.status === statusFilter);
  const pendingCount = prescriptions.filter((rx) => rx.status === 'PENDING').length;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onCreatePrescription({
        ...rxForm,
        items: rxItems,
      });
      setShowCreateModal(false);
    } catch (err: any) {
      setError(err?.message || 'Could not create prescription.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ClipboardList size={22} color="var(--brand-teal)" />
            Rx Dispensing Queue
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Hospital doctor e-prescriptions waiting for pharmacy verification, FEFO dispensing, or POS billing
          </p>
        </div>
        <button
          onClick={() => {
            setError('');
            setRxForm({
              patientId: patients[0]?.id || 1,
              doctorId: doctors[0]?.id || 1,
              diagnosis: '',
              notes: '',
            });
            setRxItems([{ medicineId: medicines[0]?.id || 1, dosage: '1 tab', frequency: 'Twice daily', duration: '5 days', quantity: 10 }]);
            setShowCreateModal(true);
          }}
          className="btn btn-primary"
          style={{ padding: '8px 16px', fontSize: '13px' }}
        >
          <Plus size={16} /> New Prescription (Rx)
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={16} /> <span>{error}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px' }}>
        {([
          { id: 'ALL', label: `All Prescriptions (${prescriptions.length})` },
          { id: 'PENDING', label: `Pending Queue (${pendingCount})` },
          { id: 'DISPENSED', label: 'Dispensed' },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setStatusFilter(tab.id)}
            className={statusFilter === tab.id ? 'btn btn-primary' : 'btn btn-outline'}
            style={{ padding: '7px 14px', fontSize: '12.5px' }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: '36px', textAlign: 'center', border: '1px solid var(--gray-200)', color: 'var(--gray-400)' }}>
          No prescriptions found in this queue.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '16px' }}>
          {filtered.map((rx) => {
            const isPending = rx.status === 'PENDING';
            const allInStock = rx.items.every((it) => it.availableStock >= it.quantity);

            return (
              <div key={rx.id} className="card" style={{ padding: '20px', border: '1px solid var(--gray-200)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--brand-teal)', fontSize: '13px' }}>
                      {rx.prescriptionNumber}
                    </div>
                    <strong style={{ fontSize: '15px', color: 'var(--gray-900)' }}>{rx.patientName}</strong>
                    <span style={{ marginLeft: '6px', fontSize: '11.5px', color: 'var(--gray-500)' }}>({rx.patientUid})</span>
                  </div>
                  <span
                    style={{
                      padding: '3px 9px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '11px',
                      fontWeight: 700,
                      background: isPending ? 'var(--warning-light)' : 'var(--success-light)',
                      color: isPending ? 'var(--warning)' : 'var(--success)',
                    }}
                  >
                    {rx.status}
                  </span>
                </div>

                <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>
                  Prescribed by <strong>{rx.doctorName}</strong> on {rx.prescribedAt}
                  {rx.diagnosis && <div>Diagnosis: <strong>{rx.diagnosis}</strong></div>}
                </div>

                <div style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {rx.items.map((it) => {
                    const enough = it.availableStock >= it.quantity;
                    return (
                      <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px' }}>
                        <div>
                          <strong style={{ color: 'var(--gray-900)' }}>{it.medicineName}</strong>
                          <div style={{ fontSize: '11px', color: 'var(--gray-500)' }}>
                            {it.dosage} · {it.frequency} · {it.duration}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: 700 }}>Qty: {it.quantity}</div>
                          <div style={{ fontSize: '10.5px', color: enough ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                            Stock: {it.availableStock}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {isPending ? (
                  <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                    <button
                      disabled={!allInStock}
                      onClick={() => {
                        setError('');
                        void onDispenseDirect(rx.id).catch((e) => setError(e?.message || 'Dispense failed'));
                      }}
                      className="btn btn-outline"
                      style={{ flex: 1, justifyContent: 'center', padding: '7px 10px', fontSize: '12px', opacity: allInStock ? 1 : 0.5 }}
                    >
                      <CheckCircle size={14} /> Direct Dispense
                    </button>
                    <button
                      disabled={!allInStock}
                      onClick={() => onLoadToPos(rx)}
                      className="btn btn-primary"
                      style={{ flex: 1, justifyContent: 'center', padding: '7px 10px', fontSize: '12px', opacity: allInStock ? 1 : 0.5 }}
                    >
                      <ShoppingCart size={14} /> Bill in POS
                    </button>
                  </div>
                ) : (
                  <div style={{ fontSize: '11.5px', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle size={14} /> Dispensed {rx.dispensedAt ? `on ${rx.dispensedAt}` : ''}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create Rx Modal */}
      {showCreateModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '620px', maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '24px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h4 style={{ margin: 0 }}>New Hospital Prescription (Rx)</h4>
              <button onClick={() => setShowCreateModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label>Patient *</label>
                  <select className="input" value={rxForm.patientId} onChange={(e) => setRxForm({ ...rxForm, patientId: Number(e.target.value) })}>
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.patientUid})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Prescribing Doctor *</label>
                  <select className="input" value={rxForm.doctorId} onChange={(e) => setRxForm({ ...rxForm, doctorId: Number(e.target.value) })}>
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Clinical Diagnosis</label>
                <input className="input" placeholder="e.g. Acute Upper Respiratory Infection" value={rxForm.diagnosis} onChange={(e) => setRxForm({ ...rxForm, diagnosis: e.target.value })} />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ fontSize: '12.5px', fontWeight: 600 }}>Prescribed Medicines</label>
                  <button
                    type="button"
                    onClick={() => setRxItems([...rxItems, { medicineId: medicines[0]?.id || 1, dosage: '1 tab', frequency: 'Once daily', duration: '5 days', quantity: 5 }])}
                    className="btn btn-outline"
                    style={{ padding: '4px 10px', fontSize: '11.5px' }}
                  >
                    + Add Drug
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {rxItems.map((it, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1.8fr 0.8fr 1fr 0.7fr auto', gap: '6px', alignItems: 'center' }}>
                      <select className="input" value={it.medicineId} onChange={(e) => {
                        const next = [...rxItems];
                        next[idx] = { ...next[idx], medicineId: Number(e.target.value) };
                        setRxItems(next);
                      }}>
                        {[...medicines]
                          .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
                          .map((m) => (
                            <option key={m.id} value={m.id}>{m.name} (Stock: {m.totalStock ?? 0})</option>
                          ))}
                      </select>
                      <input className="input" placeholder="Dosage" value={it.dosage} onChange={(e) => {
                        const next = [...rxItems];
                        next[idx] = { ...next[idx], dosage: e.target.value };
                        setRxItems(next);
                      }} />
                      <input className="input" placeholder="Freq" value={it.frequency} onChange={(e) => {
                        const next = [...rxItems];
                        next[idx] = { ...next[idx], frequency: e.target.value };
                        setRxItems(next);
                      }} />
                      <input type="number" min="1" className="input" placeholder="Qty" value={it.quantity} onChange={(e) => {
                        const next = [...rxItems];
                        next[idx] = { ...next[idx], quantity: Number(e.target.value) };
                        setRxItems(next);
                      }} />
                      <button
                        type="button"
                        disabled={rxItems.length === 1}
                        onClick={() => setRxItems(rxItems.filter((_, i) => i !== idx))}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-outline" style={{ padding: '7px 14px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '7px 18px' }}>{saving ? 'Saving...' : 'Queue Prescription'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
