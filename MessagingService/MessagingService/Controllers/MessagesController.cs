using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Services.Interfaces;

namespace MessagingService.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class MessagesController(IMessageService messageService) : ControllerBase
{
    private Guid CurrentUserUid => Guid.TryParse(User.FindFirst("sub")?.Value, out var uid) ? uid : Guid.Empty;

    /// <summary>Marque un message comme lu</summary>
    [HttpPatch("{messageId:guid}/read")]
    [ProducesResponseType(204)]
    public async Task<IActionResult> MarkAsRead(Guid messageId)
    {
        await messageService.MarkAsReadAsync(messageId, CurrentUserUid);
        return NoContent();
    }
}
