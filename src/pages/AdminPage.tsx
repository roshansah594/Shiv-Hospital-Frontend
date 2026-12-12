import React, { useState, useEffect } from 'react';
import {
  Bell,
  LogOut,
  User,
  Lock,
  CheckCircle,
  Clock,
} from 'lucide-react';
import type { AppointmentRecord } from './AppointmentsPage';
import { authApi } from '../api/auth';
import { usersApi } from '../api/users';
import { analyticsApi, type OperationalMetrics, type FacilityStatusItem } from '../api/analytics';
import { appointmentsApi } from '../api/appointments';
import { patientsApi, type Patient } from '../api/patients';
import { doctorsApi, type Doctor } from '../api/doctors';
import { staffApi, type StaffMember } from '../api/staff';
import { departmentsApi, type Department } from '../api/departments';
import type { Admission } from '../api/ipd';
import { bedsApi, type Bed, type Ward } from '../api/beds';
import {
  pharmacyApi,
  type Medicine,
  type InventoryItem,
  type Supplier,
  type PurchaseOrder,
  type PharmacyTransaction,
  type PharmacySale,
  type PharmacyCustomer,
  type PharmacyPrescription,
  type PharmacyAnalytics,
  type CreateSalePayload,
} from '../api/pharmacy';
import type { LabTest, LabOrder } from '../api/laboratory';
import { billingApi, type Invoice, type Payment } from '../api/billing';
import { laboratoryApi } from '../api/laboratory';
import type { UserAccount, Role } from '../api/users';
import type { AuditLogItem } from '../api/audit';
import { settingsApi, type HospitalSettings } from '../api/settings';
import { useAuth } from '../context/AuthContext';

import type { AdminTabId } from './admin/types';
import { AdminSidebar, navCategories } from './admin/AdminSidebar';
import './AdminPage.css';
import {
  initialPatients,
  initialDoctors,
  initialStaff,
  initialDepartments,
  initialWards,
  initialBeds,
  initialAdmissions,
  initialMedicines,
  initialInventory,
  initialSuppliers,
  initialPurchases,
  initialLabTests,
  initialInvoices,
  initialPayments,
  initialUsers,
  initialRoles,
  initialAuditLogs,
  initialHospitalSettings,
} from './admin/mockData';

// Views
import { AdminDashboardView } from './admin/views/AdminDashboardView';
import { PatientsView } from './admin/views/PatientsView';
import { DoctorsView } from './admin/views/DoctorsView';
import { StaffView } from './admin/views/StaffView';
import { DepartmentsView } from './admin/views/DepartmentsView';
import { AppointmentsView } from './admin/views/AppointmentsView';
import { IpdView } from './admin/views/IpdView';
import { BedsView } from './admin/views/BedsView';
import { PharmacyView } from './admin/views/PharmacyView';
import { PharmacyPosView, type PosCartItem } from './admin/views/PharmacyPosView';
import { InventoryView } from './admin/views/InventoryView';
import { PurchasesView } from './admin/views/PurchasesView';
import { PharmacyRxView } from './admin/views/PharmacyRxView';
import { PharmacyLedgerView } from './admin/views/PharmacyLedgerView';
import { PharmacyAnalyticsView } from './admin/views/PharmacyAnalyticsView';
import { LaboratoryView } from './admin/views/LaboratoryView';
import { BillingView } from './admin/views/BillingView';
import { ReportsView } from './admin/views/ReportsView';
import { UsersView } from './admin/views/UsersView';
import { ChatbotManagementView } from './admin/views/ChatbotManagementView';
import { SettingsView } from './admin/views/SettingsView';
import { AuditView } from './admin/views/AuditView';

const defaultOperational: OperationalMetrics = {
  totalBeds: 40,
  occupiedBeds: 5,
  availableBeds: 35,
  occupancyRate: 13,
  erWaitTime: '18 min',
  doctorsCount: 16,
};

const defaultFacilityStatus: FacilityStatusItem[] = [
  { label: 'Main Campus', detail: 'Emergency Room · ICU · Surgery', status: 'Operational' },
  { label: 'North Clinic', detail: 'Primary Care · Pediatrics · Lab', status: 'Operational' },
  { label: 'East Medical Center', detail: 'Orthopedics · Imaging · Therapy', status: 'Operational' },
];

const staffPortalRoles = [
  'Admin',
  'Hospital Management',
  'Doctor',
  'Nurse',
  'Receptionist',
  'Laboratory Staff',
  'Pharmacist',
  'Accountant',
];

function getLandingTab(roles: string[]): AdminTabId {
  if (roles.includes('Admin') || roles.includes('Hospital Management')) return 'dashboard';
  if (roles.includes('Doctor')) return 'patients';
  if (roles.includes('Nurse')) return 'ipd';
  if (roles.includes('Receptionist')) return 'appointments';
  if (roles.includes('Laboratory Staff')) return 'laboratory';
  if (roles.includes('Pharmacist')) return 'pharmacy';
  if (roles.includes('Accountant')) return 'billing';
  return 'dashboard';
}

