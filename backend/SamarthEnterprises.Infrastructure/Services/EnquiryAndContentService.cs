using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using SamarthEnterprises.Application.Common;
using SamarthEnterprises.Application.DTOs;
using SamarthEnterprises.Application.Interfaces;
using SamarthEnterprises.Domain.Entities;
using SamarthEnterprises.Domain.Enums;
using SamarthEnterprises.Infrastructure.Data;
using SamarthEnterprises.Infrastructure.Helpers;

namespace SamarthEnterprises.Infrastructure.Services;

public class EnquiryService : IEnquiryService
{
    private readonly AppDbContext _db;
    private readonly IEmailNotificationService _emailService;

    public EnquiryService(AppDbContext db, IEmailNotificationService emailService)
    {
        _db = db;
        _emailService = emailService;
    }

    public async Task<EnquiryDto> SubmitEnquiryAsync(Guid? userId, CreateEnquiryRequest request)
    {
        var customer = userId.HasValue ? await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId.Value) : null;
        var number = SlugHelper.GenerateCode("SE-ENQ");

        var entity = new Enquiry
        {
            EnquiryNumber = number,
            CustomerId = customer?.Id,
            EnquiryType = request.EnquiryType,
            ProductId = request.ProductId,
            Name = request.Name.Trim(),
            CompanyName = request.CompanyName?.Trim(),
            Email = request.Email.Trim(),
            Phone = request.Phone.Trim(),
            City = request.City?.Trim(),
            Subject = request.Subject.Trim(),
            Message = request.Message.Trim(),
            Status = EnquiryStatus.New
        };

        _db.Enquiries.Add(entity);
        _db.Notifications.Add(new Notification
        {
            Title = $"New Enquiry {number}",
            Message = $"{entity.Name} submitted a {entity.EnquiryType} enquiry: {entity.Subject}",
            NotificationType = "Enquiry",
            ReferenceType = "Enquiry",
            ReferenceId = entity.Id,
            TargetRole = "Admin"
        });

        await _db.SaveChangesAsync();

        await _emailService.SendEmailAsync(
            entity.Email,
            $"Enquiry Received – {number} | Samarth Enterprises",
            $"<p>Hello {entity.Name},</p><p>Thank you for contacting Samarth Enterprises. Your enquiry reference is <strong>{number}</strong>.</p>"
        );

