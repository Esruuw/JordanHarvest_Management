using backend.DTOs;

namespace backend.Services;

public interface IHarvestService
{
    Task<List<HarvestRecordDto>> GetAllAsync(int? groupId = null, DateOnly? fromDate = null, DateOnly? toDate = null);
    Task<List<HarvestRecordDto>> GetPendingProcessingAsync();
    Task<HarvestRecordDto?> GetByIdAsync(int harvestId);
    Task<HarvestRecordDto> CreateAsync(CreateHarvestRecordDto dto, int recordedByUserId);
}
