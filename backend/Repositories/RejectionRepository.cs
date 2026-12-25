using backend.Data;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories;

public class RejectionRepository : IRejectionRepository
{
    private readonly AppDbContext _context;

    public RejectionRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<RejectionRecord>> GetAllAsync(int? groupId = null, DateOnly? fromDate = null, DateOnly? toDate = null)
    {
        var query = _context.RejectionRecords
            .Include(r => r.ProcessingRecord)
                .ThenInclude(p => p.HarvestRecord)
                    .ThenInclude(h => h.Group)
            .AsNoTracking();

        if (groupId.HasValue)
        {
            query = query.Where(r => r.ProcessingRecord.HarvestRecord.GroupId == groupId.Value);
        }

        if (fromDate.HasValue)
        {
            query = query.Where(r => r.DisposalDate >= fromDate.Value);
        }

        if (toDate.HasValue)
        {
            query = query.Where(r => r.DisposalDate <= toDate.Value);
        }

        return await query
            .OrderByDescending(r => r.DisposalDate)
            .ThenByDescending(r => r.RejectionId)
            .ToListAsync();
    }

    public async Task<RejectionRecord?> GetByIdAsync(int rejectionId)
    {
        return await _context.RejectionRecords
            .Include(r => r.ProcessingRecord)
                .ThenInclude(p => p.HarvestRecord)
                    .ThenInclude(h => h.Group)
            .FirstOrDefaultAsync(r => r.RejectionId == rejectionId);
    }

    public async Task<RejectionRecord> AddAsync(RejectionRecord rejectionRecord)
    {
        await _context.RejectionRecords.AddAsync(rejectionRecord);
        await _context.SaveChangesAsync();
        return rejectionRecord;
    }
}
