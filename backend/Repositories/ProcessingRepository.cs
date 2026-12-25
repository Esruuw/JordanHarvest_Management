using backend.Data;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories;

public class ProcessingRepository : IProcessingRepository
{
    private readonly AppDbContext _context;

    public ProcessingRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<ProcessingRecord>> GetAllAsync(int? groupId = null, DateOnly? fromDate = null, DateOnly? toDate = null)
    {
        var query = _context.ProcessingRecords
            .Include(p => p.HarvestRecord)
                .ThenInclude(h => h.Group)
            .Include(p => p.Registrar)
            .AsNoTracking();

        if (groupId.HasValue)
        {
            query = query.Where(p => p.HarvestRecord.GroupId == groupId.Value);
        }

        if (fromDate.HasValue)
        {
            query = query.Where(p => p.ProcessingDate >= fromDate.Value);
        }

        if (toDate.HasValue)
        {
            query = query.Where(p => p.ProcessingDate <= toDate.Value);
        }

        return await query
            .OrderByDescending(p => p.ProcessingDate)
            .ThenByDescending(p => p.ProcessingId)
            .ToListAsync();
    }

    public async Task<ProcessingRecord?> GetByIdAsync(int processingId)
    {
        return await _context.ProcessingRecords
            .Include(p => p.HarvestRecord)
                .ThenInclude(h => h.Group)
            .Include(p => p.Registrar)
            .FirstOrDefaultAsync(p => p.ProcessingId == processingId);
    }

    public async Task<decimal> GetTotalProcessedKgForHarvestAsync(int harvestId)
    {
        return await _context.ProcessingRecords
            .Where(p => p.HarvestId == harvestId)
            .SumAsync(p => p.CleanKg + p.RejectedKg);
    }

    public async Task<ProcessingRecord> AddAsync(ProcessingRecord processingRecord)
    {
        await _context.ProcessingRecords.AddAsync(processingRecord);
        await _context.SaveChangesAsync();
        return processingRecord;
    }
}