        return new EnquiryDto(entity.Id, entity.EnquiryNumber, entity.EnquiryType, entity.ProductId, entity.Name, entity.CompanyName, entity.Email, entity.Phone, entity.City, entity.Subject, entity.Message, entity.Status, entity.InternalNotes, entity.AssignedToUserId, entity.CreatedAt);
    }

    public async Task<List<EnquiryDto>> GetEnquiriesAsync(EnquiryType? type = null)
    {
        var query = _db.Enquiries.AsQueryable();
        if (type.HasValue) query = query.Where(e => e.EnquiryType == type.Value);

        return await query
            .OrderByDescending(e => e.CreatedAt)
            .Select(e => new EnquiryDto(e.Id, e.EnquiryNumber, e.EnquiryType, e.ProductId, e.Name, e.CompanyName, e.Email, e.Phone, e.City, e.Subject, e.Message, e.Status, e.InternalNotes, e.AssignedToUserId, e.CreatedAt))
            .ToListAsync();
    }

    public async Task<EnquiryDto> UpdateEnquiryStatusAsync(Guid id, UpdateEnquiryStatusRequest request)
    {
        var entity = await _db.Enquiries.FirstOrDefaultAsync(e => e.Id == id)
            ?? throw new AppException("Enquiry not found.", 404);

        entity.Status = request.Status;
        entity.InternalNotes = request.InternalNotes?.Trim();
        entity.AssignedToUserId = request.AssignedToUserId;
        await _db.SaveChangesAsync();

        return new EnquiryDto(entity.Id, entity.EnquiryNumber, entity.EnquiryType, entity.ProductId, entity.Name, entity.CompanyName, entity.Email, entity.Phone, entity.City, entity.Subject, entity.Message, entity.Status, entity.InternalNotes, entity.AssignedToUserId, entity.CreatedAt);
    }

    public async Task<WhiteLabelRequestDto> SubmitWhiteLabelRequestAsync(Guid? userId, CreateWhiteLabelRequest request)
    {
        var customer = userId.HasValue ? await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId.Value) : null;
        var number = SlugHelper.GenerateCode("SE-WL");

        var entity = new WhiteLabelRequest
        {
            RequestNumber = number,
            CustomerId = customer?.Id,
            CompanyName = request.CompanyName.Trim(),
            ContactPerson = request.ContactPerson.Trim(),
            MobileNumber = request.MobileNumber.Trim(),
            Email = request.Email.Trim(),
            ProductType = request.ProductType.Trim(),
            ExpectedQuantity = request.ExpectedQuantity.Trim(),
            PackagingRequirements = request.PackagingRequirements.Trim(),
            AdditionalInformation = request.AdditionalInformation?.Trim(),
            Status = EnquiryStatus.New
        };

        _db.WhiteLabelRequests.Add(entity);
        _db.Notifications.Add(new Notification
        {
            Title = $"New White Label Request {number}",
            Message = $"{entity.CompanyName} ({entity.ContactPerson}) requested white-label coffee quote for {entity.ProductType}.",
            NotificationType = "WhiteLabel",
            ReferenceType = "WhiteLabelRequest",
            ReferenceId = entity.Id,
            TargetRole = "Admin"
        });

        await _db.SaveChangesAsync();

        await _emailService.SendEmailAsync(
            entity.Email,
            $"White Label Quote Request Received – {number} | Samarth Enterprises",
            $"<p>Hello {entity.ContactPerson},</p><p>We have received your white-label enquiry <strong>{number}</strong> for {entity.CompanyName}.</p>"
        );

        return new WhiteLabelRequestDto(entity.Id, entity.RequestNumber, entity.CompanyName, entity.ContactPerson, entity.MobileNumber, entity.Email, entity.ProductType, entity.ExpectedQuantity, entity.PackagingRequirements, entity.AdditionalInformation, entity.Status, entity.InternalNotes, entity.AssignedToUserId, entity.CreatedAt);
    }

    public async Task<List<WhiteLabelRequestDto>> GetWhiteLabelRequestsAsync()
    {
        return await _db.WhiteLabelRequests
            .OrderByDescending(w => w.CreatedAt)
            .Select(w => new WhiteLabelRequestDto(w.Id, w.RequestNumber, w.CompanyName, w.ContactPerson, w.MobileNumber, w.Email, w.ProductType, w.ExpectedQuantity, w.PackagingRequirements, w.AdditionalInformation, w.Status, w.InternalNotes, w.AssignedToUserId, w.CreatedAt))
            .ToListAsync();
    }

    public async Task<WhiteLabelRequestDto> UpdateWhiteLabelStatusAsync(Guid id, UpdateEnquiryStatusRequest request)
    {
        var entity = await _db.WhiteLabelRequests.FirstOrDefaultAsync(w => w.Id == id)
            ?? throw new AppException("White label request not found.", 404);

        entity.Status = request.Status;
        entity.InternalNotes = request.InternalNotes?.Trim();
        entity.AssignedToUserId = request.AssignedToUserId;
        await _db.SaveChangesAsync();

        return new WhiteLabelRequestDto(entity.Id, entity.RequestNumber, entity.CompanyName, entity.ContactPerson, entity.MobileNumber, entity.Email, entity.ProductType, entity.ExpectedQuantity, entity.PackagingRequirements, entity.AdditionalInformation, entity.Status, entity.InternalNotes, entity.AssignedToUserId, entity.CreatedAt);
    }
}

public class ContentAndAdminService : IContentAndAdminService
{
    private readonly AppDbContext _db;
    private readonly IRazorpayService _razorpay;

    public ContentAndAdminService(AppDbContext db, IRazorpayService razorpay)
    {
        _db = db;
        _razorpay = razorpay;
    }

