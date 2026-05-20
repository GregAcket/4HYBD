using MessagingService.Hubs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Models.DTOs;
using Services.Interfaces;

namespace MessagingService.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ConversationsController(
    IConversationService conversationService,
    IMessageService messageService,
    IHubContext<ChatHub> chatHub,
    IFcmService fcmService,
    IUserTokenClient userTokenClient) : ControllerBase
{
    private Guid CurrentUserUid => Guid.TryParse(User.FindFirst("sub")?.Value, out var uid) ? uid : Guid.Empty;

    /// <summary>Récupère les conversations de l'utilisateur connecté</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ConversationDto>), 200)]
    public async Task<IActionResult> GetAll()
        => Ok(await conversationService.GetUserConversationsAsync(CurrentUserUid));

    /// <summary>Crée une conversation (directe ou groupe)</summary>
    [HttpPost]
    [ProducesResponseType(typeof(ConversationDto), 201)]
    public async Task<IActionResult> Create([FromBody] CreateConversationDto dto)
    {
        var conversation = await conversationService.CreateAsync(CurrentUserUid, dto);

        var groupName = conversation.Id.ToString();
        var participantConnections = conversation.ParticipantIds
            .SelectMany(pid => ChatHub.GetConnectionIds(pid))
            .ToList();

        foreach (var connectionId in participantConnections)
            await chatHub.Groups.AddToGroupAsync(connectionId, groupName);

        if (participantConnections.Count > 0)
            await chatHub.Clients.Clients(participantConnections)
                .SendAsync("ConversationCreated", conversation);

        if (conversation.Name is not null)
        {
            var others = conversation.ParticipantIds.Where(p => p != CurrentUserUid).ToList();
            var authToken = Request.Headers.Authorization.ToString();
            var tokens = await userTokenClient.GetTokensAsync(others, authToken);
            if (tokens.Count > 0)
                await fcmService.SendAsync(tokens.Values,
                    "Nouveau groupe",
                    $"Vous avez été ajouté au groupe \"{conversation.Name}\".",
                    new Dictionary<string, string>
                    {
                        ["type"] = "group_added",
                        ["conversationId"] = conversation.Id.ToString()
                    });
        }

        return Created(string.Empty, conversation);
    }

    /// <summary>Ajoute des participants à une conversation existante</summary>
    [HttpPost("{conversationId:guid}/participants")]
    [ProducesResponseType(typeof(ConversationDto), 200)]
    [ProducesResponseType(403)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> AddParticipants(Guid conversationId, [FromBody] AddParticipantsDto dto)
    {
        try
        {
            var conversation = await conversationService.AddParticipantsAsync(
                conversationId, CurrentUserUid, dto.ParticipantIds);
            if (conversation is null) return NotFound();

            var groupName = conversation.Id.ToString();

            // Rattache les connexions live des nouveaux membres au groupe SignalR
            var newConnections = dto.ParticipantIds
                .SelectMany(pid => ChatHub.GetConnectionIds(pid))
                .ToList();
            foreach (var connectionId in newConnections)
                await chatHub.Groups.AddToGroupAsync(connectionId, groupName);

            // Notifie tous les participants (nouveaux inclus) pour rafraîchir la liste
            await chatHub.Clients.Group(groupName).SendAsync("ConversationUpdated", conversation);

            // Notifie spécifiquement les nouveaux membres (foreground)
            if (newConnections.Count > 0)
                await chatHub.Clients.Clients(newConnections)
                    .SendAsync("AddedToGroup", conversation);

            // Notification push pour les membres ajoutés
            var authToken = Request.Headers.Authorization.ToString();
            var tokens = await userTokenClient.GetTokensAsync(dto.ParticipantIds, authToken);
            if (tokens.Count > 0)
            {
                var body = conversation.Name is not null
                    ? $"Vous avez été ajouté au groupe \"{conversation.Name}\"."
                    : "Vous avez été ajouté à une conversation.";
                await fcmService.SendAsync(tokens.Values,
                    "Nouveau groupe",
                    body,
                    new Dictionary<string, string>
                    {
                        ["type"] = "group_added",
                        ["conversationId"] = conversation.Id.ToString()
                    });
            }

            return Ok(conversation);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    /// <summary>Retire un participant d'une conversation</summary>
    [HttpDelete("{conversationId:guid}/participants/{userId:guid}")]
    [ProducesResponseType(typeof(ConversationDto), 200)]
    [ProducesResponseType(403)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> RemoveParticipant(Guid conversationId, Guid userId)
    {
        try
        {
            var conversation = await conversationService.RemoveParticipantAsync(
                conversationId, CurrentUserUid, userId);
            if (conversation is null) return NotFound();

            var groupName = conversation.Id.ToString();

            // Détache d'abord le membre retiré pour qu'il soit exclu du broadcast de groupe
            var removedConnections = ChatHub.GetConnectionIds(userId).ToList();
            foreach (var connectionId in removedConnections)
                await chatHub.Groups.RemoveFromGroupAsync(connectionId, groupName);

            await chatHub.Clients.Group(groupName).SendAsync("ConversationUpdated", conversation);

            if (removedConnections.Count > 0)
                await chatHub.Clients.Clients(removedConnections)
                    .SendAsync("ConversationUpdated", conversation);

            return Ok(conversation);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    /// <summary>Marque tous les messages d'une conversation comme lus</summary>
    [HttpPatch("{conversationId:guid}/read")]
    [ProducesResponseType(204)]
    [ProducesResponseType(403)]
    public async Task<IActionResult> MarkConversationAsRead(Guid conversationId)
    {
        try
        {
            await messageService.MarkConversationAsReadAsync(conversationId, CurrentUserUid);
            return NoContent();
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    /// <summary>Récupère les messages d'une conversation</summary>
    [HttpGet("{conversationId:guid}/messages")]
    [ProducesResponseType(typeof(IEnumerable<MessageDto>), 200)]
    [ProducesResponseType(403)]
    public async Task<IActionResult> GetMessages(Guid conversationId)
    {
        try
        {
            var messages = await messageService.GetConversationMessagesAsync(conversationId, CurrentUserUid);
            return Ok(messages);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }
}
