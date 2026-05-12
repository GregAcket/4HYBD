using Models.DTOs;

namespace Services.Interfaces;

public interface IMessageService
{
    Task<IEnumerable<MessageDto>> GetConversationAsync(Guid userA, Guid userB);
    Task<MessageDto> SendAsync(Guid senderUid, SendMessageDto dto);
    Task MarkAsReadAsync(Guid senderUid, Guid receiverUid);
}
