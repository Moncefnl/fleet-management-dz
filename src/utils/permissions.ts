import { User, UserRole, RolePermissions, MilitaryRank, SecurityClearance } from '../types';

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  fleet_commander: {
    canViewDashboard: true,
    canViewAnalytics: true,
    canManageVehicles: true,
    canEditVehicleStatus: true,
    canManageUsers: true,
    canViewAuditLogs: true,
    canManageSettings: true,
    canAssignTechnicians: true,
    canApproveMaintenance: true,
    canReportFaults: true,
    canCreateFaults: true,
    canAssignFaults: true,
    canUpdateFaultStatus: true,
    canResolveFaults: true,
    canPerformReviews: true,
    canScheduleReviews: true,
    canConductReviews: true,
    canExportData: true,
    canForceSync: true,
    canSimulateOffline: true,
  },
  system_admin: {
    canViewDashboard: true,
    canViewAnalytics: true,
    canManageVehicles: true,
    canEditVehicleStatus: true,
    canManageUsers: true,
    canViewAuditLogs: true,
    canManageSettings: true,
    canAssignTechnicians: true,
    canApproveMaintenance: true,
    canReportFaults: true,
    canCreateFaults: true,
    canAssignFaults: true,
    canUpdateFaultStatus: true,
    canResolveFaults: true,
    canPerformReviews: true,
    canScheduleReviews: true,
    canConductReviews: true,
    canExportData: true,
    canForceSync: true,
    canSimulateOffline: true,
  },
  operations_officer: {
    canViewDashboard: true,
    canViewAnalytics: true,
    canManageVehicles: true,
    canEditVehicleStatus: true,
    canManageUsers: false,
    canViewAuditLogs: true,
    canManageSettings: false,
    canAssignTechnicians: true,
    canApproveMaintenance: true,
    canReportFaults: true,
    canCreateFaults: true,
    canAssignFaults: true,
    canUpdateFaultStatus: true,
    canResolveFaults: true,
    canPerformReviews: true,
    canScheduleReviews: true,
    canConductReviews: true,
    canExportData: true,
    canForceSync: true,
    canSimulateOffline: true,
  },
  admin: {
    canViewDashboard: true,
    canViewAnalytics: true,
    canManageVehicles: true,
    canEditVehicleStatus: true,
    canManageUsers: false,
    canViewAuditLogs: true,
    canManageSettings: false,
    canAssignTechnicians: true,
    canApproveMaintenance: true,
    canReportFaults: true,
    canCreateFaults: true,
    canAssignFaults: true,
    canUpdateFaultStatus: true,
    canResolveFaults: true,
    canPerformReviews: true,
    canScheduleReviews: true,
    canConductReviews: true,
    canExportData: true,
    canForceSync: true,
    canSimulateOffline: true,
  },
  fleet_manager: {
    canViewDashboard: true,
    canViewAnalytics: true,
    canManageVehicles: true,
    canEditVehicleStatus: true,
    canManageUsers: false,
    canViewAuditLogs: true,
    canManageSettings: false,
    canAssignTechnicians: true,
    canApproveMaintenance: true,
    canReportFaults: true,
    canCreateFaults: true,
    canAssignFaults: true,
    canUpdateFaultStatus: true,
    canResolveFaults: true,
    canPerformReviews: true,
    canScheduleReviews: true,
    canConductReviews: true,
    canExportData: true,
    canForceSync: true,
    canSimulateOffline: true,
  },
  maintenance_tech: {
    canViewDashboard: true,
    canViewAnalytics: false,
    canManageVehicles: false,
    canEditVehicleStatus: true,
    canManageUsers: false,
    canViewAuditLogs: false,
    canManageSettings: false,
    canAssignTechnicians: false,
    canApproveMaintenance: false,
    canReportFaults: true,
    canCreateFaults: true,
    canAssignFaults: false,
    canUpdateFaultStatus: true,
    canResolveFaults: true,
    canPerformReviews: true,
    canScheduleReviews: false,
    canConductReviews: true,
    canExportData: false,
    canForceSync: true,
    canSimulateOffline: true,
  },
  technician: {
    canViewDashboard: true,
    canViewAnalytics: false,
    canManageVehicles: false,
    canEditVehicleStatus: true,
    canManageUsers: false,
    canViewAuditLogs: false,
    canManageSettings: false,
    canAssignTechnicians: false,
    canApproveMaintenance: false,
    canReportFaults: true,
    canCreateFaults: true,
    canAssignFaults: false,
    canUpdateFaultStatus: true,
    canResolveFaults: true,
    canPerformReviews: true,
    canScheduleReviews: false,
    canConductReviews: true,
    canExportData: false,
    canForceSync: true,
    canSimulateOffline: true,
  },
  military_driver: {
    canViewDashboard: false,
    canViewAnalytics: false,
    canManageVehicles: false,
    canEditVehicleStatus: false,
    canManageUsers: false,
    canViewAuditLogs: false,
    canManageSettings: false,
    canAssignTechnicians: false,
    canApproveMaintenance: false,
    canReportFaults: true,
    canCreateFaults: true,
    canAssignFaults: false,
    canUpdateFaultStatus: false,
    canResolveFaults: false,
    canPerformReviews: false,
    canScheduleReviews: false,
    canConductReviews: false,
    canExportData: false,
    canForceSync: true,
    canSimulateOffline: true,
  },
  driver: {
    canViewDashboard: false,
    canViewAnalytics: false,
    canManageVehicles: false,
    canEditVehicleStatus: false,
    canManageUsers: false,
    canViewAuditLogs: false,
    canManageSettings: false,
    canAssignTechnicians: false,
    canApproveMaintenance: false,
    canReportFaults: true,
    canCreateFaults: true,
    canAssignFaults: false,
    canUpdateFaultStatus: false,
    canResolveFaults: false,
    canPerformReviews: false,
    canScheduleReviews: false,
    canConductReviews: false,
    canExportData: false,
    canForceSync: true,
    canSimulateOffline: true,
  },
};

