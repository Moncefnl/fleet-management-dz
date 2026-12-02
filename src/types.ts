export type UserRole =
  | 'fleet_commander'    // قائد أسطول (صلاحية كاملة)
  | 'operations_officer'  // مسؤول عمليات
  | 'maintenance_tech'    // فني صيانة
  | 'military_driver'     // سائق عسكري
  // Legacy aliases for backward compatibility
  | 'system_admin'
  | 'admin'
  | 'fleet_manager'
  | 'technician'
  | 'driver';

export type MilitaryRank =
  // الضباط العمداء والسامون
  | 'لواء'
  | 'عميد'
  | 'عقيد'
  | 'مقدم'
  | 'رائد'
  // الضباط الأعوان
  | 'نقيب'
  | 'ملازم أول'
  | 'ملازم'
  // ضباط الصف
  | 'مساعد أول'
  | 'مساعد'
  | 'رئيس رقيب'
  | 'رئيس رقباء'
  | 'رقيب أول'
  | 'رقيب'
  | 'وكيل رقيب'
  // رجال الصف
  | 'عريف أول'
  | 'عريف'
  | 'جندي أول'
  | 'جندي';

export type SecurityClearance = 'TOP_SECRET' | 'SECRET' | 'CONFIDENTIAL' | 'RESTRICTED';

export interface RolePermissions {
  canViewDashboard: boolean;
  canViewAnalytics: boolean;
  canManageVehicles: boolean;       // Create / Edit / Delete
  canEditVehicleStatus: boolean;
  canManageUsers: boolean;
  canViewAuditLogs: boolean;
  canManageSettings: boolean;
  canAssignTechnicians: boolean;
  canApproveMaintenance: boolean;
  canReportFaults: boolean;
  canCreateFaults: boolean;
  canAssignFaults: boolean;
  canUpdateFaultStatus: boolean;
  canResolveFaults: boolean;
  canPerformReviews: boolean;
  canScheduleReviews: boolean;
  canConductReviews: boolean;
  canExportData: boolean;
  canForceSync: boolean;
  canSimulateOffline: boolean;
}

export type TitlePrefix = 'mr' | 'mrs' | 'military_rank';

export interface User {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  titlePrefix?: TitlePrefix;
  email: string;
  role: UserRole;
  roleTitleArabic: string;
  militaryRank?: MilitaryRank;
  militaryId?: string;
  unit?: string;
  clearanceLevel?: SecurityClearance;
  securityClearance?: SecurityClearance;
  avatar: string;
  phone: string;
  department?: string;
  assignedVehiclesCount?: number;
  assignedVehicleId?: string;
  status?: 'active' | 'inactive';
}

export type VehicleStatus = 'active' | 'in_service' | 'needs_maintenance' | 'out_of_order' | 'review_due' | 'review_overdue';

export type FuelType = 'ديزل' | 'بنزين 91' | 'بنزين 95' | 'كهرباء' | 'كهربائي' | 'هجين' | 'هجين (هايبرد)';

export interface Vehicle {
  id: string;
  name: string;
  model: string;
  year: number;
  plateNumber: string;
  plateEnglish: string;
  driverName: string;
  driverId: string;
  driverPhone: string;
  driverLicenseStatus?: 'valid' | 'expired' | 'expiring_soon';
  driverAvatar?: string;
  status: VehicleStatus;
  fuelType: FuelType;
  mileage: number; // in km
  vin: string; // chassis number
  color: string;
  colorHex?: string;
  lastReviewDate: string; // YYYY-MM-DD
  nextReviewDate: string; // YYYY-MM-DD
  healthScore: number; // 0-100%
  image?: string;
  notes?: string;
  department?: string;
  unit?: string;
  militaryClass?: 'tactical' | 'armored' | 'support' | 'command' | 'transport';
  pendingSync?: boolean;
}

export type FaultSeverity = 'simple' | 'low' | 'medium' | 'high' | 'critical';
export type FaultStatus = 'pending' | 'in_progress' | 'fixed' | 'rejected';

