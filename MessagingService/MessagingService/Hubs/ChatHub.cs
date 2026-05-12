using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Models.DTOs;
using Services.Interfaces;

namespace MessagingService.Hubs;

[Authorize]
public class ChatHub(IMessageService messageService) : Hub
{
    public async Task SendMessage(string receiverUid, string content)
    {
        var senderUid = Guid.Parse(Context.UserIdentifier!);
        var dto = new SendMessageDto
        {
            ReceiverUid = Guid.Parse(receiverUid),
            Content = content
        };

        var message = await messageService.SendAsync(senderUid, dto);

        await Clients.User(receiverUid).SendAsync("ReceiveMessage", message);
        await Clients.Caller.SendAsync("ReceiveMessage", message);
    }

    public async Task MarkAsRead(string senderUid)
    {
        var receiverUid = Guid.Parse(Context.UserIdentifier!);
        await messageService.MarkAsReadAsync(Guid.Parse(senderUid), receiverUid);
    }
}
