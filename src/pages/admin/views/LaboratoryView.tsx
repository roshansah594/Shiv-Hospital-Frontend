import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CheckCircle,
  Download,
  Eye,
  FileText,
  FlaskConical,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Upload,
  Printer,
  X,
  XCircle,
} from 'lucide-react';
import { printShivLetterhead, escapeHtml } from '../../../components/ShivLetterhead';
import {
  laboratoryApi,
  type HospitalLabNotification,
  type LabOrder,
  type LabParameterStatus,
  type LabTest,
  type ManagedLabReport,
  type ManagedLabReportParameter,
  type PatientLookupItem,
} from '../../../api/laboratory';
import type { Doctor } from '../../../api/doctors';

export interface LabOrderRequisitionInput {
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
}

interface LaboratoryViewProps {
  tests: LabTest[];
  orders: LabOrder[];
  doctors?: Doctor[];
  onAddTest: (test: Partial<LabTest>) => Promise<void>;
  onDeleteTest: (id: number) => Promise<void>;
  onOrderTest: (order: LabOrderRequisitionInput) => Promise<void>;
  onUploadReport: (orderNumber: string, file: File) => Promise<string>;
  onDownloadReport: (orderNumber: string) => Promise<Blob>;
}

const PROCESSING_BADGE: Record<string, { bg: string; color: string; label: string }> = {
  UPLOADED: { bg: 'var(--info-light)', color: 'var(--info)', label: 'Uploaded' },
  PROCESSING: { bg: 'var(--warning-light)', color: 'var(--warning)', label: 'Processing' },
  EXTRACTION_COMPLETED: { bg: 'var(--info-light)', color: 'var(--info)', label: 'Extracted' },
  EXTRACTION_FAILED: { bg: 'var(--danger-light)', color: 'var(--danger)', label: 'Extraction Failed' },
  AI_ANALYSIS_COMPLETED: { bg: 'var(--success-light)', color: 'var(--success)', label: 'AI Ready' },
  ANALYSIS_FAILED: { bg: 'var(--danger-light)', color: 'var(--danger)', label: 'Analysis Failed' },
};

const REVIEW_BADGE: Record<string, { bg: string; color: string; label: string }> = {
  PENDING_REVIEW: { bg: 'var(--warning-light)', color: 'var(--warning)', label: 'Pending Review' },
  APPROVED: { bg: 'var(--info-light)', color: 'var(--info)', label: 'Approved' },
  REJECTED: { bg: 'var(--danger-light)', color: 'var(--danger)', label: 'Rejected' },
  PUBLISHED: { bg: 'var(--success-light)', color: 'var(--success)', label: 'Published' },
};

const PARAM_STATUS_BADGE: Record<string, { bg: string; color: string }> = {
  NORMAL: { bg: 'var(--success-light)', color: 'var(--success)' },
  LOW: { bg: 'var(--warning-light)', color: '#B45309' },
  HIGH: { bg: 'var(--danger-light)', color: 'var(--danger)' },
  CRITICAL_LOW: { bg: 'var(--danger-light)', color: '#991B1B' },
  CRITICAL_HIGH: { bg: 'var(--danger-light)', color: '#991B1B' },
  ABNORMAL: { bg: 'var(--warning-light)', color: 'var(--warning)' },
  UNKNOWN: { bg: 'var(--gray-100)', color: 'var(--gray-600)' },
};

