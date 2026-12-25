using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class CreateRejectionRecordDto
{
    [Required]
    public int ProcessingId { get; set; }

    [Required]
    [Range(0.01, double.MaxValue, ErrorMessage = "Rejected quantity must be greater than zero.")]
    public decimal RejectedKg { get; set; }

    [Required]
    [MaxLength(300)]
    public string Reason { get; set; } = string.Empty;

    [Required]
    public DateOnly DisposalDate { get; set; }
}