export default function AdminPage() {
  const { login: authLogin, logout: authLogout, isAuthenticated, user } = useAuth();
  const currentUserRoles = user?.roles ?? [];
  const isSystemAdmin = currentUserRoles.includes('Admin');
  const authenticated = isAuthenticated && currentUserRoles.some((role) => staffPortalRoles.includes(role));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTabId>(() => getLandingTab(currentUserRoles));

  // Unified State for all 20 modules
  const [operational, setOperational] = useState<OperationalMetrics>(defaultOperational);
  const [facilityStatus, setFacilityStatus] = useState<FacilityStatusItem[]>(defaultFacilityStatus);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [doctors, setDoctors] = useState<Doctor[]>(initialDoctors);
  const [staff, setStaff] = useState<StaffMember[]>(initialStaff);
  const [departments, setDepartments] = useState<Department[]>(initialDepartments);
  const [wards, setWards] = useState<Ward[]>(initialWards);
  const [beds, setBeds] = useState<Bed[]>(initialBeds);
  const [admissions, setAdmissions] = useState<Admission[]>(initialAdmissions);
  const [medicines, setMedicines] = useState<Medicine[]>(initialMedicines);
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [pharmacyTransactions, setPharmacyTransactions] = useState<PharmacyTransaction[]>([]);
  const [pharmacySales, setPharmacySales] = useState<PharmacySale[]>([]);
  const [pharmacyCustomers, setPharmacyCustomers] = useState<PharmacyCustomer[]>([]);
  const [pharmacyPrescriptions, setPharmacyPrescriptions] = useState<PharmacyPrescription[]>([]);
  const [pharmacyAnalytics, setPharmacyAnalytics] = useState<PharmacyAnalytics | null>(null);
  const [posCart, setPosCart] = useState<PosCartItem[]>([]);
  const [posLinkedRxId, setPosLinkedRxId] = useState<number | null>(null);
  const [posLinkedNotes, setPosLinkedNotes] = useState<string>('');
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [purchases, setPurchases] = useState<PurchaseOrder[]>(initialPurchases);
  const [labTests, setLabTests] = useState<LabTest[]>(initialLabTests);
  const [labOrders, setLabOrders] = useState<LabOrder[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [remoteInvoiceIds, setRemoteInvoiceIds] = useState<Set<number>>(() => new Set());
  const [users, setUsers] = useState<UserAccount[]>(initialUsers);
  const [roles, setRoles] = useState<Role[]>(initialRoles);
  const [auditLogs] = useState<AuditLogItem[]>(initialAuditLogs);
  const [settings, setSettings] = useState<HospitalSettings>(initialHospitalSettings);

  // Load appointments from local storage or API
  const loadStoredAppointments = (): AppointmentRecord[] => {
    const stored = window.localStorage.getItem('shiv-hospital-appointments');
    if (!stored) return [];
    try {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  // Ensure activeTab matches a module permitted for the logged-in user's roles
  useEffect(() => {
    if (!authenticated || currentUserRoles.length === 0) return;
    if (isSystemAdmin) return;
    const allItems = navCategories.flatMap((c) => c.items);
    const currentItem = allItems.find((item) => item.id === activeTab);
    const canSeeCurrent =
      !currentItem?.roles?.length ||
      currentItem.roles.some((r) => currentUserRoles.includes(r));
    if (!canSeeCurrent) {
      setActiveTab(getLandingTab(currentUserRoles));
    }
  }, [authenticated, isSystemAdmin, currentUserRoles.join(','), activeTab]);

  // Data fetching when authenticated (strictly gated by role to match backend RBAC)
  useEffect(() => {
    if (!authenticated) return;

    const hasAny = (allowed: string[]) =>
      currentUserRoles.includes('Admin') || allowed.some((r) => currentUserRoles.includes(r));

    if (isSystemAdmin) {
      usersApi.listUsers()
        .then(setUsers)
        .catch((error) => console.warn('Could not retrieve user accounts:', error));
      usersApi.listRoles()
        .then(setRoles)
        .catch((error) => console.warn('Could not retrieve user roles:', error));
    }

    // Load Operational metrics & Facility Status (Admin, Hospital Management)
    if (hasAny(['Hospital Management'])) {
      analyticsApi
        .getOperational()
        .then((op) => {
          if (op) {
            const total = Math.max(1, op.totalBeds > 0 ? op.totalBeds : 40);
            const occupied = Math.max(0, op.occupiedBeds ?? 5);
            const available = Math.max(0, op.availableBeds ?? (total - occupied));
            const rate = total > 0 ? Math.min(100, Math.round((occupied / total) * 100)) : 0;
            setOperational({
              totalBeds: total,
              occupiedBeds: occupied,
              availableBeds: available,
              occupancyRate: rate,
              erWaitTime: op.erWaitTime || '18 min',
              doctorsCount: op.doctorsCount || 16,
            });
          }
        })
        .catch(() => {
          const occ = beds.filter((b) => b.status === 'OCCUPIED').length;
          const avail = beds.filter((b) => b.status === 'AVAILABLE').length;
          const tot = beds.length || 40;
          setOperational({
            totalBeds: tot,
            occupiedBeds: occ,
            availableBeds: avail,
            occupancyRate: tot > 0 ? Math.round((occ / tot) * 100) : 0,
            erWaitTime: '18 min',
            doctorsCount: doctors.length || 16,
          });
        });

      analyticsApi
        .getFacilityStatus()
        .then((data) => {
          if (data && data.length > 0) setFacilityStatus(data);
        })
        .catch(() => {});
    }

    // Load Appointments (Clinical / Receptionist / Management / Accountant views)
    if (hasAny(['Doctor', 'Nurse', 'Receptionist', 'Hospital Management', 'Accountant'])) {
      appointmentsApi
        .list({ today: true })
        .then((appts) => {
          if (appts && appts.length > 0) {
            setAppointments(appts as any);
          } else {
            setAppointments(loadStoredAppointments());
          }
        })
        .catch(() => setAppointments(loadStoredAppointments()));
    }

    // Load Patients from Database
    patientsApi
      .list({ limit: 100 })
      .then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          const formatted = data.map((p) => ({
            ...p,
            dateOfBirth: p.dateOfBirth ? p.dateOfBirth.slice(0, 10) : '—',
          }));
          setPatients(formatted);
        }
      })
      .catch((err) => {
        console.warn('Could not retrieve patients from database API:', err);
      });

    // Load Doctors & Departments (public directory endpoints)
    doctorsApi
      .list()
      .then((data) => {
        if (data && data.length > 0) setDoctors(data);
      })
      .catch(() => {});

    // Load Staff (Admin, Hospital Management)
    if (hasAny(['Hospital Management'])) {
      staffApi
        .list()
        .then((data) => {
          if (data && data.length > 0) setStaff(data);
        })
        .catch(() => {});
    }

    departmentsApi
      .list()
      .then((data) => {
        if (data && data.length > 0) setDepartments(data);
      })
      .catch(() => {});

    // Load Laboratory Tests, Orders & Reports (Admin, Doctor, Laboratory Staff)
    if (hasAny(['Doctor', 'Laboratory Staff'])) {
      laboratoryApi
        .listTests()
        .then((databaseTests) => {
          setLabTests(databaseTests);
        })
        .catch((err) => {
          console.warn('Could not retrieve lab tests from database API:', err);
        });

      laboratoryApi
        .listOrders()
        .then(async (databaseOrders) => {
          const reports = await laboratoryApi.listReports();
          const reportNames = new Map(reports.map((report) => [report.orderNumber, report.fileName]));
          setLabOrders(databaseOrders.map((order) => ({
            ...order,
            reportFileName: reportNames.get(order.orderNumber) ?? order.reportFileName,
          })));
        })
        .catch((err) => {
          console.warn('Could not retrieve lab orders from database API:', err);
        });
    }

    // Load Beds & Wards according to RBAC
    if (hasAny(['Doctor', 'Nurse', 'Receptionist', 'Hospital Management'])) {
      bedsApi
        .list()
        .then((data) => {
          if (data && data.length > 0) {
            setBeds(
              data.map((b: any) => ({
                ...b,
                wardName: b.wardName || b.ward?.name,
              }))
            );
          }
        })
        .catch(() => {});
    }

    if (hasAny(['Doctor', 'Nurse', 'Hospital Management'])) {
      bedsApi
        .listWards()
        .then((data) => {
          if (data && data.length > 0) setWards(data);
        })
        .catch(() => {});
    }

    // Load Invoices (Admin, Accountant, Receptionist)
    if (hasAny(['Accountant', 'Receptionist'])) {
      billingApi
        .listInvoices()
        .then((data) => {
          if (data && data.length > 0) {
            setInvoices(data);
            setRemoteInvoiceIds(new Set(data.map((invoice) => invoice.id)));
          }
        })
        .catch((error) => console.warn('Could not retrieve invoices from database API:', error));
    }

    // Load Payments (Admin, Accountant)
    if (hasAny(['Accountant'])) {
      billingApi
        .listPayments()
        .then((data) => {
          if (data && data.length > 0) setPayments(data);
        })
        .catch((error) => console.warn('Could not retrieve payments from database API:', error));
    }

    // Load Settings
    settingsApi
      .get()
      .then((data) => {
        if (data && Object.keys(data).length > 0) setSettings(data);
      })
      .catch(() => {});

    // Load Pharmacy & Stock modules from MySQL (role-aware)
    void refreshPharmacyState();
  }, [authenticated, isSystemAdmin, currentUserRoles.join(',')]);

  const refreshPharmacyState = () => {
    const hasAny = (allowed: string[]) =>
      currentUserRoles.includes('Admin') || allowed.some((r) => currentUserRoles.includes(r));

    if (hasAny(['Pharmacist', 'Doctor', 'Accountant'])) {
      pharmacyApi
        .listMedicines()
        .then((list) => setMedicines([...list].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))))
        .catch((e) => console.warn('Could not load medicines:', e));
    }
    if (hasAny(['Pharmacist'])) {
      pharmacyApi.getInventory().then(setInventory).catch((e) => console.warn('Could not load inventory:', e));
    }
    if (hasAny(['Pharmacist', 'Accountant'])) {
      pharmacyApi.getTransactions(60).then(setPharmacyTransactions).catch(() => {});
      pharmacyApi.listSuppliers().then((d) => { if (d.length > 0) setSuppliers(d); }).catch(() => {});
      pharmacyApi.listPurchases().then(setPurchases).catch(() => {});
      pharmacyApi.listSales().then(setPharmacySales).catch(() => {});
      pharmacyApi.listCustomers().then(setPharmacyCustomers).catch(() => {});
    }
    if (hasAny(['Pharmacist', 'Doctor'])) {
      pharmacyApi.listPrescriptions().then(setPharmacyPrescriptions).catch(() => {});
    }
    if (hasAny(['Pharmacist', 'Accountant', 'Hospital Management'])) {
      pharmacyApi.getAnalytics().then(setPharmacyAnalytics).catch(() => {});
    }
  };

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError('');
    setSubmitting(true);

    try {
      const identifier = username.trim();
      const res = await authApi.login(identifier, password);
      if (!res.user.roles.some((role) => staffPortalRoles.includes(role))) {
        throw new Error('This account does not have a staff portal role. Please use the patient portal or contact an administrator.');
      }
      setActiveTab(getLandingTab(res.user.roles));
      authLogin(res.accessToken, res.user);
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Sign-in failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    window.sessionStorage.removeItem('shiv-hospital-admin-auth');
    await authLogout();
  };

  const handleSelectTab = (tab: AdminTabId) => {
    setActiveTab(tab);
    document.getElementById('admin-content')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  // Appointment Status Updater
  const handleUpdateAppointmentStatus = async (id: string, newStatus: string) => {
    const appointment = appointments.find((item) => item.id === id);
    if (!appointment) {
      throw new Error('Appointment not found.');
    }

    if (appointment.rawId !== undefined) {
      await appointmentsApi.updateStatus(appointment.rawId, newStatus);
    } else {
      const storedAppointments = loadStoredAppointments();
      const hasStoredAppointment = storedAppointments.some((item) => item.id === id);
      const updatedStoredAppointments = hasStoredAppointment
        ? storedAppointments.map((item) => item.id === id ? { ...item, status: newStatus as AppointmentRecord['status'] } : item)
        : [{ ...appointment, status: newStatus as AppointmentRecord['status'] }, ...storedAppointments];
      window.localStorage.setItem('shiv-hospital-appointments', JSON.stringify(updatedStoredAppointments));
    }

    setAppointments((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus as AppointmentRecord['status'] } : item))
    );
  };

  // Action handlers
  const handleAddPatient = async (patientData: Partial<Patient>) => {
    try {
      const created = await patientsApi.create(patientData);
      setPatients((prev) => [created || { ...patientData, id: prev.length + 1, patientUid: `PAT-${String(prev.length + 1).padStart(6, '0')}` } as Patient, ...prev]);
    } catch {
      const fallback: Patient = {
        ...patientData,
        id: patients.length + 1,
        patientUid: `PAT-${String(patients.length + 1).padStart(6, '0')}`,
        firstName: patientData.firstName || 'New',
        lastName: patientData.lastName || 'Patient',
        gender: patientData.gender || 'MALE',
        dateOfBirth: patientData.dateOfBirth || '1990-01-01',
        phone: patientData.phone || '',
      };
      setPatients((prev) => [fallback, ...prev]);
    }
  };

  const handleAddDoctor = async (docData: Partial<Doctor>) => {
    const created = await doctorsApi.create(docData);
    setDoctors((prev) => [created, ...prev]);
  };

  const handleToggleAccepting = (id: number) => {
    setDoctors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, accepting: !d.accepting } : d))
    );
  };

  const handleDeleteDoctor = async (id: number) => {
    await doctorsApi.delete(id);
    setDoctors((prev) => prev.filter((doctor) => doctor.id !== id));
  };

  const handleAddStaff = async (staffData: Partial<StaffMember>) => {
    const created = await staffApi.create(staffData);
    setStaff((prev) => [created, ...prev]);
  };

  const handleDeleteStaff = async (id: number) => {
    setStaff((prev) => prev.filter((s) => s.id !== id));
    staffApi.delete(id).catch(() => {});
  };

  const handleAddDepartment = async (deptData: Partial<Department>) => {
    try {
      const created = await departmentsApi.create(deptData);
      setDepartments((prev) => [created || { ...deptData, id: prev.length + 1 } as Department, ...prev]);
    } catch {
      const fallback: Department = {
        ...deptData,
        id: departments.length + 1,
        name: deptData.name || 'New Department',
        isActive: true,
      };
      setDepartments((prev) => [fallback, ...prev]);
    }
  };

  const handleDeleteDepartment = async (id: number) => {
    await departmentsApi.delete(id);
    setDepartments((prev) => prev.filter((dept) => dept.id !== id));
  };

  const handleBookAppointment = async (apptData: Partial<AppointmentRecord>) => {
    const newAppt: AppointmentRecord = {
      id: `APT-${Date.now().toString().slice(-6)}`,
      patient: apptData.patient || 'Patient',
      doctor: apptData.doctor || 'Doctor',
      department: apptData.department || 'General',
      date: apptData.date || 'Today',
      time: apptData.time || '10:00 AM',
      type: (apptData.type as any) || 'In-Person',
      status: (apptData.status as any) || 'Scheduled',
    };
    const storedAppointments = loadStoredAppointments();
    window.localStorage.setItem('shiv-hospital-appointments', JSON.stringify([newAppt, ...storedAppointments]));
    setAppointments((prev) => [newAppt, ...prev]);
  };

  const handleAdmitPatient = async (admissionData: Partial<Admission>) => {
    const newAdm: Admission = {
      id: admissions.length + 1,
      admissionNumber: `ADM-2026-${String(admissions.length + 1).padStart(3, '0')}`,
      patientId: admissionData.patientId || 1,
      patientName: admissionData.patientName || 'Patient',
      patientUid: admissionData.patientUid || 'PAT-000001',
      bedId: admissionData.bedId || 1,
      bedNumber: admissionData.bedNumber || 'GWA-01',
      wardName: admissionData.wardName || 'General Ward A',
      admittingDoctorId: admissionData.admittingDoctorId || 1,
      admittingDoctorName: admissionData.admittingDoctorName || 'Doctor',
      admissionDate: admissionData.admissionDate || new Date().toISOString().slice(0, 10),
      status: 'ADMITTED',
      reasonForAdmission: admissionData.reasonForAdmission,
    };
    setAdmissions((prev) => [newAdm, ...prev]);

    // Update bed to occupied
    setBeds((prev) =>
      prev.map((b) =>
        b.bedNumber === admissionData.bedNumber
          ? { ...b, status: 'OCCUPIED', currentPatient: { id: newAdm.patientId, name: newAdm.patientName, admissionNumber: newAdm.admissionNumber } }
          : b
      )
    );

    // Sync operational stats
    setOperational((prev) => ({
      ...prev,
      occupiedBeds: prev.occupiedBeds + 1,
      availableBeds: Math.max(0, prev.availableBeds - 1),
      occupancyRate: Math.round(((prev.occupiedBeds + 1) / prev.totalBeds) * 100),
    }));
  };

  const handleDischargePatient = async (id: number, summary: string) => {
    const adm = admissions.find((a) => a.id === id);
    setAdmissions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'DISCHARGED', dischargeSummary: summary, dischargeDate: new Date().toISOString().slice(0, 10) } : a))
    );

    if (adm) {
      setBeds((prev) =>
        prev.map((b) => (b.bedNumber === adm.bedNumber ? { ...b, status: 'AVAILABLE', currentPatient: undefined } : b))
      );
      setOperational((prev) => ({
        ...prev,
        occupiedBeds: Math.max(0, prev.occupiedBeds - 1),
        availableBeds: prev.availableBeds + 1,
        occupancyRate: Math.round((Math.max(0, prev.occupiedBeds - 1) / prev.totalBeds) * 100),
      }));
    }
  };

  const handleAddBed = async (bedData: Partial<Bed>) => {
    const newBed: Bed = {
      id: beds.length + 1,
      wardId: bedData.wardId || 1,
      wardName: bedData.wardName || 'General Ward',
      bedNumber: bedData.bedNumber || `BED-${beds.length + 1}`,
      status: 'AVAILABLE',
    };
    setBeds((prev) => [...prev, newBed]);
    setOperational((prev) => ({
      ...prev,
      totalBeds: prev.totalBeds + 1,
      availableBeds: prev.availableBeds + 1,
      occupancyRate: Math.round((prev.occupiedBeds / (prev.totalBeds + 1)) * 100),
    }));
  };

  const handleAddWard = async (wardData: Partial<Ward>) => {
    const newWard: Ward = {
      id: wards.length + 1,
      name: wardData.name || 'New Ward',
      type: wardData.type || 'GENERAL',
      floor: wardData.floor || 1,
      capacity: wardData.capacity || 10,
    };
    setWards((prev) => [...prev, newWard]);
  };

  const handleUpdateBedStatus = async (id: number, status: Bed['status']) => {
    const nextBeds = beds.map((b) =>
      b.id === id
        ? { ...b, status, currentPatient: status === 'OCCUPIED' ? b.currentPatient : undefined }
        : b
    );
    setBeds(nextBeds);

    const occ = nextBeds.filter((b) => b.status === 'OCCUPIED').length;
    const avail = nextBeds.filter((b) => b.status === 'AVAILABLE').length;
    const tot = nextBeds.length;
    setOperational((prev) => ({
      ...prev,
      totalBeds: tot,
      occupiedBeds: occ,
      availableBeds: avail,
      occupancyRate: tot > 0 ? Math.round((occ / tot) * 100) : 0,
    }));

    bedsApi.updateStatus(id, status).catch(() => {});
  };

  const handleAddMedicine = async (medData: Partial<Medicine>): Promise<Medicine> => {
    const created = await pharmacyApi.createMedicine(medData);
    setMedicines((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })));
    refreshPharmacyState();
    return created;
  };

  const handleUpdateMedicine = async (id: number, medData: Partial<Medicine>) => {
    const updated = await pharmacyApi.updateMedicine(id, medData);
    setMedicines((prev) =>
      prev.map((m) => (m.id === id ? updated : m)).sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
    );
    refreshPharmacyState();
  };

  const handleDeleteMedicine = async (id: number) => {
    await pharmacyApi.deleteMedicine(id);
    setMedicines((prev) => prev.filter((m) => m.id !== id));
    refreshPharmacyState();
  };

  const handleDispenseQuick = async (medicineId: number, qty: number) => {
    await pharmacyApi.dispense({ medicineId, quantity: qty });
    refreshPharmacyState();
  };

  const handleAddInventoryBatch = async (data: {
    medicineId: number;
    batchNumber: string;
    quantity: number;
    expiryDate: string;
    purchasePrice: number;
    sellingPrice: number;
    notes?: string;
  }) => {
    await pharmacyApi.addBatch(data);
    refreshPharmacyState();
  };

  const handleAdjustInventoryStock = async (
    batchId: number,
    data: { deltaQuantity: number; reasonType?: 'ADJUSTMENT' | 'EXPIRED'; notes?: string }
  ) => {
    await pharmacyApi.adjustBatchStock(batchId, data);
    refreshPharmacyState();
  };

  const handleCompletePosSale = async (payload: CreateSalePayload) => {
    const sale = await pharmacyApi.createSale(payload);
    refreshPharmacyState();
    return sale;
  };

  const handleReturnPosSale = async (saleId: number) => {
    await pharmacyApi.returnSale(saleId);
    refreshPharmacyState();
  };

  const handleCreatePharmacyCustomer = async (data: {
    name: string;
    phone: string;
    email?: string;
    address?: string;
    patientId?: number;
    creditLimit?: number;
  }) => {
    const created = await pharmacyApi.createCustomer(data);
    setPharmacyCustomers((prev) => [created, ...prev]);
    refreshPharmacyState();
    return created;
  };

  const handleRecordCustomerPayment = async (
    customerId: number,
    data: { amount: number; paymentMethod: string; referenceNo?: string; notes?: string }
  ) => {
    await pharmacyApi.recordCustomerPayment(customerId, data);
    refreshPharmacyState();
  };

  const handleCreatePharmacyRx = async (data: {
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
  }) => {
    await pharmacyApi.createPrescription(data);
    refreshPharmacyState();
  };

  const handleDispensePharmacyRx = async (prescriptionId: number) => {
    await pharmacyApi.dispensePrescription(prescriptionId);
    refreshPharmacyState();
  };

  const handleLoadRxToPos = (rx: PharmacyPrescription) => {
    const cartItems: PosCartItem[] = rx.items.map((it) => {
      const med = medicines.find((m) => m.id === it.medicineId);
      return {
        medicineId: it.medicineId,
        name: it.medicineName,
        sku: med?.sku || `SHV-PRD-${String(it.medicineId).padStart(3, '0')}`,
        unit: med?.unit || 'units',
        maxStock: it.availableStock,
        quantity: it.quantity,
        sellingRate: Number(it.unitPrice || med?.unitPrice || med?.mrp || 0),
        discountPercent: 0,
      };
    });
    setPosCart(cartItems);
    setPosLinkedRxId(rx.id);
    setPosLinkedNotes(`${rx.prescriptionNumber} · Patient: ${rx.patientName} (${rx.patientUid}) · ${rx.doctorName}`);
    handleSelectTab('pharmacy-pos');
  };

  const handleAddSupplier = async (supData: Partial<Supplier>) => {
    const created = await pharmacyApi.createSupplier(supData);
    setSuppliers((prev) => [...prev, created]);
  };

  const handleCreatePurchase = async (poData: {
    supplierId: number;
    items: Array<{ medicineId: number; quantity: number; unitPrice: number }>;
    notes?: string;
  }) => {
    const created = await pharmacyApi.createPurchase(poData);
    setPurchases((prev) => [created, ...prev]);
  };

  const handleReceivePurchase = async (
    id: number,
    batches?: Array<{
      medicineId: number;
      batchNumber: string;
      quantity: number;
      expiryDate: string;
      purchasePrice: number;
      sellingPrice: number;
    }>
  ) => {
    await pharmacyApi.receivePurchase(id, batches);
    refreshPharmacyState();
  };

  const handleOrderTest = async (orderData: {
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
  }) => {
    const created = await laboratoryApi.createOrder(orderData);
    setLabOrders((prev) => [created, ...prev]);

    // Refresh patient directory if a new walk-in patient record was created
    patientsApi
      .list({ limit: 100 })
      .then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          setPatients(
            data.map((p) => ({
              ...p,
              dateOfBirth: p.dateOfBirth ? p.dateOfBirth.slice(0, 10) : '—',
            }))
          );
        }
      })
      .catch(() => {});
  };

  const handleAddLabTest = async (testData: Partial<LabTest>) => {
    const newTest = await laboratoryApi.createTest(testData);
    setLabTests((prev) => [newTest, ...prev]);
  };

  const handleDeleteLabTest = async (id: number) => {
    await laboratoryApi.deleteTest(id);
    setLabTests((prev) => prev.filter((test) => test.id !== id));
  };

  const handleUploadLabReport = async (orderNumber: string, file: File) => {
    const report = await laboratoryApi.uploadReport(orderNumber, file);
    setLabOrders((prev) => prev.map((order) => (
      order.orderNumber === orderNumber ? { ...order, reportFileName: report.reportFileName } : order
    )));
    return report.reportFileName;
  };

  const handleDownloadLabReport = (orderNumber: string) => laboratoryApi.downloadReport(orderNumber);

  const handleCreateInvoice = async (invData: Partial<Invoice>) => {
    const newInv: Invoice = {
      id: -Date.now(),
      invoiceNumber: invData.invoiceNumber || `INV-${Date.now().toString().slice(-8)}`,
      patientId: invData.patientId || 1,
      patientName: invData.patientName || 'Patient',
      patientUid: invData.patientUid || 'PAT-000001',
      totalAmount: invData.totalAmount || 1000,
      discountAmount: invData.discountAmount || 0,
      taxAmount: invData.taxAmount || 0,
      netAmount: invData.netAmount || 1000,
      paidAmount: 0,
      balanceAmount: invData.netAmount || 1000,
      status: 'ISSUED',
      issuedAt: invData.issuedAt || new Date().toISOString().slice(0, 10),
      items: invData.items || [],
    };
    setInvoices((prev) => [newInv, ...prev]);
  };

  const handleRecordPayment = async (payData: Partial<Payment>) => {
    const invoiceId = payData.invoiceId;
    const amount = Number(payData.amount);
    const invoice = invoices.find((item) => item.id === invoiceId);
    if (!invoice) {
      throw new Error('The selected invoice could not be found.');
    }
    if (!Number.isFinite(amount) || amount <= 0 || amount > invoice.balanceAmount) {
      throw new Error('Payment amount must be greater than zero and cannot exceed the invoice balance.');
    }

    const paymentMethod = payData.paymentMethod || 'ESEWA';
    if (remoteInvoiceIds.has(invoice.id)) {
      const result = await billingApi.recordPayment({
        invoiceId: invoice.id,
        amount,
        paymentMethod,
        transactionReference: payData.transactionReference,
      });
      setPayments((prev) => [result.payment, ...prev]);
      setInvoices((prev) => prev.map((item) => item.id === invoice.id ? result.invoice : item));
      return;
    }

    const newPay: Payment = {
      id: -Date.now(),
      receiptNumber: payData.receiptNumber || `RCP-${Date.now().toString().slice(-6)}`,
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      patientName: invoice.patientName,
      amount,
      paymentMethod,
      transactionReference: payData.transactionReference,
      paidAt: payData.paidAt || new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    setPayments((prev) => [newPay, ...prev]);

    setInvoices((prev) =>
      prev.map((i) => {
        if (i.id === invoice.id) {
          const newPaid = i.paidAmount + amount;
          const newBalance = Math.max(0, i.netAmount - newPaid);
          return {
            ...i,
            paidAmount: newPaid,
            balanceAmount: newBalance,
            status: newBalance === 0 ? 'PAID' : 'PARTIALLY_PAID',
          };
        }
        return i;
      })
    );
  };

  const handleCreateUser = async (userData: Partial<UserAccount>) => {
    const newUser = await usersApi.createUser({
      firstName: userData.firstName || '',
      lastName: userData.lastName || '',
      email: userData.email || '',
      phone: userData.phone,
      password: userData.password,
      roleNames: userData.roles,
    });
    setUsers((prev) => [newUser, ...prev]);
  };

  const handleToggleUserStatus = async (id: number, newStatus: UserAccount['status']) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: newStatus } : u)));
  };

  const handleSaveSettings = async (newSettings: HospitalSettings) => {
    const updated = await settingsApi.update(newSettings);
    setSettings(updated);
  };

  // Login view if not authenticated
  if (!authenticated) {
    return (
      <div>
        <div className="page-hero">
          <div className="container page-hero-content">
            <div className="section-label" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}>
              <User size={14} /> Secure Access
            </div>
            <h1 style={{ marginTop: '8px' }}>Admin Portal</h1>
            <p style={{ marginTop: '12px' }}>Secure access to the centralized hospital administration console.</p>
          </div>
        </div>
        <section className="section" style={{ background: 'var(--gray-50)', paddingTop: '40px' }}>
          <div className="container" style={{ maxWidth: '440px' }}>
            <div className="card" style={{ padding: '40px', border: '1px solid var(--gray-200)', background: '#fff' }}>
              <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                <div style={{ width: '64px', height: '64px', background: 'var(--brand-teal-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: 'var(--brand-teal)' }}>
                  <Lock size={28} />
                </div>
                <h3>Sign In to Staff Portal</h3>
                <p style={{ fontSize: '14px', marginTop: '6px' }}>Access the modules assigned to your role</p>
              </div>
              {loginError && <div className="alert alert-danger" style={{ marginBottom: '16px' }}>{loginError}</div>}
              <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group">
                  <label htmlFor="admin-username">Email or Employee ID</label>
                  <input id="admin-username" className="input" placeholder="Email or DOC-000001 / STF-000001" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required />
                </div>
                <div className="form-group">
                  <label htmlFor="admin-password">Password</label>
                  <input id="admin-password" type="password" className="input" placeholder="••••••••" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
                </div>
                <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }} disabled={submitting}>
                  {submitting ? 'Signing In...' : 'Sign In'}
                </button>
              </form>
              <div className="alert alert-info" style={{ marginTop: '20px', fontSize: '12px' }}>
                <CheckCircle size={14} />
                <span><strong>Seeded account:</strong> Email: <strong>admin@shivhospital.com</strong>, Password: <strong>admin123</strong>.</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="admin-portal-shell" style={{ background: 'var(--gray-50)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Header Bar */}
      <div className="admin-portal-header" style={{ background: 'var(--gray-900)', padding: '12px 0', color: '#fff', position: 'sticky', top: 0, zIndex: 100 }}>
        <div className="admin-portal-header__inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <svg width="28" height="28" viewBox="0 0 36 36" fill="none">
              <rect width="36" height="36" rx="8" fill="#1B7A8A" />
              <path d="M18 8v20M8 18h20" stroke="white" strokeWidth="4" strokeLinecap="round" />
            </svg>
            <div>
              <span style={{ fontWeight: 700, fontSize: '15px' }}>Shiv Hospital Staff Portal</span>
              <span style={{ marginLeft: '12px', fontSize: '11px', background: 'rgba(255,255,255,0.15)', padding: '2px 8px', borderRadius: '4px', color: 'rgba(255,255,255,0.85)' }}>
                {currentUserRoles[0] || 'Administrator'}
              </span>
            </div>
          </div>

          <div className="admin-portal-header__actions">
            <div className="admin-portal-date">
              <Clock size={14} />
              <span>{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            </div>
            <span className="admin-portal-notifications" title="Notifications">
              <Bell size={18} style={{ cursor: 'pointer', opacity: 0.8 }} />
            </span>
            <div className="admin-portal-identity">
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--brand-teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700 }}>
                {user?.firstName?.[0] || 'A'}
              </div>
              <span style={{ opacity: 0.9, fontWeight: 500 }}>{user?.firstName ? `${user.firstName} ${user.lastName}` : 'Admin User'}</span>
            </div>
            <button
              onClick={handleLogout}
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', opacity: 0.7, padding: '4px 8px' }}
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Container: Responsive Sidebar + Dynamic View */}
      <div className="admin-portal-main">
        <div className="admin-portal-layout">
          {/* Categorized 20-Module Navigation Sidebar */}
          <AdminSidebar
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            userRoles={currentUserRoles}
          />

          {/* Dynamic Module Content View */}
          <div className="admin-portal-content" id="admin-content">
            {activeTab === 'dashboard' && (
              <AdminDashboardView
                operational={operational}
                facilityStatus={facilityStatus}
                appointments={appointments}
                onNavigate={handleSelectTab}
                onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
              />
            )}

            {activeTab === 'patients' && (
              <PatientsView
                patients={patients}
                onAddPatient={handleAddPatient}
              />
            )}

            {activeTab === 'doctors' && (
              <DoctorsView
                doctors={doctors}
                onAddDoctor={handleAddDoctor}
                onDeleteDoctor={handleDeleteDoctor}
                onToggleAccepting={handleToggleAccepting}
              />
            )}

            {activeTab === 'staff' && (
              <StaffView
                staff={staff}
                onAddStaff={handleAddStaff}
                onDeleteStaff={handleDeleteStaff}
              />
            )}

            {activeTab === 'departments' && (
              <DepartmentsView
                departments={departments}
                onAddDepartment={handleAddDepartment}
                onDeleteDepartment={handleDeleteDepartment}
              />
            )}

            {activeTab === 'appointments' && (
              <AppointmentsView
                appointments={appointments}
                onUpdateStatus={handleUpdateAppointmentStatus}
                onBookAppointment={handleBookAppointment}
              />
            )}

            {activeTab === 'ipd' && (
              <IpdView
                admissions={admissions}
                onAdmitPatient={handleAdmitPatient}
                onDischargePatient={handleDischargePatient}
              />
            )}

            {activeTab === 'beds' && (
              <BedsView
                beds={beds}
                wards={wards}
                onAddWard={handleAddWard}
                onAddBed={handleAddBed}
                onUpdateBedStatus={handleUpdateBedStatus}
              />
            )}

            {activeTab === 'pharmacy' && (
              <PharmacyView
                medicines={medicines}
                onAddMedicine={handleAddMedicine}
                onUpdateMedicine={handleUpdateMedicine}
                onDeleteMedicine={handleDeleteMedicine}
                onDispenseQuick={handleDispenseQuick}
              />
            )}

            {activeTab === 'pharmacy-pos' && (
              <PharmacyPosView
                medicines={medicines}
                customers={pharmacyCustomers}
                patients={patients}
                sales={pharmacySales}
                defaultTaxPercent={Number(settings.tax_rate_percent || 5)}
                cart={posCart}
                setCart={setPosCart}
                linkedPrescriptionId={posLinkedRxId}
                setLinkedPrescriptionId={setPosLinkedRxId}
                linkedSaleNotes={posLinkedNotes}
                setLinkedSaleNotes={setPosLinkedNotes}
                onCompleteSale={handleCompletePosSale}
                onCreateCustomer={handleCreatePharmacyCustomer}
                onReturnSale={handleReturnPosSale}
              />
            )}

            {activeTab === 'inventory' && (
              <InventoryView
                inventory={inventory}
                medicines={medicines}
                transactions={pharmacyTransactions}
                onAddBatch={handleAddInventoryBatch}
                onAdjustStock={handleAdjustInventoryStock}
                onAddMedicine={handleAddMedicine}
              />
            )}

            {activeTab === 'purchases' && (
              <PurchasesView
                suppliers={suppliers}
                purchases={purchases}
                medicines={medicines}
                onAddSupplier={handleAddSupplier}
                onCreatePurchase={handleCreatePurchase}
                onReceivePurchase={handleReceivePurchase}
                onAddMedicine={handleAddMedicine}
              />
            )}

            {activeTab === 'pharmacy-rx' && (
              <PharmacyRxView
                prescriptions={pharmacyPrescriptions}
                medicines={medicines}
                patients={patients}
                doctors={doctors}
                onCreatePrescription={handleCreatePharmacyRx}
                onDispenseDirect={handleDispensePharmacyRx}
                onLoadToPos={handleLoadRxToPos}
              />
            )}

            {activeTab === 'pharmacy-ledger' && (
              <PharmacyLedgerView
                customers={pharmacyCustomers}
                patients={patients}
                onCreateCustomer={handleCreatePharmacyCustomer}
                onFetchLedger={(id) => pharmacyApi.getCustomerLedger(id)}
                onRecordPayment={handleRecordCustomerPayment}
              />
            )}

            {activeTab === 'pharmacy-analytics' && (
              <PharmacyAnalyticsView
                analytics={pharmacyAnalytics}
                onRefresh={refreshPharmacyState}
                onNavigate={handleSelectTab}
              />
            )}

            {activeTab === 'laboratory' && (
              <LaboratoryView
                tests={labTests}
                orders={labOrders}
                doctors={doctors}
                onAddTest={handleAddLabTest}
                onDeleteTest={handleDeleteLabTest}
                onOrderTest={handleOrderTest}
                onUploadReport={handleUploadLabReport}
                onDownloadReport={handleDownloadLabReport}
              />
            )}

            {activeTab === 'billing' && (
              <BillingView
                invoices={invoices}
                payments={payments}
                onCreateInvoice={handleCreateInvoice}
                onRecordPayment={handleRecordPayment}
              />
            )}

            {activeTab === 'reports' && (
              <ReportsView />
            )}

            {activeTab === 'users' && (
              <UsersView
                users={users}
                roles={roles}
                onCreateUser={handleCreateUser}
                onToggleStatus={handleToggleUserStatus}
              />
            )}

            {activeTab === 'chatbot' && (
              <ChatbotManagementView canEdit={isSystemAdmin} />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                settings={settings}
                onSaveSettings={handleSaveSettings}
              />
            )}

            {activeTab === 'audit' && (
              <AuditView
                logs={auditLogs}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
