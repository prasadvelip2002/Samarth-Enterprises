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

public class OrderService : IOrderService
{
    private readonly AppDbContext _db;
    private readonly IRazorpayService _razorpay;
    private readonly IEmailNotificationService _emailService;

    public OrderService(AppDbContext db, IRazorpayService razorpay, IEmailNotificationService emailService)
    {
        _db = db;
        _razorpay = razorpay;
        _emailService = emailService;
    }

    public async Task<CheckoutResponse> PlaceOrderAsync(Guid? userId, CheckoutRequest request)
    {
        Customer? customer = null;
        Cart? cart = null;

        if (userId.HasValue)
        {
            customer = await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId.Value);
            if (customer != null)
            {
                cart = await _db.Carts
                    .Include(c => c.Items).ThenInclude(i => i.Product).ThenInclude(p => p.Inventory)
                    .Include(c => c.Items).ThenInclude(i => i.Product).ThenInclude(p => p.Images)
                    .FirstOrDefaultAsync(c => c.CustomerId == customer.Id);
            }
        }
        else if (!string.IsNullOrWhiteSpace(request.GuestToken))
        {
            cart = await _db.Carts
                .Include(c => c.Items).ThenInclude(i => i.Product).ThenInclude(p => p.Inventory)
                .Include(c => c.Items).ThenInclude(i => i.Product).ThenInclude(p => p.Images)
                .FirstOrDefaultAsync(c => c.GuestToken == request.GuestToken.Trim());
        }

        if (cart == null || !cart.Items.Any())
        {
            throw new AppException("Your cart is empty.", 400);
        }

        var (codEnabled, taxPct, defaultShip, freeThreshold) = await GetCheckoutSettingsAsync();
        if (request.PaymentMethod == PaymentMethod.COD && !codEnabled)
        {
            throw new AppException("Cash on Delivery is currently disabled.", 400);
        }

        await using var transaction = await _db.Database.BeginTransactionAsync();

