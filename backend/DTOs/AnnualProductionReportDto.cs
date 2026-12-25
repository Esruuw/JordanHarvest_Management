namespace backend.DTOs;

public class AnnualProductionReportDto
{
    public int Year { get; set; }
    public decimal TotalHarvestedKg { get; set; }
    public decimal TotalCleanKg { get; set; }
    public decimal TotalRejectedKg { get; set; }
    public decimal CleaningEfficiencyPercent { get; set; }
    public decimal RejectionRatePercent { get; set; }
    public List<GroupProductionReportDto> GroupBreakdown { get; set; } = new();
}
