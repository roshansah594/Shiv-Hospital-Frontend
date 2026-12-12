// ─────────────────────────────────────────────
// Coherent Hospital Demo & Initial Seed Data
// Used as initial state and offline fallbacks
// ─────────────────────────────────────────────

import type { Patient } from '../../api/patients';
import type { Doctor } from '../../api/doctors';
import type { StaffMember } from '../../api/staff';
import type { Department } from '../../api/departments';
import type { OpdVisit } from '../../api/opd';
import type { Admission } from '../../api/ipd';
import type { Bed, Ward } from '../../api/beds';
import type { MedicalRecord } from '../../api/medicalRecords';
import type { Prescription } from '../../api/prescriptions';
import type { Medicine, InventoryItem, Supplier, PurchaseOrder } from '../../api/pharmacy';
import type { LabTest, LabOrder } from '../../api/laboratory';
import type { Invoice, Payment } from '../../api/billing';
import type { UserAccount, Role } from '../../api/users';
import type { AuditLogItem } from '../../api/audit';

export const initialPatients: Patient[] = [
  { id: 1, patientUid: 'PAT-000001', firstName: 'Shashwat', lastName: 'Yadav', gender: 'MALE', dateOfBirth: '2010-02-22', bloodGroup: 'O_POSITIVE', phone: '8951094000', email: 'shashwat.cse24@cmrit.ac.in', address: '', emergencyContact: '', insuranceInfo: '', appointmentDate: '2026-12-08T10:00:00.000Z', appointmentStatus: 'SCHEDULED' },
  { id: 2, patientUid: 'PAT-000002', firstName: 'Ramesh', lastName: 'Sharma', gender: 'MALE', dateOfBirth: '1992-06-15', bloodGroup: 'O_POSITIVE', phone: '9841234567', email: 'ramesh.sharma@example.com', address: 'Kathmandu, Nepal', emergencyContact: '+91 98220 22222', insuranceInfo: 'Self-Pay', appointmentDate: '2026-12-09T11:30:00.000Z', appointmentStatus: 'SCHEDULED' },
  { id: 3, patientUid: 'PAT-000003', firstName: 'Priya', lastName: 'Patel', gender: 'FEMALE', dateOfBirth: '1992-09-24', bloodGroup: 'B_POSITIVE', phone: '+91 98220 23456', email: 'priya.patel@example.com', address: 'Baner, Pune', emergencyContact: 'Rajesh Patel (+91 98220 23457)', insuranceInfo: 'HDFC ERGO (Policy #HE-401923)', appointmentDate: '2026-11-22T09:30:00.000Z', appointmentStatus: 'COMPLETED' },
  { id: 4, patientUid: 'PAT-000004', firstName: 'Rohan', lastName: 'Deshmukh', gender: 'MALE', dateOfBirth: '1978-11-03', bloodGroup: 'A_POSITIVE', phone: '+91 98220 34567', email: 'rohan.deshmukh@example.com', address: 'Shivajinagar, Pune', emergencyContact: 'Meena Deshmukh (+91 98220 34568)', insuranceInfo: 'ICICI Lombard (Policy #IL-992143)', appointmentDate: '2026-12-10T14:00:00.000Z', appointmentStatus: 'SCHEDULED' },
  { id: 5, patientUid: 'PAT-000005', firstName: 'Ananya', lastName: 'Kulkarni', gender: 'FEMALE', dateOfBirth: '2001-07-19', bloodGroup: 'AB_POSITIVE', phone: '+91 98220 45678', email: 'ananya.k@example.com', address: 'Aundh, Pune', emergencyContact: 'Sanjay Kulkarni (+91 98220 45679)', insuranceInfo: 'Care Health (Policy #CH-304918)', appointmentDate: null, appointmentStatus: null },
  { id: 6, patientUid: 'PAT-000006', firstName: 'Vikram', lastName: 'Joshi', gender: 'MALE', dateOfBirth: '1965-02-14', bloodGroup: 'O_NEGATIVE', phone: '+91 98220 56789', email: 'vikram.joshi@example.com', address: 'Viman Nagar, Pune', emergencyContact: 'Anita Joshi (+91 98220 56780)', insuranceInfo: 'Max Bupa (Policy #MB-771239)', appointmentDate: '2026-12-12T16:00:00.000Z', appointmentStatus: 'SCHEDULED' },
];

