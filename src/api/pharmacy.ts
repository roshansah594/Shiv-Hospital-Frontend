import { apiClient } from './client';

export interface MedicineBatchSummary {
  id: number;
  batchNumber: string;
  quantity: number;
  expiryDate: string;
  purchasePrice: number;
  sellingPrice: number;
}

export interface Medicine {
  id: number;
  sku?: string;
  barcode?: string;
  name: string;
  genericName?: string;
  category: string;
  dosageForm: string;
  strength: string;
  manufacturer?: string;
  unit?: string;
  mrp?: number;
  unitPrice: number;
  taxPercent?: number;
  reorderLevel: number;
  requiresPrescription?: boolean;
  isActive: boolean;
  totalStock?: number;
  expiredStock?: number;
  batches?: MedicineBatchSummary[];
  // Optional fields for creation with initial stock
  initialStock?: number;
  initialBatchNumber?: string;
  initialExpiryDate?: string;
  initialPurchasePrice?: number;
}

export interface InventoryItem {
  id: number;
  medicineId: number;
  medicineName: string;
  sku?: string;
  unit?: string;
  batchNumber: string;
  quantity: number;
  expiryDate: string;
  purchasePrice?: number;
  unitPrice: number;
  reorderLevel?: number;
  daysToExpiry?: number;
  status: 'In Stock' | 'Low Stock' | 'Expiring Soon' | 'Expired' | 'Out of Stock';
}

export interface PharmacyTransaction {
  id: number;
  medicineId: number;
  medicineName: string;
  sku: string;
  unit: string;
  batchNumber: string;
  type: 'PURCHASE' | 'DISPENSE' | 'RETURN' | 'ADJUSTMENT' | 'EXPIRED';
  quantity: number;
  referenceId: string;
  notes: string;
  createdAt: string;
}

export interface PharmacySaleItem {
  id: number;
  medicineId: number;
  batchId?: number;
  batchNumber: string;
  medicineName: string;
  unit: string;
  quantity: number;
  returnedQty: number;
  sellingRate: number;
  discountPercent: number;
  lineSubtotal: number;
}

export interface PharmacySale {
  id: number;
  invoiceNumber: string;
  customerId?: number | null;
  patientId?: number | null;
  prescriptionId?: number | null;
  customerName: string;
  itemsSubtotal: number;
  itemDiscountTotal: number;
  invoiceDiscount: number;
  taxableBase: number;
  taxRatePercent: number;
  taxAmount: number;
  roundOff: number;
  grandTotal: number;
  paidAmount: number;
  balanceDue: number;
  paymentMethod: string;
  isCreditSale: boolean;
  status: 'COMPLETED' | 'PARTIAL_RETURN' | 'RETURNED';
  notes: string;
  soldAt: string;
  items: PharmacySaleItem[];
}

export interface CreateSalePayload {
  customerId?: number;
  patientId?: number;
  prescriptionId?: number;
  customerName?: string;
  paymentMethod: string;
  isCreditSale?: boolean;
  invoiceDiscount?: number;
  taxRatePercent?: number;
  notes?: string;
  items: Array<{
    medicineId: number;
    quantity: number;
    sellingRate: number;
    discountPercent?: number;
  }>;
}

export interface PharmacyCustomer {
  id: number;
  customerCode: string;
  patientId?: number;
  patientUid?: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  creditLimit: number;
  creditBalance: number;
  totalPurchases: number;
  salesCount: number;
  lastPurchaseAt?: string;
  isActive: boolean;
}

export interface PharmacyLedgerEntry {
  id: number;
  entryType: 'DEBIT_SALE' | 'CREDIT_PAYMENT' | 'CREDIT_RETURN' | 'ADJUSTMENT';
  amount: number;
  balanceAfter: number;
  paymentMethod: string;
  referenceNo: string;
  notes: string;
  createdAt: string;
}

export interface CustomerLedgerResponse {
  customer: {
    id: number;
    customerCode: string;
    name: string;
    phone: string;
    email?: string;
    creditLimit: number;
    creditBalance: number;
  };
  entries: PharmacyLedgerEntry[];
}

export interface PharmacyPrescriptionItem {
  id: number;
  medicineId: number;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: number;
  instructions: string;
  availableStock: number;
  unitPrice: number;
}

