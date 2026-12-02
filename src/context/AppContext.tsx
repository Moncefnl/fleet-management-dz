import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  User,
  Vehicle,
  Fault,
  ReviewEvent,
  AppNotification,
  ActiveTab,
  VehicleStatus,
  FaultStatus,
  ReviewStatus,
  AuditLog,
  OfflineQueueItem,
  RolePermissions,
  MilitaryRank,
  TitlePrefix,
  UserRole,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_VEHICLES,
  INITIAL_FAULTS,
  INITIAL_REVIEWS,
  INITIAL_NOTIFICATIONS,
  INITIAL_AUDIT_LOGS,
} from '../data/mockData';
import {
  ROLE_PERMISSIONS,
  hasPermission as checkUserPermission,
  normalizeRole,
  getDefaultRoleForRank,
  getRoleMeta,
  getClearanceForRole,
  createInitialsAvatar,
} from '../utils/permissions';
import {
  getOfflineQueue,
  saveOfflineQueue,
  enqueueOfflineAction,
  removeQueueItem,
  clearSyncedItems,
  generateAuditHash,
} from '../utils/offlineManager';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error' | 'warning';
}

export interface RegisterAccountPayload {
  titlePrefix: TitlePrefix;
  militaryRank?: MilitaryRank;
  role?: UserRole;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthResult {
  success: boolean;
  error?: string;
  user?: User;
}

export interface OtpRequestResult {
  success: boolean;
  error?: string;
  code?: string;
  maskedEmail?: string;
  expiresInSeconds?: number;
  resendCooldownSeconds?: number;
  retryAfterSeconds?: number;
}

interface AppContextType {
  // Users & Auth
  currentUser: User;
  users: User[];
  setCurrentUser: (user: User) => void;
  switchUserRole: (userId: string) => void;
  addUser: (user: Omit<User, 'id'>, password?: string) => void;
  isLoggedIn: boolean;
  login: (identifier: string, password: string, rememberMe?: boolean) => Promise<AuthResult>;
  registerAccount: (payload: RegisterAccountPayload) => Promise<AuthResult>;
  requestPasswordResetOtp: (identifier: string) => Promise<OtpRequestResult>;
  verifyOtpAndResetPassword: (identifier: string, otp: string, newPassword: string) => Promise<AuthResult>;
  logout: () => void;
  showLoginModal: boolean;
  setShowLoginModal: (show: boolean) => void;

  // RBAC & Permissions
  userPermissions: RolePermissions;
  hasPermission: (permission: keyof RolePermissions) => boolean;

  // Navigation
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedVehicleId: string | null;
  setSelectedVehicleId: (id: string | null) => void;
  viewVehicleDetail: (id: string) => void;

  // Theme
  isDarkMode: boolean;
  toggleDarkMode: () => void;

  // Data Collections
  vehicles: Vehicle[];
  faults: Fault[];
  reviews: ReviewEvent[];
  notifications: AppNotification[];
  auditLogs: AuditLog[];

