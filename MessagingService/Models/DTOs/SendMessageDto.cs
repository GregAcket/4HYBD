using System.ComponentModel.DataAnnotations;

namespace Models.DTOs;

public class SendMessageDto
{
    [Required] public Guid ReceiverUid { get; set; }
    [Required][MaxLength(2000)] public string Content { get; set; } = string.Empty;
}
