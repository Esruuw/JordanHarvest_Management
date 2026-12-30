using backend.Models;

namespace backend.Repositories;

public interface ITunnelRepository
{
    Task<List<Tunnel>> GetAllAsync();
    Task<Tunnel?> GetByIdAsync(int tunnelId);
    Task<Tunnel?> GetByNameAsync(string name);
    Task<bool> IsUsedInHarvestsAsync(int tunnelId);
    Task<Tunnel> AddAsync(Tunnel tunnel);
    Task UpdateAsync(Tunnel tunnel);
    Task DeleteAsync(Tunnel tunnel);
}
