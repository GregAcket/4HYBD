using System.Collections.Concurrent;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Models.DTOs;
using Services.Interfaces;

namespace MessagingService.Hubs;

[Authorize]
public class ChatHub(
    IMessageService messageService,
    IConversationService conversationService,
    IFcmService fcmService,
    IUserTokenClient userTokenClient) : Hub
{
    // création d'un dictionnaire pour retrouver les connexions d'un utilisateur
    private static readonly ConcurrentDictionary<Guid, HashSet<string>> UserConnections = new();

    // Méthode pour lire les connexions d'un utilisateur
    public static IReadOnlyCollection<string> GetConnectionIds(Guid userId)
    {
        if (UserConnections.TryGetValue(userId, out var set))
        {
            lock (set) return set.ToArray();
        }
        return Array.Empty<string>();
    }

    public override async Task OnConnectedAsync()
    {
        if (!Guid.TryParse(Context.UserIdentifier, out var userId))
        {
            Context.Abort();
            return;
        }

        // Ajouter la connexion à la liste des connexions de l'utilisateur
        var set = UserConnections.GetOrAdd(userId, _ => new HashSet<string>());
        lock (set) set.Add(Context.ConnectionId);

        var conversations = await conversationService.GetUserConversationsAsync(userId);
        foreach (var conv in conversations)
            await Groups.AddToGroupAsync(Context.ConnectionId, conv.Id.ToString());

        await base.OnConnectedAsync();
    }

    // vider le dictionnaire des connexions de l'utilisateur à la déconnexion
    public override async Task OnDisconnectedAsync(Exception? exception)
    {
         if (Guid.TryParse(Context.UserIdentifier, out var userId)
            && UserConnections.TryGetValue(userId, out var set))
        {
            lock (set) set.Remove(Context.ConnectionId);
            if (set.Count == 0) UserConnections.TryRemove(userId, out _);
        }
        await base.OnDisconnectedAsync(exception);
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
            await NotifyOfflineParticipantsAsync(convId, senderUid, conversationId, message);
        }
        catch (UnauthorizedAccessException)
        {
            throw new HubException("Not a participant of this conversation.");
        }
    }

    private async Task NotifyOfflineParticipantsAsync(Guid convId, Guid senderUid, string conversationId, MessageDto message)
    {
        var conversation = await conversationService.GetByIdAsync(convId, senderUid);
        if (conversation is null) return;

        var recipients = conversation.ParticipantIds
            .Where(pid => pid != senderUid)
            .ToList();

        if (recipients.Count == 0) return;

        var rawToken = Context.GetHttpContext()?.Request.Query["access_token"].ToString();
        var authToken = string.IsNullOrEmpty(rawToken) ? null : $"Bearer {rawToken}";
        var tokens = await userTokenClient.GetTokensAsync(recipients, authToken);
        if (tokens.Count == 0) return;

        var preview = message.Content ?? (message.Type == "Image" ? "📷 Image" : "📎 Fichier");
        await fcmService.SendAsync(tokens.Values,
            "Nouveau message",
            preview,
            new Dictionary<string, string> { ["type"] = "message", ["conversationId"] = conversationId });
    }

    public async Task JoinConversation(string conversationId)
        => await Groups.AddToGroupAsync(Context.ConnectionId, conversationId);
}