        try
        {
            decimal subtotal = 0m;
            var orderItems = new List<OrderItem>();

            foreach (var ci in cart.Items)
            {
                var product = ci.Product;
                if (!product.IsActive)
                    throw new AppException($"Product '{product.Name}' is no longer available.", 400);

                var inventory = product.Inventory
                    ?? throw new AppException($"Inventory record missing for '{product.Name}'.", 400);

                var available = inventory.StockQuantity - inventory.ReservedQuantity;
                if (available < ci.Quantity)
                    throw new AppException($"Insufficient stock for '{product.Name}'. Available: {available}.", 400);

                var prevStock = inventory.StockQuantity;
                inventory.StockQuantity -= ci.Quantity;
                inventory.UpdatedAt = DateTime.UtcNow;

                var lineTotal = product.Price * ci.Quantity;
                subtotal += lineTotal;

                var imgUrl = product.Images.OrderByDescending(im => im.IsPrimary).ThenBy(im => im.DisplayOrder).FirstOrDefault()?.ImageUrl;
                orderItems.Add(new OrderItem
                {
                    ProductId = product.Id,
                    ProductName = product.Name,
                    ProductSku = product.Sku,
                    ProductImageUrl = imgUrl,
                    Quantity = ci.Quantity,
                    UnitPrice = product.Price,
                    TotalPrice = lineTotal
                });

                product.SalesCount += ci.Quantity;

                _db.InventoryTransactions.Add(new InventoryTransaction
                {
                    InventoryId = inventory.Id,
                    ProductId = product.Id,
                    TransactionType = InventoryTransactionType.Sale,
                    QuantityChange = -ci.Quantity,
                    PreviousQuantity = prevStock,
                    NewQuantity = inventory.StockQuantity,
                    Notes = "Deducted during order checkout",
                    PerformedByUserId = userId
                });
            }

            decimal discountAmount = 0m;
            var appliedCode = !string.IsNullOrWhiteSpace(request.CouponCode) ? request.CouponCode.Trim().ToUpperInvariant() : cart.CouponCode;
            if (!string.IsNullOrWhiteSpace(appliedCode))
            {
                var coupon = await _db.Coupons.FirstOrDefaultAsync(c => c.Code == appliedCode && c.IsActive);
                if (coupon != null && (!coupon.ExpiresAt.HasValue || coupon.ExpiresAt > DateTime.UtcNow) &&
                    coupon.UsedCount < coupon.UsageLimit && subtotal >= coupon.MinimumOrderAmount)
                {
                    discountAmount = coupon.DiscountType == DiscountType.Percentage
                        ? Math.Round(subtotal * (coupon.DiscountValue / 100m), 2)
                        : coupon.DiscountValue;
                    if (coupon.MaxDiscountAmount.HasValue && discountAmount > coupon.MaxDiscountAmount.Value)
                        discountAmount = coupon.MaxDiscountAmount.Value;
                    discountAmount = Math.Min(discountAmount, subtotal);
                    coupon.UsedCount += 1;
                }
            }

            var taxable = Math.Max(0m, subtotal - discountAmount);
            var taxAmount = Math.Round(taxable * (taxPct / 100m), 2);
            var shippingCharge = taxable >= freeThreshold ? 0m : defaultShip;
            var grandTotal = taxable + taxAmount + shippingCharge;

            var orderNumber = SlugHelper.GenerateCode("SE-ORD");

            var paymentStatus = request.PaymentMethod == PaymentMethod.QuoteRequest
                ? PaymentStatus.QuoteRequested
                : PaymentStatus.Pending;

            var orderStatus = request.PaymentMethod == PaymentMethod.COD
                ? OrderStatus.Confirmed
                : OrderStatus.Pending;

            var order = new Order
            {
                OrderNumber = orderNumber,
                CustomerId = customer?.Id,
                CustomerName = request.CustomerName.Trim(),
                CustomerEmail = request.CustomerEmail.Trim(),
                CustomerPhone = request.CustomerPhone.Trim(),
                ShippingAddress = request.ShippingAddress.Trim(),
                City = request.City.Trim(),
                State = request.State.Trim(),
                Pincode = request.Pincode.Trim(),
                Subtotal = subtotal,
                DiscountAmount = discountAmount,
                TaxAmount = taxAmount,
                ShippingCharge = shippingCharge,
                GrandTotal = grandTotal,
                CouponCode = appliedCode,
                PaymentMethod = request.PaymentMethod,
                PaymentStatus = paymentStatus,
                OrderStatus = orderStatus,
                Notes = request.Notes?.Trim(),
                Items = orderItems
            };

            _db.Orders.Add(order);

            RazorpayOrderInitDto? razorpayInit = null;
            var payment = new Payment
            {
                OrderId = order.Id,
                PaymentMethod = request.PaymentMethod,
                Amount = grandTotal,
                Currency = "INR",
                Status = paymentStatus
            };

            if (request.PaymentMethod == PaymentMethod.Razorpay)
            {
                razorpayInit = await _razorpay.CreateOrderAsync(grandTotal, orderNumber);
                payment.RazorpayOrderId = razorpayInit.RazorpayOrderId;
            }

            _db.Payments.Add(payment);

            _db.Notifications.Add(new Notification
            {
                Title = $"New Order {orderNumber}",
                Message = $"{order.CustomerName} placed an order of ₹{grandTotal:N2} ({request.PaymentMethod}).",
                NotificationType = "Order",
                ReferenceType = "Order",
                ReferenceId = order.Id,
                TargetRole = "Admin"
            });

            // Clear cart
            _db.CartItems.RemoveRange(cart.Items);
            cart.CouponCode = null;

            await _db.SaveChangesAsync();
            await transaction.CommitAsync();

            await _emailService.SendEmailAsync(
                order.CustomerEmail,
                $"Order Received – {order.OrderNumber} | Samarth Enterprises",
                $"<p>Hello {order.CustomerName},</p><p>We have received your order <strong>{order.OrderNumber}</strong> totaling <strong>₹{order.GrandTotal:N2}</strong>.</p><p>Status: {order.OrderStatus} | Payment: {order.PaymentStatus}</p>"
            );

            return new CheckoutResponse(MapOrder(order), razorpayInit);
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }

