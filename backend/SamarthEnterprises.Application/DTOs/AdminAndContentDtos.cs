using SamarthEnterprises.Domain.Enums;

namespace SamarthEnterprises.Application.DTOs;

public record BannerDto(
    Guid Id,
    string Title,
    string? Subtitle,
    string ImageUrl,
    string? MobileImageUrl,
    string? CtaText,
    string? CtaLink,
    string? SecondaryCtaText,
    string? SecondaryCtaLink,
    BannerPlacement Placement,
    int DisplayOrder,
    bool IsActive
);

public record SaveBannerRequest(
    string Title,
    string? Subtitle,
    string ImageUrl,
    string? MobileImageUrl,
    string? CtaText,
    string? CtaLink,
    string? SecondaryCtaText,
    string? SecondaryCtaLink,
    BannerPlacement Placement,
    int DisplayOrder,
    bool IsActive
);

public record WebsiteContentDto(
    Guid Id,
    string SectionKey,
    string Title,
    string? Subtitle,
    string Content,
    string? MetadataJson,
    DateTime UpdatedAt
);

public record SaveWebsiteContentRequest(
    string SectionKey,
    string Title,
    string? Subtitle,
    string Content,
    string? MetadataJson
);

public record TestimonialDto(
    Guid Id,
    string AuthorName,
    string RoleOrBusiness,
    string City,
    string Quote,
    int Rating,
    bool IsDemo,
    bool IsActive,
    int DisplayOrder
);

public record SaveTestimonialRequest(
    string AuthorName,
    string RoleOrBusiness,
    string City,
    string Quote,
    int Rating,
    bool IsDemo,
    bool IsActive,
    int DisplayOrder
);

public record NotificationDto(
    Guid Id,
    string Title,
    string Message,
    string NotificationType,
    string? ReferenceType,
    Guid? ReferenceId,
    bool IsRead,
    string TargetRole,
    DateTime CreatedAt
);

public record MonthlyRevenuePoint(string Month, decimal Revenue, int OrdersCount);
public record CategorySalesPoint(string CategoryName, decimal Revenue, int UnitsSold);
public record TopProductPoint(Guid ProductId, string ProductName, int UnitsSold, decimal Revenue);
public record OrderStatusCountPoint(string Status, int Count);

public record DashboardOverviewDto(
    decimal TotalRevenue,
    int TotalOrders,
    int TotalCustomers,
    int TotalProducts,
    int PendingOrders,
    int ActiveRentals,
    int PendingServiceRequests,
    int NewEnquiries,
    int LowStockProductsCount,
    int UnreadNotificationsCount,
    List<MonthlyRevenuePoint> MonthlyRevenue,
    List<OrderStatusCountPoint> OrdersOverview,
    List<TopProductPoint> TopSellingProducts,
    List<CategorySalesPoint> SalesByCategory
);

public record AdminCustomerSummaryDto(
    Guid CustomerId,
    Guid UserId,
    string FullName,
    string Email,
    string Phone,
    string? CompanyName,
    bool IsActive,
    int OrdersCount,
    decimal TotalSpent,
    DateTime CreatedAt
);

public record AdminUserDto(
    Guid Id,
    string FullName,
    string Email,
    string Phone,
    bool IsActive,
    List<string> Roles,
    DateTime? LastLoginAt,
    DateTime CreatedAt
);

public record CreateStaffUserRequest(
    string FullName,
    string Email,
    string Phone,
    string Password,
    List<string> Roles
);

public record UpdateUserRolesRequest(List<string> Roles, bool IsActive);

public record SiteSettingsDto(
    string BusinessName,
    string Tagline,
    string InstagramHandle,
    string PrimaryPhone,
    string SecondaryPhone,
    string WhatsAppNumber,
    string Email,
    string Address,
    string ServiceLocations,
    bool CodEnabled,
    decimal TaxPercentage,
    decimal DefaultShippingCharge,
    decimal FreeShippingThreshold,
    string RazorpayKeyId,
    bool RazorpayConfigured
);

public record SaveSiteSettingsRequest(
    string BusinessName,
    string Tagline,
    string InstagramHandle,
    string PrimaryPhone,
    string SecondaryPhone,
    string WhatsAppNumber,
    string Email,
    string Address,
    string ServiceLocations,
    bool CodEnabled,
    decimal TaxPercentage,
    decimal DefaultShippingCharge,
    decimal FreeShippingThreshold
);

public record ReportSummaryDto(
    DateTime FromDate,
    DateTime ToDate,
    decimal TotalSales,
    int OrdersCount,
    int CancelledOrdersCount,
    int NewCustomersCount,
    int RentalsRequestedCount,
    int ServiceTicketsCount,
    int EnquiriesCount,
    List<CategorySalesPoint> SalesByCategory,
    List<TopProductPoint> TopProducts
);
