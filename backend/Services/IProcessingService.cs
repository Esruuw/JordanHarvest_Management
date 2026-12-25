using backend.DTOs;

namespace backend.Services;

public interface IProcessingService
{
    Task<List<ProcessingRecordDto>> GetAllAsync(int? groupId = null, DateOnly? fromDate = null, DateOnly? toDate = null);
    Task<ProcessingRecordDto?> GetByIdAsync(int processingId);
    Task<ProcessingRecordDto> CreateAsync(CreateProcessingRecordDto dto, int recordedByUserId);
}
