using System.ComponentModel.DataAnnotations;

namespace Models.DTOs;

public class DeviceTokenDto
{
    [Required]
    [MaxLength(512)]
    public string Token { get; set; } = string.Empty;
}