export interface PharmacyPrescription {
  id: number;
  prescriptionNumber: string;
  patientId: number;
  patientName: string;
  patientUid: string;
  patientPhone?: string;
  doctorId: number;
  doctorName: string;
  diagnosis: string;
  notes: string;
  status: 'PENDING' | 'DISPENSED' | 'CANCELLED';
  prescribedAt: string;
  dispensedAt?: string;
  items: PharmacyPrescriptionItem[];
}

export interface PharmacyAnalytics {
  todayRevenue: number;
  todayOrders: number;
  monthlyRevenue: number;
  monthlyOrders: number;
  totalSkus: number;
  lowStockCount: number;
  expiringSoonCount: number;
  expiredCount: number;
  expiringValueAtRisk: number;
  costValuation: number;
  retailValuation: number;
  pendingRxCount: number;
  totalCreditReceivable: number;
  paymentBreakdown: Array<{ method: string; amount: number; count: number }>;
  topMedicines: Array<{ name: string; quantity: number; revenue: number }>;
  dailyTrend: Array<{ date: string; revenue: number }>;
}

export interface Supplier {
  id: number;
  name: string;
  contactPerson?: string;
  email?: string;
  phone: string;
  address?: string;
  isActive: boolean;
}

export interface PurchaseItem {
  id?: number;
  medicineId: number;
  medicineName?: string;
  quantity: number;
  unitPrice: number;
  totalPrice?: number;
  mrp?: number;
}

export interface PurchaseOrder {
  id: number;
  purchaseNumber: string;
  supplierId: number;
  supplierName: string;
  status: 'ORDERED' | 'PARTIALLY_RECEIVED' | 'RECEIVED' | 'CANCELLED';
  totalAmount: number;
  orderedDate: string;
  receivedAt?: string;
  notes?: string;
  items: PurchaseItem[];
}

