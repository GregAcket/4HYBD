using Models.DTOs;

namespace Services.Interfaces;

public interface IUserService
{
    Task<UserDto?> GetByUidAsync(Guid uid);
    Task<IEnumerable<UserDto>> GetByUidsAsync(IEnumerable<Guid> uids);
    Task<IEnumerable<UserDto>> GetAllAsync();
    Task<(bool Success, string? Error)> CreateAsync(CreateUserDto createUserDto);
    Task<(bool Found, bool Success)> UpdateAsync(Guid uid, UpdateUserDto updateUserDto);
    Task<bool> DeleteAsync(Guid uid);
    Task<bool> UpdateDeviceTokenAsync(Guid uid, string token);
    Task<IReadOnlyDictionary<Guid, string>> GetDeviceTokensByUidsAsync(IEnumerable<Guid> uids);
}
