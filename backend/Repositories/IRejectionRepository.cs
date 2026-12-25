using backend.Models;

namespace backend.Repositories;

public interface IRejectionRepository
{
    Task<List<RejectionRecord>> GetAllAsync(int? groupId = null, DateOnly? fromDate = null, DateOnly? toDate = null);
    Task<RejectionRecord?> GetByIdAsync(int rejectionId);
    Task<RejectionRecord> AddAsync(RejectionRecord rejectionRecord);
}