    public async Task<List<BannerDto>> GetBannersAsync(BannerPlacement? placement = null, bool activeOnly = true)
    {
        var query = _db.Banners.AsQueryable();
        if (placement.HasValue) query = query.Where(b => b.Placement == placement.Value);
        if (activeOnly) query = query.Where(b => b.IsActive);

        return await query
            .OrderBy(b => b.DisplayOrder)
            .Select(b => new BannerDto(b.Id, b.Title, b.Subtitle, b.ImageUrl, b.MobileImageUrl, b.CtaText, b.CtaLink, b.SecondaryCtaText, b.SecondaryCtaLink, b.Placement, b.DisplayOrder, b.IsActive))
            .ToListAsync();
    }

    public async Task<BannerDto> SaveBannerAsync(Guid? id, SaveBannerRequest request)
    {
        Banner banner;
        if (id.HasValue)
        {
            banner = await _db.Banners.FirstOrDefaultAsync(b => b.Id == id.Value)
                ?? throw new AppException("Banner not found.", 404);
        }
        else
        {
            banner = new Banner();
            _db.Banners.Add(banner);
        }

        banner.Title = request.Title.Trim();
        banner.Subtitle = request.Subtitle?.Trim();
        banner.ImageUrl = request.ImageUrl.Trim();
        banner.MobileImageUrl = request.MobileImageUrl?.Trim();
        banner.CtaText = request.CtaText?.Trim();
        banner.CtaLink = request.CtaLink?.Trim();
        banner.SecondaryCtaText = request.SecondaryCtaText?.Trim();
        banner.SecondaryCtaLink = request.SecondaryCtaLink?.Trim();
        banner.Placement = request.Placement;
        banner.DisplayOrder = request.DisplayOrder;
        banner.IsActive = request.IsActive;

        await _db.SaveChangesAsync();
        return new BannerDto(banner.Id, banner.Title, banner.Subtitle, banner.ImageUrl, banner.MobileImageUrl, banner.CtaText, banner.CtaLink, banner.SecondaryCtaText, banner.SecondaryCtaLink, banner.Placement, banner.DisplayOrder, banner.IsActive);
    }

    public async Task DeleteBannerAsync(Guid id)
    {
        var banner = await _db.Banners.FirstOrDefaultAsync(b => b.Id == id)
            ?? throw new AppException("Banner not found.", 404);
        banner.IsDeleted = true;
        await _db.SaveChangesAsync();
    }

    public async Task<List<WebsiteContentDto>> GetWebsiteContentsAsync()
    {
        return await _db.WebsiteContents
            .OrderBy(w => w.SectionKey)
            .Select(w => new WebsiteContentDto(w.Id, w.SectionKey, w.Title, w.Subtitle, w.Content, w.MetadataJson, w.UpdatedAt))
            .ToListAsync();
    }

    public async Task<WebsiteContentDto> SaveWebsiteContentAsync(Guid userId, SaveWebsiteContentRequest request)
    {
        var key = request.SectionKey.Trim().ToLowerInvariant();
        var item = await _db.WebsiteContents.FirstOrDefaultAsync(w => w.SectionKey == key);
        if (item == null)
        {
            item = new WebsiteContent { SectionKey = key };
            _db.WebsiteContents.Add(item);
        }

        item.Title = request.Title.Trim();
        item.Subtitle = request.Subtitle?.Trim();
        item.Content = request.Content;
        item.MetadataJson = request.MetadataJson;
        item.UpdatedByUserId = userId;

        await _db.SaveChangesAsync();
        return new WebsiteContentDto(item.Id, item.SectionKey, item.Title, item.Subtitle, item.Content, item.MetadataJson, item.UpdatedAt);
    }

    public async Task<List<TestimonialDto>> GetTestimonialsAsync(bool activeOnly = true)
    {
        var query = _db.Testimonials.AsQueryable();
        if (activeOnly) query = query.Where(t => t.IsActive);

        return await query
            .OrderBy(t => t.DisplayOrder)
            .Select(t => new TestimonialDto(t.Id, t.AuthorName, t.RoleOrBusiness, t.City, t.Quote, t.Rating, t.IsDemo, t.IsActive, t.DisplayOrder))
            .ToListAsync();
    }

