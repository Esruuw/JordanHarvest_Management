using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public class AuditLog
{
    [Key]
    public int LogId { get; set; }

    public int? UserId { get; set; }

    [Required]
    [MaxLength(200)]
    public string Action { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? EntityName { get; set; }

    [MaxLength(50)]
    public string? EntityId { get; set; }

    [MaxLength(1000)]
    public string? Details { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public User? User { get; set; }
}
