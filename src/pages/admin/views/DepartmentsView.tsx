import React, { useState } from 'react';
import { AlertCircle, Building2, Plus, Stethoscope, Trash2 } from 'lucide-react';
import type { Department } from '../../../api/departments';

interface DepartmentsViewProps {
  departments: Department[];
  onAddDepartment: (dept: Partial<Department>) => Promise<void>;
  onDeleteDepartment: (id: number) => Promise<void>;
}

export const DepartmentsView: React.FC<DepartmentsViewProps> = ({
  departments,
  onAddDepartment,
  onDeleteDepartment,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingDepartmentId, setDeletingDepartmentId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleDeleteDepartment = async (dept: Department) => {
    if (!window.confirm(`Delete the ${dept.name} department? It will be removed from the active clinical divisions.`)) {
      return;
    }

    setDeleteError('');
    setDeletingDepartmentId(dept.id);
    try {
      await onDeleteDepartment(dept.id);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Unable to delete the department.');
    } finally {
      setDeletingDepartmentId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onAddDepartment({ name, description, isActive: true });
      setShowModal(false);
      setName('');
      setDescription('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Building2 size={22} color="var(--brand-teal)" />
            Clinical & Specialized Departments
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Super-specialty divisions, clinical excellence centers, and outpatient consultation wings
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
          <Plus size={16} /> Create Department
        </button>
      </div>

      {deleteError && (
        <div className="alert alert-danger" role="alert" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={16} />
          <span>{deleteError}</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
        {departments.map((dept) => (
          <div key={dept.id} className="card" style={{ padding: '20px', border: '1px solid var(--gray-200)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                <h4 style={{ margin: 0, color: 'var(--gray-900)' }}>{dept.name}</h4>
                <span style={{ fontSize: '11px', background: 'var(--success-light)', color: 'var(--success)', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontWeight: 600, flexShrink: 0 }}>
                  Active
                </span>
              </div>
              <p style={{ margin: '8px 0 0', fontSize: '12.5px', color: 'var(--gray-600)' }}>
                {dept.description || 'Comprehensive clinical diagnosis and tertiary care'}
              </p>
            </div>

            <div style={{ paddingTop: '12px', borderTop: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--gray-500)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
                  <Stethoscope size={13} color="var(--brand-teal)" /> {dept.doctorsCount ?? 2} Consultants
                </span>
                <span style={{ whiteSpace: 'nowrap' }}>{dept.servicesCount ?? 6} Procedures</span>
              </div>

              <button
                type="button"
                onClick={() => handleDeleteDepartment(dept)}
                disabled={deletingDepartmentId !== null}
                aria-label={`Delete ${dept.name} department`}
                title="Delete Department"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 8px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--danger)',
                  background: '#fff',
                  color: 'var(--danger)',
                  cursor: deletingDepartmentId !== null ? 'not-allowed' : 'pointer',
                  opacity: deletingDepartmentId !== null ? 0.6 : 1,
                  fontSize: '11px',
                  fontWeight: 500,
                  flexShrink: 0,
                }}
              >
                <Trash2 size={13} />
                {deletingDepartmentId === dept.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '440px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <h4 style={{ margin: '0 0 16px' }}>Create Clinical Department</h4>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label>Department Name *</label>
                <input className="input" required placeholder="e.g. Pulmonology & Chest Medicine" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Description & Scope</label>
                <textarea className="input" rows={3} placeholder="Scope of medical services and clinical competencies..." value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '8px 20px' }}>
                  {saving ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