export const initialDoctors: Doctor[] = [
  { id: 1, employeeId: 'DOC-000001', name: 'Dr. Rajesh Rao', firstName: 'Rajesh', lastName: 'Rao', specialty: 'Cardiology', department: 'Cardiology', email: 'rajesh.rao@shivhospital.com', phone: '+91 (020) 2567-8911', rating: 4.9, reviews: 142, accepting: true, consultationFee: 1200 },
  { id: 2, employeeId: 'DOC-000002', name: 'Dr. Sneha Patel', firstName: 'Sneha', lastName: 'Patel', specialty: 'Primary Care', department: 'Primary Care', email: 'sneha.patel@shivhospital.com', phone: '+91 (020) 2567-8912', rating: 4.8, reviews: 98, accepting: true, consultationFee: 800 },
  { id: 3, employeeId: 'DOC-000003', name: 'Dr. Amit Shah', firstName: 'Amit', lastName: 'Shah', specialty: 'Neurology', department: 'Neurology', email: 'amit.shah@shivhospital.com', phone: '+91 (020) 2567-8913', rating: 4.9, reviews: 167, accepting: true, consultationFee: 1500 },
  { id: 4, employeeId: 'DOC-000004', name: 'Dr. Priya Desai', firstName: 'Priya', lastName: 'Desai', specialty: 'Pediatrics', department: 'Pediatrics', email: 'priya.desai@shivhospital.com', phone: '+91 (020) 2567-8914', rating: 4.9, reviews: 215, accepting: true, consultationFee: 900 },
  { id: 5, employeeId: 'DOC-000005', name: 'Dr. Vikram Mehta', firstName: 'Vikram', lastName: 'Mehta', specialty: 'Orthopedics', department: 'Orthopedics', email: 'vikram.mehta@shivhospital.com', phone: '+91 (020) 2567-8915', rating: 4.7, reviews: 88, accepting: true, consultationFee: 1300 },
];

export const initialStaff: StaffMember[] = [
  { id: 1, employeeId: 'STF-000001', name: 'Sister Sunita More', position: 'Head Nursing Officer', department: 'ICU', phone: '+91 98231 00011', email: 'sunita.more@shivhospital.com', status: 'ACTIVE' },
  { id: 2, employeeId: 'STF-000002', name: 'Kavita Shinde', position: 'Senior Lab Technologist', department: 'Pathology & Lab', phone: '+91 98231 00012', email: 'kavita.shinde@shivhospital.com', status: 'ACTIVE' },
  { id: 3, employeeId: 'STF-000003', name: 'Nitin Kamble', position: 'Chief Pharmacist', department: 'Pharmacy', phone: '+91 98231 00013', email: 'nitin.kamble@shivhospital.com', status: 'ACTIVE' },
  { id: 4, employeeId: 'STF-000004', name: 'Pooja Gaikwad', position: 'Senior Front Desk Executive', department: 'Reception & Helpdesk', phone: '+91 98231 00014', email: 'pooja.gaikwad@shivhospital.com', status: 'ACTIVE' },
  { id: 5, employeeId: 'STF-000005', name: 'Mahesh Jadhav', position: 'Billing & TPA Coordinator', department: 'Accounts & Billing', phone: '+91 98231 00015', email: 'mahesh.jadhav@shivhospital.com', status: 'ACTIVE' },
];

export const initialDepartments: Department[] = [
  { id: 1, name: 'Cardiology', description: 'Comprehensive heart & cardiovascular disease management', isActive: true, doctorsCount: 3, servicesCount: 8 },
  { id: 2, name: 'Neurology', description: 'Brain, spinal cord, and neuromuscular interventions', isActive: true, doctorsCount: 2, servicesCount: 6 },
  { id: 3, name: 'Orthopedics', description: 'Joint replacement, trauma care, and sports medicine', isActive: true, doctorsCount: 3, servicesCount: 7 },
  { id: 4, name: 'Pediatrics', description: 'Complete neonatal and adolescent wellness care', isActive: true, doctorsCount: 2, servicesCount: 5 },
  { id: 5, name: 'Emergency & Trauma', description: '24/7 critical resuscitation, trauma care, and triage', isActive: true, doctorsCount: 4, servicesCount: 9 },
  { id: 6, name: 'Primary Care & Internal Medicine', description: 'Preventive wellness and adult disease management', isActive: true, doctorsCount: 2, servicesCount: 4 },
];

