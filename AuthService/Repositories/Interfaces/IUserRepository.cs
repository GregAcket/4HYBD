using Models.Entities;

namespace Repositories.Interfaces;

public interface IUserRepository
{
    Task<User?> GetByEmailAsync(string email);
    Task AddAsync(User user);

    Task<User?> GetByUidAsync(Guid uid);

    Task<IEnumerable<User>> GetAllAsync();

    Task UpdateAsync(User user);

    Task DeleteAsync(User user);

}
