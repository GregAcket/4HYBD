using Models.DTOs;

namespace Services.Interfaces;

public interface IConversationService
{
    Task<IEnumerable<ConversationDto>> GetUserConversationsAsync(Guid userId);
    Task<ConversationDto?> GetByIdAsync(Guid conversationId, Guid userId);
    Task<ConversationDto> CreateAsync(Guid creatorUid, CreateConversationDto dto);
    Task<ConversationDto?> AddParticipantsAsync(Guid conversationId, Guid requesterId, IEnumerable<Guid> userIds);
    Task<ConversationDto?> RemoveParticipantAsync(Guid conversationId, Guid requesterId, Guid userId);
}