export const LaboratoryView: React.FC<LaboratoryViewProps> = ({
  tests,
  orders,
  doctors = [],
  onAddTest,
  onDeleteTest,
  onOrderTest,
  onUploadReport: _onUploadReport,
  onDownloadReport,
}) => {
  const [subTab, setSubTab] = useState<'orders' | 'catalog'>('orders');
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [savingTest, setSavingTest] = useState(false);
  const [deletingTestId, setDeletingTestId] = useState<number | null>(null);
  const [catalogError, setCatalogError] = useState('');
  const [testForm, setTestForm] = useState({
    testName: '',
    category: '',
    price: '',
    normalRange: '',
  });
  const [downloadingOrderId, setDownloadingOrderId] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState('');

  const [orderForm, setOrderForm] = useState({
    patientQuery: '',
    doctorId: doctors[0]?.id ? String(doctors[0].id) : '',
    doctorName: doctors[0] ? `Dr. ${doctors[0].firstName} ${doctors[0].lastName}` : '',
    testId: tests[0]?.id || 1,
    notes: '',
  });
  const [orderPatientMatches, setOrderPatientMatches] = useState<PatientLookupItem[]>([]);
  const [orderSelectedPatient, setOrderSelectedPatient] = useState<PatientLookupItem | null>(null);
  const [orderLookupLoading, setOrderLookupLoading] = useState(false);
  const [orderLookupDone, setOrderLookupDone] = useState(false);
  const [showOrderBrowse, setShowOrderBrowse] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // AI Lab Reports State
  const [managedReports, setManagedReports] = useState<ManagedLabReport[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState('');
  const [notifications, setNotifications] = useState<HospitalLabNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Upload Report Modal State
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [patientQuery, setPatientQuery] = useState('');
  const [patientMatches, setPatientMatches] = useState<PatientLookupItem[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<PatientLookupItem | null>(null);
  const [showUploadBrowse, setShowUploadBrowse] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    patientIdOrMrn: '',
    testName: '',
    testCategory: 'Hematology',
    reportDate: new Date().toISOString().slice(0, 10),
    notes: '',
    orderNumber: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingManaged, setUploadingManaged] = useState(false);
  const [modalError, setModalError] = useState('');
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState('');

  // Report Review / Inspection Modal State
  const [activeReport, setActiveReport] = useState<ManagedLabReport | null>(null);
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [editableParams, setEditableParams] = useState<ManagedLabReportParameter[]>([]);
  const [editableExtractedText, setEditableExtractedText] = useState('');
  const [reviewComments, setReviewComments] = useState('');
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [reviewFeedback, setReviewFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadManagedReports = async () => {
    setReportsLoading(true);
    setReportsError('');
    try {
      const [reports, notifs] = await Promise.all([
        laboratoryApi.listManagedReports(),
        laboratoryApi.listStaffNotifications().catch(() => [] as HospitalLabNotification[]),
      ]);
      setManagedReports(reports);
      setNotifications(notifs);
    } catch (err) {
      setReportsError(err instanceof Error ? err.message : 'Unable to load laboratory reports.');
    } finally {
      setReportsLoading(false);
    }
  };

  useEffect(() => {
    void loadManagedReports();
  }, []);

  // Poll briefly while any report is still processing
  useEffect(() => {
    const hasProcessing = managedReports.some(
      (r) => r.processingStatus === 'PROCESSING' || r.processingStatus === 'UPLOADED'
    );
    if (!hasProcessing) return;

    const timer = window.setTimeout(() => {
      void loadManagedReports();
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [managedReports]);

  // Patient Lookup inside Upload Modal
  useEffect(() => {
    if (!showUploadModal) return;
    if (!patientQuery.trim() && !showUploadBrowse) {
      setPatientMatches([]);
      return;
    }
    const timer = window.setTimeout(() => {
      laboratoryApi
        .lookupPatients(patientQuery)
        .then((matches) => {
          setPatientMatches(matches);
          const trimmed = patientQuery.trim().toUpperCase();
          if (trimmed) {
            const exactUidMatch = matches.find((m) => m.patientUid.toUpperCase() === trimmed);
            if (exactUidMatch) {
              setSelectedPatient(exactUidMatch);
              setShowUploadBrowse(false);
            }
          }
        })
        .catch(() => setPatientMatches([]));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [showUploadModal, patientQuery, showUploadBrowse]);

  // Patient Lookup inside Requisition Modal (registered patients only)
  useEffect(() => {
    if (!showOrderModal || orderSelectedPatient) return;
    const query = orderForm.patientQuery.trim();
    if (!query && !showOrderBrowse) {
      setOrderPatientMatches([]);
      setOrderLookupDone(false);
      setOrderLookupLoading(false);
      return;
    }
    setOrderLookupLoading(true);
    const timer = window.setTimeout(() => {
      laboratoryApi
        .lookupPatients(query)
        .then((matches) => {
          setOrderPatientMatches(matches);
          setOrderLookupDone(true);
        })
        .catch(() => {
          setOrderPatientMatches([]);
          setOrderLookupDone(true);
        })
        .finally(() => setOrderLookupLoading(false));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [showOrderModal, orderSelectedPatient, orderForm.patientQuery, showOrderBrowse]);

  const openOrderModal = () => {
    setOrderError('');
    setOrderSelectedPatient(null);
    setOrderPatientMatches([]);
    setOrderLookupDone(false);
    setShowOrderBrowse(false);
    setOrderForm({
      patientQuery: '',
      doctorId: doctors[0]?.id ? String(doctors[0].id) : '',
      doctorName: doctors[0] ? `Dr. ${doctors[0].firstName} ${doctors[0].lastName}` : '',
      testId: tests[0]?.id || 1,
      notes: '',
    });
    setShowOrderModal(true);
  };

  // Clean up object URL on close or switch
  useEffect(() => {
    return () => {
      if (previewBlobUrl) URL.revokeObjectURL(previewBlobUrl);
    };
  }, [previewBlobUrl]);

  const openUploadModal = (prefill?: {
    patientIdOrMrn?: string;
    patientName?: string;
    testName?: string;
    testCategory?: string;
    orderNumber?: string;
  }) => {
    setModalError('');
    setSelectedFile(null);
    setSelectedPatient(null);
    setShowUploadBrowse(false);
    setPatientQuery(prefill?.patientIdOrMrn || '');
    setUploadForm({
      patientIdOrMrn: prefill?.patientIdOrMrn || '',
      testName: prefill?.testName || tests[0]?.testName || '',
      testCategory: prefill?.testCategory || tests[0]?.category || 'Hematology',
      reportDate: new Date().toISOString().slice(0, 10),
      notes: '',
      orderNumber: prefill?.orderNumber || '',
    });
    setShowUploadModal(true);
  };

  const handleManagedUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadingManaged) return;
    setModalError('');

    const targetPatient = selectedPatient?.patientUid || uploadForm.patientIdOrMrn.trim();
    if (!targetPatient) {
      setModalError('Please select or enter a valid Patient ID / MRN.');
      return;
    }
    if (!uploadForm.testName.trim() || !uploadForm.testCategory.trim()) {
      setModalError('Laboratory test name and category are required.');
      return;
    }
    if (!selectedFile) {
      setModalError('Please select a PDF, JPG, JPEG, or PNG report file.');
      return;
    }

    const ext = selectedFile.name.split('.').pop()?.toLowerCase();
    if (!ext || !['pdf', 'jpg', 'jpeg', 'png', 'pmg'].includes(ext)) {
      setModalError('Unsupported file format. Accepted formats: PDF, JPG, JPEG, PNG.');
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setModalError('Report file must be 10 MB or smaller.');
      return;
    }

    setUploadingManaged(true);
    try {
      const created = await laboratoryApi.uploadManagedReport({
        patientIdOrMrn: targetPatient,
        testName: uploadForm.testName.trim(),
        testCategory: uploadForm.testCategory.trim(),
        reportDate: uploadForm.reportDate,
        notes: uploadForm.notes.trim() || undefined,
        orderNumber: uploadForm.orderNumber.trim() || undefined,
        file: selectedFile,
      });
      setShowUploadModal(false);
      setUploadSuccessMsg(
        `Report ${created.reportUid} uploaded for ${created.patient?.name || targetPatient}. Text extraction and AI analysis are now processing.`
      );
      setSubTab('orders');
      await loadManagedReports();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Unable to upload laboratory report.');
    } finally {
      setUploadingManaged(false);
    }
  };

  const openReportDetail = async (report: ManagedLabReport) => {
    setReviewFeedback(null);
    setReviewComments('');
    if (previewBlobUrl) {
      URL.revokeObjectURL(previewBlobUrl);
      setPreviewBlobUrl(null);
    }
    setActiveReport(report);
    setEditableParams(report.parameters.map((p) => ({ ...p })));
    setEditableExtractedText(report.extractedText || '');

    try {
      const fresh = await laboratoryApi.getManagedReport(report.reportUid);
      setActiveReport(fresh);
      setEditableParams(fresh.parameters.map((p) => ({ ...p })));
      setEditableExtractedText(fresh.extractedText || '');
    } catch {
      // keep existing
    }

    setPreviewLoading(true);
    try {
      const blob = await laboratoryApi.fetchManagedReportFile(report.reportUid, false);
      const url = URL.createObjectURL(blob);
      setPreviewBlobUrl(url);
    } catch {
      setPreviewBlobUrl(null);
    } finally {
      setPreviewLoading(false);
    }
  };

  const syncActiveReport = (updated: ManagedLabReport) => {
    setActiveReport(updated);
    setEditableParams(updated.parameters.map((p) => ({ ...p })));
    setEditableExtractedText(updated.extractedText || '');
    setManagedReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const handleDownloadManaged = async (report: ManagedLabReport) => {
    try {
      const blob = await laboratoryApi.fetchManagedReportFile(report.reportUid, true);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = report.fileName || `${report.reportUid}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setReportsError(err instanceof Error ? err.message : 'Unable to download report file.');
    }
  };

  const handleSaveParameters = async () => {
    if (!activeReport) return;
    setActionBusy('save-params');
    setReviewFeedback(null);
    try {
      const updated = await laboratoryApi.updateReportParameters(
        activeReport.reportUid,
        editableParams,
        editableExtractedText
      );
      syncActiveReport(updated);
      setReviewFeedback({ type: 'success', text: 'Extracted parameters updated and logged in audit trail.' });
    } catch (err) {
      setReviewFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save parameter edits.',
      });
    } finally {
      setActionBusy(null);
    }
  };

  const handleRetryAction = async (
    report: ManagedLabReport,
    mode: 'extract' | 'analyze' | 'retry'
  ) => {
    setActionBusy(mode);
    setReviewFeedback(null);
    try {
      const updated =
        mode === 'extract'
          ? await laboratoryApi.runReportExtraction(report.reportUid)
          : mode === 'analyze'
            ? await laboratoryApi.runReportAnalysis(report.reportUid)
            : await laboratoryApi.retryReportProcessing(report.reportUid);

      if (activeReport?.id === updated.id) {
        syncActiveReport(updated);
      } else {
        setManagedReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      }
      setReviewFeedback({ type: 'success', text: `Processing updated (${updated.processingStatus}).` });
      void loadManagedReports();
    } catch (err) {
      setReviewFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Processing failed. You can edit values manually or retry later.',
      });
      void loadManagedReports();
    } finally {
      setActionBusy(null);
    }
  };

  const handleReviewDecision = async (decision: 'approve' | 'reject' | 'publish') => {
    if (!activeReport) return;
    if (decision === 'reject' && !reviewComments.trim()) {
      setReviewFeedback({ type: 'error', text: 'Please enter professional comments explaining why the report is rejected.' });
      return;
    }

    setActionBusy(decision);
    setReviewFeedback(null);
    try {
      const updated =
        decision === 'approve'
          ? await laboratoryApi.approveReport(activeReport.reportUid, reviewComments)
          : decision === 'reject'
            ? await laboratoryApi.rejectReport(activeReport.reportUid, reviewComments)
            : await laboratoryApi.publishReport(activeReport.reportUid, reviewComments);
      syncActiveReport(updated);
      setReviewComments('');
      setReviewFeedback({
        type: 'success',
        text:
          decision === 'approve'
            ? 'Report approved. You may now publish it to the Patient Portal.'
            : decision === 'reject'
              ? 'Report marked as Rejected and kept hidden from the Patient Portal.'
              : 'Report published! The patient can now view it in the Patient Portal.',
      });
    } catch (err) {
      setReviewFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : `Unable to ${decision} report.`,
      });
    } finally {
      setActionBusy(null);
    }
  };

  // Legacy handlers preserved
  const handleTestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatalogError('');
    setSavingTest(true);
    try {
      await onAddTest({
        testName: testForm.testName.trim(),
        category: testForm.category.trim(),
        price: Number(testForm.price),
        normalRange: testForm.normalRange.trim() || undefined,
        isActive: true,
      });
      setTestForm({ testName: '', category: '', price: '', normalRange: '' });
      setShowTestModal(false);
    } catch (error) {
      setCatalogError(error instanceof Error ? error.message : 'Unable to add the test.');
    } finally {
      setSavingTest(false);
    }
  };

  const handleTestDelete = async (test: LabTest) => {
    if (!window.confirm(`Remove ${test.testName} from the test catalog? Existing orders will be kept.`)) {
      return;
    }

    setCatalogError('');
    setDeletingTestId(test.id);
    try {
      await onDeleteTest(test.id);
    } catch (error) {
      setCatalogError(error instanceof Error ? error.message : 'Unable to remove the test.');
    } finally {
      setDeletingTestId(null);
    }
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingOrder) return;
    setOrderError('');

    const selectedTestId = tests.some((x) => x.id === Number(orderForm.testId))
      ? Number(orderForm.testId)
      : tests[0]?.id;
    const t = tests.find((x) => x.id === selectedTestId);
    if (!t) {
      setOrderError('Add an active test to the catalog before submitting a requisition.');
      return;
    }

    if (!orderSelectedPatient) {
      setOrderError(
        'Please search and select a registered hospital patient. New walk-in patients must be registered first in Patients Management.'
      );
      return;
    }

    setSubmittingOrder(true);
    try {
      await onOrderTest({
        patientId: orderSelectedPatient.id,
        patientUid: orderSelectedPatient.patientUid,
        patientName: `${orderSelectedPatient.firstName} ${orderSelectedPatient.lastName}`.trim(),
        doctorId: orderForm.doctorId ? Number(orderForm.doctorId) : undefined,
        doctorName: orderForm.doctorName.trim() || undefined,
        testId: selectedTestId,
        notes: orderForm.notes.trim() || undefined,
      });
      setShowOrderModal(false);
    } catch (error) {
      setOrderError(error instanceof Error ? error.message : 'Unable to create diagnostic test requisition.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleOrderDownload = async (order: LabOrder) => {
    setUploadError('');
    setDownloadingOrderId(order.id);
    try {
      const report = await onDownloadReport(order.orderNumber);
      const url = URL.createObjectURL(report);
      const link = document.createElement('a');
      link.href = url;
      link.download = order.reportFileName || `lab-report-${order.orderNumber}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Unable to download the report.');
    } finally {
      setDownloadingOrderId(null);
    }
  };

  const unreadNotifCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FlaskConical size={22} color="var(--brand-teal)" />
            Pathology &amp; Diagnostic Laboratory
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            AI-assisted report extraction &amp; analysis, clinician review, test requisitions, and catalog
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setShowNotifications((p) => !p)}
            style={{ position: 'relative', padding: '8px 12px' }}
          >
            <Bell size={15} />
            Alerts
            {unreadNotifCount > 0 && (
              <span
                style={{
                  background: 'var(--brand-orange)',
                  color: '#fff',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '10px',
                  padding: '1px 6px',
                  fontWeight: 700,
                }}
              >
                {unreadNotifCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => openUploadModal()}
            className="btn btn-primary"
            style={{ padding: '8px 16px', fontSize: '13px' }}
          >
            <Upload size={15} /> Upload Report
          </button>

          <button
            type="button"
            onClick={() => {
              setCatalogError('');
              if (subTab === 'catalog') setShowTestModal(true);
              else openOrderModal();
            }}
            className="btn btn-outline"
            style={{ padding: '8px 14px', fontSize: '13px' }}
          >
            <Plus size={15} /> {subTab === 'catalog' ? 'Add Test' : 'Requisition Lab Test'}
          </button>
        </div>
      </div>

      {/* Staff Notifications Panel */}
      {showNotifications && (
        <div className="card" style={{ padding: '16px', border: '1px solid var(--brand-teal-light)', background: 'var(--brand-teal-xlight)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <strong style={{ fontSize: '13.5px', color: 'var(--brand-teal-dark)' }}>
              Laboratory Workflow Notifications ({notifications.length})
            </strong>
            <button
              type="button"
              onClick={() => setShowNotifications(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-500)' }}
            >
              <X size={16} />
            </button>
          </div>
          {notifications.length === 0 ? (
            <p style={{ fontSize: '12.5px', color: 'var(--gray-600)' }}>No laboratory alerts yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    background: '#fff',
                    borderRadius: 'var(--radius-sm)',
                    padding: '10px 12px',
                    border: '1px solid var(--gray-200)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '10px',
                    opacity: n.isRead ? 0.72 : 1,
                  }}
                >
                  <div style={{ fontSize: '12.5px' }}>
                    <div style={{ fontWeight: 700, color: 'var(--gray-900)' }}>{n.title}</div>
                    <div style={{ color: 'var(--gray-600)' }}>{n.message}</div>
                    <div style={{ fontSize: '11px', color: 'var(--gray-400)', marginTop: '2px' }}>
                      {new Date(n.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexShrink: 0 }}>
                    {n.resourceId && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          const found = managedReports.find((r) => r.reportUid === n.resourceId);
                          if (found) void openReportDetail(found);
                        }}
                      >
                        Inspect
                      </button>
                    )}
                    {!n.isRead && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ background: 'var(--gray-100)', color: 'var(--gray-700)' }}
                        onClick={async () => {
                          await laboratoryApi.markNotificationRead(n.id).catch(() => {});
                          setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
                        }}
                      >
                        Mark Read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {uploadSuccessMsg && (
        <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle size={16} />
            <span>{uploadSuccessMsg}</span>
          </div>
          <button type="button" onClick={() => setUploadSuccessMsg('')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={15} />
          </button>
        </div>
      )}

      {/* Sub-tabs (Preserving original 2-tab layout) */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setSubTab('orders')}
          className={subTab === 'orders' ? 'btn btn-primary' : 'btn btn-outline'}
          style={{ padding: '8px 18px', fontSize: '13px' }}
        >
          Diagnostic Test Orders ({orders.length + managedReports.filter((r) => !r.orderNumber || !orders.some((o) => o.orderNumber === r.orderNumber)).length})
        </button>
        <button
          onClick={() => setSubTab('catalog')}
          className={subTab === 'catalog' ? 'btn btn-primary' : 'btn btn-outline'}
          style={{ padding: '8px 18px', fontSize: '13px' }}
        >
          Test Catalog ({tests.length})
        </button>
      </div>

      {/* TAB 1: ORIGINAL 7-COLUMN DIAGNOSTIC TEST ORDERS & REPORTS TABLE */}
      {subTab === 'orders' && (() => {
        const orderReportMap = new Map<string, ManagedLabReport>();
        managedReports.forEach((r) => {
          if (r.orderNumber) orderReportMap.set(r.orderNumber, r);
        });
        const standaloneReports = managedReports.filter(
          (r) => !r.orderNumber || !orders.some((o) => o.orderNumber === r.orderNumber)
        );
        const totalRows = orders.length + standaloneReports.length;

        return (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginTop: '-8px' }}>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--gray-500)' }}>
                Accepted formats: .jpg, .png (.pmg also accepted), and .pdf. Maximum file size: 10 MB.
              </p>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => void loadManagedReports()} disabled={reportsLoading}>
                <RefreshCw size={12} /> {reportsLoading ? 'Refreshing...' : 'Refresh Reports'}
              </button>
            </div>

            {reportsError && (
              <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={16} /> <span>{reportsError}</span>
              </div>
            )}

            <div className="card" style={{ border: '1px solid var(--gray-200)', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
                      {['Order #', 'Patient Name & UID', 'Prescribed Test', 'Category', 'Status', 'Findings / Report', 'Upload Report'].map((h) => (
                        <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--gray-600)', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {uploadError && (
                      <tr>
                        <td colSpan={7} style={{ padding: '8px 16px' }}>
                          <div className="alert alert-danger" role="alert" style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                            <AlertCircle size={16} />
                            <span>{uploadError}</span>
                          </div>
                        </td>
                      </tr>
                    )}

                    {/* Standalone AI-Uploaded Reports (not tied to an order row) */}
                    {totalRows === 0 && (
                      <tr>
                        <td colSpan={7} style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--gray-500)' }}>
                          No diagnostic test requisitions or uploaded laboratory reports yet. Click <strong>Requisition Lab Test</strong> or <strong>Upload Report</strong> to get started.
                        </td>
                      </tr>
                    )}
                    {standaloneReports.map((r, idx) => {
                      const pStyle = PROCESSING_BADGE[r.processingStatus] ?? PROCESSING_BADGE.UPLOADED;
                      const rStyle = REVIEW_BADGE[r.reviewStatus] ?? REVIEW_BADGE.PENDING_REVIEW;
                      return (
                        <tr key={`standalone-${r.id}`} style={{ borderBottom: idx < totalRows - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                          <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 600, color: 'var(--brand-teal)', whiteSpace: 'nowrap' }}>
                            {r.reportUid}
                            {r.reportDate && (
                              <div style={{ fontSize: '10.5px', color: 'var(--gray-400)', fontFamily: 'var(--font-sans)', fontWeight: 400 }}>
                                {new Date(r.reportDate).toLocaleDateString()}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <strong style={{ color: 'var(--gray-900)' }}>{r.patient?.name || 'Patient'}</strong>
                            <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>{r.patient?.patientUid || '—'}</div>
                          </td>
                          <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--gray-800)' }}>
                            {r.testName || r.fileName}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span className="badge badge-teal" style={{ fontSize: '11px' }}>{r.testCategory || 'General'}</span>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                              <span style={{ padding: '3px 8px', borderRadius: 'var(--radius-full)', fontSize: '11px', fontWeight: 600, background: pStyle.bg, color: pStyle.color }}>
                                Analysis: {pStyle.label}
                              </span>
                              <span style={{ padding: '2px 8px', borderRadius: 'var(--radius-full)', fontSize: '10.5px', fontWeight: 600, background: rStyle.bg, color: rStyle.color }}>
                                {r.reviewStatus === 'PUBLISHED' ? 'Portal: Published' : `Review: ${rStyle.label}`}
                              </span>
                            </div>
                          </td>
                          <td style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--gray-600)', maxWidth: '280px' }}>
                            {r.analysis?.reportSummary ? (
                              <div style={{ marginBottom: '6px' }}>{r.analysis.reportSummary}</div>
                            ) : r.processingStatus === 'EXTRACTION_FAILED' ? (
                              <div style={{ color: 'var(--danger)', marginBottom: '6px' }}>{r.extractionError || 'Extraction failed'}</div>
                            ) : r.analysis?.errorMessage ? (
                              <div style={{ color: 'var(--danger)', marginBottom: '6px' }}>{r.analysis.errorMessage}</div>
                            ) : (
                              <div style={{ color: 'var(--gray-400)', marginBottom: '6px' }}>Pending AI Summary</div>
                            )}
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              <button type="button" className="btn btn-outline btn-sm" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => void openReportDetail(r)}>
                                <Eye size={12} /> Review &amp; AI
                              </button>
                              {(r.processingStatus === 'EXTRACTION_FAILED' || r.processingStatus === 'ANALYSIS_FAILED') && (
                                <button type="button" className="btn btn-sm" style={{ padding: '4px 8px', fontSize: '11px', background: 'var(--warning-light)', color: 'var(--warning)' }} onClick={() => void handleRetryAction(r, 'retry')}>
                                  <RefreshCw size={11} /> Retry
                                </button>
                              )}
                            </div>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '5px' }}>
                              <button
                                type="button"
                                onClick={() => openUploadModal({ patientIdOrMrn: r.patient?.patientUid, testName: r.testName || undefined, testCategory: r.testCategory || undefined })}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 9px', fontSize: '11.5px', background: 'var(--brand-teal-light)', color: 'var(--brand-teal)', border: '1px solid var(--brand-teal)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}
                              >
                                <Upload size={13} /> Upload Report
                              </button>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', maxWidth: '150px' }}>
                                <span title={r.fileName} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '10.5px', color: 'var(--gray-500)' }}>
                                  {r.fileName}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => void handleDownloadManaged(r)}
                                  aria-label={`Download report ${r.reportUid}`}
                                  title="Download report"
                                  style={{ display: 'flex', padding: '2px', border: 'none', background: 'transparent', color: 'var(--brand-teal)', cursor: 'pointer' }}
                                >
                                  <Download size={13} />
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {/* Diagnostic Test Orders */}
                    {orders.map((o, idx) => {
                      const linkedReport = orderReportMap.get(o.orderNumber);
                      const pStyle = linkedReport ? (PROCESSING_BADGE[linkedReport.processingStatus] ?? PROCESSING_BADGE.UPLOADED) : null;
                      const rStyle = linkedReport ? (REVIEW_BADGE[linkedReport.reviewStatus] ?? REVIEW_BADGE.PENDING_REVIEW) : null;
                      const orderStatus =
                        linkedReport?.reviewStatus === 'PUBLISHED' && o.status !== 'CANCELLED'
                          ? 'COMPLETED'
                          : o.status;
                      const rowIndex = standaloneReports.length + idx;
                      return (
                        <tr key={o.id} style={{ borderBottom: rowIndex < totalRows - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                          <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 600, color: 'var(--brand-teal)' }}>
                            {o.orderNumber}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <strong style={{ color: 'var(--gray-900)' }}>{o.patientName}</strong>
                            <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>{o.patientUid}</div>
                          </td>
                          <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--gray-800)' }}>
                            {o.testName}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span className="badge badge-teal" style={{ fontSize: '11px' }}>{o.category}</span>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'flex-start' }}>
                              <span
                                title="Lab order status"
                                style={{
                                  padding: '3px 8px',
                                  borderRadius: 'var(--radius-full)',
                                  fontSize: '11px',
                                  fontWeight: 600,
                                  background: orderStatus === 'COMPLETED'
                                    ? 'var(--success-light)'
                                    : orderStatus === 'CANCELLED'
                                      ? 'var(--danger-light)'
                                      : 'var(--warning-light)',
                                  color: orderStatus === 'COMPLETED'
                                    ? 'var(--success)'
                                    : orderStatus === 'CANCELLED'
                                      ? 'var(--danger)'
                                      : 'var(--warning)',
                                }}
                              >
                                Order: {orderStatus.charAt(0) + orderStatus.slice(1).toLowerCase()}
                              </span>
                              {linkedReport && pStyle && rStyle && (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                  <span
                                    title="Report analysis status"
                                    style={{ padding: '2px 7px', borderRadius: 'var(--radius-full)', fontSize: '10.5px', fontWeight: 600, background: pStyle.bg, color: pStyle.color }}
                                  >
                                    Analysis: {pStyle.label}
                                  </span>
                                  <span
                                    title="Clinician review and patient portal publication status"
                                    style={{ padding: '2px 7px', borderRadius: 'var(--radius-full)', fontSize: '10.5px', fontWeight: 600, background: rStyle.bg, color: rStyle.color }}
                                  >
                                    {linkedReport.reviewStatus === 'PUBLISHED' ? 'Portal: Published' : `Review: ${rStyle.label}`}
                                  </span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--gray-600)', maxWidth: '280px' }}>
                            {o.result && (
                              <div style={{ marginBottom: linkedReport ? '6px' : 0 }}>
                                <strong style={{ color: o.result.isAbnormal ? 'var(--danger)' : 'var(--success)' }}>
                                  {o.result.isAbnormal ? '⚠️ Abnormal' : '✓ Normal'}
                                </strong>
                                <div style={{ fontSize: '11px', color: 'var(--gray-500)' }}>{o.result.resultValue}</div>
                              </div>
                            )}
                            {linkedReport ? (
                              <div>
                                {linkedReport.analysis?.reportSummary ? (
                                  <div style={{ marginBottom: '6px' }}>{linkedReport.analysis.reportSummary}</div>
                                ) : linkedReport.processingStatus === 'EXTRACTION_FAILED' ? (
                                  <div style={{ color: 'var(--danger)', marginBottom: '6px' }}>{linkedReport.extractionError || 'Extraction failed'}</div>
                                ) : linkedReport.analysis?.errorMessage ? (
                                  <div style={{ color: 'var(--danger)', marginBottom: '6px' }}>{linkedReport.analysis.errorMessage}</div>
                                ) : null}
                                <button type="button" className="btn btn-outline btn-sm" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => void openReportDetail(linkedReport)}>
                                  <Eye size={12} /> Review &amp; AI
                                </button>
                              </div>
                            ) : !o.result ? (
                              <span style={{ color: 'var(--gray-400)' }}>Pending Analysis</span>
                            ) : null}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '5px' }}>
                              <button
                                type="button"
                                onClick={() =>
                                  openUploadModal({
                                    patientIdOrMrn: o.patientUid,
                                    patientName: o.patientName,
                                    testName: o.testName,
                                    testCategory: o.category,
                                    orderNumber: o.orderNumber,
                                  })
                                }
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 9px', fontSize: '11.5px', background: 'var(--brand-teal-light)', color: 'var(--brand-teal)', border: '1px solid var(--brand-teal)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}
                              >
                                <Upload size={13} />
                                {linkedReport || o.reportFileName ? 'Replace Report' : 'Upload Report'}
                              </button>
                              {(linkedReport?.fileName || o.reportFileName) && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', maxWidth: '150px' }}>
                                  <span title={linkedReport?.fileName || o.reportFileName || ''} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '10.5px', color: 'var(--gray-500)' }}>
                                    {linkedReport?.fileName || o.reportFileName}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      linkedReport ? void handleDownloadManaged(linkedReport) : void handleOrderDownload(o)
                                    }
                                    disabled={downloadingOrderId !== null}
                                    aria-label={`Download report for ${o.orderNumber}`}
                                    title="Download report"
                                    style={{ display: 'flex', padding: '2px', border: 'none', background: 'transparent', color: 'var(--brand-teal)', cursor: 'pointer' }}
                                  >
                                    <Download size={13} />
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        );
      })()}

      {/* TAB 3: TEST CATALOG */}
      {subTab === 'catalog' && (
        <>
          {catalogError && !showTestModal && (
            <div className="alert alert-danger" role="alert" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={16} />
              <span>{catalogError}</span>
            </div>
          )}
          {tests.length === 0 ? (
            <div className="card" style={{ padding: '28px', textAlign: 'center', color: 'var(--gray-500)' }}>
              No tests in the catalog yet. Add a test to get started.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
              {tests.map((t) => (
                <div key={t.id} className="card" style={{ padding: '20px', border: '1px solid var(--gray-200)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                  <div>
                    <span style={{ fontFamily: 'monospace', fontSize: '11px', color: 'var(--gray-400)' }}>{t.testCode}</span>
                    <h4 style={{ margin: '4px 0 2px', color: 'var(--gray-900)' }}>{t.testName}</h4>
                    <span className="badge badge-teal" style={{ fontSize: '11px' }}>{t.category}</span>
                    <p style={{ margin: '10px 0 0', fontSize: '12px', color: 'var(--gray-500)' }}>
                      Normal Range: {t.normalRange || 'Standard pathology baseline'}
                    </p>
                  </div>
                  <div style={{ paddingTop: '10px', borderTop: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--gray-500)' }}>TAT: ~{t.turnaroundHours} hrs</span>
                    <strong style={{ fontSize: '14px', color: 'var(--gray-900)', marginLeft: 'auto' }}>₹{t.price}</strong>
                    <button
                      type="button"
                      onClick={() => void handleTestDelete(t)}
                      disabled={deletingTestId !== null}
                      aria-label={`Delete ${t.testName}`}
                      title="Delete Test"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 8px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--danger)',
                        background: '#fff',
                        color: 'var(--danger)',
                        cursor: deletingTestId !== null ? 'not-allowed' : 'pointer',
                        opacity: deletingTestId !== null ? 0.6 : 1,
                        fontSize: '11px',
                      }}
                    >
                      <Trash2 size={13} />
                      {deletingTestId === t.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* MODAL: UPLOAD LABORATORY REPORT FOR AI PROCESSING */}
      {showUploadModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div className="card" style={{ width: '640px', maxWidth: '100%', maxHeight: '92vh', overflowY: 'auto', padding: '28px 32px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Upload size={18} color="var(--brand-teal)" /> Upload Patient Laboratory Report
                </h4>
                <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--gray-500)' }}>
                  Attach a PDF or image report to extract parameters and generate an AI clinical draft.
                </p>
              </div>
              <button type="button" onClick={() => setShowUploadModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-500)' }}>
                <X size={18} />
              </button>
            </div>

            {modalError && (
              <div className="alert alert-danger" role="alert" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <AlertCircle size={16} /> <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleManagedUploadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ margin: 0 }}>Search Patient by MRN or Name *</label>
                  {!selectedPatient && (
                    <button
                      type="button"
                      onClick={() => setShowUploadBrowse((v) => !v)}
                      style={{ background: 'none', border: 'none', color: 'var(--brand-teal)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                    >
                      {showUploadBrowse ? 'Hide Patient List' : 'Browse Existing Patients'}
                    </button>
                  )}
                </div>
                <input
                  className="input"
                  placeholder="Type PAT-000001 or patient name..."
                  value={patientQuery}
                  onChange={(e) => {
                    setPatientQuery(e.target.value);
                    setUploadForm((prev) => ({ ...prev, patientIdOrMrn: e.target.value }));
                    setSelectedPatient(null);
                  }}
                />
                {!selectedPatient && (patientQuery.trim().length > 0 || showUploadBrowse) && patientMatches.length > 0 && (
                  <div style={{ marginTop: '8px', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-sm)', maxHeight: '170px', overflowY: 'auto', background: 'var(--gray-50)' }}>
                    {patientMatches.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSelectedPatient(p);
                          setPatientQuery(p.patientUid);
                          setShowUploadBrowse(false);
                          setUploadForm((prev) => ({ ...prev, patientIdOrMrn: p.patientUid }));
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '10px 12px',
                          border: 'none',
                          borderBottom: '1px solid var(--gray-200)',
                          background: 'transparent',
                          cursor: 'pointer',
                          fontSize: '12.5px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '10px',
                        }}
                      >
                        <div>
                          <strong>{p.firstName} {p.lastName}</strong>
                          {(p.phone || p.email) && (
                            <div style={{ fontSize: '11.5px', color: 'var(--gray-500)', marginTop: '2px' }}>
                              {[p.phone, p.email].filter(Boolean).join(' · ')}
                            </div>
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                          {p.isRegistered && (
                            <span style={{ fontSize: '10.5px', padding: '2px 7px', borderRadius: 'var(--radius-full)', background: 'var(--success-light)', color: 'var(--success)', fontWeight: 600 }}>
                              Registered
                            </span>
                          )}
                          <span style={{ fontFamily: 'monospace', color: 'var(--brand-teal)', fontWeight: 600 }}>{p.patientUid}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {selectedPatient && (
                <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--brand-teal-xlight)', border: '1px solid var(--brand-teal-light)', fontSize: '12.5px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                  <div>
                    <strong>Selected Patient:</strong> {selectedPatient.firstName} {selectedPatient.lastName} ({selectedPatient.patientUid}) · {selectedPatient.gender}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPatient(null);
                      setPatientQuery('');
                      setUploadForm((prev) => ({ ...prev, patientIdOrMrn: '' }));
                    }}
                    style={{ background: 'none', border: 'none', color: 'var(--brand-teal)', fontSize: '12px', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
                  >
                    Change
                  </button>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Laboratory Test Name *</label>
                  <input
                    className="input"
                    required
                    placeholder="e.g. Complete Blood Count (CBC)"
                    value={uploadForm.testName}
                    onChange={(e) => setUploadForm({ ...uploadForm, testName: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Test Category *</label>
                  <input
                    className="input"
                    required
                    placeholder="e.g. Hematology, Biochemistry"
                    value={uploadForm.testCategory}
                    onChange={(e) => setUploadForm({ ...uploadForm, testCategory: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Test Date *</label>
                  <input
                    type="date"
                    className="input"
                    required
                    value={uploadForm.reportDate}
                    onChange={(e) => setUploadForm({ ...uploadForm, reportDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Report File (PDF, JPG, PNG) *</label>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.pmg"
                    className="input"
                    required
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Additional Notes (optional)</label>
                <textarea
                  className="input"
                  rows={2}
                  placeholder="Optional technician or specimen context..."
                  value={uploadForm.notes}
                  onChange={(e) => setUploadForm({ ...uploadForm, notes: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setShowUploadModal(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={uploadingManaged} className="btn btn-primary">
                  <Upload size={15} /> {uploadingManaged ? 'Uploading & Queuing...' : 'Upload & Process Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: SIDE-BY-SIDE REPORT REVIEW & APPROVAL WORKFLOW */}
      {activeReport && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1150, padding: '16px' }}>
          <div className="card" style={{ width: '1160px', maxWidth: '100%', maxHeight: '94vh', overflowY: 'auto', padding: '24px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', borderBottom: '1px solid var(--gray-200)', paddingBottom: '14px', marginBottom: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h4 style={{ margin: 0 }}>{activeReport.testName || activeReport.fileName}</h4>
                  <span style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--brand-teal)', fontWeight: 700 }}>
                    {activeReport.reportUid}
                  </span>
                  <span
                    className="badge"
                    title="Report analysis status"
                    style={{
                      background: PROCESSING_BADGE[activeReport.processingStatus]?.bg || 'var(--info-light)',
                      color: PROCESSING_BADGE[activeReport.processingStatus]?.color || 'var(--info)',
                    }}
                  >
                    Analysis: {PROCESSING_BADGE[activeReport.processingStatus]?.label || activeReport.processingStatus}
                  </span>
                  <span
                    className="badge"
                    title="Clinician review and patient portal publication status"
                    style={{
                      background: REVIEW_BADGE[activeReport.reviewStatus]?.bg || 'var(--warning-light)',
                      color: REVIEW_BADGE[activeReport.reviewStatus]?.color || 'var(--warning)',
                    }}
                  >
                    {activeReport.reviewStatus === 'PUBLISHED'
                      ? 'Portal: Published'
                      : `Review: ${REVIEW_BADGE[activeReport.reviewStatus]?.label || activeReport.reviewStatus}`}
                  </span>
                </div>
                <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--gray-500)' }}>
                  Patient: <strong>{activeReport.patient?.name || 'N/A'}</strong> ({activeReport.patient?.patientUid || '—'}) · Category: {activeReport.testCategory || 'General'} · Method: {activeReport.extractionMethod || 'Pending'}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    const paramRows = editableParams.length
                      ? editableParams
                          .map(
                            (p) => `<tr>
                              <td><strong>${escapeHtml(p.parameterName)}</strong></td>
                              <td><strong>${escapeHtml(p.measuredValue)}</strong> ${escapeHtml(p.unit || '')}</td>
                              <td>${escapeHtml(p.referenceRange || '—')}</td>
                              <td>${escapeHtml(p.status)}</td>
                            </tr>`
                          )
                          .join('')
                      : '<tr><td colspan="4" class="ctr">No structured parameters extracted.</td></tr>';
                    printShivLetterhead({
                      title: `Lab Report - ${activeReport.reportUid}`,
                      refNo: `SH/LAB/${(activeReport.reportDate || '').slice(0, 4) || new Date().getFullYear()}/${activeReport.reportUid}`,
                      date: activeReport.reportDate || activeReport.uploadedAt,
                      documentTitle: `LABORATORY REPORT — ${activeReport.testName || activeReport.fileName}`,
                      bodyHtml: `
                        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:10px;padding:8px 10px;background:rgba(255,255,255,0.85);border:1px solid #BFDBFE;border-radius:6px;">
                          <div>Patient: <strong>${escapeHtml(activeReport.patient?.name || 'N/A')}</strong> (${escapeHtml(activeReport.patient?.patientUid || '—')})</div>
                          <div style="text-align:right;">Category: <strong>${escapeHtml(activeReport.testCategory || 'General')}</strong> · Status: <strong>${escapeHtml(activeReport.reviewStatus)}</strong></div>
                        </div>
                        <table>
                          <thead><tr><th>Parameter</th><th>Measured Value</th><th>Reference Range</th><th>Status</th></tr></thead>
                          <tbody>${paramRows}</tbody>
                        </table>
                        ${activeReport.analysis?.reportSummary ? `<div style="margin-top:10px;padding:8px 10px;background:rgba(255,255,255,0.85);border:1px solid #BFDBFE;border-radius:6px;font-size:12px;"><strong>Clinical Summary:</strong> ${escapeHtml(activeReport.analysis.reportSummary)}</div>` : ''}
                      `,
                    });
                  }}
                >
                  <Printer size={14} /> Print Official Report
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => void handleDownloadManaged(activeReport)}>
                  <Download size={14} /> Download Original
                </button>
                <button type="button" onClick={() => setActiveReport(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-500)' }}>
                  <X size={20} />
                </button>
              </div>
            </div>

            {reviewFeedback && (
              <div
                className={`alert ${reviewFeedback.type === 'success' ? 'alert-success' : 'alert-danger'}`}
                style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                {reviewFeedback.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                <span>{reviewFeedback.text}</span>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 1fr) minmax(380px, 1.2fr)', gap: '20px', alignItems: 'start' }}>
              {/* LEFT: ORIGINAL DOCUMENT PREVIEW & EXTRACTED TEXT */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="card" style={{ border: '1px solid var(--gray-200)', padding: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <strong style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FileText size={15} color="var(--brand-teal)" /> Original Document ({activeReport.fileName})
                    </strong>
                  </div>
                  {previewLoading ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--gray-400)', fontSize: '13px' }}>
                      Loading original report preview...
                    </div>
                  ) : previewBlobUrl ? (
                    activeReport.mimeType === 'application/pdf' ? (
                      <iframe
                        src={previewBlobUrl}
                        title={`Original report ${activeReport.reportUid}`}
                        style={{ width: '100%', height: '380px', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-sm)' }}
                      />
                    ) : (
                      <img
                        src={previewBlobUrl}
                        alt={`Original report ${activeReport.reportUid}`}
                        style={{ width: '100%', maxHeight: '380px', objectFit: 'contain', borderRadius: 'var(--radius-sm)', background: 'var(--gray-50)' }}
                      />
                    )
                  ) : (
                    <p style={{ fontSize: '12.5px', color: 'var(--gray-500)' }}>Preview unavailable; use Download Original above.</p>
                  )}
                </div>

                {/* Extracted Text & Retry Controls */}
                <div className="card" style={{ border: '1px solid var(--gray-200)', padding: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                    <strong style={{ fontSize: '13px' }}>Extracted Text</strong>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        disabled={actionBusy !== null}
                        onClick={() => void handleRetryAction(activeReport, 'extract')}
                      >
                        <RefreshCw size={12} /> {actionBusy === 'extract' ? 'Extracting...' : 'Retry Extraction'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        disabled={actionBusy !== null || !activeReport.extractedText}
                        onClick={() => void handleRetryAction(activeReport, 'analyze')}
                      >
                        <Sparkles size={12} /> {actionBusy === 'analyze' ? 'Analyzing...' : 'Retry AI Analysis'}
                      </button>
                    </div>
                  </div>
                  {activeReport.extractionError && (
                    <div className="alert alert-danger" style={{ fontSize: '12px', marginBottom: '8px' }}>
                      {activeReport.extractionError}
                    </div>
                  )}
                  <textarea
                    className="input"
                    rows={6}
                    value={editableExtractedText}
                    onChange={(e) => setEditableExtractedText(e.target.value)}
                    disabled={activeReport.reviewStatus === 'PUBLISHED'}
                    style={{ fontFamily: 'monospace', fontSize: '11.5px' }}
                    placeholder="Extracted document text will appear here..."
                  />
                </div>
              </div>

              {/* RIGHT: PARAMETERS, AI ANALYSIS & CLINICIAN REVIEW */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Extracted Parameters Editor */}
                <div className="card" style={{ border: '1px solid var(--gray-200)', padding: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                    <strong style={{ fontSize: '13px' }}>Extracted Laboratory Parameters ({editableParams.length})</strong>
                    {activeReport.reviewStatus !== 'PUBLISHED' && (
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() =>
                            setEditableParams((prev) => [
                              ...prev,
                              {
                                parameterName: '',
                                measuredValue: '',
                                unit: '',
                                referenceRange: '',
                                status: 'NORMAL',
                              },
                            ])
                          }
                        >
                          <Plus size={12} /> Add Row
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={actionBusy !== null || editableParams.length === 0}
                          onClick={() => void handleSaveParameters()}
                        >
                          {actionBusy === 'save-params' ? 'Saving...' : 'Save Corrections'}
                        </button>
                      </div>
                    )}
                  </div>

                  {editableParams.length === 0 ? (
                    <p style={{ fontSize: '12.5px', color: 'var(--gray-500)' }}>
                      No structured parameters extracted yet. Click <strong>Add Row</strong> to enter parameters manually or retry extraction.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '240px', overflowY: 'auto' }}>
                      {editableParams.map((p, idx) => {
                        const badge = PARAM_STATUS_BADGE[p.status] || PARAM_STATUS_BADGE.UNKNOWN;
                        return (
                          <div key={p.id ?? `new-${idx}`} style={{ padding: '8px', borderRadius: 'var(--radius-sm)', background: 'var(--gray-50)', border: '1px solid var(--gray-200)' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.8fr 0.7fr 1fr 0.9fr', gap: '6px' }}>
                              <input
                                className="input"
                                style={{ padding: '6px 8px', fontSize: '12px' }}
                                placeholder="Parameter"
                                value={p.parameterName}
                                disabled={activeReport.reviewStatus === 'PUBLISHED'}
                                onChange={(e) => {
                                  const next = [...editableParams];
                                  next[idx] = { ...next[idx], parameterName: e.target.value };
                                  setEditableParams(next);
                                }}
                              />
                              <input
                                className="input"
                                style={{ padding: '6px 8px', fontSize: '12px' }}
                                placeholder="Value"
                                value={p.measuredValue}
                                disabled={activeReport.reviewStatus === 'PUBLISHED'}
                                onChange={(e) => {
                                  const next = [...editableParams];
                                  next[idx] = { ...next[idx], measuredValue: e.target.value };
                                  setEditableParams(next);
                                }}
                              />
                              <input
                                className="input"
                                style={{ padding: '6px 8px', fontSize: '12px' }}
                                placeholder="Unit"
                                value={p.unit || ''}
                                disabled={activeReport.reviewStatus === 'PUBLISHED'}
                                onChange={(e) => {
                                  const next = [...editableParams];
                                  next[idx] = { ...next[idx], unit: e.target.value };
                                  setEditableParams(next);
                                }}
                              />
                              <input
                                className="input"
                                style={{ padding: '6px 8px', fontSize: '12px' }}
                                placeholder="Ref Range"
                                value={p.referenceRange || ''}
                                disabled={activeReport.reviewStatus === 'PUBLISHED'}
                                onChange={(e) => {
                                  const next = [...editableParams];
                                  next[idx] = { ...next[idx], referenceRange: e.target.value };
                                  setEditableParams(next);
                                }}
                              />
                              <select
                                className="input"
                                style={{ padding: '6px 8px', fontSize: '12px', background: badge.bg, color: badge.color, fontWeight: 600 }}
                                value={p.status}
                                disabled={activeReport.reviewStatus === 'PUBLISHED'}
                                onChange={(e) => {
                                  const next = [...editableParams];
                                  next[idx] = { ...next[idx], status: e.target.value as LabParameterStatus };
                                  setEditableParams(next);
                                }}
                              >
                                {['NORMAL', 'LOW', 'HIGH', 'CRITICAL_LOW', 'CRITICAL_HIGH', 'ABNORMAL', 'UNKNOWN'].map((st) => (
                                  <option key={st} value={st}>{st}</option>
                                ))}
                              </select>
                            </div>
                            {p.isManuallyEdited && (
                              <div style={{ fontSize: '11px', color: 'var(--info)', marginTop: '4px' }}>
                                Manually edited (original extracted: {p.originalExtractedValue || 'N/A'})
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* AI-Generated Draft Analysis (Separate from Professional Review) */}
                <div className="card" style={{ border: '1px solid var(--brand-teal-light)', padding: '14px', background: 'var(--brand-teal-xlight)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <strong style={{ fontSize: '13px', color: 'var(--brand-teal-dark)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Sparkles size={15} /> Gemini AI Draft Analysis (Informational Only — Requires Clinician Review)
                    </strong>
                    {activeReport.analysis?.modelVersion && (
                      <span style={{ fontSize: '11px', color: 'var(--gray-500)' }}>{activeReport.analysis.modelVersion}</span>
                    )}
                  </div>

                  {!activeReport.analysis ? (
                    <p style={{ fontSize: '12.5px', color: 'var(--gray-600)' }}>AI analysis has not run yet.</p>
                  ) : activeReport.analysis.analysisStatus === 'FAILED' ? (
                    <div className="alert alert-danger" style={{ fontSize: '12px' }}>
                      {activeReport.analysis.errorMessage || 'AI analysis failed. You may retry AI analysis or review manually.'}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px', color: 'var(--gray-800)' }}>
                      <div>
                        <strong>Admin Summary:</strong> {activeReport.analysis.reportSummary}
                      </div>
                      <div>
                        <strong>Patient-Friendly Explanation:</strong> {activeReport.analysis.overallExplanation}
                      </div>
                      {activeReport.analysis.discrepancies.length > 0 && (
                        <div className="alert alert-warning" style={{ fontSize: '12px', margin: 0 }}>
                          <strong>Discrepancy Warning:</strong>
                          <ul style={{ margin: '4px 0 0 16px' }}>
                            {activeReport.analysis.discrepancies.map((d, i) => <li key={i}>{d}</li>)}
                          </ul>
                        </div>
                      )}
                      {activeReport.analysis.attentionPoints.length > 0 && (
                        <div>
                          <strong>Attention Points:</strong>
                          <ul style={{ margin: '3px 0 0 18px' }}>
                            {activeReport.analysis.attentionPoints.map((pt, i) => <li key={i}>{pt}</li>)}
                          </ul>
                        </div>
                      )}
                      {activeReport.analysis.limitations.length > 0 && (
                        <div style={{ fontSize: '11.5px', color: 'var(--gray-600)' }}>
                          <strong>Limitations:</strong> {activeReport.analysis.limitations.join(' ')}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Professional Review & Publication Controls */}
                <div className="card" style={{ border: '1px solid var(--gray-200)', padding: '14px' }}>
                  <strong style={{ fontSize: '13px', display: 'block', marginBottom: '8px' }}>
                    Clinician / Laboratory Staff Review &amp; Publication
                  </strong>

                  {activeReport.reviews.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px', maxHeight: '110px', overflowY: 'auto' }}>
                      {activeReport.reviews.map((rev) => (
                        <div key={rev.id} style={{ fontSize: '12px', padding: '6px 8px', background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)' }}>
                          <strong>{rev.reviewerName || 'Reviewer'}</strong> marked <strong>{rev.reviewStatus}</strong> on {new Date(rev.reviewedAt).toLocaleString()}
                          {rev.professionalComments && <div style={{ color: 'var(--gray-600)' }}>Comment: {rev.professionalComments}</div>}
                        </div>
                      ))}
                    </div>
                  )}

                  {activeReport.reviewStatus !== 'PUBLISHED' ? (
                    <>
                      <textarea
                        className="input"
                        rows={2}
                        placeholder="Professional clinician/laboratory comments (required if rejecting)..."
                        value={reviewComments}
                        onChange={(e) => setReviewComments(e.target.value)}
                      />
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={actionBusy !== null}
                          onClick={() => void handleReviewDecision('approve')}
                        >
                          <CheckCircle size={14} /> {actionBusy === 'approve' ? 'Approving...' : 'Approve Report'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{ background: 'var(--danger-light)', color: 'var(--danger)', border: '1px solid #fca5a5' }}
                          disabled={actionBusy !== null}
                          onClick={() => void handleReviewDecision('reject')}
                        >
                          <XCircle size={14} /> {actionBusy === 'reject' ? 'Rejecting...' : 'Reject Report'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{
                            background: activeReport.reviewStatus === 'APPROVED' ? 'var(--success)' : 'var(--gray-200)',
                            color: activeReport.reviewStatus === 'APPROVED' ? '#fff' : 'var(--gray-500)',
                            cursor: activeReport.reviewStatus === 'APPROVED' ? 'pointer' : 'not-allowed',
                          }}
                          disabled={actionBusy !== null || activeReport.reviewStatus !== 'APPROVED'}
                          onClick={() => void handleReviewDecision('publish')}
                        >
                          <Send size={14} /> {actionBusy === 'publish' ? 'Publishing...' : 'Publish to Patient Portal'}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="alert alert-success" style={{ margin: 0, fontSize: '12.5px' }}>
                      <CheckCircle size={15} /> This report has been approved and published to the Patient Portal.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Existing Modals: Add Test & Requisition Test */}
      {showTestModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '560px', maxWidth: '100%', padding: '28px 32px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <h4 style={{ margin: 0 }}>Add Diagnostic Test to Catalog</h4>
                <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--gray-500)' }}>
                  Define test pricing and reference range for laboratory requisitions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTestModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-500)' }}
              >
                <X size={18} />
              </button>
            </div>
            {catalogError && (
              <div className="alert alert-danger" role="alert" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <AlertCircle size={16} />
                <span>{catalogError}</span>
              </div>
            )}
            <form onSubmit={handleTestSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label>Test Name *</label>
                <input
                  className="input"
                  required
                  maxLength={200}
                  placeholder="e.g. Complete Blood Count (CBC)"
                  value={testForm.testName}
                  onChange={(e) => setTestForm({ ...testForm, testName: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label>Category *</label>
                  <input
                    className="input"
                    required
                    maxLength={100}
                    placeholder="e.g. Hematology"
                    value={testForm.category}
                    onChange={(e) => setTestForm({ ...testForm, category: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    className="input"
                    required
                    min="0"
                    step="0.01"
                    placeholder="e.g. 450"
                    value={testForm.price}
                    onChange={(e) => setTestForm({ ...testForm, price: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Normal Reference Range</label>
                <input
                  className="input"
                  maxLength={100}
                  placeholder="e.g. 4.5 - 11.0 x10^9/L"
                  value={testForm.normalRange}
                  onChange={(e) => setTestForm({ ...testForm, normalRange: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setShowTestModal(false)} className="btn btn-outline" style={{ padding: '9px 18px' }}>Cancel</button>
                <button type="submit" disabled={savingTest} className="btn btn-primary" style={{ padding: '9px 22px' }}>
                  {savingTest ? 'Adding...' : 'Add Test'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showOrderModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ width: '640px', maxWidth: '100%', maxHeight: '92vh', overflowY: 'auto', padding: '28px 32px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px', borderBottom: '1px solid var(--gray-100)', paddingBottom: '14px' }}>
              <div>
                <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FlaskConical size={18} color="var(--brand-teal)" /> Requisition Diagnostic Test
                </h4>
                <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--gray-500)' }}>
                  Select a registered hospital patient to place a laboratory test order.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOrderModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-500)', padding: '2px' }}
              >
                <X size={20} />
              </button>
            </div>
            {orderError && (
              <div className="alert alert-danger" role="alert" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <AlertCircle size={16} />
                <span>{orderError}</span>
              </div>
            )}
            <form onSubmit={handleOrderSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Step 1: Registered Patient Selection */}
              <div style={{ padding: '16px', background: 'var(--gray-50)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap', gap: '8px' }}>
                    <label style={{ margin: 0 }}>Registered Patient *</label>
                    {!orderSelectedPatient && (
                      <button
                        type="button"
                        onClick={() => setShowOrderBrowse((v) => !v)}
                        style={{ background: 'none', border: 'none', color: 'var(--brand-teal)', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                      >
                        {showOrderBrowse ? 'Hide Patient List' : 'Browse Registered Patients'}
                      </button>
                    )}
                  </div>

                  {!orderSelectedPatient && (
                    <input
                      className="input"
                      placeholder="Search registered patient by Name, PAT-UID, or Phone..."
                      value={orderForm.patientQuery}
                      onChange={(e) => {
                        setOrderForm({ ...orderForm, patientQuery: e.target.value });
                        setOrderError('');
                      }}
                    />
                  )}

                  {!orderSelectedPatient && (orderForm.patientQuery.trim().length > 0 || showOrderBrowse) && (
                    <div style={{ marginTop: '8px' }}>
                      {orderLookupLoading ? (
                        <div style={{ padding: '10px 12px', fontSize: '12.5px', color: 'var(--gray-500)', background: '#fff', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-sm)' }}>
                          Searching registered patients...
                        </div>
                      ) : orderPatientMatches.length > 0 ? (
                        <div style={{ border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-sm)', maxHeight: '210px', overflowY: 'auto', background: '#fff' }}>
                          <div style={{ padding: '7px 12px', fontSize: '11px', fontWeight: 600, color: 'var(--gray-500)', borderBottom: '1px solid var(--gray-200)', background: 'var(--gray-50)' }}>
                            Registered Patients ({orderPatientMatches.length}) — click to select
                          </div>
                          {orderPatientMatches.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setOrderSelectedPatient(p);
                                setShowOrderBrowse(false);
                                setOrderError('');
                                setOrderForm((prev) => ({
                                  ...prev,
                                  patientQuery: `${p.firstName} ${p.lastName} (${p.patientUid})`,
                                }));
                              }}
                              style={{
                                width: '100%',
                                textAlign: 'left',
                                padding: '10px 12px',
                                border: 'none',
                                borderBottom: '1px solid var(--gray-100)',
                                background: '#fff',
                                cursor: 'pointer',
                                fontSize: '12.5px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '12px',
                              }}
                            >
                              <div style={{ minWidth: 0 }}>
                                <strong style={{ color: 'var(--gray-900)' }}>{p.firstName} {p.lastName}</strong>
                                <div style={{ fontSize: '11.5px', color: 'var(--gray-500)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {[p.phone, p.email, p.gender].filter(Boolean).join(' · ')}
                                </div>
                              </div>
                              <span style={{ fontFamily: 'monospace', color: 'var(--brand-teal)', fontWeight: 700, fontSize: '12px', flexShrink: 0 }}>
                                {p.patientUid}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : orderLookupDone && orderForm.patientQuery.trim().length > 0 ? (
                        <div style={{ padding: '11px 13px', borderRadius: 'var(--radius-sm)', background: '#FEF2F2', border: '1px solid #FECACA', fontSize: '12.5px', color: '#991B1B' }}>
                          <strong>No registered patient found matching &ldquo;{orderForm.patientQuery.trim()}&rdquo;.</strong>{' '}
                          Walk-in patients are not permitted here. Register the patient first under <strong>Patients Management</strong>, then select them from this list.
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>

                {orderSelectedPatient ? (
                  <div style={{ padding: '12px 14px', borderRadius: 'var(--radius-sm)', background: '#fff', border: '1px solid var(--brand-teal-light)', fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--gray-900)' }}>
                        {orderSelectedPatient.firstName} {orderSelectedPatient.lastName}
                        <span style={{ fontFamily: 'monospace', color: 'var(--brand-teal)', fontWeight: 700, marginLeft: '8px' }}>
                          {orderSelectedPatient.patientUid}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '3px' }}>
                        {[orderSelectedPatient.phone, orderSelectedPatient.email, orderSelectedPatient.gender].filter(Boolean).join(' · ')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOrderSelectedPatient(null);
                        setOrderForm((prev) => ({ ...prev, patientQuery: '' }));
                      }}
                      className="btn btn-outline btn-sm"
                      style={{ padding: '5px 12px', fontSize: '12px' }}
                    >
                      Change Patient
                    </button>
                  </div>
                ) : (
                  <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>
                    Only registered patients with an active hospital PAT-UID can be requisitioned for laboratory tests.
                  </div>
                )}
              </div>

              {/* Step 2: Referring Physician & Test */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Referring Physician *</label>
                  {doctors.length > 0 ? (
                    <select
                      className="input"
                      required
                      value={orderForm.doctorId || String(doctors[0].id)}
                      onChange={(e) => {
                        const doc = doctors.find((d) => String(d.id) === e.target.value);
                        setOrderForm({
                          ...orderForm,
                          doctorId: e.target.value,
                          doctorName: doc ? `Dr. ${doc.firstName} ${doc.lastName}` : '',
                        });
                      }}
                    >
                      {doctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          Dr. {d.firstName} {d.lastName} ({d.specialty})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className="input"
                      required
                      placeholder="Dr. Rajesh Rao"
                      value={orderForm.doctorName}
                      onChange={(e) => setOrderForm({ ...orderForm, doctorName: e.target.value })}
                    />
                  )}
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label>Select Diagnostic Test *</label>
                  <select
                    className="input"
                    value={tests.some((t) => t.id === orderForm.testId) ? orderForm.testId : tests[0]?.id ?? ''}
                    onChange={(e) => setOrderForm({ ...orderForm, testId: Number(e.target.value) })}
                  >
                    {tests.map((t) => (
                      <option key={t.id} value={t.id}>{t.testName} ({t.category} · ₹{t.price})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label>Clinical / Specimen Notes (optional)</label>
                <input
                  className="input"
                  placeholder="e.g. Fasting sample required, urgent review..."
                  value={orderForm.notes}
                  onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px', paddingTop: '12px', borderTop: '1px solid var(--gray-100)' }}>
                <button type="button" onClick={() => setShowOrderModal(false)} className="btn btn-outline" style={{ padding: '9px 18px' }}>Cancel</button>
                <button type="submit" disabled={tests.length === 0 || submittingOrder} className="btn btn-primary" style={{ padding: '9px 22px' }}>
                  {submittingOrder ? 'Creating Requisition...' : 'Submit Requisition'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