export interface Fault {
  id: string;
  vehicleId: string;
  vehicleName: string;
  plateNumber: string;
  responsiblePerson?: string;
  reportedBy?: string;
  reporterRank?: string;
  reporterMilitaryId?: string;
  title: string;
  description: string;
  severity: FaultSeverity;
  status: FaultStatus;
  dateReported: string;
  dateFixed?: string;
  assignedTechnician?: string;
  cost?: number;
  estimatedCost?: number;
  notes?: string;
  pendingSync?: boolean;
  offlineCreated?: boolean;
}

export type ReviewEventType =
  | 'oil_change'
  | 'periodic_inspection'
  | 'brake_check'
  | 'tire_rotation'
  | 'license_renewal'
  | 'annual_audit'
  | 'major_service'
  | 'tactical_readiness_check';

export type ReviewStatus = 'upcoming' | 'completed' | 'overdue' | 'in_progress';

export interface ChecklistItem {
  id: string;
  label?: string;
  title?: string;
  passed: boolean;
  notes?: string;
}

export interface ReviewEvent {
  id: string;
  vehicleId: string;
  vehicleName: string;
  plateNumber: string;
  responsiblePerson: string;
  eventType: ReviewEventType;
  eventTypeNameArabic: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime?: string;
  status: ReviewStatus;
  inspector?: string;
  inspectorRank?: string;
  technicianName?: string;
  cost?: number;
  notes?: string;
  checklist?: ChecklistItem[];
  pendingSync?: boolean;
  offlineUpdated?: boolean;
}

export type NotificationType =
  | 'review_upcoming'
  | 'review_due'
  | 'review_overdue'
  | 'fault_new'
  | 'fault_resolved'
  | 'status_update'
  | 'security_alert'
  | 'offline_sync'
  | 'system';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timeAgo: string;
  timestamp: string;
  read: boolean;
  vehicleId?: string;
  severity?: 'info' | 'warning' | 'error' | 'success';
}

export type ActiveTab =
  | 'dashboard'
  | 'vehicles'
  | 'vehicle_detail'
  | 'faults'
  | 'reviews'
  | 'analytics'
  | 'notifications'
  | 'users'
  | 'audit_logs'
  | 'settings';

export type AuditActionType =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'STATUS_CHANGE'
  | 'INSPECTION'
  | 'AUTH_LOGIN'
  | 'AUTH_LOGOUT'
  | 'SYNC_OFFLINE'
  | 'EXPORT'
  | 'SECURITY_OVERRIDE';

export type AuditCategory = 'SECURITY' | 'OPERATIONS' | 'MAINTENANCE' | 'FLEET' | 'SYSTEM';

export interface AuditLog {
  id: string;
  timestamp: string; // ISO string
  userId: string;
  userName: string;
  userRank: string;
  militaryId: string;
  action: AuditActionType;
  actionArabic: string;
  category: AuditCategory;
  entityType: 'VEHICLE' | 'FAULT' | 'REVIEW' | 'USER' | 'SYSTEM' | 'SECURITY' | 'SYNC';
  entityId: string;
  entityName: string;
  details: string;
  previousState?: Record<string, any>;
  newState?: Record<string, any>;
  ipAddress: string;
  deviceInfo: string;
  severity: 'info' | 'warning' | 'critical' | 'security';
  syncStatus: 'synced' | 'pending_sync';
  hash?: string;
}

export interface OfflineQueueItem {
  id: string;
  actionType:
    | 'create_fault'
    | 'update_fault_status'
    | 'create_review'
    | 'update_review_checklist'
    | 'complete_review'
    | 'update_vehicle_status'
    | 'create_vehicle';
  entityType: 'fault' | 'review' | 'vehicle';
  entityId?: string;
  payload: any;
  timestamp: string;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  retryCount: number;
  errorMessage?: string;
  officerName: string;
  officerRank: string;
  militaryId: string;
}

