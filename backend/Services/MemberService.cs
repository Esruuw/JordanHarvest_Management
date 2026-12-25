using backend.DTOs;
using backend.Models;
using backend.Repositories;

namespace backend.Services;

public class MemberService : IMemberService
{
    private readonly IMemberRepository _memberRepository;
    private readonly IGroupRepository _groupRepository;
    private readonly IAuditLogService _auditLogService;

    public MemberService(
        IMemberRepository memberRepository,
        IGroupRepository groupRepository,
        IAuditLogService auditLogService)
    {
        _memberRepository = memberRepository;
        _groupRepository = groupRepository;
        _auditLogService = auditLogService;
    }

    public async Task<List<MemberDto>> GetAllAsync(int? groupId = null)
    {
        var members = await _memberRepository.GetAllAsync(groupId);
        return members.Select(MapToDto).ToList();
    }

    public async Task<MemberDto?> GetByIdAsync(int memberId)
    {
        var member = await _memberRepository.GetByIdAsync(memberId);
        return member is null ? null : MapToDto(member);
    }

    public async Task<MemberDto> CreateAsync(CreateMemberDto dto, int? performedByUserId)
    {
        var group = await _groupRepository.GetByIdAsync(dto.GroupId)
            ?? throw new ArgumentException($"Group {dto.GroupId} does not exist.");

        var member = new Member
        {
            GroupId = group.GroupId,
            FullName = dto.FullName.Trim(),
            IsActive = true
        };

        await _memberRepository.AddAsync(member);
        await _auditLogService.LogAsync(performedByUserId, "CreateMember", "Member", member.MemberId.ToString(), $"Registered member '{member.FullName}' in group '{group.GroupName}'.");

        var created = await _memberRepository.GetByIdAsync(member.MemberId);
        return MapToDto(created!);
    }

    public async Task<MemberDto?> UpdateAsync(int memberId, UpdateMemberDto dto, int? performedByUserId)
    {
        var member = await _memberRepository.GetByIdAsync(memberId);
        if (member is null)
        {
            return null;
        }

        var group = await _groupRepository.GetByIdAsync(dto.GroupId)
            ?? throw new ArgumentException($"Group {dto.GroupId} does not exist.");

        member.GroupId = group.GroupId;
        member.FullName = dto.FullName.Trim();
        member.IsActive = dto.IsActive;

        await _memberRepository.UpdateAsync(member);
        await _auditLogService.LogAsync(performedByUserId, "UpdateMember", "Member", member.MemberId.ToString(), $"Updated member '{member.FullName}'.");

        var updated = await _memberRepository.GetByIdAsync(memberId);
        return MapToDto(updated!);
    }

    private static MemberDto MapToDto(Member member) => new()
    {
        MemberId = member.MemberId,
        GroupId = member.GroupId,
        GroupName = member.Group?.GroupName ?? string.Empty,
        FullName = member.FullName,
        IsActive = member.IsActive,
        CreatedAt = member.CreatedAt
    };
}
