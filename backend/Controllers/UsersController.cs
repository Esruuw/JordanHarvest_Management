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
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;

    public UsersController(IUserService userService)
    {
        _userService = userService;
    }

    [HttpGet]
    [RequirePermission("Users and role assignment")]
    public async Task<ActionResult<List<UserDto>>> GetAll()
    {
        return Ok(await _userService.GetAllAsync());
    }

    [HttpGet("{id:int}")]
    [RequirePermission("Users and role assignment")]
    public async Task<ActionResult<UserDto>> GetById(int id)
    {
        var user = await _userService.GetByIdAsync(id);
        return user is null ? NotFound() : Ok(user);
    }

    [HttpPost]
    [RequirePermission("Users and role assignment")]
    public async Task<ActionResult<UserDto>> Create([FromBody] CreateUserDto dto)
    {
        try
        {
            var user = await _userService.CreateAsync(dto, GetCurrentUserId());
            return CreatedAtAction(nameof(GetById), new { id = user.UserId }, user);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{id:int}")]
    [RequirePermission("Users and role assignment")]
    public async Task<ActionResult<UserDto>> Update(int id, [FromBody] UpdateUserDto dto)
    {
        var user = await _userService.UpdateAsync(id, dto, GetCurrentUserId());
        return user is null ? NotFound() : Ok(user);
    }

    [HttpPut("{id:int}/roles")]
    [RequirePermission("Users and role assignment")]
    public async Task<ActionResult<UserDto>> AssignRoles(int id, [FromBody] AssignRolesDto dto)
    {
        try
        {
            var user = await _userService.AssignRolesAsync(id, dto, GetCurrentUserId());
            return user is null ? NotFound() : Ok(user);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("roles")]
    [RequirePermission("Users and role assignment")]
    public async Task<ActionResult<List<RoleDto>>> GetRoles()
    {
        return Ok(await _userService.GetAllRolesAsync());
    }

    [HttpPut("roles/{id:int}/permissions")]
    [Authorize(Roles = "System Administrator")]
    public async Task<IActionResult> SaveRolePermissions(int id, [FromBody] SaveRolePermissionsDto dto)
    {
        var saved = await _userService.SaveRolePermissionsAsync(id, dto.Permissions);
        return saved ? NoContent() : NotFound();
    }

    private int? GetCurrentUserId()
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(raw, out var id) ? id : null;
    }
}
