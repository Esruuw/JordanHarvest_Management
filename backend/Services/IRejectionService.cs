using backend.DTOs;

namespace backend.Services;

public interface IRejectionService
{
    Task<List<RejectionRecordDto>> GetAllAsync(int? groupId = null, DateOnly? fromDate = null, DateOnly? toDate = null);
    Task<RejectionRecordDto?> GetByIdAsync(int rejectionId);
    Task<RejectionRecordDto> CreateAsync(CreateRejectionRecordDto dto, int? performedByUserId);
}
