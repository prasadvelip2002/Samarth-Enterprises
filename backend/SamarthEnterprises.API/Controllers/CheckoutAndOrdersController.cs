using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SamarthEnterprises.Application.Common;
using SamarthEnterprises.Application.DTOs;
using SamarthEnterprises.Application.Interfaces;
using SamarthEnterprises.Domain.Enums;

namespace SamarthEnterprises.API.Controllers;

[Route("api/checkout")]
public class CheckoutController : BaseApiController
{
    private readonly IOrderService _orders;
    private readonly IValidator<CheckoutRequest> _validator;

    public CheckoutController(IOrderService orders, IValidator<CheckoutRequest> validator)
    {
        _orders = orders;
        _validator = validator;
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<CheckoutResponse>>> PlaceOrder([FromBody] CheckoutRequest request)
    {
        await _validator.ValidateAndThrowAsync(request);
        return OkResponse(await _orders.PlaceOrderAsync(CurrentUserId, request), "Order placed successfully.");
    }

    [HttpGet("pincode/{pincode}")]
    public async Task<ActionResult<ApiResponse<PincodeCheckResponse>>> CheckPincode(string pincode)
        => OkResponse(await _orders.CheckPincodeAsync(pincode));
}

[Route("api/payments")]
public class PaymentsController : BaseApiController
{
    private readonly IOrderService _orders;
    public PaymentsController(IOrderService orders) => _orders = orders;

    [HttpPost("razorpay/verify")]
    public async Task<ActionResult<ApiResponse<OrderDto>>> VerifyRazorpay([FromBody] VerifyRazorpayPaymentRequest request)
        => OkResponse(await _orders.VerifyRazorpayPaymentAsync(request), "Payment verified and order confirmed.");
}

[Authorize]
[Route("api/orders")]
public class OrdersController : BaseApiController
{
    private readonly IOrderService _orders;
    public OrdersController(IOrderService orders) => _orders = orders;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<OrderDto>>>> GetOrders(
        [FromQuery] OrderStatus? status,
        [FromQuery] string? search,
        [FromQuery] bool adminView = false,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var isAdmin = adminView && (User.IsInRole("SuperAdmin") || User.IsInRole("Admin") || User.IsInRole("SalesManager"));
        return OkResponse(await _orders.GetOrdersAsync(CurrentUserId, isAdmin, status, search, page, pageSize));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<OrderDto>>> GetById(Guid id, [FromQuery] bool adminView = false)
    {
        var isAdmin = adminView && (User.IsInRole("SuperAdmin") || User.IsInRole("Admin") || User.IsInRole("SalesManager"));
        return OkResponse(await _orders.GetOrderByIdAsync(id, CurrentUserId, isAdmin));
    }

    [Authorize(Roles = "SuperAdmin,Admin,SalesManager")]
    [HttpPut("{id:guid}/status")]
    public async Task<ActionResult<ApiResponse<OrderDto>>> UpdateStatus(Guid id, [FromBody] UpdateOrderStatusRequest request)
        => OkResponse(await _orders.UpdateOrderStatusAsync(id, CurrentUserId!.Value, request), "Order status updated.");

    [HttpPost("{id:guid}/cancel")]
    public async Task<ActionResult<ApiResponse<OrderDto>>> CancelOrder(Guid id, [FromBody] CancelOrderRequest request)
        => OkResponse(await _orders.CancelOrderAsync(id, CurrentUserId!.Value, request), "Order cancelled.");
}

[Route("api/coupons")]
public class CouponsController : BaseApiController
{
    private readonly IOrderService _orders;
    public CouponsController(IOrderService orders) => _orders = orders;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<CouponDto>>>> GetCoupons([FromQuery] bool activeOnly = true)
        => OkResponse(await _orders.GetCouponsAsync(activeOnly && !IsStaffOrAdmin));

    [Authorize(Roles = "SuperAdmin,Admin,SalesManager")]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<CouponDto>>> Create([FromBody] SaveCouponRequest request)
        => OkResponse(await _orders.SaveCouponAsync(null, request), "Coupon created.");

    [Authorize(Roles = "SuperAdmin,Admin,SalesManager")]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<CouponDto>>> Update(Guid id, [FromBody] SaveCouponRequest request)
        => OkResponse(await _orders.SaveCouponAsync(id, request), "Coupon updated.");

    [Authorize(Roles = "SuperAdmin,Admin,SalesManager")]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> Delete(Guid id)
    {
        await _orders.DeleteCouponAsync(id);
        return OkResponse("Coupon deleted.");
    }
}
