namespace Models.DTOs;

public class ContactDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid ContactId { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
