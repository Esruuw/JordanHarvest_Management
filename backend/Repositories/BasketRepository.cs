using backend.Data;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Repositories;

public class BasketRepository : IBasketRepository
{
    private readonly AppDbContext _context;

    public BasketRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<Basket>> GetAllAsync()
    {
        return await _context.Baskets
            .AsNoTracking()
            .OrderBy(b => b.Name)
            .ToListAsync();
    }

    public async Task<Basket?> GetByIdAsync(int basketId)
    {
        return await _context.Baskets.FindAsync(basketId);
    }

    public async Task<Basket?> GetByNameAsync(string name)
    {
        return await _context.Baskets
            .AsNoTracking()
            .FirstOrDefaultAsync(b => b.Name.ToLower() == name.ToLower());
    }

    public async Task<bool> IsUsedInHarvestsAsync(int basketId)
    {
        return await _context.HarvestRecords.AnyAsync(h => h.BasketId == basketId)
            || await _context.HarvestBaskets.AnyAsync(hb => hb.BasketId == basketId);
    }

    public async Task<Basket> AddAsync(Basket basket)
    {
        await _context.Baskets.AddAsync(basket);
        await _context.SaveChangesAsync();
        return basket;
    }

    public async Task UpdateAsync(Basket basket)
    {
        _context.Baskets.Update(basket);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Basket basket)
    {
        _context.Baskets.Remove(basket);
        await _context.SaveChangesAsync();
    }
}
