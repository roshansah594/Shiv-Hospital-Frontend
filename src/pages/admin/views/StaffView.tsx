import React, { useState } from 'react';
import { AlertCircle, UserCheck, Plus, Search, Phone, Building, Trash2 } from 'lucide-react';
import type { StaffMember } from '../../../api/staff';

interface StaffViewProps {
  staff: StaffMember[];
  onAddStaff: (member: Partial<StaffMember>) => Promise<void>;
  onDeleteStaff?: (id: number) => Promise<void>;
}

export const StaffView: React.FC<StaffViewProps> = ({ staff, onAddStaff, onDeleteStaff }) => {
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    position: 'Nursing Officer',
    department: 'General Ward',
    roleName: 'Nurse',
  });

  const filtered = staff.filter((s) => {
    const q = search.toLowerCase();
    return s.name.toLowerCase().includes(q) || s.employeeId.toLowerCase().includes(q) || s.position.toLowerCase().includes(q);
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      await onAddStaff({
        ...form,
        name: `${form.firstName} ${form.lastName}`,
      });
      setShowModal(false);
      setForm({ firstName: '', lastName: '', email: '', phone: '', position: 'Nursing Officer', department: 'General Ward', roleName: 'Nurse' });
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Unable to create the staff account.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserCheck size={22} color="var(--brand-teal)" />
            Staff & Workforce Management
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Nursing supervisors, laboratory technicians, pharmacists, receptionists, and administrative personnel
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
          <Plus size={16} /> Register Staff Member
        </button>
      </div>

      <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
        <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
          <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--gray-400)' }} />
          <input
            type="text"
            placeholder="Search by staff name, employee ID, role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
          />
        </div>
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
          Active Workforce: <strong>{filtered.length}</strong> staff
        </div>
      </div>

      <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                {['ID', 'Staff Name', 'Position / Designation', 'Department', 'Contact', 'Status', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, idx) => (
                <tr key={s.id} style={{ borderBottom: idx < filtered.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                  <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 600, color: 'var(--brand-teal)' }}>
                    {s.employeeId}
                  </td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--gray-900)' }}>
                    {s.name}
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-700)' }}>
                    <span className="tag">{s.position}</span>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Building size={13} color="var(--gray-400)" /> {s.department || 'General'}
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Phone size={12} color="var(--gray-400)" /> {s.phone || '—'}
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ padding: '3px 8px', borderRadius: 'var(--radius-full)', fontSize: '11px', fontWeight: 600, background: 'var(--success-light)', color: 'var(--success)' }}>
                      Active
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {onDeleteStaff && (
                      <button
                        onClick={() => onDeleteStaff(s.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '4px' }}
                        title="Remove Staff Member"
                      >
                        <Trash2 size={15} />
                      </button>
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
          <div className="card" style={{ width: '480px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <h4 style={{ margin: '0 0 16px' }}>Register New Staff Member</h4>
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
                  <label>Designation / Position *</label>
                  <input className="input" required value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <input className="input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="staff-role">Portal Role *</label>
                <select
                  id="staff-role"
                  className="input"
                  required
                  value={form.roleName}
                  onChange={(e) => setForm({ ...form, roleName: e.target.value })}
                >
                  {['Nurse', 'Receptionist', 'Laboratory Staff', 'Pharmacist', 'Accountant'].map((role) => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Email Address *</label>
                <input type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Phone Number *</label>
                <input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '8px 20px' }}>
                  {saving ? 'Saving...' : 'Add Staff Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
