using Models.DTOs;

namespace Repositories.Interfaces;

public interface IMessageRepository
{
    Task<IEnumerable<MessageDto>> GetConversationAsync(Guid userA, Guid userB);
    Task<MessageDto> AddAsync(Guid senderUid, SendMessageDto dto);
    Task MarkAsReadAsync(Guid senderUid, Guid receiverUid);
}
