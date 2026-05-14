using System.ComponentModel.DataAnnotations;

namespace Models.Entities;

public class ConversationParticipant
{
    [Required] public Guid ConversationId { get; set; }
    [Required] public Guid UserId { get; set; }
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;

    public Conversation Conversation { get; set; } = null!;
}
