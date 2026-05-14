using Models.DTOs;
using Models.Entities;

namespace Services.Interfaces;

public interface IContactService
{
    Task<IEnumerable<ContactDto>> GetContactsAsync(Guid userId);
    Task<(bool Success, string? Error)> AddAsync(Guid userId, Guid contactId);
    Task<bool> UpdateStatusAsync(Guid userId, Guid contactId, ContactStatus status);
    Task<bool> DeleteAsync(Guid userId, Guid contactId);
}
