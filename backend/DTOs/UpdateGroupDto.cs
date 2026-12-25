using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class UpdateGroupDto
{
    [Required]
    [MaxLength(100)]
    public string GroupName { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Description { get; set; }

    public bool IsActive { get; set; }
}
