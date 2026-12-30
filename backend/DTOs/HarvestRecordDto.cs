namespace backend.DTOs;

public class HarvestRecordDto
{
    public int HarvestId { get; set; }
    public string ReferenceCode { get; set; } = string.Empty;
    public int GroupId { get; set; }
    public string GroupName { get; set; } = string.Empty;
    public int? BasketId { get; set; }
    public string? BasketName { get; set; }
    public int RecordedBy { get; set; }
    public string RecordedByName { get; set; } = string.Empty;
    public DateOnly HarvestDate { get; set; }
    public decimal TotalKg { get; set; }
    public decimal ProcessedKg { get; set; }
    public decimal RemainingKg { get; set; }
    public int? TunnelId { get; set; }
    public string? Tunnel { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<HarvestBasketDto> Baskets { get; set; } = new();
}
