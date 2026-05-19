using Models.DTOs;

namespace Services.Interfaces;

public interface IMessageService
{
    Task<IEnumerable<MessageDto>> GetConversationMessagesAsync(Guid conversationId, Guid userId);
    Task<MessageDto> SendAsync(Guid senderUid, SendMessageDto dto);
    Task<bool> MarkAsReadAsync(Guid messageId, Guid userId);
    Task MarkConversationAsReadAsync(Guid conversationId, Guid userId);
}
