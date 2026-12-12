import React, { useState } from 'react';
import { CreditCard, Plus, Printer } from 'lucide-react';
import type { Invoice, Payment } from '../../../api/billing';
import { ShivLetterhead, printShivLetterhead, escapeHtml } from '../../../components/ShivLetterhead';

const paymentMethodLabels: Record<Payment['paymentMethod'], string> = {
  CASH: 'Cash Counter',
  CARD: 'Credit / Debit Card',
  UPI: 'UPI',
  BANK_TRANSFER: 'Bank Transfer',
  INSURANCE: 'TPA / Health Insurance',
  OTHER: 'Other',
  ESEWA: 'eSewa',
  KHALTI: 'Khalti',
  QR: 'QR Payment',
};

interface BillingViewProps {
  invoices: Invoice[];
  payments: Payment[];
  onCreateInvoice: (inv: Partial<Invoice>) => Promise<void>;
  onRecordPayment: (pay: Partial<Payment>) => Promise<void>;
}

export const BillingView: React.FC<BillingViewProps> = ({
  invoices,
  payments,
  onCreateInvoice,
  onRecordPayment,
}) => {
  const [subTab, setSubTab] = useState<'invoices' | 'payments'>('invoices');
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [savingPayment, setSavingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [previewPayment, setPreviewPayment] = useState<Payment | null>(null);

  const [invForm, setInvForm] = useState({
    patientName: '',
    patientUid: 'PAT-000001',
    description: 'Specialist Consultation & Nursing Supervision',
    netAmount: 2500,
  });

  const [payForm, setPayForm] = useState({
    amount: 2500,
    paymentMethod: 'ESEWA' as Payment['paymentMethod'],
  });

  const filteredInvoices = invoices;

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreateInvoice({
      ...invForm,
      invoiceNumber: `INV-20261122-${String(invoices.length + 1).padStart(3, '0')}`,
      totalAmount: invForm.netAmount,
      discountAmount: 0,
      taxAmount: 0,
      paidAmount: 0,
      balanceAmount: invForm.netAmount,
      status: 'ISSUED',
      issuedAt: new Date().toISOString().slice(0, 10),
      items: [{ description: invForm.description, quantity: 1, unitPrice: invForm.netAmount, totalPrice: invForm.netAmount }],
    });
    setShowInvoiceModal(false);
    setInvForm({ patientName: '', patientUid: 'PAT-000001', description: 'Specialist Consultation & Nursing Supervision', netAmount: 2500 });
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    const amount = Number(payForm.amount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > selectedInvoice.balanceAmount) {
      setPaymentError(`Enter an amount greater than ₹0 and no more than the balance of ₹${selectedInvoice.balanceAmount.toLocaleString()}.`);
      return;
    }

    setPaymentError('');
    setSavingPayment(true);
    try {
      await onRecordPayment({
        invoiceId: selectedInvoice.id,
        invoiceNumber: selectedInvoice.invoiceNumber,
        patientName: selectedInvoice.patientName,
        amount,
        paymentMethod: payForm.paymentMethod,
        paidAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      });
      setShowPaymentModal(false);
      setSelectedInvoice(null);
    } catch (error) {
      setPaymentError(error instanceof Error ? error.message : 'Unable to record the payment.');
    } finally {
      setSavingPayment(false);
    }
  };

  const totalBilled = invoices.reduce((sum, i) => sum + i.netAmount, 0);
  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalOutstanding = invoices.reduce((sum, i) => sum + i.balanceAmount, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CreditCard size={22} color="var(--brand-teal)" />
            Revenue, Invoicing & Patient Financial Ledger
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Hospital bills, procedure charges, insurance reimbursement claims, and multi-mode receipts
          </p>
        </div>
        <button onClick={() => setShowInvoiceModal(true)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
          <Plus size={16} /> Generate Patient Invoice
        </button>
      </div>

      {/* Financial KPI bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--gray-400)', fontWeight: 600 }}>Total Billed Revenue</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: 'var(--gray-900)' }}>₹{totalBilled.toLocaleString()}</p>
        </div>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--success)', fontWeight: 600 }}>Total Realized / Paid</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: 'var(--success)' }}>₹{totalCollected.toLocaleString()}</p>
        </div>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--warning)', fontWeight: 600 }}>Outstanding Balance</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: 'var(--warning)' }}>₹{totalOutstanding.toLocaleString()}</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={() => setSubTab('invoices')}
          className={subTab === 'invoices' ? 'btn btn-primary' : 'btn btn-outline'}
          style={{ padding: '8px 18px', fontSize: '13px' }}
        >
          Invoices & Bills ({invoices.length})
        </button>
        <button
          onClick={() => setSubTab('payments')}
          className={subTab === 'payments' ? 'btn btn-primary' : 'btn btn-outline'}
          style={{ padding: '8px 18px', fontSize: '13px' }}
        >
          Receipts & Payments ({payments.length})
        </button>
      </div>

      {subTab === 'invoices' ? (
        <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                  {['Invoice #', 'Patient Name & UID', 'Date', 'Net Total', 'Paid', 'Balance', 'Status', 'Action'].map((h) => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((inv, idx) => (
                  <tr key={inv.id} style={{ borderBottom: idx < filteredInvoices.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 600, color: 'var(--brand-teal)' }}>
                      {inv.invoiceNumber}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <strong style={{ color: 'var(--gray-900)' }}>{inv.patientName}</strong>
                      <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>{inv.patientUid}</div>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>
                      {inv.issuedAt}
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--gray-900)' }}>
                      ₹{inv.netAmount.toLocaleString()}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--success)', fontWeight: 600 }}>
                      ₹{inv.paidAmount.toLocaleString()}
                    </td>
                    <td style={{ padding: '12px 16px', color: inv.balanceAmount > 0 ? 'var(--danger)' : 'var(--gray-500)', fontWeight: 600 }}>
                      ₹{inv.balanceAmount.toLocaleString()}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span
                        style={{
                          padding: '3px 8px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '11px',
                          fontWeight: 600,
                          background: inv.status === 'PAID' ? 'var(--success-light)' : 'var(--warning-light)',
                          color: inv.status === 'PAID' ? 'var(--success)' : 'var(--warning)',
                        }}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => setPreviewInvoice(inv)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '11.5px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', background: '#fff', cursor: 'pointer', fontWeight: 600 }}
                      >
                        <Printer size={12} /> Invoice
                      </button>
                      {inv.balanceAmount > 0 ? (
                        <button
                          onClick={() => {
                            setSelectedInvoice(inv);
                            setPayForm({ ...payForm, amount: inv.balanceAmount });
                            setPaymentError('');
                            setShowPaymentModal(true);
                          }}
                          style={{ padding: '4px 10px', fontSize: '11.5px', background: 'var(--brand-teal-light)', color: 'var(--brand-teal)', border: '1px solid var(--brand-teal)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}
                        >
                          Collect Payment
                        </button>
                      ) : (
                        <span style={{ fontSize: '12px', color: 'var(--success)', alignSelf: 'center' }}>Settled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                  {['Receipt #', 'Invoice #', 'Patient Name', 'Amount Paid', 'Mode', 'Reference', 'Timestamp', 'Action'].map((h) => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payments.map((p, idx) => (
                  <tr key={p.id} style={{ borderBottom: idx < payments.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 600, color: 'var(--brand-teal)' }}>
                      {p.receiptNumber}
                    </td>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', color: 'var(--gray-600)' }}>
                      {p.invoiceNumber}
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--gray-900)' }}>
                      {p.patientName}
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--success)' }}>
                      ₹{p.amount.toLocaleString()}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span className="badge badge-teal" style={{ fontSize: '11px' }}>{paymentMethodLabels[p.paymentMethod]}</span>
                    </td>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: '11.5px', color: 'var(--gray-500)' }}>
                      {p.transactionReference || 'N/A'}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--gray-500)', fontSize: '12px' }}>
                      {p.paidAt}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button
                        onClick={() => setPreviewPayment(p)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '11.5px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', background: '#fff', cursor: 'pointer', fontWeight: 600 }}
                      >
                        <Printer size={12} /> Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showInvoiceModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '460px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <h4 style={{ margin: '0 0 16px' }}>Generate Patient Invoice</h4>
            <form onSubmit={handleCreateInvoice} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label>Patient Full Name *</label>
                <input className="input" required value={invForm.patientName} onChange={(e) => setInvForm({ ...invForm, patientName: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Description of Services *</label>
                <input className="input" required value={invForm.description} onChange={(e) => setInvForm({ ...invForm, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Net Amount (₹) *</label>
                <input type="number" className="input" required value={invForm.netAmount} onChange={(e) => setInvForm({ ...invForm, netAmount: Number(e.target.value) })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowInvoiceModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px' }}>Issue Invoice</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPaymentModal && selectedInvoice && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '460px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <h4 style={{ margin: '0 0 6px' }}>Collect Payment: {selectedInvoice.invoiceNumber}</h4>
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--gray-500)' }}>
              Patient: {selectedInvoice.patientName} (Balance: ₹{selectedInvoice.balanceAmount.toLocaleString()})
            </p>
            <form onSubmit={handleRecordPayment} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {paymentError && (
                <div className="alert alert-danger" role="alert">
                  {paymentError}
                </div>
              )}
              <div className="form-group">
                <label>Amount (₹) *</label>
                <input
                  type="number"
                  className="input"
                  required
                  min="0.01"
                  max={selectedInvoice.balanceAmount}
                  step="0.01"
                  value={payForm.amount}
                  onChange={(e) => setPayForm({ ...payForm, amount: Number(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label>Payment Method *</label>
                <select className="input" value={payForm.paymentMethod} onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value as Payment['paymentMethod'] })}>
                  <option value="ESEWA">eSewa</option>
                  <option value="KHALTI">Khalti</option>
                  <option value="QR">QR Payment</option>
                  <option value="CARD">Credit / Debit Card</option>
                  <option value="CASH">Cash Counter</option>
                  <option value="INSURANCE">TPA / Health Insurance Direct</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setShowPaymentModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" disabled={savingPayment} className="btn btn-primary" style={{ padding: '8px 20px' }}>
                  {savingPayment ? 'Recording...' : 'Generate Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Letterhead Invoice Print Preview Modal */}
      {previewInvoice && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div className="card" style={{ width: '740px', maxWidth: '100%', maxHeight: '92vh', overflowY: 'auto', padding: '20px', background: '#fff' }}>
            <ShivLetterhead
              refNo={`SH/INV/${(previewInvoice.issuedAt || '').slice(0, 4) || new Date().getFullYear()}/${previewInvoice.invoiceNumber}`}
              date={previewInvoice.issuedAt}
              documentTitle="HOSPITAL PATIENT INVOICE / BILL"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', fontSize: '12.5px', marginBottom: '12px', padding: '8px 12px', background: 'rgba(255,255,255,0.8)', border: '1px solid #BFDBFE', borderRadius: '6px' }}>
                <div>
                  Patient Name: <strong>{previewInvoice.patientName}</strong><br />
                  Patient UID: <strong>{previewInvoice.patientUid}</strong>
                </div>
                <div style={{ textAlign: 'right' }}>
                  Invoice No.: <strong>{previewInvoice.invoiceNumber}</strong><br />
                  Status: <strong>{previewInvoice.status}</strong>
                </div>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginBottom: '14px', background: 'rgba(255,255,255,0.85)' }}>
                <thead>
                  <tr style={{ background: '#E0F2FE', color: '#0F2A56' }}>
                    <th style={{ padding: '7px 8px', border: '1px solid #CBD5E1', textAlign: 'left' }}>Service / Charge Description</th>
                    <th style={{ padding: '7px 8px', border: '1px solid #CBD5E1', textAlign: 'center' }}>Qty</th>
                    <th style={{ padding: '7px 8px', border: '1px solid #CBD5E1', textAlign: 'right' }}>Unit Price (₹)</th>
                    <th style={{ padding: '7px 8px', border: '1px solid #CBD5E1', textAlign: 'right' }}>Total (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {(previewInvoice.items && previewInvoice.items.length > 0
                    ? previewInvoice.items
                    : [{ description: 'Hospital Medical & Clinical Services', quantity: 1, unitPrice: previewInvoice.totalAmount, totalPrice: previewInvoice.totalAmount }]
                  ).map((it, idx) => (
                    <tr key={idx}>
                      <td style={{ padding: '6px 8px', border: '1px solid #CBD5E1' }}>{it.description}</td>
                      <td style={{ padding: '6px 8px', border: '1px solid #CBD5E1', textAlign: 'center' }}>{it.quantity}</td>
                      <td style={{ padding: '6px 8px', border: '1px solid #CBD5E1', textAlign: 'right' }}>₹{Number(it.unitPrice).toLocaleString()}</td>
                      <td style={{ padding: '6px 8px', border: '1px solid #CBD5E1', textAlign: 'right', fontWeight: 700 }}>₹{Number(it.totalPrice).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ marginLeft: 'auto', width: '270px', maxWidth: '100%', background: 'rgba(255,255,255,0.85)', border: '1px solid #BFDBFE', borderRadius: '6px', padding: '10px 12px', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Gross Total</span><span>₹{previewInvoice.totalAmount.toLocaleString()}</span></div>
                {previewInvoice.discountAmount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', color: '#DC2626' }}><span>Discount</span><span>-₹{previewInvoice.discountAmount.toLocaleString()}</span></div>}
                {previewInvoice.taxAmount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Tax</span><span>₹{previewInvoice.taxAmount.toLocaleString()}</span></div>}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, color: '#144282', borderTop: '1.5px solid #009CE0', paddingTop: '4px', marginTop: '2px' }}>
                  <span>Net Payable</span><span>₹{previewInvoice.netAmount.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16A34A' }}><span>Paid</span><span>₹{previewInvoice.paidAmount.toLocaleString()}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}><span>Balance Due</span><span>₹{previewInvoice.balanceAmount.toLocaleString()}</span></div>
              </div>
            </ShivLetterhead>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '14px' }}>
              <button
                onClick={() => {
                  const invItems = (previewInvoice.items && previewInvoice.items.length > 0
                    ? previewInvoice.items
                    : [{ description: 'Hospital Medical & Clinical Services', quantity: 1, unitPrice: previewInvoice.totalAmount, totalPrice: previewInvoice.totalAmount }]
                  )
                    .map(
                      (it) => `<tr>
                        <td>${escapeHtml(it.description)}</td>
                        <td class="ctr">${it.quantity}</td>
                        <td class="num">₹${Number(it.unitPrice).toLocaleString()}</td>
                        <td class="num"><strong>₹${Number(it.totalPrice).toLocaleString()}</strong></td>
                      </tr>`
                    )
                    .join('');
                  printShivLetterhead({
                    title: `Invoice - ${previewInvoice.invoiceNumber}`,
                    refNo: `SH/INV/${(previewInvoice.issuedAt || '').slice(0, 4) || new Date().getFullYear()}/${previewInvoice.invoiceNumber}`,
                    date: previewInvoice.issuedAt,
                    documentTitle: 'HOSPITAL PATIENT INVOICE / BILL',
                    bodyHtml: `
                      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:10px;padding:8px 10px;background:rgba(255,255,255,0.85);border:1px solid #BFDBFE;border-radius:6px;">
                        <div>Patient: <strong>${escapeHtml(previewInvoice.patientName)}</strong> (${escapeHtml(previewInvoice.patientUid)})</div>
                        <div style="text-align:right;">Invoice: <strong>${escapeHtml(previewInvoice.invoiceNumber)}</strong> · Status: <strong>${escapeHtml(previewInvoice.status)}</strong></div>
                      </div>
                      <table>
                        <thead><tr><th>Service / Charge Description</th><th class="ctr">Qty</th><th class="num">Unit Price (₹)</th><th class="num">Total (₹)</th></tr></thead>
                        <tbody>${invItems}</tbody>
                      </table>
                      <div class="totals">
                        <div class="tot-row"><span>Gross Total</span><span>₹${previewInvoice.totalAmount.toLocaleString()}</span></div>
                        ${previewInvoice.discountAmount > 0 ? `<div class="tot-row" style="color:#DC2626;"><span>Discount</span><span>-₹${previewInvoice.discountAmount.toLocaleString()}</span></div>` : ''}
                        ${previewInvoice.taxAmount > 0 ? `<div class="tot-row"><span>Tax</span><span>₹${previewInvoice.taxAmount.toLocaleString()}</span></div>` : ''}
                        <div class="tot-row tot-grand"><span>Net Payable</span><span>₹${previewInvoice.netAmount.toLocaleString()}</span></div>
                        <div class="tot-row"><span>Paid</span><span>₹${previewInvoice.paidAmount.toLocaleString()}</span></div>
                        <div class="tot-row"><span>Balance Due</span><span>₹${previewInvoice.balanceAmount.toLocaleString()}</span></div>
                      </div>
                    `,
                  });
                }}
                className="btn btn-outline"
                style={{ padding: '8px 14px', fontSize: '12.5px' }}
              >
                <Printer size={14} /> Print Official Invoice
              </button>
              <button onClick={() => setPreviewInvoice(null)} className="btn btn-primary" style={{ padding: '8px 18px', fontSize: '12.5px' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Letterhead Payment Receipt Preview Modal */}
      {previewPayment && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div className="card" style={{ width: '700px', maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '20px', background: '#fff' }}>
            <ShivLetterhead
              refNo={`SH/RCP/${(previewPayment.paidAt || '').slice(0, 4) || new Date().getFullYear()}/${previewPayment.receiptNumber}`}
              date={previewPayment.paidAt}
              documentTitle="OFFICIAL PAYMENT RECEIPT"
            >
              <div style={{ background: 'rgba(255,255,255,0.85)', border: '1px solid #BFDBFE', borderRadius: '6px', padding: '14px 16px', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Receipt Number:</span><strong>{previewPayment.receiptNumber}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Against Invoice:</span><strong>{previewPayment.invoiceNumber}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Received From:</span><strong>{previewPayment.patientName}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Payment Mode:</span><strong>{paymentMethodLabels[previewPayment.paymentMethod]}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Transaction Reference:</span><strong>{previewPayment.transactionReference || 'N/A'}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1.5px solid #009CE0', paddingTop: '8px', marginTop: '4px', fontSize: '16px', fontWeight: 800, color: '#144282' }}>
                  <span>Amount Received:</span><span>₹{previewPayment.amount.toLocaleString()}</span>
                </div>
              </div>
            </ShivLetterhead>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '14px' }}>
              <button
                onClick={() => {
                  printShivLetterhead({
                    title: `Payment Receipt - ${previewPayment.receiptNumber}`,
                    refNo: `SH/RCP/${(previewPayment.paidAt || '').slice(0, 4) || new Date().getFullYear()}/${previewPayment.receiptNumber}`,
                    date: previewPayment.paidAt,
                    documentTitle: 'OFFICIAL PAYMENT RECEIPT',
                    bodyHtml: `
                      <table>
                        <tbody>
                          <tr><th style="width:40%;">Receipt Number</th><td><strong>${escapeHtml(previewPayment.receiptNumber)}</strong></td></tr>
                          <tr><th>Against Invoice</th><td>${escapeHtml(previewPayment.invoiceNumber)}</td></tr>
                          <tr><th>Received From</th><td><strong>${escapeHtml(previewPayment.patientName)}</strong></td></tr>
                          <tr><th>Payment Mode</th><td>${escapeHtml(paymentMethodLabels[previewPayment.paymentMethod])}</td></tr>
                          <tr><th>Transaction Reference</th><td>${escapeHtml(previewPayment.transactionReference || 'N/A')}</td></tr>
                          <tr><th>Amount Received</th><td><strong style="font-size:15px;color:#144282;">₹${previewPayment.amount.toLocaleString()}</strong></td></tr>
                        </tbody>
                      </table>
                      <div style="margin-top:42px;display:flex;justify-content:space-between;font-size:11.5px;color:#475569;">
                        <span>Cashier / Accounts Desk</span>
                        <span style="border-top:1px solid #64748B;padding-top:3px;min-width:160px;text-align:center;">Authorized Signature</span>
                      </div>
                    `,
                  });
                }}
                className="btn btn-outline"
                style={{ padding: '8px 14px', fontSize: '12.5px' }}
              >
                <Printer size={14} /> Print Official Receipt
              </button>
              <button onClick={() => setPreviewPayment(null)} className="btn btn-primary" style={{ padding: '8px 18px', fontSize: '12.5px' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
