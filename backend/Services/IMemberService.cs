using backend.DTOs;

namespace backend.Services;

public interface IMemberService
{
    Task<List<MemberDto>> GetAllAsync(int? groupId = null);
    Task<MemberDto?> GetByIdAsync(int memberId);
    Task<MemberDto> CreateAsync(CreateMemberDto dto, int? performedByUserId);
    Task<MemberDto?> UpdateAsync(int memberId, UpdateMemberDto dto, int? performedByUserId);
}