export const initialWards: Ward[] = [
  { id: 1, name: 'General Ward A', type: 'GENERAL', floor: 1, capacity: 10 },
  { id: 2, name: 'General Ward B', type: 'GENERAL', floor: 1, capacity: 10 },
  { id: 3, name: 'Private Deluxe Ward', type: 'PRIVATE', floor: 2, capacity: 5 },
  { id: 4, name: 'Intensive Care Unit (ICU)', type: 'ICU', floor: 2, capacity: 5 },
  { id: 5, name: 'Emergency Observation Ward', type: 'EMERGENCY', floor: 1, capacity: 5 },
];

export const initialBeds: Bed[] = [
  { id: 1, wardId: 1, wardName: 'General Ward A', bedNumber: 'GWA-01', status: 'OCCUPIED', currentPatient: { id: 1, name: 'Aarav Sharma', admissionNumber: 'ADM-2026-001' } },
  { id: 2, wardId: 1, wardName: 'General Ward A', bedNumber: 'GWA-02', status: 'AVAILABLE' },
  { id: 3, wardId: 1, wardName: 'General Ward A', bedNumber: 'GWA-03', status: 'AVAILABLE' },
  { id: 4, wardId: 1, wardName: 'General Ward A', bedNumber: 'GWA-04', status: 'OCCUPIED', currentPatient: { id: 3, name: 'Rohan Deshmukh', admissionNumber: 'ADM-2026-002' } },
  { id: 5, wardId: 1, wardName: 'General Ward A', bedNumber: 'GWA-05', status: 'MAINTENANCE' },
  { id: 6, wardId: 3, wardName: 'Private Deluxe Ward', bedNumber: 'PRV-101', status: 'AVAILABLE' },
  { id: 7, wardId: 3, wardName: 'Private Deluxe Ward', bedNumber: 'PRV-102', status: 'OCCUPIED', currentPatient: { id: 5, name: 'Vikram Joshi', admissionNumber: 'ADM-2026-003' } },
  { id: 8, wardId: 4, wardName: 'Intensive Care Unit (ICU)', bedNumber: 'ICU-01', status: 'AVAILABLE' },
  { id: 9, wardId: 4, wardName: 'Intensive Care Unit (ICU)', bedNumber: 'ICU-02', status: 'AVAILABLE' },
  { id: 10, wardId: 5, wardName: 'Emergency Observation Ward', bedNumber: 'EMR-01', status: 'AVAILABLE' },
];

export const initialAdmissions: Admission[] = [
  { id: 1, admissionNumber: 'ADM-2026-001', patientId: 1, patientName: 'Aarav Sharma', patientUid: 'PAT-000001', bedId: 1, bedNumber: 'GWA-01', wardName: 'General Ward A', admittingDoctorId: 1, admittingDoctorName: 'Dr. Rajesh Rao', admissionDate: '2026-11-20', status: 'ADMITTED', reasonForAdmission: 'Acute coronary syndrome evaluation' },
  { id: 2, admissionNumber: 'ADM-2026-002', patientId: 3, patientName: 'Rohan Deshmukh', patientUid: 'PAT-000003', bedId: 4, bedNumber: 'GWA-04', wardName: 'General Ward A', admittingDoctorId: 5, admittingDoctorName: 'Dr. Vikram Mehta', admissionDate: '2026-11-21', status: 'ADMITTED', reasonForAdmission: 'Post-operative orthopedic observation' },
  { id: 3, admissionNumber: 'ADM-2026-003', patientId: 5, patientName: 'Vikram Joshi', patientUid: 'PAT-000005', bedId: 7, bedNumber: 'PRV-102', wardName: 'Private Deluxe Ward', admittingDoctorId: 3, admittingDoctorName: 'Dr. Amit Shah', admissionDate: '2026-11-22', status: 'ADMITTED', reasonForAdmission: 'Transient neurological deficit monitoring' },
];

