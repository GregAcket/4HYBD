using System.ComponentModel.DataAnnotations;

namespace Models.DTOs;

public class AddParticipantsDto
{
    [Required][MinLength(1)] public List<Guid> ParticipantIds { get; set; } = [];
}
