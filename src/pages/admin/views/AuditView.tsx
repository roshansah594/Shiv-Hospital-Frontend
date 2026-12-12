import React, { useState } from 'react';
import { History, Search } from 'lucide-react';
import type { AuditLogItem } from '../../../api/audit';

interface AuditViewProps {
  logs: AuditLogItem[];
}

export const AuditView: React.FC<AuditViewProps> = ({ logs }) => {
  const [search, setSearch] = useState('');

  const filtered = logs.filter((l) => {
    const q = search.toLowerCase();
    return l.action.toLowerCase().includes(q) || l.resource.toLowerCase().includes(q) || l.user.toLowerCase().includes(q);
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <History size={22} color="var(--brand-teal)" />
          Hospital Compliance & Security Audit Logs
        </h3>
        <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
          Immutable audit trails of clinical operations, patient record accesses, drug dispensations, and logins
        </p>
      </div>

      <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
        <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
          <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--gray-400)' }} />
          <input
            type="text"
            placeholder="Search action, resource, or actor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
          />
        </div>
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
          Recorded Events: <strong>{filtered.length}</strong>
        </div>
      </div>

      <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                {['Timestamp', 'Action Executed', 'Target Resource', 'Actor / Operator', 'IP Address', 'Audit Details'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((log, idx) => (
                <tr key={log.id} style={{ borderBottom: idx < filtered.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-500)', fontSize: '12px', whiteSpace: 'nowrap' }}>
                    {log.createdAt}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span className="badge badge-teal" style={{ fontSize: '11px', fontFamily: 'monospace' }}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--gray-700)', fontWeight: 500 }}>
                    {log.resource} {log.resourceId ? `(#${log.resourceId})` : ''}
                  </td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--gray-900)' }}>
                    {log.user}
                  </td>
                  <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: '12px', color: 'var(--gray-500)' }}>
                    {log.ipAddress || '127.0.0.1'}
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: '11.5px', color: 'var(--gray-600)', maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {log.details || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
