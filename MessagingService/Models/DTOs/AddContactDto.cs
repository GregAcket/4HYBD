using System.ComponentModel.DataAnnotations;

namespace Models.DTOs;

public class AddContactDto
{
    [Required] public Guid ContactId { get; set; }
}