export interface RankCategoryInfo {
  id: 'senior_officers' | 'junior_officers' | 'nco_officers' | 'enlisted_ranks';
  titleArabic: string;
  categoryDesc: string;
  ranks: MilitaryRank[];
  defaultRole: UserRole;
  defaultRoleTitle: string;
  scopeSummary: string;
  badgeStyle: string;
}

export const ALGERIAN_RANK_CATEGORIES: RankCategoryInfo[] = [
  {
    id: 'senior_officers',
    titleArabic: 'الضباط العمداء والسامون (القادة)',
    categoryDesc: 'لواء، عميد، عقيد، مقدم، رائد',
    ranks: ['لواء', 'عميد', 'عقيد', 'مقدم', 'رائد'],
    defaultRole: 'fleet_commander',
    defaultRoleTitle: 'قائد الأسطول (صلاحيات كاملة)',
    scopeSummary: 'صلاحيات كاملة لإدارة النظام، اعتماد التقارير والشطب، والاطلاع على الإحصائيات وسجلات التدقيق (Audit Logs)',
    badgeStyle: 'bg-emerald-950/70 text-emerald-300 border-emerald-700/50',
  },
  {
    id: 'junior_officers',
    titleArabic: 'الضباط الأعوان',
    categoryDesc: 'نقيب، ملازم أول، ملازم',
    ranks: ['نقيب', 'ملازم أول', 'ملازم'],
    defaultRole: 'operations_officer',
    defaultRoleTitle: 'مسؤول العمليات والتحركات',
    scopeSummary: 'إدارة العمليات التكتيكية، جدولة المراجعات والفحوصات، ومتابعة وتكليف بلاغات الأعطال',
    badgeStyle: 'bg-blue-950/70 text-blue-300 border-blue-700/50',
  },
  {
    id: 'nco_officers',
    titleArabic: 'ضباط الصف',
    categoryDesc: 'مساعد أول، مساعد / رئيس رقيب، رقيب أول، رقيب، وكيل رقيب',
    ranks: ['مساعد أول', 'مساعد', 'رئيس رقيب', 'رئيس رقباء', 'رقيب أول', 'رقيب', 'وكيل رقيب'],
    defaultRole: 'maintenance_tech',
    defaultRoleTitle: 'فني صيانة معتمد / فحص فني',
    scopeSummary: 'تسجيل الأعطال، الفحص الدوري الشامل للمركبات، ومتابعة قطع الغيار والصلاحية الفنية',
    badgeStyle: 'bg-amber-950/70 text-amber-300 border-amber-700/50',
  },
  {
    id: 'enlisted_ranks',
    titleArabic: 'رجال الصف',
    categoryDesc: 'عريف أول، عريف، جندي أول، جندي',
    ranks: ['عريف أول', 'عريف', 'جندي أول', 'جندي'],
    defaultRole: 'military_driver',
    defaultRoleTitle: 'سائق عسكري / حامل عهدة',
    scopeSummary: 'تسجيل حالة المركبة اليومية، إدخال بيانات الاستخدام، وقراءة العداد والبلاغات الميدانية',
    badgeStyle: 'bg-zinc-800 text-zinc-300 border-zinc-700',
  },
];

