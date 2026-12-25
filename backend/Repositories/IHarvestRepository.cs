using backend.Models;

namespace backend.Repositories;

public interface IHarvestRepository
{
    Task<List<HarvestRecord>> GetAllAsync(int? groupId = null, DateOnly? fromDate = null, DateOnly? toDate = null);
    Task<List<HarvestRecord>> GetPendingProcessingAsync();
    Task<HarvestRecord?> GetByIdAsync(int harvestId);
    Task<bool> ExistsForGroupAndDateAsync(int groupId, DateOnly harvestDate);
    Task<int> CountByDateAsync(DateOnly harvestDate);
    Task<HarvestRecord> AddAsync(HarvestRecord harvestRecord);
}