export const initialOpdVisits: OpdVisit[] = [
  { id: 1, visitNumber: 'OPD-2026-001', patientId: 2, patientName: 'Priya Patel', patientUid: 'PAT-000002', doctorId: 2, doctorName: 'Dr. Sneha Patel', specialty: 'Primary Care', visitDate: '2026-11-22', queueNumber: 1, symptoms: 'Persistent dry cough and mild pyrexia', status: 'COMPLETED' },
  { id: 2, visitNumber: 'OPD-2026-002', patientId: 4, patientName: 'Ananya Kulkarni', patientUid: 'PAT-000004', doctorId: 4, doctorName: 'Dr. Priya Desai', specialty: 'Pediatrics', visitDate: '2026-11-22', queueNumber: 2, symptoms: 'Seasonal allergic rhinitis checkup', status: 'IN_CONSULTATION' },
  { id: 3, visitNumber: 'OPD-2026-003', patientId: 1, patientName: 'Aarav Sharma', patientUid: 'PAT-000001', doctorId: 1, doctorName: 'Dr. Rajesh Rao', specialty: 'Cardiology', visitDate: '2026-11-22', queueNumber: 3, symptoms: 'Post-discharge follow-up ECG review', status: 'WAITING' },
];

export const initialMedicalRecords: MedicalRecord[] = [
  { id: 1, recordNumber: 'REC-2026-001', patientId: 1, patientName: 'Aarav Sharma', patientUid: 'PAT-000001', doctorId: 1, doctorName: 'Dr. Rajesh Rao', recordType: 'Consultation Note', title: 'Cardiac Workup & Treadmill Test', chiefComplaint: 'Exertional chest discomfort', historyOfPresentIllness: 'Episodes of mild tightness radiating to left shoulder on climbing stairs', examinationFindings: 'BP 138/86 mmHg, HR 78 bpm, S1 S2 normal, no murmurs', treatmentPlan: 'Prescribed Atorvastatin 20mg and Metoprolol 25mg OD', notes: 'Advised lifestyle modification and low-sodium diet', createdAt: '2026-11-20', diagnoses: [{ id: 1, icdCode: 'I20.9', description: 'Angina pectoris, unspecified', type: 'Primary' }] },
  { id: 2, recordNumber: 'REC-2026-002', patientId: 2, patientName: 'Priya Patel', patientUid: 'PAT-000002', doctorId: 2, doctorName: 'Dr. Sneha Patel', recordType: 'OPD Progress Note', title: 'Upper Respiratory Infection', chiefComplaint: 'Dry cough for 4 days', historyOfPresentIllness: 'Mild sore throat followed by dry hacking cough', examinationFindings: 'Pharyngeal erythema, chest clear bilaterally', treatmentPlan: 'Steam inhalation, warm saline gargles, Levocetirizine', notes: 'Review if fever spikes above 101 F', createdAt: '2026-11-22', diagnoses: [{ id: 2, icdCode: 'J06.9', description: 'Acute upper respiratory infection', type: 'Primary' }] },
];

export const initialPrescriptions: Prescription[] = [
  { id: 1, prescriptionNumber: 'RX-2026-001', patientId: 1, patientName: 'Aarav Sharma', patientUid: 'PAT-000001', doctorId: 1, doctorName: 'Dr. Rajesh Rao', diagnosis: 'Angina pectoris / Hypertension', status: 'DISPENSED', prescribedAt: '2026-11-20', items: [
    { medicineName: 'Atorvastatin 20mg', dosage: '1 tablet', frequency: 'Once daily at bedtime', duration: '30 days', instructions: 'After dinner' },
    { medicineName: 'Metoprolol Succinate 25mg', dosage: '1 tablet', frequency: 'Once daily in the morning', duration: '30 days', instructions: 'After breakfast' },
  ]},
  { id: 2, prescriptionNumber: 'RX-2026-002', patientId: 2, patientName: 'Priya Patel', patientUid: 'PAT-000002', doctorId: 2, doctorName: 'Dr. Sneha Patel', diagnosis: 'Acute allergic bronchitis', status: 'PENDING', prescribedAt: '2026-11-22', items: [
    { medicineName: 'Levocetirizine 5mg', dosage: '1 tablet', frequency: 'Once daily at bedtime', duration: '5 days', instructions: 'May cause mild drowsiness' },
    { medicineName: 'Ambroxol Syrup', dosage: '10 ml', frequency: 'TID (Thrice daily)', duration: '5 days', instructions: 'After meals' },
  ]},
];

