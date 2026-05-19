using System.ComponentModel.DataAnnotations;

namespace Models.DTOs;

public class UpdateUserDto
{
    [MaxLength(30)]
    public string? Pseudo { get; set; } = null;

    [MaxLength(512)]
    public string? AvatarUrl { get; set; } = null;

    [MaxLength(160)]
    public string? Bio { get; set; } = null;

    [MaxLength(100)]
    public string? Location { get; set; } = null;

    public double? Lat { get; set; } = null;
    public double? Lng { get; set; } = null;
}
