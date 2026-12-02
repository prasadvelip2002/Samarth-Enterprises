using SamarthEnterprises.Application.Common;
using SamarthEnterprises.Application.DTOs;
using SamarthEnterprises.Domain.Enums;

namespace SamarthEnterprises.Application.Interfaces;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest request);
    Task<AuthResponse> LoginAsync(LoginRequest request);
    Task<AuthResponse> RefreshTokenAsync(RefreshTokenRequest request);
    Task ForgotPasswordAsync(ForgotPasswordRequest request);
    Task ResetPasswordAsync(ResetPasswordRequest request);
    Task<UserProfileDto> GetProfileAsync(Guid userId);
    Task<UserProfileDto> UpdateProfileAsync(Guid userId, UpdateProfileRequest request);
    Task ChangePasswordAsync(Guid userId, ChangePasswordRequest request);
    Task<List<AddressDto>> GetAddressesAsync(Guid userId);
    Task<AddressDto> AddAddressAsync(Guid userId, SaveAddressRequest request);
    Task<AddressDto> UpdateAddressAsync(Guid userId, Guid addressId, SaveAddressRequest request);
    Task DeleteAddressAsync(Guid userId, Guid addressId);
}

public interface ICatalogService
{
    Task<List<CategoryDto>> GetCategoriesAsync(bool includeInactive = false);
    Task<CategoryDto> SaveCategoryAsync(Guid? id, SaveCategoryRequest request);
    Task DeleteCategoryAsync(Guid id);

    Task<List<BrandDto>> GetBrandsAsync(bool includeInactive = false);
    Task<BrandDto> SaveBrandAsync(Guid? id, SaveBrandRequest request);
    Task DeleteBrandAsync(Guid id);

    Task<PagedResult<ProductSummaryDto>> GetProductsAsync(ProductQueryParams query);
    Task<ProductDetailDto> GetProductBySlugOrIdAsync(string slugOrId, bool includeInactive = false);
    Task<List<ProductSummaryDto>> GetRelatedProductsAsync(Guid productId, int count = 4);
    Task<ProductDetailDto> SaveProductAsync(Guid? id, SaveProductRequest request);
    Task DeleteProductAsync(Guid id);
    Task<ReviewDto> AddReviewAsync(Guid productId, Guid? userId, CreateReviewRequest request);
    Task<List<ReviewDto>> GetAllReviewsAsync();
    Task ToggleReviewApprovalAsync(Guid reviewId, bool isApproved);
}

public interface IInventoryService
{
    Task<List<InventoryDto>> GetInventoryAsync(bool lowStockOnly = false);
    Task<InventoryDto> UpdateInventoryAsync(Guid productId, Guid performedByUserId, UpdateInventoryRequest request);
    Task<List<InventoryTransactionDto>> GetInventoryTransactionsAsync(Guid? productId = null);
}

public interface ICartService
{
    Task<CartDto> GetCartAsync(Guid? userId, string? guestToken);
    Task<CartDto> AddItemAsync(Guid? userId, AddToCartRequest request);
    Task<CartDto> UpdateItemQuantityAsync(Guid? userId, Guid cartItemId, UpdateCartItemRequest request);
    Task<CartDto> RemoveItemAsync(Guid? userId, Guid cartItemId, string? guestToken);
    Task<CartDto> ApplyCouponAsync(Guid? userId, ApplyCouponRequest request);
    Task<CartDto> MergeGuestCartAsync(Guid userId, string guestToken);
    Task ClearCartAsync(Guid? userId, string? guestToken);
}

public interface IWishlistService
{
    Task<List<WishlistItemDto>> GetWishlistAsync(Guid userId);
    Task<List<WishlistItemDto>> ToggleWishlistAsync(Guid userId, Guid productId);
}

public interface IOrderService
{
    Task<CheckoutResponse> PlaceOrderAsync(Guid? userId, CheckoutRequest request);
    Task<OrderDto> VerifyRazorpayPaymentAsync(VerifyRazorpayPaymentRequest request);
    Task<PagedResult<OrderDto>> GetOrdersAsync(Guid? userId, bool isAdmin, OrderStatus? status = null, string? search = null, int page = 1, int pageSize = 20);
    Task<OrderDto> GetOrderByIdAsync(Guid orderId, Guid? userId, bool isAdmin);
    Task<OrderDto> UpdateOrderStatusAsync(Guid orderId, Guid adminUserId, UpdateOrderStatusRequest request);
    Task<OrderDto> CancelOrderAsync(Guid orderId, Guid userId, CancelOrderRequest request);
    Task<PincodeCheckResponse> CheckPincodeAsync(string pincode);
    Task<List<CouponDto>> GetCouponsAsync(bool activeOnly = false);
    Task<CouponDto> SaveCouponAsync(Guid? id, SaveCouponRequest request);
    Task DeleteCouponAsync(Guid id);
}