  // Vehicle Actions
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  updateVehicle: (id: string, updates: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;

  // Fault Actions
  addFault: (fault: Omit<Fault, 'id' | 'dateReported'>) => void;
  updateFaultStatus: (id: string, status: FaultStatus) => void;
  assignFaultTechnician: (id: string, technicianName: string) => void;
  deleteFault: (id: string) => void;

  // Review Actions
  addReview: (review: Omit<ReviewEvent, 'id'>) => void;
  updateReviewStatus: (id: string, status: ReviewStatus) => void;
  toggleChecklistItem: (reviewId: string, checklistItemId: string) => void;
  completeReview: (reviewId: string) => void;
  deleteReview: (id: string) => void;

  // Audit Logs Actions
  addAuditLog: (log: Omit<AuditLog, 'id' | 'timestamp' | 'userId' | 'userName' | 'userRank' | 'militaryId' | 'hash'> & { customUser?: User }) => void;
  clearAuditLogs: () => void;

  // Offline & Field Sync State
  isOnline: boolean;
  isSimulatingOffline: boolean;
  toggleSimulateOffline: () => void;
  offlineQueue: OfflineQueueItem[];
  pendingOfflineCount: number;
  isSyncing: boolean;
  triggerManualSync: () => Promise<void>;
  offlineSyncModalOpen: boolean;
  setOfflineSyncModalOpen: (open: boolean) => void;

  // Notification Actions
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  addNotification: (notification: Omit<AppNotification, 'id' | 'timestamp' | 'timeAgo'>) => void;
  deleteNotification: (id: string) => void;

  // Search & Filters
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Modals & Drawers
  vehicleModalOpen: boolean;
  setVehicleModalOpen: (open: boolean) => void;
  editingVehicle: Vehicle | null;
  setEditingVehicle: (vehicle: Vehicle | null) => void;

  faultModalOpen: boolean;
  setFaultModalOpen: (open: boolean) => void;
  presetVehicleForFault: Vehicle | null;
  setPresetVehicleForFault: (vehicle: Vehicle | null) => void;

  reviewModalOpen: boolean;
  setReviewModalOpen: (open: boolean) => void;
  presetVehicleForReview: Vehicle | null;
  setPresetVehicleForReview: (vehicle: Vehicle | null) => void;

  checklistDrawerOpen: boolean;
  setChecklistDrawerOpen: (open: boolean) => void;
  selectedReviewForChecklist: ReviewEvent | null;
  setSelectedReviewForChecklist: (review: ReviewEvent | null) => void;

  // Toast & Utilities
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'info' | 'error' | 'warning') => void;
  removeToast: (id: string) => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEYS = {
  USERS: 'fleet_mgmt_users_v2',
  CURRENT_USER_ID: 'fleet_mgmt_current_user_id_v2',
  VEHICLES: 'fleet_mgmt_vehicles_v2',
  FAULTS: 'fleet_mgmt_faults_v2',
  REVIEWS: 'fleet_mgmt_reviews_v2',
  NOTIFICATIONS: 'fleet_mgmt_notifications_v2',
  AUDIT_LOGS: 'fleet_mgmt_audit_logs_v2',
  THEME: 'fleet_mgmt_theme_v2',
  OFFLINE_ACCOUNTS: 'fleet_mgmt_offline_accounts_v2',
};

interface OfflineAccountCredential {
  userId: string;
  email: string;
  militaryId?: string;
  salt: string;
  verifier: string;
  userSnapshot?: User;
  passwordResetLocally?: boolean;
}

function generateLocalSalt(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

async function computeLocalVerifier(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic multi-round hash when WebCrypto is unavailable in non-HTTPS WebViews
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let round = 0; round < 64; round++) {
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      h1 = Math.imul(h1 ^ (ch + round), 0x01000193);
      h2 = Math.imul(h2 ^ ((ch << 3) + round), 0x85ebca6b);
    }
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function readOfflineAccounts(): OfflineAccountCredential[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.OFFLINE_ACCOUNTS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('[Auth] Failed to parse local offline accounts cache:', err);
    return [];
  }
}

function saveOfflineAccounts(accounts: OfflineAccountCredential[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEYS.OFFLINE_ACCOUNTS, JSON.stringify(accounts));
  } catch (err) {
    console.error('[Auth] Failed to persist local offline accounts cache:', err);
  }
}

function readStoredUsersFallback(): User[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.USERS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function isBackendUnavailableResponse(response: Response): boolean {
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (response.status === 404 || response.status === 405 || response.status === 502 || response.status === 503) {
    return true;
  }
  if (!contentType.includes('application/json')) {
    return true;
  }
  return false;
}

function normalizeAlgerianPhoneDigits(rawPhone: string): string {
  let digits = rawPhone.replace(/\D/g, '');
  if (digits.startsWith('00213')) {
    digits = digits.slice(5);
  } else if (digits.startsWith('213') && digits.length >= 12) {
    digits = digits.slice(3);
  }
  return digits.replace(/^0+/, '');
}

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.THEME);
    return saved !== null ? saved === 'dark' : true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      root.classList.remove('light');
      localStorage.setItem(LOCAL_STORAGE_KEYS.THEME, 'dark');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
      localStorage.setItem(LOCAL_STORAGE_KEYS.THEME, 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  // Clean up legacy plain-session & legacy local OTP keys on startup
  useEffect(() => {
    localStorage.removeItem('fleet_mgmt_auth_credentials_v2');
    localStorage.removeItem('fleet_mgmt_session_v2');
    localStorage.removeItem('fleet_mgmt_offline_otp_v2');
    sessionStorage.removeItem('fleet_mgmt_session_v2');
    sessionStorage.removeItem('fleet_mgmt_emailjs_otp_v3');
  }, []);

  // Users & Auth State (Bearer token stored strictly in React memory)
  const [users, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.USERS);
      return saved ? JSON.parse(saved) : INITIAL_USERS;
    } catch (err) {
      console.error('[Auth] Failed to read users from localStorage:', err);
      return INITIAL_USERS;
    }
  });

  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    return localStorage.getItem(LOCAL_STORAGE_KEYS.CURRENT_USER_ID) || INITIAL_USERS[0].id;
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);

  const currentUser = users.find((u) => u.id === currentUserId) || users[0];
  const userPermissions = ROLE_PERMISSIONS[currentUser.role] || ROLE_PERMISSIONS.military_driver;

  const hasPermission = (permission: keyof RolePermissions): boolean => {
    return checkUserPermission(currentUser, permission);
  };

  const upsertLocalUser = (user: User) => {
    setUsers((prev) => {
      const exists = prev.some((u) => u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase());
      const next = exists
        ? prev.map((u) => (u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase() ? user : u))
        : [...prev, user];
      localStorage.setItem(LOCAL_STORAGE_KEYS.USERS, JSON.stringify(next));
      return next;
    });
  };

  const setCurrentUser = (user: User) => {
    setCurrentUserId(user.id);
    localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_USER_ID, user.id);
    showToast(`تم التبديل إلى: ${user.name} (${user.roleTitleArabic})`, 'info');

    // Add Audit Log for Role Switch
    addAuditLog({
      action: 'AUTH_LOGIN',
      actionArabic: 'تبديل جلسة المستخدم العسكرية',
      category: 'SECURITY',
      entityType: 'USER',
      entityId: user.id,
      entityName: user.name,
      details: `تبديل الجلسة إلى ${user.militaryRank || ''} ${user.name} - ${user.roleTitleArabic} (${user.militaryId || 'N/A'})`,
      severity: 'info',
      syncStatus: isOnline ? 'synced' : 'pending_sync',
      ipAddress: '10.14.22.105',
      deviceInfo: 'Command Terminal / Session Switcher',
      customUser: user,
    });
  };

  const switchUserRole = (userId: string) => {
    const targetUser = users.find((u) => u.id === userId);
    if (targetUser) {
      setCurrentUser(targetUser);
    }
  };

  const addUser = (userData: Omit<User, 'id'>, password?: string) => {
    if (!hasPermission('canManageUsers')) {
      showToast('ليس لديك تصريح أمني لإضافة مستخدمين جدد للنظام', 'error');
      return;
    }

    const newUser: User = {
      ...userData,
      id: `u-${Date.now()}`,
      avatar: userData.avatar || createInitialsAvatar(userData.name),
    };
    const updated = [...users, newUser];
    setUsers(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.USERS, JSON.stringify(updated));

    if (authToken) {
      void fetch('/api/auth/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ ...userData, password }),
      }).catch((err) => {
        console.error('[Auth] Failed to sync new user to backend:', err);
      });
    }

    showToast(`تم إضافة المستخدم ${newUser.name} وتعيين الصلاحيات`, 'success');

    // Audit Log
    addAuditLog({
      action: 'CREATE',
      actionArabic: 'إضافة حساب عسكري جديد',
      category: 'SECURITY',
      entityType: 'USER',
      entityId: newUser.id,
      entityName: newUser.name,
      details: `تم منح الحساب رتبة ${newUser.militaryRank || 'غير محدد'} ودور ${newUser.roleTitleArabic} في وحدة ${newUser.unit || 'القيادة العامة'}.`,
      newState: { name: newUser.name, role: newUser.role, militaryId: newUser.militaryId, rank: newUser.militaryRank },
      severity: 'security',
      syncStatus: isOnline ? 'synced' : 'pending_sync',
      ipAddress: '10.14.22.105',
      deviceInfo: 'Command Terminal',
    });
  };

  const findLocalCredential = (rawIdentifier: string): OfflineAccountCredential | undefined => {
    const lookupEmail = rawIdentifier.trim().toLowerCase();
    const lookupMilitaryId = rawIdentifier.trim().toUpperCase();
    const offlineAccounts = readOfflineAccounts();

    return offlineAccounts.find(
      (acc) =>
        acc.email.trim().toLowerCase() === lookupEmail ||
        (acc.militaryId && acc.militaryId.trim().toUpperCase() === lookupMilitaryId)
    );
  };

  const resolveLocalUserProfile = (cred: OfflineAccountCredential): User | undefined => {
    const emailNorm = cred.email.trim().toLowerCase();
    const milNorm = cred.militaryId ? cred.militaryId.trim().toUpperCase() : '';
    const storedUsers = readStoredUsersFallback();
    const combined = [...users, ...storedUsers];

    return (
      combined.find(
        (u) =>
          u.id === cred.userId ||
          u.email.trim().toLowerCase() === emailNorm ||
          (milNorm && u.militaryId && u.militaryId.trim().toUpperCase() === milNorm)
      ) || cred.userSnapshot
    );
  };

  const attemptLocalLogin = async (normalizedIdentifier: string, password: string): Promise<AuthResult> => {
    const matchedCred = findLocalCredential(normalizedIdentifier);

    if (!matchedCred) {
      return {
        success: false,
        error: 'لم يتم العثور على حساب محلي مطابق لهذا البريد الإلكتروني أو الرقم العسكري. يرجى إنشاء حساب جديد أولاً.',
      };
    }

    const computedVerifier = await computeLocalVerifier(password, matchedCred.salt);
    if (computedVerifier !== matchedCred.verifier) {
      return {
        success: false,
        error: 'كلمة المرور غير صحيحة للحساب المسجل محلياً.',
      };
    }

    const matchedUser = resolveLocalUserProfile(matchedCred);
    if (!matchedUser) {
      return {
        success: false,
        error: 'ملف المستخدم المحلي غير مكتمل. يرجى إنشاء حساب جديد.',
      };
    }

    upsertLocalUser(matchedUser);
    setAuthToken(null);
    setCurrentUserId(matchedUser.id);
    localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_USER_ID, matchedUser.id);
    setIsLoggedIn(true);
    setShowLoginModal(false);
    setActiveTabState('dashboard');

    addAuditLog({
      action: 'AUTH_LOGIN',
      actionArabic: 'تسجيل دخول محلي موثق',
      category: 'SECURITY',
      entityType: 'SECURITY',
      entityId: matchedUser.id,
      entityName: matchedUser.name,
      details: `تسجيل دخول محلي ناجح للحساب ${matchedUser.email} (${matchedUser.roleTitleArabic}).`,
      severity: 'info',
      syncStatus: isOnline ? 'synced' : 'pending_sync',
      ipAddress: 'OFFLINE_LOCAL',
      deviceInfo: 'Local Storage Auth',
      customUser: matchedUser,
    });

    showToast(`مرحباً بك، ${matchedUser.name}`, 'success');
    return { success: true, user: matchedUser };
  };

  const login = async (identifier: string, password: string): Promise<AuthResult> => {
    const normalizedIdentifier = identifier.trim();
    if (!normalizedIdentifier || !password) {
      return { success: false, error: 'يرجى إدخال البريد الإلكتروني أو الرقم العسكري وكلمة المرور' };
    }

    const existingLocalCred = findLocalCredential(normalizedIdentifier);
    if (existingLocalCred?.passwordResetLocally) {
      return attemptLocalLogin(normalizedIdentifier, password);
    }

    if (!isOnline) {
      return attemptLocalLogin(normalizedIdentifier, password);
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: normalizedIdentifier, password }),
      });

      if (isBackendUnavailableResponse(response)) {
        console.warn('[Auth] Login endpoint returned non-JSON or unavailable status:', response.status);
        return attemptLocalLogin(normalizedIdentifier, password);
      }

      const data = await response.json().catch((parseErr) => {
        console.error('[Auth] Failed to parse login JSON response:', parseErr);
        return null;
      });

      if (!data) {
        return {
          success: false,
          error: `استجابة غير صالحة من الخادم أثناء تسجيل الدخول (رمز الحالة: ${response.status})`,
        };
      }

      if (!response.ok || !data.success || !data.user || !data.token) {
        // If user was created locally (e.g. while offline or on Android APK) and server lacks that record, verify against local storage
        const localCred = findLocalCredential(normalizedIdentifier);
        if (localCred) {
          const localAttempt = await attemptLocalLogin(normalizedIdentifier, password);
          if (localAttempt.success) {
            return localAttempt;
          }
          return localAttempt;
        }

        console.error('[Auth] Login rejected by server:', { status: response.status, data });
        return {
          success: false,
          error: data.error || `تعذر تسجيل الدخول (رمز الخطأ: ${response.status})`,
        };
      }

      const authenticatedUser: User = {
        ...data.user,
        email: String(data.user.email || '').trim().toLowerCase(),
        militaryId: data.user.militaryId ? String(data.user.militaryId).trim().toUpperCase() : undefined,
      };
      upsertLocalUser(authenticatedUser);

      // Keep local offline credential synced for offline WebView re-login
      const salt = generateLocalSalt();
      const verifier = await computeLocalVerifier(password, salt);
      const offlineAccounts = readOfflineAccounts().filter(
        (acc) => acc.email.trim().toLowerCase() !== authenticatedUser.email
      );
      offlineAccounts.push({
        userId: authenticatedUser.id,
        email: authenticatedUser.email,
        militaryId: authenticatedUser.militaryId,
        salt,
        verifier,
        userSnapshot: authenticatedUser,
      });
      saveOfflineAccounts(offlineAccounts);

      setAuthToken(data.token);
      setCurrentUserId(authenticatedUser.id);
      localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_USER_ID, authenticatedUser.id);
      setIsLoggedIn(true);
      setShowLoginModal(false);
      setActiveTabState('dashboard');

      addAuditLog({
        action: 'AUTH_LOGIN',
        actionArabic: 'تسجيل دخول موثق للمنظومة',
        category: 'SECURITY',
        entityType: 'SECURITY',
        entityId: authenticatedUser.id,
        entityName: authenticatedUser.name,
        details: `تسجيل دخول ناجح للحساب ${authenticatedUser.email} (${authenticatedUser.roleTitleArabic}).`,
        severity: 'info',
        syncStatus: isOnline ? 'synced' : 'pending_sync',
        ipAddress: '10.14.22.105',
        deviceInfo: 'Web Auth Portal',
        customUser: authenticatedUser,
      });

      showToast(`مرحباً بك، ${authenticatedUser.name}`, 'success');
      return { success: true, user: authenticatedUser };
    } catch (err) {
      console.error('[Auth] Network error during login, trying local fallback:', err);
      return attemptLocalLogin(normalizedIdentifier, password);
    }
  };

  const createLocalFallbackAccount = async (payload: RegisterAccountPayload): Promise<AuthResult> => {
    const cleanFirst = payload.firstName.trim();
    const cleanLast = payload.lastName.trim();
    const cleanEmail = payload.email.trim().toLowerCase();
    const cleanPhoneDigits = normalizeAlgerianPhoneDigits(payload.phone);

    const offlineAccounts = readOfflineAccounts();
    const storedUsers = readStoredUsersFallback();
    const duplicateInUsers = [...users, ...storedUsers].some(
      (u) => u.email.trim().toLowerCase() === cleanEmail
    );
    const duplicateInCreds = offlineAccounts.some(
      (c) => c.email.trim().toLowerCase() === cleanEmail
    );

    if (duplicateInUsers || duplicateInCreds) {
      return {
        success: false,
        error: 'هذا البريد الإلكتروني مسجل مسبقاً في النظام المحلي، يمكنك تسجيل الدخول مباشرة.',
      };
    }

    const assignedRole: UserRole =
      payload.role ||
      (payload.militaryRank ? getDefaultRoleForRank(payload.militaryRank) : 'operations_officer');

    const roleMeta = getRoleMeta(assignedRole);
    const clearance = getClearanceForRole(assignedRole);
    const generatedId = `DZ-${Math.floor(100000 + Math.random() * 900000)}`.toUpperCase();
    const resolvedTitlePrefix: TitlePrefix = payload.militaryRank
      ? 'military_rank'
      : payload.titlePrefix || 'military_rank';
    const displayName = payload.militaryRank
      ? `${payload.militaryRank} / ${cleanFirst} ${cleanLast}`
      : `${resolvedTitlePrefix === 'mrs' ? 'السيدة' : 'السيد'} ${cleanFirst} ${cleanLast}`;

    const newUser: User = {
      id: `u-local-${Date.now()}`,
      name: displayName,
      firstName: cleanFirst,
      lastName: cleanLast,
      titlePrefix: resolvedTitlePrefix,
      email: cleanEmail,
      role: assignedRole,
      roleTitleArabic: roleMeta.label,
      militaryRank: payload.militaryRank || undefined,
      militaryId: generatedId,
      unit: 'قيادة الأسطول والعمليات - الوضع المحلي',
      department: 'قيادة الأسطول والعمليات',
      clearanceLevel: clearance,
      securityClearance: clearance,
      phone: `+213 ${cleanPhoneDigits}`,
      avatar: createInitialsAvatar(`${cleanFirst} ${cleanLast}`),
      assignedVehiclesCount: 0,
      status: 'active',
    };

    const salt = generateLocalSalt();
    const verifier = await computeLocalVerifier(payload.password, salt);

    saveOfflineAccounts([
      ...offlineAccounts,
      {
        userId: newUser.id,
        email: cleanEmail,
        militaryId: generatedId,
        salt,
        verifier,
        userSnapshot: newUser,
      },
    ]);

    upsertLocalUser(newUser);
    setAuthToken(null);
    setCurrentUserId(newUser.id);
    localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_USER_ID, newUser.id);
    setIsLoggedIn(true);
    setShowLoginModal(false);
    setActiveTabState('dashboard');

    addAuditLog({
      action: 'CREATE',
      actionArabic: 'إنشاء حساب محلي (دون اتصال بالخادم)',
      category: 'SECURITY',
      entityType: 'USER',
      entityId: newUser.id,
      entityName: newUser.name,
      details: `تم إنشاء حساب محلي (${newUser.email} | ${generatedId}) بصلاحية ${newUser.roleTitleArabic}.`,
      newState: { email: newUser.email, role: newUser.role, militaryId: newUser.militaryId },
      severity: 'security',
      syncStatus: 'pending_sync',
      ipAddress: 'OFFLINE_LOCAL',
      deviceInfo: 'Local Storage / WebView Fallback',
      customUser: newUser,
    });

    showToast(`تم إنشاء الحساب وحفظه محلياً! رقمك العسكري: ${generatedId}`, 'success');
    return { success: true, user: newUser };
  };

  const registerAccount = async (payload: RegisterAccountPayload): Promise<AuthResult> => {
    const cleanFirst = (payload.firstName || '').trim();
    const cleanLast = (payload.lastName || '').trim();
    const cleanEmail = (payload.email || '').trim().toLowerCase();
    const cleanPhoneDigits = normalizeAlgerianPhoneDigits(payload.phone || '');

    if (!cleanFirst || !cleanLast) {
      return { success: false, error: 'يرجى إدخال الاسم الأول واللقب بشكل صحيح.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, error: 'صيغة البريد الإلكتروني غير صحيحة (مثال: name@domain.dz).' };
    }
    if (cleanPhoneDigits.length < 9 || cleanPhoneDigits.length > 10) {
      return { success: false, error: 'يرجى إدخال رقم هاتف جزائري صحيح مكون من 9 أرقام بعد (+213).' };
    }
    if (!payload.password || payload.password.length < 6) {
      return { success: false, error: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.' };
    }

    const normalizedPayload: RegisterAccountPayload = {
      ...payload,
      firstName: cleanFirst,
      lastName: cleanLast,
      email: cleanEmail,
      phone: cleanPhoneDigits,
    };

    if (!isOnline) {
      console.warn('[Auth] Offline mode active; creating local account.');
      return createLocalFallbackAccount(normalizedPayload);
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(normalizedPayload),
      });

      if (isBackendUnavailableResponse(response)) {
        console.warn('[Auth] Register endpoint unavailable or returned non-JSON, falling back to local account:', {
          status: response.status,
          contentType: response.headers.get('content-type'),
        });
        return createLocalFallbackAccount(normalizedPayload);
      }

      const data = await response.json().catch((parseErr) => {
        console.error('[Auth] Failed to parse register JSON response:', parseErr);
        return null;
      });

      if (!data) {
        return {
          success: false,
          error: `استجابة غير متوقعة من الخادم أثناء إنشاء الحساب (رمز الحالة: ${response.status}).`,
        };
      }

      if (!response.ok || !data.success || !data.user || !data.token) {
        console.error('[Auth] Registration rejected by server:', {
          status: response.status,
          error: data.error,
          data,
        });
        return {
          success: false,
          error: data.error || `تعذر إتمام إنشاء الحساب من الخادم (رمز الخطأ: ${response.status}).`,
        };
      }

      const newUser: User = {
        ...data.user,
        email: String(data.user.email || cleanEmail).trim().toLowerCase(),
        militaryId: data.user.militaryId ? String(data.user.militaryId).trim().toUpperCase() : undefined,
      };
      upsertLocalUser(newUser);

      // Save local verifier so user can sign in locally/offline anytime
      const salt = generateLocalSalt();
      const verifier = await computeLocalVerifier(payload.password, salt);
      const offlineAccounts = readOfflineAccounts().filter(
        (acc) => acc.email.trim().toLowerCase() !== newUser.email
      );
      offlineAccounts.push({
        userId: newUser.id,
        email: newUser.email,
        militaryId: newUser.militaryId,
        salt,
        verifier,
        userSnapshot: newUser,
      });
      saveOfflineAccounts(offlineAccounts);

      setAuthToken(data.token);
      setCurrentUserId(newUser.id);
      localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_USER_ID, newUser.id);
      setIsLoggedIn(true);
      setShowLoginModal(false);
      setActiveTabState('dashboard');

      addAuditLog({
        action: 'CREATE',
        actionArabic: 'إنشاء حساب مستخدم جديد وتسجيل الدخول',
        category: 'SECURITY',
        entityType: 'USER',
        entityId: newUser.id,
        entityName: newUser.name,
        details: `تسجيل حساب جديد (${newUser.email}) بصلاحية ${newUser.roleTitleArabic} ورقم تعريفي ${newUser.militaryId || 'N/A'}.`,
        newState: { email: newUser.email, role: newUser.role, militaryId: newUser.militaryId },
        severity: 'security',
        syncStatus: isOnline ? 'synced' : 'pending_sync',
        ipAddress: '10.14.22.105',
        deviceInfo: 'Web Registration Portal',
        customUser: newUser,
      });

      showToast(`تم إنشاء حسابك بنجاح! رقمك العسكري: ${newUser.militaryId || ''}`, 'success');
      return { success: true, user: newUser };
    } catch (err) {
      console.error('[Auth] Network/API error during registration, activating local fallback:', err);
      return createLocalFallbackAccount(normalizedPayload);
    }
  };

  const requestPasswordResetOtp = async (identifier: string): Promise<OtpRequestResult> => {
    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier) {
      return { success: false, error: 'يرجى إدخال البريد الإلكتروني أو الرقم العسكري المسجل' };
    }

    if (!isOnline || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      return {
        success: false,
        code: 'OFFLINE',
        error: 'تعذر إرسال رمز التحقق لعدم توفر اتصال بالإنترنت. يرجى التحقق من الشبكة والمحاولة مجدداً.',
      };
    }

    const cleanEmail = cleanIdentifier.toLowerCase();
    const cleanMilitaryId = cleanIdentifier.toUpperCase();
    const localCred = findLocalCredential(cleanIdentifier);
    const storedUsers = readStoredUsersFallback();
    const allUsers = [...users, ...storedUsers];
    const matchedUser =
      (localCred ? resolveLocalUserProfile(localCred) : undefined) ||
      allUsers.find(
        (u) =>
          u.email.trim().toLowerCase() === cleanEmail ||
          (u.militaryId && u.militaryId.trim().toUpperCase() === cleanMilitaryId)
      );

    const fallbackEmail = (localCred?.email || matchedUser?.email || '').trim().toLowerCase() || undefined;
    const fallbackName = matchedUser?.name || undefined;
    const fallbackMilitaryId = (localCred?.militaryId || matchedUser?.militaryId)?.trim().toUpperCase();

    try {
      const response = await fetch('/api/auth/send-reset-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: cleanIdentifier,
          fallbackEmail,
          fallbackName,
          fallbackMilitaryId,
        }),
      });

      if (isBackendUnavailableResponse(response)) {
        return {
          success: false,
          code: 'SERVER_UNAVAILABLE',
          error: 'خدمة إرسال البريد الإلكتروني على الخادم غير متاحة حالياً. يرجى المحاولة عند توفر الاتصال بالخادم.',
        };
      }

      const data = await response.json().catch(() => null);
      if (!data) {
        return {
          success: false,
          error: `استجابة غير متوقعة من الخادم أثناء طلب رمز التحقق (رمز الحالة: ${response.status}).`,
        };
      }

      if (!response.ok || !data.success) {
        return {
          success: false,
          code: data.code,
          error: data.error || `تعذر إرسال رمز التحقق إلى البريد الإلكتروني (رمز الخطأ: ${response.status}).`,
          retryAfterSeconds: data.retryAfterSeconds,
        };
      }

      showToast(`تم إرسال رمز التحقق المكون من 6 أرقام إلى بريدك الإلكتروني (${data.maskedEmail})`, 'info');
      return {
        success: true,
        maskedEmail: data.maskedEmail,
        expiresInSeconds: data.expiresInSeconds,
        resendCooldownSeconds: data.resendCooldownSeconds,
      };
    } catch (err) {
      console.error('[Auth] Network error requesting password reset code via Resend API:', err);
      return {
        success: false,
        code: 'NETWORK_ERROR',
        error: 'تعذر الاتصال بالخادم لإرسال رمز التحقق. يرجى التحقق من اتصال الإنترنت والمحاولة مجدداً.',
      };
    }
  };

  const applyLocalPasswordUpdate = async (
    identifier: string,
    newPassword: string,
    options?: { passwordResetLocally?: boolean }
  ): Promise<void> => {
    const cleanEmail = identifier.trim().toLowerCase();
    const cleanMil = identifier.trim().toUpperCase();
    const offlineAccounts = readOfflineAccounts();
    const storedUsers = readStoredUsersFallback();
    const matchedUser = [...users, ...storedUsers].find(
      (u) =>
        u.email.trim().toLowerCase() === cleanEmail ||
        (u.militaryId && u.militaryId.trim().toUpperCase() === cleanMil)
    );

    const existingCred = findLocalCredential(identifier);
    const targetEmail = (existingCred?.email || matchedUser?.email || cleanEmail).trim().toLowerCase();
    const targetUserId = existingCred?.userId || matchedUser?.id || `u-local-${Date.now()}`;
    const targetMilitaryId = (existingCred?.militaryId || matchedUser?.militaryId)?.trim().toUpperCase();

    const salt = generateLocalSalt();
    const verifier = await computeLocalVerifier(newPassword, salt);

    const filtered = offlineAccounts.filter(
      (acc) => acc.email.trim().toLowerCase() !== targetEmail && acc.userId !== targetUserId
    );
    filtered.push({
      userId: targetUserId,
      email: targetEmail,
      militaryId: targetMilitaryId,
      salt,
      verifier,
      userSnapshot: matchedUser || existingCred?.userSnapshot,
      passwordResetLocally: options?.passwordResetLocally ?? existingCred?.passwordResetLocally,
    });
    saveOfflineAccounts(filtered);
  };

  const verifyOtpAndResetPassword = async (
    identifier: string,
    otp: string,
    newPassword: string
  ): Promise<AuthResult> => {
    const cleanIdentifier = identifier.trim();
    const cleanOtp = otp.trim();

    if (!cleanIdentifier) {
      return { success: false, error: 'يرجى تحديد البريد الإلكتروني أو الرقم العسكري.' };
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      return { success: false, error: 'يجب إدخال رمز تحقق مكون من 6 أرقام.' };
    }
    if (!newPassword || newPassword.length < 6 || newPassword.length > 128) {
      return { success: false, error: 'يجب أن تتكون كلمة المرور الجديدة من 6 أحرف على الأقل.' };
    }

    if (!isOnline || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      return {
        success: false,
        error: 'يرجى توفر اتصال بالإنترنت للتحقق من رمز البريد الإلكتروني وتحديث كلمة المرور.',
      };
    }

    try {
      const response = await fetch('/api/auth/verify-reset-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: cleanIdentifier,
          otp: cleanOtp,
          newPassword,
        }),
      });

      if (isBackendUnavailableResponse(response)) {
        return {
          success: false,
          error: 'تعذر الوصول إلى خدمة التحقق على الخادم، يرجى المحاولة مجدداً.',
        };
      }

      const data = await response.json().catch(() => null);
      if (!data) {
        return {
          success: false,
          error: `استجابة غير صالحة من الخادم أثناء التحقق (رمز الحالة: ${response.status}).`,
        };
      }

      if (!response.ok || !data.success) {
        return {
          success: false,
          error: data.error || `تعذر التحقق من الرمز أو تحديث كلمة المرور (رمز الخطأ: ${response.status}).`,
        };
      }

      const verifiedEmail = String(data.email || cleanIdentifier).trim().toLowerCase();
      await applyLocalPasswordUpdate(verifiedEmail, newPassword, {
        passwordResetLocally: false,
      });

      addAuditLog({
        action: 'SECURITY_OVERRIDE',
        actionArabic: 'إعادة تعيين كلمة المرور عبر رمز التحقق البريدي',
        category: 'SECURITY',
        entityType: 'SECURITY',
        entityId: verifiedEmail,
        entityName: verifiedEmail,
        details: `تم التحقق من رمز البريد الإلكتروني المكون من 6 أرقام وتحديث كلمة المرور للحساب ${verifiedEmail}.`,
        severity: 'security',
        syncStatus: isOnline ? 'synced' : 'pending_sync',
        ipAddress: 'RESEND_VERIFIED',
        deviceInfo: 'Resend Email OTP Recovery',
      });

      showToast('تم التحقق من الرمز وتحديث كلمة المرور بنجاح، يمكنك تسجيل الدخول الآن', 'success');
      return { success: true };
    } catch (err) {
      console.error('[Auth] Network error verifying reset code:', err);
      return {
        success: false,
        error: 'تعذر الاتصال بالخادم أثناء التحقق من الرمز، يرجى التحقق من الإنترنت والمحاولة مجدداً.',
      };
    }
  };

  const logout = () => {
    const loggedOutUser = currentUser;
    setAuthToken(null);
    setIsLoggedIn(false);
    setShowLoginModal(false);
    showToast('تم تسجيل الخروج وتأمين الجلسة بنجاح', 'info');

    addAuditLog({
      action: 'AUTH_LOGOUT',
      actionArabic: 'تسجيل خروج آمن من المنظومة',
      category: 'SECURITY',
      entityType: 'SECURITY',
      entityId: loggedOutUser.id,
      entityName: loggedOutUser.name,
      details: `تم إنهاء جلسة ${loggedOutUser.name} وتأمين البوابة.`,
      severity: 'info',
      syncStatus: isOnline ? 'synced' : 'pending_sync',
      ipAddress: '10.14.22.105',
      deviceInfo: 'Terminal Logoff',
      customUser: loggedOutUser,
    });
  };

  // Offline & Field Sync Engine
  const [isSimulatingOffline, setIsSimulatingOffline] = useState<boolean>(false);
  const [browserOnline, setBrowserOnline] = useState<boolean>(navigator.onLine);
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueueItem[]>(() => getOfflineQueue());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [offlineSyncModalOpen, setOfflineSyncModalOpen] = useState<boolean>(false);

  const isOnline = browserOnline && !isSimulatingOffline;
  const pendingOfflineCount = offlineQueue.filter((q) => q.status === 'pending' || q.status === 'failed').length;

  useEffect(() => {
    const handleOnline = () => {
      setBrowserOnline(true);
      showToast('تم استعادة الاتصال بالشبكة العسكرية المركزية', 'success');
    };
    const handleOffline = () => {
      setBrowserOnline(false);
      showToast('انقطع الاتصال بالشبكة المركزية - تم تفعيل الوضع الميداني (Offline Mode)', 'warning');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const toggleSimulateOffline = () => {
    setIsSimulatingOffline((prev) => {
      const next = !prev;
      if (next) {
        showToast('تم تفعيل وضع عدم الاتصال الميداني (محاكاة انقطاع الشبكة)', 'warning');
      } else {
        showToast('تم استئناف الاتصال بالشبكة العسكرية المباشرة', 'success');
      }
      return next;
    });
  };

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.AUDIT_LOGS);
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(auditLogs));
  }, [auditLogs]);

  const addAuditLog = (
    logData: Omit<AuditLog, 'id' | 'timestamp' | 'userId' | 'userName' | 'userRank' | 'militaryId' | 'hash'> & {
      customUser?: User;
    }
  ) => {
    const actor = logData.customUser || currentUser;
    const nowIso = new Date().toISOString();
    const hash = generateAuditHash({
      userId: actor.id,
      action: logData.action,
      entityId: logData.entityId,
      timestamp: nowIso,
      details: logData.details,
    });

    const newLog: AuditLog = {
      ...logData,
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: nowIso,
      userId: actor.id,
      userName: actor.name,
      userRank: actor.militaryRank || 'رتبة ميدانية',
      militaryId: actor.militaryId || 'MIL-0000',
      hash,
    };

    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const clearAuditLogs = () => {
    if (!hasPermission('canManageSettings')) {
      showToast('غير مصرح لك بمسح سجلات التدقيق العسكرية', 'error');
      return;
    }
    setAuditLogs([]);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.AUDIT_LOGS);
    showToast('تم تفريغ سجلات التدقيق', 'info');
  };

  // Navigation State
  const [activeTab, setActiveTabState] = useState<ActiveTab>('dashboard');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  const setActiveTab = (tab: ActiveTab) => {
    // If user has restricted role, guide them
    if (tab === 'analytics' && !hasPermission('canViewAnalytics')) {
      showToast('قسم الإحصائيات مقيد للرتب القيادية فقط', 'warning');
      return;
    }
    if (tab === 'users' && !hasPermission('canManageUsers')) {
      showToast('إدارة المستخدمين مقيدة لقيادة الأسطول فقط', 'warning');
      return;
    }
    if (tab === 'audit_logs' && !hasPermission('canViewAuditLogs')) {
      showToast('سجلات التدقيق الأمني تتطلب تصريحاً قيادياً', 'warning');
      return;
    }

    setActiveTabState(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const viewVehicleDetail = (id: string) => {
    setSelectedVehicleId(id);
    setActiveTab('vehicle_detail');
  };

  // Vehicles Data
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.VEHICLES);
    return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.VEHICLES, JSON.stringify(vehicles));
  }, [vehicles]);

  const addVehicle = (vehicleData: Omit<Vehicle, 'id'>) => {
    if (!hasPermission('canManageVehicles')) {
      showToast('ليس لديك صلاحية تسجيل مركبات جديدة في الأسطول', 'error');
      return;
    }

    const newVehicle: Vehicle = {
      ...vehicleData,
      id: `v-${Date.now()}`,
      pendingSync: !isOnline,
    };

    setVehicles((prev) => [newVehicle, ...prev]);

    if (!isOnline) {
      enqueueOfflineAction({
        actionType: 'create_vehicle',
        entityType: 'vehicle',
        entityId: newVehicle.id,
        payload: newVehicle,
        officerName: currentUser.name,
        officerRank: currentUser.militaryRank || '',
        militaryId: currentUser.militaryId || '',
      });
      setOfflineQueue(getOfflineQueue());
      showToast(`تم حفظ المركبة "${newVehicle.name}" محلياً (في انتظار المزامنة الميدانية)`, 'warning');
    } else {
      showToast(`تمت إضافة المركبة "${newVehicle.name}" بنجاح`, 'success');
    }

    // Record Audit Log
    addAuditLog({
      action: 'CREATE',
      actionArabic: 'تسجيل مركبة تكتيكية جديدة',
      category: 'FLEET',
      entityType: 'VEHICLE',
      entityId: newVehicle.id,
      entityName: `${newVehicle.name} (${newVehicle.plateNumber})`,
      details: `تم إدراج المركبة في وحدة ${newVehicle.unit || newVehicle.department || 'الأسطول العام'}.`,
      newState: newVehicle,
      severity: 'info',
      syncStatus: isOnline ? 'synced' : 'pending_sync',
      ipAddress: isOnline ? '10.14.22.105' : 'OFFLINE_LOCAL',
      deviceInfo: isOnline ? 'Command Terminal' : 'Tactical Field Tablet (Offline)',
    });

    addNotification({
      type: 'status_update',
      title: 'إضافة مركبة جديدة للأسطول',
      description: `تم تسجيل المركبة ${newVehicle.name} برقم لوحة ${newVehicle.plateNumber} بواسطة ${currentUser.militaryRank || ''} ${currentUser.name}.`,
      read: false,
      vehicleId: newVehicle.id,
      severity: 'info',
    });
  };

  const updateVehicle = (id: string, updates: Partial<Vehicle>) => {
    const existing = vehicles.find((v) => v.id === id);
    if (!existing) return;

    const previousState = { ...existing };
    const updatedVehicle = { ...existing, ...updates, pendingSync: !isOnline ? true : existing.pendingSync };

    setVehicles((prev) => prev.map((v) => (v.id === id ? updatedVehicle : v)));

    if (!isOnline) {
      enqueueOfflineAction({
        actionType: 'update_vehicle_status',
        entityType: 'vehicle',
        entityId: id,
        payload: updates,
        officerName: currentUser.name,
        officerRank: currentUser.militaryRank || '',
        militaryId: currentUser.militaryId || '',
      });
      setOfflineQueue(getOfflineQueue());
      showToast('تم حفظ التعديلات محلياً في الذاكرة الميدانية (في انتظار المزامنة)', 'warning');
    } else {
      showToast('تم تحديث بيانات المركبة بنجاح', 'success');
    }

    // Record Audit Log
    addAuditLog({
      action: updates.status && updates.status !== previousState.status ? 'STATUS_CHANGE' : 'UPDATE',
      actionArabic: updates.status && updates.status !== previousState.status ? 'تغيير حالة الجاهزية التشغيلية' : 'تعديل بيانات المركبة',
      category: 'OPERATIONS',
      entityType: 'VEHICLE',
      entityId: id,
      entityName: `${existing.name} (${existing.plateNumber})`,
      details: `تحديث بيانات المركبة بواسطة ${currentUser.militaryRank || ''} ${currentUser.name}.`,
      previousState,
      newState: updatedVehicle,
      severity: updates.status === 'out_of_order' || updates.status === 'needs_maintenance' ? 'warning' : 'info',
      syncStatus: isOnline ? 'synced' : 'pending_sync',
      ipAddress: isOnline ? '10.14.22.118' : 'OFFLINE_LOCAL',
      deviceInfo: isOnline ? 'Operations Hub' : 'Field Tablet',
    });
  };

  const deleteVehicle = (id: string) => {
    if (!hasPermission('canManageVehicles') || normalizeRole(currentUser.role) !== 'fleet_commander') {
      showToast('حذف المركبات نهائياً من السجلات يتطلب صلاحية قائد الأسطول حصراً', 'error');
      return;
    }

    const vehicleToDelete = vehicles.find((v) => v.id === id);
    setVehicles((prev) => prev.filter((v) => v.id !== id));
    if (selectedVehicleId === id) {
      setSelectedVehicleId(null);
      setActiveTab('vehicles');
    }

    showToast(`تم حذف المركبة ${vehicleToDelete?.name || ''} من السجلات العسكرية`, 'info');

    addAuditLog({
      action: 'DELETE',
      actionArabic: 'شطب وحذف مركبة من سجلات الأسطول',
      category: 'FLEET',
      entityType: 'VEHICLE',
      entityId: id,
      entityName: `${vehicleToDelete?.name || 'مركبة'} (${vehicleToDelete?.plateNumber || ''})`,
      details: `تم شطب السجل نهائياً بواسطة قائد الأسطول ${currentUser.name}.`,
      previousState: vehicleToDelete,
      severity: 'critical',
      syncStatus: isOnline ? 'synced' : 'pending_sync',
      ipAddress: '10.14.22.105',
      deviceInfo: 'Command Terminal - Secure Admin',
    });
  };

  // Faults Data
  const [faults, setFaults] = useState<Fault[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.FAULTS);
    return saved ? JSON.parse(saved) : INITIAL_FAULTS;
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.FAULTS, JSON.stringify(faults));
  }, [faults]);

  const addFault = (faultData: Omit<Fault, 'id' | 'dateReported'>) => {
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newFault: Fault = {
      ...faultData,
      id: `f-${Date.now()}`,
      dateReported: formattedDate,
      reporterRank: currentUser.militaryRank || 'رتبة ميدانية',
      reporterMilitaryId: currentUser.militaryId || 'MIL-0000',
      reportedBy: currentUser.name,
      pendingSync: !isOnline,
      offlineCreated: !isOnline,
    };

    setFaults((prev) => [newFault, ...prev]);

    // Update vehicle status
    if (newFault.vehicleId) {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === newFault.vehicleId
            ? {
                ...v,
                status: newFault.severity === 'critical' ? 'in_service' : 'needs_maintenance',
                healthScore: Math.max(20, v.healthScore - 15),
              }
            : v
        )
      );
    }

    if (!isOnline) {
      enqueueOfflineAction({
        actionType: 'create_fault',
        entityType: 'fault',
        entityId: newFault.id,
        payload: newFault,
        officerName: currentUser.name,
        officerRank: currentUser.militaryRank || '',
        militaryId: currentUser.militaryId || '',
      });
      setOfflineQueue(getOfflineQueue());
      showToast(`تم حفظ البلاغ الميداني "${newFault.title}" محلياً (في انتظار المزامنة)`, 'warning');
    } else {
      showToast(`تم تسجيل بلاغ العطل "${newFault.title}" بنجاح وإرساله لورشة الصيانة`, 'success');
    }

    // Record Audit Log
    addAuditLog({
      action: 'CREATE',
      actionArabic: 'تسجيل بلاغ عطل ميداني',
      category: 'MAINTENANCE',
      entityType: 'FAULT',
      entityId: newFault.id,
      entityName: `${newFault.title} - ${newFault.vehicleName}`,
      details: `بلاغ عطل بمستوى خطورة (${newFault.severity}) تم تسجيله بواسطة ${currentUser.militaryRank || ''} ${currentUser.name}.`,
      newState: newFault,
      severity: newFault.severity === 'critical' ? 'critical' : newFault.severity === 'high' ? 'warning' : 'info',
      syncStatus: isOnline ? 'synced' : 'pending_sync',
      ipAddress: isOnline ? '10.14.44.82' : 'TACTICAL_FIELD_OFFLINE',
      deviceInfo: isOnline ? 'Workstation' : 'Rugged Field Unit (Offline)',
    });

    addNotification({
      type: 'fault_new',
      title: `بلاغ عطل عسكري جديد (${newFault.severity === 'critical' ? 'حرج' : newFault.severity === 'high' ? 'عالي الخطورة' : 'متوسط'})`,
      description: `تم الإبلاغ عن "${newFault.title}" للمركبة ${newFault.vehicleName} (${newFault.plateNumber}).`,
      read: false,
      vehicleId: newFault.vehicleId,
      severity: newFault.severity === 'critical' ? 'error' : 'warning',
    });
  };

  const updateFaultStatus = (id: string, status: FaultStatus) => {
    const existing = faults.find((f) => f.id === id);
    if (!existing) return;

    const previousState = { ...existing };
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const updatedFault: Fault = {
      ...existing,
      status,
      dateFixed: status === 'fixed' ? formattedDate : existing.dateFixed,
      pendingSync: !isOnline ? true : existing.pendingSync,
    };

    setFaults((prev) => prev.map((f) => (f.id === id ? updatedFault : f)));

    if (status === 'fixed' && existing.vehicleId) {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === existing.vehicleId
            ? {
                ...v,
                status: 'active',
                healthScore: Math.min(100, v.healthScore + 15),
              }
            : v
        )
      );
    }

    if (!isOnline) {
      enqueueOfflineAction({
        actionType: 'update_fault_status',
        entityType: 'fault',
        entityId: id,
        payload: { status, dateFixed: updatedFault.dateFixed },
        officerName: currentUser.name,
        officerRank: currentUser.militaryRank || '',
        militaryId: currentUser.militaryId || '',
      });
      setOfflineQueue(getOfflineQueue());
      showToast('تم تسجيل معالجة العطل محلياً (في انتظار المزامنة)', 'warning');
    } else {
      showToast('تم تحديث حالة العطل بنجاح', 'info');
    }

    // Audit Log
    addAuditLog({
      action: 'STATUS_CHANGE',
      actionArabic: 'تحديث حالة بلاغ الصيانة',
      category: 'MAINTENANCE',
      entityType: 'FAULT',
      entityId: id,
      entityName: existing.title,
      details: `تغيير حالة العطل إلى "${status === 'fixed' ? 'تم الإصلاح والاعتماد' : status === 'in_progress' ? 'قيد العمل الفني' : status}" بواسطة ${currentUser.militaryRank || ''} ${currentUser.name}.`,
      previousState,
      newState: updatedFault,
      severity: status === 'fixed' ? 'info' : 'warning',
      syncStatus: isOnline ? 'synced' : 'pending_sync',
      ipAddress: isOnline ? '10.14.33.201' : 'OFFLINE_WORKSHOP',
      deviceInfo: 'Maintenance Terminal',
    });
  };

  const assignFaultTechnician = (id: string, technicianName: string) => {
    setFaults((prev) =>
      prev.map((f) => (f.id === id ? { ...f, assignedTechnician: technicianName, status: 'in_progress' } : f))
    );
    showToast(`تم تكليف الفني ${technicianName} بمهمة الإصلاح`, 'success');

    const fault = faults.find((f) => f.id === id);
    addAuditLog({
      action: 'UPDATE',
      actionArabic: 'تكليف فني صيانة بمهمة إصلاح',
      category: 'MAINTENANCE',
      entityType: 'FAULT',
      entityId: id,
      entityName: fault?.title || 'عطل',
      details: `تكليف ${technicianName} بمعالجة العطل للمركبة ${fault?.vehicleName || ''}.`,
      severity: 'info',
      syncStatus: isOnline ? 'synced' : 'pending_sync',
      ipAddress: '10.14.22.118',
      deviceInfo: 'Operations Console',
    });
  };

  const deleteFault = (id: string) => {
    if (!hasPermission('canManageVehicles')) {
      showToast('غير مصرح لك بحذف بلاغات الأعطال', 'error');
      return;
    }
    const fault = faults.find((f) => f.id === id);
    setFaults((prev) => prev.filter((f) => f.id !== id));
    showToast('تم حذف سجل العطل من المنظومة', 'info');

    addAuditLog({
      action: 'DELETE',
      actionArabic: 'شطب بلاغ عطل',
      category: 'MAINTENANCE',
      entityType: 'FAULT',
      entityId: id,
      entityName: fault?.title || 'عطل',
      details: `شطب البلاغ بواسطة ${currentUser.name}.`,
      previousState: fault,
      severity: 'warning',
      syncStatus: isOnline ? 'synced' : 'pending_sync',
      ipAddress: '10.14.22.105',
      deviceInfo: 'Admin Console',
    });
  };

  // Reviews Data
  const [reviews, setReviews] = useState<ReviewEvent[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.REVIEWS);
    return saved ? JSON.parse(saved) : INITIAL_REVIEWS;
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
  }, [reviews]);

  const addReview = (reviewData: Omit<ReviewEvent, 'id'>) => {
    const newReview: ReviewEvent = {
      ...reviewData,
      id: `r-${Date.now()}`,
      inspector: reviewData.inspector || currentUser.name,
      inspectorRank: currentUser.militaryRank || 'رتبة فاحص',
      pendingSync: !isOnline,
    };

    setReviews((prev) => [newReview, ...prev]);

    if (!isOnline) {
      enqueueOfflineAction({
        actionType: 'create_review',
        entityType: 'review',
        entityId: newReview.id,
        payload: newReview,
        officerName: currentUser.name,
        officerRank: currentUser.militaryRank || '',
        militaryId: currentUser.militaryId || '',
      });
      setOfflineQueue(getOfflineQueue());
      showToast('تم جدولة الفحص محلياً (في انتظار المزامنة)', 'warning');
    } else {
      showToast(`تم جدولة موعد الفحص "${newReview.eventTypeNameArabic}" بنجاح`, 'success');
    }

    addAuditLog({
      action: 'CREATE',
      actionArabic: 'جدولة فحص دوري / فني للمركبة',
      category: 'OPERATIONS',
      entityType: 'REVIEW',
      entityId: newReview.id,
      entityName: `${newReview.eventTypeNameArabic} - ${newReview.vehicleName}`,
      details: `جدولة موعد الفحص بتاريخ ${newReview.scheduledDate} بواسطة ${currentUser.militaryRank || ''} ${currentUser.name}.`,
      newState: newReview,
      severity: 'info',
      syncStatus: isOnline ? 'synced' : 'pending_sync',
      ipAddress: '10.14.22.118',
      deviceInfo: 'Operations Hub',
    });
  };

  const updateReviewStatus = (id: string, status: ReviewStatus) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status, pendingSync: !isOnline ? true : r.pendingSync } : r)));
    showToast('تم تحديث حالة الفحص الدوري', 'info');
  };

  const toggleChecklistItem = (reviewId: string, checklistItemId: string) => {
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id !== reviewId || !r.checklist) return r;
        const updatedChecklist = r.checklist.map((item) =>
          item.id === checklistItemId ? { ...item, passed: !item.passed } : item
        );
        return { ...r, checklist: updatedChecklist, offlineUpdated: !isOnline, pendingSync: !isOnline ? true : r.pendingSync };
      })
    );
  };

  const completeReview = (reviewId: string) => {
    const review = reviews.find((r) => r.id === reviewId);
    if (!review) return;

    const previousState = { ...review };
    const passedChecklist = review.checklist?.map((item) => ({ ...item, passed: true })) || [];

    const completedReview: ReviewEvent = {
      ...review,
      status: 'completed',
      checklist: passedChecklist,
      inspector: currentUser.name,
      inspectorRank: currentUser.militaryRank || '',
      pendingSync: !isOnline ? true : review.pendingSync,
    };

    setReviews((prev) => prev.map((r) => (r.id === reviewId ? completedReview : r)));

    if (review.vehicleId) {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === review.vehicleId
            ? {
                ...v,
                status: 'active',
                healthScore: Math.min(100, v.healthScore + 20),
                lastReviewDate: review.scheduledDate,
                pendingSync: !isOnline ? true : v.pendingSync,
              }
            : v
        )
      );
    }

    if (!isOnline) {
      enqueueOfflineAction({
        actionType: 'complete_review',
        entityType: 'review',
        entityId: reviewId,
        payload: completedReview,
        officerName: currentUser.name,
        officerRank: currentUser.militaryRank || '',
        militaryId: currentUser.militaryId || '',
      });
      setOfflineQueue(getOfflineQueue());
      showToast('تم اعتماد الفحص الدوري محلياً في الميدان (في انتظار المزامنة)', 'warning');
    } else {
      showToast('تم إتمام الفحص الفني واعتماد جاهزية المركبة بنجاح! 🚗🎖️', 'success');
    }

    // Audit Log
    addAuditLog({
      action: 'INSPECTION',
      actionArabic: 'اعتماد نتائج الفحص الدوري والميداني',
      category: 'MAINTENANCE',
      entityType: 'REVIEW',
      entityId: reviewId,
      entityName: `${review.eventTypeNameArabic} - ${review.vehicleName}`,
      details: `تم التحقق من كافة بنود الفحص واعتماد صلاحية السير للمركبة بواسطة الفاحص ${currentUser.militaryRank || ''} ${currentUser.name}.`,
      previousState,
      newState: completedReview,
      severity: 'info',
      syncStatus: isOnline ? 'synced' : 'pending_sync',
      ipAddress: isOnline ? '10.14.33.201' : 'OFFLINE_TACTICAL_INSPECTOR',
      deviceInfo: 'Diagnostic Terminal',
    });
  };

  const deleteReview = (id: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    showToast('تم حذف موعد المراجعة', 'info');
  };

  // Field Sync Trigger Logic
  const triggerManualSync = async (): Promise<void> => {
    if (isSyncing) return;
    setIsSyncing(true);
    showToast('بدء مزامنة السجلات الميدانية عبر بروتوكول الإسناد العسكري المشفر...', 'info');

    // Simulate network delay and processing
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const currentQueue = getOfflineQueue();
    const count = currentQueue.length;

    // Clear pendingSync flags from local state
    setVehicles((prev) => prev.map((v) => ({ ...v, pendingSync: false })));
    setFaults((prev) => prev.map((f) => ({ ...f, pendingSync: false, offlineCreated: false })));
    setReviews((prev) => prev.map((r) => ({ ...r, pendingSync: false, offlineUpdated: false })));
    setAuditLogs((prev) => prev.map((l) => ({ ...l, syncStatus: 'synced' })));

    // Clear queue in localStorage
    saveOfflineQueue([]);
    setOfflineQueue([]);
    setIsSyncing(false);

    // Record Sync Audit Log
    addAuditLog({
      action: 'SYNC_OFFLINE',
      actionArabic: 'مزامنة وتفريغ السجلات الميدانية (Tactical Field Sync)',
      category: 'OPERATIONS',
      entityType: 'SYNC',
      entityId: `sync-${Date.now()}`,
      entityName: `حزمة مزامنة ميدانية (${count} سجلات)`,
      details: `تمت مزامنة ${count} عملية وبلاغ مسجل في وضع عدم الاتصال بواسطة ${currentUser.militaryRank || ''} ${currentUser.name} دون أي تعارض في البيانات.`,
      newState: { syncedCount: count, status: 'SUCCESS_CONFIRMED' },
      severity: 'info',
      syncStatus: 'synced',
      ipAddress: '10.14.22.105',
      deviceInfo: 'Command Sync Gateway',
    });

    addNotification({
      type: 'offline_sync',
      title: 'اكتملت مزامنة السجلات الميدانية',
      description: `تم تفريغ ومزامنة ${count || 1} عملية ميدانية مع قاعدة البيانات المركزية بنجاح.`,
      read: false,
      severity: 'success',
    });

    showToast(`تمت مزامنة جميع السجلات الميدانية بنجاح (${count} سجل)`, 'success');
  };

  // Notifications Data
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.NOTIFICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('تم تحديد جميع الإشعارات كمقروءة', 'info');
  };

  const addNotification = (notifData: Omit<AppNotification, 'id' | 'timestamp' | 'timeAgo'>) => {
    const now = new Date();
    const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newNotif: AppNotification = {
      ...notifData,
      id: `n-${Date.now()}`,
      timeAgo: 'الآن',
      timestamp: formatted,
    };

    setNotifications((prev) => [newNotif, ...prev]);
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Global Search
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals
  const [vehicleModalOpen, setVehicleModalOpen] = useState<boolean>(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  const [faultModalOpen, setFaultModalOpen] = useState<boolean>(false);
  const [presetVehicleForFault, setPresetVehicleForFault] = useState<Vehicle | null>(null);

  const [reviewModalOpen, setReviewModalOpen] = useState<boolean>(false);
  const [presetVehicleForReview, setPresetVehicleForReview] = useState<Vehicle | null>(null);

  const [checklistDrawerOpen, setChecklistDrawerOpen] = useState<boolean>(false);
  const [selectedReviewForChecklist, setSelectedReviewForChecklist] = useState<ReviewEvent | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: 'success' | 'info' | 'error' | 'warning' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Reset to initial sample state
  const resetAllData = () => {
    setUsers(INITIAL_USERS);
    setVehicles(INITIAL_VEHICLES);
    setFaults(INITIAL_FAULTS);
    setReviews(INITIAL_REVIEWS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setCurrentUserId(INITIAL_USERS[0].id);
    saveOfflineQueue([]);
    setOfflineQueue([]);

    localStorage.setItem(LOCAL_STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
    localStorage.setItem(LOCAL_STORAGE_KEYS.VEHICLES, JSON.stringify(INITIAL_VEHICLES));
    localStorage.setItem(LOCAL_STORAGE_KEYS.FAULTS, JSON.stringify(INITIAL_FAULTS));
    localStorage.setItem(LOCAL_STORAGE_KEYS.REVIEWS, JSON.stringify(INITIAL_REVIEWS));
    localStorage.setItem(LOCAL_STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
    localStorage.setItem(LOCAL_STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(INITIAL_AUDIT_LOGS));
    localStorage.setItem(LOCAL_STORAGE_KEYS.CURRENT_USER_ID, INITIAL_USERS[0].id);

    showToast('تم استعادة البيانات العسكرية الافتراضية بنجاح', 'success');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        setCurrentUser,
        switchUserRole,
        addUser,
        isLoggedIn,
        login,
        registerAccount,
        requestPasswordResetOtp,
        verifyOtpAndResetPassword,
        logout,
        showLoginModal,
        setShowLoginModal,
        userPermissions,
        hasPermission,
        activeTab,
        setActiveTab,
        selectedVehicleId,
        setSelectedVehicleId,
        viewVehicleDetail,
        isDarkMode,
        toggleDarkMode,
        vehicles,
        faults,
        reviews,
        notifications,
        auditLogs,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        addFault,
        updateFaultStatus,
        assignFaultTechnician,
        deleteFault,
        addReview,
        updateReviewStatus,
        toggleChecklistItem,
        completeReview,
        deleteReview,
        addAuditLog,
        clearAuditLogs,
        isOnline,
        isSimulatingOffline,
        toggleSimulateOffline,
        offlineQueue,
        pendingOfflineCount,
        isSyncing,
        triggerManualSync,
        offlineSyncModalOpen,
        setOfflineSyncModalOpen,
        unreadNotificationsCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        addNotification,
        deleteNotification,
        searchQuery,
        setSearchQuery,
        vehicleModalOpen,
        setVehicleModalOpen,
        editingVehicle,
        setEditingVehicle,
        faultModalOpen,
        setFaultModalOpen,
        presetVehicleForFault,
        setPresetVehicleForFault,
        reviewModalOpen,
        setReviewModalOpen,
        presetVehicleForReview,
        setPresetVehicleForReview,
        checklistDrawerOpen,
        setChecklistDrawerOpen,
        selectedReviewForChecklist,
        setSelectedReviewForChecklist,
        toasts,
        showToast,
        removeToast,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
