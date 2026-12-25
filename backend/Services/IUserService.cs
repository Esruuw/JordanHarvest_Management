using backend.DTOs;

namespace backend.Services;

public interface IUserService
{
    Task<List<UserDto>> GetAllAsync();
    Task<UserDto?> GetByIdAsync(int userId);
    Task<UserDto> CreateAsync(CreateUserDto dto, int? performedByUserId);
    Task<UserDto?> UpdateAsync(int userId, UpdateUserDto dto, int? performedByUserId);
    Task<UserDto?> AssignRolesAsync(int userId, AssignRolesDto dto, int? performedByUserId);
    Task<List<RoleDto>> GetAllRolesAsync();
    Task<bool> SaveRolePermissionsAsync(int roleId, List<string> permissions);
}
