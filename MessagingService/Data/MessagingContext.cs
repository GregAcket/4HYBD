using Microsoft.EntityFrameworkCore;
using Models.Entities;

namespace Data;

public class MessagingContext(DbContextOptions<MessagingContext> options) : DbContext(options)
{
    public DbSet<Contact> Contacts => Set<Contact>();
    public DbSet<Conversation> Conversations => Set<Conversation>();
    public DbSet<ConversationParticipant> ConversationParticipants => Set<ConversationParticipant>();
    public DbSet<Message> Messages => Set<Message>();
    public DbSet<MessageReadReceipt> MessageReadReceipts => Set<MessageReadReceipt>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Contact>()
            .HasIndex(c => new { c.UserId, c.ContactId })
            .IsUnique();

        modelBuilder.Entity<ConversationParticipant>()
            .HasKey(cp => new { cp.ConversationId, cp.UserId });

        modelBuilder.Entity<ConversationParticipant>()
            .HasOne(cp => cp.Conversation)
            .WithMany(c => c.Participants)
            .HasForeignKey(cp => cp.ConversationId);

        modelBuilder.Entity<MessageReadReceipt>()
            .HasKey(rr => new { rr.MessageId, rr.UserId });

        modelBuilder.Entity<MessageReadReceipt>()
            .HasOne(rr => rr.Message)
            .WithMany(m => m.ReadReceipts)
            .HasForeignKey(rr => rr.MessageId);

        modelBuilder.Entity<Message>()
            .HasOne(m => m.Conversation)
            .WithMany(c => c.Messages)
            .HasForeignKey(m => m.ConversationId);

    }
}
