using backend.Data;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories;

public class TunnelRepository : ITunnelRepository
{
    private readonly AppDbContext _context;

    public TunnelRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<Tunnel>> GetAllAsync()
    {
        return await _context.Tunnels
            .AsNoTracking()
            .OrderBy(t => t.Name)
            .ToListAsync();
    }

    public async Task<Tunnel?> GetByIdAsync(int tunnelId)
    {
        return await _context.Tunnels.FindAsync(tunnelId);
    }

    public async Task<Tunnel?> GetByNameAsync(string name)
    {
        return await _context.Tunnels
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Name.ToLower() == name.ToLower());
    }

    public async Task<bool> IsUsedInHarvestsAsync(int tunnelId)
    {
        return await _context.HarvestRecords.AnyAsync(h => h.TunnelId == tunnelId);
    }

    public async Task<Tunnel> AddAsync(Tunnel tunnel)
    {
        await _context.Tunnels.AddAsync(tunnel);
        await _context.SaveChangesAsync();
        return tunnel;
    }

    public async Task UpdateAsync(Tunnel tunnel)
    {
        _context.Tunnels.Update(tunnel);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Tunnel tunnel)
    {
        _context.Tunnels.Remove(tunnel);
        await _context.SaveChangesAsync();
    }
}
