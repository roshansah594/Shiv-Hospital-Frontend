import { apiClient } from './client';

export interface AuditLogItem {
  id: number;
  action: string;
  resource: string;
  resourceId?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  user: string;
}

export const auditApi = {
  async list(params?: { search?: string; resource?: string; action?: string }): Promise<AuditLogItem[]> {
    const res = await apiClient<AuditLogItem[] | { logs: AuditLogItem[] }>('/audit', { params: params as any });
    if (Array.isArray(res)) return res;
    if (res && 'logs' in res) return res.logs;
    return [];
  },
};
