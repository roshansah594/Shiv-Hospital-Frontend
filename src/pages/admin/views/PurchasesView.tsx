import React, { useState } from 'react';
import { Truck, Plus, Phone, Mail, Trash2, X, CheckCircle, AlertCircle } from 'lucide-react';
import type { Medicine, Supplier, PurchaseOrder } from '../../../api/pharmacy';

interface ReceiveBatchInput {
  medicineId: number;
  batchNumber: string;
  quantity: number;
  expiryDate: string;
  purchasePrice: number;
  sellingPrice: number;
}

interface PurchasesViewProps {
  suppliers: Supplier[];
  purchases: PurchaseOrder[];
  medicines?: Medicine[];
  onAddSupplier: (sup: Partial<Supplier>) => Promise<void>;
  onCreatePurchase: (order: {
    supplierId: number;
    items: Array<{ medicineId: number; quantity: number; unitPrice: number }>;
    notes?: string;
  }) => Promise<void>;
  onReceivePurchase: (id: number, batches?: ReceiveBatchInput[]) => Promise<void>;
  onAddMedicine?: (med: Partial<Medicine>) => Promise<Medicine | void>;
}

export const PurchasesView: React.FC<PurchasesViewProps> = ({
  suppliers,
  purchases,
  medicines = [],
  onAddSupplier,
  onCreatePurchase,
  onReceivePurchase,
  onAddMedicine,
}) => {
  const [subTab, setSubTab] = useState<'purchases' | 'suppliers'>('purchases');
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [showPOModal, setShowPOModal] = useState(false);
  const [receiveOrder, setReceiveOrder] = useState<PurchaseOrder | null>(null);
  const [receiveBatches, setReceiveBatches] = useState<ReceiveBatchInput[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [supForm, setSupForm] = useState({ name: '', contactPerson: '', phone: '', email: '', address: '' });

  const sortedMedicines = [...medicines].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));

  const [poSupplierId, setPoSupplierId] = useState<number>(suppliers[0]?.id || 1);
  const [poNotes, setPoNotes] = useState('');
  const [poItems, setPoItems] = useState<Array<{ medicineId: number; quantity: number; unitPrice: number }>>([
    { medicineId: 0, quantity: 100, unitPrice: 0 },
  ]);
  const [showQuickMedForm, setShowQuickMedForm] = useState(false);
  const [creatingQuickMed, setCreatingQuickMed] = useState(false);
  const [quickMed, setQuickMed] = useState({
    name: '',
    genericName: '',
    category: 'Medicine',
    unit: 'tablets',
    strength: '',
    purchaseCost: 20,
    mrp: 30,
    reorderLevel: 15,
    orderQty: 100,
  });

  const handleOpenPOModal = () => {
    setError('');
    setShowQuickMedForm(false);
    setPoSupplierId(suppliers[0]?.id || 1);
    setPoNotes('');
    setPoItems([
      {
        medicineId: 0,
        quantity: 100,
        unitPrice: 0,
      },
    ]);
    setShowPOModal(true);
  };

  const handleQuickCreateMedicine = async () => {
    if (!onAddMedicine) return;
    if (!quickMed.name.trim()) {
      setError('Please enter the new medicine name.');
      return;
    }
    setError('');
    setCreatingQuickMed(true);
    try {
      const created = await onAddMedicine({
        name: quickMed.name.trim(),
        genericName: quickMed.genericName.trim() || undefined,
        category: quickMed.category,
        unit: quickMed.unit,
        strength: quickMed.strength.trim(),
        mrp: Number(quickMed.mrp),
        unitPrice: Number(quickMed.mrp),
        reorderLevel: Number(quickMed.reorderLevel),
        isActive: true,
      });
      if (created && created.id) {
        const newRow = {
          medicineId: created.id,
          quantity: Math.max(1, Number(quickMed.orderQty) || 100),
          unitPrice: Number(quickMed.purchaseCost) || Number(quickMed.mrp) * 0.75,
        };
        setPoItems((prev) => [...prev.filter((it) => it.medicineId > 0), newRow]);
      }
      setShowQuickMedForm(false);
      setQuickMed({
        name: '',
        genericName: '',
        category: 'Medicine',
        unit: 'tablets',
        strength: '',
        purchaseCost: 20,
        mrp: 30,
        reorderLevel: 15,
        orderQty: 100,
      });
    } catch (err: any) {
      setError(err?.message || 'Could not register new medicine.');
    } finally {
      setCreatingQuickMed(false);
    }
  };

  const handleSupplierSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onAddSupplier({ ...supForm, isActive: true });
      setShowSupplierModal(false);
      setSupForm({ name: '', contactPerson: '', phone: '', email: '', address: '' });
    } catch (err: any) {
      setError(err?.message || 'Failed to register vendor.');
    } finally {
      setSaving(false);
    }
  };

  const handlePOSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = poItems.filter((it) => it.medicineId > 0);
    if (validItems.length === 0) {
      setError('Please select or add at least one medicine for the Purchase Order.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onCreatePurchase({
        supplierId: poSupplierId,
        items: validItems,
        notes: poNotes || undefined,
      });
      setShowPOModal(false);
    } catch (err: any) {
      setError(err?.message || 'Failed to issue Purchase Order.');
    } finally {
      setSaving(false);
    }
  };

  const openReceiveModal = (order: PurchaseOrder) => {
    setError('');
    const defaultExpiry = new Date();
    defaultExpiry.setFullYear(defaultExpiry.getFullYear() + 2);
    const expStr = defaultExpiry.toISOString().slice(0, 10);

    setReceiveBatches(
      order.items.map((it, idx) => ({
        medicineId: it.medicineId,
        batchNumber: `GRN-${order.purchaseNumber.slice(-4)}-${idx + 1}`,
        quantity: it.quantity,
        expiryDate: expStr,
        purchasePrice: Number(it.unitPrice),
        sellingPrice: Number(it.mrp && it.mrp > 0 ? it.mrp : (it.unitPrice * 1.25).toFixed(2)),
      }))
    );
    setReceiveOrder(order);
  };

  const handleConfirmReceive = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiveOrder) return;
    setSaving(true);
    setError('');
    try {
      await onReceivePurchase(receiveOrder.id, receiveBatches);
      setReceiveOrder(null);
    } catch (err: any) {
      setError(err?.message || 'Could not receive purchase order.');
    } finally {
      setSaving(false);
    }
  };

  const poEstimatedTotal = poItems.reduce((sum, it) => sum + (it.medicineId > 0 ? it.quantity * it.unitPrice : 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Truck size={22} color="var(--brand-teal)" />
            Supplier Logistics & Purchase Orders
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Vendor master directory, multi-item purchase orders, and FEFO goods receipt verification
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {subTab === 'purchases' ? (
            <button onClick={handleOpenPOModal} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
              <Plus size={16} /> Create Purchase Order
            </button>
          ) : (
            <button onClick={() => { setError(''); setShowSupplierModal(true); }} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
              <Plus size={16} /> Register Vendor
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={() => setSubTab('purchases')}
          className={subTab === 'purchases' ? 'btn btn-primary' : 'btn btn-outline'}
          style={{ padding: '8px 18px', fontSize: '13px' }}
        >
          Purchase Orders ({purchases.length})
        </button>
        <button
          onClick={() => setSubTab('suppliers')}
          className={subTab === 'suppliers' ? 'btn btn-primary' : 'btn btn-outline'}
          style={{ padding: '8px 18px', fontSize: '13px' }}
        >
          Approved Vendors ({suppliers.length})
        </button>
      </div>

      {subTab === 'purchases' ? (
        <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                  {['PO Number', 'Supplier / Vendor', 'Line Items', 'Order Date', 'Total Amount', 'Status', 'Action'].map((h) => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {purchases.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--gray-400)' }}>
                      No purchase orders issued yet.
                    </td>
                  </tr>
                ) : (
                  purchases.map((p, idx) => (
                    <tr key={p.id} style={{ borderBottom: idx < purchases.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                      <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 600, color: 'var(--brand-teal)' }}>
                        {p.purchaseNumber}
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--gray-900)' }}>
                        {p.supplierName}
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--gray-600)' }}>
                        {p.items.map((it) => `${it.medicineName || `Med #${it.medicineId}`} × ${it.quantity}`).join(', ')}
                      </td>
                      <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>
                        {p.orderedDate}
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--gray-900)' }}>
                        ₹{p.totalAmount.toLocaleString()}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '11px',
                            fontWeight: 600,
                            background: p.status === 'RECEIVED' ? 'var(--success-light)' : 'var(--warning-light)',
                            color: p.status === 'RECEIVED' ? 'var(--success)' : 'var(--warning)',
                          }}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {p.status === 'ORDERED' ? (
                          <button
                            onClick={() => openReceiveModal(p)}
                            style={{ padding: '5px 10px', fontSize: '11.5px', background: 'var(--success-light)', color: 'var(--success)', border: '1px solid var(--success)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}
                          >
                            Receive GRN
                          </button>
                        ) : (
                          <span style={{ fontSize: '12px', color: 'var(--gray-400)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle size={13} color="var(--success)" /> Ingested
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {suppliers.map((s) => (
            <div key={s.id} className="card" style={{ padding: '20px', border: '1px solid var(--gray-200)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
              <div>
                <h4 style={{ margin: 0, color: 'var(--gray-900)' }}>{s.name}</h4>
                <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '2px' }}>
                  Contact: {s.contactPerson || 'Sales Desk'}
                </div>
                <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12.5px', color: 'var(--gray-600)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={13} color="var(--gray-400)" /> {s.phone}
                  </div>
                  {s.email && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Mail size={13} color="var(--gray-400)" /> {s.email}
                    </div>
                  )}
                  {s.address && <div style={{ fontSize: '11.5px', color: 'var(--gray-400)' }}>{s.address}</div>}
                </div>
              </div>
              <div style={{ paddingTop: '10px', borderTop: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: 'var(--success)', fontWeight: 600 }}>Verified Pharmaceutical Supplier</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Supplier Modal */}
      {showSupplierModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '460px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h4 style={{ margin: 0 }}>Register Pharmaceutical Supplier</h4>
              <button onClick={() => setShowSupplierModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                <X size={18} />
              </button>
            </div>
            {error && <div className="alert alert-danger" style={{ marginBottom: '12px' }}>{error}</div>}
            <form onSubmit={handleSupplierSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <label>Company / Supplier Name *</label>
                <input className="input" required value={supForm.name} onChange={(e) => setSupForm({ ...supForm, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Key Contact Person</label>
                <input className="input" value={supForm.contactPerson} onChange={(e) => setSupForm({ ...supForm, contactPerson: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Phone *</label>
                  <input className="input" required value={supForm.phone} onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" className="input" value={supForm.email} onChange={(e) => setSupForm({ ...supForm, email: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Address</label>
                <input className="input" value={supForm.address} onChange={(e) => setSupForm({ ...supForm, address: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setShowSupplierModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '8px 20px' }}>{saving ? 'Saving...' : 'Save Vendor'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Multi-Item PO Modal */}
      {showPOModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '620px', maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '28px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h4 style={{ margin: 0 }}>Create Pharmaceutical Purchase Order</h4>
              <button onClick={() => setShowPOModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                <X size={18} />
              </button>
            </div>
            {error && (
              <div className="alert alert-danger" style={{ marginBottom: '12px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                <AlertCircle size={16} /> <span>{error}</span>
              </div>
            )}
            <form onSubmit={handlePOSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label>Select Supplier *</label>
                <select className="input" value={poSupplierId} onChange={(e) => setPoSupplierId(Number(e.target.value))}>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600 }}>Order Line Items</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {onAddMedicine && (
                      <button
                        type="button"
                        onClick={() => setShowQuickMedForm((v) => !v)}
                        className="btn btn-outline"
                        style={{ padding: '4px 10px', fontSize: '11.5px' }}
                      >
                        {showQuickMedForm ? 'Close New Medicine' : '+ New Medicine'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setPoItems([
                          ...poItems,
                          {
                            medicineId: 0,
                            quantity: 50,
                            unitPrice: 0,
                          },
                        ]);
                      }}
                      className="btn btn-outline"
                      style={{ padding: '4px 10px', fontSize: '11.5px' }}
                    >
                      + Add Line Item
                    </button>
                  </div>
                </div>

                {showQuickMedForm && onAddMedicine && (
                  <div style={{ padding: '12px', marginBottom: '12px', background: 'var(--gray-50)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gray-700)', marginBottom: '8px' }}>
                      Quick Add New Medicine to Catalog &amp; Purchase Order
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr 0.8fr', gap: '8px', marginBottom: '8px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '3px' }}>Medicine Name *</label>
                        <input className="input" style={{ padding: '7px 10px', fontSize: '12.5px' }} placeholder="e.g. Paracetamol 650mg" value={quickMed.name} onChange={(e) => setQuickMed({ ...quickMed, name: e.target.value })} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '3px' }}>Generic Salt</label>
                        <input className="input" style={{ padding: '7px 10px', fontSize: '12.5px' }} placeholder="e.g. Acetaminophen" value={quickMed.genericName} onChange={(e) => setQuickMed({ ...quickMed, genericName: e.target.value })} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '3px' }}>Strength</label>
                        <input className="input" style={{ padding: '7px 10px', fontSize: '12.5px' }} placeholder="e.g. 500mg" value={quickMed.strength} onChange={(e) => setQuickMed({ ...quickMed, strength: e.target.value })} />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 0.8fr 0.7fr 0.7fr 0.7fr', gap: '8px', marginBottom: '8px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '3px' }}>Category</label>
                        <select className="input" style={{ padding: '7px 8px', fontSize: '12px' }} value={quickMed.category} onChange={(e) => setQuickMed({ ...quickMed, category: e.target.value })}>
                          <option value="Medicine">Medicine</option>
                          <option value="Antibiotics">Antibiotics</option>
                          <option value="Cardiovascular">Cardiovascular</option>
                          <option value="Analgesics & Antipyretics">Analgesics</option>
                          <option value="Antihistamines">Antihistamines</option>
                          <option value="Pediatrics">Pediatrics</option>
                          <option value="Surgical">Surgical</option>
                          <option value="Cosmetic">Cosmetic</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '3px' }}>Unit</label>
                        <select className="input" style={{ padding: '7px 8px', fontSize: '12px' }} value={quickMed.unit} onChange={(e) => setQuickMed({ ...quickMed, unit: e.target.value })}>
                          <option value="tablets">tablets</option>
                          <option value="capsules">capsules</option>
                          <option value="bottles">bottles</option>
                          <option value="boxes">boxes</option>
                          <option value="tubes">tubes</option>
                          <option value="vials">vials</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '3px' }}>Order Qty</label>
                        <input type="number" min="1" className="input" style={{ padding: '7px 8px', fontSize: '12px' }} title="Order Qty" placeholder="Qty" value={quickMed.orderQty} onChange={(e) => setQuickMed({ ...quickMed, orderQty: Number(e.target.value) })} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '3px' }}>Cost Price (₹)</label>
                        <input type="number" step="0.01" min="0" className="input" style={{ padding: '7px 8px', fontSize: '12px' }} title="Cost Price (₹)" placeholder="Cost ₹" value={quickMed.purchaseCost} onChange={(e) => setQuickMed({ ...quickMed, purchaseCost: Number(e.target.value) })} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '3px' }}>Selling MRP (₹)</label>
                        <input type="number" step="0.01" min="0" className="input" style={{ padding: '7px 8px', fontSize: '12px' }} title="Selling MRP (₹)" placeholder="MRP ₹" value={quickMed.mrp} onChange={(e) => setQuickMed({ ...quickMed, mrp: Number(e.target.value) })} />
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <button type="button" onClick={() => setShowQuickMedForm(false)} className="btn btn-outline" style={{ padding: '5px 12px', fontSize: '11.5px' }}>Cancel</button>
                      <button type="button" disabled={creatingQuickMed} onClick={handleQuickCreateMedicine} className="btn btn-primary" style={{ padding: '5px 14px', fontSize: '11.5px' }}>
                        {creatingQuickMed ? 'Adding...' : 'Save & Add to PO'}
                      </button>
                    </div>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 2.3fr) 88px 96px 26px', gap: '8px', fontSize: '11px', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', marginBottom: '4px', padding: '0 2px' }}>
                  <span>Medicine / Product</span>
                  <span>Qty</span>
                  <span>Cost (₹)</span>
                  <span></span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {poItems.map((it, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 2.3fr) 88px 96px 26px', gap: '8px', alignItems: 'center' }}>
                      <select
                        className="input"
                        value={it.medicineId}
                        onChange={(e) => {
                          const medId = Number(e.target.value);
                          const med = medicines.find((m) => m.id === medId);
                          const next = [...poItems];
                          next[idx] = {
                            ...next[idx],
                            medicineId: medId,
                            unitPrice: med ? Number(((med.mrp ?? med.unitPrice ?? 20) * 0.75).toFixed(2)) : 0,
                          };
                          setPoItems(next);
                        }}
                      >
                        <option value={0}>Select a medicine...</option>
                        {sortedMedicines.map((m) => (
                          <option key={m.id} value={m.id}>{m.name} ({m.sku || `#${m.id}`})</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="1"
                        className="input"
                        placeholder="Qty"
                        value={it.quantity}
                        onChange={(e) => {
                          const next = [...poItems];
                          next[idx] = { ...next[idx], quantity: Math.max(1, Number(e.target.value)) };
                          setPoItems(next);
                        }}
                      />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        className="input"
                        placeholder="Rate ₹"
                        value={it.unitPrice}
                        onChange={(e) => {
                          const next = [...poItems];
                          next[idx] = { ...next[idx], unitPrice: Math.max(0, Number(e.target.value)) };
                          setPoItems(next);
                        }}
                      />
                      <button
                        type="button"
                        disabled={poItems.length === 1}
                        onClick={() => setPoItems(poItems.filter((_, i) => i !== idx))}
                        style={{ background: 'none', border: 'none', cursor: poItems.length === 1 ? 'not-allowed' : 'pointer', color: 'var(--danger)', padding: '4px' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Notes</label>
                <input className="input" placeholder="Delivery instructions or payment terms" value={poNotes} onChange={(e) => setPoNotes(e.target.value)} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '13px', color: 'var(--gray-600)' }}>Estimated PO Total</span>
                <strong style={{ fontSize: '16px', color: 'var(--brand-teal)' }}>₹{poEstimatedTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setShowPOModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '8px 20px' }}>{saving ? 'Issuing...' : 'Issue PO'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receive Goods (GRN) Batch Details Modal */}
      {receiveOrder && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '680px', maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '28px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h4 style={{ margin: 0 }}>Goods Receipt (GRN): {receiveOrder.purchaseNumber}</h4>
              <button onClick={() => setReceiveOrder(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--gray-500)', margin: '0 0 14px' }}>
              Confirm batch numbers, expiry dates, and MRP to ingest into FEFO inventory from <strong>{receiveOrder.supplierName}</strong>.
            </p>
            {error && <div className="alert alert-danger" style={{ marginBottom: '12px' }}>{error}</div>}
            <form onSubmit={handleConfirmReceive} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {receiveBatches.map((b, idx) => {
                const itemName = receiveOrder.items[idx]?.medicineName || `Medicine #${b.medicineId}`;
                return (
                  <div key={idx} style={{ padding: '12px', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-sm)', background: 'var(--gray-50)' }}>
                    <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '8px', color: 'var(--gray-900)' }}>{itemName}</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr 1.1fr 0.9fr 0.9fr', gap: '8px' }}>
                      <div className="form-group">
                        <label style={{ fontSize: '11px' }}>Batch #</label>
                        <input className="input" required value={b.batchNumber} onChange={(e) => {
                          const next = [...receiveBatches];
                          next[idx] = { ...next[idx], batchNumber: e.target.value };
                          setReceiveBatches(next);
                        }} />
                      </div>
                      <div className="form-group">
                        <label style={{ fontSize: '11px' }}>Qty</label>
                        <input type="number" min="1" className="input" required value={b.quantity} onChange={(e) => {
                          const next = [...receiveBatches];
                          next[idx] = { ...next[idx], quantity: Number(e.target.value) };
                          setReceiveBatches(next);
                        }} />
                      </div>
                      <div className="form-group">
                        <label style={{ fontSize: '11px' }}>Expiry Date</label>
                        <input type="date" className="input" required value={b.expiryDate} onChange={(e) => {
                          const next = [...receiveBatches];
                          next[idx] = { ...next[idx], expiryDate: e.target.value };
                          setReceiveBatches(next);
                        }} />
                      </div>
                      <div className="form-group">
                        <label style={{ fontSize: '11px' }}>Cost (₹)</label>
                        <input type="number" step="0.01" className="input" required value={b.purchasePrice} onChange={(e) => {
                          const next = [...receiveBatches];
                          next[idx] = { ...next[idx], purchasePrice: Number(e.target.value) };
                          setReceiveBatches(next);
                        }} />
                      </div>
                      <div className="form-group">
                        <label style={{ fontSize: '11px' }}>MRP (₹)</label>
                        <input type="number" step="0.01" className="input" required value={b.sellingPrice} onChange={(e) => {
                          const next = [...receiveBatches];
                          next[idx] = { ...next[idx], sellingPrice: Number(e.target.value) };
                          setReceiveBatches(next);
                        }} />
                      </div>
                    </div>
                  </div>
                );
              })}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setReceiveOrder(null)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '8px 20px' }}>
                  {saving ? 'Ingesting Stock...' : 'Confirm Receipt & Add to FEFO'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
