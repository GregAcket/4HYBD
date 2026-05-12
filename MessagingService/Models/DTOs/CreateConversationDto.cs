using System.ComponentModel.DataAnnotations;

namespace Models.DTOs;

public class CreateConversationDto
{
    public string? Name { get; set; }
    [Required][MinLength(1)] public List<Guid> ParticipantIds { get; set; } = [];
}
