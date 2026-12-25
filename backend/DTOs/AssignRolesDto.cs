using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class AssignRolesDto
{
    [Required]
    public List<int> RoleIds { get; set; } = new();
}
