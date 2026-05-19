using Data;
using Microsoft.EntityFrameworkCore;
using Models.DTOs;
using Models.Entities;
using Repositories.Interfaces;

namespace Repositories.Repositories;

public class ConversationRepository(MessagingContext context) : IConversationRepository
{
    public async Task<IEnumerable<ConversationDto>> GetUserConversationsAsync(Guid userId)
    {
        var conversations = await context.Conversations
            .Where(c => c.Participants.Any(p => p.UserId == userId))
            .Select(c => new ConversationDto
            {
                Id = c.Id,
                Name = c.Name,
                CreatedAt = c.CreatedAt,
                ParticipantIds = c.Participants.Select(p => p.UserId).ToList(),
                LastMessage = c.Messages
                    .OrderByDescending(m => m.CreatedAt)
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
                    .FirstOrDefault(),
                UnreadCount = c.Messages.Count(m =>
                    m.SenderId != userId &&
                    !m.ReadReceipts.Any(r => r.UserId == userId))
            })
            .ToListAsync();

        return conversations.OrderByDescending(c => c.LastMessage?.CreatedAt ?? c.CreatedAt);
    }

    public async Task<ConversationDto?> GetByIdAsync(Guid conversationId, Guid userId)
        => await context.Conversations
            .Where(c => c.Id == conversationId && c.Participants.Any(p => p.UserId == userId))
            .Select(c => new ConversationDto
            {
                Id = c.Id,
                Name = c.Name,
                CreatedAt = c.CreatedAt,
                ParticipantIds = c.Participants.Select(p => p.UserId).ToList()
            })
            .FirstOrDefaultAsync();

    public async Task<ConversationDto> CreateAsync(Guid creatorUid, CreateConversationDto dto)
    {
        var allParticipants = dto.ParticipantIds
            .Append(creatorUid)
            .Distinct()
            .ToList();

        var conversation = new Conversation
        {
            Name = dto.Name,
            Participants = allParticipants.Select(uid => new ConversationParticipant
            {
                UserId = uid
            }).ToList()
        };

        context.Conversations.Add(conversation);
        await context.SaveChangesAsync();

        return new ConversationDto
        {
            Id = conversation.Id,
            Name = conversation.Name,
            CreatedAt = conversation.CreatedAt,
            ParticipantIds = allParticipants
        };
    }
}
