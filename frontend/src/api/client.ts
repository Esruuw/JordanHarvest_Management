import type {
  AnnualProductionReportDto,
  AuditLogDto,
  BasketDto,
  CreateHarvestBasketDto,
  DailyProductionReportDto,
  GroupDto,
  GroupProductionReportDto,
  HarvestRecordDto,
  LoginResponseDto,
  MemberDto,
  MonthlyProductionReportDto,
  ProcessingRecordDto,
  RejectionRecordDto,
  RoleDto,
  TunnelDto,
  UserDto,
} from '../types/api';

const BASE_URL = import.meta.env.VITE_API_URL || '';

function getToken(): string | null {
  return localStorage.getItem('pestitrack_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    localStorage.removeItem('pestitrack_token');
    localStorage.removeItem('pestitrack_user');
    window.dispatchEvent(new Event('pestitrack:unauthorized'));
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      if (err?.message) message = err.message;
      else if (err?.title) message = err.title;
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

function qs(params: Record<string, string | number | boolean | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') {
      search.append(k, String(v));
    }
  }
  const str = search.toString();
  return str ? `?${str}` : '';
}

export const api = {
  login: (username: string, password: string) =>
    request<LoginResponseDto>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  getCurrentUser: () => request<UserDto>('/api/auth/me'),

  // Groups
  getGroups: (isActive?: boolean) =>
    request<GroupDto[]>(`/api/groups${qs({ isActive })}`),
  createGroup: (groupName: string, description?: string) =>
    request<GroupDto>('/api/groups', {
      method: 'POST',
      body: JSON.stringify({ groupName, description }),
    }),
  updateGroup: (id: number, groupName: string, description: string | undefined, isActive: boolean) =>
    request<GroupDto>(`/api/groups/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ groupName, description, isActive }),
    }),
  activateGroup: (id: number) =>
    request<GroupDto>(`/api/groups/${id}/activate`, { method: 'PATCH' }),
  deactivateGroup: (id: number) =>
    request<GroupDto>(`/api/groups/${id}/deactivate`, { method: 'PATCH' }),

  // Baskets
  getBaskets: () =>
    request<BasketDto[]>('/api/baskets'),
  createBasket: (name: string, description?: string) =>
    request<BasketDto>('/api/baskets', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    }),
  updateBasket: (id: number, name: string, description?: string) =>
    request<BasketDto>(`/api/baskets/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, description }),
    }),
  deleteBasket: (id: number) =>
    request<void>(`/api/baskets/${id}`, {
      method: 'DELETE',
    }),

  // Tunnels
  getTunnels: () => request<TunnelDto[]>('/api/tunnels'),
  createTunnel: (name: string, description?: string) =>
    request<TunnelDto>('/api/tunnels', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    }),
  updateTunnel: (id: number, name: string, description?: string) =>
    request<TunnelDto>(`/api/tunnels/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, description }),
    }),
  deleteTunnel: (id: number) =>
    request<void>(`/api/tunnels/${id}`, {
      method: 'DELETE',
    }),

  // Members
  getMembers: (groupId?: number) =>
    request<MemberDto[]>(`/api/members${qs({ groupId })}`),
  createMember: (groupId: number, fullName: string) =>
    request<MemberDto>('/api/members', {
      method: 'POST',
      body: JSON.stringify({ groupId, fullName }),
    }),
  updateMember: (id: number, groupId: number, fullName: string, isActive: boolean) =>
    request<MemberDto>(`/api/members/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ groupId, fullName, isActive }),
    }),

  // Harvests
  getHarvests: (groupId?: number, fromDate?: string, toDate?: string) =>
    request<HarvestRecordDto[]>(`/api/harvests${qs({ groupId, fromDate, toDate })}`),
  getPendingHarvests: () =>
    request<HarvestRecordDto[]>('/api/harvests/pending'),
  createHarvest: (
    groupId: number,
    harvestDate: string,
    baskets: CreateHarvestBasketDto[],
    tunnelId?: number,
    notes?: string
  ) =>
    request<HarvestRecordDto>('/api/harvests', {
      method: 'POST',
      body: JSON.stringify({ groupId, harvestDate, baskets, tunnelId, notes }),
    }),

  // Processings
  getProcessings: (groupId?: number, fromDate?: string, toDate?: string) =>
    request<ProcessingRecordDto[]>(`/api/processings${qs({ groupId, fromDate, toDate })}`),
  createProcessing: (
    harvestId: number,
    processingDate: string,
    cleanKg: number,
    rejectedKg: number,
    rejectionReason?: string,
    notes?: string
  ) =>
    request<ProcessingRecordDto>('/api/processings', {
      method: 'POST',
      body: JSON.stringify({ harvestId, processingDate, cleanKg, rejectedKg, rejectionReason, notes }),
    }),

  // Rejections
  getRejections: (groupId?: number, fromDate?: string, toDate?: string) =>
    request<RejectionRecordDto[]>(`/api/rejections${qs({ groupId, fromDate, toDate })}`),
  createRejection: (processingId: number, rejectedKg: number, reason: string, disposalDate: string) =>
    request<RejectionRecordDto>('/api/rejections', {
      method: 'POST',
      body: JSON.stringify({ processingId, rejectedKg, reason, disposalDate }),
    }),

  // Reports
  getDailyReport: (date?: string, groupId?: number, tunnelId?: number) =>
    request<DailyProductionReportDto>(`/api/reports/daily${qs({ date, groupId, tunnelId })}`),
  getMonthlyReport: (year?: number, month?: number, groupId?: number, tunnelId?: number) =>
    request<MonthlyProductionReportDto>(`/api/reports/monthly${qs({ year, month, groupId, tunnelId })}`),
  getAnnualReport: (year?: number, groupId?: number, tunnelId?: number) =>
    request<AnnualProductionReportDto>(`/api/reports/annual${qs({ year, groupId, tunnelId })}`),
  getGroupComparison: (fromDate?: string, toDate?: string, groupId?: number, tunnelId?: number) =>
    request<GroupProductionReportDto[]>(`/api/reports/group-comparison${qs({ fromDate, toDate, groupId, tunnelId })}`),

  // Users & Roles & Audit Logs
  getUsers: () => request<UserDto[]>('/api/users'),
  getRoles: () => request<RoleDto[]>('/api/users/roles'),
  saveRolePermissions: (roleId: number, permissions: string[]) =>
    request<void>(`/api/users/roles/${roleId}/permissions`, {
      method: 'PUT',
      body: JSON.stringify({ permissions }),
    }),
  createUser: (username: string, fullName: string, password: string, roleIds: number[]) =>
    request<UserDto>('/api/users', {
      method: 'POST',
      body: JSON.stringify({ username, fullName, password, roleIds }),
    }),
  updateUser: (id: number, fullName: string, isActive: boolean) =>
    request<UserDto>(`/api/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ fullName, isActive }),
    }),
  assignRoles: (id: number, roleIds: number[]) =>
    request<UserDto>(`/api/users/${id}/roles`, {
      method: 'PUT',
      body: JSON.stringify({ roleIds }),
    }),
  getAuditLogs: (userId?: number, limit = 100, fromDate?: string, toDate?: string) =>
    request<AuditLogDto[]>(`/api/auditlogs${qs({ userId, limit, fromDate, toDate })}`),
};
