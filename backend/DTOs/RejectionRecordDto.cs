namespace backend.DTOs;

public class RejectionRecordDto
{
    public int RejectionId { get; set; }
    public int ProcessingId { get; set; }
    public int HarvestId { get; set; }
    public string HarvestReferenceCode { get; set; } = string.Empty;
    public int GroupId { get; set; }
    public string GroupName { get; set; } = string.Empty;
    public decimal RejectedKg { get; set; }
    public string Reason { get; set; } = string.Empty;
    public DateOnly DisposalDate { get; set; }
    public bool IsDiscarded { get; set; }
    public DateTime CreatedAt { get; set; }
}
