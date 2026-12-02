using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SamarthEnterprises.Application.Common;
using SamarthEnterprises.Application.DTOs;
using SamarthEnterprises.Application.Interfaces;

namespace SamarthEnterprises.API.Controllers;

[Route("api/cart")]
public class CartController : BaseApiController
{
    private readonly ICartService _cart;
    public CartController(ICartService cart) => _cart = cart;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<CartDto>>> GetCart([FromQuery] string? guestToken)
        => OkResponse(await _cart.GetCartAsync(CurrentUserId, guestToken));

    [HttpPost("items")]
    public async Task<ActionResult<ApiResponse<CartDto>>> AddItem([FromBody] AddToCartRequest request)
        => OkResponse(await _cart.AddItemAsync(CurrentUserId, request), "Item added to cart.");

    [HttpPut("items/{cartItemId:guid}")]
    public async Task<ActionResult<ApiResponse<CartDto>>> UpdateItem(Guid cartItemId, [FromBody] UpdateCartItemRequest request)
        => OkResponse(await _cart.UpdateItemQuantityAsync(CurrentUserId, cartItemId, request), "Cart updated.");

    [HttpDelete("items/{cartItemId:guid}")]
    public async Task<ActionResult<ApiResponse<CartDto>>> RemoveItem(Guid cartItemId, [FromQuery] string? guestToken)
        => OkResponse(await _cart.RemoveItemAsync(CurrentUserId, cartItemId, guestToken), "Item removed.");

    [HttpPost("coupon")]
    public async Task<ActionResult<ApiResponse<CartDto>>> ApplyCoupon([FromBody] ApplyCouponRequest request)
        => OkResponse(await _cart.ApplyCouponAsync(CurrentUserId, request), "Coupon updated.");

    [Authorize]
    [HttpPost("merge")]
    public async Task<ActionResult<ApiResponse<CartDto>>> MergeCart([FromBody] MergeCartRequest request)
        => OkResponse(await _cart.MergeGuestCartAsync(CurrentUserId!.Value, request.GuestToken), "Cart merged.");
}

[Authorize]
[Route("api/wishlist")]
public class WishlistController : BaseApiController
{
    private readonly IWishlistService _wishlist;
    public WishlistController(IWishlistService wishlist) => _wishlist = wishlist;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<WishlistItemDto>>>> Get()
        => OkResponse(await _wishlist.GetWishlistAsync(CurrentUserId!.Value));

    [HttpPost("toggle/{productId:guid}")]
    public async Task<ActionResult<ApiResponse<List<WishlistItemDto>>>> Toggle(Guid productId)
        => OkResponse(await _wishlist.ToggleWishlistAsync(CurrentUserId!.Value, productId), "Wishlist updated.");
}
