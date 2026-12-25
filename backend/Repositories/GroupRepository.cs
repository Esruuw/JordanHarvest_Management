using backend.Data;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories;

public class GroupRepository : IGroupRepository
{
    private readonly AppDbContext _context;

    public GroupRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<AgriculturalGroup>> GetAllAsync(bool? isActive = null)
    {
        var query = _context.Groups
            .Include(g => g.Members)
            .AsNoTracking();

        if (isActive.HasValue)
        {
            query = query.Where(g => g.IsActive == isActive.Value);
        }

        return await query.OrderBy(g => g.GroupId).ToListAsync();
    }

    public async Task<AgriculturalGroup?> GetByIdAsync(int groupId)
    {
        return await _context.Groups
            .Include(g => g.Members)
            .FirstOrDefaultAsync(g => g.GroupId == groupId);
    }

    public async Task<AgriculturalGroup?> GetByNameAsync(string groupName)
    {
        return await _context.Groups
            .AsNoTracking()
            .FirstOrDefaultAsync(g => g.GroupName.ToLower() == groupName.ToLower());
    }

    public async Task<AgriculturalGroup> AddAsync(AgriculturalGroup group)
    {
        await _context.Groups.AddAsync(group);
        await _context.SaveChangesAsync();
        return group;
    }

    public async Task UpdateAsync(AgriculturalGroup group)
    {
        _context.Groups.Update(group);
        await _context.SaveChangesAsync();
    }
}
