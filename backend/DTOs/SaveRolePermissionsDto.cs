using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class SaveRolePermissionsDto
{
    [Required]
    public List<string> Permissions { get; set; } = new();
}
