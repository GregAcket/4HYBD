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
