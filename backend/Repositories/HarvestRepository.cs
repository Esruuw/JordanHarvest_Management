using backend.Data;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories;

public class HarvestRepository : IHarvestRepository
{
    private readonly AppDbContext _context;

    public HarvestRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<HarvestRecord>> GetAllAsync(int? groupId = null, DateOnly? fromDate = null, DateOnly? toDate = null)
    {
        var query = _context.HarvestRecords
            .Include(h => h.Group)
            .Include(h => h.Basket)
            .Include(h => h.TunnelNavigation)
            .Include(h => h.HarvestBaskets)
                .ThenInclude(hb => hb.Basket)
            .Include(h => h.Registrar)
            .Include(h => h.ProcessingRecords)
            .AsNoTracking();

        if (groupId.HasValue)
        {
            query = query.Where(h => h.GroupId == groupId.Value);
        }

        if (fromDate.HasValue)
        {
            query = query.Where(h => h.HarvestDate >= fromDate.Value);
        }

        if (toDate.HasValue)
        {
            query = query.Where(h => h.HarvestDate <= toDate.Value);
        }

        return await query
            .OrderByDescending(h => h.HarvestDate)
            .ThenByDescending(h => h.HarvestId)
            .ToListAsync();
    }

    public async Task<List<HarvestRecord>> GetPendingProcessingAsync()
    {
        var records = await _context.HarvestRecords
            .Include(h => h.Group)
            .Include(h => h.Basket)
            .Include(h => h.TunnelNavigation)
            .Include(h => h.HarvestBaskets)
                .ThenInclude(hb => hb.Basket)
            .Include(h => h.Registrar)
            .Include(h => h.ProcessingRecords)
            .AsNoTracking()
            .OrderBy(h => h.HarvestDate)
            .ThenBy(h => h.HarvestId)
            .ToListAsync();

        return records
            .Where(h => h.ProcessingRecords.Sum(p => p.CleanKg + p.RejectedKg) < h.TotalKg)
            .ToList();
    }

    public async Task<HarvestRecord?> GetByIdAsync(int harvestId)
    {
        return await _context.HarvestRecords
            .Include(h => h.Group)
            .Include(h => h.Basket)
            .Include(h => h.TunnelNavigation)
            .Include(h => h.HarvestBaskets)
                .ThenInclude(hb => hb.Basket)
            .Include(h => h.Registrar)
            .Include(h => h.ProcessingRecords)
            .FirstOrDefaultAsync(h => h.HarvestId == harvestId);
    }

    public async Task<bool> ExistsForGroupAndDateAsync(int groupId, DateOnly harvestDate)
    {
        return await _context.HarvestRecords
            .AnyAsync(h => h.GroupId == groupId && h.HarvestDate == harvestDate);
    }

    public async Task<int> CountByDateAsync(DateOnly harvestDate)
    {
        return await _context.HarvestRecords
            .CountAsync(h => h.HarvestDate == harvestDate);
    }

    public async Task<HarvestRecord> AddAsync(HarvestRecord harvestRecord)
    {
        await _context.HarvestRecords.AddAsync(harvestRecord);
        await _context.SaveChangesAsync();
        return harvestRecord;
    }
}
