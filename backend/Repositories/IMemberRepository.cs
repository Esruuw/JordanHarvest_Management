using backend.Models;

namespace backend.Repositories;

public interface IMemberRepository
{
    Task<List<Member>> GetAllAsync(int? groupId = null);
    Task<Member?> GetByIdAsync(int memberId);
    Task<Member> AddAsync(Member member);
    Task UpdateAsync(Member member);
}
