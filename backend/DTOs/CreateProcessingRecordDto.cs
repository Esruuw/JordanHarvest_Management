using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class CreateProcessingRecordDto
{
    [Required]
    public int HarvestId { get; set; }

    [Required]
    public DateOnly ProcessingDate { get; set; }

    [Required]
    [Range(0, double.MaxValue, ErrorMessage = "Clean quantity cannot be negative.")]
    public decimal CleanKg { get; set; }

    [Required]
    [Range(0, double.MaxValue, ErrorMessage = "Rejected quantity cannot be negative.")]
    public decimal RejectedKg { get; set; }

    [MaxLength(300)]
    public string? RejectionReason { get; set; }

    [MaxLength(500)]
    public string? Notes { get; set; }
}
