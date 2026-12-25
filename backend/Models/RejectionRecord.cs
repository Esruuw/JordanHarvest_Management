using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

public class RejectionRecord
{
    [Key]
    public int RejectionId { get; set; }

    public int ProcessingId { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal RejectedKg { get; set; }

    [Required]
    [MaxLength(300)]
    public string Reason { get; set; } = string.Empty;

    public DateOnly DisposalDate { get; set; }

    public bool IsDiscarded { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ProcessingRecord ProcessingRecord { get; set; } = null!;
}
