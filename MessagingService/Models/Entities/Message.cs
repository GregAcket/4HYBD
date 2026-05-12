using System.ComponentModel.DataAnnotations;

namespace Models.Entities;

public class Message
{
    [Key] public Guid Id { get; set; } = Guid.NewGuid();
    [Required] public Guid ConversationId { get; set; }
    [Required] public Guid SenderId { get; set; }
    public MessageType Type { get; set; } = MessageType.Text;
    [MaxLength(2000)] public string? Content { get; set; }
    [MaxLength(512)] public string? MediaUrl { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Conversation Conversation { get; set; } = null!;
    public ICollection<MessageReadReceipt> ReadReceipts { get; set; } = [];
}
