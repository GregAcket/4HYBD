using Data;
using Microsoft.EntityFrameworkCore;
using Models.DTOs;
using Models.Entities;
using Repositories.Interfaces;

namespace Repositories.Repositories;

public class MessageRepository(MessagingContext context) : IMessageRepository
{

    public async Task<MessageDto?> GetMessageByUid(Guid uid)
    {
        return await context
            .Messages
            .Where(m => m.Id == uid)
            .Select(m => new MessageDto
            {
                Id = m.Id,
                ConversationId = m.ConversationId,
                SenderId = m.SenderId,
                Content = m.Content,
                MediaUrl = m.MediaUrl,
                CreatedAt = m.CreatedAt,
                Type = m.Type.ToString()
            })
            .FirstOrDefaultAsync();

    }

    public async Task<IEnumerable<MessageDto>> GetConversationMessagesAsync(Guid conversationId)
        => await context.Messages
            .Where(m => m.ConversationId == conversationId)
            .OrderBy(m => m.CreatedAt)
            .Select(m => new MessageDto
            {
                Id = m.Id,
                ConversationId = m.ConversationId,
                SenderId = m.SenderId,
                Type = m.Type.ToString(),
                Content = m.Content,
                MediaUrl = m.MediaUrl,
                CreatedAt = m.CreatedAt,
                ReadBy = m.ReadReceipts.Select(r => r.UserId).ToList()
            })
            .ToListAsync();

    public async Task<MessageDto> AddAsync(Guid senderUid, SendMessageDto dto)
    {
        var message = new Message
        {
            ConversationId = dto.ConversationId,
            SenderId = senderUid,
            Type = dto.Type,
            Content = dto.Content,
            MediaUrl = dto.MediaUrl
        };
        context.Messages.Add(message);
        await context.SaveChangesAsync();
        return new MessageDto
        {
            Id = message.Id,
            ConversationId = message.ConversationId,
            SenderId = message.SenderId,
            Type = message.Type.ToString(),
            Content = message.Content,
            MediaUrl = message.MediaUrl,
            CreatedAt = message.CreatedAt,
            ReadBy = []
        };
    }

    public async Task<bool> MarkAsReadAsync(Guid messageId, Guid userId)
    {
        var result = await GetMessageByUid(messageId);
        if (result == null) return false;

        var alreadyRead = await context.MessageReadReceipts
            .AnyAsync(r => r.MessageId == messageId && r.UserId == userId);
        if (alreadyRead) return true;

        context.MessageReadReceipts.Add(new MessageReadReceipt
        {
            MessageId = messageId,
            UserId = userId
        });
        await context.SaveChangesAsync();
        return true;
    }
}
