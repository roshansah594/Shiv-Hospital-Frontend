import React, { useState, useMemo } from 'react';
import {
  ShoppingCart,
  History,
  Search,
  Plus,
  Minus,
  X,
  CreditCard,
  Banknote,
  QrCode,
  BookOpen,
  Printer,
  RotateCcw,
  AlertCircle,
  UserPlus,
} from 'lucide-react';
import { ShivLetterhead, printShivLetterhead, escapeHtml } from '../../../components/ShivLetterhead';
import type {
  Medicine,
  PharmacyCustomer,
  PharmacySale,
  CreateSalePayload,
} from '../../../api/pharmacy';
import type { Patient } from '../../../api/patients';

export interface PosCartItem {
  medicineId: number;
  name: string;
  sku: string;
  unit: string;
  maxStock: number;
  quantity: number;
  sellingRate: number;
  discountPercent: number;
}

interface PharmacyPosViewProps {
  medicines: Medicine[];
  customers: PharmacyCustomer[];
  patients: Patient[];
  sales: PharmacySale[];
  defaultTaxPercent?: number;
  cart: PosCartItem[];
  setCart: React.Dispatch<React.SetStateAction<PosCartItem[]>>;
  linkedPrescriptionId?: number | null;
  setLinkedPrescriptionId?: (id: number | null) => void;
  linkedSaleNotes?: string;
  setLinkedSaleNotes?: (notes: string) => void;
  onCompleteSale: (payload: CreateSalePayload) => Promise<PharmacySale>;
  onCreateCustomer: (data: { name: string; phone: string; email?: string; patientId?: number; creditLimit?: number }) => Promise<PharmacyCustomer>;
  onReturnSale: (saleId: number) => Promise<void>;
}

