import React, { useState } from 'react';
import { ShieldCheck, Plus, Search, KeyRound, CheckCircle, AlertCircle, Copy, X } from 'lucide-react';
import type { UserAccount, Role } from '../../../api/users';
import { authApi } from '../../../api/auth';

interface UsersViewProps {
  users: UserAccount[];
  roles: Role[];
  onCreateUser: (usr: Partial<UserAccount> & { password: string }) => Promise<void>;
  onToggleStatus: (id: number, newStatus: UserAccount['status']) => Promise<void>;
}

export const UsersView: React.FC<UsersViewProps> = ({
  users,
  roles,
  onCreateUser,
  onToggleStatus,
}) => {
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [createError, setCreateError] = useState('');
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    roleName: 'Doctor',
    password: '',
  });

  // Reset password modal state
  const [resetModalUser, setResetModalUser] = useState<UserAccount | null>(null);
  const [customResetPass, setCustomResetPass] = useState('');
  const [resetResult, setResetResult] = useState<{ temporaryPassword?: string; message: string } | null>(null);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');
  const [copied, setCopied] = useState(false);

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    setSaving(true);
    try {
      await onCreateUser({
        ...form,
        name: `${form.firstName} ${form.lastName}`,
        status: 'ACTIVE',
        roles: [form.roleName],
        createdAt: new Date().toISOString().slice(0, 10),
      });
      setShowModal(false);
      setForm({ firstName: '', lastName: '', email: '', phone: '', roleName: 'Doctor', password: '' });
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : 'Unable to create the user account.');
    } finally {
      setSaving(false);
    }
  };

  const handleTriggerReset = async () => {
    if (!resetModalUser) return;
    setResetLoading(true);
    setResetError('');
    try {
      const res = await authApi.adminResetUserPassword(resetModalUser.id, customResetPass || undefined);
      setResetResult(res);
    } catch (err: any) {
      setResetError(err?.message || 'Failed to reset password.');
    } finally {
      setResetLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={22} color="var(--brand-teal)" />
            User Identity & Role-Based Access Control (RBAC)
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            System accounts, clinical authentication credentials, and granular privilege mappings
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
          <Plus size={16} /> Create User Account
        </button>
      </div>

      <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
        <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
          <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--gray-400)' }} />
          <input
            type="text"
            placeholder="Search accounts by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
          />
        </div>
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
          Configured Users: <strong>{filtered.length}</strong>
        </div>
      </div>

      <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                {['User', 'Email Address', 'Assigned Roles', 'Account Status', 'Created', 'Security Actions'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((u, idx) => {
                const isActive = u.status === 'ACTIVE';
                return (
                  <tr key={u.id} style={{ borderBottom: idx < filtered.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--gray-900)' }}>
                      {u.name}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>
                      {u.email}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {u.roles.map((r) => (
                          <span key={r} className="badge badge-teal" style={{ fontSize: '11px' }}>{r}</span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span
                        style={{
                          padding: '3px 8px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '11px',
                          fontWeight: 600,
                          background: isActive ? 'var(--success-light)' : 'var(--danger-light)',
                          color: isActive ? 'var(--success)' : 'var(--danger)',
                        }}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--gray-500)', fontSize: '12px' }}>
                      {u.createdAt}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {u.email !== 'admin@shivhospital.com' && (
                          <button
                            onClick={() => onToggleStatus(u.id, isActive ? 'SUSPENDED' : 'ACTIVE')}
                            style={{
                              padding: '4px 10px',
                              fontSize: '11.5px',
                              borderRadius: 'var(--radius-sm)',
                              border: `1px solid ${isActive ? 'var(--danger)' : 'var(--success)'}`,
                              background: '#fff',
                              color: isActive ? 'var(--danger)' : 'var(--success)',
                              cursor: 'pointer',
                              fontWeight: 600,
                            }}
                          >
                            {isActive ? 'Suspend' : 'Reactivate'}
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setResetModalUser(u);
                            setResetResult(null);
                            setResetError('');
                            setCustomResetPass('');
                          }}
                          style={{
                            padding: '4px 10px',
                            fontSize: '11.5px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--gray-300)',
                            background: '#fff',
                            color: 'var(--gray-700)',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontWeight: 600,
                          }}
                        >
                          <KeyRound size={12} color="var(--brand-teal)" /> Reset Password
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Catalog */}
      <div className="card" style={{ padding: '20px', border: '1px solid var(--gray-200)', background: '#fff' }}>
        <h4 style={{ margin: '0 0 12px' }}>Standard Hospital RBAC Role Matrix (8 Roles)</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '12px' }}>
          {roles.map((r) => (
            <div key={r.id} style={{ padding: '12px', background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-200)' }}>
              <strong style={{ color: 'var(--brand-teal)', fontSize: '13px', display: 'block' }}>{r.name}</strong>
              <p style={{ margin: '4px 0 0', fontSize: '11.5px', color: 'var(--gray-600)' }}>{r.description}</p>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '460px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <h4 style={{ margin: '0 0 16px' }}>Create User Account</h4>
            {createError && (
              <div className="alert alert-danger" role="alert" style={{ marginBottom: '14px' }}>
                <AlertCircle size={16} /> {createError}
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
              <div className="form-group">
                <label>Email Address *</label>
                <input type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label>System Role *</label>
                <select className="input" required value={form.roleName} onChange={(e) => setForm({ ...form, roleName: e.target.value })}>
                  {roles.map((r) => (
                    <option key={r.id} value={r.name}>{r.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Initial Password *</label>
                <input
                  type="password"
                  className="input"
                  autoComplete="new-password"
                  minLength={8}
                  pattern="(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9]).{8,}"
                  title="Use at least 8 characters with uppercase, lowercase, and a number."
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--gray-500)' }}>
                  At least 8 characters, including uppercase, lowercase, and a number.
                </p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '8px 20px' }}>{saving ? 'Creating...' : 'Create User'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Reset User Password Modal */}
      {resetModalUser && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ maxWidth: '480px', width: '100%', padding: '28px', background: '#fff', border: '1px solid var(--gray-200)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <KeyRound size={18} color="var(--brand-teal)" />
                  Reset User Password
                </h4>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
                  User: <strong>{resetModalUser.name}</strong> ({resetModalUser.email})
                </p>
              </div>
              <button
                onClick={() => setResetModalUser(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}
              >
                <X size={18} />
              </button>
            </div>

            {resetResult ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="alert alert-success" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <CheckCircle size={16} />
                  <span>{resetResult.message}</span>
                </div>

                <div style={{ background: 'var(--gray-50)', padding: '16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-200)' }}>
                  <p style={{ margin: '0 0 6px', fontSize: '12px', color: 'var(--gray-500)', textTransform: 'uppercase', fontWeight: 600 }}>Temporary Access Password</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)' }}>
                    <code style={{ fontSize: '16px', fontWeight: 700, color: 'var(--brand-teal)' }}>{resetResult.temporaryPassword}</code>
                    <button
                      onClick={() => copyToClipboard(resetResult.temporaryPassword || '')}
                      className="btn btn-outline btn-sm"
                      style={{ padding: '4px 8px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Copy size={12} /> {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <p style={{ margin: '8px 0 0', fontSize: '12px', color: 'var(--gray-500)' }}>
                    Provide this temporary password to the user. They will be required to change it upon signing in.
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                  <button onClick={() => setResetModalUser(null)} className="btn btn-primary" style={{ padding: '8px 20px' }}>
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {resetError && (
                  <div className="alert alert-danger" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <AlertCircle size={16} />
                    <span>{resetError}</span>
                  </div>
                )}

                <div className="form-group">
                  <label>Custom Temporary Password (Optional)</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Leave empty to auto-generate secure password"
                    value={customResetPass}
                    onChange={(e) => setCustomResetPass(e.target.value)}
                  />
                  <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--gray-400)' }}>
                    If left blank, the system will generate a strong random temporary password.
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                  <button type="button" onClick={() => setResetModalUser(null)} className="btn btn-outline" style={{ padding: '8px 16px' }}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleTriggerReset}
                    disabled={resetLoading}
                    className="btn btn-primary"
                    style={{ padding: '8px 20px' }}
                  >
                    {resetLoading ? 'Resetting...' : 'Confirm Reset Password'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
