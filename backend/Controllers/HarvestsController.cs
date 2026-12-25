using System.Security.Claims;
using backend.Authorization;
using backend.DTOs;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class HarvestsController : ControllerBase
{
    private readonly IHarvestService _harvestService;

    public HarvestsController(IHarvestService harvestService)
    {
        _harvestService = harvestService;
    }

    [HttpGet]
    public async Task<ActionResult<List<HarvestRecordDto>>> GetAll(
        [FromQuery] int? groupId = null,
        [FromQuery] DateOnly? fromDate = null,
        [FromQuery] DateOnly? toDate = null)
    {
        return Ok(await _harvestService.GetAllAsync(groupId, fromDate, toDate));
    }

    [HttpGet("pending")]
    public async Task<ActionResult<List<HarvestRecordDto>>> GetPendingProcessing()
    {
        return Ok(await _harvestService.GetPendingProcessingAsync());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<HarvestRecordDto>> GetById(int id)
    {
        var record = await _harvestService.GetByIdAsync(id);
        return record is null ? NotFound() : Ok(record);
    }

    [HttpPost]
    [RequirePermission("Register harvest")]
    public async Task<ActionResult<HarvestRecordDto>> Create([FromBody] CreateHarvestRecordDto dto)
    {
        var userId = GetCurrentUserId();
        if (!userId.HasValue)
        {
            return Unauthorized();
        }

        try
        {
            var record = await _harvestService.CreateAsync(dto, userId.Value);
            return CreatedAtAction(nameof(GetById), new { id = record.HarvestId }, record);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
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
