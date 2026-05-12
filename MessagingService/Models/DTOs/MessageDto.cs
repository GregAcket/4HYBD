namespace Models.DTOs;

public class MessageDto
{
    public Guid Uid { get; set; }
    public Guid SenderUid { get; set; }
    public Guid ReceiverUid { get; set; }
    public string Content { get; set; } = string.Empty;
    public DateTime SentAt { get; set; }
    public bool IsRead { get; set; }
}
