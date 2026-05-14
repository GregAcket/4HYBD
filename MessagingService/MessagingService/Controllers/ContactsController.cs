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
    IHubContext<ChatHub> hubContext) : ControllerBase
{
    private Guid CurrentUserUid => Guid.Parse(User.FindFirst("sub")!.Value);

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

        await hubContext.Clients
            .User(dto.ContactId.ToString())
            .SendAsync("ReceiveContactRequest", new { senderId = CurrentUserUid });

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

        if (dto.Status == ContactStatus.Accepted)
        {
            await hubContext.Clients
                .User(contactId.ToString())
                .SendAsync("ContactRequestAccepted", new { acceptedBy = CurrentUserUid });
        }

        return NoContent();
    }

    /// <summary>Endpoint interne — appelé par le story-service via le réseau Docker (sans JWT)</summary>
    [AllowAnonymous]
    [HttpGet("internal")]
    [ProducesResponseType(typeof(IEnumerable<ContactDto>), 200)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> GetContactsInternal([FromQuery] Guid userId)
    {
        if (userId == Guid.Empty) return BadRequest("userId is required");
        return Ok(await contactService.GetContactsAsync(userId));
    }

    /// <summary>Supprime un contact</summary>
    [HttpDelete("{contactId:guid}")]
    [ProducesResponseType(204)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> Delete(Guid contactId)
    {
        var deleted = await contactService.DeleteAsync(CurrentUserUid, contactId);
        return deleted ? NoContent() : NotFound();
    }
}