export const pharmacyApi = {
  // Catalog
  async listMedicines(params?: { search?: string; category?: string; limit?: number }): Promise<Medicine[]> {
    const res = await apiClient<Medicine[] | { medicines: Medicine[] }>('/pharmacy/medicines', {
      params: { limit: 200, ...params } as any,
    });
    if (Array.isArray(res)) return res;
    if (res && 'medicines' in res) return res.medicines;
    return [];
  },

  async createMedicine(data: Partial<Medicine>): Promise<Medicine> {
    return apiClient<Medicine>('/pharmacy/medicines', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateMedicine(id: number, data: Partial<Medicine>): Promise<Medicine> {
    return apiClient<Medicine>(`/pharmacy/medicines/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteMedicine(id: number): Promise<{ id: number; name: string; sku?: string; mode: 'deleted' | 'archived'; message: string }> {
    return apiClient(`/pharmacy/medicines/${id}`, {
      method: 'DELETE',
    });
  },

  // Inventory & FEFO
  async getInventory(): Promise<InventoryItem[]> {
    const res = await apiClient<InventoryItem[]>('/pharmacy/inventory');
    return Array.isArray(res) ? res : [];
  },

  async addBatch(data: {
    medicineId: number;
    batchNumber: string;
    quantity: number;
    expiryDate: string;
    purchasePrice: number;
    sellingPrice: number;
    notes?: string;
  }): Promise<any> {
    return apiClient('/pharmacy/inventory/batches', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async adjustBatchStock(
    batchId: number,
    data: { deltaQuantity: number; reasonType?: 'ADJUSTMENT' | 'EXPIRED'; notes?: string }
  ): Promise<any> {
    return apiClient(`/pharmacy/inventory/batches/${batchId}/adjust`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async getTransactions(limit = 50): Promise<PharmacyTransaction[]> {
    const res = await apiClient<PharmacyTransaction[]>('/pharmacy/transactions', { params: { limit } });
    return Array.isArray(res) ? res : [];
  },

  async getLowStock(): Promise<InventoryItem[]> {
    const res = await apiClient<InventoryItem[]>('/pharmacy/inventory/low-stock');
    return Array.isArray(res) ? res : [];
  },

  async dispense(data: { medicineId: number; quantity: number; referenceId?: string; notes?: string }): Promise<any> {
    return apiClient('/pharmacy/dispense', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // POS & Sales
  async createSale(data: CreateSalePayload): Promise<PharmacySale> {
    return apiClient<PharmacySale>('/pharmacy/sales', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async listSales(params?: { search?: string; limit?: number }): Promise<PharmacySale[]> {
    const res = await apiClient<PharmacySale[]>('/pharmacy/sales', { params: params as any });
    return Array.isArray(res) ? res : [];
  },

  async returnSale(saleId: number): Promise<{ sale: PharmacySale; refundedAmount: number }> {
    return apiClient(`/pharmacy/sales/${saleId}/return`, { method: 'POST' });
  },

  // Customer Ledger (Khata)
  async listCustomers(): Promise<PharmacyCustomer[]> {
    const res = await apiClient<PharmacyCustomer[]>('/pharmacy/customers');
    return Array.isArray(res) ? res : [];
  },

  async createCustomer(data: {
    name: string;
    phone: string;
    email?: string;
    address?: string;
    patientId?: number;
    creditLimit?: number;
  }): Promise<PharmacyCustomer> {
    return apiClient<PharmacyCustomer>('/pharmacy/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getCustomerLedger(customerId: number): Promise<CustomerLedgerResponse> {
    return apiClient<CustomerLedgerResponse>(`/pharmacy/customers/${customerId}/ledger`);
  },

  async recordCustomerPayment(
    customerId: number,
    data: { amount: number; paymentMethod: string; referenceNo?: string; notes?: string }
  ): Promise<any> {
    return apiClient(`/pharmacy/customers/${customerId}/payments`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Prescriptions Queue
  async listPrescriptions(): Promise<PharmacyPrescription[]> {
    const res = await apiClient<PharmacyPrescription[]>('/pharmacy/prescriptions');
    return Array.isArray(res) ? res : [];
  },

  async createPrescription(data: {
    patientId: number;
    doctorId: number;
    diagnosis?: string;
    notes?: string;
    items: Array<{
      medicineId: number;
      dosage: string;
      frequency: string;
      duration: string;
      quantity: number;
      instructions?: string;
    }>;
  }): Promise<any> {
    return apiClient('/pharmacy/prescriptions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async dispensePrescription(prescriptionId: number): Promise<any> {
    return apiClient(`/pharmacy/prescriptions/${prescriptionId}/dispense`, {
      method: 'POST',
    });
  },

  // Analytics
  async getAnalytics(): Promise<PharmacyAnalytics> {
    return apiClient<PharmacyAnalytics>('/pharmacy/analytics');
  },

  // Suppliers
  async listSuppliers(): Promise<Supplier[]> {
    const res = await apiClient<Supplier[]>('/pharmacy/suppliers');
    return Array.isArray(res) ? res : [];
  },

  async createSupplier(data: Partial<Supplier>): Promise<Supplier> {
    return apiClient<Supplier>('/pharmacy/suppliers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateSupplier(id: number, data: Partial<Supplier>): Promise<Supplier> {
    return apiClient<Supplier>(`/pharmacy/suppliers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  // Purchases
  async listPurchases(params?: { page?: number; limit?: number }): Promise<PurchaseOrder[]> {
    const res = await apiClient<PurchaseOrder[] | { purchases: PurchaseOrder[] }>('/pharmacy/purchases', {
      params: params as any,
    });
    if (Array.isArray(res)) return res;
    if (res && 'purchases' in res) return res.purchases;
    return [];
  },

  async createPurchase(data: {
    supplierId: number;
    items: Array<{ medicineId: number; quantity: number; unitPrice: number }>;
    notes?: string;
  }): Promise<PurchaseOrder> {
    return apiClient<PurchaseOrder>('/pharmacy/purchases', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async receivePurchase(
    id: number,
    batches?: Array<{
      medicineId: number;
      batchNumber: string;
      quantity: number;
      expiryDate: string;
      purchasePrice: number;
      sellingPrice: number;
    }>
  ): Promise<PurchaseOrder> {
    return apiClient(`/pharmacy/purchases/${id}/receive`, {
      method: 'PATCH',
      body: JSON.stringify({ batches }),
    });
  },
};
