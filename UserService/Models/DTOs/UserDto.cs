namespace Models.DTOs;

public class UserDto
{
    public Guid Uid { get; set; } = Guid.Empty;
    public string Email { get; set; } = string.Empty;
    public string Pseudo { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; } = null;
    public string? Bio { get; set; } = null;
    public string? Location { get; set; } = null;
    public double? Lat { get; set; } = null;
    public double? Lng { get; set; } = null;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; } = null;
}
