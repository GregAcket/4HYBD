using Data;
using Microsoft.EntityFrameworkCore;
using Models.DTOs;
using Models.Entities;
using Repositories.Interfaces;

namespace Repositories.Repositories;

public class UserRepository(UserContext context) : IUserRepository
{
    public async Task<UserDto?> GetByUidAsync(Guid uid)
        => await context.Users
            .Select(u => new UserDto
            {
                Uid = u.Uid,
                Email = u.Email,
                Pseudo = u.Pseudo,
                AvatarUrl = u.AvatarUrl,
                Bio = u.Bio,
                Location = u.Location,
                Lat = u.Lat,
                Lng = u.Lng,
                CreatedAt = u.CreatedAt,
                UpdatedAt = u.UpdatedAt
            })
            .FirstOrDefaultAsync(u => u.Uid == uid);

    public async Task<IEnumerable<UserDto>> GetByUidsAsync(List<Guid> uids)
    {
        return await context.Users
            .Where(u => uids.Contains(u.Uid))
            .Select(u => new UserDto
            {
                Uid = u.Uid,
                Email = u.Email,
                Pseudo = u.Pseudo,
                AvatarUrl = u.AvatarUrl,
                Bio = u.Bio,
                Location = u.Location,
                Lat = u.Lat,
                Lng = u.Lng,
                CreatedAt = u.CreatedAt,
                UpdatedAt = u.UpdatedAt
            })
            .ToListAsync();
    }

    public async Task<UserDto?> GetByEmailAsync(string email)
        => await context.Users
            .Select(u => new UserDto
            {
                Uid = u.Uid,
                Email = u.Email,
                Pseudo = u.Pseudo,
                AvatarUrl = u.AvatarUrl,
                Bio = u.Bio,
                Location = u.Location,
                Lat = u.Lat,
                Lng = u.Lng,
                CreatedAt = u.CreatedAt,
                UpdatedAt = u.UpdatedAt
            })
            .FirstOrDefaultAsync(u => u.Email == email);

    public async Task<IEnumerable<UserDto>> GetAllAsync()
        => await context.Users
            .Select(u => new UserDto
            {
                Uid = u.Uid,
                Email = u.Email,
                Pseudo = u.Pseudo,
                AvatarUrl = u.AvatarUrl,
                Bio = u.Bio,
                Location = u.Location,
                Lat = u.Lat,
                Lng = u.Lng,
                CreatedAt = u.CreatedAt,
                UpdatedAt = u.UpdatedAt
            })
            .ToListAsync();

    public async Task AddAsync(User user)
    {
        context.Users.Add(user);
        await context.SaveChangesAsync();
    }

    public async Task<bool> UpdateAsync(Guid uid, UpdateUserDto dto)
    {
        var user = await context.Users.FirstOrDefaultAsync(u => u.Uid == uid);
        if (user is null)
            return false;

        if (dto.Pseudo is not null) user.Pseudo = dto.Pseudo;
        if (dto.AvatarUrl is not null) user.AvatarUrl = dto.AvatarUrl;
        if (dto.Bio is not null) user.Bio = dto.Bio;
        if (dto.Location is not null) user.Location = dto.Location;
        if (dto.Lat is not null) user.Lat = dto.Lat;
        if (dto.Lng is not null) user.Lng = dto.Lng;
        user.UpdatedAt = DateTime.UtcNow;

        await context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(Guid uid)
    {
        var user = await context.Users.FirstOrDefaultAsync(u => u.Uid == uid);
        if (user is null)
            return false;

        context.Users.Remove(user);
        await context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> UpdateDeviceTokenAsync(Guid uid, string token)
    {
        var user = await context.Users.FirstOrDefaultAsync(u => u.Uid == uid);
        if (user is null) return false;
        user.DeviceToken = token;
        await context.SaveChangesAsync();
        return true;
    }

    public async Task<IReadOnlyDictionary<Guid, string>> GetDeviceTokensByUidsAsync(IEnumerable<Guid> uids)
        => await context.Users
            .Where(u => uids.Contains(u.Uid) && u.DeviceToken != null)
            .ToDictionaryAsync(u => u.Uid, u => u.DeviceToken!);
}
