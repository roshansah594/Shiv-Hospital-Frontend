import React, { useState } from 'react';
import { Calendar, Search } from 'lucide-react';
import type { AppointmentRecord } from '../../AppointmentsPage';

interface AppointmentsViewProps {
  appointments: AppointmentRecord[];
  onUpdateStatus: (id: string, status: string) => Promise<void>;
  onBookAppointment: (appt: Partial<AppointmentRecord>) => Promise<void>;
}

const statusColors: Record<string, { bg: string; color: string }> = {
  'Checked In': { bg: 'var(--info-light)', color: 'var(--info)' },
  'Scheduled': { bg: 'var(--gray-100)', color: 'var(--gray-600)' },
  'In Progress': { bg: 'var(--warning-light)', color: 'var(--warning)' },
  'No Show': { bg: 'var(--danger-light)', color: 'var(--danger)' },
  'Completed': { bg: 'var(--success-light)', color: 'var(--success)' },
};

export const AppointmentsView: React.FC<AppointmentsViewProps> = ({
  appointments,
  onUpdateStatus,
  onBookAppointment,
}) => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [updatingAppointmentId, setUpdatingAppointmentId] = useState<string | null>(null);
  const [statusError, setStatusError] = useState('');
  const [form, setForm] = useState({
    patient: '',
    doctor: 'Dr. Rajesh Rao',
    department: 'Cardiology',
    date: '2026-11-23',
    time: '10:00 AM',
    type: 'In-Person',
  });

  const filtered = appointments.filter((a) => {
    const q = search.toLowerCase();
    const matchesSearch = a.patient.toLowerCase().includes(q) || a.doctor.toLowerCase().includes(q) || a.id.toLowerCase().includes(q);
    const matchesFilter = filterStatus === 'All' || a.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    await onBookAppointment({
      ...form,
      status: 'Scheduled',
    });
    setShowModal(false);
  };

  const handleStatusChange = async (id: string, status: string) => {
    setStatusError('');
    setUpdatingAppointmentId(id);
    try {
      await onUpdateStatus(id, status);
    } catch (error) {
      setStatusError(error instanceof Error ? error.message : 'Unable to update appointment status.');
    } finally {
      setUpdatingAppointmentId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={22} color="var(--brand-teal)" />
            Appointments & Consultation Scheduling
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Manage outpatient appointment queues, patient check-ins, and doctor schedule allocations
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
          Schedule Appointment
        </button>
      </div>

      <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', background: '#fff' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: '280px', maxWidth: '100%' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--gray-400)' }} />
            <input
              type="text"
              placeholder="Search by patient or doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
            />
          </div>
          <select
            className="input"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: '8px 12px', fontSize: '13px', width: '180px' }}
          >
            <option value="All">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Checked In">Checked In</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="No Show">No Show</option>
          </select>
        </div>
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
          Total Listed: <strong>{filtered.length}</strong> appointments
        </div>
      </div>

      {statusError && (
        <div className="alert alert-danger" role="alert">
          {statusError}
        </div>
      )}

      <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                {['ID', 'Patient Name', 'Doctor & Specialty', 'Time & Date', 'Type', 'Status', 'Update Status'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--gray-400)' }}>
                    No appointments match the selected criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((a, idx) => (
                  <tr key={a.id} style={{ borderBottom: idx < filtered.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 600, color: 'var(--brand-teal)' }}>
                      {a.id}
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--gray-900)' }}>
                      {a.patient}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ color: 'var(--gray-800)', fontWeight: 500 }}>{a.doctor}</div>
                      <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>{a.department}</div>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>
                      <div>{a.time}</div>
                      <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>{a.date || 'Today'}</div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span className="tag">{a.type}</span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span
                        style={{
                          padding: '3px 10px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          background: statusColors[a.status]?.bg || 'var(--gray-100)',
                          color: statusColors[a.status]?.color || 'var(--gray-700)',
                        }}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <select
                        value={a.status}
                        onChange={(e) => void handleStatusChange(a.id, e.target.value)}
                        disabled={updatingAppointmentId !== null}
                        aria-label={`Update status for appointment ${a.id}`}
                        style={{
                          padding: '4px 8px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--gray-300)',
                          fontSize: '12px',
                          background: '#fff',
                        }}
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Checked In">Checked In</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="No Show">No Show</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '460px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <h4 style={{ margin: '0 0 16px' }}>Schedule Outpatient Appointment</h4>
            <form onSubmit={handleBook} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label>Patient Full Name *</label>
                <input className="input" required value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Select Consultant *</label>
                <input className="input" required value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Appointment Date</label>
                  <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Time Slot</label>
                  <input className="input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px' }}>Confirm Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