    public async Task<OrderDto> VerifyRazorpayPaymentAsync(VerifyRazorpayPaymentRequest request)
    {
        var order = await _db.Orders
            .Include(o => o.Items)
            .Include(o => o.Payments)
            .FirstOrDefaultAsync(o => o.Id == request.OrderId)
            ?? throw new AppException("Order not found.", 404);

        if (!_razorpay.VerifySignature(request.RazorpayOrderId, request.RazorpayPaymentId, request.RazorpaySignature))
        {
            var failedPayment = order.Payments.OrderByDescending(p => p.CreatedAt).FirstOrDefault();
            if (failedPayment != null)
            {
                failedPayment.Status = PaymentStatus.Failed;
                failedPayment.RawResponse = "Signature verification failed or gateway secret not configured.";
            }
            order.PaymentStatus = PaymentStatus.Failed;
            await _db.SaveChangesAsync();
            throw new AppException("Payment verification failed. Online order cannot be marked paid without verified signature confirmation.", 400);
        }

        var payment = order.Payments.OrderByDescending(p => p.CreatedAt).FirstOrDefault();
        if (payment != null)
        {
            payment.RazorpayOrderId = request.RazorpayOrderId;
            payment.RazorpayPaymentId = request.RazorpayPaymentId;
            payment.RazorpaySignature = request.RazorpaySignature;
            payment.TransactionId = request.RazorpayPaymentId;
            payment.Status = PaymentStatus.Paid;
            payment.PaidAt = DateTime.UtcNow;
        }

        order.PaymentStatus = PaymentStatus.Paid;
        order.OrderStatus = OrderStatus.Confirmed;
        await _db.SaveChangesAsync();

        await _emailService.SendEmailAsync(
            order.CustomerEmail,
            $"Payment Confirmed – {order.OrderNumber} | Samarth Enterprises",
            $"<p>Hello {order.CustomerName},</p><p>Your payment of ₹{order.GrandTotal:N2} for order <strong>{order.OrderNumber}</strong> is confirmed.</p>"
        );

        return MapOrder(order);
    }

    public async Task<PagedResult<OrderDto>> GetOrdersAsync(Guid? userId, bool isAdmin, OrderStatus? status = null, string? search = null, int page = 1, int pageSize = 20)
    {
        var query = _db.Orders
            .Include(o => o.Items)
            .Include(o => o.Payments)
            .AsQueryable();

        if (!isAdmin)
        {
            if (!userId.HasValue) throw new AppException("Authentication required.", 401);
            var customer = await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId.Value);
            if (customer == null) return new PagedResult<OrderDto> { Page = page, PageSize = pageSize, TotalCount = 0 };
            query = query.Where(o => o.CustomerId == customer.Id);
        }