export const getRankCategory = (rank?: MilitaryRank): RankCategoryInfo => {
  if (!rank) return ALGERIAN_RANK_CATEGORIES[3];
  const found = ALGERIAN_RANK_CATEGORIES.find((cat) => (cat.ranks as string[]).includes(rank));
  return found || ALGERIAN_RANK_CATEGORIES[3];
};

export const getDefaultRoleForRank = (rank?: MilitaryRank): UserRole => {
  return getRankCategory(rank).defaultRole;
};

export const normalizeRole = (role: UserRole): 'fleet_commander' | 'operations_officer' | 'maintenance_tech' | 'military_driver' => {
  if (role === 'fleet_commander' || role === 'system_admin') return 'fleet_commander';
  if (role === 'operations_officer' || role === 'admin' || role === 'fleet_manager') return 'operations_officer';
  if (role === 'maintenance_tech' || role === 'technician') return 'maintenance_tech';
  return 'military_driver';
};

export const hasPermission = (user: User | null | undefined, permission: keyof RolePermissions): boolean => {
  if (!user) return false;
  const permissions = ROLE_PERMISSIONS[user.role] || ROLE_PERMISSIONS.military_driver;
  return permissions[permission] ?? false;
};

export const getRoleMeta = (role: UserRole) => {
  const norm = normalizeRole(role);
  switch (norm) {
    case 'fleet_commander':
      return {
        label: 'قائد الأسطول',
        description: 'صلاحيات قيادية كاملة، إدارة المستخدمين، وسجلات التدقيق الأمني',
        bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        icon: 'shield_person',
        level: 4,
      };
    case 'operations_officer':
      return {
        label: 'مسؤول عمليات',
        description: 'إدارة تحركات الأسطول، توزيع المهام، الجداول والتقارير التحليلية',
        bg: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
        badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        icon: 'military_tech',
        level: 3,
      };
    case 'maintenance_tech':
      return {
        label: 'فني صيانة عسكري',
        description: 'استلام أوامر الصيانة، الفحص الدوري والميداني، وإغلاق بلاغات الأعطال',
        bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        icon: 'build',
        level: 2,
      };
    case 'military_driver':
    default:
      return {
        label: 'سائق عسكري',
        description: 'تسجيل بلاغات الأعطال الميدانية، فحص المركبة، وتسجيل قراءات العداد',
        bg: 'bg-zinc-500/10 text-zinc-300 border-zinc-500/30',
        badgeColor: 'bg-zinc-500/20 text-zinc-300 border-zinc-500/40',
        icon: 'directions_car',
        level: 1,
      };
  }
};

export const getClearanceMeta = (clearance?: SecurityClearance) => {
  switch (clearance) {
    case 'TOP_SECRET':
      return {
        label: 'سري للغاية',
        bg: 'bg-rose-950/60 text-rose-300 border-rose-600/40',
        badge: 'bg-rose-500 text-white',
      };
    case 'SECRET':
      return {
        label: 'سري',
        bg: 'bg-amber-950/60 text-amber-300 border-amber-600/40',
        badge: 'bg-amber-500 text-white',
      };
    case 'CONFIDENTIAL':
      return {
        label: 'خاص / مقيد',
        bg: 'bg-blue-950/60 text-blue-300 border-blue-600/40',
        badge: 'bg-blue-500 text-white',
      };
    case 'RESTRICTED':
    default:
      return {
        label: 'عادي / مصرح',
        bg: 'bg-zinc-800 text-zinc-300 border-zinc-700',
        badge: 'bg-zinc-600 text-white',
      };
  }
};

export const getClearanceForRole = (role: UserRole): SecurityClearance => {
  const norm = normalizeRole(role);
  switch (norm) {
    case 'fleet_commander':
      return 'TOP_SECRET';
    case 'operations_officer':
      return 'SECRET';
    case 'maintenance_tech':
      return 'CONFIDENTIAL';
    case 'military_driver':
    default:
      return 'RESTRICTED';
  }
};

export const createInitialsAvatar = (name: string): string => {
  const cleaned = name.replace(/\//g, ' ').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0] || ''}${parts[1][0] || ''}`
      : (parts[0] || 'م').slice(0, 2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#064e3b"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ecfdf5" font-family="Cairo, Tajawal, sans-serif" font-size="44" font-weight="700">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

