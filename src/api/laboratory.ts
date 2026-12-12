import { apiClient } from './client';

export interface LabTest {
  id: number;
  testCode: string;
  testName: string;
  category: string;
  price: number;
  turnaroundHours: number;
  normalRange?: string;
  sampleType?: string;
  isActive: boolean;
}

export interface LabOrder {
  id: number;
  orderNumber: string;
  patientId: number;
  patientName: string;
  patientUid: string;
  doctorId: number;
  doctorName: string;
  testId: number;
  testName: string;
  category: string;
  status: 'PENDING' | 'COLLECTED' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';
  orderedAt: string;
  reportFileName?: string | null;
  result?: {
    id: number;
    resultValue: string;
    isAbnormal: boolean;
    remarks?: string;
    completedAt: string;
  };
}

export type LabProcessingStatus =
  | 'UPLOADED'
  | 'PROCESSING'
  | 'EXTRACTION_COMPLETED'
  | 'EXTRACTION_FAILED'
  | 'AI_ANALYSIS_COMPLETED'
  | 'ANALYSIS_FAILED';

export type LabReviewStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'PUBLISHED';

export type LabParameterStatus =
  | 'NORMAL'
  | 'LOW'
  | 'HIGH'
  | 'CRITICAL_LOW'
  | 'CRITICAL_HIGH'
  | 'ABNORMAL'
  | 'UNKNOWN';

export interface ManagedLabReportParameter {
  id?: number;
  parameterName: string;
  measuredValue: string;
  unit: string | null;
  referenceRange: string | null;
  status: LabParameterStatus;
  explanation?: string | null;
  extractionConfidence?: number | null;
  isManuallyEdited?: boolean;
  originalExtractedValue?: string | null;
}