        if (status.HasValue) query = query.Where(o => o.OrderStatus == status.Value);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(o =>
                o.OrderNumber.ToLower().Contains(term) ||
                o.CustomerName.ToLower().Contains(term) ||
                o.CustomerEmail.ToLower().Contains(term) ||
                o.CustomerPhone.ToLower().Contains(term));
        }

        var total = await query.CountAsync();
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var items = await query
            .OrderByDescending(o => o.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedResult<OrderDto>
        {
            Items = items.Select(MapOrder).ToList(),
            Page = page,
            PageSize = pageSize,
            TotalCount = total
        };
    }

    public async Task<OrderDto> GetOrderByIdAsync(Guid orderId, Guid? userId, bool isAdmin)
    {
        var order = await _db.Orders
            .Include(o => o.Items)
            .Include(o => o.Payments)
            .FirstOrDefaultAsync(o => o.Id == orderId)
            ?? throw new AppException("Order not found.", 404);

        if (!isAdmin)
        {
            var customer = userId.HasValue ? await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId.Value) : null;
            if (customer == null || order.CustomerId != customer.Id)
                throw new AppException("You do not have access to this order.", 403);
        }

        return MapOrder(order);
    }

    public async Task<OrderDto> UpdateOrderStatusAsync(Guid orderId, Guid adminUserId, UpdateOrderStatusRequest request)
    {
        var order = await _db.Orders
            .Include(o => o.Items)
            .Include(o => o.Payments)
            .FirstOrDefaultAsync(o => o.Id == orderId)
            ?? throw new AppException("Order not found.", 404);

        var oldStatus = order.OrderStatus;
        order.OrderStatus = request.OrderStatus;
        if (request.PaymentStatus.HasValue)
        {
            order.PaymentStatus = request.PaymentStatus.Value;
            var latestPayment = order.Payments.OrderByDescending(p => p.CreatedAt).FirstOrDefault();
            if (latestPayment != null)
            {
                latestPayment.Status = request.PaymentStatus.Value;
                if (request.PaymentStatus.Value == PaymentStatus.Paid && latestPayment.PaidAt == null)
                    latestPayment.PaidAt = DateTime.UtcNow;
            }
        }
        if (!string.IsNullOrWhiteSpace(request.Notes)) order.Notes = request.Notes.Trim();

        if (oldStatus != OrderStatus.Cancelled && request.OrderStatus == OrderStatus.Cancelled)
        {
            await RestoreStockForCancelledOrderAsync(order, adminUserId, "Order cancelled by admin");
        }

        await _db.SaveChangesAsync();
        return MapOrder(order);
    }

    public async Task<OrderDto> CancelOrderAsync(Guid orderId, Guid userId, CancelOrderRequest request)
    {
        var customer = await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId)
            ?? throw new AppException("Customer profile not found.", 404);

        var order = await _db.Orders
            .Include(o => o.Items)
            .Include(o => o.Payments)
            .FirstOrDefaultAsync(o => o.Id == orderId && o.CustomerId == customer.Id)
            ?? throw new AppException("Order not found.", 404);

        if (order.OrderStatus is OrderStatus.Shipped or OrderStatus.Delivered or OrderStatus.Cancelled)
            throw new AppException($"Cannot cancel an order that is already {order.OrderStatus}.", 400);

        order.OrderStatus = OrderStatus.Cancelled;
        order.CancellationReason = request.Reason.Trim();
        await RestoreStockForCancelledOrderAsync(order, userId, $"Cancelled by customer: {request.Reason}");

        await _db.SaveChangesAsync();
        return MapOrder(order);
    }

    public Task<PincodeCheckResponse> CheckPincodeAsync(string pincode)
    {
        var clean = pincode.Trim();
        if (clean.Length != 6 || !clean.All(char.IsDigit))
            throw new AppException("Please enter a valid 6-digit pincode.", 400);

        // Mumbai / Navi Mumbai / Thane fast service zone (400xxx, 401xxx, 410xxx, 421xxx)
        var isCoreZone = clean.StartsWith("400") || clean.StartsWith("401") || clean.StartsWith("410") || clean.StartsWith("421");
        var region = isCoreZone ? "Mumbai, Navi Mumbai & Thane Priority Zone" : "Standard Pan-India Courier Network";
        var eta = isCoreZone ? "1-2 Business Days" : "4-7 Business Days";

        return Task.FromResult(new PincodeCheckResponse(clean, true, region, eta, isCoreZone));
    }

    public async Task<List<CouponDto>> GetCouponsAsync(bool activeOnly = false)
    {
        var query = _db.Coupons.AsQueryable();
        if (activeOnly) query = query.Where(c => c.IsActive);

        return await query
            .OrderByDescending(c => c.CreatedAt)
            .Select(c => new CouponDto(c.Id, c.Code, c.Description, c.DiscountType, c.DiscountValue, c.MinimumOrderAmount, c.MaxDiscountAmount, c.UsageLimit, c.UsedCount, c.ExpiresAt, c.IsActive))
            .ToListAsync();
    }

    public async Task<CouponDto> SaveCouponAsync(Guid? id, SaveCouponRequest request)
    {
        var code = request.Code.Trim().ToUpperInvariant();
        Coupon coupon;

        if (id.HasValue)
        {
            coupon = await _db.Coupons.FirstOrDefaultAsync(c => c.Id == id.Value)
                ?? throw new AppException("Coupon not found.", 404);
        }
        else
        {
            coupon = new Coupon();
            _db.Coupons.Add(coupon);
        }

        if (await _db.Coupons.AnyAsync(c => c.Code == code && c.Id != coupon.Id))
            throw new AppException($"Coupon code '{code}' already exists.", 409);

        coupon.Code = code;
        coupon.Description = request.Description.Trim();
        coupon.DiscountType = request.DiscountType;
        coupon.DiscountValue = request.DiscountValue;
        coupon.MinimumOrderAmount = request.MinimumOrderAmount;
        coupon.MaxDiscountAmount = request.MaxDiscountAmount;
        coupon.UsageLimit = request.UsageLimit;
        coupon.ExpiresAt = request.ExpiresAt;
        coupon.IsActive = request.IsActive;

        await _db.SaveChangesAsync();
        return new CouponDto(coupon.Id, coupon.Code, coupon.Description, coupon.DiscountType, coupon.DiscountValue, coupon.MinimumOrderAmount, coupon.MaxDiscountAmount, coupon.UsageLimit, coupon.UsedCount, coupon.ExpiresAt, coupon.IsActive);
    }

    public async Task DeleteCouponAsync(Guid id)
    {
        var coupon = await _db.Coupons.FirstOrDefaultAsync(c => c.Id == id)
            ?? throw new AppException("Coupon not found.", 404);
        coupon.IsDeleted = true;
        await _db.SaveChangesAsync();
    }

    private async Task RestoreStockForCancelledOrderAsync(Order order, Guid userId, string reason)
    {
        foreach (var item in order.Items)
        {
            var inv = await _db.Inventories.FirstOrDefaultAsync(i => i.ProductId == item.ProductId);
            if (inv != null)
            {
                var prev = inv.StockQuantity;
                inv.StockQuantity += item.Quantity;
                inv.UpdatedAt = DateTime.UtcNow;
                _db.InventoryTransactions.Add(new InventoryTransaction
                {
                    InventoryId = inv.Id,
                    ProductId = item.ProductId,
                    TransactionType = InventoryTransactionType.Return,
                    QuantityChange = item.Quantity,
                    PreviousQuantity = prev,
                    NewQuantity = inv.StockQuantity,
                    ReferenceNumber = order.OrderNumber,
                    Notes = reason,
                    PerformedByUserId = userId
                });
            }
        }
    }

    private async Task<(bool codEnabled, decimal taxPct, decimal defaultShip, decimal freeThreshold)> GetCheckoutSettingsAsync()
    {
        var content = await _db.WebsiteContents.FirstOrDefaultAsync(w => w.SectionKey == "site_settings");
        if (content != null && !string.IsNullOrWhiteSpace(content.MetadataJson))
        {
            try
            {
                using var doc = JsonDocument.Parse(content.MetadataJson);
                var root = doc.RootElement;
                bool cod = !root.TryGetProperty("codEnabled", out var c) || c.GetBoolean();
                decimal tax = root.TryGetProperty("taxPercentage", out var t) ? t.GetDecimal() : 18m;
                decimal ship = root.TryGetProperty("defaultShippingCharge", out var s) ? s.GetDecimal() : 250m;
                decimal free = root.TryGetProperty("freeShippingThreshold", out var f) ? f.GetDecimal() : 5000m;
                return (cod, tax, ship, free);
            }
            catch { }
        }
        return (true, 18m, 250m, 5000m);
    }

    private static OrderDto MapOrder(Order o) => new(
        o.Id, o.OrderNumber, o.CustomerId, o.CustomerName, o.CustomerEmail, o.CustomerPhone,
        o.ShippingAddress, o.City, o.State, o.Pincode,
        o.Subtotal, o.DiscountAmount, o.TaxAmount, o.ShippingCharge, o.GrandTotal,
        o.CouponCode, o.PaymentMethod, o.PaymentStatus, o.OrderStatus, o.CancellationReason, o.Notes, o.CreatedAt,
        o.Items.Select(i => new OrderItemDto(i.Id, i.ProductId, i.ProductName, i.ProductSku, i.ProductImageUrl, i.Quantity, i.UnitPrice, i.TotalPrice)).ToList(),
        o.Payments.Select(p => new PaymentDto(p.Id, p.PaymentMethod, p.TransactionId, p.RazorpayOrderId, p.RazorpayPaymentId, p.Amount, p.Currency, p.Status, p.PaidAt, p.CreatedAt)).ToList()
    );
}
