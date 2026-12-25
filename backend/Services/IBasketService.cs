using backend.DTOs;

namespace backend.Services;

public interface IBasketService
{
    Task<List<BasketDto>> GetAllAsync();
    Task<BasketDto?> GetByIdAsync(int basketId);
    Task<BasketDto> CreateAsync(CreateBasketDto dto, int? performedByUserId);
    Task<BasketDto?> UpdateAsync(int basketId, UpdateBasketDto dto, int? performedByUserId);
    Task<bool> DeleteAsync(int basketId, int? performedByUserId);
}
