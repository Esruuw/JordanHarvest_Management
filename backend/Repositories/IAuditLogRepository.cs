using backend.Models;

namespace backend.Repositories;

public interface IAuditLogRepository
{
    Task<List<AuditLog>> GetAllAsync(int? userId = null, int limit = 100, DateTime? fromDate = null, DateTime? toDate = null);
    Task AddAsync(AuditLog auditLog);
}
