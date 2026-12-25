namespace backend.DTOs;

public class ProcessingRecordDto
{
    public int ProcessingId { get; set; }
    public int HarvestId { get; set; }
    public string HarvestReferenceCode { get; set; } = string.Empty;
    public int GroupId { get; set; }
    public string GroupName { get; set; } = string.Empty;
    public int RecordedBy { get; set; }
    public string RecordedByName { get; set; } = string.Empty;
    public DateOnly ProcessingDate { get; set; }
    public decimal CleanKg { get; set; }
    public decimal RejectedKg { get; set; }
    public decimal ProcessedKg { get; set; }
    public decimal CleaningEfficiencyPercent { get; set; }
    public decimal RejectionRatePercent { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
}
