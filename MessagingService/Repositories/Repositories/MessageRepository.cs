using Data;
using Microsoft.EntityFrameworkCore;
using Models.DTOs;
using Models.Entities;
using Repositories.Interfaces;

namespace Repositories.Repositories;

public class MessageRepository(MessagingContext context) : IMessageRepository
{
    public async Task<IEnumerable<MessageDto>> GetConversationAsync(Guid userA, Guid userB)
        => await context.Messages
            .Where(m => (m.SenderUid == userA && m.ReceiverUid == userB) ||
                        (m.SenderUid == userB && m.ReceiverUid == userA))
            .OrderBy(m => m.SentAt)
            .Select(m => new MessageDto
            {
                Uid = m.Uid,
                SenderUid = m.SenderUid,
                ReceiverUid = m.ReceiverUid,
                Content = m.Content,
                SentAt = m.SentAt,
                IsRead = m.IsRead
            })
            .ToListAsync();

    public async Task<MessageDto> AddAsync(Guid senderUid, SendMessageDto dto)
    {
        var message = new Message
        {
            SenderUid = senderUid,
            ReceiverUid = dto.ReceiverUid,
            Content = dto.Content,
            SentAt = DateTime.UtcNow
        };
        context.Messages.Add(message);
        await context.SaveChangesAsync();
        return new MessageDto
        {
            Uid = message.Uid,
            SenderUid = message.SenderUid,
            ReceiverUid = message.ReceiverUid,
            Content = message.Content,
            SentAt = message.SentAt,
            IsRead = message.IsRead
        };
    }

    public async Task MarkAsReadAsync(Guid senderUid, Guid receiverUid)
        => await context.Messages
            .Where(m => m.SenderUid == senderUid && m.ReceiverUid == receiverUid && !m.IsRead)
            .ExecuteUpdateAsync(s => s.SetProperty(m => m.IsRead, true));
}
