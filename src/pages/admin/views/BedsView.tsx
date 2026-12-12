import React, { useState } from 'react';
import { BedDouble, Plus, Building } from 'lucide-react';
import type { Bed, Ward } from '../../../api/beds';

interface BedsViewProps {
  beds: Bed[];
  wards: Ward[];
  onAddWard: (ward: Partial<Ward>) => Promise<void>;
  onAddBed: (bed: Partial<Bed>) => Promise<void>;
  onUpdateBedStatus: (id: number, status: Bed['status']) => Promise<void>;
}

export const BedsView: React.FC<BedsViewProps> = ({
  beds,
  wards,
  onAddWard,
  onAddBed,
  onUpdateBedStatus,
}) => {
  const [selectedWard, setSelectedWard] = useState<number | 'All'>('All');
  const [showAddBedModal, setShowAddBedModal] = useState(false);
  const [showAddWardModal, setShowAddWardModal] = useState(false);
  const [newBedNumber, setNewBedNumber] = useState('');
  const [targetWardId, setTargetWardId] = useState(wards[0]?.id || 1);
  const [wardForm, setWardForm] = useState({ name: '', type: 'GENERAL', capacity: 10, floor: 1 });

  const filteredBeds = selectedWard === 'All' ? beds : beds.filter((b) => b.wardId === selectedWard);

  const availableCount = beds.filter((b) => b.status === 'AVAILABLE').length;
  const occupiedCount = beds.filter((b) => b.status === 'OCCUPIED').length;
  const maintenanceCount = beds.filter((b) => b.status === 'MAINTENANCE').length;
  const totalBedsCount = beds.length;
  const occupancyPercent = totalBedsCount > 0 ? Math.round((occupiedCount / totalBedsCount) * 100) : 0;

  const handleCreateBed = async (e: React.FormEvent) => {
    e.preventDefault();
    const wardObj = wards.find((w) => w.id === Number(targetWardId));
    await onAddBed({
      wardId: Number(targetWardId),
      bedNumber: newBedNumber,
      status: 'AVAILABLE',
      wardName: wardObj?.name || 'General Ward',
    });
    setShowAddBedModal(false);
    setNewBedNumber('');
  };

  const handleCreateWard = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAddWard(wardForm);
    setShowAddWardModal(false);
    setWardForm({ name: '', type: 'GENERAL', capacity: 10, floor: 1 });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BedDouble size={22} color="var(--brand-teal)" />
            Ward & Inpatient Bed Allocation Matrix
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Real-time ward occupancy, sanitized bed inventory, and isolation facilities
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => setShowAddWardModal(true)} className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '13px' }}>
            <Plus size={16} /> Add Ward
          </button>
          <button onClick={() => setShowAddBedModal(true)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
            <Plus size={16} /> Add Bed
          </button>
        </div>
      </div>

      {/* Synchronized Metrics Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--gray-400)', fontWeight: 600 }}>Total Beds</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: 'var(--gray-900)' }}>{totalBedsCount}</p>
        </div>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--success)', fontWeight: 600 }}>Available Beds</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: 'var(--success)' }}>{availableCount}</p>
        </div>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--warning)', fontWeight: 600 }}>Occupied Beds</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: 'var(--warning)' }}>{occupiedCount} ({occupancyPercent}%)</p>
        </div>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--gray-500)', fontWeight: 600 }}>In Sanitation / Maint.</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: 'var(--gray-700)' }}>{maintenanceCount}</p>
        </div>
      </div>

      {/* Ward breakdown filter */}
      <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', background: '#fff' }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <Building size={16} color="var(--brand-teal)" />
          <strong style={{ fontSize: '13px' }}>Filter Ward:</strong>
          <select
            className="input"
            value={selectedWard}
            onChange={(e) => setSelectedWard(e.target.value === 'All' ? 'All' : Number(e.target.value))}
            style={{ padding: '6px 12px', fontSize: '13px', width: '220px' }}
          >
            <option value="All">All Hospital Wards</option>
            {wards.map((w) => (
              <option key={w.id} value={w.id}>{w.name} ({w.type})</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '12px', fontSize: '12px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--success)' }} /> Available</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--warning)' }} /> Occupied</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--gray-400)' }} /> Maintenance</span>
        </div>
      </div>

      {/* Visual Bed Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
        {filteredBeds.map((bed) => {
          const isAvail = bed.status === 'AVAILABLE';
          const isOcc = bed.status === 'OCCUPIED';
          const bgBorder = isAvail ? 'var(--success)' : isOcc ? 'var(--warning)' : 'var(--gray-400)';
          const bgTint = isAvail ? 'var(--success-light)' : isOcc ? 'var(--warning-light)' : 'var(--gray-100)';

          return (
            <div
              key={bed.id}
              className="card"
              style={{
                padding: '16px',
                border: `1.5px solid ${bgBorder}`,
                background: '#fff',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '16px', color: 'var(--gray-900)' }}>{bed.bedNumber}</strong>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '11px',
                      fontWeight: 700,
                      background: bgTint,
                      color: isAvail ? 'var(--success)' : isOcc ? 'var(--warning)' : 'var(--gray-700)',
                    }}
                  >
                    {bed.status}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '4px' }}>
                  {bed.wardName || 'General Ward'}
                </div>
              </div>

              {bed.currentPatient ? (
                <div style={{ padding: '8px 10px', background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)', fontSize: '12px' }}>
                  <span style={{ color: 'var(--gray-500)', fontSize: '11px', display: 'block' }}>Patient</span>
                  <strong style={{ color: 'var(--gray-800)' }}>{bed.currentPatient.name}</strong>
                  <div style={{ fontSize: '10.5px', color: 'var(--gray-400)' }}>{bed.currentPatient.admissionNumber}</div>
                </div>
              ) : (
                <div
                  style={{
                    padding: '8px 10px',
                    background: isOcc ? 'var(--warning-light)' : 'var(--gray-50)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '12px',
                    color: isOcc ? 'var(--warning)' : 'var(--gray-400)',
                    fontWeight: isOcc ? 600 : 400,
                  }}
                >
                  {isOcc ? 'Occupied · In Use' : isAvail ? 'Vacant & Ready' : 'Under Maintenance'}
                </div>
              )}

              <div style={{ paddingTop: '8px', borderTop: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '11px', color: 'var(--gray-400)' }}>Status Control:</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {!isAvail && (
                    <button
                      type="button"
                      onClick={() => onUpdateBedStatus(bed.id, 'AVAILABLE')}
                      style={{
                        padding: '3px 8px',
                        fontSize: '11px',
                        fontWeight: 500,
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--success)',
                        background: '#fff',
                        cursor: 'pointer',
                        color: 'var(--success)',
                      }}
                    >
                      Set Avail.
                    </button>
                  )}
                  {!isOcc && (
                    <button
                      type="button"
                      onClick={() => onUpdateBedStatus(bed.id, 'OCCUPIED')}
                      style={{
                        padding: '3px 8px',
                        fontSize: '11px',
                        fontWeight: 500,
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--warning)',
                        background: '#fff',
                        cursor: 'pointer',
                        color: 'var(--warning)',
                      }}
                    >
                      Set Occ.
                    </button>
                  )}
                  {(isAvail || isOcc) && (
                    <button
                      type="button"
                      onClick={() => onUpdateBedStatus(bed.id, 'MAINTENANCE')}
                      style={{
                        padding: '3px 8px',
                        fontSize: '11px',
                        fontWeight: 500,
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--gray-300)',
                        background: '#fff',
                        cursor: 'pointer',
                        color: 'var(--gray-700)',
                      }}
                    >
                      Set Maint.
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showAddBedModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '420px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <h4 style={{ margin: '0 0 16px' }}>Add Hospital Inpatient Bed</h4>
            <form onSubmit={handleCreateBed} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label>Select Ward *</label>
                <select className="input" value={targetWardId} onChange={(e) => setTargetWardId(Number(e.target.value))}>
                  {wards.map((w) => (
                    <option key={w.id} value={w.id}>{w.name} ({w.type})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Bed Identifier / Tag *</label>
                <input className="input" required placeholder="e.g. GWA-11, ICU-06" value={newBedNumber} onChange={(e) => setNewBedNumber(e.target.value)} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowAddBedModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px' }}>Register Bed</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddWardModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '420px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <h4 style={{ margin: '0 0 16px' }}>Add Clinical Ward</h4>
            <form onSubmit={handleCreateWard} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label>Ward Name *</label>
                <input className="input" required placeholder="e.g. Pediatric Ward B" value={wardForm.name} onChange={(e) => setWardForm({ ...wardForm, name: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Ward Type</label>
                  <select className="input" value={wardForm.type} onChange={(e) => setWardForm({ ...wardForm, type: e.target.value })}>
                    <option value="GENERAL">General</option>
                    <option value="PRIVATE">Private</option>
                    <option value="ICU">ICU</option>
                    <option value="EMERGENCY">Emergency</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Floor Number</label>
                  <input type="number" className="input" value={wardForm.floor} onChange={(e) => setWardForm({ ...wardForm, floor: Number(e.target.value) })} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowAddWardModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px' }}>Create Ward</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
