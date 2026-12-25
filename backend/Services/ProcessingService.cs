using backend.DTOs;
using backend.Models;
using backend.Repositories;

namespace backend.Services;

public class ProcessingService : IProcessingService
{
    private readonly IProcessingRepository _processingRepository;
    private readonly IHarvestRepository _harvestRepository;
    private readonly IRejectionRepository _rejectionRepository;
    private readonly IAuditLogService _auditLogService;

    public ProcessingService(
        IProcessingRepository processingRepository,
        IHarvestRepository harvestRepository,
        IRejectionRepository rejectionRepository,
        IAuditLogService auditLogService)
    {
        _processingRepository = processingRepository;
        _harvestRepository = harvestRepository;
        _rejectionRepository = rejectionRepository;
        _auditLogService = auditLogService;
    }

    public async Task<List<ProcessingRecordDto>> GetAllAsync(int? groupId = null, DateOnly? fromDate = null, DateOnly? toDate = null)
    {
        var records = await _processingRepository.GetAllAsync(groupId, fromDate, toDate);
        return records.Select(MapToDto).ToList();
    }

    public async Task<ProcessingRecordDto?> GetByIdAsync(int processingId)
    {
        var record = await _processingRepository.GetByIdAsync(processingId);
        return record is null ? null : MapToDto(record);
    }

    public async Task<ProcessingRecordDto> CreateAsync(CreateProcessingRecordDto dto, int recordedByUserId)
    {
        // BR-04: Processing must reference an existing harvest record.
        var harvest = await _harvestRepository.GetByIdAsync(dto.HarvestId)
            ?? throw new ArgumentException($"Harvest record {dto.HarvestId} does not exist.");

        // BR-05: Clean and rejected quantities must be recorded separately and non-negative.
        if (dto.CleanKg < 0 || dto.RejectedKg < 0)
        {
            throw new ArgumentException("Clean and rejected quantities cannot be negative.");
        }

        var batchProcessedKg = dto.CleanKg + dto.RejectedKg;
        if (batchProcessedKg <= 0)
        {
            throw new ArgumentException("Total processed quantity (Clean + Rejected) must be greater than zero.");
        }

        // BR-06: Validate processing quantities against quantity available for processing.
        var alreadyProcessedKg = await _processingRepository.GetTotalProcessedKgForHarvestAsync(dto.HarvestId);
        var availableKg = harvest.TotalKg - alreadyProcessedKg;

        if (batchProcessedKg > availableKg)
        {
            throw new InvalidOperationException(
                $"Processed quantity ({batchProcessedKg} KG) exceeds available quantity ({availableKg} KG) for harvest {harvest.ReferenceCode}.");
        }

        var processing = new ProcessingRecord
        {
            HarvestId = dto.HarvestId,
            RecordedBy = recordedByUserId,
            ProcessingDate = dto.ProcessingDate,
            CleanKg = dto.CleanKg,
            RejectedKg = dto.RejectedKg,
            Notes = dto.Notes?.Trim()
        };

        await _processingRepository.AddAsync(processing);

        // BR-07 & BR-08: Rejected herbs are permanently discarded and tracked separately.
        if (dto.RejectedKg > 0)
        {
            var rejection = new RejectionRecord
            {
                ProcessingId = processing.ProcessingId,
                RejectedKg = dto.RejectedKg,
                Reason = string.IsNullOrWhiteSpace(dto.RejectionReason) ? "Dirty / rejected during sorting" : dto.RejectionReason.Trim(),
                DisposalDate = dto.ProcessingDate,
                IsDiscarded = true
            };
            await _rejectionRepository.AddAsync(rejection);
        }

        await _auditLogService.LogAsync(
            recordedByUserId,
            "CreateProcessingRecord",
            "ProcessingRecord",
            processing.ProcessingId.ToString(),
            $"Processed {batchProcessedKg} KG (Clean={dto.CleanKg} KG, Rejected={dto.RejectedKg} KG) for harvest {harvest.ReferenceCode}.");

        var created = await _processingRepository.GetByIdAsync(processing.ProcessingId);
        return MapToDto(created!);
    }

    private static ProcessingRecordDto MapToDto(ProcessingRecord record)
    {
        var processedKg = record.CleanKg + record.RejectedKg;
        var efficiency = processedKg > 0 ? Math.Round((record.CleanKg / processedKg) * 100m, 2) : 0m;
        var rejectionRate = processedKg > 0 ? Math.Round((record.RejectedKg / processedKg) * 100m, 2) : 0m;

        return new ProcessingRecordDto
        {
            ProcessingId = record.ProcessingId,
            HarvestId = record.HarvestId,
            HarvestReferenceCode = record.HarvestRecord?.ReferenceCode ?? string.Empty,
            GroupId = record.HarvestRecord?.GroupId ?? 0,
            GroupName = record.HarvestRecord?.Group?.GroupName ?? string.Empty,
            RecordedBy = record.RecordedBy,
            RecordedByName = record.Registrar?.FullName ?? string.Empty,
            ProcessingDate = record.ProcessingDate,
            CleanKg = record.CleanKg,
            RejectedKg = record.RejectedKg,
            ProcessedKg = processedKg,
            CleaningEfficiencyPercent = efficiency,
            RejectionRatePercent = rejectionRate,
            Notes = record.Notes,
            CreatedAt = record.CreatedAt
        };
    }
}
