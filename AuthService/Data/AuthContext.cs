using Microsoft.EntityFrameworkCore;
using Models.Entities;

namespace Data;

public class AuthContext(DbContextOptions<AuthContext> options) : DbContext(options)
{
    public DbSet<User> Users { get; set; }
}