export const initialMedicines: Medicine[] = [
  { id: 1, name: 'Atorvastatin', genericName: 'Atorvastatin Calcium', category: 'Cardiovascular', dosageForm: 'Tablet', strength: '20mg', unitPrice: 18.5, reorderLevel: 100, isActive: true, totalStock: 450 },
  { id: 2, name: 'Metoprolol Succinate', genericName: 'Metoprolol', category: 'Cardiovascular', dosageForm: 'Tablet', strength: '25mg', unitPrice: 12.0, reorderLevel: 80, isActive: true, totalStock: 320 },
  { id: 3, name: 'Paracetamol 650', genericName: 'Acetaminophen', category: 'Analgesics & Antipyretics', dosageForm: 'Tablet', strength: '650mg', unitPrice: 3.5, reorderLevel: 250, isActive: true, totalStock: 820 },
  { id: 4, name: 'Amoxicillin + Clavulanate', genericName: 'Augmentin', category: 'Antibiotics', dosageForm: 'Tablet', strength: '625mg', unitPrice: 32.0, reorderLevel: 50, isActive: true, totalStock: 28 },
  { id: 5, name: 'Levocetirizine', genericName: 'Levocetirizine Di-HCl', category: 'Antihistamines', dosageForm: 'Tablet', strength: '5mg', unitPrice: 6.0, reorderLevel: 100, isActive: true, totalStock: 190 },
];

export const initialInventory: InventoryItem[] = [
  { id: 1, medicineId: 1, medicineName: 'Atorvastatin 20mg', batchNumber: 'ATV-2025-01', quantity: 450, expiryDate: '2027-08-31', unitPrice: 18.5, status: 'In Stock' },
  { id: 2, medicineId: 2, medicineName: 'Metoprolol Succinate 25mg', batchNumber: 'MTP-2025-04', quantity: 320, expiryDate: '2027-03-31', unitPrice: 12.0, status: 'In Stock' },
  { id: 3, medicineId: 3, medicineName: 'Paracetamol 650mg', batchNumber: 'PCM-2025-09', quantity: 820, expiryDate: '2027-12-31', unitPrice: 3.5, status: 'In Stock' },
  { id: 4, medicineId: 4, medicineName: 'Amoxicillin + Clavulanate 625mg', batchNumber: 'AMX-2024-11', quantity: 28, expiryDate: '2026-12-15', unitPrice: 32.0, status: 'Low Stock' },
  { id: 5, medicineId: 5, medicineName: 'Levocetirizine 5mg', batchNumber: 'LCT-2025-02', quantity: 190, expiryDate: '2028-01-31', unitPrice: 6.0, status: 'In Stock' },
];

export const initialSuppliers: Supplier[] = [
  { id: 1, name: 'Cipla Healthcare Ltd.', contactPerson: 'Karan Mehra', phone: '+91 98221 55001', email: 'orders@cipla-distrib.com', address: 'MIDC Bhosari, Pune', isActive: true },
  { id: 2, name: 'Sun Pharma Logistics', contactPerson: 'Prakash Nair', phone: '+91 98221 55002', email: 'pune.supply@sunpharma.com', address: 'Hadapsar Industrial Estate, Pune', isActive: true },
  { id: 3, name: 'Zydus Lifesciences', contactPerson: 'Rohit Shah', phone: '+91 98221 55003', email: 'institutional@zyduslife.com', address: 'Chakan MIDC Phase 2, Pune', isActive: true },
];

