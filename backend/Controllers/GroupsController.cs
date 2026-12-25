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
public class GroupsController : ControllerBase
{
    private readonly IGroupService _groupService;

    public GroupsController(IGroupService groupService)
    {
        _groupService = groupService;
    }

    [HttpGet]
    public async Task<ActionResult<List<GroupDto>>> GetAll([FromQuery] bool? isActive = null)
    {
        return Ok(await _groupService.GetAllAsync(isActive));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<GroupDto>> GetById(int id)
    {
        var group = await _groupService.GetByIdAsync(id);
        return group is null ? NotFound() : Ok(group);
    }

    [HttpPost]
    [RequirePermission("Manage groups")]
    public async Task<ActionResult<GroupDto>> Create([FromBody] CreateGroupDto dto)
    {
        try
        {
            var group = await _groupService.CreateAsync(dto, GetCurrentUserId());
            return CreatedAtAction(nameof(GetById), new { id = group.GroupId }, group);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    [HttpPut("{id:int}")]
    [RequirePermission("Manage groups")]
    public async Task<ActionResult<GroupDto>> Update(int id, [FromBody] UpdateGroupDto dto)
    {
        try
        {
            var group = await _groupService.UpdateAsync(id, dto, GetCurrentUserId());
            return group is null ? NotFound() : Ok(group);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    [HttpPatch("{id:int}/activate")]
    [RequirePermission("Manage groups")]
    public async Task<ActionResult<GroupDto>> Activate(int id)
    {
        var group = await _groupService.SetActiveStatusAsync(id, true, GetCurrentUserId());
        return group is null ? NotFound() : Ok(group);
    }

    [HttpPatch("{id:int}/deactivate")]
    [RequirePermission("Manage groups")]
    public async Task<ActionResult<GroupDto>> Deactivate(int id)
    {
        var group = await _groupService.SetActiveStatusAsync(id, false, GetCurrentUserId());
        return group is null ? NotFound() : Ok(group);
    }

    private int? GetCurrentUserId()
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(raw, out var id) ? id : null;
    }
}
