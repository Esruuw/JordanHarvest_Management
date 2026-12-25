namespace backend.DTOs;

public class BasketDto
{
    public int BasketId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}
