using backend.DTOs;
using backend.Models;
using backend.Repositories;

namespace backend.Services;

public class AuditLogService : IAuditLogService
{
    private readonly IAuditLogRepository _auditLogRepository;

    public AuditLogService(IAuditLogRepository auditLogRepository)
    {
        _auditLogRepository = auditLogRepository;
    }

    public async Task<List<AuditLogDto>> GetAllAsync(int? userId = null, int limit = 100, DateTime? fromDate = null, DateTime? toDate = null)
    {
        var logs = await _auditLogRepository.GetAllAsync(userId, limit, fromDate, toDate);
        return logs.Select(l => new AuditLogDto
        {
            LogId = l.LogId,
            UserId = l.UserId,
            Username = l.User?.Username,
            Action = l.Action,
            EntityName = l.EntityName,
            EntityId = l.EntityId,
            Details = l.Details,
            CreatedAt = l.CreatedAt
        }).ToList();
    }

    public async Task LogAsync(int? userId, string action, string? entityName = null, string? entityId = null, string? details = null)
    {
        var log = new AuditLog
        {
            UserId = userId,
            Action = action,
            EntityName = entityName,
            EntityId = entityId,
            Details = details
        };

        await _auditLogRepository.AddAsync(log);
    }
}
