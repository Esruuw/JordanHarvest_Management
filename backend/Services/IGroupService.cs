using backend.DTOs;

namespace backend.Services;

public interface IGroupService
{
    Task<List<GroupDto>> GetAllAsync(bool? isActive = null);
    Task<GroupDto?> GetByIdAsync(int groupId);
    Task<GroupDto> CreateAsync(CreateGroupDto dto, int? performedByUserId);
    Task<GroupDto?> UpdateAsync(int groupId, UpdateGroupDto dto, int? performedByUserId);
    Task<GroupDto?> SetActiveStatusAsync(int groupId, bool isActive, int? performedByUserId);
}