    public async Task<TestimonialDto> SaveTestimonialAsync(Guid? id, SaveTestimonialRequest request)
    {
        Testimonial item;
        if (id.HasValue)
        {
            item = await _db.Testimonials.FirstOrDefaultAsync(t => t.Id == id.Value)
                ?? throw new AppException("Testimonial not found.", 404);
        }
        else
        {
            item = new Testimonial();
            _db.Testimonials.Add(item);
        }

        item.AuthorName = request.AuthorName.Trim();
        item.RoleOrBusiness = request.RoleOrBusiness.Trim();
        item.City = request.City.Trim();
        item.Quote = request.Quote.Trim();
        item.Rating = Math.Clamp(request.Rating, 1, 5);
        item.IsDemo = request.IsDemo;
        item.IsActive = request.IsActive;
        item.DisplayOrder = request.DisplayOrder;

        await _db.SaveChangesAsync();
        return new TestimonialDto(item.Id, item.AuthorName, item.RoleOrBusiness, item.City, item.Quote, item.Rating, item.IsDemo, item.IsActive, item.DisplayOrder);
    }

    public async Task DeleteTestimonialAsync(Guid id)
    {
        var item = await _db.Testimonials.FirstOrDefaultAsync(t => t.Id == id)
            ?? throw new AppException("Testimonial not found.", 404);
        item.IsDeleted = true;
        await _db.SaveChangesAsync();
    }

    public async Task<SiteSettingsDto> GetSiteSettingsAsync()
    {
        var item = await _db.WebsiteContents.FirstOrDefaultAsync(w => w.SectionKey == "site_settings");
        if (item != null && !string.IsNullOrWhiteSpace(item.MetadataJson))
        {
            try
            {
                using var doc = JsonDocument.Parse(item.MetadataJson);
                var r = doc.RootElement;
                return new SiteSettingsDto(
                    r.TryGetProperty("businessName", out var bn) ? bn.GetString() ?? "Samarth Enterprises" : "Samarth Enterprises",
                    r.TryGetProperty("tagline", out var tg) ? tg.GetString() ?? "Your Coffee Partner." : "Your Coffee Partner.",
                    r.TryGetProperty("instagramHandle", out var ig) ? ig.GetString() ?? "@samarthcoffee" : "@samarthcoffee",
                    r.TryGetProperty("primaryPhone", out var pp) ? pp.GetString() ?? "+91 90829 93647" : "+91 90829 93647",
                    r.TryGetProperty("secondaryPhone", out var sp) ? sp.GetString() ?? "+91 83569 13805" : "+91 83569 13805",
                    r.TryGetProperty("whatsAppNumber", out var wa) ? wa.GetString() ?? "919082993647" : "919082993647",
                    r.TryGetProperty("email", out var em) ? em.GetString() ?? "contact@samarthenterprises.in" : "contact@samarthenterprises.in",
                    r.TryGetProperty("address", out var ad) ? ad.GetString() ?? "Mumbai, Navi Mumbai & Thane, Maharashtra, India" : "Mumbai, Navi Mumbai & Thane, Maharashtra, India",
                    r.TryGetProperty("serviceLocations", out var sl) ? sl.GetString() ?? "Mumbai, Navi Mumbai and Thane, India" : "Mumbai, Navi Mumbai and Thane, India",
                    !r.TryGetProperty("codEnabled", out var cod) || cod.GetBoolean(),
                    r.TryGetProperty("taxPercentage", out var tax) ? tax.GetDecimal() : 18m,
                    r.TryGetProperty("defaultShippingCharge", out var ship) ? ship.GetDecimal() : 250m,
                    r.TryGetProperty("freeShippingThreshold", out var free) ? free.GetDecimal() : 5000m,
                    _razorpay.IsConfigured ? _razorpay.KeyId : string.Empty,
                    _razorpay.IsConfigured
                );
            }
            catch { }
        }

        return new SiteSettingsDto(
            "Samarth Enterprises",
            "Your Coffee Partner.",
            "@samarthcoffee",
            "+91 90829 93647",
            "+91 83569 13805",
            "919082993647",
            "contact@samarthenterprises.in",
            "Mumbai, Navi Mumbai & Thane, Maharashtra, India",
            "Mumbai, Navi Mumbai and Thane, India",
            true,
            18m,
            250m,
            5000m,
            _razorpay.IsConfigured ? _razorpay.KeyId : string.Empty,
            _razorpay.IsConfigured
        );
    }

