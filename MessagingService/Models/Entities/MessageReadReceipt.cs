using System.ComponentModel.DataAnnotations;

namespace Models.Entities;

public class MessageReadReceipt
{
    [Required] public Guid MessageId { get; set; }
    [Required] public Guid UserId { get; set; }
    public DateTime ReadAt { get; set; } = DateTime.UtcNow;

    public Message Message { get; set; } = null!;
}
