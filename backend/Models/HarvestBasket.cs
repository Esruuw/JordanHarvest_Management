using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

public class HarvestBasket
{
    [Key]
    public int HarvestBasketId { get; set; }

    public int HarvestId { get; set; }

    public int BasketId { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal WeightKg { get; set; }

    public HarvestRecord HarvestRecord { get; set; } = null!;
    public Basket Basket { get; set; } = null!;
}
