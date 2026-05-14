using System.ComponentModel.DataAnnotations;

namespace Models.Entities;

public class Contact
{
    [Key] public Guid Id { get; set; } = Guid.NewGuid();
    [Required] public Guid UserId { get; set; }
    [Required] public Guid ContactId { get; set; }
    public ContactStatus Status { get; set; } = ContactStatus.Pending;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
