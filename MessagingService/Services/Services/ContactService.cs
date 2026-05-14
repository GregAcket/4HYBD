using Models.DTOs;
using Models.Entities;
using Repositories.Interfaces;
using Services.Interfaces;

namespace Services.Services;

public class ContactService(IContactRepository contactRepository) : IContactService
{
    public async Task<IEnumerable<ContactDto>> GetContactsAsync(Guid userId)
        => await contactRepository.GetContactsAsync(userId);

    public async Task<(bool Success, string? Error)> AddAsync(Guid userId, Guid contactId)
    {
        if (userId == contactId)
            return (false, "You cannot add yourself as a contact.");

        var existing = await contactRepository.GetAsync(userId, contactId);
        if (existing is not null)
            return (false, "Contact already exists.");

        await contactRepository.AddAsync(userId, contactId);
        return (true, null);
    }

    public async Task<bool> UpdateStatusAsync(Guid userId, Guid contactId, ContactStatus status)
        => await contactRepository.UpdateStatusAsync(userId, contactId, status);

    public async Task<bool> DeleteAsync(Guid userId, Guid contactId)
        => await contactRepository.DeleteAsync(userId, contactId);
}
