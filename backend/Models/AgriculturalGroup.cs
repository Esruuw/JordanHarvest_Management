using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public class AgriculturalGroup
{
    [Key]
    public int GroupId { get; set; }

    [Required]
    [MaxLength(100)]
    public string GroupName { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Description { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Member> Members { get; set; } = new List<Member>();
    public ICollection<HarvestRecord> HarvestRecords { get; set; } = new List<HarvestRecord>();
}