    public async Task<SiteSettingsDto> SaveSiteSettingsAsync(Guid userId, SaveSiteSettingsRequest request)
    {
        var json = JsonSerializer.Serialize(new
        {
            businessName = request.BusinessName.Trim(),
            tagline = request.Tagline.Trim(),
            instagramHandle = request.InstagramHandle.Trim(),
            primaryPhone = request.PrimaryPhone.Trim(),
            secondaryPhone = request.SecondaryPhone.Trim(),
            whatsAppNumber = request.WhatsAppNumber.Trim(),
            email = request.Email.Trim(),
            address = request.Address.Trim(),
            serviceLocations = request.ServiceLocations.Trim(),
            codEnabled = request.CodEnabled,
            taxPercentage = request.TaxPercentage,
            defaultShippingCharge = request.DefaultShippingCharge,
            freeShippingThreshold = request.FreeShippingThreshold
        });

        await SaveWebsiteContentAsync(userId, new SaveWebsiteContentRequest("site_settings", request.BusinessName.Trim(), request.Tagline.Trim(), "Configurable business contact and e-commerce settings", json));
        return await GetSiteSettingsAsync();
    }

    public async Task<DashboardOverviewDto> GetDashboardOverviewAsync()
    {
        var orders = await _db.Orders.Include(o => o.Items).ToListAsync();
        var nonCancelled = orders.Where(o => o.OrderStatus != OrderStatus.Cancelled).ToList();

        var totalRevenue = nonCancelled.Sum(o => o.GrandTotal);
        var totalOrders = orders.Count;
        var pendingOrders = orders.Count(o => o.OrderStatus == OrderStatus.Pending || o.OrderStatus == OrderStatus.Confirmed);
        var totalCustomers = await _db.Customers.CountAsync();
        var totalProducts = await _db.Products.CountAsync(p => p.IsActive);
        var activeRentals = await _db.RentalRequests.CountAsync(r => r.Status == RentalRequestStatus.Active || r.Status == RentalRequestStatus.Approved || r.Status == RentalRequestStatus.New);
        var pendingServices = await _db.ServiceRequests.CountAsync(s => s.Status == ServiceRequestStatus.New || s.Status == ServiceRequestStatus.Assigned || s.Status == ServiceRequestStatus.InProgress);
        var newEnquiries = await _db.Enquiries.CountAsync(e => e.Status == EnquiryStatus.New) + await _db.WhiteLabelRequests.CountAsync(w => w.Status == EnquiryStatus.New);
        var lowStock = await _db.Inventories.CountAsync(i => (i.StockQuantity - i.ReservedQuantity) <= i.LowStockThreshold);
        var unreadNotifs = await _db.Notifications.CountAsync(n => !n.IsRead);

        // Monthly revenue (last 6 months)
        var now = DateTime.UtcNow;
        var monthly = new List<MonthlyRevenuePoint>();
        for (int i = 5; i >= 0; i--)
        {
            var dt = now.AddMonths(-i);
            var mOrders = nonCancelled.Where(o => o.CreatedAt.Year == dt.Year && o.CreatedAt.Month == dt.Month).ToList();
            monthly.Add(new MonthlyRevenuePoint(dt.ToString("MMM yyyy"), mOrders.Sum(o => o.GrandTotal), mOrders.Count));
        }

        var statusOverview = Enum.GetValues<OrderStatus>()
            .Select(s => new OrderStatusCountPoint(s.ToString(), orders.Count(o => o.OrderStatus == s)))
            .ToList();

        var topProducts = nonCancelled
            .SelectMany(o => o.Items)
            .GroupBy(i => new { i.ProductId, i.ProductName })
            .Select(g => new TopProductPoint(g.Key.ProductId, g.Key.ProductName, g.Sum(x => x.Quantity), g.Sum(x => x.TotalPrice)))
            .OrderByDescending(x => x.Revenue)
            .Take(5)
            .ToList();

        var productCategories = await _db.Products
            .Include(p => p.Category)
            .Select(p => new { p.Id, CategoryName = p.Category.Name })
            .ToDictionaryAsync(p => p.Id, p => p.CategoryName);

        var salesByCategory = nonCancelled
            .SelectMany(o => o.Items)
            .GroupBy(i => productCategories.TryGetValue(i.ProductId, out var cat) ? cat : "Other")
            .Select(g => new CategorySalesPoint(g.Key, g.Sum(x => x.TotalPrice), g.Sum(x => x.Quantity)))
            .OrderByDescending(x => x.Revenue)
            .ToList();

        return new DashboardOverviewDto(
            totalRevenue, totalOrders, totalCustomers, totalProducts,
            pendingOrders, activeRentals, pendingServices, newEnquiries,
            lowStock, unreadNotifs, monthly, statusOverview, topProducts, salesByCategory
        );
    }

