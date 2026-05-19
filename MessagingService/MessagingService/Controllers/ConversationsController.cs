using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Models.DTOs;
using Services.Interfaces;

namespace MessagingService.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ConversationsController(
    IConversationService conversationService,
    IMessageService messageService) : ControllerBase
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
