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
                Username = u.Username,
                AvatarUrl = u.AvatarUrl,
                CreatedAt = u.CreatedAt,
                UpdatedAt = u.UpdatedAt
            })
            .FirstOrDefaultAsync(u => u.Uid == uid);

    public async Task<UserDto?> GetByEmailAsync(string email)
        => await context.Users
            .Select(u => new UserDto
            {
                Uid = u.Uid,
                Email = u.Email,
                Username = u.Username,
                AvatarUrl = u.AvatarUrl,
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
                Username = u.Username,
                AvatarUrl = u.AvatarUrl,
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

        if (dto.Username is not null) user.Username = dto.Username;
        if (dto.AvatarUrl is not null) user.AvatarUrl = dto.AvatarUrl;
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
}
