using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public class Tunnel
{
    [Key]
    public int TunnelId { get; set; }

    [Required]
    [MaxLength(150)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Description { get; set; }

    public ICollection<HarvestRecord> HarvestRecords { get; set; } = new List<HarvestRecord>();
}
