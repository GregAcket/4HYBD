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
    public string Username { get; set; } = string.Empty;

    [MaxLength(512)]
    public string? AvatarUrl { get; set; } = null;

    public UserRole Role { get; set; } = UserRole.User;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? UpdatedAt { get; set; } = null;
}
