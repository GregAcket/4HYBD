using System.ComponentModel.DataAnnotations;

namespace Models.DTOs;

public class UpdateUserDto
{
    [MaxLength(30)]
    public string? Username { get; set; } = null;

    [MaxLength(512)]
    public string? AvatarUrl { get; set; } = null;
}