    public async Task<ReportSummaryDto> GetReportSummaryAsync(DateTime? fromDate, DateTime? toDate)
    {
        var from = (fromDate ?? DateTime.UtcNow.AddMonths(-1)).ToUniversalTime();
        var to = (toDate ?? DateTime.UtcNow).ToUniversalTime();

        var orders = await _db.Orders.Include(o => o.Items)
            .Where(o => o.CreatedAt >= from && o.CreatedAt <= to)
            .ToListAsync();

        var validOrders = orders.Where(o => o.OrderStatus != OrderStatus.Cancelled).ToList();
        var productCategories = await _db.Products.Include(p => p.Category).ToDictionaryAsync(p => p.Id, p => p.Category.Name);

        var salesByCat = validOrders.SelectMany(o => o.Items)
            .GroupBy(i => productCategories.TryGetValue(i.ProductId, out var c) ? c : "Other")
            .Select(g => new CategorySalesPoint(g.Key, g.Sum(x => x.TotalPrice), g.Sum(x => x.Quantity)))
            .ToList();

        var topProducts = validOrders.SelectMany(o => o.Items)
            .GroupBy(i => new { i.ProductId, i.ProductName })
            .Select(g => new TopProductPoint(g.Key.ProductId, g.Key.ProductName, g.Sum(x => x.Quantity), g.Sum(x => x.TotalPrice)))
            .OrderByDescending(x => x.Revenue)
            .Take(10)
            .ToList();

        return new ReportSummaryDto(
            from,
            to,
            validOrders.Sum(o => o.GrandTotal),
            orders.Count,
            orders.Count(o => o.OrderStatus == OrderStatus.Cancelled),
            await _db.Customers.CountAsync(c => c.CreatedAt >= from && c.CreatedAt <= to),
            await _db.RentalRequests.CountAsync(r => r.CreatedAt >= from && r.CreatedAt <= to),
            await _db.ServiceRequests.CountAsync(s => s.CreatedAt >= from && s.CreatedAt <= to),
            await _db.Enquiries.CountAsync(e => e.CreatedAt >= from && e.CreatedAt <= to),
            salesByCat,
            topProducts
        );
    }

    public async Task<List<NotificationDto>> GetNotificationsAsync(bool unreadOnly = false)
    {
        var query = _db.Notifications.AsQueryable();
        if (unreadOnly) query = query.Where(n => !n.IsRead);

        return await query
            .OrderByDescending(n => n.CreatedAt)
            .Take(50)
            .Select(n => new NotificationDto(n.Id, n.Title, n.Message, n.NotificationType, n.ReferenceType, n.ReferenceId, n.IsRead, n.TargetRole, n.CreatedAt))
            .ToListAsync();
    }

