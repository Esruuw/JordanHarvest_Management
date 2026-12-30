export interface UserDto {
  userId: number;
  username: string;
  fullName: string;
  isActive: boolean;
  createdAt: string;
  roles: string[];
  permissions?: string[];
}

export interface LoginResponseDto {
  token: string;
  expiresAt: string;
  user: UserDto;
}

export interface RoleDto {
  roleId: number;
  roleName: string;
  description?: string;
  permissions?: string[];
}

export interface GroupDto {
  groupId: number;
  groupName: string;
  description?: string;
  isActive: boolean;
  memberCount: number;
  createdAt: string;
}

export interface BasketDto {
  basketId: number;
  name: string;
  description?: string;
}

export interface TunnelDto {
  tunnelId: number;
  name: string;
  description?: string;
}

export interface HarvestBasketDto {
  basketId: number;
  basketName: string;
  weightKg: number;
}

export interface CreateHarvestBasketDto {
  basketId: number;
  weightKg: number;
}

export interface MemberDto {
  memberId: number;
  groupId: number;
  groupName: string;
  fullName: string;
  isActive: boolean;
  createdAt: string;
}

export interface HarvestRecordDto {
  harvestId: number;
  referenceCode: string;
  groupId: number;
  groupName: string;
  basketId?: number;
  basketName?: string;
  recordedBy: number;
  recordedByName: string;
  harvestDate: string;
  totalKg: number;
  processedKg: number;
  remainingKg: number;
  tunnelId?: number;
  tunnel?: string;
  notes?: string;
  createdAt: string;
  baskets?: HarvestBasketDto[];
}

export interface ProcessingRecordDto {
  processingId: number;
  harvestId: number;
  harvestReferenceCode: string;
  groupId: number;
  groupName: string;
  basketId?: number;
  basketName?: string;
  recordedBy: number;
  recordedByName: string;
  processingDate: string;
  cleanKg: number;
  rejectedKg: number;
  processedKg: number;
  cleaningEfficiencyPercent: number;
  rejectionRatePercent: number;
  notes?: string;
  createdAt: string;
  baskets?: HarvestBasketDto[];
}

export interface RejectionRecordDto {
  rejectionId: number;
  processingId: number;
  harvestId: number;
  harvestReferenceCode: string;
  groupId: number;
  groupName: string;
  rejectedKg: number;
  reason: string;
  disposalDate: string;
  isDiscarded: boolean;
  createdAt: string;
}

export interface GroupProductionReportDto {
  groupId: number;
  groupName: string;
  tunnel?: string;
  totalHarvestedKg: number;
  totalProcessedKg: number;
  totalCleanKg: number;
  totalRejectedKg: number;
  pendingProcessingKg: number;
  cleaningEfficiencyPercent: number;
  rejectionRatePercent: number;
}

export interface DailyProductionReportDto {
  date: string;
  totalHarvestedKg: number;
  totalCleanKg: number;
  totalRejectedKg: number;
  cleaningEfficiencyPercent: number;
  rejectionRatePercent: number;
  groupBreakdown: GroupProductionReportDto[];
}

export interface MonthlyProductionReportDto {
  year: number;
  month: number;
  totalHarvestedKg: number;
  totalCleanKg: number;
  totalRejectedKg: number;
  cleaningEfficiencyPercent: number;
  rejectionRatePercent: number;
  groupBreakdown: GroupProductionReportDto[];
}

export interface AnnualProductionReportDto {
  year: number;
  totalHarvestedKg: number;
  totalCleanKg: number;
  totalRejectedKg: number;
  cleaningEfficiencyPercent: number;
  rejectionRatePercent: number;
  groupBreakdown: GroupProductionReportDto[];
}

export interface AuditLogDto {
  logId: number;
  userId?: number;
  username?: string;
  action: string;
  entityName?: string;
  entityId?: string;
  details?: string;
  createdAt: string;
}
