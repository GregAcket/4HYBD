using Models.DTOs;
using Models.Entities;

namespace Repositories.Interfaces;

public interface IContactRepository
{
    Task<IEnumerable<ContactDto>> GetContactsAsync(Guid userId);
    Task<ContactDto?> GetAsync(Guid userId, Guid contactId);
    Task<ContactDto> AddAsync(Guid userId, Guid contactId);
    Task<bool> UpdateStatusAsync(Guid userId, Guid contactId, ContactStatus status);
    Task<bool> DeleteAsync(Guid userId, Guid contactId);
}
