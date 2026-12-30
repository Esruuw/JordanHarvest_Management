using backend.Authorization;
using backend.DTOs;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
[RequirePermission("Dashboard & production reports")]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(IReportService reportService)
    {
        _reportService = reportService;
    }

    [HttpGet("daily")]
    public async Task<ActionResult<DailyProductionReportDto>> GetDaily(
        [FromQuery] DateOnly? date = null,
        [FromQuery] int? groupId = null,
        [FromQuery] int? tunnelId = null)
    {
        var targetDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow);
        return Ok(await _reportService.GetDailyReportAsync(targetDate, groupId, tunnelId));
    }

    [HttpGet("monthly")]
    public async Task<ActionResult<MonthlyProductionReportDto>> GetMonthly(
        [FromQuery] int? year = null,
        [FromQuery] int? month = null,
        [FromQuery] int? groupId = null,
        [FromQuery] int? tunnelId = null)
    {
        var now = DateTime.UtcNow;
        var targetYear = year ?? now.Year;
        var targetMonth = month ?? now.Month;

        if (targetMonth < 1 || targetMonth > 12)
        {
            return BadRequest(new { message = "Month must be between 1 and 12." });
        }

        return Ok(await _reportService.GetMonthlyReportAsync(targetYear, targetMonth, groupId, tunnelId));
    }

    [HttpGet("annual")]
    public async Task<ActionResult<AnnualProductionReportDto>> GetAnnual(
        [FromQuery] int? year = null,
        [FromQuery] int? groupId = null,
        [FromQuery] int? tunnelId = null)
    {
        var targetYear = year ?? DateTime.UtcNow.Year;
        return Ok(await _reportService.GetAnnualReportAsync(targetYear, groupId, tunnelId));
    }

    [HttpGet("group-comparison")]
    public async Task<ActionResult<List<GroupProductionReportDto>>> GetGroupComparison(
        [FromQuery] DateOnly? fromDate = null,
        [FromQuery] DateOnly? toDate = null,
        [FromQuery] int? groupId = null,
        [FromQuery] int? tunnelId = null)
    {
        return Ok(await _reportService.GetGroupComparisonAsync(fromDate, toDate, groupId, tunnelId));
    }
}

