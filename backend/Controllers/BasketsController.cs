using System.Security.Claims;
using backend.DTOs;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BasketsController : ControllerBase
{
    private readonly IBasketService _basketService;

    public BasketsController(IBasketService basketService)
    {
        _basketService = basketService;
    }

    [HttpGet]
    public async Task<ActionResult<List<BasketDto>>> GetAll()
    {
        return Ok(await _basketService.GetAllAsync());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<BasketDto>> GetById(int id)
    {
        var basket = await _basketService.GetByIdAsync(id);
        return basket is null ? NotFound() : Ok(basket);
    }

    [HttpPost]
    public async Task<ActionResult<BasketDto>> Create([FromBody] CreateBasketDto dto)
    {
        try
        {
            var basket = await _basketService.CreateAsync(dto, GetCurrentUserId());
            return CreatedAtAction(nameof(GetById), new { id = basket.BasketId }, basket);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<BasketDto>> Update(int id, [FromBody] UpdateBasketDto dto)
    {
        try
        {
            var basket = await _basketService.UpdateAsync(id, dto, GetCurrentUserId());
            return basket is null ? NotFound() : Ok(basket);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            var deleted = await _basketService.DeleteAsync(id, GetCurrentUserId());
            return deleted ? NoContent() : NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    private int? GetCurrentUserId()
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(raw, out var id) ? id : null;
    }
}