    public async Task MarkNotificationReadAsync(Guid id)
    {
        var notif = await _db.Notifications.FirstOrDefaultAsync(n => n.Id == id)
            ?? throw new AppException("Notification not found.", 404);
        notif.IsRead = true;
        await _db.SaveChangesAsync();
    }

    public async Task<List<AdminCustomerSummaryDto>> GetCustomersAsync(string? search = null)
    {
        var query = _db.Customers
            .Include(c => c.User)
            .Include(c => c.Orders)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(c =>
                c.User.FullName.ToLower().Contains(term) ||
                c.User.Email.ToLower().Contains(term) ||
                c.User.Phone.ToLower().Contains(term) ||
                (c.CompanyName != null && c.CompanyName.ToLower().Contains(term)));
        }

        return await query
            .OrderByDescending(c => c.CreatedAt)
            .Select(c => new AdminCustomerSummaryDto(
                c.Id,
                c.UserId,
                c.User.FullName,
                c.User.Email,
                c.User.Phone,
                c.CompanyName,
                c.IsActive && c.User.IsActive,
                c.Orders.Count(o => !o.IsDeleted),
                c.Orders.Where(o => !o.IsDeleted && o.OrderStatus != OrderStatus.Cancelled).Sum(o => o.GrandTotal),
                c.CreatedAt
            ))
            .ToListAsync();
    }

    public async Task ToggleCustomerStatusAsync(Guid customerId, bool isActive)
    {
        var customer = await _db.Customers.Include(c => c.User).FirstOrDefaultAsync(c => c.Id == customerId)
            ?? throw new AppException("Customer not found.", 404);
        customer.IsActive = isActive;
        customer.User.IsActive = isActive;
        await _db.SaveChangesAsync();
    }

    public async Task<List<AdminUserDto>> GetUsersAsync()
    {
        return await _db.Users
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .OrderByDescending(u => u.CreatedAt)
            .Select(u => new AdminUserDto(
                u.Id, u.FullName, u.Email, u.Phone, u.IsActive,
                u.UserRoles.Select(ur => ur.Role.Name).ToList(),
                u.LastLoginAt, u.CreatedAt
            ))
            .ToListAsync();
    }

    public async Task<AdminUserDto> CreateStaffUserAsync(CreateStaffUserRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        if (await _db.Users.AnyAsync(u => u.Email == email))
            throw new AppException("Email already registered.", 409);

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Email = email,
            Phone = request.Phone.Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            IsActive = true
        };
        _db.Users.Add(user);

        var roles = await _db.Roles.Where(r => request.Roles.Contains(r.Name)).ToListAsync();
        foreach (var role in roles)
        {
            _db.UserRoles.Add(new UserRole { UserId = user.Id, RoleId = role.Id });
        }

        await _db.SaveChangesAsync();
        return new AdminUserDto(user.Id, user.FullName, user.Email, user.Phone, user.IsActive, roles.Select(r => r.Name).ToList(), user.LastLoginAt, user.CreatedAt);
    }

    public async Task<AdminUserDto> UpdateUserRolesAsync(Guid userId, UpdateUserRolesRequest request)
    {
        var user = await _db.Users.Include(u => u.UserRoles).FirstOrDefaultAsync(u => u.Id == userId)
            ?? throw new AppException("User not found.", 404);

        user.IsActive = request.IsActive;
        _db.UserRoles.RemoveRange(user.UserRoles);

        var roles = await _db.Roles.Where(r => request.Roles.Contains(r.Name)).ToListAsync();
        foreach (var role in roles)
        {
            _db.UserRoles.Add(new UserRole { UserId = user.Id, RoleId = role.Id });
        }

        await _db.SaveChangesAsync();
        return new AdminUserDto(user.Id, user.FullName, user.Email, user.Phone, user.IsActive, roles.Select(r => r.Name).ToList(), user.LastLoginAt, user.CreatedAt);
    }
}
