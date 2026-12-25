using backend.DTOs;
using backend.Models;
using backend.Repositories;

namespace backend.Services;

public class GroupService : IGroupService
{
    private readonly IGroupRepository _groupRepository;
    private readonly IAuditLogService _auditLogService;

    public GroupService(IGroupRepository groupRepository, IAuditLogService auditLogService)
    {
        _groupRepository = groupRepository;
        _auditLogService = auditLogService;
    }

    public async Task<List<GroupDto>> GetAllAsync(bool? isActive = null)
    {
        var groups = await _groupRepository.GetAllAsync(isActive);
        return groups.Select(MapToDto).ToList();
    }

    public async Task<GroupDto?> GetByIdAsync(int groupId)
    {
        var group = await _groupRepository.GetByIdAsync(groupId);
        return group is null ? null : MapToDto(group);
    }

    public async Task<GroupDto> CreateAsync(CreateGroupDto dto, int? performedByUserId)
    {
        var name = dto.GroupName.Trim();
        var existing = await _groupRepository.GetByNameAsync(name);
        if (existing is not null)
        {
            throw new InvalidOperationException($"Group '{name}' already exists.");
        }

        var group = new AgriculturalGroup
        {
            GroupName = name,
            Description = dto.Description?.Trim(),
            IsActive = true
        };

        await _groupRepository.AddAsync(group);
        await _auditLogService.LogAsync(performedByUserId, "CreateGroup", "AgriculturalGroup", group.GroupId.ToString(), $"Created group '{group.GroupName}'.");

        return MapToDto(group);
    }

    public async Task<GroupDto?> UpdateAsync(int groupId, UpdateGroupDto dto, int? performedByUserId)
    {
        var group = await _groupRepository.GetByIdAsync(groupId);
        if (group is null)
        {
            return null;
        }

        var name = dto.GroupName.Trim();
        var existingWithName = await _groupRepository.GetByNameAsync(name);
        if (existingWithName is not null && existingWithName.GroupId != groupId)
        {
            throw new InvalidOperationException($"Another group named '{name}' already exists.");
        }

        group.GroupName = name;
        group.Description = dto.Description?.Trim();
        group.IsActive = dto.IsActive;

        await _groupRepository.UpdateAsync(group);
        await _auditLogService.LogAsync(performedByUserId, "UpdateGroup", "AgriculturalGroup", group.GroupId.ToString(), $"Updated group '{group.GroupName}'.");

        return MapToDto(group);
    }

    public async Task<GroupDto?> SetActiveStatusAsync(int groupId, bool isActive, int? performedByUserId)
    {
        var group = await _groupRepository.GetByIdAsync(groupId);
        if (group is null)
        {
            return null;
        }

        group.IsActive = isActive;
        await _groupRepository.UpdateAsync(group);

        var action = isActive ? "ActivateGroup" : "DeactivateGroup";
        await _auditLogService.LogAsync(performedByUserId, action, "AgriculturalGroup", group.GroupId.ToString(), $"Group '{group.GroupName}' active={isActive}.");

        return MapToDto(group);
    }

    private static GroupDto MapToDto(AgriculturalGroup group) => new()
    {
        GroupId = group.GroupId,
        GroupName = group.GroupName,
        Description = group.Description,
        IsActive = group.IsActive,
        MemberCount = group.Members.Count(m => m.IsActive),
        CreatedAt = group.CreatedAt
    };
}
