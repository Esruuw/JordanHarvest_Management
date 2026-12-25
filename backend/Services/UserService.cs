using backend.DTOs;
using backend.Data;
using backend.Models;
using backend.Repositories;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace backend.Services;

public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;
    private readonly IRoleRepository _roleRepository;
    private readonly IAuditLogService _auditLogService;
    private readonly AppDbContext _context;
    private readonly PasswordHasher<User> _passwordHasher = new();

    public UserService(
        IUserRepository userRepository,
        IRoleRepository roleRepository,
        IAuditLogService auditLogService,
        AppDbContext context)
    {
        _userRepository = userRepository;
        _roleRepository = roleRepository;
        _auditLogService = auditLogService;
        _context = context;
    }

    public async Task<List<UserDto>> GetAllAsync()
    {
        var users = await _userRepository.GetAllAsync();
        return users.Select(MapToDto).ToList();
    }

    public async Task<UserDto?> GetByIdAsync(int userId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        return user is null ? null : MapToDto(user);
    }

    public async Task<UserDto> CreateAsync(CreateUserDto dto, int? performedByUserId)
    {
        var username = dto.Username.Trim();
        var existing = await _userRepository.GetByUsernameAsync(username);
        if (existing is not null)
        {
            throw new InvalidOperationException($"Username '{username}' is already taken.");
        }

        var roles = await _roleRepository.GetByIdsAsync(dto.RoleIds);
        if (dto.RoleIds.Count > 0 && roles.Count != dto.RoleIds.Distinct().Count())
        {
            throw new ArgumentException("One or more specified role IDs do not exist.");
        }

        var user = new User
        {
            Username = username,
            FullName = dto.FullName.Trim(),
            IsActive = true
        };
        user.PasswordHash = _passwordHasher.HashPassword(user, dto.Password);

        await _userRepository.AddAsync(user);

        if (roles.Count > 0)
        {
            await _userRepository.ReplaceUserRolesAsync(user.UserId, roles.Select(r => r.RoleId));
        }

        await _auditLogService.LogAsync(performedByUserId, "CreateUser", "User", user.UserId.ToString(), $"Created user '{user.Username}'.");

        var created = await _userRepository.GetByIdAsync(user.UserId);
        return MapToDto(created!);
    }

    public async Task<UserDto?> UpdateAsync(int userId, UpdateUserDto dto, int? performedByUserId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user is null)
        {
            return null;
        }

        user.FullName = dto.FullName.Trim();
        user.IsActive = dto.IsActive;
        await _userRepository.UpdateAsync(user);

        await _auditLogService.LogAsync(performedByUserId, "UpdateUser", "User", user.UserId.ToString(), $"Updated user '{user.Username}' (IsActive={user.IsActive}).");

        return MapToDto(user);
    }

    public async Task<UserDto?> AssignRolesAsync(int userId, AssignRolesDto dto, int? performedByUserId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user is null)
        {
            return null;
        }

        var roles = await _roleRepository.GetByIdsAsync(dto.RoleIds);
        if (roles.Count != dto.RoleIds.Distinct().Count())
        {
            throw new ArgumentException("One or more specified role IDs do not exist.");
        }

        await _userRepository.ReplaceUserRolesAsync(userId, dto.RoleIds);

        var roleNames = string.Join(", ", roles.Select(r => r.RoleName));
        await _auditLogService.LogAsync(performedByUserId, "AssignUserRoles", "User", userId.ToString(), $"Assigned roles [{roleNames}] to '{user.Username}'.");

        var updated = await _userRepository.GetByIdAsync(userId);
        return MapToDto(updated!);
    }

    public async Task<List<RoleDto>> GetAllRolesAsync()
    {
        var roles = await _roleRepository.GetAllAsync();
        return roles.Select(r => new RoleDto
        {
            RoleId = r.RoleId,
            RoleName = r.RoleName,
            Description = r.Description,
            Permissions = r.Permissions.Select(p => p.PermissionName).ToList()
        }).ToList();
    }

    public async Task<bool> SaveRolePermissionsAsync(int roleId, List<string> permissions)
    {
        var role = await _roleRepository.GetByIdAsync(roleId);
        if (role is null) return false;
        var existing = await _context.RolePermissions.Where(p => p.RoleId == roleId).ToListAsync();
        _context.RolePermissions.RemoveRange(existing);
        await _context.RolePermissions.AddRangeAsync(permissions.Distinct().Select(name => new RolePermission { RoleId = roleId, PermissionName = name }));
        await _context.SaveChangesAsync();
        return true;
    }

    private static UserDto MapToDto(User user) => new()
    {
        UserId = user.UserId,
        Username = user.Username,
        FullName = user.FullName,
        IsActive = user.IsActive,
        CreatedAt = user.CreatedAt,
        Roles = user.UserRoles.Select(ur => ur.Role.RoleName).ToList(),
        Permissions = user.UserRoles
            .SelectMany(ur => ur.Role.Permissions)
            .Select(p => p.PermissionName)
            .Distinct()
            .ToList()
    };
}
