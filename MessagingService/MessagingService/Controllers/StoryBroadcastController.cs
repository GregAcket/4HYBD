using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using MessagingService.Hubs;
using Services.Interfaces;

namespace MessagingService.Controllers;

[ApiController]
[Route("internal/stories")]
public class StoryBroadcastController(
    IContactService contactService,
    IHubContext<ChatHub> hubContext,
    IFcmService fcmService,
    IUserTokenClient userTokenClient) : ControllerBase
{
    [HttpPost("broadcast")]
    public async Task<IActionResult> BroadcastNewStory([FromBody] StoryBroadcastDto dto)
    {
        var contacts = await contactService.GetContactsAsync(dto.AuthorId);
        var recipients = contacts
            .Where(c => c.Status == "Accepted")
            .Select(c => c.UserId == dto.AuthorId ? c.ContactId : c.UserId)
            .ToList();

        // SignalR — contacts connectés (foreground)
        var signalRTasks = recipients.Select(id =>
            hubContext.Clients
                .User(id.ToString())
                .SendAsync("NewStoryPosted", new { authorId = dto.AuthorId, authorPseudo = dto.AuthorPseudo }));

        await Task.WhenAll(signalRTasks);

        // FCM — tous les contacts (y compris app en arrière-plan)
        var authToken = Request.Headers.Authorization.ToString();
        if (recipients.Count > 0)
        {
            var tokens = await userTokenClient.GetTokensAsync(recipients, authToken);
            if (tokens.Count > 0)
                await fcmService.SendAsync(tokens.Values,
                    "📸 Nouvelle story",
                    "Un ami a posté une nouvelle story.",
                    new Dictionary<string, string> { ["type"] = "story" });
        }

        return NoContent();
    }
}

public record StoryBroadcastDto(Guid AuthorId, string? AuthorPseudo);
