import React, { useState } from 'react';
import { Pill, Plus, Search, Edit3, Trash2, X, AlertCircle } from 'lucide-react';
import type { Medicine } from '../../../api/pharmacy';

interface PharmacyViewProps {
  medicines: Medicine[];
  onAddMedicine: (med: Partial<Medicine>) => Promise<Medicine | void>;
  onUpdateMedicine?: (id: number, med: Partial<Medicine>) => Promise<void>;
  onDeleteMedicine?: (id: number) => Promise<void>;
  onDispenseQuick?: (medicineId: number, qty: number) => Promise<void>;
}

const DEFAULT_FORM = {
  sku: '',
  barcode: '',
  name: '',
  genericName: '',
  category: 'Medicine',
  dosageForm: 'Tablet',
  strength: '',
  unit: 'tablets',
  manufacturer: '',
  mrp: 0,
  taxPercent: 0,
  reorderLevel: 15,
  requiresPrescription: false,
  initialStock: 0,
  initialBatchNumber: '',
  initialExpiryDate: '',
  initialPurchasePrice: 0,
};

export const PharmacyView: React.FC<PharmacyViewProps> = ({
  medicines,
  onAddMedicine,
  onUpdateMedicine,
  onDeleteMedicine,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [showModal, setShowModal] = useState(false);
  const [editingMed, setEditingMed] = useState<Medicine | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({ ...DEFAULT_FORM });
  const [deleteTarget, setDeleteTarget] = useState<Medicine | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const categories = [
    'All Categories',
    ...Array.from(new Set(['Medicine', 'Surgical', 'Cosmetic', ...medicines.map((m) => m.category).filter(Boolean)])),
  ];

  const filtered = medicines
    .filter((m) => {
      const q = search.trim().toLowerCase();
      const matchQ =
        !q ||
        m.name.toLowerCase().includes(q) ||
        (m.genericName && m.genericName.toLowerCase().includes(q)) ||
        (m.sku && m.sku.toLowerCase().includes(q)) ||
        (m.barcode && m.barcode.toLowerCase().includes(q));
      const matchCat = selectedCategory === 'All Categories' || m.category === selectedCategory;
      return matchQ && matchCat;
    })
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));

  const openAddModal = () => {
    setEditingMed(null);
    setFormError('');
    setForm({ ...DEFAULT_FORM });
    setShowModal(true);
  };

  const openEditModal = (med: Medicine) => {
    setEditingMed(med);
    setFormError('');
    setForm({
      sku: med.sku || '',
      barcode: med.barcode || '',
      name: med.name,
      genericName: med.genericName || '',
      category: med.category || 'Medicine',
      dosageForm: med.dosageForm || 'Tablet',
      strength: med.strength || '',
      unit: med.unit || 'tablets',
      manufacturer: med.manufacturer || '',
      mrp: Number(med.mrp ?? med.unitPrice ?? 0),
      taxPercent: Number(med.taxPercent ?? 0),
      reorderLevel: Number(med.reorderLevel ?? 15),
      requiresPrescription: Boolean(med.requiresPrescription),
      initialStock: 0,
      initialBatchNumber: '',
      initialExpiryDate: '',
      initialPurchasePrice: 0,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editingMed && onUpdateMedicine) {
        await onUpdateMedicine(editingMed.id, {
          sku: form.sku || undefined,
          barcode: form.barcode || undefined,
          name: form.name,
          genericName: form.genericName || undefined,
          category: form.category,
          dosageForm: form.dosageForm,
          strength: form.strength,
          unit: form.unit,
          manufacturer: form.manufacturer || undefined,
          mrp: Number(form.mrp),
          unitPrice: Number(form.mrp),
          taxPercent: Number(form.taxPercent),
          reorderLevel: Number(form.reorderLevel),
          requiresPrescription: form.requiresPrescription,
        });
      } else {
        await onAddMedicine({
          sku: form.sku || undefined,
          barcode: form.barcode || undefined,
          name: form.name,
          genericName: form.genericName || undefined,
          category: form.category,
          dosageForm: form.dosageForm,
          strength: form.strength,
          unit: form.unit,
          manufacturer: form.manufacturer || undefined,
          mrp: Number(form.mrp),
          unitPrice: Number(form.mrp),
          taxPercent: Number(form.taxPercent),
          reorderLevel: Number(form.reorderLevel),
          requiresPrescription: form.requiresPrescription,
          isActive: true,
          initialStock: Number(form.initialStock || 0),
          initialBatchNumber: form.initialBatchNumber || undefined,
          initialExpiryDate: form.initialExpiryDate || undefined,
          initialPurchasePrice: Number(form.initialPurchasePrice || 0),
        });
      }
      setShowModal(false);
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !onDeleteMedicine) return;
    setDeleteError('');
    setDeleting(true);
    try {
      await onDeleteMedicine(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err: any) {
      setDeleteError(err?.message || 'Unable to delete product.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Pill size={22} color="var(--brand-teal)" />
            Medicine & Product Catalog
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Maintain pharmacy master SKU records, barcode mapping, pricing, and reorder levels.
          </p>
        </div>
        <button onClick={openAddModal} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
          <Plus size={16} /> Add New Product
        </button>
      </div>

      {/* Search & Category Filter */}
      <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', background: '#fff' }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flex: 1, minWidth: '280px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
            <input
              type="text"
              placeholder="Search by medicine name, SKU code, generic, or barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '100%', padding: '9px 12px 9px 36px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-300)', fontSize: '13px' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12.5px', color: 'var(--gray-500)', fontWeight: 600 }}>Category:</span>
            <select
              className="input"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{ padding: '8px 12px', fontSize: '13px', width: '190px' }}
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
          Showing <strong>{filtered.length}</strong> of <strong>{medicines.length}</strong> products
        </div>
      </div>

      {/* Catalog Table */}
      <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                {['Code / SKU', 'Medicine Name', 'Category', 'Unit', 'MRP (₹)', 'Available Stock', 'Reorder Level', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--gray-400)' }}>
                    No products matched your filter. Click "+ Add New Product" to register an item.
                  </td>
                </tr>
              ) : (
                filtered.map((m, idx) => {
                  const stock = m.totalStock ?? 0;
                  const unitLabel = m.unit || m.dosageForm?.toLowerCase() + 's' || 'units';
                  const mrpValue = Number(m.mrp ?? m.unitPrice ?? 0);
                  const isOut = stock <= 0;
                  const isLow = stock > 0 && stock <= m.reorderLevel;

                  return (
                    <tr key={m.id} style={{ borderBottom: idx < filtered.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                      <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: '12px', fontWeight: 600, color: 'var(--gray-600)', whiteSpace: 'nowrap' }}>
                        {m.sku || `SHV-PRD-${String(m.id).padStart(3, '0')}`}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          <strong style={{ color: 'var(--gray-900)' }}>{m.name}</strong>
                          {m.strength && (
                            <span style={{ fontSize: '11px', color: 'var(--gray-500)', fontWeight: 500 }}>({m.strength})</span>
                          )}
                          {m.requiresPrescription && (
                            <span style={{ fontSize: '10px', fontWeight: 700, padding: '1px 6px', borderRadius: '4px', background: 'var(--brand-orange-light)', color: 'var(--brand-orange-dark)' }}>Rx</span>
                          )}
                        </div>
                        <div style={{ fontSize: '11.5px', color: 'var(--gray-400)', marginTop: '2px' }}>
                          Barcode: {m.barcode || `SHV-BAR-${String(m.id).padStart(3, '0')}`}
                          {m.genericName ? ` · ${m.genericName}` : ''}
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ padding: '3px 9px', borderRadius: 'var(--radius-sm)', background: 'var(--info-light)', color: 'var(--info)', fontSize: '11.5px', fontWeight: 600 }}>
                          {m.category}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>
                        {unitLabel}
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--gray-900)', whiteSpace: 'nowrap' }}>
                        ₹{mrpValue.toFixed(2)}
                      </td>
                      <td style={{ padding: '12px 16px', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            padding: '4px 10px',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            background: isOut ? 'var(--warning-light)' : isLow ? 'var(--danger-light)' : 'var(--success-light)',
                            color: isOut ? 'var(--warning)' : isLow ? 'var(--danger)' : 'var(--success)',
                          }}
                        >
                          {stock} {unitLabel}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', color: 'var(--gray-600)' }}>
                        {m.reorderLevel}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            onClick={() => openEditModal(m)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '5px 10px',
                              fontSize: '12px',
                              borderRadius: 'var(--radius-sm)',
                              border: '1px solid var(--gray-300)',
                              background: '#fff',
                              color: 'var(--gray-700)',
                              cursor: 'pointer',
                              fontWeight: 600,
                            }}
                          >
                            <Edit3 size={12} /> Edit
                          </button>
                          {onDeleteMedicine && (
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError('');
                                setDeleteTarget(m);
                              }}
                              title="Delete medicine"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '5px 10px',
                                fontSize: '12px',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--danger-light)',
                                background: '#fff',
                                color: 'var(--danger)',
                                cursor: 'pointer',
                                fontWeight: 600,
                              }}
                            >
                              <Trash2 size={12} /> Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '580px', maxWidth: '100%', maxHeight: '92vh', overflowY: 'auto', padding: '28px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h4 style={{ margin: 0 }}>{editingMed ? `Edit Product (${editingMed.sku})` : 'Add New Product to Catalog'}</h4>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="alert alert-danger" style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={16} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Medicine / Product Name *</label>
                  <input className="input" required placeholder="e.g. Paracetamol 500mg Tablets" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Generic Salt / Composition</label>
                  <input className="input" placeholder="e.g. Acetaminophen" value={form.genericName} onChange={(e) => setForm({ ...form, genericName: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>SKU Code (auto if blank)</label>
                  <input className="input" placeholder="e.g. SHV-PRD-001" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Barcode (auto if blank)</label>
                  <input className="input" placeholder="e.g. SHV-BAR-001" value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Category *</label>
                  <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    <option value="Medicine">Medicine</option>
                    <option value="Surgical">Surgical</option>
                    <option value="Cosmetic">Cosmetic</option>
                    <option value="Antibiotics">Antibiotics</option>
                    <option value="Cardiovascular">Cardiovascular</option>
                    <option value="Analgesics & Antipyretics">Analgesics & Antipyretics</option>
                    <option value="Antihistamines">Antihistamines</option>
                    <option value="Pediatrics">Pediatrics</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Unit *</label>
                  <select className="input" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
                    <option value="tablets">tablets</option>
                    <option value="capsules">capsules</option>
                    <option value="bottles">bottles</option>
                    <option value="boxes">boxes</option>
                    <option value="tubes">tubes</option>
                    <option value="vials">vials</option>
                    <option value="strips">strips</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Strength</label>
                  <input className="input" placeholder="e.g. 500mg, 100ml" value={form.strength} onChange={(e) => setForm({ ...form, strength: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>MRP / Selling Rate (₹) *</label>
                  <input type="number" step="0.01" min="0" className="input" required value={form.mrp} onChange={(e) => setForm({ ...form, mrp: Number(e.target.value) })} />
                </div>
                <div className="form-group">
                  <label>Tax / GST %</label>
                  <input type="number" step="0.5" min="0" max="28" className="input" value={form.taxPercent} onChange={(e) => setForm({ ...form, taxPercent: Number(e.target.value) })} />
                </div>
                <div className="form-group">
                  <label>Reorder Level *</label>
                  <input type="number" min="0" className="input" required value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: Number(e.target.value) })} />
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer', color: 'var(--gray-700)' }}>
                <input type="checkbox" checked={form.requiresPrescription} onChange={(e) => setForm({ ...form, requiresPrescription: e.target.checked })} />
                <span>Schedule / Prescription-only Medicine (Rx)</span>
              </label>

              {!editingMed && (
                <div style={{ background: 'var(--gray-50)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gray-700)', marginBottom: '10px' }}>
                    Optional Opening Batch Stock
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                    <div className="form-group">
                      <label>Opening Qty</label>
                      <input type="number" min="0" className="input" value={form.initialStock} onChange={(e) => setForm({ ...form, initialStock: Number(e.target.value) })} />
                    </div>
                    <div className="form-group">
                      <label>Batch #</label>
                      <input className="input" placeholder="Auto if blank" value={form.initialBatchNumber} onChange={(e) => setForm({ ...form, initialBatchNumber: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Expiry Date</label>
                      <input type="date" className="input" value={form.initialExpiryDate} onChange={(e) => setForm({ ...form, initialExpiryDate: e.target.value })} />
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline" style={{ padding: '8px 16px' }}>Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '8px 20px' }}>
                  {saving ? 'Saving...' : editingMed ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Product Confirmation Modal */}
      {deleteTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '440px', maxWidth: '100%', padding: '24px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h4 style={{ margin: 0, color: 'var(--gray-900)' }}>Delete Medicine</h4>
              <button onClick={() => !deleting && setDeleteTarget(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                <X size={18} />
              </button>
            </div>
            {deleteError && (
              <div className="alert alert-danger" style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={16} />
                <span>{deleteError}</span>
              </div>
            )}
            <p style={{ margin: '0 0 10px', fontSize: '13.5px', color: 'var(--gray-700)', lineHeight: 1.5 }}>
              Are you sure you want to remove <strong>{deleteTarget.name}</strong>{' '}
              <span style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--gray-500)' }}>({deleteTarget.sku || `#${deleteTarget.id}`})</span>{' '}
              from the Product Catalog?
            </p>
            <p style={{ margin: '0 0 18px', fontSize: '12px', color: 'var(--gray-500)', lineHeight: 1.5 }}>
              Unused items are permanently deleted. Items referenced in historical invoices, prescriptions, or purchase orders are removed from the active catalog while preserving past records.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" disabled={deleting} onClick={() => setDeleteTarget(null)} className="btn btn-outline" style={{ padding: '7px 16px' }}>
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="btn"
                style={{ padding: '7px 18px', background: 'var(--danger)', color: '#fff', border: 'none' }}
              >
                {deleting ? 'Deleting...' : 'Delete Medicine'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
