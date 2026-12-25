using backend.DTOs;

namespace backend.Services;

public interface IAuditLogService
{
    Task<List<AuditLogDto>> GetAllAsync(int? userId = null, int limit = 100, DateTime? fromDate = null, DateTime? toDate = null);
    Task LogAsync(int? userId, string action, string? entityName = null, string? entityId = null, string? details = null);
}
