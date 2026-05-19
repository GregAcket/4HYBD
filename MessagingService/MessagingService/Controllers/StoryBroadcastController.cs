using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using MessagingService.Hubs;
using Services.Interfaces;

namespace MessagingService.Controllers;

[ApiController]
[Route("internal/stories")]
public class StoryBroadcastController(
    IContactService contactService,
    IHubContext<ChatHub> hubContext) : ControllerBase
{
    [HttpPost("broadcast")]
    public async Task<IActionResult> BroadcastNewStory([FromBody] StoryBroadcastDto dto)
    {
        var contacts = await contactService.GetContactsAsync(dto.AuthorId);
        var tasks = contacts
            .Where(c => c.Status == "Accepted")
            .Select(c =>
            {
                var recipientId = c.UserId == dto.AuthorId ? c.ContactId : c.UserId;
                return hubContext.Clients
                    .User(recipientId.ToString())
                    .SendAsync("NewStoryPosted", new { authorId = dto.AuthorId });
            });

        await Task.WhenAll(tasks);
        return NoContent();
    }
}

public record StoryBroadcastDto(Guid AuthorId);
