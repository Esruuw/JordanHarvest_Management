using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public class Member
{
    [Key]
    public int MemberId { get; set; }

    public int GroupId { get; set; }

    [Required]
    [MaxLength(150)]
    public string FullName { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public AgriculturalGroup Group { get; set; } = null!;
}
