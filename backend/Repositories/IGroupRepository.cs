using backend.Models;

namespace backend.Repositories;

public interface IGroupRepository
{
    Task<List<AgriculturalGroup>> GetAllAsync(bool? isActive = null);
    Task<AgriculturalGroup?> GetByIdAsync(int groupId);
    Task<AgriculturalGroup?> GetByNameAsync(string groupName);
    Task<AgriculturalGroup> AddAsync(AgriculturalGroup group);
    Task UpdateAsync(AgriculturalGroup group);
}
