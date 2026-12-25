using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public class Basket
{
    [Key]
    public int BasketId { get; set; }

    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Description { get; set; }

    public ICollection<HarvestRecord> HarvestRecords { get; set; } = new List<HarvestRecord>();
    public ICollection<HarvestBasket> HarvestBaskets { get; set; } = new List<HarvestBasket>();
}
