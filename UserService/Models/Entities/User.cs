using System.ComponentModel.DataAnnotations;

namespace Models.Entities;

public class User
{
    [Key]
    public Guid Uid { get; set; } = Guid.NewGuid();

    [Required]
    [MaxLength(50)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MaxLength(30)]
    public string Pseudo { get; set; } = string.Empty;

    [MaxLength(512)]
    public string? AvatarUrl { get; set; } = null;

    [MaxLength(160)]
    public string? Bio { get; set; } = null;

    [MaxLength(100)]
    public string? Location { get; set; } = null;

    public double? Lat { get; set; } = null;
    public double? Lng { get; set; } = null;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? UpdatedAt { get; set; } = null;

    [MaxLength(512)]
    public string? DeviceToken { get; set; } = null;
}
