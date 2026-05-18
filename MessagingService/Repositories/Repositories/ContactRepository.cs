using Data;
using Microsoft.EntityFrameworkCore;
using Models.DTOs;
using Models.Entities;
using Repositories.Interfaces;

namespace Repositories.Repositories;

public class ContactRepository(MessagingContext context) : IContactRepository
{
    public async Task<IEnumerable<ContactDto>> GetContactsAsync(Guid userId)
        => await context.Contacts
            .Where(c => c.UserId == userId || c.ContactId == userId)
            .Select(c => new ContactDto
            {
                Id = c.Id,
                UserId = c.UserId,
                ContactId = c.ContactId,
                Status = c.Status.ToString(),
                CreatedAt = c.CreatedAt
            })
            .ToListAsync();

    public async Task<ContactDto?> GetAsync(Guid userId, Guid contactId)
        => await context.Contacts
            .Where(c => (c.UserId == userId && c.ContactId == contactId) ||
                        (c.UserId == contactId && c.ContactId == userId))
            .Select(c => new ContactDto
            {
                Id = c.Id,
                UserId = c.UserId,
                ContactId = c.ContactId,
                Status = c.Status.ToString(),
                CreatedAt = c.CreatedAt
            })
            .FirstOrDefaultAsync();

    public async Task<ContactDto> AddAsync(Guid userId, Guid contactId)
    {

        var result = await GetAsync(userId, contactId);

        if (result != null) return result;

        var contact = new Contact { UserId = userId, ContactId = contactId };
        context.Contacts.Add(contact);

        await context.SaveChangesAsync();

        return new ContactDto
        {
            Id = contact.Id,
            UserId = contact.UserId,
            ContactId = contact.ContactId,
            Status = contact.Status.ToString(),
            CreatedAt = contact.CreatedAt
        };
    }

    public async Task<bool> UpdateStatusAsync(Guid userId, Guid contactId, ContactStatus status)
    {
        // userId = celui qui répond (le destinataire = ContactId dans la table)
        // contactId = celui qui a envoyé la demande (l'expéditeur = UserId dans la table)
        var contact = await context.Contacts
            .FirstOrDefaultAsync(c => c.UserId == contactId && c.ContactId == userId);
        if (contact is null) return false;

        contact.Status = status;
        await context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(Guid userId, Guid contactId)
    {
        var contact = await context.Contacts
            .FirstOrDefaultAsync(c => (c.UserId == userId && c.ContactId == contactId) ||
                                      (c.UserId == contactId && c.ContactId == userId));
        if (contact is null) return false;

        context.Contacts.Remove(contact);
        await context.SaveChangesAsync();
        return true;
    }
}
