using Models.DTOs;

namespace Services.Interfaces;

public interface IConversationService
{
    Task<IEnumerable<ConversationDto>> GetUserConversationsAsync(Guid userId);
    Task<ConversationDto?> GetByIdAsync(Guid conversationId, Guid userId);
    Task<ConversationDto> CreateAsync(Guid creatorUid, CreateConversationDto dto);
}
