import { OfflineQueueItem, AuditLog, Vehicle, Fault, ReviewEvent } from '../types';

const QUEUE_STORAGE_KEY = 'fleet_mgmt_offline_queue_v2';
const OFFLINE_SYNC_LOGS_KEY = 'fleet_mgmt_offline_sync_logs_v2';

export const getOfflineQueue = (): OfflineQueueItem[] => {
  try {
    const raw = localStorage.getItem(QUEUE_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error loading offline queue from localStorage:', err);
    return [];
  }
};

export const saveOfflineQueue = (queue: OfflineQueueItem[]): void => {
  try {
    localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
  } catch (err) {
    console.error('Error saving offline queue to localStorage:', err);
  }
};

export const enqueueOfflineAction = (
  item: Omit<OfflineQueueItem, 'id' | 'timestamp' | 'status' | 'retryCount'>
): OfflineQueueItem => {
  const currentQueue = getOfflineQueue();
  const newItem: OfflineQueueItem = {
    ...item,
    id: `queue-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    status: 'pending',
    retryCount: 0,
  };
  const updated = [newItem, ...currentQueue];
  saveOfflineQueue(updated);
  return newItem;
};

export const removeQueueItem = (id: string): void => {
  const current = getOfflineQueue();
  const filtered = current.filter((q) => q.id !== id);
  saveOfflineQueue(filtered);
};

export const updateQueueItemStatus = (
  id: string,
  status: 'pending' | 'syncing' | 'synced' | 'failed',
  errorMessage?: string
): void => {
  const current = getOfflineQueue();
  const updated = current.map((q) => {
    if (q.id === id) {
      return {
        ...q,
        status,
        retryCount: status === 'failed' ? q.retryCount + 1 : q.retryCount,
        errorMessage: errorMessage ?? q.errorMessage,
      };
    }
    return q;
  });
  saveOfflineQueue(updated);
};

export const clearSyncedItems = (): void => {
  const current = getOfflineQueue();
  const remaining = current.filter((q) => q.status !== 'synced');
  saveOfflineQueue(remaining);
};

// Generate a cryptographic-like deterministic signature for tamper evident logs
export const generateAuditHash = (logData: {
  userId: string;
  action: string;
  entityId: string;
  timestamp: string;
  details: string;
}): string => {
  const raw = `${logData.userId}:${logData.action}:${logData.entityId}:${logData.timestamp}:${logData.details}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    const char = raw.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).padStart(8, '0');
  return `SEC-SIG-${hex.toUpperCase()}`;
};
