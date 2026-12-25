using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

public class ProcessingRecord
{
    [Key]
    public int ProcessingId { get; set; }

    public int HarvestId { get; set; }

    public int RecordedBy { get; set; }

    public DateOnly ProcessingDate { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal CleanKg { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal RejectedKg { get; set; }

    [MaxLength(500)]
    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public HarvestRecord HarvestRecord { get; set; } = null!;
    public User Registrar { get; set; } = null!;
    public ICollection<RejectionRecord> RejectionRecords { get; set; } = new List<RejectionRecord>();
}
