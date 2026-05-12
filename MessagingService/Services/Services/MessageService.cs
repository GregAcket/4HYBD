using Models.DTOs;
using Repositories.Interfaces;
using Services.Interfaces;

namespace Services.Services;

public class MessageService(IMessageRepository messageRepository) : IMessageService
{
    public async Task<IEnumerable<MessageDto>> GetConversationAsync(Guid userA, Guid userB)
        => await messageRepository.GetConversationAsync(userA, userB);

    public async Task<MessageDto> SendAsync(Guid senderUid, SendMessageDto dto)
        => await messageRepository.AddAsync(senderUid, dto);

    public async Task MarkAsReadAsync(Guid senderUid, Guid receiverUid)
        => await messageRepository.MarkAsReadAsync(senderUid, receiverUid);
}
