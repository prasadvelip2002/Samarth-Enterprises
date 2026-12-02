using SamarthEnterprises.Domain.Enums;

namespace SamarthEnterprises.Application.DTOs;

public record CartItemDto(
    Guid Id,
    Guid ProductId,
    string ProductName,
    string ProductSlug,
    string ProductSku,
    string? ImageUrl,
    decimal UnitPrice,
    decimal? OriginalPrice,
    int Quantity,
    decimal LineTotal,
    int AvailableStock
);

public record CartDto(
    Guid Id,
    string? GuestToken,
    string? CouponCode,
    decimal Subtotal,
    decimal DiscountAmount,
    decimal TaxAmount,
    decimal ShippingCharge,
    decimal GrandTotal,
    int TotalItems,
    List<CartItemDto> Items
);

public record AddToCartRequest(Guid ProductId, int Quantity = 1, string? GuestToken = null);
public record UpdateCartItemRequest(int Quantity, string? GuestToken = null);
public record ApplyCouponRequest(string CouponCode, string? GuestToken = null);
public record MergeCartRequest(string GuestToken);

public record WishlistItemDto(
    Guid Id,
    Guid ProductId,
    string ProductName,
    string ProductSlug,
    string BrandName,
    decimal Price,
    decimal? OriginalPrice,
    decimal DiscountPercentage,
    string? ImageUrl,
    bool InStock
);

public record CheckoutRequest(
    string CustomerName,
    string CustomerEmail,
    string CustomerPhone,
    string ShippingAddress,
    string City,
    string State,
    string Pincode,
    PaymentMethod PaymentMethod,
    string? CouponCode,
    string? Notes,
    string? GuestToken
);

public record OrderItemDto(
    Guid Id,
    Guid ProductId,
    string ProductName,
    string ProductSku,
    string? ProductImageUrl,
    int Quantity,
    decimal UnitPrice,
    decimal TotalPrice
);

public record PaymentDto(
    Guid Id,
    PaymentMethod PaymentMethod,
    string? TransactionId,
    string? RazorpayOrderId,
    string? RazorpayPaymentId,
    decimal Amount,
    string Currency,
    PaymentStatus Status,
    DateTime? PaidAt,
    DateTime CreatedAt
);

public record OrderDto(
    Guid Id,
    string OrderNumber,
    Guid? CustomerId,
    string CustomerName,
    string CustomerEmail,
    string CustomerPhone,
    string ShippingAddress,
    string City,
    string State,
    string Pincode,
    decimal Subtotal,
    decimal DiscountAmount,
    decimal TaxAmount,
    decimal ShippingCharge,
    decimal GrandTotal,
    string? CouponCode,
    PaymentMethod PaymentMethod,
    PaymentStatus PaymentStatus,
    OrderStatus OrderStatus,
    string? CancellationReason,
    string? Notes,
    DateTime CreatedAt,
    List<OrderItemDto> Items,
    List<PaymentDto> Payments
);

public record CheckoutResponse(
    OrderDto Order,
    RazorpayOrderInitDto? RazorpayOrder
);

public record RazorpayOrderInitDto(
    string RazorpayOrderId,
    string KeyId,
    long AmountInPaise,
    string Currency,
    string OrderNumber,
    bool IsConfigured
);

public record VerifyRazorpayPaymentRequest(
    Guid OrderId,
    string RazorpayOrderId,
    string RazorpayPaymentId,
    string RazorpaySignature
);

public record UpdateOrderStatusRequest(OrderStatus OrderStatus, PaymentStatus? PaymentStatus = null, string? Notes = null);
public record CancelOrderRequest(string Reason);

public record CouponDto(
    Guid Id,
    string Code,
    string Description,
    DiscountType DiscountType,
    decimal DiscountValue,
    decimal MinimumOrderAmount,
    decimal? MaxDiscountAmount,
    int UsageLimit,
    int UsedCount,
    DateTime? ExpiresAt,
    bool IsActive
);

public record SaveCouponRequest(
    string Code,
    string Description,
    DiscountType DiscountType,
    decimal DiscountValue,
    decimal MinimumOrderAmount,
    decimal? MaxDiscountAmount,
    int UsageLimit,
    DateTime? ExpiresAt,
    bool IsActive
);

public record PincodeCheckResponse(
    string Pincode,
    bool IsServiceable,
    string RegionName,
    string EstimatedDelivery,
    bool InstallationAvailable
);
