using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class CreateHarvestRecordDto
{
    [Required]
    public int GroupId { get; set; }

    public int? BasketId { get; set; }

    [Required]
    public DateOnly HarvestDate { get; set; }

    public decimal? TotalKg { get; set; }

    public List<CreateHarvestBasketDto> Baskets { get; set; } = new();

    [MaxLength(500)]
    public string? Notes { get; set; }
}
