using Models.DTOs;
using Repositories.Interfaces;
using Services.Interfaces;

namespace Services.Services;

public class MessageService(
    IMessageRepository messageRepository,
    IConversationRepository conversationRepository) : IMessageService
{
    public async Task<IEnumerable<MessageDto>> GetConversationMessagesAsync(Guid conversationId, Guid userId)
    {
        var conversation = await conversationRepository.GetByIdAsync(conversationId, userId);
        if (conversation is null)
            throw new UnauthorizedAccessException("Conversation not found or access denied.");

        return await messageRepository.GetConversationMessagesAsync(conversationId);
    }

    public async Task<MessageDto> SendAsync(Guid senderUid, SendMessageDto dto)
    {
        var conversation = await conversationRepository.GetByIdAsync(dto.ConversationId, senderUid);
        if (conversation is null)
            throw new UnauthorizedAccessException("Conversation not found or access denied.");

        return await messageRepository.AddAsync(senderUid, dto);
    }

    public async Task<bool> MarkAsReadAsync(Guid messageId, Guid userId)
        => await messageRepository.MarkAsReadAsync(messageId, userId);

    public async Task MarkConversationAsReadAsync(Guid conversationId, Guid userId)
    {
        var conversation = await conversationRepository.GetByIdAsync(conversationId, userId);
        if (conversation is null)
            throw new UnauthorizedAccessException("Conversation not found or access denied.");

        await messageRepository.MarkConversationAsReadAsync(conversationId, userId);
    }
}
