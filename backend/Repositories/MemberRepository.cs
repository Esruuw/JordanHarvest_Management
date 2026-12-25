using backend.Data;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories;

public class MemberRepository : IMemberRepository
{
    private readonly AppDbContext _context;

    public MemberRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<Member>> GetAllAsync(int? groupId = null)
    {
        var query = _context.Members
            .Include(m => m.Group)
            .AsNoTracking();

        if (groupId.HasValue)
        {
            query = query.Where(m => m.GroupId == groupId.Value);
        }

        return await query.OrderBy(m => m.FullName).ToListAsync();
    }

    public async Task<Member?> GetByIdAsync(int memberId)
    {
        return await _context.Members
            .Include(m => m.Group)
            .FirstOrDefaultAsync(m => m.MemberId == memberId);
    }

    public async Task<Member> AddAsync(Member member)
    {
        await _context.Members.AddAsync(member);
        await _context.SaveChangesAsync();
        return member;
    }

    public async Task UpdateAsync(Member member)
    {
        _context.Members.Update(member);
        await _context.SaveChangesAsync();
    }
}
