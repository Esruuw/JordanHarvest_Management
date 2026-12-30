using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class CreateTunnelDto
{
    [Required]
    [MaxLength(150)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Description { get; set; }
}
