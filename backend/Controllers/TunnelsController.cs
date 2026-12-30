using System.Security.Claims;
using backend.DTOs;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TunnelsController : ControllerBase
{
    private readonly ITunnelService _tunnelService;

    public TunnelsController(ITunnelService tunnelService)
    {
        _tunnelService = tunnelService;
    }

    [HttpGet]
    public async Task<ActionResult<List<TunnelDto>>> GetAll()
    {
        return Ok(await _tunnelService.GetAllAsync());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<TunnelDto>> GetById(int id)
    {
        var tunnel = await _tunnelService.GetByIdAsync(id);
        return tunnel is null ? NotFound() : Ok(tunnel);
    }

    [HttpPost]
    public async Task<ActionResult<TunnelDto>> Create([FromBody] CreateTunnelDto dto)
    {
        try
        {
            var tunnel = await _tunnelService.CreateAsync(dto, GetCurrentUserId());
            return CreatedAtAction(nameof(GetById), new { id = tunnel.TunnelId }, tunnel);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<TunnelDto>> Update(int id, [FromBody] UpdateTunnelDto dto)
    {
        try
        {
            var tunnel = await _tunnelService.UpdateAsync(id, dto, GetCurrentUserId());
            return tunnel is null ? NotFound() : Ok(tunnel);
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
            var deleted = await _tunnelService.DeleteAsync(id, GetCurrentUserId());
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
