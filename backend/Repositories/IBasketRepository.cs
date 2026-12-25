using backend.Models;

namespace backend.Repositories;

public interface IBasketRepository
{
    Task<List<Basket>> GetAllAsync();
    Task<Basket?> GetByIdAsync(int basketId);
    Task<Basket?> GetByNameAsync(string name);
    Task<bool> IsUsedInHarvestsAsync(int basketId);
    Task<Basket> AddAsync(Basket basket);
    Task UpdateAsync(Basket basket);
    Task DeleteAsync(Basket basket);
}
