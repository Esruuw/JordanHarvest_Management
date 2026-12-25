using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class CreateMemberDto
{
    [Required]
    public int GroupId { get; set; }

    [Required]
    [MaxLength(150)]
    public string FullName { get; set; } = string.Empty;
}
