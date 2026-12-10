using Microsoft.AspNetCore.DataProtection.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using PortfolioApi.Data.Entities;

namespace PortfolioApi.Data;

// IdentityDbContext<User> voegt de Identity-tabellen toe (AspNetUsers, AspNetRoles, AspNetUserRoles, ...).
// IDataProtectionKeyContext: de sleutels voor cookies en CSRF-tokens staan in de database,
// zodat ze een herstart of een nieuwe container overleven.
public class PortfolioDbContext : IdentityDbContext<User>, IDataProtectionKeyContext
{
    public PortfolioDbContext(DbContextOptions<PortfolioDbContext> options)
        : base(options)
    {
    }

    public DbSet<Project> Projects => Set<Project>();
    public DbSet<Blogpost> Blogposts => Set<Blogpost>();
    public DbSet<DataProtectionKey> DataProtectionKeys => Set<DataProtectionKey>();
}
