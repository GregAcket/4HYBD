using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Models.DTOs;
using Services.Interfaces;

namespace MessagingService.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class MessagesController(IMessageService messageService) : ControllerBase
{
    /// <summary>
    /// Récupère l'historique de conversation avec un autre utilisateur
    /// </summary>
    [HttpGet("{otherUserUid:guid}")]
    [ProducesResponseType(typeof(IEnumerable<MessageDto>), 200)]
    public async Task<IActionResult> GetConversation(Guid otherUserUid)
    {
        var currentUserUid = Guid.Parse(User.FindFirst("sub")!.Value);
        var messages = await messageService.GetConversationAsync(currentUserUid, otherUserUid);
        return Ok(messages);
    }
}
