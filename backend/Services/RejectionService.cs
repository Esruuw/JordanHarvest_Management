using backend.DTOs;
using backend.Models;
using backend.Repositories;

namespace backend.Services;

public class RejectionService : IRejectionService
{
    private readonly IRejectionRepository _rejectionRepository;
    private readonly IProcessingRepository _processingRepository;
    private readonly IAuditLogService _auditLogService;

    public RejectionService(
        IRejectionRepository rejectionRepository,
        IProcessingRepository processingRepository,
        IAuditLogService auditLogService)
    {
        _rejectionRepository = rejectionRepository;
        _processingRepository = processingRepository;
        _auditLogService = auditLogService;
    }

    public async Task<List<RejectionRecordDto>> GetAllAsync(int? groupId = null, DateOnly? fromDate = null, DateOnly? toDate = null)
    {
        var records = await _rejectionRepository.GetAllAsync(groupId, fromDate, toDate);
        return records.Select(MapToDto).ToList();
    }

    public async Task<RejectionRecordDto?> GetByIdAsync(int rejectionId)
    {
        var record = await _rejectionRepository.GetByIdAsync(rejectionId);
        return record is null ? null : MapToDto(record);
    }

    public async Task<RejectionRecordDto> CreateAsync(CreateRejectionRecordDto dto, int? performedByUserId)
    {
        var processing = await _processingRepository.GetByIdAsync(dto.ProcessingId)
            ?? throw new ArgumentException($"Processing record {dto.ProcessingId} does not exist.");

        if (dto.RejectedKg <= 0)
        {
            throw new ArgumentException("Rejected quantity must be greater than zero.");
        }

        // BR-07: Rejected herbs are permanently discarded.
        var rejection = new RejectionRecord
        {
            ProcessingId = processing.ProcessingId,
            RejectedKg = dto.RejectedKg,
            Reason = dto.Reason.Trim(),
            DisposalDate = dto.DisposalDate,
            IsDiscarded = true
        };

        await _rejectionRepository.AddAsync(rejection);
        await _auditLogService.LogAsync(
            performedByUserId,
            "CreateRejectionRecord",
            "RejectionRecord",
            rejection.RejectionId.ToString(),
            $"Recorded disposal of {rejection.RejectedKg} KG for processing #{processing.ProcessingId}.");

        var created = await _rejectionRepository.GetByIdAsync(rejection.RejectionId);
        return MapToDto(created!);
    }

    private static RejectionRecordDto MapToDto(RejectionRecord record) => new()
    {
        RejectionId = record.RejectionId,
        ProcessingId = record.ProcessingId,
        HarvestId = record.ProcessingRecord?.HarvestId ?? 0,
        HarvestReferenceCode = record.ProcessingRecord?.HarvestRecord?.ReferenceCode ?? string.Empty,
        GroupId = record.ProcessingRecord?.HarvestRecord?.GroupId ?? 0,
        GroupName = record.ProcessingRecord?.HarvestRecord?.Group?.GroupName ?? string.Empty,
        RejectedKg = record.RejectedKg,
        Reason = record.Reason,
        DisposalDate = record.DisposalDate,
        IsDiscarded = record.IsDiscarded,
        CreatedAt = record.CreatedAt
    };
}
