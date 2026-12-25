using backend.Models;

namespace backend.Repositories;

public interface IProcessingRepository
{
    Task<List<ProcessingRecord>> GetAllAsync(int? groupId = null, DateOnly? fromDate = null, DateOnly? toDate = null);
    Task<ProcessingRecord?> GetByIdAsync(int processingId);
    Task<decimal> GetTotalProcessedKgForHarvestAsync(int harvestId);
    Task<ProcessingRecord> AddAsync(ProcessingRecord processingRecord);
}