export interface ManagedLabReportAnalysis {
  id: number;
  reportSummary: string | null;
  overallExplanation: string | null;
  attentionPoints: string[];
  limitations: string[];
  discrepancies: string[];
  modelProvider: string | null;
  modelVersion: string | null;
  analysisStatus: 'PENDING' | 'COMPLETED' | 'FAILED';
  errorMessage: string | null;
  requiresProfessionalReview: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ManagedLabReportReview {
  id: number;
  reviewerId: number;
  reviewerName: string | null;
  reviewStatus: LabReviewStatus;
  professionalComments: string | null;
  reviewedAt: string;
  publishedAt: string | null;
}

export interface ManagedLabReport {
  id: number;
  reportUid: string;
  orderNumber: string | null;
  labOrderId: number | null;
  patientId: number | null;
  patient: {
    id: number;
    patientUid: string;
    name: string;
    firstName: string;
    lastName: string;
    gender: string;
    dateOfBirth: string;
  } | null;
  testName: string | null;
  testCategory: string | null;
  reportDate: string | null;
  fileName: string;
  mimeType: string;
  fileSize: number;
  notes: string | null;
  extractedText?: string | null;
  extractionMethod: string | null;
  extractionError: string | null;
  processingStatus: LabProcessingStatus;
  reviewStatus: LabReviewStatus;
  retryCount: number;
  uploadedBy: number | null;
  uploaderName: string | null;
  uploadedAt: string;
  updatedAt: string;
  parameters: ManagedLabReportParameter[];
  analysis: ManagedLabReportAnalysis | null;
  reviews: ManagedLabReportReview[];
}

export interface PatientLookupItem {
  id: number;
  patientUid: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  email?: string | null;
  isRegistered?: boolean;
}

export interface HospitalLabNotification {
  id: number;
  type: string;
  title: string;
  message: string;
  resourceType: string | null;
  resourceId: string | null;
  isRead: boolean;
  createdAt: string;
}

export const laboratoryApi = {
  async listTests(): Promise<LabTest[]> {
    const res = await apiClient<ApiLabTest[]>('/laboratory/tests');
    return Array.isArray(res) ? res.map(mapLabTest) : [];
  },

  async createTest(data: Partial<LabTest>): Promise<LabTest> {
    const test = await apiClient<ApiLabTest>('/laboratory/tests', {
      method: 'POST',
      body: JSON.stringify({
        name: data.testName,
        category: data.category,
        normalRange: data.normalRange,
        cost: data.price,
        isActive: true,
      }),
    });
    return mapLabTest(test);
  },

  async deleteTest(id: number): Promise<void> {
    await apiClient(`/laboratory/tests/${id}`, {
      method: 'DELETE',
    });
  },

  async listOrders(params?: { status?: string; patientId?: number }): Promise<LabOrder[]> {
    const res = await apiClient<ApiLabOrder[] | { orders: ApiLabOrder[] }>('/laboratory/orders', { params: params as any });
    const orders = Array.isArray(res) ? res : res && 'orders' in res ? res.orders : [];
    return orders.map(mapApiLabOrder);
  },

  async createOrder(data: {
    patientId?: number;
    patientUid?: string;
    patientName?: string;
    phone?: string;
    email?: string;
    gender?: 'MALE' | 'FEMALE' | 'OTHER';
    createNewPatient?: boolean;
    doctorId?: number;
    doctorName?: string;
    testId: number;
    notes?: string;
  }): Promise<LabOrder> {
    const order = await apiClient<ApiLabOrder>('/laboratory/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return mapApiLabOrder(order);
  },

  async recordResult(data: { orderId: number; resultValue: string; isAbnormal: boolean; remarks?: string }): Promise<any> {
    return apiClient('/laboratory/results', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async uploadReport(orderNumber: string, file: File): Promise<{ id: number; reportFileName: string; reportUploadedAt: string }> {
    const formData = new FormData();
    formData.append('report', file);
    return apiClient(`/laboratory/orders/${encodeURIComponent(orderNumber)}/report`, {
      method: 'POST',
      body: formData,
    });
  },

  async downloadReport(orderNumber: string): Promise<Blob> {
    return apiClient<Blob>(`/laboratory/orders/${encodeURIComponent(orderNumber)}/report`, {
      responseType: 'blob',
    });
  },

  async listReports(): Promise<Array<{ orderNumber: string | null; fileName: string }>> {
    return apiClient('/laboratory/reports');
  },

  // ── AI-Powered Laboratory Report Management ──
  async lookupPatients(q = ''): Promise<PatientLookupItem[]> {
    return apiClient<PatientLookupItem[]>('/laboratory/patients/lookup', {
      params: q ? { q } : undefined,
    });
  },

  async uploadManagedReport(payload: {
    patientIdOrMrn: string;
    testName: string;
    testCategory: string;
    reportDate: string;
    notes?: string;
    orderNumber?: string;
    file: File;
  }): Promise<ManagedLabReport> {
    const formData = new FormData();
    formData.append('patientIdOrMrn', payload.patientIdOrMrn);
    formData.append('testName', payload.testName);
    formData.append('testCategory', payload.testCategory);
    formData.append('reportDate', payload.reportDate);
    if (payload.notes) formData.append('notes', payload.notes);
    if (payload.orderNumber) formData.append('orderNumber', payload.orderNumber);
    formData.append('report', payload.file);

    return apiClient<ManagedLabReport>('/laboratory/reports', {
      method: 'POST',
      body: formData,
    });
  },

  async listManagedReports(params?: {
    patientId?: number;
    processingStatus?: string;
    reviewStatus?: string;
  }): Promise<ManagedLabReport[]> {
    return apiClient<ManagedLabReport[]>('/laboratory/reports', { params: params as any });
  },

  async getManagedReport(reportId: string | number): Promise<ManagedLabReport> {
    return apiClient<ManagedLabReport>(`/laboratory/reports/${encodeURIComponent(String(reportId))}`);
  },

  async fetchManagedReportFile(reportId: string | number, download = false): Promise<Blob> {
    return apiClient<Blob>(`/laboratory/reports/${encodeURIComponent(String(reportId))}/file`, {
      params: { download },
      responseType: 'blob',
    });
  },

  async updateReportParameters(
    reportId: string | number,
    parameters: ManagedLabReportParameter[],
    extractedText?: string
  ): Promise<ManagedLabReport> {
    return apiClient<ManagedLabReport>(`/laboratory/reports/${encodeURIComponent(String(reportId))}/parameters`, {
      method: 'PATCH',
      body: JSON.stringify({ parameters, extractedText }),
    });
  },

  async runReportExtraction(reportId: string | number): Promise<ManagedLabReport> {
    return apiClient<ManagedLabReport>(`/laboratory/reports/${encodeURIComponent(String(reportId))}/extract`, {
      method: 'POST',
    });
  },

  async runReportAnalysis(reportId: string | number): Promise<ManagedLabReport> {
    return apiClient<ManagedLabReport>(`/laboratory/reports/${encodeURIComponent(String(reportId))}/analyze`, {
      method: 'POST',
    });
  },

  async retryReportProcessing(reportId: string | number): Promise<ManagedLabReport> {
    return apiClient<ManagedLabReport>(`/laboratory/reports/${encodeURIComponent(String(reportId))}/retry`, {
      method: 'POST',
    });
  },

  async approveReport(reportId: string | number, comments?: string): Promise<ManagedLabReport> {
    return apiClient<ManagedLabReport>(`/laboratory/reports/${encodeURIComponent(String(reportId))}/approve`, {
      method: 'POST',
      body: JSON.stringify({ comments }),
    });
  },

  async rejectReport(reportId: string | number, comments: string): Promise<ManagedLabReport> {
    return apiClient<ManagedLabReport>(`/laboratory/reports/${encodeURIComponent(String(reportId))}/reject`, {
      method: 'POST',
      body: JSON.stringify({ comments }),
    });
  },

  async publishReport(reportId: string | number, comments?: string): Promise<ManagedLabReport> {
    return apiClient<ManagedLabReport>(`/laboratory/reports/${encodeURIComponent(String(reportId))}/publish`, {
      method: 'POST',
      body: JSON.stringify({ comments }),
    });
  },

  async listStaffNotifications(): Promise<HospitalLabNotification[]> {
    return apiClient<HospitalLabNotification[]>('/laboratory/notifications');
  },

  async markNotificationRead(id: number): Promise<HospitalLabNotification> {
    return apiClient<HospitalLabNotification>(`/laboratory/notifications/${id}/read`, {
      method: 'PATCH',
    });
  },

  // ── Patient Portal Published Reports ──
  async listPatientPublishedReports(params?: {
    category?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<ManagedLabReport[]> {
    return apiClient<ManagedLabReport[]>('/patient/laboratory/reports', { params });
  },

  async getPatientPublishedReport(reportId: string | number): Promise<ManagedLabReport> {
    return apiClient<ManagedLabReport>(`/patient/laboratory/reports/${encodeURIComponent(String(reportId))}`);
  },

  async fetchPatientReportFile(reportId: string | number, download = false): Promise<Blob> {
    return apiClient<Blob>(`/patient/laboratory/reports/${encodeURIComponent(String(reportId))}/file`, {
      params: { download },
      responseType: 'blob',
    });
  },

  async listPatientNotifications(): Promise<HospitalLabNotification[]> {
    return apiClient<HospitalLabNotification[]>('/patient/laboratory/notifications');
  },
};

interface ApiLabTest {
  id: number;
  name: string;
  category: string | null;
  normalRange: string | null;
  cost: number | string;
  isActive: boolean;
}

function mapLabTest(test: ApiLabTest): LabTest {
  return {
    id: test.id,
    testCode: `LAB-${String(test.id).padStart(3, '0')}`,
    testName: test.name,
    category: test.category || 'General',
    price: Number(test.cost),
    turnaroundHours: 24,
    normalRange: test.normalRange || undefined,
    isActive: test.isActive,
  };
}

interface ApiLabOrder {
  id: number;
  patientId: number;
  doctorId: number;
  testId: number;
  sampleId: string | null;
  patient: { firstName: string; lastName: string; patientUid: string };
  doctor: { user: { firstName: string; lastName: string } };
  test: { name: string; category: string | null };
  status: LabOrder['status'];
  orderedAt: string;
  labReport?: { fileName: string } | null;
  labResult?: {
    id: number;
    value: string;
    isAbnormal: boolean;
    remarks?: string | null;
    reportedAt: string;
  } | null;
}

function mapApiLabOrder(order: ApiLabOrder): LabOrder {
  return {
    id: order.id,
    orderNumber: order.sampleId || `LAB-${order.id}`,
    patientId: order.patientId,
    patientName: `${order.patient.firstName} ${order.patient.lastName}`.trim(),
    patientUid: order.patient.patientUid,
    doctorId: order.doctorId,
    doctorName: `Dr. ${order.doctor.user.firstName} ${order.doctor.user.lastName}`.trim(),
    testId: order.testId,
    testName: order.test.name,
    category: order.test.category || 'General',
    status: order.status,
    orderedAt: order.orderedAt,
    reportFileName: order.labReport?.fileName,
    result: order.labResult
      ? {
          id: order.labResult.id,
          resultValue: order.labResult.value,
          isAbnormal: order.labResult.isAbnormal,
          remarks: order.labResult.remarks || undefined,
          completedAt: order.labResult.reportedAt,
        }
      : undefined,
  };
}
