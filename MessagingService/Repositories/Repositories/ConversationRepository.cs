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
            })
            .ToList()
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

    public async Task<ConversationDto?> AddParticipantsAsync(Guid conversationId, Guid requesterId, IEnumerable<Guid> userIds)
    {
        var conversation = await context.Conversations
            .Include(c => c.Participants)
            .FirstOrDefaultAsync(c => c.Id == conversationId);

        if (conversation is null) return null;
        if (conversation.Participants.All(p => p.UserId != requesterId))
            throw new UnauthorizedAccessException();

        var existing = conversation.Participants.Select(p => p.UserId).ToHashSet();
        var toAdd = userIds.Distinct().Where(uid => !existing.Contains(uid)).ToList();

        foreach (var uid in toAdd)
            conversation.Participants.Add(new ConversationParticipant { UserId = uid });

        if (toAdd.Count > 0)
            await context.SaveChangesAsync();

        return ToDto(conversation);
    }

    public async Task<ConversationDto?> RemoveParticipantAsync(Guid conversationId, Guid requesterId, Guid userId)
    {
        var conversation = await context.Conversations
            .Include(c => c.Participants)
            .FirstOrDefaultAsync(c => c.Id == conversationId);

        if (conversation is null) return null;
        if (conversation.Participants.All(p => p.UserId != requesterId))
            throw new UnauthorizedAccessException();

        var participant = conversation.Participants.FirstOrDefault(p => p.UserId == userId);
        if (participant is not null)
        {
            conversation.Participants.Remove(participant);
            await context.SaveChangesAsync();
        }

        return ToDto(conversation);
    }

    private static ConversationDto ToDto(Conversation conversation) => new()
    {
        Id = conversation.Id,
        Name = conversation.Name,
        CreatedAt = conversation.CreatedAt,
        ParticipantIds = conversation.Participants.Select(p => p.UserId).ToList()
    };
}
