using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Models.DTOs;
using Services.Interfaces;

namespace MessagingService.Hubs;

[Authorize]
public class ChatHub(
    IMessageService messageService,
    IConversationService conversationService) : Hub
{
    public override async Task OnConnectedAsync()
    {
        var userId = Guid.Parse(Context.UserIdentifier!);
        var conversations = await conversationService.GetUserConversationsAsync(userId);
        foreach (var conv in conversations)
            await Groups.AddToGroupAsync(Context.ConnectionId, conv.Id.ToString());

        await base.OnConnectedAsync();
    }

    public async Task SendMessage(string conversationId, string? content, string? type, string? mediaUrl)
    {
        var senderUid = Guid.Parse(Context.UserIdentifier!);
        var messageType = Enum.TryParse<Models.Entities.MessageType>(type, ignoreCase: true, out var parsed)
            ? parsed
            : Models.Entities.MessageType.Text;

        var dto = new SendMessageDto
        {
            ConversationId = Guid.Parse(conversationId),
            Type = messageType,
            Content = string.IsNullOrWhiteSpace(content) ? null : content,
            MediaUrl = mediaUrl
        };

        var message = await messageService.SendAsync(senderUid, dto);
        await Clients.Group(conversationId).SendAsync("ReceiveMessage", message);
    }

    public async Task JoinConversation(string conversationId)
        => await Groups.AddToGroupAsync(Context.ConnectionId, conversationId);
}
