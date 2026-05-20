using Models.DTOs;
using Models.Entities;

namespace Repositories.Interfaces;

public interface IUserRepository
{
    Task<UserDto?> GetByUidAsync(Guid uid);
    Task<IEnumerable<UserDto>> GetByUidsAsync(List<Guid> uids);
    Task<UserDto?> GetByEmailAsync(string email);
    Task<IEnumerable<UserDto>> GetAllAsync();
    Task AddAsync(User user);
    Task<bool> UpdateAsync(Guid uid, UpdateUserDto dto);
    Task<bool> DeleteAsync(Guid uid);
    Task<bool> UpdateDeviceTokenAsync(Guid uid, string token);
    Task<IReadOnlyDictionary<Guid, string>> GetDeviceTokensByUidsAsync(IEnumerable<Guid> uids);
}
