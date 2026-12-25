using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public class RolePermission
{
    public int RoleId { get; set; }
    [Required, MaxLength(100)]
    public string PermissionName { get; set; } = string.Empty;
    public Role Role { get; set; } = null!;
}
