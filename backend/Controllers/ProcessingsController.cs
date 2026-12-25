using System.Security.Claims;
using backend.DTOs;
using backend.Data;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProcessingsController : ControllerBase
{
    private readonly IProcessingService _processingService;
    private readonly AppDbContext _dbContext;

    public ProcessingsController(IProcessingService processingService, AppDbContext dbContext)
    {
        _processingService = processingService;
        _dbContext = dbContext;
    }

    [HttpGet]
    public async Task<ActionResult<List<ProcessingRecordDto>>> GetAll(
        [FromQuery] int? groupId = null,
        [FromQuery] DateOnly? fromDate = null,
        [FromQuery] DateOnly? toDate = null)
    {
        return Ok(await _processingService.GetAllAsync(groupId, fromDate, toDate));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProcessingRecordDto>> GetById(int id)
    {
        var record = await _processingService.GetByIdAsync(id);
        return record is null ? NotFound() : Ok(record);
    }

    [HttpPost]
    public async Task<ActionResult<ProcessingRecordDto>> Create([FromBody] CreateProcessingRecordDto dto)
    {
        var userId = GetCurrentUserId();
        if (!userId.HasValue)
        {
            return Unauthorized();
        }

        var canRegisterCleaning = await _dbContext.UserRoles
            .Where(userRole => userRole.UserId == userId.Value)
            .AnyAsync(userRole => _dbContext.RolePermissions.Any(permission =>
                permission.RoleId == userRole.RoleId && permission.PermissionName == "Register cleaning"));
        if (!canRegisterCleaning)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = "Your assigned roles do not allow Register cleaning." });
        }

        try
        {
            var record = await _processingService.CreateAsync(dto, userId.Value);
            return CreatedAtAction(nameof(GetById), new { id = record.ProcessingId }, record);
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
