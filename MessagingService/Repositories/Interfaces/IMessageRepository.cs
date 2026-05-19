using Models.DTOs;
using Models.Entities;

namespace Repositories.Interfaces;

public interface IMessageRepository
{
    Task<IEnumerable<MessageDto>> GetConversationMessagesAsync(Guid conversationId);
    Task<MessageDto> AddAsync(Guid senderUid, SendMessageDto dto);
    Task<bool> MarkAsReadAsync(Guid messageId, Guid userId);
    Task MarkConversationAsReadAsync(Guid conversationId, Guid userId);
}
