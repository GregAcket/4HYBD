using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using MessagingService.Hubs;
using Models.DTOs;
using Models.Entities;
using Services.Interfaces;

namespace MessagingService.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ContactsController(
    IContactService contactService,
    IHubContext<ChatHub> hubContext,
    IFcmService fcmService,
    IUserTokenClient userTokenClient) : ControllerBase
{
    private Guid CurrentUserUid => Guid.TryParse(User.FindFirst("sub")?.Value, out var uid) ? uid : Guid.Empty;

    /// <summary>Récupère la liste de contacts de l'utilisateur connecté</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ContactDto>), 200)]
    public async Task<IActionResult> GetContacts()
        => Ok(await contactService.GetContactsAsync(CurrentUserUid));

    /// <summary>Envoie une demande de contact</summary>
    [HttpPost]
    [ProducesResponseType(201)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> Add([FromBody] AddContactDto dto)
    {
        var (success, error) = await contactService.AddAsync(CurrentUserUid, dto.ContactId);
        if (!success) return BadRequest(new { error });

        var authToken = Request.Headers.Authorization.ToString();
        var senderPseudo = await userTokenClient.GetPseudoAsync(CurrentUserUid, authToken);

        await hubContext.Clients
            .User(dto.ContactId.ToString())
            .SendAsync("ReceiveContactRequest", new { senderId = CurrentUserUid, senderPseudo });

        var tokens = await userTokenClient.GetTokensAsync([dto.ContactId], authToken);
        if (tokens.TryGetValue(dto.ContactId, out var token))
            await fcmService.SendAsync([token], "Nouvelle demande d'ami",
                "Vous avez reçu une nouvelle demande d'ami.",
                new Dictionary<string, string> { ["type"] = "friend_request" });

        return Created(string.Empty, null);
    }

    /// <summary>Accepte ou refuse une demande de contact</summary>
    [HttpPatch("{contactId:guid}")]
    [ProducesResponseType(204)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> UpdateStatus(Guid contactId, [FromBody] UpdateContactStatusDto dto)
    {
        var updated = await contactService.UpdateStatusAsync(CurrentUserUid, contactId, dto.Status);
        if (!updated) return NotFound();

        var eventName = dto.Status == ContactStatus.Accepted
            ? "ContactRequestAccepted"
            : "ContactRequestDeclined";

        await hubContext.Clients
            .User(contactId.ToString())
            .SendAsync(eventName, new { by = CurrentUserUid });

        return NoContent();
    }

    /// <summary>Supprime un contact</summary>
    [HttpDelete("{contactId:guid}")]
    [ProducesResponseType(204)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> Delete(Guid contactId)
    {
        var deleted = await contactService.DeleteAsync(CurrentUserUid, contactId);
        if (!deleted) return NotFound();

        await hubContext.Clients
            .User(contactId.ToString())
            .SendAsync("ContactRemoved", new { by = CurrentUserUid });

        return NoContent();
    }
}
