using backend.Models;

namespace backend.Repositories;

public interface IRoleRepository
{
    Task<List<Role>> GetAllAsync();
    Task<List<Role>> GetByIdsAsync(IEnumerable<int> roleIds);
    Task<Role?> GetByIdAsync(int roleId);
}
