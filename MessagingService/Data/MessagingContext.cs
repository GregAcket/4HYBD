using Microsoft.EntityFrameworkCore;
using Models.Entities;

namespace Data;

public class MessagingContext(DbContextOptions<MessagingContext> options) : DbContext(options)
{
    public DbSet<Message> Messages => Set<Message>();
}
