namespace backend.DTOs;

public class GroupProductionReportDto
{
    public int GroupId { get; set; }
    public string GroupName { get; set; } = string.Empty;
    public string? Tunnel { get; set; }
    public decimal TotalHarvestedKg { get; set; }
    public decimal TotalProcessedKg { get; set; }
    public decimal TotalCleanKg { get; set; }
    public decimal TotalRejectedKg { get; set; }
    public decimal PendingProcessingKg { get; set; }
    public decimal CleaningEfficiencyPercent { get; set; }
    public decimal RejectionRatePercent { get; set; }
}