export const initialPurchases: PurchaseOrder[] = [
  { id: 1, purchaseNumber: 'PO-2026-001', supplierId: 1, supplierName: 'Cipla Healthcare Ltd.', status: 'RECEIVED', totalAmount: 48500, orderedDate: '2026-11-10', items: [
    { medicineId: 1, medicineName: 'Atorvastatin 20mg', quantity: 500, unitPrice: 15.0, totalPrice: 7500 },
    { medicineId: 3, medicineName: 'Paracetamol 650mg', quantity: 1000, unitPrice: 2.8, totalPrice: 2800 },
  ]},
  { id: 2, purchaseNumber: 'PO-2026-002', supplierId: 2, supplierName: 'Sun Pharma Logistics', status: 'ORDERED', totalAmount: 32000, orderedDate: '2026-11-21', items: [
    { medicineId: 4, medicineName: 'Amoxicillin + Clavulanate 625mg', quantity: 200, unitPrice: 26.0, totalPrice: 5200 },
  ]},
];

export const initialLabTests: LabTest[] = [
  { id: 1, testCode: 'CBC-01', testName: 'Complete Blood Count (CBC)', category: 'Hematology', price: 450, turnaroundHours: 4, normalRange: 'WBC: 4000-11000/uL, Hb: 13.5-17.5 g/dL', sampleType: 'Whole Blood EDTA', isActive: true },
  { id: 2, testCode: 'LFT-01', testName: 'Liver Function Test (LFT)', category: 'Biochemistry', price: 850, turnaroundHours: 6, normalRange: 'Bilirubin: 0.2-1.2 mg/dL, SGPT: 7-56 U/L', sampleType: 'Serum', isActive: true },
  { id: 3, testCode: 'KFT-01', testName: 'Kidney Function Test (KFT/RFT)', category: 'Biochemistry', price: 750, turnaroundHours: 6, normalRange: 'Creatinine: 0.7-1.3 mg/dL, Urea: 15-40 mg/dL', sampleType: 'Serum', isActive: true },
  { id: 4, testCode: 'LIPID-01', testName: 'Lipid Profile Comprehensive', category: 'Biochemistry', price: 950, turnaroundHours: 8, normalRange: 'Total Cholesterol < 200 mg/dL', sampleType: 'Fasting Serum', isActive: true },
  { id: 5, testCode: 'ECG-01', testName: '12-Lead Electrocardiogram', category: 'Cardiology', price: 500, turnaroundHours: 1, normalRange: 'Normal sinus rhythm', sampleType: 'Non-invasive', isActive: true },
];

export const initialLabOrders: LabOrder[] = [
  { id: 1, orderNumber: 'LAB-2026-001', patientId: 1, patientName: 'Aarav Sharma', patientUid: 'PAT-000001', doctorId: 1, doctorName: 'Dr. Rajesh Rao', testId: 4, testName: 'Lipid Profile Comprehensive', category: 'Biochemistry', status: 'COMPLETED', orderedAt: '2026-11-20', result: { id: 1, resultValue: 'Total Cholesterol: 215 mg/dL (Borderline High), LDL: 138 mg/dL, HDL: 44 mg/dL', isAbnormal: true, remarks: 'Mild dyslipidemia, statin therapy indicated', completedAt: '2026-11-20 16:30' } },
  { id: 2, orderNumber: 'LAB-2026-002', patientId: 2, patientName: 'Priya Patel', patientUid: 'PAT-000002', doctorId: 2, doctorName: 'Dr. Sneha Patel', testId: 1, testName: 'Complete Blood Count (CBC)', category: 'Hematology', status: 'PROCESSING', orderedAt: '2026-11-22' },
  { id: 3, orderNumber: 'LAB-2026-003', patientId: 3, patientName: 'Rohan Deshmukh', patientUid: 'PAT-000003', doctorId: 5, doctorName: 'Dr. Vikram Mehta', testId: 3, testName: 'Kidney Function Test (KFT/RFT)', category: 'Biochemistry', status: 'COLLECTED', orderedAt: '2026-11-22' },
];

