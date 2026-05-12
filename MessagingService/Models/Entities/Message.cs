using System.ComponentModel.DataAnnotations;

namespace Models.Entities;

public class Message
{
    [Key] public Guid Uid { get; set; } = Guid.NewGuid();
    [Required] public Guid SenderUid { get; set; }
    [Required] public Guid ReceiverUid { get; set; }
    [Required][MaxLength(2000)] public string Content { get; set; } = string.Empty;
    public DateTime SentAt { get; set; } = DateTime.UtcNow;
    public bool IsRead { get; set; } = false;
}