export const PharmacyPosView: React.FC<PharmacyPosViewProps> = ({
  medicines,
  customers,
  patients,
  sales,
  defaultTaxPercent = 5,
  cart,
  setCart,
  linkedPrescriptionId,
  setLinkedPrescriptionId,
  linkedSaleNotes = '',
  setLinkedSaleNotes,
  onCompleteSale,
  onCreateCustomer,
  onReturnSale,
}) => {
  const [mode, setMode] = useState<'terminal' | 'history'>('terminal');
  const [productQuery, setProductQuery] = useState('');
  const [historyQuery, setHistoryQuery] = useState('');

  // Checkout state
  const [selectedCustomerKey, setSelectedCustomerKey] = useState<string>('walkin');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'ESEWA' | 'CARD' | 'CREDIT'>('CASH');
  const [invoiceDiscount, setInvoiceDiscount] = useState<string>('0');
  const [taxRatePercent, setTaxRatePercent] = useState<number>(defaultTaxPercent);
  const [notes, setNotes] = useState(linkedSaleNotes);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Receipt & Customer Modals
  const [receiptSale, setReceiptSale] = useState<PharmacySale | null>(null);
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [newCustForm, setNewCustForm] = useState({
    patientId: '',
    name: '',
    phone: '',
    email: '',
    creditLimit: 15000,
  });

  // Sync external Rx notes if loaded
  React.useEffect(() => {
    if (linkedSaleNotes) setNotes(linkedSaleNotes);
  }, [linkedSaleNotes]);

  const availableProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    return medicines
      .filter((m) => {
        if (!q) return true;
        return (
          m.name.toLowerCase().includes(q) ||
          (m.genericName && m.genericName.toLowerCase().includes(q)) ||
          (m.sku && m.sku.toLowerCase().includes(q)) ||
          (m.barcode && m.barcode.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  }, [medicines, productQuery]);

  const addToCart = (med: Medicine) => {
    setError('');
    const stock = med.totalStock ?? 0;
    if (stock <= 0) {
      setError(`${med.name} is currently out of non-expired stock.`);
      return;
    }

    const rate = Number(med.unitPrice ?? med.mrp ?? 0);
    setCart((prev) => {
      const existing = prev.find((c) => c.medicineId === med.id);
      if (existing) {
        if (existing.quantity >= stock) {
          setError(`Maximum available stock (${stock}) reached for ${med.name}.`);
          return prev;
        }
        return prev.map((c) =>
          c.medicineId === med.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [
        ...prev,
        {
          medicineId: med.id,
          name: med.name,
          sku: med.sku || `SHV-PRD-${String(med.id).padStart(3, '0')}`,
          unit: med.unit || 'units',
          maxStock: stock,
          quantity: 1,
          sellingRate: rate,
          discountPercent: 0,
        },
      ];
    });
  };

  const updateCartQty = (medicineId: number, nextQty: number) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.medicineId !== medicineId) return c;
          const clamped = Math.max(0, Math.min(c.maxStock, nextQty));
          return { ...c, quantity: clamped };
        })
        .filter((c) => c.quantity > 0)
    );
  };

  const updateCartItem = (medicineId: number, patch: Partial<PosCartItem>) => {
    setCart((prev) => prev.map((c) => (c.medicineId === medicineId ? { ...c, ...patch } : c)));
  };

  const clearTerminal = () => {
    setCart([]);
    setInvoiceDiscount('0');
    setNotes('');
    setLinkedSaleNotes?.('');
    setLinkedPrescriptionId?.(null);
    setError('');
  };

  // Calculations
  const totalUnits = cart.reduce((sum, item) => sum + item.quantity, 0);
  const itemsSubtotal = cart.reduce((sum, item) => {
    const gross = item.quantity * item.sellingRate;
    const disc = (gross * Math.min(100, Math.max(0, item.discountPercent))) / 100;
    return sum + (gross - disc);
  }, 0);
  const parsedInvDiscount = Math.min(itemsSubtotal, Math.max(0, Number(invoiceDiscount) || 0));
  const taxableBase = Math.max(0, itemsSubtotal - parsedInvDiscount);
  const taxAmount = (taxableBase * taxRatePercent) / 100;
  const exactTotal = taxableBase + taxAmount;
  const grandTotal = Math.round(exactTotal);
  const roundOff = grandTotal - exactTotal;

  const handleCheckout = async () => {
    if (cart.length === 0) {
      setError('Add at least one medicine to the cart before checkout.');
      return;
    }

    let customerId: number | undefined;
    let patientId: number | undefined;
    let customerName = 'Walk-in Cash Customer';

    if (selectedCustomerKey.startsWith('cust:')) {
      const id = Number(selectedCustomerKey.replace('cust:', ''));
      const cust = customers.find((c) => c.id === id);
      if (cust) {
        customerId = cust.id;
        patientId = cust.patientId;
        customerName = cust.name;
      }
    } else if (selectedCustomerKey.startsWith('pat:')) {
      const pId = Number(selectedCustomerKey.replace('pat:', ''));
      const pat = patients.find((p) => p.id === pId);
      if (pat) {
        // Check if pharmacy customer already exists for this patient
        const existingCust = customers.find((c) => c.patientId === pat.id);
        if (existingCust) {
          customerId = existingCust.id;
          patientId = pat.id;
          customerName = existingCust.name;
        } else {
          // Auto-create pharmacy customer linked to patient if credit or patient selected
          const created = await onCreateCustomer({
            name: `${pat.firstName} ${pat.lastName}`,
            phone: pat.phone || '0000000000',
            email: pat.email || undefined,
            patientId: pat.id,
          });
          customerId = created.id;
          patientId = pat.id;
          customerName = created.name;
          setSelectedCustomerKey(`cust:${created.id}`);
        }
      }
    }

    if (paymentMethod === 'CREDIT' && !customerId) {
      setError('Please select a Customer or Hospital Patient profile for Credit (Khata) billing.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const completed = await onCompleteSale({
        customerId,
        patientId,
        prescriptionId: linkedPrescriptionId || undefined,
        customerName,
        paymentMethod,
        isCreditSale: paymentMethod === 'CREDIT',
        invoiceDiscount: parsedInvDiscount,
        taxRatePercent,
        notes: notes.trim() || undefined,
        items: cart.map((c) => ({
          medicineId: c.medicineId,
          quantity: c.quantity,
          sellingRate: c.sellingRate,
          discountPercent: c.discountPercent,
        })),
      });

      setReceiptSale(completed);
      clearTerminal();
    } catch (err: any) {
      setError(err?.message || 'Checkout failed. Please verify stock and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await onCreateCustomer({
        name: newCustForm.name,
        phone: newCustForm.phone,
        email: newCustForm.email || undefined,
        patientId: newCustForm.patientId ? Number(newCustForm.patientId) : undefined,
        creditLimit: Number(newCustForm.creditLimit) || 15000,
      });
      setSelectedCustomerKey(`cust:${created.id}`);
      setShowNewCustomerModal(false);
      setNewCustForm({ patientId: '', name: '', phone: '', email: '', creditLimit: 15000 });
    } catch (err: any) {
      setError(err?.message || 'Could not create customer profile.');
    }
  };

  const filteredSales = sales.filter((s) => {
    const q = historyQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      s.invoiceNumber.toLowerCase().includes(q) ||
      s.customerName.toLowerCase().includes(q) ||
      s.notes.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header + POS / Sales History Switch */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingCart size={22} color="var(--brand-teal)" />
            Point of Sale (POS)
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            FEFO-automated medicine dispensing, billing, and GST/VAT compliance for Shiv Hospital Pharmacy.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', background: '#fff', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)' }}>
          <button
            onClick={() => setMode('terminal')}
            className={mode === 'terminal' ? 'btn btn-primary' : 'btn'}
            style={{
              padding: '7px 14px',
              fontSize: '12.5px',
              borderRadius: 'var(--radius-sm)',
              background: mode === 'terminal' ? 'var(--brand-teal)' : 'transparent',
              color: mode === 'terminal' ? '#fff' : 'var(--gray-600)',
            }}
          >
            <ShoppingCart size={14} /> POS Terminal
          </button>
          <button
            onClick={() => setMode('history')}
            className={mode === 'history' ? 'btn btn-primary' : 'btn'}
            style={{
              padding: '7px 14px',
              fontSize: '12.5px',
              borderRadius: 'var(--radius-sm)',
              background: mode === 'history' ? 'var(--brand-teal)' : 'transparent',
              color: mode === 'history' ? '#fff' : 'var(--gray-600)',
            }}
          >
            <History size={14} /> Sales History ({sales.length})
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}><X size={16} /></button>
        </div>
      )}

      {mode === 'terminal' ? (
        <div className="pharmacy-pos-grid">
          {/* LEFT: Product Search & List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="card" style={{ padding: '12px', border: '1px solid var(--gray-200)', background: '#fff' }}>
              <div style={{ position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                <input
                  type="text"
                  placeholder="Search medicine, SKU, or scan barcode..."
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  style={{ width: '100%', padding: '9px 32px 9px 36px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
                />
                {productQuery && (
                  <button
                    onClick={() => setProductQuery('')}
                    style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            <div className="card" style={{ border: '1px solid var(--gray-200)', background: '#fff', overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--gray-200)', fontSize: '12.5px', fontWeight: 700, color: 'var(--gray-700)', background: 'var(--gray-50)' }}>
                Available Products ({availableProducts.length})
              </div>
              <div style={{ maxHeight: '520px', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                {availableProducts.length === 0 ? (
                  <div style={{ padding: '28px', textAlign: 'center', color: 'var(--gray-400)', fontSize: '13px' }}>
                    No matching products found.
                  </div>
                ) : (
                  availableProducts.map((med, idx) => {
                    const stock = med.totalStock ?? 0;
                    const unit = med.unit || 'units';
                    const mrp = Number(med.unitPrice ?? med.mrp ?? 0);
                    return (
                      <div
                        key={med.id}
                        style={{
                          padding: '12px 16px',
                          borderBottom: idx < availableProducts.length - 1 ? '1px solid var(--gray-100)' : 'none',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '10px',
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: '13.5px', color: 'var(--gray-900)' }}>{med.name}</strong>
                            <span style={{ fontSize: '10.5px', fontFamily: 'monospace', padding: '1px 6px', borderRadius: '4px', background: 'var(--gray-100)', color: 'var(--gray-600)' }}>
                              {med.sku || `SHV-PRD-${String(med.id).padStart(3, '0')}`}
                            </span>
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '2px' }}>
                            Unit: {unit} · <strong>MRP: ₹{mrp.toFixed(2)}</strong>
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px', flexShrink: 0 }}>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-full)',
                              background: stock > 0 ? 'var(--success-light)' : 'var(--warning-light)',
                              color: stock > 0 ? 'var(--success)' : 'var(--warning)',
                            }}
                          >
                            {stock} in stock
                          </span>
                          <button
                            disabled={stock <= 0}
                            onClick={() => addToCart(med)}
                            className="btn btn-primary"
                            style={{
                              padding: '4px 12px',
                              fontSize: '12px',
                              borderRadius: 'var(--radius-sm)',
                              opacity: stock <= 0 ? 0.5 : 1,
                              cursor: stock <= 0 ? 'not-allowed' : 'pointer',
                            }}
                          >
                            + Add
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Cart & Billing */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Current Cart Card */}
            <div className="card" style={{ border: '1px solid var(--gray-200)', background: '#fff', overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--gray-50)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <strong style={{ fontSize: '13.5px', color: 'var(--gray-800)' }}>Current Cart Items</strong>
                  <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: 'var(--radius-full)', background: 'var(--success-light)', color: 'var(--success)' }}>
                    {totalUnits} units
                  </span>
                  {linkedPrescriptionId && (
                    <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: 'var(--radius-full)', background: 'var(--info-light)', color: 'var(--info)' }}>
                      Rx #{linkedPrescriptionId} Linked
                    </span>
                  )}
                </div>
                {cart.length > 0 && (
                  <button onClick={clearTerminal} style={{ background: 'none', border: 'none', color: 'var(--danger)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                    Clear Cart
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <div style={{ padding: '28px', textAlign: 'center', color: 'var(--gray-400)', fontSize: '13px' }}>
                  Cart is empty. Select products on the left to add them for FEFO dispensing.
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--gray-200)', color: 'var(--gray-500)', fontSize: '11px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '10px 12px', textAlign: 'left' }}>Item Details</th>
                        <th style={{ padding: '10px 8px', textAlign: 'center' }}>Qty</th>
                        <th style={{ padding: '10px 8px', textAlign: 'right' }}>Rate (₹)</th>
                        <th style={{ padding: '10px 8px', textAlign: 'right' }}>Disc %</th>
                        <th style={{ padding: '10px 12px', textAlign: 'right' }}>Subtotal</th>
                        <th style={{ padding: '10px 8px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {cart.map((item) => {
                        const gross = item.quantity * item.sellingRate;
                        const net = gross - (gross * item.discountPercent) / 100;
                        return (
                          <tr key={item.medicineId} style={{ borderBottom: '1px solid var(--gray-100)' }}>
                            <td style={{ padding: '10px 12px' }}>
                              <strong style={{ color: 'var(--gray-900)' }}>{item.name}</strong>
                              <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>
                                {item.sku} · Max stock: {item.maxStock}
                              </div>
                            </td>
                            <td style={{ padding: '10px 8px' }}>
                              <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--gray-300)', borderRadius: 'var(--radius-sm)' }}>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.medicineId, item.quantity - 1)}
                                  style={{ padding: '4px 7px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-600)' }}
                                >
                                  <Minus size={12} />
                                </button>
                                <span style={{ padding: '0 8px', fontWeight: 700, minWidth: '24px', textAlign: 'center' }}>{item.quantity}</span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.medicineId, item.quantity + 1)}
                                  style={{ padding: '4px 7px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-600)' }}
                                >
                                  <Plus size={12} />
                                </button>
                              </div>
                            </td>
                            <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                              <input
                                type="number"
                                step="0.5"
                                min="0"
                                value={item.sellingRate}
                                onChange={(e) => updateCartItem(item.medicineId, { sellingRate: Math.max(0, Number(e.target.value)) })}
                                style={{ width: '68px', padding: '5px 6px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', textAlign: 'right', fontSize: '12.5px' }}
                              />
                            </td>
                            <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={item.discountPercent}
                                onChange={(e) => updateCartItem(item.medicineId, { discountPercent: Math.min(100, Math.max(0, Number(e.target.value))) })}
                                style={{ width: '54px', padding: '5px 6px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', textAlign: 'right', fontSize: '12.5px' }}
                              />
                            </td>
                            <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, color: 'var(--gray-900)', whiteSpace: 'nowrap' }}>
                              ₹{net.toFixed(2)}
                            </td>
                            <td style={{ padding: '10px 8px', textAlign: 'center' }}>
                              <button
                                onClick={() => updateCartQty(item.medicineId, 0)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}
                              >
                                <X size={14} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Checkout Card */}
            <div className="card" style={{ padding: '20px', border: '1px solid var(--gray-200)', background: '#fff', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {/* Customer Profile */}
                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={{ margin: 0 }}>Customer Profile</label>
                    <button
                      type="button"
                      onClick={() => setShowNewCustomerModal(true)}
                      style={{ background: 'none', border: 'none', color: 'var(--brand-teal)', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                    >
                      <UserPlus size={12} /> + New Customer
                    </button>
                  </div>
                  <select className="input" value={selectedCustomerKey} onChange={(e) => setSelectedCustomerKey(e.target.value)} style={{ fontSize: '13px', padding: '9px 12px' }}>
                    <option value="walkin">Walk-in Cash Customer (Default)</option>
                    {customers.length > 0 && (
                      <optgroup label="Pharmacy Ledger Customers">
                        {customers.map((c) => (
                          <option key={c.id} value={`cust:${c.id}`}>
                            {c.name} ({c.customerCode}) {c.creditBalance > 0 ? `— Due ₹${c.creditBalance}` : ''}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {patients.length > 0 && (
                      <optgroup label="Registered Hospital Patients">
                        {patients.map((p) => (
                          <option key={p.id} value={`pat:${p.id}`}>
                            {p.firstName} {p.lastName} ({p.patientUid})
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>

                {/* Payment Method */}
                <div className="form-group">
                  <label>Payment Method</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {([
                      { id: 'CASH', label: 'Cash', icon: Banknote },
                      { id: 'ESEWA', label: 'eSewa / UPI / QR', icon: QrCode },
                      { id: 'CARD', label: 'Bank / Card', icon: CreditCard },
                      { id: 'CREDIT', label: 'Credit (Khata)', icon: BookOpen },
                    ] as const).map((m) => {
                      const active = paymentMethod === m.id;
                      const Icon = m.icon;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            padding: '8px 10px',
                            fontSize: '12px',
                            fontWeight: 600,
                            borderRadius: 'var(--radius-sm)',
                            border: `1.5px solid ${active ? 'var(--brand-teal)' : 'var(--gray-200)'}`,
                            background: active ? 'var(--brand-teal-xlight)' : '#fff',
                            color: active ? 'var(--brand-teal)' : 'var(--gray-700)',
                            cursor: 'pointer',
                          }}
                        >
                          <Icon size={14} /> {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Discounts, Tax & Breakdown */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px', gap: '10px' }}>
                    <div className="form-group">
                      <label>Invoice-level Discount (₹)</label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        className="input"
                        style={{ padding: '8px 12px', fontSize: '13px' }}
                        value={invoiceDiscount}
                        onChange={(e) => setInvoiceDiscount(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Tax / GST %</label>
                      <select
                        className="input"
                        style={{ padding: '8px 10px', fontSize: '13px' }}
                        value={taxRatePercent}
                        onChange={(e) => setTaxRatePercent(Number(e.target.value))}
                      >
                        {[0, 5, 12, 13, 18].map((r) => (
                          <option key={r} value={r}>{r}%</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Sale Notes (Optional)</label>
                    <input
                      className="input"
                      style={{ padding: '8px 12px', fontSize: '13px' }}
                      placeholder="Doctor name, patient ID, Rx ref..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>

                {/* Totals Box */}
                <div style={{ background: 'var(--gray-50)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--gray-600)' }}>
                    <span>Items Subtotal:</span>
                    <strong>₹{itemsSubtotal.toFixed(2)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--gray-600)' }}>
                    <span>Taxable Base:</span>
                    <strong>₹{taxableBase.toFixed(2)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--gray-600)' }}>
                    <span>GST / VAT ({taxRatePercent}%):</span>
                    <strong>₹{taxAmount.toFixed(2)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--gray-500)', fontSize: '12px' }}>
                    <span>Round-off:</span>
                    <span>₹{roundOff.toFixed(2)}</span>
                  </div>
                  <div style={{ borderTop: '1px solid var(--gray-300)', marginTop: '4px', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '15px', color: 'var(--gray-900)' }}>Grand Total:</strong>
                    <strong style={{ fontSize: '20px', color: 'var(--brand-teal)' }}>₹{grandTotal.toFixed(2)}</strong>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={clearTerminal} className="btn btn-outline" style={{ padding: '10px 20px', borderRadius: 'var(--radius-sm)' }}>
                  Clear
                </button>
                <button
                  type="button"
                  disabled={submitting || cart.length === 0}
                  onClick={handleCheckout}
                  className="btn btn-primary"
                  style={{ flex: 1, justifyContent: 'center', padding: '11px 20px', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}
                >
                  {submitting ? 'Processing FEFO Billing...' : `Complete Checkout · ₹${grandTotal.toFixed(2)}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* SALES HISTORY */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', background: '#fff' }}>
            <div style={{ position: 'relative', width: '340px', maxWidth: '100%' }}>
              <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
              <input
                type="text"
                placeholder="Search by invoice #, customer name, or notes..."
                value={historyQuery}
                onChange={(e) => setHistoryQuery(e.target.value)}
                style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
              />
            </div>
            <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
              Total Invoices: <strong>{filteredSales.length}</strong>
            </div>
          </div>

          <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                    {['Invoice #', 'Date & Time', 'Customer', 'Items', 'Payment', 'Grand Total', 'Status', 'Actions'].map((h) => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredSales.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--gray-400)' }}>
                        No POS sales recorded yet.
                      </td>
                    </tr>
                  ) : (
                    filteredSales.map((s, idx) => (
                      <tr key={s.id} style={{ borderBottom: idx < filteredSales.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                        <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 700, color: 'var(--brand-teal)' }}>
                          {s.invoiceNumber}
                        </td>
                        <td style={{ padding: '12px 16px', color: 'var(--gray-500)', fontSize: '12px' }}>
                          {s.soldAt.slice(0, 16).replace('T', ' ')}
                        </td>
                        <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--gray-900)' }}>
                          {s.customerName}
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--gray-600)' }}>
                          {s.items.length} batch lines ({s.items.reduce((a, b) => a + b.quantity, 0)} units)
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600, background: s.isCreditSale ? 'var(--warning-light)' : 'var(--info-light)', color: s.isCreditSale ? 'var(--warning)' : 'var(--info)' }}>
                            {s.paymentMethod}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--gray-900)' }}>
                          ₹{s.grandTotal.toFixed(2)}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ padding: '3px 8px', borderRadius: 'var(--radius-full)', fontSize: '11px', fontWeight: 600, background: s.status === 'RETURNED' ? 'var(--danger-light)' : 'var(--success-light)', color: s.status === 'RETURNED' ? 'var(--danger)' : 'var(--success)' }}>
                            {s.status}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px', display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => setReceiptSale(s)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '11.5px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', background: '#fff', cursor: 'pointer', fontWeight: 600 }}
                          >
                            <Printer size={12} /> Receipt
                          </button>
                          {s.status !== 'RETURNED' && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Return invoice ${s.invoiceNumber} and restore stock to FEFO batches?`)) {
                                  void onReturnSale(s.id);
                                }
                              }}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '11.5px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--danger)', background: 'var(--danger-light)', color: 'var(--danger)', cursor: 'pointer', fontWeight: 600 }}
                            >
                              <RotateCcw size={12} /> Return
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
      )}

      {/* Quick Create Customer Modal */}
      {showNewCustomerModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '440px', maxWidth: '100%', padding: '24px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h4 style={{ margin: 0 }}>New Pharmacy Customer Profile</h4>
              <button onClick={() => setShowNewCustomerModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleQuickCreateCustomer} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <label>Link Hospital Patient (Optional)</label>
                <select
                  className="input"
                  value={newCustForm.patientId}
                  onChange={(e) => {
                    const pid = e.target.value;
                    const pat = patients.find((p) => String(p.id) === pid);
                    setNewCustForm({
                      ...newCustForm,
                      patientId: pid,
                      name: pat ? `${pat.firstName} ${pat.lastName}` : newCustForm.name,
                      phone: pat ? pat.phone : newCustForm.phone,
                      email: pat?.email || newCustForm.email,
                    });
                  }}
                >
                  <option value="">— Walk-in / External Customer —</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.patientUid})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Full Name *</label>
                <input className="input" required value={newCustForm.name} onChange={(e) => setNewCustForm({ ...newCustForm, name: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label>Phone *</label>
                  <input className="input" required value={newCustForm.phone} onChange={(e) => setNewCustForm({ ...newCustForm, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Credit Limit (₹)</label>
                  <input type="number" min="0" className="input" value={newCustForm.creditLimit} onChange={(e) => setNewCustForm({ ...newCustForm, creditLimit: Number(e.target.value) })} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setShowNewCustomerModal(false)} className="btn btn-outline" style={{ padding: '7px 14px' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '7px 18px' }}>Save Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Invoice Receipt Modal (Shiv Hospital Letterhead Template) */}
      {receiptSale && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div className="card" style={{ width: '740px', maxWidth: '100%', maxHeight: '92vh', overflowY: 'auto', padding: '20px', background: '#fff' }}>
            <ShivLetterhead
              refNo={`SH/PHM/${new Date(receiptSale.soldAt).getFullYear()}/${receiptSale.invoiceNumber}`}
              date={receiptSale.soldAt}
              documentTitle="PHARMACY TAX INVOICE / RECEIPT"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', fontSize: '12.5px', marginBottom: '12px', padding: '8px 12px', background: 'rgba(255,255,255,0.75)', borderRadius: '6px', border: '1px solid #DBEAFE' }}>
                <div>
                  <div>Customer / Patient: <strong>{receiptSale.customerName}</strong></div>
                  {receiptSale.notes && <div style={{ fontSize: '11.5px', color: '#475569' }}>Notes: {receiptSale.notes}</div>}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div>Invoice No.: <strong>{receiptSale.invoiceNumber}</strong></div>
                  <div>Payment Mode: <strong>{receiptSale.paymentMethod}</strong></div>
                </div>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginBottom: '14px', background: 'rgba(255,255,255,0.8)' }}>
                <thead>
                  <tr style={{ background: '#E0F2FE', borderBottom: '1.5px solid #009CE0', color: '#0F2A56' }}>
                    <th style={{ padding: '7px 8px', textAlign: 'left', border: '1px solid #CBD5E1' }}>Medicine / Item (Batch)</th>
                    <th style={{ padding: '7px 8px', textAlign: 'center', border: '1px solid #CBD5E1' }}>Qty</th>
                    <th style={{ padding: '7px 8px', textAlign: 'right', border: '1px solid #CBD5E1' }}>Rate (₹)</th>
                    <th style={{ padding: '7px 8px', textAlign: 'right', border: '1px solid #CBD5E1' }}>Disc %</th>
                    <th style={{ padding: '7px 8px', textAlign: 'right', border: '1px solid #CBD5E1' }}>Subtotal (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {receiptSale.items.map((it) => (
                    <tr key={it.id}>
                      <td style={{ padding: '6px 8px', border: '1px solid #CBD5E1' }}>
                        <div style={{ fontWeight: 600 }}>{it.medicineName}</div>
                        <div style={{ fontSize: '10.5px', color: '#64748B' }}>FEFO Batch: {it.batchNumber || 'FEFO'}</div>
                      </td>
                      <td style={{ padding: '6px 8px', textAlign: 'center', border: '1px solid #CBD5E1' }}>{it.quantity} {it.unit}</td>
                      <td style={{ padding: '6px 8px', textAlign: 'right', border: '1px solid #CBD5E1' }}>₹{it.sellingRate.toFixed(2)}</td>
                      <td style={{ padding: '6px 8px', textAlign: 'right', border: '1px solid #CBD5E1' }}>{it.discountPercent}%</td>
                      <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 700, border: '1px solid #CBD5E1' }}>₹{it.lineSubtotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ marginLeft: 'auto', width: '270px', maxWidth: '100%', background: 'rgba(255,255,255,0.85)', border: '1px solid #BFDBFE', borderRadius: '6px', padding: '10px 12px', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Items Subtotal</span><span>₹{receiptSale.itemsSubtotal.toFixed(2)}</span></div>
                {(receiptSale.itemDiscountTotal + receiptSale.invoiceDiscount) > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#DC2626' }}>
                    <span>Total Discount</span><span>-₹{(receiptSale.itemDiscountTotal + receiptSale.invoiceDiscount).toFixed(2)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Taxable Base</span><span>₹{receiptSale.taxableBase.toFixed(2)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Tax ({receiptSale.taxRatePercent}%)</span><span>₹{receiptSale.taxAmount.toFixed(2)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14.5px', fontWeight: 800, color: '#144282', borderTop: '1.5px solid #009CE0', paddingTop: '5px', marginTop: '3px' }}>
                  <span>Grand Total</span><span>₹{receiptSale.grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </ShivLetterhead>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '14px' }}>
              <button
                onClick={() => {
                  const rows = receiptSale.items
                    .map(
                      (it) => `<tr>
                        <td><strong>${escapeHtml(it.medicineName)}</strong><br/><small style="color:#64748B;">FEFO Batch: ${escapeHtml(it.batchNumber || 'FEFO')}</small></td>
                        <td class="ctr">${it.quantity} ${escapeHtml(it.unit)}</td>
                        <td class="num">₹${it.sellingRate.toFixed(2)}</td>
                        <td class="num">${it.discountPercent}%</td>
                        <td class="num"><strong>₹${it.lineSubtotal.toFixed(2)}</strong></td>
                      </tr>`
                    )
                    .join('');
                  const discTotal = receiptSale.itemDiscountTotal + receiptSale.invoiceDiscount;
                  printShivLetterhead({
                    title: `Pharmacy Receipt - ${receiptSale.invoiceNumber}`,
                    refNo: `SH/PHM/${new Date(receiptSale.soldAt).getFullYear()}/${receiptSale.invoiceNumber}`,
                    date: receiptSale.soldAt,
                    documentTitle: 'PHARMACY TAX INVOICE / RECEIPT',
                    bodyHtml: `
                      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:10px;padding:8px 10px;background:rgba(255,255,255,0.85);border:1px solid #BFDBFE;border-radius:6px;">
                        <div>
                          <div>Customer / Patient: <strong>${escapeHtml(receiptSale.customerName)}</strong></div>
                          ${receiptSale.notes ? `<div>Notes: ${escapeHtml(receiptSale.notes)}</div>` : ''}
                        </div>
                        <div style="text-align:right;">
                          <div>Invoice No.: <strong>${escapeHtml(receiptSale.invoiceNumber)}</strong></div>
                          <div>Payment Mode: <strong>${escapeHtml(receiptSale.paymentMethod)}</strong></div>
                        </div>
                      </div>
                      <table>
                        <thead>
                          <tr>
                            <th>Medicine / Item (Batch)</th>
                            <th class="ctr">Qty</th>
                            <th class="num">Rate (₹)</th>
                            <th class="num">Disc %</th>
                            <th class="num">Subtotal (₹)</th>
                          </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                      </table>
                      <div class="totals">
                        <div class="tot-row"><span>Items Subtotal</span><span>₹${receiptSale.itemsSubtotal.toFixed(2)}</span></div>
                        ${discTotal > 0 ? `<div class="tot-row" style="color:#DC2626;"><span>Total Discount</span><span>-₹${discTotal.toFixed(2)}</span></div>` : ''}
                        <div class="tot-row"><span>Taxable Base</span><span>₹${receiptSale.taxableBase.toFixed(2)}</span></div>
                        <div class="tot-row"><span>Tax (${receiptSale.taxRatePercent}%)</span><span>₹${receiptSale.taxAmount.toFixed(2)}</span></div>
                        <div class="tot-row"><span>Round-off</span><span>₹${receiptSale.roundOff.toFixed(2)}</span></div>
                        <div class="tot-row tot-grand"><span>Grand Total</span><span>₹${receiptSale.grandTotal.toFixed(2)}</span></div>
                      </div>
                      <div style="margin-top:34px;display:flex;justify-content:space-between;font-size:11.5px;color:#475569;">
                        <span>Dispensed By: Shiv Hospital Pharmacy</span>
                        <span style="border-top:1px solid #64748B;padding-top:3px;min-width:160px;text-align:center;">Authorized Signatory</span>
                      </div>
                    `,
                  });
                }}
                className="btn btn-outline"
                style={{ padding: '8px 16px', fontSize: '12.5px' }}
              >
                <Printer size={14} /> Print Official Receipt
              </button>
              <button onClick={() => setReceiptSale(null)} className="btn btn-primary" style={{ padding: '8px 18px', fontSize: '12.5px' }}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