export const initialInvoices: Invoice[] = [
  { id: 1, invoiceNumber: 'INV-20261120-001', patientId: 1, patientName: 'Aarav Sharma', patientUid: 'PAT-000001', totalAmount: 4800, discountAmount: 300, taxAmount: 225, netAmount: 4725, paidAmount: 4725, balanceAmount: 0, status: 'PAID', issuedAt: '2026-11-20', items: [
    { description: 'Cardiology Specialist Consultation', quantity: 1, unitPrice: 1200, totalPrice: 1200 },
    { description: '12-Lead Electrocardiogram (ECG)', quantity: 1, unitPrice: 500, totalPrice: 500 },
    { description: 'Lipid Profile Comprehensive', quantity: 1, unitPrice: 950, totalPrice: 950 },
    { description: 'Bed Charges — General Ward (2 Days)', quantity: 2, unitPrice: 1075, totalPrice: 2150 },
  ]},
  { id: 2, invoiceNumber: 'INV-20261122-002', patientId: 2, patientName: 'Priya Patel', patientUid: 'PAT-000002', totalAmount: 1250, discountAmount: 0, taxAmount: 62.5, netAmount: 1312.5, paidAmount: 1312.5, balanceAmount: 0, status: 'PAID', issuedAt: '2026-11-22', items: [
    { description: 'Primary Care Consultation', quantity: 1, unitPrice: 800, totalPrice: 800 },
    { description: 'Complete Blood Count (CBC)', quantity: 1, unitPrice: 450, totalPrice: 450 },
  ]},
  { id: 3, invoiceNumber: 'INV-20261122-003', patientId: 3, patientName: 'Rohan Deshmukh', patientUid: 'PAT-000003', totalAmount: 14500, discountAmount: 1000, taxAmount: 675, netAmount: 14175, paidAmount: 5000, balanceAmount: 9175, status: 'PARTIALLY_PAID', issuedAt: '2026-11-22', items: [
    { description: 'Orthopedic Procedure & Dressing', quantity: 1, unitPrice: 8500, totalPrice: 8500 },
    { description: 'Ward Stay & Nursing Supervision', quantity: 2, unitPrice: 3000, totalPrice: 6000 },
  ]},
];

export const initialPayments: Payment[] = [
  { id: 1, receiptNumber: 'RCP-2026-001', invoiceId: 1, invoiceNumber: 'INV-20261120-001', patientName: 'Aarav Sharma', amount: 4725, paymentMethod: 'UPI', transactionReference: 'UPI-992019482012', paidAt: '2026-11-20 17:15' },
  { id: 2, receiptNumber: 'RCP-2026-002', invoiceId: 2, invoiceNumber: 'INV-20261122-002', patientName: 'Priya Patel', amount: 1312.5, paymentMethod: 'CARD', transactionReference: 'POS-774920-CARD', paidAt: '2026-11-22 11:45' },
  { id: 3, receiptNumber: 'RCP-2026-003', invoiceId: 3, invoiceNumber: 'INV-20261122-003', patientName: 'Rohan Deshmukh', amount: 5000, paymentMethod: 'CASH', transactionReference: 'CASH-COUNTER-1', paidAt: '2026-11-22 14:10' },
];

export const initialUsers: UserAccount[] = [
  { id: 1, name: 'System Administrator', firstName: 'System', lastName: 'Administrator', email: 'admin@shivhospital.com', phone: '+91 (020) 2567-8900', status: 'ACTIVE', roles: ['Admin'], createdAt: '2026-01-01' },
  { id: 2, name: 'Dr. Rajesh Rao', firstName: 'Rajesh', lastName: 'Rao', email: 'rajesh.rao@shivhospital.com', phone: '+91 (020) 2567-8911', status: 'ACTIVE', roles: ['Doctor'], createdAt: '2026-01-10' },
  { id: 3, name: 'Sister Sunita More', firstName: 'Sunita', lastName: 'More', email: 'sunita.more@shivhospital.com', phone: '+91 98231 00011', status: 'ACTIVE', roles: ['Nurse'], createdAt: '2026-01-15' },
  { id: 4, name: 'Pooja Gaikwad', firstName: 'Pooja', lastName: 'Gaikwad', email: 'receptionist@shivhospital.com', phone: '+91 98231 00014', status: 'ACTIVE', roles: ['Receptionist'], createdAt: '2026-01-18' },
  { id: 5, name: 'Nitin Kamble', firstName: 'Nitin', lastName: 'Kamble', email: 'pharmacist@shivhospital.com', phone: '+91 98231 00013', status: 'ACTIVE', roles: ['Pharmacist'], createdAt: '2026-01-20' },
  { id: 6, name: 'Kavita Shinde', firstName: 'Kavita', lastName: 'Shinde', email: 'lab@shivhospital.com', phone: '+91 98231 00012', status: 'ACTIVE', roles: ['Laboratory Staff'], createdAt: '2026-01-22' },
  { id: 7, name: 'Mahesh Jadhav', firstName: 'Mahesh', lastName: 'Jadav', email: 'accountant@shivhospital.com', phone: '+91 98231 00015', status: 'ACTIVE', roles: ['Accountant'], createdAt: '2026-01-25' },
];

