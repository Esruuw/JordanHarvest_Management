using backend.DTOs;
using backend.Models;
using backend.Repositories;

namespace backend.Services;

public class HarvestService : IHarvestService
{
    private readonly IHarvestRepository _harvestRepository;
    private readonly IGroupRepository _groupRepository;
    private readonly IBasketRepository _basketRepository;
    private readonly ITunnelRepository _tunnelRepository;
    private readonly IAuditLogService _auditLogService;

    public HarvestService(
        IHarvestRepository harvestRepository,
        IGroupRepository groupRepository,
        IBasketRepository basketRepository,
        ITunnelRepository tunnelRepository,
        IAuditLogService auditLogService)
    {
        _harvestRepository = harvestRepository;
        _groupRepository = groupRepository;
        _basketRepository = basketRepository;
        _tunnelRepository = tunnelRepository;
        _auditLogService = auditLogService;
    }

    public async Task<List<HarvestRecordDto>> GetAllAsync(int? groupId = null, DateOnly? fromDate = null, DateOnly? toDate = null)
    {
        var records = await _harvestRepository.GetAllAsync(groupId, fromDate, toDate);
        return records.Select(MapToDto).ToList();
    }

    public async Task<List<HarvestRecordDto>> GetPendingProcessingAsync()
    {
        var records = await _harvestRepository.GetPendingProcessingAsync();
        return records.Select(MapToDto).ToList();
    }

    public async Task<HarvestRecordDto?> GetByIdAsync(int harvestId)
    {
        var record = await _harvestRepository.GetByIdAsync(harvestId);
        return record is null ? null : MapToDto(record);
    }

    public async Task<HarvestRecordDto> CreateAsync(CreateHarvestRecordDto dto, int recordedByUserId)
    {
        // BR-01: Every harvest record must belong to one agricultural group.
        var group = await _groupRepository.GetByIdAsync(dto.GroupId)
            ?? throw new ArgumentException($"Agricultural group {dto.GroupId} does not exist.");

        if (!group.IsActive)
        {
            throw new InvalidOperationException($"Cannot record harvest for inactive group '{group.GroupName}'.");
        }

        if (dto.BasketId.HasValue)
        {
            _ = await _basketRepository.GetByIdAsync(dto.BasketId.Value)
                ?? throw new ArgumentException($"Basket {dto.BasketId.Value} does not exist.");
        }

        string? tunnelName = string.IsNullOrWhiteSpace(dto.Tunnel) ? null : dto.Tunnel.Trim();
        if (dto.TunnelId.HasValue)
        {
            var tunnel = await _tunnelRepository.GetByIdAsync(dto.TunnelId.Value)
                ?? throw new ArgumentException($"Tunnel {dto.TunnelId.Value} does not exist.");
            tunnelName = tunnel.Name;
        }

        var harvestBaskets = new List<HarvestBasket>();
        decimal totalKg;

        if (dto.Baskets.Count > 0)
        {
            foreach (var item in dto.Baskets)
            {
                if (item.WeightKg <= 0)
                {
                    throw new ArgumentException("Each selected basket weight must be greater than zero.");
                }

                _ = await _basketRepository.GetByIdAsync(item.BasketId)
                    ?? throw new ArgumentException($"Basket {item.BasketId} does not exist.");

                harvestBaskets.Add(new HarvestBasket
                {
                    BasketId = item.BasketId,
                    WeightKg = item.WeightKg
                });
            }

            totalKg = harvestBaskets.Sum(b => b.WeightKg);
        }
        else if (dto.TotalKg.HasValue && dto.TotalKg.Value > 0)
        {
            totalKg = dto.TotalKg.Value;
        }
        else
        {
            // BR-02: Harvest quantities must be greater than zero.
            throw new ArgumentException("Select at least one basket with weight greater than zero.");
        }

        // Duplicate-entry control: prevent duplicate daily harvest for the same group and date.
        if (await _harvestRepository.ExistsForGroupAndDateAsync(dto.GroupId, dto.HarvestDate))
        {
            throw new InvalidOperationException($"A harvest record for '{group.GroupName}' on {dto.HarvestDate:yyyy-MM-dd} already exists.");
        }

        var countOnDate = await _harvestRepository.CountByDateAsync(dto.HarvestDate);
        var referenceCode = $"HRV-{dto.HarvestDate:yyyyMMdd}-{(countOnDate + 1):D4}";

        // BR-03 & BR-10: Record registrar and date.
        var record = new HarvestRecord
        {
            ReferenceCode = referenceCode,
            GroupId = dto.GroupId,
            BasketId = dto.BasketId ?? (harvestBaskets.Count == 1 ? harvestBaskets[0].BasketId : null),
            TunnelId = dto.TunnelId,
            RecordedBy = recordedByUserId,
            HarvestDate = dto.HarvestDate,
            TotalKg = totalKg,
            Tunnel = tunnelName,
            Notes = dto.Notes?.Trim(),
            HarvestBaskets = harvestBaskets
        };

        await _harvestRepository.AddAsync(record);
        await _auditLogService.LogAsync(
            recordedByUserId,
            "CreateHarvestRecord",
            "HarvestRecord",
            record.HarvestId.ToString(),
            $"Recorded {record.TotalKg} KG for '{group.GroupName}' on {record.HarvestDate:yyyy-MM-dd} ({record.ReferenceCode}).");

        var created = await _harvestRepository.GetByIdAsync(record.HarvestId);
        return MapToDto(created!);
    }

    private static HarvestRecordDto MapToDto(HarvestRecord record)
    {
        var processedKg = record.ProcessingRecords.Sum(p => p.CleanKg + p.RejectedKg);
        return new HarvestRecordDto
        {
            HarvestId = record.HarvestId,
            ReferenceCode = record.ReferenceCode,
            GroupId = record.GroupId,
            GroupName = record.Group?.GroupName ?? string.Empty,
            BasketId = record.BasketId,
            BasketName = record.Basket?.Name,
            RecordedBy = record.RecordedBy,
            RecordedByName = record.Registrar?.FullName ?? string.Empty,
            HarvestDate = record.HarvestDate,
            TotalKg = record.TotalKg,
            ProcessedKg = processedKg,
            RemainingKg = Math.Max(0, record.TotalKg - processedKg),
            TunnelId = record.TunnelId,
            Tunnel = record.TunnelNavigation?.Name ?? record.Tunnel,
            Notes = record.Notes,
            CreatedAt = record.CreatedAt,
            Baskets = record.HarvestBaskets.Select(hb => new HarvestBasketDto
            {
                BasketId = hb.BasketId,
                BasketName = hb.Basket?.Name ?? string.Empty,
                WeightKg = hb.WeightKg
            }).ToList()
        };
    }
}
