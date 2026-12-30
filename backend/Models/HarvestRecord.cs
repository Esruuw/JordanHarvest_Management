using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

public class HarvestRecord
{
    [Key]
    public int HarvestId { get; set; }

    [Required]
    [MaxLength(50)]
    public string ReferenceCode { get; set; } = string.Empty;

    public int GroupId { get; set; }

    public int? BasketId { get; set; }

    public int? TunnelId { get; set; }

    public int RecordedBy { get; set; }

    public DateOnly HarvestDate { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal TotalKg { get; set; }

    [MaxLength(150)]
    public string? Tunnel { get; set; }

    [MaxLength(500)]
    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public AgriculturalGroup Group { get; set; } = null!;
    public Basket? Basket { get; set; }
    public Tunnel? TunnelNavigation { get; set; }
    public User Registrar { get; set; } = null!;
    public ICollection<HarvestBasket> HarvestBaskets { get; set; } = new List<HarvestBasket>();
    public ICollection<ProcessingRecord> ProcessingRecords { get; set; } = new List<ProcessingRecord>();
}
