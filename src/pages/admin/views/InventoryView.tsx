import React, { useState } from 'react';
import { Boxes, Search, Plus, SlidersHorizontal, History, X, AlertCircle } from 'lucide-react';
import type { InventoryItem, Medicine, PharmacyTransaction } from '../../../api/pharmacy';

interface InventoryViewProps {
  inventory: InventoryItem[];
  medicines?: Medicine[];
  transactions?: PharmacyTransaction[];
  onAddBatch?: (data: {
    medicineId: number;
    batchNumber: string;
    quantity: number;
    expiryDate: string;
    purchasePrice: number;
    sellingPrice: number;
    notes?: string;
  }) => Promise<void>;
  onAdjustStock?: (
    batchId: number,
    data: { deltaQuantity: number; reasonType?: 'ADJUSTMENT' | 'EXPIRED'; notes?: string }
  ) => Promise<void>;
  onAddMedicine?: (med: Partial<Medicine>) => Promise<Medicine | void>;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventory,
  medicines = [],
  transactions = [],
  onAddBatch,
  onAdjustStock,
  onAddMedicine,
}) => {
  const [subTab, setSubTab] = useState<'batches' | 'ledger'>('batches');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Low Stock' | 'Expiring Soon' | 'Expired'>('ALL');
  const [showAddBatchModal, setShowAddBatchModal] = useState(false);
  const [showQuickMed, setShowQuickMed] = useState(false);
  const [newMedName, setNewMedName] = useState('');
  const [newMedCategory, setNewMedCategory] = useState('Medicine');
  const [newMedUnit, setNewMedUnit] = useState('tablets');
  const [adjustItem, setAdjustItem] = useState<InventoryItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const [batchForm, setBatchForm] = useState({
    medicineId: medicines[0]?.id || 1,
    batchNumber: '',
    quantity: 100,
    expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    purchasePrice: 10,
    sellingPrice: 15,
    notes: '',
  });

  const [adjustForm, setAdjustForm] = useState({
    deltaQuantity: 0,
    reasonType: 'ADJUSTMENT' as 'ADJUSTMENT' | 'EXPIRED',
    notes: '',
  });

  const [sortMode, setSortMode] = useState<'fefo' | 'name'>('name');

  const sortedMedicines = [...medicines].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));

  const lowStockItems = inventory.filter((i) => i.status === 'Low Stock' || (i.quantity > 0 && i.quantity <= (i.reorderLevel ?? 50)));
  const expiringSoonItems = inventory.filter((i) => i.status === 'Expiring Soon' || (i.daysToExpiry !== undefined && i.daysToExpiry >= 0 && i.daysToExpiry <= 90 && i.quantity > 0));
  const expiredItems = inventory.filter((i) => i.status === 'Expired' && i.quantity > 0);
  const totalStockUnits = inventory.filter((i) => i.status !== 'Expired').reduce((sum, i) => sum + i.quantity, 0);

  const filtered = inventory
    .filter((item) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.medicineName.toLowerCase().includes(q) ||
        item.batchNumber.toLowerCase().includes(q) ||
        (item.sku && item.sku.toLowerCase().includes(q));
      if (!matchesSearch) return false;
      if (statusFilter === 'Low Stock') return item.status === 'Low Stock' || item.status === 'Out of Stock';
      if (statusFilter === 'Expiring Soon') return item.status === 'Expiring Soon';
      if (statusFilter === 'Expired') return item.status === 'Expired';
      return true;
    })
    .sort((a, b) => {
      if (sortMode === 'name') {
        return a.medicineName.localeCompare(b.medicineName, undefined, { sensitivity: 'base' });
      }
      return (a.daysToExpiry ?? 9999) - (b.daysToExpiry ?? 9999);
    });

  const handleOpenAddBatch = () => {
    const firstMed = medicines[0];
    setBatchForm({
      medicineId: firstMed?.id || 1,
      batchNumber: `BTH-${new Date().getFullYear()}-${String(inventory.length + 1).padStart(3, '0')}`,
      quantity: 100,
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      purchasePrice: Number(((firstMed?.mrp ?? firstMed?.unitPrice ?? 20) * 0.75).toFixed(2)),
      sellingPrice: Number(firstMed?.mrp ?? firstMed?.unitPrice ?? 20),
      notes: '',
    });
    setModalError('');
    setShowQuickMed(false);
    setNewMedName('');
    setShowAddBatchModal(true);
  };

  const handleAddBatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddBatch) return;
    setModalError('');
    setSaving(true);
    try {
      let targetMedicineId = batchForm.medicineId;
      if (showQuickMed && onAddMedicine) {
        if (!newMedName.trim()) {
          setModalError('Please enter a medicine name.');
          setSaving(false);
          return;
        }
        const created = await onAddMedicine({
          name: newMedName.trim(),
          category: newMedCategory,
          unit: newMedUnit,
          mrp: Number(batchForm.sellingPrice),
          unitPrice: Number(batchForm.sellingPrice),
          reorderLevel: 15,
          isActive: true,
        });
        if (created && created.id) {
          targetMedicineId = created.id;
        }
      }
      await onAddBatch({ ...batchForm, medicineId: targetMedicineId });
      setShowAddBatchModal(false);
    } catch (err: any) {
      setModalError(err?.message || 'Failed to add stock batch.');
    } finally {
      setSaving(false);
    }
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustItem || !onAdjustStock) return;
    setModalError('');
    setSaving(true);
    try {
      await onAdjustStock(adjustItem.id, adjustForm);
      setAdjustItem(null);
    } catch (err: any) {
      setModalError(err?.message || 'Failed to adjust stock.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Boxes size={22} color="var(--brand-teal)" />
            Inventory & FEFO Batch Management
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            First-Expiry-First-Out (FEFO) batch tracking, expiry quarantine alerts, and stock audit ledger
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setSubTab('batches')}
            className={subTab === 'batches' ? 'btn btn-primary' : 'btn btn-outline'}
            style={{ padding: '8px 14px', fontSize: '12.5px' }}
          >
            <Boxes size={14} /> Batch Stock ({inventory.length})
          </button>
          <button
            onClick={() => setSubTab('ledger')}
            className={subTab === 'ledger' ? 'btn btn-primary' : 'btn btn-outline'}
            style={{ padding: '8px 14px', fontSize: '12.5px' }}
          >
            <History size={14} /> Stock Ledger ({transactions.length})
          </button>
          {onAddBatch && medicines.length > 0 && (
            <button onClick={handleOpenAddBatch} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '12.5px' }}>
              <Plus size={15} /> Add Stock Batch
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '16px' }}>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--gray-400)', fontWeight: 600 }}>Sellable Units (FEFO)</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: 'var(--gray-900)' }}>{totalStockUnits.toLocaleString()}</p>
        </div>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--danger)', fontWeight: 600 }}>Low / Out of Stock</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: 'var(--danger)' }}>{lowStockItems.length} batches</p>
        </div>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--warning)', fontWeight: 600 }}>Expiring &lt; 90 Days</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: 'var(--warning)' }}>{expiringSoonItems.length} batches</p>
        </div>
        <div className="card" style={{ padding: '16px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--gray-500)', fontWeight: 600 }}>Expired Batches</span>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '6px 0 0', color: expiredItems.length > 0 ? 'var(--danger)' : 'var(--gray-700)' }}>{expiredItems.length} batches</p>
        </div>
      </div>

      {subTab === 'batches' ? (
        <>
          <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', background: '#fff' }}>
            <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
              <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
              <input
                type="text"
                placeholder="Search by drug name, SKU, or batch #..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
              <select
                className="input"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as 'fefo' | 'name')}
                style={{ padding: '5px 10px', fontSize: '12px', width: '165px' }}
              >
                <option value="name">Sort: Name (A → Z)</option>
                <option value="fefo">Sort: FEFO Expiry</option>
              </select>
              {(['ALL', 'Low Stock', 'Expiring Soon', 'Expired'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-full)',
                    border: `1px solid ${statusFilter === tab ? 'var(--brand-teal)' : 'var(--gray-200)'}`,
                    background: statusFilter === tab ? 'var(--brand-teal-xlight)' : '#fff',
                    color: statusFilter === tab ? 'var(--brand-teal)' : 'var(--gray-600)',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {tab === 'ALL' ? 'All Batches' : tab}
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                    {['Batch #', 'Medicine & SKU', 'Available Qty', 'FEFO Expiry Date', 'Cost / MRP (₹)', 'Status', 'Action'].map((h) => (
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
                        No batches matched your filter.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((item, idx) => {
                      const badgeStyles =
                        item.status === 'Expired' || item.status === 'Out of Stock' || item.status === 'Low Stock'
                          ? { bg: 'var(--danger-light)', color: 'var(--danger)' }
                          : item.status === 'Expiring Soon'
                            ? { bg: 'var(--warning-light)', color: 'var(--warning)' }
                            : { bg: 'var(--success-light)', color: 'var(--success)' };

                      return (
                        <tr key={item.id} style={{ borderBottom: idx < filtered.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                          <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 600, color: 'var(--brand-teal)' }}>
                            {item.batchNumber}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <strong style={{ color: 'var(--gray-900)' }}>{item.medicineName}</strong>
                            {item.sku && <div style={{ fontSize: '11px', color: 'var(--gray-400)', fontFamily: 'monospace' }}>{item.sku}</div>}
                          </td>
                          <td style={{ padding: '12px 16px', fontWeight: 700, color: item.quantity <= (item.reorderLevel ?? 50) ? 'var(--danger)' : 'var(--gray-900)' }}>
                            {item.quantity} {item.unit || 'units'}
                          </td>
                          <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>
                            <div>{item.expiryDate}</div>
                            {item.daysToExpiry !== undefined && (
                              <div style={{ fontSize: '11px', color: item.daysToExpiry < 0 ? 'var(--danger)' : item.daysToExpiry <= 90 ? 'var(--warning)' : 'var(--gray-400)' }}>
                                {item.daysToExpiry < 0 ? `${Math.abs(item.daysToExpiry)}d expired` : `${item.daysToExpiry}d remaining`}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: '12px 16px', color: 'var(--gray-700)' }}>
                            <span>₹{Number(item.purchasePrice ?? 0).toFixed(2)}</span> / <strong>₹{Number(item.unitPrice).toFixed(2)}</strong>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ padding: '3px 9px', borderRadius: 'var(--radius-full)', fontSize: '11px', fontWeight: 600, background: badgeStyles.bg, color: badgeStyles.color }}>
                              {item.status}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            {onAdjustStock && (
                              <button
                                onClick={() => {
                                  setAdjustItem(item);
                                  setAdjustForm({ deltaQuantity: 0, reasonType: item.status === 'Expired' ? 'EXPIRED' : 'ADJUSTMENT', notes: '' });
                                  setModalError('');
                                }}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '11.5px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', background: '#fff', cursor: 'pointer', fontWeight: 600 }}
                              >
                                <SlidersHorizontal size={12} /> Adjust
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                  {['Timestamp', 'Type', 'Medicine', 'Batch #', 'Qty Delta', 'Reference', 'Notes'].map((h) => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--gray-400)' }}>
                      No stock movement transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  transactions.map((tx, idx) => (
                    <tr key={tx.id} style={{ borderBottom: idx < transactions.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                      <td style={{ padding: '10px 16px', fontSize: '12px', color: 'var(--gray-500)', whiteSpace: 'nowrap' }}>
                        {tx.createdAt.slice(0, 16).replace('T', ' ')}
                      </td>
                      <td style={{ padding: '10px 16px' }}>
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: 700,
                            background: tx.quantity > 0 ? 'var(--success-light)' : 'var(--info-light)',
                            color: tx.quantity > 0 ? 'var(--success)' : 'var(--info)',
                          }}
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td style={{ padding: '10px 16px', fontWeight: 600 }}>{tx.medicineName}</td>
                      <td style={{ padding: '10px 16px', fontFamily: 'monospace', fontSize: '12px' }}>{tx.batchNumber}</td>
                      <td style={{ padding: '10px 16px', fontWeight: 700, color: tx.quantity > 0 ? 'var(--success)' : 'var(--danger)' }}>
                        {tx.quantity > 0 ? `+${tx.quantity}` : tx.quantity} {tx.unit}
                      </td>
                      <td style={{ padding: '10px 16px', fontFamily: 'monospace', fontSize: '12px', color: 'var(--gray-600)' }}>{tx.referenceId}</td>
                      <td style={{ padding: '10px 16px', fontSize: '12px', color: 'var(--gray-500)' }}>{tx.notes || '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Stock Batch Modal */}
      {showAddBatchModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '480px', maxWidth: '100%', padding: '28px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h4 style={{ margin: 0 }}>Receive / Add Stock Batch</h4>
              <button onClick={() => setShowAddBatchModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                <X size={20} />
              </button>
            </div>
            {modalError && (
              <div className="alert alert-danger" style={{ marginBottom: '12px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                <AlertCircle size={16} /> <span>{modalError}</span>
              </div>
            )}
            <form onSubmit={handleAddBatchSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <label style={{ margin: 0 }}>Product / Medicine *</label>
                  {onAddMedicine && (
                    <button
                      type="button"
                      onClick={() => setShowQuickMed((v) => !v)}
                      style={{ background: 'none', border: 'none', color: 'var(--gray-600)', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}
                    >
                      {showQuickMed ? 'Select Existing Medicine' : '+ New Medicine'}
                    </button>
                  )}
                </div>
                {showQuickMed ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 0.8fr', gap: '8px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '3px' }}>Medicine Name *</label>
                      <input className="input" required placeholder="e.g. Paracetamol 650mg" value={newMedName} onChange={(e) => setNewMedName(e.target.value)} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '3px' }}>Category</label>
                      <select className="input" value={newMedCategory} onChange={(e) => setNewMedCategory(e.target.value)}>
                        <option value="Medicine">Medicine</option>
                        <option value="Antibiotics">Antibiotics</option>
                        <option value="Cardiovascular">Cardiovascular</option>
                        <option value="Analgesics & Antipyretics">Analgesics</option>
                        <option value="Pediatrics">Pediatrics</option>
                        <option value="Surgical">Surgical</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '3px' }}>Unit</label>
                      <select className="input" value={newMedUnit} onChange={(e) => setNewMedUnit(e.target.value)}>
                        <option value="tablets">tablets</option>
                        <option value="capsules">capsules</option>
                        <option value="bottles">bottles</option>
                        <option value="boxes">boxes</option>
                        <option value="tubes">tubes</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <select
                    className="input"
                    value={batchForm.medicineId}
                    onChange={(e) => {
                      const med = medicines.find((m) => m.id === Number(e.target.value));
                      setBatchForm({
                        ...batchForm,
                        medicineId: Number(e.target.value),
                        sellingPrice: Number(med?.mrp ?? med?.unitPrice ?? batchForm.sellingPrice),
                      });
                    }}
                  >
                    {sortedMedicines.map((m) => (
                      <option key={m.id} value={m.id}>{m.name} ({m.sku || `ID-${m.id}`})</option>
                    ))}
                  </select>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Batch Number *</label>
                  <input className="input" required value={batchForm.batchNumber} onChange={(e) => setBatchForm({ ...batchForm, batchNumber: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Quantity *</label>
                  <input type="number" min="1" className="input" required value={batchForm.quantity} onChange={(e) => setBatchForm({ ...batchForm, quantity: Number(e.target.value) })} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Expiry Date *</label>
                  <input type="date" className="input" required value={batchForm.expiryDate} onChange={(e) => setBatchForm({ ...batchForm, expiryDate: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Cost Price (₹)</label>
                  <input type="number" step="0.01" min="0" className="input" required value={batchForm.purchasePrice} onChange={(e) => setBatchForm({ ...batchForm, purchasePrice: Number(e.target.value) })} />
                </div>
                <div className="form-group">
                  <label>Selling MRP (₹)</label>
                  <input type="number" step="0.01" min="0" className="input" required value={batchForm.sellingPrice} onChange={(e) => setBatchForm({ ...batchForm, sellingPrice: Number(e.target.value) })} />
                </div>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <input className="input" placeholder="Supplier invoice / shelf rack" value={batchForm.notes} onChange={(e) => setBatchForm({ ...batchForm, notes: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setShowAddBatchModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '8px 20px' }}>{saving ? 'Saving...' : 'Add Batch'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Adjust Stock Modal */}
      {adjustItem && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '420px', maxWidth: '100%', padding: '24px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h4 style={{ margin: 0 }}>Adjust Batch: {adjustItem.batchNumber}</h4>
              <button onClick={() => setAdjustItem(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--gray-500)', margin: '0 0 14px' }}>
              {adjustItem.medicineName} · Current Qty: <strong>{adjustItem.quantity}</strong>
            </p>
            {modalError && (
              <div className="alert alert-danger" style={{ marginBottom: '12px', fontSize: '12.5px' }}>{modalError}</div>
            )}
            <form onSubmit={handleAdjustSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <label>Adjustment Type</label>
                <select className="input" value={adjustForm.reasonType} onChange={(e) => setAdjustForm({ ...adjustForm, reasonType: e.target.value as 'ADJUSTMENT' | 'EXPIRED' })}>
                  <option value="ADJUSTMENT">Manual Stock Adjustment (+/-)</option>
                  <option value="EXPIRED">Write-off Expired / Damaged (-)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Quantity Change (use negative to deduct)</label>
                <input type="number" className="input" required value={adjustForm.deltaQuantity} onChange={(e) => setAdjustForm({ ...adjustForm, deltaQuantity: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Audit Reason / Notes *</label>
                <input className="input" required placeholder="e.g. Physical count reconciliation or damaged strip" value={adjustForm.notes} onChange={(e) => setAdjustForm({ ...adjustForm, notes: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
                <button type="button" onClick={() => setAdjustItem(null)} className="btn btn-outline" style={{ padding: '7px 14px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '7px 18px' }}>{saving ? 'Updating...' : 'Apply Adjustment'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
