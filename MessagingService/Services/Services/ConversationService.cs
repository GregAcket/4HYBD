using Models.DTOs;
using Repositories.Interfaces;
using Services.Interfaces;

namespace Services.Services;

public class ConversationService(IConversationRepository conversationRepository) : IConversationService
{
    public async Task<IEnumerable<ConversationDto>> GetUserConversationsAsync(Guid userId)
        => await conversationRepository.GetUserConversationsAsync(userId);

    public async Task<ConversationDto?> GetByIdAsync(Guid conversationId, Guid userId)
        => await conversationRepository.GetByIdAsync(conversationId, userId);

    public async Task<ConversationDto> CreateAsync(Guid creatorUid, CreateConversationDto dto)
        => await conversationRepository.CreateAsync(creatorUid, dto);

    public async Task<ConversationDto?> AddParticipantsAsync(Guid conversationId, Guid requesterId, IEnumerable<Guid> userIds)
        => await conversationRepository.AddParticipantsAsync(conversationId, requesterId, userIds);

    public async Task<ConversationDto?> RemoveParticipantAsync(Guid conversationId, Guid requesterId, Guid userId)
        => await conversationRepository.RemoveParticipantAsync(conversationId, requesterId, userId);
}
