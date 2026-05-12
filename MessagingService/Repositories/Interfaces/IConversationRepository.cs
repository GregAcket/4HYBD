using Models.DTOs;

namespace Repositories.Interfaces;

public interface IConversationRepository
{
    Task<IEnumerable<ConversationDto>> GetUserConversationsAsync(Guid userId);
    Task<ConversationDto?> GetByIdAsync(Guid conversationId, Guid userId);
    Task<ConversationDto> CreateAsync(Guid creatorUid, CreateConversationDto dto);
}
