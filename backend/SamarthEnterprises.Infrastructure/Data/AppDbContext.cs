using Microsoft.EntityFrameworkCore;
using SamarthEnterprises.Domain.Common;
using SamarthEnterprises.Domain.Entities;

namespace SamarthEnterprises.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Address> Addresses => Set<Address>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Brand> Brands => Set<Brand>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductImage> ProductImages => Set<ProductImage>();
    public DbSet<ProductSpecification> ProductSpecifications => Set<ProductSpecification>();
    public DbSet<Inventory> Inventories => Set<Inventory>();
    public DbSet<InventoryTransaction> InventoryTransactions => Set<InventoryTransaction>();
    public DbSet<Cart> Carts => Set<Cart>();
    public DbSet<CartItem> CartItems => Set<CartItem>();
    public DbSet<Wishlist> Wishlists => Set<Wishlist>();
    public DbSet<WishlistItem> WishlistItems => Set<WishlistItem>();
    public DbSet<Coupon> Coupons => Set<Coupon>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<Rental> Rentals => Set<Rental>();
    public DbSet<RentalRequest> RentalRequests => Set<RentalRequest>();
    public DbSet<Service> Services => Set<Service>();
    public DbSet<ServiceRequest> ServiceRequests => Set<ServiceRequest>();
    public DbSet<AMCContract> AMCContracts => Set<AMCContract>();
    public DbSet<Enquiry> Enquiries => Set<Enquiry>();
    public DbSet<WhiteLabelRequest> WhiteLabelRequests => Set<WhiteLabelRequest>();
    public DbSet<Banner> Banners => Set<Banner>();
    public DbSet<WebsiteContent> WebsiteContents => Set<WebsiteContent>();
    public DbSet<Testimonial> Testimonials => Set<Testimonial>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Soft delete filters
        modelBuilder.Entity<User>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Role>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Customer>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Address>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Category>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Brand>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Product>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Coupon>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Order>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Payment>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Review>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Rental>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<RentalRequest>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Service>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<ServiceRequest>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<AMCContract>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Enquiry>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<WhiteLabelRequest>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Banner>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<WebsiteContent>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Testimonial>().HasQueryFilter(e => !e.IsDeleted);

        // Users & Roles
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(e => e.Email).IsUnique();
            entity.Property(e => e.FullName).HasMaxLength(150).IsRequired();
            entity.Property(e => e.Email).HasMaxLength(180).IsRequired();
            entity.Property(e => e.Phone).HasMaxLength(30);
        });

        modelBuilder.Entity<Role>(entity =>
        {
            entity.HasIndex(e => e.Name).IsUnique();
            entity.Property(e => e.Name).HasMaxLength(50).IsRequired();
        });

        modelBuilder.Entity<UserRole>(entity =>
        {
            entity.HasIndex(e => new { e.UserId, e.RoleId }).IsUnique();
            entity.HasOne(e => e.User).WithMany(u => u.UserRoles).HasForeignKey(e => e.UserId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(e => e.Role).WithMany(r => r.UserRoles).HasForeignKey(e => e.RoleId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Customer>(entity =>
        {
            entity.HasIndex(e => e.UserId).IsUnique();
            entity.HasOne(e => e.User).WithOne(u => u.Customer).HasForeignKey<Customer>(e => e.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Address>(entity =>
        {
            entity.HasOne(e => e.Customer).WithMany(c => c.Addresses).HasForeignKey(e => e.CustomerId).OnDelete(DeleteBehavior.Cascade);
        });

        // Categories & Brands
        modelBuilder.Entity<Category>(entity =>
        {
            entity.HasIndex(e => e.Slug).IsUnique();
            entity.Property(e => e.Name).HasMaxLength(150).IsRequired();
            entity.Property(e => e.Slug).HasMaxLength(160).IsRequired();
            entity.HasOne(e => e.ParentCategory).WithMany(c => c.SubCategories).HasForeignKey(e => e.ParentCategoryId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Brand>(entity =>
        {
            entity.HasIndex(e => e.Slug).IsUnique();
            entity.Property(e => e.Name).HasMaxLength(150).IsRequired();
            entity.Property(e => e.Slug).HasMaxLength(160).IsRequired();
        });

        // Products & Inventory
        modelBuilder.Entity<Product>(entity =>
        {
            entity.HasIndex(e => e.Slug).IsUnique();
            entity.HasIndex(e => e.Sku).IsUnique();
            entity.HasIndex(e => new { e.CategoryId, e.BrandId, e.IsActive });
            entity.Property(e => e.Name).HasMaxLength(200).IsRequired();
            entity.Property(e => e.Slug).HasMaxLength(220).IsRequired();
            entity.Property(e => e.Sku).HasMaxLength(80).IsRequired();
            entity.Property(e => e.Price).HasColumnType("numeric(18,2)");
            entity.Property(e => e.OriginalPrice).HasColumnType("numeric(18,2)");
            entity.Property(e => e.DiscountPercentage).HasColumnType("numeric(5,2)");
            entity.HasOne(e => e.Category).WithMany(c => c.Products).HasForeignKey(e => e.CategoryId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(e => e.Brand).WithMany(b => b.Products).HasForeignKey(e => e.BrandId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<ProductImage>(entity =>
        {
            entity.HasOne(e => e.Product).WithMany(p => p.Images).HasForeignKey(e => e.ProductId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<ProductSpecification>(entity =>
        {
            entity.HasOne(e => e.Product).WithMany(p => p.Specifications).HasForeignKey(e => e.ProductId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Inventory>(entity =>
        {
            entity.HasIndex(e => e.ProductId).IsUnique();
            entity.HasOne(e => e.Product).WithOne(p => p.Inventory).HasForeignKey<Inventory>(e => e.ProductId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<InventoryTransaction>(entity =>
        {
            entity.HasIndex(e => e.ProductId);
            entity.HasOne(e => e.Inventory).WithMany(i => i.Transactions).HasForeignKey(e => e.InventoryId).OnDelete(DeleteBehavior.Cascade);
        });

        // Cart & Wishlist
        modelBuilder.Entity<Cart>(entity =>
        {
            entity.HasIndex(e => e.CustomerId);
            entity.HasIndex(e => e.GuestToken);
            entity.HasOne(e => e.Customer).WithOne(c => c.Cart).HasForeignKey<Cart>(e => e.CustomerId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<CartItem>(entity =>
        {
            entity.Property(e => e.UnitPrice).HasColumnType("numeric(18,2)");
            entity.HasOne(e => e.Cart).WithMany(c => c.Items).HasForeignKey(e => e.CartId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(e => e.Product).WithMany().HasForeignKey(e => e.ProductId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Wishlist>(entity =>
        {
            entity.HasIndex(e => e.CustomerId).IsUnique();
            entity.HasOne(e => e.Customer).WithOne(c => c.Wishlist).HasForeignKey<Wishlist>(e => e.CustomerId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<WishlistItem>(entity =>
        {
            entity.HasIndex(e => new { e.WishlistId, e.ProductId }).IsUnique();
            entity.HasOne(e => e.Wishlist).WithMany(w => w.Items).HasForeignKey(e => e.WishlistId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(e => e.Product).WithMany().HasForeignKey(e => e.ProductId).OnDelete(DeleteBehavior.Cascade);
        });

        // Coupons, Orders, Payments
        modelBuilder.Entity<Coupon>(entity =>
        {
            entity.HasIndex(e => e.Code).IsUnique();
            entity.Property(e => e.DiscountValue).HasColumnType("numeric(18,2)");
            entity.Property(e => e.MinimumOrderAmount).HasColumnType("numeric(18,2)");
            entity.Property(e => e.MaxDiscountAmount).HasColumnType("numeric(18,2)");
        });

        modelBuilder.Entity<Order>(entity =>
        {
            entity.HasIndex(e => e.OrderNumber).IsUnique();
            entity.HasIndex(e => e.CustomerId);
            entity.HasIndex(e => e.OrderStatus);
            entity.Property(e => e.Subtotal).HasColumnType("numeric(18,2)");
            entity.Property(e => e.DiscountAmount).HasColumnType("numeric(18,2)");
            entity.Property(e => e.TaxAmount).HasColumnType("numeric(18,2)");
            entity.Property(e => e.ShippingCharge).HasColumnType("numeric(18,2)");
            entity.Property(e => e.GrandTotal).HasColumnType("numeric(18,2)");
            entity.HasOne(e => e.Customer).WithMany(c => c.Orders).HasForeignKey(e => e.CustomerId).OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<OrderItem>(entity =>
        {
            entity.Property(e => e.UnitPrice).HasColumnType("numeric(18,2)");
            entity.Property(e => e.TotalPrice).HasColumnType("numeric(18,2)");
            entity.HasOne(e => e.Order).WithMany(o => o.Items).HasForeignKey(e => e.OrderId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(e => e.Product).WithMany().HasForeignKey(e => e.ProductId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Payment>(entity =>
        {
            entity.Property(e => e.Amount).HasColumnType("numeric(18,2)");
            entity.HasOne(e => e.Order).WithMany(o => o.Payments).HasForeignKey(e => e.OrderId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Review>(entity =>
        {
            entity.HasOne(e => e.Product).WithMany(p => p.Reviews).HasForeignKey(e => e.ProductId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(e => e.Customer).WithMany(c => c.Reviews).HasForeignKey(e => e.CustomerId).OnDelete(DeleteBehavior.SetNull);
        });

        // Rentals, Services, AMC, Enquiries, White Label
        modelBuilder.Entity<Rental>(entity =>
        {
            entity.HasIndex(e => e.Slug).IsUnique();
            entity.Property(e => e.DailyRate).HasColumnType("numeric(18,2)");
            entity.Property(e => e.WeeklyRate).HasColumnType("numeric(18,2)");
            entity.Property(e => e.MonthlyRate).HasColumnType("numeric(18,2)");
            entity.Property(e => e.SecurityDeposit).HasColumnType("numeric(18,2)");
            entity.HasOne(e => e.Brand).WithMany(b => b.Rentals).HasForeignKey(e => e.BrandId).OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<RentalRequest>(entity =>
        {
            entity.HasIndex(e => e.RequestNumber).IsUnique();
            entity.Property(e => e.EstimatedAmount).HasColumnType("numeric(18,2)");
            entity.HasOne(e => e.Rental).WithMany(r => r.RentalRequests).HasForeignKey(e => e.RentalId).OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<Service>(entity =>
        {
            entity.HasIndex(e => e.Slug).IsUnique();
            entity.Property(e => e.StartingPrice).HasColumnType("numeric(18,2)");
        });

        modelBuilder.Entity<ServiceRequest>(entity =>
        {
            entity.HasIndex(e => e.TicketNumber).IsUnique();
        });

        modelBuilder.Entity<AMCContract>(entity =>
        {
            entity.HasIndex(e => e.ContractNumber).IsUnique();
            entity.Property(e => e.ContractAmount).HasColumnType("numeric(18,2)");
        });

        modelBuilder.Entity<Enquiry>(entity =>
        {
            entity.HasIndex(e => e.EnquiryNumber).IsUnique();
        });

        modelBuilder.Entity<WhiteLabelRequest>(entity =>
        {
            entity.HasIndex(e => e.RequestNumber).IsUnique();
        });

        modelBuilder.Entity<WebsiteContent>(entity =>
        {
            entity.HasIndex(e => e.SectionKey).IsUnique();
        });
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var utcNow = DateTime.UtcNow;
        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt = utcNow;
                entry.Entity.UpdatedAt = utcNow;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = utcNow;
            }
        }
        return base.SaveChangesAsync(cancellationToken);
    }
}