public interface IRentalService
{
    Task<List<RentalDto>> GetRentalsAsync(bool includeUnavailable = false);
    Task<RentalDto> SaveRentalAsync(Guid? id, SaveRentalRequest request);
    Task DeleteRentalAsync(Guid id);
    Task<RentalRequestDto> SubmitRentalRequestAsync(Guid? userId, CreateRentalRequestDto request);
    Task<List<RentalRequestDto>> GetRentalRequestsAsync(Guid? userId, bool isAdmin);
    Task<RentalRequestDto> UpdateRentalRequestStatusAsync(Guid id, UpdateRentalRequestStatusDto request);
}

public interface IServiceModuleService
{
    Task<List<ServiceDto>> GetServicesAsync(bool includeInactive = false);
    Task<ServiceRequestDto> SubmitServiceRequestAsync(Guid? userId, CreateServiceRequestDto request);
    Task<List<ServiceRequestDto>> GetServiceRequestsAsync(Guid? userId, bool isAdmin);
    Task<ServiceRequestDto> UpdateServiceRequestStatusAsync(Guid id, UpdateServiceRequestStatusDto request);

    Task<List<AMCContractDto>> GetAMCContractsAsync(Guid? userId, bool isAdmin);
    Task<AMCContractDto> SaveAMCContractAsync(Guid? id, SaveAMCContractRequest request);
    Task DeleteAMCContractAsync(Guid id);
}

public interface IEnquiryService
{
    Task<EnquiryDto> SubmitEnquiryAsync(Guid? userId, CreateEnquiryRequest request);
    Task<List<EnquiryDto>> GetEnquiriesAsync(EnquiryType? type = null);
    Task<EnquiryDto> UpdateEnquiryStatusAsync(Guid id, UpdateEnquiryStatusRequest request);

    Task<WhiteLabelRequestDto> SubmitWhiteLabelRequestAsync(Guid? userId, CreateWhiteLabelRequest request);
    Task<List<WhiteLabelRequestDto>> GetWhiteLabelRequestsAsync();
    Task<WhiteLabelRequestDto> UpdateWhiteLabelStatusAsync(Guid id, UpdateEnquiryStatusRequest request);
}

public interface IContentAndAdminService
{
    Task<List<BannerDto>> GetBannersAsync(BannerPlacement? placement = null, bool activeOnly = true);
    Task<BannerDto> SaveBannerAsync(Guid? id, SaveBannerRequest request);
    Task DeleteBannerAsync(Guid id);

    Task<List<WebsiteContentDto>> GetWebsiteContentsAsync();
    Task<WebsiteContentDto> SaveWebsiteContentAsync(Guid userId, SaveWebsiteContentRequest request);

    Task<List<TestimonialDto>> GetTestimonialsAsync(bool activeOnly = true);
    Task<TestimonialDto> SaveTestimonialAsync(Guid? id, SaveTestimonialRequest request);
    Task DeleteTestimonialAsync(Guid id);

    Task<SiteSettingsDto> GetSiteSettingsAsync();
    Task<SiteSettingsDto> SaveSiteSettingsAsync(Guid userId, SaveSiteSettingsRequest request);

    Task<DashboardOverviewDto> GetDashboardOverviewAsync();
    Task<ReportSummaryDto> GetReportSummaryAsync(DateTime? fromDate, DateTime? toDate);
    Task<List<NotificationDto>> GetNotificationsAsync(bool unreadOnly = false);
    Task MarkNotificationReadAsync(Guid id);

    Task<List<AdminCustomerSummaryDto>> GetCustomersAsync(string? search = null);
    Task ToggleCustomerStatusAsync(Guid customerId, bool isActive);
    Task<List<AdminUserDto>> GetUsersAsync();
    Task<AdminUserDto> CreateStaffUserAsync(CreateStaffUserRequest request);
    Task<AdminUserDto> UpdateUserRolesAsync(Guid userId, UpdateUserRolesRequest request);
}

public interface IEmailNotificationService
{
    Task SendEmailAsync(string toEmail, string subject, string htmlBody);
}

public interface IRazorpayService
{
    bool IsConfigured { get; }
    string KeyId { get; }
    Task<RazorpayOrderInitDto> CreateOrderAsync(decimal amountInRupees, string receiptOrderNumber);
    bool VerifySignature(string razorpayOrderId, string razorpayPaymentId, string razorpaySignature);
}
