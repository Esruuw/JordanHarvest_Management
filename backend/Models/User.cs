using System.ComponentModel.DataAnnotations;

namespace backend.Models;

public class User
{
    [Key]
    public int UserId { get; set; }

    [Required]
    [MaxLength(100)]
    public string Username { get; set; } = string.Empty;

    [Required]
    [MaxLength(150)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();
    public ICollection<HarvestRecord> RecordedHarvests { get; set; } = new List<HarvestRecord>();
    public ICollection<ProcessingRecord> RecordedProcessings { get; set; } = new List<ProcessingRecord>();
    public ICollection<AuditLog> AuditLogs { get; set; } = new List<AuditLog>();
}
