namespace Models.DTOs;

public class ConversationDto
{
    public Guid Id { get; set; }
    public string? Name { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<Guid> ParticipantIds { get; set; } = [];
}
