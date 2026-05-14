using System.ComponentModel.DataAnnotations;
using Models.Entities;

namespace Models.DTOs;

public class SendMessageDto
{
    [Required] public Guid ConversationId { get; set; }
    public MessageType Type { get; set; } = MessageType.Text;
    [MaxLength(2000)] public string? Content { get; set; }
    [MaxLength(512)] public string? MediaUrl { get; set; }
}
