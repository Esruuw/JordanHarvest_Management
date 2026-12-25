using System.Security.Claims;
using backend.DTOs;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RejectionsController : ControllerBase
{
    private readonly IRejectionService _rejectionService;

    public RejectionsController(IRejectionService rejectionService)
    {
        _rejectionService = rejectionService;
    }

    [HttpGet]
    public async Task<ActionResult<List<RejectionRecordDto>>> GetAll(
        [FromQuery] int? groupId = null,
        [FromQuery] DateOnly? fromDate = null,
        [FromQuery] DateOnly? toDate = null)
    {
        return Ok(await _rejectionService.GetAllAsync(groupId, fromDate, toDate));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<RejectionRecordDto>> GetById(int id)
    {
        var record = await _rejectionService.GetByIdAsync(id);
        return record is null ? NotFound() : Ok(record);
    }

    [HttpPost]
    [Authorize(Roles = "Processing Registrar,Supervisor,System Administrator")]
    public async Task<ActionResult<RejectionRecordDto>> Create([FromBody] CreateRejectionRecordDto dto)
    {
        try
        {
            var record = await _rejectionService.CreateAsync(dto, GetCurrentUserId());
            return CreatedAtAction(nameof(GetById), new { id = record.RejectionId }, record);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    private int? GetCurrentUserId()
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(raw, out var id) ? id : null;
    }
}
