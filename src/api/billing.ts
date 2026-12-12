import { apiClient } from './client';

export interface InvoiceItem {
  id?: number;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  patientId: number;
  patientName: string;
  patientUid: string;
  totalAmount: number;
  discountAmount: number;
  taxAmount: number;
  netAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: 'DRAFT' | 'ISSUED' | 'PARTIALLY_PAID' | 'PAID' | 'CANCELLED' | 'OVERDUE';
  issuedAt: string;
  dueDate?: string;
  items?: InvoiceItem[];
}

export interface Payment {
  id: number;
  receiptNumber: string;
  invoiceId: number;
  invoiceNumber: string;
  patientName: string;
  amount: number;
  paymentMethod: 'CASH' | 'CARD' | 'UPI' | 'BANK_TRANSFER' | 'INSURANCE' | 'OTHER' | 'ESEWA' | 'KHALTI' | 'QR';
  transactionReference?: string;
  paidAt: string;
}

export interface RecordPaymentResult {
  payment: Payment;
  invoice: Invoice;
}

interface ApiInvoice extends Omit<Invoice, 'patientName' | 'patientUid' | 'issuedAt' | 'items'> {
  patientName?: string;
  patientUid?: string;
  issuedAt?: string;
  patient?: { firstName: string; lastName: string; patientUid: string };
  invoiceDate?: string;
  items?: InvoiceItem[];
  invoiceItems?: Array<{
    id?: number;
    description: string;
    quantity: number;
    unitPrice: number | string;
    amount: number | string;
  }>;
}

interface ApiPayment {
  id: number;
  invoiceId: number;
  amount: number | string;
  method: Payment['paymentMethod'];
  transactionRef?: string | null;
  paidAt: string;
  invoice?: ApiInvoice;
}

const mapInvoice = (invoice: ApiInvoice): Invoice => ({
  ...invoice,
  patientName: invoice.patient ? `${invoice.patient.firstName} ${invoice.patient.lastName}` : invoice.patientName || '',
  patientUid: invoice.patient?.patientUid || invoice.patientUid || '',
  totalAmount: Number(invoice.totalAmount),
  discountAmount: Number(invoice.discountAmount),
  taxAmount: Number(invoice.taxAmount),
  netAmount: Number(invoice.netAmount),
  paidAmount: Number(invoice.paidAmount),
  balanceAmount: Number(invoice.balanceAmount),
  issuedAt: (invoice.invoiceDate || invoice.issuedAt || '').slice(0, 10),
  items: invoice.invoiceItems?.map((item) => ({
    id: item.id,
    description: item.description,
    quantity: item.quantity,
    unitPrice: Number(item.unitPrice),
    totalPrice: Number(item.amount),
  })) || invoice.items,
});

const mapPayment = (payment: ApiPayment): Payment => ({
  id: payment.id,
  receiptNumber: `RCP-${String(payment.id).padStart(6, '0')}`,
  invoiceId: payment.invoiceId,
  invoiceNumber: payment.invoice?.invoiceNumber || '',
  patientName: payment.invoice?.patient
    ? `${payment.invoice.patient.firstName} ${payment.invoice.patient.lastName}`
    : '',
  amount: Number(payment.amount),
  paymentMethod: payment.method,
  transactionReference: payment.transactionRef || undefined,
  paidAt: payment.paidAt.replace('T', ' ').slice(0, 16),
});

export const billingApi = {
  async listInvoices(params?: { status?: string; search?: string }): Promise<Invoice[]> {
    const res = await apiClient<ApiInvoice[] | { invoices: ApiInvoice[] }>('/billing/invoices', { params: params as any });
    if (Array.isArray(res)) return res.map(mapInvoice);
    if (res && 'invoices' in res) return res.invoices.map(mapInvoice);
    return [];
  },

  async getInvoice(id: number): Promise<Invoice> {
    const invoice = await apiClient<ApiInvoice>(`/billing/invoices/${id}`);
    return mapInvoice(invoice);
  },

  async createInvoice(data: {
    patientId: number;
    items: Array<{ description: string; quantity: number; unitPrice: number }>;
    discountAmount?: number;
    taxAmount?: number;
  }): Promise<Invoice> {
    return apiClient<Invoice>('/billing/invoices', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async listPayments(params?: { invoiceId?: number }): Promise<Payment[]> {
    const res = await apiClient<ApiPayment[] | { payments: ApiPayment[] }>('/billing/payments', { params: params as any });
    if (Array.isArray(res)) return res.map(mapPayment);
    if (res && 'payments' in res) return res.payments.map(mapPayment);
    return [];
  },

  async recordPayment(data: {
    invoiceId: number;
    amount: number;
    paymentMethod: Payment['paymentMethod'];
    transactionReference?: string;
  }): Promise<RecordPaymentResult> {
    const result = await apiClient<{ payment: ApiPayment; invoice: ApiInvoice }>('/billing/payments', {
      method: 'POST',
      body: JSON.stringify({
        invoiceId: data.invoiceId,
        amount: data.amount,
        method: data.paymentMethod,
        transactionRef: data.transactionReference,
      }),
    });
    return {
      payment: mapPayment({ ...result.payment, invoice: result.invoice }),
      invoice: mapInvoice(result.invoice),
    };
  },
};
