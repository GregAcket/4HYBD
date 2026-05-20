using Models.DTOs;
using Models.Entities;
using Repositories.Interfaces;
using Services.Interfaces;

namespace Services.Services;

public class UserService(IUserRepository userRepository) : IUserService
{
    public async Task<UserDto?> GetByUidAsync(Guid uid)
        => await userRepository.GetByUidAsync(uid);

    public async Task<IEnumerable<UserDto>> GetByUidsAsync(IEnumerable<Guid> uids)
    {

        var result = uids.Distinct().ToList();

        return await userRepository.GetByUidsAsync(result);

    }

    public async Task<IEnumerable<UserDto>> GetAllAsync()
        => await userRepository.GetAllAsync();

    public async Task<(bool Success, string? Error)> CreateAsync(CreateUserDto createUserDto)
    {

        if (createUserDto.Uid == Guid.Empty) return (false, null);

        var existing = await userRepository.GetByEmailAsync(createUserDto.Email);
        if (existing is not null)
            return (false, "A user with this email already exists.");

        var user = new User
        {
            Uid = createUserDto.Uid,
            Email = createUserDto.Email,
            Pseudo = createUserDto.Pseudo,
            CreatedAt = DateTime.UtcNow
        };

        await userRepository.AddAsync(user);
        return (true, null);
    }

    public async Task<(bool Found, bool Success)> UpdateAsync(Guid uid, UpdateUserDto updateUserDto)
    {
        var updated = await userRepository.UpdateAsync(uid, updateUserDto);
        return updated ? (true, true) : (false, false);
    }

    public async Task<bool> DeleteAsync(Guid uid)
        => await userRepository.DeleteAsync(uid);

    public async Task<bool> UpdateDeviceTokenAsync(Guid uid, string token)
        => await userRepository.UpdateDeviceTokenAsync(uid, token);

    public async Task<IReadOnlyDictionary<Guid, string>> GetDeviceTokensByUidsAsync(IEnumerable<Guid> uids)
        => await userRepository.GetDeviceTokensByUidsAsync(uids);
}
