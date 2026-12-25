namespace backend.DTOs;

public class HarvestBasketDto
{
    public int BasketId { get; set; }
    public string BasketName { get; set; } = string.Empty;
    public decimal WeightKg { get; set; }
}
