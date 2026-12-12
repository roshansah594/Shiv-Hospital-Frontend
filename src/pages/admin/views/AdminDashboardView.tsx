import React from 'react';
import {
  BedDouble,
  Activity,
  Siren,
  Stethoscope,
  UserRoundCheck,
  Clock,
  PlusCircle,
  Calendar,
  Users,
  CreditCard,
} from 'lucide-react';
import type { OperationalMetrics, FacilityStatusItem } from '../../../api/analytics';
import type { AppointmentRecord } from '../../AppointmentsPage';
import type { AdminTabId } from '../types';

interface AdminDashboardViewProps {
  operational: OperationalMetrics;
  facilityStatus: FacilityStatusItem[];
  appointments: AppointmentRecord[];
  onNavigate: (tab: AdminTabId) => void;
  onUpdateAppointmentStatus?: (id: string, newStatus: string) => Promise<void>;
}

const statusColors: Record<string, { bg: string; color: string }> = {
  'Checked In': { bg: 'var(--info-light)', color: 'var(--info)' },
  'Scheduled': { bg: 'var(--gray-100)', color: 'var(--gray-600)' },
  'In Progress': { bg: 'var(--warning-light)', color: 'var(--warning)' },
  'No Show': { bg: 'var(--danger-light)', color: 'var(--danger)' },
  'Completed': { bg: 'var(--success-light)', color: 'var(--success)' },
};

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  operational,
  facilityStatus,
  appointments,
  onNavigate,
  onUpdateAppointmentStatus,
}) => {
  const updateAppointmentStatus = (id: string, status: string) => {
    if (!onUpdateAppointmentStatus) return;
    void onUpdateAppointmentStatus(id, status).catch((error) => {
      console.error('Could not update appointment status:', error);
    });
  };

  const metricCards = [
    {
      label: 'Available Beds',
      value: String(operational.availableBeds),
      detail: `of ${operational.totalBeds} total beds`,
      icon: BedDouble,
      color: 'var(--brand-teal)',
    },
    {
      label: 'Occupied Beds',
      value: String(operational.occupiedBeds),
      detail: `${operational.occupancyRate}% occupancy`,
      icon: Activity,
      color: 'var(--warning)',
    },
    {
      label: 'Main ER Wait',
      value: operational.erWaitTime || '18 min',
      detail: 'Moderate activity',
      icon: Siren,
      color: 'var(--info)',
    },
    {
      label: 'Doctors Listed',
      value: String(operational.doctorsCount),
      detail: 'Across all specialties',
      icon: Stethoscope,
      color: 'var(--success)',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ margin: 0 }}>Executive Hospital Dashboard</h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Real-time telemetry, bed allocation, and daily clinical throughput
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--gray-500)', background: '#fff', padding: '6px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-200)' }}>
          <Clock size={13} color="var(--brand-teal)" />
          <span>Synchronized: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
        {metricCards.map((metric) => (
          <div key={metric.label} className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <p style={{ fontSize: '11px', color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, margin: 0 }}>
                {metric.label}
              </p>
              <metric.icon size={20} color={metric.color} />
            </div>
            <p style={{ fontSize: '26px', fontWeight: 800, color: 'var(--gray-900)', margin: '8px 0 2px' }}>
              {metric.value}
            </p>
            <span style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{metric.detail}</span>
          </div>
        ))}
      </div>

      {/* Quick Launchpad Buttons */}
      <div className="card" style={{ padding: '16px 20px', border: '1px solid var(--gray-200)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', background: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <PlusCircle size={18} color="var(--brand-teal)" />
          <strong style={{ fontSize: '13.5px' }}>Quick Clinical Actions:</strong>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button onClick={() => onNavigate('patients')} className="btn btn-outline" style={{ padding: '6px 14px', fontSize: '12.5px' }}>
            <Users size={14} /> Register Patient
          </button>
          <button onClick={() => onNavigate('appointments')} className="btn btn-outline" style={{ padding: '6px 14px', fontSize: '12.5px' }}>
            <Calendar size={14} /> New Appointment
          </button>
          <button onClick={() => onNavigate('ipd')} className="btn btn-outline" style={{ padding: '6px 14px', fontSize: '12.5px' }}>
            <BedDouble size={14} /> Admit Inpatient
          </button>
          <button onClick={() => onNavigate('billing')} className="btn btn-primary" style={{ padding: '6px 14px', fontSize: '12.5px' }}>
            <CreditCard size={14} /> Create Invoice
          </button>
        </div>
      </div>

      {/* Dynamic Bed Availability & Facility Status — strictly unified data */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* Bed Availability — zero contradiction with top card */}
        <div className="card" style={{ padding: '20px', border: '1px solid var(--gray-200)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
              <BedDouble size={17} color="var(--brand-teal)" /> Bed Availability
            </h4>
            <span style={{ fontSize: '11px', fontWeight: 600, background: 'var(--brand-teal-light)', color: 'var(--brand-teal-dark)', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>
              Live Telemetry
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
            <span style={{ color: 'var(--gray-500)' }}>Occupied</span>
            <strong>{operational.occupiedBeds} beds ({operational.occupancyRate}%)</strong>
          </div>

          {/* Unified dynamic progress bar */}
          <div style={{ height: '10px', background: 'var(--gray-100)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.min(100, Math.max(0, operational.occupancyRate))}%`,
                height: '100%',
                background: operational.occupancyRate > 80 ? 'var(--danger)' : operational.occupancyRate > 50 ? 'var(--warning)' : 'var(--brand-teal)',
                borderRadius: 'var(--radius-full)',
                transition: 'width 0.4s ease-in-out',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '13px' }}>
            <span style={{ color: 'var(--gray-500)' }}>Available</span>
            <strong style={{ color: 'var(--success)' }}>{operational.availableBeds} beds</strong>
          </div>

          <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ color: 'var(--gray-500)', fontSize: '12px', margin: 0 }}>
              Configured hospital capacity: <strong>{operational.totalBeds} beds</strong>
            </p>
            <button
              onClick={() => onNavigate('beds')}
              style={{ background: 'none', border: 'none', color: 'var(--brand-teal)', fontSize: '12px', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
            >
              Manage Beds →
            </button>
          </div>
        </div>

        {/* Facility Status */}
        <div className="card" style={{ padding: '20px', border: '1px solid var(--gray-200)' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', margin: 0 }}>
            <UserRoundCheck size={17} color="var(--brand-teal)" /> Facility & Satellite Centers
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '14px' }}>
            {facilityStatus.map((service) => (
              <div key={service.label} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--gray-100)' }}>
                <div>
                  <strong style={{ display: 'block', fontSize: '13px', color: 'var(--gray-800)' }}>{service.label}</strong>
                  <span style={{ color: 'var(--gray-500)', fontSize: '11px' }}>{service.detail}</span>
                </div>
                <span style={{ color: 'var(--success)', background: 'var(--success-light)', borderRadius: 'var(--radius-full)', padding: '3px 8px', fontSize: '11px', fontWeight: 600 }}>
                  {service.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <Activity size={16} color="var(--brand-teal)" />
            Today's Scheduled Consultations & Visits
          </h4>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span className="badge badge-teal">{appointments.length} appointments</span>
            <button
              onClick={() => onNavigate('appointments')}
              style={{ background: 'none', border: 'none', color: 'var(--brand-teal)', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
            >
              View All →
            </button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                {['ID', 'Patient', 'Doctor', 'Time', 'Type', 'Status', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--gray-400)' }}>
                    No appointments currently queued for today.
                  </td>
                </tr>
              ) : (
                appointments.slice(0, 6).map((a, i) => (
                  <tr key={a.id} style={{ borderBottom: i < appointments.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                    <td style={{ padding: '12px 16px', color: 'var(--gray-500)', fontFamily: 'monospace', fontSize: '12px' }}>
                      {a.id}
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--gray-900)' }}>
                      {a.patient}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--gray-700)' }}>
                      {a.doctor}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>
                      {a.time}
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
                      {a.status === 'Scheduled' && onUpdateAppointmentStatus && (
                        <button
                          onClick={() => updateAppointmentStatus(a.id, 'Checked In')}
                          style={{
                            padding: '3px 8px',
                            fontSize: '11px',
                            background: 'var(--info-light)',
                            color: 'var(--info)',
                            border: '1px solid var(--info)',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            fontWeight: 600,
                          }}
                        >
                          Check In
                        </button>
                      )}
                      {a.status === 'Checked In' && onUpdateAppointmentStatus && (
                        <button
                          onClick={() => updateAppointmentStatus(a.id, 'In Progress')}
                          style={{
                            padding: '3px 8px',
                            fontSize: '11px',
                            background: 'var(--warning-light)',
                            color: 'var(--warning)',
                            border: '1px solid var(--warning)',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            fontWeight: 600,
                          }}
                        >
                          Start Visit
                        </button>
                      )}
                      {a.status === 'In Progress' && onUpdateAppointmentStatus && (
                        <button
                          onClick={() => updateAppointmentStatus(a.id, 'Completed')}
                          style={{
                            padding: '3px 8px',
                            fontSize: '11px',
                            background: 'var(--success-light)',
                            color: 'var(--success)',
                            border: '1px solid var(--success)',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            fontWeight: 600,
                          }}
                        >
                          Complete
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
