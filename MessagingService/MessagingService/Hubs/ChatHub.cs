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
        if (!Guid.TryParse(Context.UserIdentifier, out var userId))
        {
            Context.Abort();
            return;
        }

        var conversations = await conversationService.GetUserConversationsAsync(userId);
        foreach (var conv in conversations)
            await Groups.AddToGroupAsync(Context.ConnectionId, conv.Id.ToString());

        await base.OnConnectedAsync();
    }

    public async Task SendMessage(string conversationId, string? content, string? type, string? mediaUrl)
    {
        if (!Guid.TryParse(Context.UserIdentifier, out var senderUid))
            throw new HubException("Unauthorized.");

        if (!Guid.TryParse(conversationId, out var convId))
            throw new HubException("Invalid conversationId.");

        var messageType = Enum.TryParse<Models.Entities.MessageType>(type, ignoreCase: true, out var parsed)
            ? parsed
            : Models.Entities.MessageType.Text;

        var dto = new SendMessageDto
        {
            ConversationId = convId,
            Type = messageType,
            Content = string.IsNullOrWhiteSpace(content) ? null : content,
            MediaUrl = mediaUrl
        };

        try
        {
            var message = await messageService.SendAsync(senderUid, dto);
            await Clients.Group(conversationId).SendAsync("ReceiveMessage", message);
        }
        catch (UnauthorizedAccessException)
        {
            throw new HubException("Not a participant of this conversation.");
        }
    }

    public async Task JoinConversation(string conversationId)
        => await Groups.AddToGroupAsync(Context.ConnectionId, conversationId);
}
