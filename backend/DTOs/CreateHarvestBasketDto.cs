using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class CreateHarvestBasketDto
{
    [Required]
    public int BasketId { get; set; }

    [Required]
    [Range(0.01, double.MaxValue, ErrorMessage = "Basket weight must be greater than zero.")]
    public decimal WeightKg { get; set; }
}
