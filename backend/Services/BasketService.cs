using backend.DTOs;
using backend.Models;
using backend.Repositories;

namespace backend.Services;

public class BasketService : IBasketService
{
    private readonly IBasketRepository _basketRepository;
    private readonly IAuditLogService _auditLogService;

    public BasketService(IBasketRepository basketRepository, IAuditLogService auditLogService)
    {
        _basketRepository = basketRepository;
        _auditLogService = auditLogService;
    }

    public async Task<List<BasketDto>> GetAllAsync()
    {
        var baskets = await _basketRepository.GetAllAsync();
        return baskets.Select(MapToDto).ToList();
    }

    public async Task<BasketDto?> GetByIdAsync(int basketId)
    {
        var basket = await _basketRepository.GetByIdAsync(basketId);
        return basket is null ? null : MapToDto(basket);
    }

    public async Task<BasketDto> CreateAsync(CreateBasketDto dto, int? performedByUserId)
    {
        var name = dto.Name.Trim();
        var existing = await _basketRepository.GetByNameAsync(name);
        if (existing is not null)
        {
            throw new InvalidOperationException($"Basket '{name}' already exists.");
        }

        var basket = new Basket
        {
            Name = name,
            Description = dto.Description?.Trim()
        };

        await _basketRepository.AddAsync(basket);
        await _auditLogService.LogAsync(performedByUserId, "CreateBasket", "Basket", basket.BasketId.ToString(), $"Created basket '{basket.Name}'.");

        return MapToDto(basket);
    }

    public async Task<BasketDto?> UpdateAsync(int basketId, UpdateBasketDto dto, int? performedByUserId)
    {
        var basket = await _basketRepository.GetByIdAsync(basketId);
        if (basket is null)
        {
            return null;
        }

        var name = dto.Name.Trim();
        var existingWithName = await _basketRepository.GetByNameAsync(name);
        if (existingWithName is not null && existingWithName.BasketId != basketId)
        {
            throw new InvalidOperationException($"Another basket named '{name}' already exists.");
        }

        basket.Name = name;
        basket.Description = dto.Description?.Trim();

        await _basketRepository.UpdateAsync(basket);
        await _auditLogService.LogAsync(performedByUserId, "UpdateBasket", "Basket", basket.BasketId.ToString(), $"Updated basket '{basket.Name}'.");

        return MapToDto(basket);
    }

    public async Task<bool> DeleteAsync(int basketId, int? performedByUserId)
    {
        var basket = await _basketRepository.GetByIdAsync(basketId);
        if (basket is null)
        {
            return false;
        }

        if (await _basketRepository.IsUsedInHarvestsAsync(basketId))
        {
            throw new InvalidOperationException($"Cannot delete basket '{basket.Name}' because it is used in existing harvest records.");
        }

        await _basketRepository.DeleteAsync(basket);
        await _auditLogService.LogAsync(performedByUserId, "DeleteBasket", "Basket", basketId.ToString(), $"Deleted basket '{basket.Name}'.");

        return true;
    }

    private static BasketDto MapToDto(Basket basket) => new()
    {
        BasketId = basket.BasketId,
        Name = basket.Name,
        Description = basket.Description
    };
}