export const initialRoles: Role[] = [
  { id: 1, name: 'Admin', description: 'Full unrestricted governance across clinical, financial, and system configurations' },
  { id: 2, name: 'Doctor', description: 'Clinical consultation, diagnoses, prescriptions, and inpatient care' },
  { id: 3, name: 'Receptionist', description: 'Patient registration, front desk appointments, and triage inquiries' },
  { id: 4, name: 'Nurse', description: 'Inpatient bed monitoring, vital signs recording, and medication schedules' },
  { id: 5, name: 'Pharmacist', description: 'Drug inventory control, prescription dispensing, and purchase requisitions' },
  { id: 6, name: 'Laboratory Staff', description: 'Specimen receipt, test result data entry, and pathology certification' },
  { id: 7, name: 'Accountant', description: 'Patient billing, invoice collection, expense ledger, and financial audits' },
  { id: 8, name: 'Hospital Management', description: 'High-level operational analytics, bed occupancy, and facility growth' },
];

export const initialAuditLogs: AuditLogItem[] = [
  { id: 1, action: 'LOGIN', resource: 'auth', resourceId: '1', user: 'System Administrator (admin@shivhospital.com)', ipAddress: '127.0.0.1', userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', createdAt: '2026-11-22 21:40:12' },
  { id: 2, action: 'DISPENSE_MEDICINE', resource: 'pharmacy', resourceId: 'RX-2026-001', details: '{"medicine":"Atorvastatin 20mg","quantity":30}', user: 'Nitin Kamble (pharmacist@shivhospital.com)', ipAddress: '192.168.1.45', createdAt: '2026-11-22 21:15:30' },
  { id: 3, action: 'CREATE_PATIENT', resource: 'patients', resourceId: 'PAT-000005', details: '{"name":"Vikram Joshi","bloodGroup":"O_NEGATIVE"}', user: 'Pooja Gaikwad (receptionist@shivhospital.com)', ipAddress: '192.168.1.12', createdAt: '2026-11-22 20:30:18' },
  { id: 4, action: 'ADMIT_PATIENT', resource: 'ipd', resourceId: 'ADM-2026-003', details: '{"patientId":5,"bedId":7,"ward":"Private Deluxe Ward"}', user: 'Sister Sunita More (sunita.more@shivhospital.com)', ipAddress: '192.168.1.80', createdAt: '2026-11-22 20:45:00' },
  { id: 5, action: 'RECORD_PAYMENT', resource: 'billing', resourceId: 'INV-20261120-001', details: '{"amount":4725,"method":"UPI"}', user: 'Mahesh Jadhav (accountant@shivhospital.com)', ipAddress: '192.168.1.25', createdAt: '2026-11-22 17:15:22' },
];

export const initialHospitalSettings: Record<string, string> = {
  hospital_name: 'Shiv Hospital Pvt. Ltd.',
  tagline: 'Compassionate Care, Advanced Medicine',
  registration_number: 'HOSP-2024-8849',
  contact_phone: '+91 (020) 2567-8900',
  emergency_hotline: '108 / +91 (020) 2567-8999',
  contact_email: 'info@shivhospital.com',
  address: 'Brindaban-6 Rautahat, Madhesh Province, 44500',
  timezone: 'Asia/Kolkata (IST +5:30)',
  currency: 'INR (₹)',
  tax_rate_percent: '5',
  bed_capacity_configured: '40',
  maintenance_mode: 'false',
  opd_working_hours: '08:00 AM - 08:00 PM',
  er_status: '24/7 Fully Operational',
};
