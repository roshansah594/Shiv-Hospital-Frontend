import React, { useState } from 'react';
import { BookOpen, Search, UserPlus, Banknote, FileText, X, AlertCircle, Printer } from 'lucide-react';
import { ShivLetterhead, printShivLetterhead, escapeHtml } from '../../../components/ShivLetterhead';
import type { CustomerLedgerResponse, PharmacyCustomer } from '../../../api/pharmacy';
import type { Patient } from '../../../api/patients';

interface PharmacyLedgerViewProps {
  customers: PharmacyCustomer[];
  patients: Patient[];
  onCreateCustomer: (data: {
    name: string;
    phone: string;
    email?: string;
    address?: string;
    patientId?: number;
    creditLimit?: number;
  }) => Promise<PharmacyCustomer>;
  onFetchLedger: (customerId: number) => Promise<CustomerLedgerResponse>;
  onRecordPayment: (
    customerId: number,
    data: { amount: number; paymentMethod: string; referenceNo?: string; notes?: string }
  ) => Promise<void>;
}

export const PharmacyLedgerView: React.FC<PharmacyLedgerViewProps> = ({
  customers,
  patients,
  onCreateCustomer,
  onFetchLedger,
  onRecordPayment,
}) => {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [ledgerData, setLedgerData] = useState<CustomerLedgerResponse | null>(null);
  const [settleCustomer, setSettleCustomer] = useState<PharmacyCustomer | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [custForm, setCustForm] = useState({
    patientId: '',
    name: '',
    phone: '',
    email: '',
    address: '',
    creditLimit: 15000,
  });

  const [payForm, setPayForm] = useState({
    amount: 0,
    paymentMethod: 'CASH',
    referenceNo: '',
    notes: '',
  });

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.customerCode.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      (c.patientUid && c.patientUid.toLowerCase().includes(q))
    );
  });

  const totalReceivable = customers.reduce((sum, c) => sum + c.creditBalance, 0);
  const activeCreditAccounts = customers.filter((c) => c.creditBalance > 0).length;
  const totalSalesVolume = customers.reduce((sum, c) => sum + c.totalPurchases, 0);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onCreateCustomer({
        name: custForm.name,
        phone: custForm.phone,
        email: custForm.email || undefined,
        address: custForm.address || undefined,
        patientId: custForm.patientId ? Number(custForm.patientId) : undefined,
        creditLimit: Number(custForm.creditLimit) || 15000,
      });
      setShowAddModal(false);
      setCustForm({ patientId: '', name: '', phone: '', email: '', address: '', creditLimit: 15000 });
    } catch (err: any) {
      setError(err?.message || 'Failed to add customer.');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenLedger = async (customer: PharmacyCustomer) => {
    setError('');
    try {
      const res = await onFetchLedger(customer.id);
      setLedgerData(res);
    } catch (err: any) {
      setError(err?.message || 'Could not load customer statement.');
    }
  };

  const handleOpenSettle = (customer: PharmacyCustomer) => {
    setError('');
    setPayForm({
      amount: customer.creditBalance,
      paymentMethod: 'CASH',
      referenceNo: '',
      notes: 'Khata due settlement',
    });
    setSettleCustomer(customer);
  };

  const handleSettleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settleCustomer) return;
    setSaving(true);
    setError('');
    try {
      await onRecordPayment(settleCustomer.id, payForm);
      setSettleCustomer(null);
    } catch (err: any) {
      setError(err?.message || 'Could not record payment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BookOpen size={22} color="var(--brand-teal)" />
            Pharmacy Customer Ledger (Khata)
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Manage credit (Khata) accounts, hospital patient billing profiles, and credit settlement receipts
          </p>
        </div>
        <button onClick={() => { setError(''); setShowAddModal(true); }} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
          <UserPlus size={16} /> Add Ledger Customer
        </button>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--gray-400)', fontWeight: 600 }}>Registered Profiles</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: 'var(--gray-900)' }}>{customers.length}</p>
        </div>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--warning)', fontWeight: 600 }}>Total Khata Receivable</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: totalReceivable > 0 ? 'var(--danger)' : 'var(--success)' }}>
            ₹{totalReceivable.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--gray-400)', fontWeight: 600 }}>Accounts with Dues</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: 'var(--gray-900)' }}>{activeCreditAccounts}</p>
        </div>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--brand-teal)', fontWeight: 600 }}>Total Customer Spend</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: 'var(--brand-teal)' }}>
            ₹{totalSalesVolume.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={16} /> <span>{error}</span>
        </div>
      )}

      {/* Search */}
      <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
        <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
          <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
          <input
            type="text"
            placeholder="Search customer name, code, UID, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
          />
        </div>
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
          Showing <strong>{filtered.length}</strong> accounts
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                {['Code', 'Customer Name', 'Contact', 'Lifetime Spend', 'Credit Limit', 'Balance Due', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--gray-400)' }}>
                    No customer accounts found. Click "+ Add Ledger Customer" to create a profile.
                  </td>
                </tr>
              ) : (
                filtered.map((c, idx) => (
                  <tr key={c.id} style={{ borderBottom: idx < filtered.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 600, color: 'var(--brand-teal)' }}>
                      {c.customerCode}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <strong style={{ color: 'var(--gray-900)' }}>{c.name}</strong>
                      {c.patientUid && (
                        <span style={{ marginLeft: '6px', fontSize: '11px', padding: '1px 6px', borderRadius: '4px', background: 'var(--info-light)', color: 'var(--info)', fontWeight: 600 }}>
                          {c.patientUid}
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>
                      <div>{c.phone}</div>
                      {c.email && <div style={{ fontSize: '11.5px', color: 'var(--gray-400)' }}>{c.email}</div>}
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>
                      ₹{c.totalPurchases.toFixed(2)} ({c.salesCount} bills)
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>
                      ₹{c.creditLimit.toLocaleString()}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span
                        style={{
                          padding: '3px 9px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          background: c.creditBalance > 0 ? 'var(--danger-light)' : 'var(--success-light)',
                          color: c.creditBalance > 0 ? 'var(--danger)' : 'var(--success)',
                        }}
                      >
                        ₹{c.creditBalance.toFixed(2)}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleOpenLedger(c)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '11.5px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', background: '#fff', cursor: 'pointer', fontWeight: 600 }}
                      >
                        <FileText size={12} /> Statement
                      </button>
                      {c.creditBalance > 0 && (
                        <button
                          onClick={() => handleOpenSettle(c)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '11.5px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--success)', background: 'var(--success-light)', color: 'var(--success)', cursor: 'pointer', fontWeight: 600 }}
                        >
                          <Banknote size={12} /> Settle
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

      {/* Add Customer Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '460px', maxWidth: '100%', padding: '24px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h4 style={{ margin: 0 }}>Register Ledger Customer</h4>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <label>Link Existing Hospital Patient (Optional)</label>
                <select
                  className="input"
                  value={custForm.patientId}
                  onChange={(e) => {
                    const pid = e.target.value;
                    const pat = patients.find((p) => String(p.id) === pid);
                    setCustForm({
                      ...custForm,
                      patientId: pid,
                      name: pat ? `${pat.firstName} ${pat.lastName}` : custForm.name,
                      phone: pat ? pat.phone : custForm.phone,
                      email: pat?.email || custForm.email,
                      address: pat?.address || custForm.address,
                    });
                  }}
                >
                  <option value="">— External / Walk-in Credit Customer —</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.patientUid})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Customer Name *</label>
                <input className="input" required value={custForm.name} onChange={(e) => setCustForm({ ...custForm, name: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label>Phone *</label>
                  <input className="input" required value={custForm.phone} onChange={(e) => setCustForm({ ...custForm, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Credit Limit (₹)</label>
                  <input type="number" min="0" className="input" value={custForm.creditLimit} onChange={(e) => setCustForm({ ...custForm, creditLimit: Number(e.target.value) })} />
                </div>
              </div>
              <div className="form-group">
                <label>Address</label>
                <input className="input" value={custForm.address} onChange={(e) => setCustForm({ ...custForm, address: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-outline" style={{ padding: '7px 14px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '7px 18px' }}>{saving ? 'Saving...' : 'Save Account'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Statement Modal (Shiv Hospital Letterhead) */}
      {ledgerData && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div className="card" style={{ width: '760px', maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '20px', background: '#fff' }}>
            <ShivLetterhead
              refNo={`SH/KHT/${new Date().getFullYear()}/${ledgerData.customer.customerCode}`}
              date={new Date()}
              documentTitle="PHARMACY CUSTOMER LEDGER (KHATA) STATEMENT"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px', padding: '8px 12px', background: 'rgba(255,255,255,0.8)', borderRadius: '6px', border: '1px solid #BFDBFE', fontSize: '12.5px' }}>
                <div>
                  Customer: <strong>{ledgerData.customer.name}</strong> ({ledgerData.customer.customerCode})<br />
                  <span style={{ fontSize: '11.5px', color: '#475569' }}>Phone: {ledgerData.customer.phone}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  Balance Due: <strong style={{ color: '#DC2626' }}>₹{ledgerData.customer.creditBalance.toFixed(2)}</strong><br />
                  <span style={{ fontSize: '11.5px', color: '#475569' }}>Credit Limit: ₹{ledgerData.customer.creditLimit.toLocaleString()}</span>
                </div>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', background: 'rgba(255,255,255,0.85)' }}>
                <thead>
                  <tr style={{ background: '#E0F2FE', borderBottom: '1.5px solid #009CE0', color: '#0F2A56' }}>
                    {['Date', 'Type', 'Reference', 'Amount', 'Balance After', 'Notes'].map((h) => (
                      <th key={h} style={{ padding: '7px 8px', textAlign: 'left', fontSize: '11px', border: '1px solid #CBD5E1' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ledgerData.entries.length === 0 ? (
                    <tr><td colSpan={6} style={{ padding: '20px', textAlign: 'center', color: 'var(--gray-400)', border: '1px solid #CBD5E1' }}>No ledger transactions yet.</td></tr>
                  ) : (
                    ledgerData.entries.map((e) => (
                      <tr key={e.id}>
                        <td style={{ padding: '7px 8px', color: '#475569', border: '1px solid #CBD5E1' }}>{e.createdAt.slice(0, 16).replace('T', ' ')}</td>
                        <td style={{ padding: '7px 8px', fontWeight: 600, color: e.entryType === 'DEBIT_SALE' ? '#DC2626' : '#16A34A', border: '1px solid #CBD5E1' }}>{e.entryType}</td>
                        <td style={{ padding: '7px 8px', fontFamily: 'monospace', border: '1px solid #CBD5E1' }}>{e.referenceNo}</td>
                        <td style={{ padding: '7px 8px', fontWeight: 700, border: '1px solid #CBD5E1' }}>₹{e.amount.toFixed(2)}</td>
                        <td style={{ padding: '7px 8px', fontWeight: 700, border: '1px solid #CBD5E1' }}>₹{e.balanceAfter.toFixed(2)}</td>
                        <td style={{ padding: '7px 8px', color: '#475569', border: '1px solid #CBD5E1' }}>{e.notes}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </ShivLetterhead>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '14px' }}>
              <button
                onClick={() => {
                  const rows = ledgerData.entries.length
                    ? ledgerData.entries
                        .map(
                          (e) => `<tr>
                            <td>${escapeHtml(e.createdAt.slice(0, 16).replace('T', ' '))}</td>
                            <td><strong>${escapeHtml(e.entryType)}</strong></td>
                            <td>${escapeHtml(e.referenceNo)}</td>
                            <td class="num">₹${e.amount.toFixed(2)}</td>
                            <td class="num"><strong>₹${e.balanceAfter.toFixed(2)}</strong></td>
                            <td>${escapeHtml(e.notes)}</td>
                          </tr>`
                        )
                        .join('')
                    : '<tr><td colspan="6" class="ctr">No ledger transactions recorded yet.</td></tr>';
                  printShivLetterhead({
                    title: `Ledger Statement - ${ledgerData.customer.customerCode}`,
                    refNo: `SH/KHT/${new Date().getFullYear()}/${ledgerData.customer.customerCode}`,
                    date: new Date(),
                    documentTitle: 'PHARMACY CUSTOMER LEDGER (KHATA) STATEMENT',
                    bodyHtml: `
                      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:10px;padding:8px 10px;background:rgba(255,255,255,0.85);border:1px solid #BFDBFE;border-radius:6px;">
                        <div><strong>${escapeHtml(ledgerData.customer.name)}</strong> (${escapeHtml(ledgerData.customer.customerCode)})<br/>Phone: ${escapeHtml(ledgerData.customer.phone)}</div>
                        <div style="text-align:right;">Balance Due: <strong style="color:#DC2626;">₹${ledgerData.customer.creditBalance.toFixed(2)}</strong><br/>Credit Limit: ₹${ledgerData.customer.creditLimit.toLocaleString()}</div>
                      </div>
                      <table>
                        <thead><tr><th>Date</th><th>Type</th><th>Reference</th><th class="num">Amount</th><th class="num">Balance After</th><th>Notes</th></tr></thead>
                        <tbody>${rows}</tbody>
                      </table>
                    `,
                  });
                }}
                className="btn btn-outline"
                style={{ padding: '8px 14px', fontSize: '12.5px' }}
              >
                <Printer size={14} /> Print Statement
              </button>
              <button onClick={() => setLedgerData(null)} className="btn btn-primary" style={{ padding: '8px 18px', fontSize: '12.5px' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settle Payment Modal */}
      {settleCustomer && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '420px', maxWidth: '100%', padding: '24px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h4 style={{ margin: 0 }}>Receive Khata Settlement</h4>
              <button onClick={() => setSettleCustomer(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--gray-500)', margin: '0 0 12px' }}>
              Account: <strong>{settleCustomer.name}</strong> · Due: <strong>₹{settleCustomer.creditBalance.toFixed(2)}</strong>
            </p>
            <form onSubmit={handleSettleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <label>Amount Received (₹) *</label>
                <input type="number" step="0.01" min="1" max={settleCustomer.creditBalance} className="input" required value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Payment Mode</label>
                <select className="input" value={payForm.paymentMethod} onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })}>
                  <option value="CASH">Cash Counter</option>
                  <option value="ESEWA">eSewa / UPI / QR</option>
                  <option value="CARD">Bank / Card</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                </select>
              </div>
              <div className="form-group">
                <label>Reference / Receipt #</label>
                <input className="input" placeholder="Optional UTR / Cheque #" value={payForm.referenceNo} onChange={(e) => setPayForm({ ...payForm, referenceNo: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
                <button type="button" onClick={() => setSettleCustomer(null)} className="btn btn-outline" style={{ padding: '7px 14px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '7px 18px' }}>{saving ? 'Recording...' : 'Record Settlement'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
