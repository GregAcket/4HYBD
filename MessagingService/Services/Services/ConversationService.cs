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
}
