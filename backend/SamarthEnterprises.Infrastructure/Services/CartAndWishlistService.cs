using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using SamarthEnterprises.Application.Common;
using SamarthEnterprises.Application.DTOs;
using SamarthEnterprises.Application.Interfaces;
using SamarthEnterprises.Domain.Entities;
using SamarthEnterprises.Domain.Enums;
using SamarthEnterprises.Infrastructure.Data;

namespace SamarthEnterprises.Infrastructure.Services;

public class CartService : ICartService
{
    private readonly AppDbContext _db;

    public CartService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<CartDto> GetCartAsync(Guid? userId, string? guestToken)
    {
        var cart = await ResolveOrCreateCartAsync(userId, guestToken);
        return await BuildCartDtoAsync(cart);
    }

    public async Task<CartDto> AddItemAsync(Guid? userId, AddToCartRequest request)
    {
        if (request.Quantity <= 0) throw new AppException("Quantity must be at least 1.", 400);

        var product = await _db.Products
            .Include(p => p.Inventory)
            .FirstOrDefaultAsync(p => p.Id == request.ProductId && p.IsActive)
            ?? throw new AppException("Product not found.", 404);

        var available = product.Inventory != null ? Math.Max(0, product.Inventory.StockQuantity - product.Inventory.ReservedQuantity) : 0;
        if (available <= 0) throw new AppException($"{product.Name} is currently out of stock.", 400);

        var cart = await ResolveOrCreateCartAsync(userId, request.GuestToken);
        var existingItem = cart.Items.FirstOrDefault(i => i.ProductId == request.ProductId);

        if (existingItem != null)
        {
            var newQty = Math.Min(available, existingItem.Quantity + request.Quantity);
            existingItem.Quantity = newQty;
            existingItem.UnitPrice = product.Price;
            existingItem.UpdatedAt = DateTime.UtcNow;
        }
        else
        {
            var qty = Math.Min(available, request.Quantity);
            _db.CartItems.Add(new CartItem
            {
                CartId = cart.Id,
                ProductId = product.Id,
                Quantity = qty,
                UnitPrice = product.Price
            });
        }

        cart.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        cart = await ReloadCartAsync(cart.Id);
        return await BuildCartDtoAsync(cart);
    }

    public async Task<CartDto> UpdateItemQuantityAsync(Guid? userId, Guid cartItemId, UpdateCartItemRequest request)
    {
        var cart = await ResolveOrCreateCartAsync(userId, request.GuestToken);
        var item = cart.Items.FirstOrDefault(i => i.Id == cartItemId)
            ?? throw new AppException("Cart item not found.", 404);

        if (request.Quantity <= 0)
        {
            _db.CartItems.Remove(item);
        }
        else
        {
            var product = await _db.Products.Include(p => p.Inventory).FirstOrDefaultAsync(p => p.Id == item.ProductId);
            var available = product?.Inventory != null ? Math.Max(0, product.Inventory.StockQuantity - product.Inventory.ReservedQuantity) : 0;
            if (available > 0 && request.Quantity > available)
            {
                throw new AppException($"Only {available} units available in stock.", 400);
            }
            item.Quantity = request.Quantity;
            item.UnitPrice = product?.Price ?? item.UnitPrice;
            item.UpdatedAt = DateTime.UtcNow;
        }

        cart.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        cart = await ReloadCartAsync(cart.Id);
        return await BuildCartDtoAsync(cart);
    }

    public async Task<CartDto> RemoveItemAsync(Guid? userId, Guid cartItemId, string? guestToken)
    {
        var cart = await ResolveOrCreateCartAsync(userId, guestToken);
        var item = cart.Items.FirstOrDefault(i => i.Id == cartItemId);
        if (item != null)
        {
            _db.CartItems.Remove(item);
            cart.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
        }
        cart = await ReloadCartAsync(cart.Id);
        return await BuildCartDtoAsync(cart);
    }

    public async Task<CartDto> ApplyCouponAsync(Guid? userId, ApplyCouponRequest request)
    {
        var cart = await ResolveOrCreateCartAsync(userId, request.GuestToken);
        if (string.IsNullOrWhiteSpace(request.CouponCode))
        {
            cart.CouponCode = null;
        }
        else
        {
            var code = request.CouponCode.Trim().ToUpperInvariant();
            var coupon = await _db.Coupons.FirstOrDefaultAsync(c => c.Code == code && c.IsActive)
                ?? throw new AppException("Invalid or inactive coupon code.", 400);

            if (coupon.ExpiresAt.HasValue && coupon.ExpiresAt.Value < DateTime.UtcNow)
                throw new AppException("This coupon has expired.", 400);

            if (coupon.UsedCount >= coupon.UsageLimit)
                throw new AppException("This coupon usage limit has been reached.", 400);

            var subtotal = cart.Items.Sum(i => i.UnitPrice * i.Quantity);
            if (subtotal < coupon.MinimumOrderAmount)
                throw new AppException($"Minimum order amount of ₹{coupon.MinimumOrderAmount:N0} required for this coupon.", 400);

            cart.CouponCode = code;
        }

        cart.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        cart = await ReloadCartAsync(cart.Id);
        return await BuildCartDtoAsync(cart);
    }

    public async Task<CartDto> MergeGuestCartAsync(Guid userId, string guestToken)
    {
        if (string.IsNullOrWhiteSpace(guestToken))
            return await GetCartAsync(userId, null);

        var customerCart = await ResolveOrCreateCartAsync(userId, null);
        var guestCart = await _db.Carts
            .Include(c => c.Items)
            .FirstOrDefaultAsync(c => c.GuestToken == guestToken);

        if (guestCart != null && guestCart.Id != customerCart.Id)
        {
            foreach (var gItem in guestCart.Items)
            {
                var existing = customerCart.Items.FirstOrDefault(i => i.ProductId == gItem.ProductId);
                if (existing != null)
                {
                    existing.Quantity += gItem.Quantity;
                    existing.UpdatedAt = DateTime.UtcNow;
                }
                else
                {
                    _db.CartItems.Add(new CartItem
                    {
                        CartId = customerCart.Id,
                        ProductId = gItem.ProductId,
                        Quantity = gItem.Quantity,
                        UnitPrice = gItem.UnitPrice
                    });
                }
            }
            if (string.IsNullOrWhiteSpace(customerCart.CouponCode) && !string.IsNullOrWhiteSpace(guestCart.CouponCode))
            {
                customerCart.CouponCode = guestCart.CouponCode;
            }
            _db.Carts.Remove(guestCart);
            await _db.SaveChangesAsync();
        }

        customerCart = await ReloadCartAsync(customerCart.Id);
        return await BuildCartDtoAsync(customerCart);
    }

    public async Task ClearCartAsync(Guid? userId, string? guestToken)
    {
        var cart = await ResolveOrCreateCartAsync(userId, guestToken);
        _db.CartItems.RemoveRange(cart.Items);
        cart.CouponCode = null;
        await _db.SaveChangesAsync();
    }

    private async Task<Cart> ResolveOrCreateCartAsync(Guid? userId, string? guestToken)
    {
        Cart? cart = null;
        if (userId.HasValue)
        {
            var customer = await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId.Value);
            if (customer == null)
            {
                customer = new Customer { UserId = userId.Value, IsActive = true };
                _db.Customers.Add(customer);
                await _db.SaveChangesAsync();
            }

            cart = await _db.Carts
                .Include(c => c.Items).ThenInclude(i => i.Product).ThenInclude(p => p.Images)
                .Include(c => c.Items).ThenInclude(i => i.Product).ThenInclude(p => p.Inventory)
                .FirstOrDefaultAsync(c => c.CustomerId == customer.Id);

            if (cart == null)
            {
                cart = new Cart { CustomerId = customer.Id };
                _db.Carts.Add(cart);
                await _db.SaveChangesAsync();
            }
            return cart;
        }

        var token = string.IsNullOrWhiteSpace(guestToken) ? Guid.NewGuid().ToString("N") : guestToken.Trim();
        cart = await _db.Carts
            .Include(c => c.Items).ThenInclude(i => i.Product).ThenInclude(p => p.Images)
            .Include(c => c.Items).ThenInclude(i => i.Product).ThenInclude(p => p.Inventory)
            .FirstOrDefaultAsync(c => c.GuestToken == token);

        if (cart == null)
        {
            cart = new Cart { GuestToken = token };
            _db.Carts.Add(cart);
            await _db.SaveChangesAsync();
        }
        return cart;
    }

    private async Task<Cart> ReloadCartAsync(Guid cartId)
    {
        return await _db.Carts
            .Include(c => c.Items).ThenInclude(i => i.Product).ThenInclude(p => p.Images)
            .Include(c => c.Items).ThenInclude(i => i.Product).ThenInclude(p => p.Inventory)
            .FirstAsync(c => c.Id == cartId);
    }

    public async Task<CartDto> BuildCartDtoAsync(Cart cart)
    {
        var items = cart.Items.Select(i =>
        {
            var img = i.Product.Images.OrderByDescending(im => im.IsPrimary).ThenBy(im => im.DisplayOrder).FirstOrDefault()?.ImageUrl;
            var stock = i.Product.Inventory != null ? Math.Max(0, i.Product.Inventory.StockQuantity - i.Product.Inventory.ReservedQuantity) : 0;
            return new CartItemDto(
                i.Id, i.ProductId, i.Product.Name, i.Product.Slug, i.Product.Sku, img,
                i.Product.Price, i.Product.OriginalPrice, i.Quantity, i.Product.Price * i.Quantity, stock
            );
        }).ToList();

        var subtotal = items.Sum(i => i.LineTotal);
        decimal discount = 0m;

        if (!string.IsNullOrWhiteSpace(cart.CouponCode) && subtotal > 0)
        {
            var coupon = await _db.Coupons.FirstOrDefaultAsync(c => c.Code == cart.CouponCode && c.IsActive);
            if (coupon != null && (!coupon.ExpiresAt.HasValue || coupon.ExpiresAt > DateTime.UtcNow) && subtotal >= coupon.MinimumOrderAmount)
            {
                discount = coupon.DiscountType == DiscountType.Percentage
                    ? Math.Round(subtotal * (coupon.DiscountValue / 100m), 2)
                    : coupon.DiscountValue;
                if (coupon.MaxDiscountAmount.HasValue && discount > coupon.MaxDiscountAmount.Value)
                    discount = coupon.MaxDiscountAmount.Value;
                discount = Math.Min(discount, subtotal);
            }
        }

        // Load shipping & tax settings from WebsiteContent("site_settings")
        var (taxPct, defaultShip, freeShipThreshold) = await GetPricingSettingsAsync();
        var taxable = Math.Max(0m, subtotal - discount);
        var tax = Math.Round(taxable * (taxPct / 100m), 2);
        var shipping = taxable <= 0m || taxable >= freeShipThreshold ? 0m : defaultShip;
        var grandTotal = taxable + tax + shipping;

        return new CartDto(cart.Id, cart.GuestToken, cart.CouponCode, subtotal, discount, tax, shipping, grandTotal, items.Sum(i => i.Quantity), items);
    }

    private async Task<(decimal taxPct, decimal defaultShip, decimal freeThreshold)> GetPricingSettingsAsync()
    {
        var content = await _db.WebsiteContents.FirstOrDefaultAsync(w => w.SectionKey == "site_settings");
        if (content != null && !string.IsNullOrWhiteSpace(content.MetadataJson))
        {
            try
            {
                using var doc = JsonDocument.Parse(content.MetadataJson);
                var root = doc.RootElement;
                decimal tax = root.TryGetProperty("taxPercentage", out var t) ? t.GetDecimal() : 18m;
                decimal ship = root.TryGetProperty("defaultShippingCharge", out var s) ? s.GetDecimal() : 250m;
                decimal free = root.TryGetProperty("freeShippingThreshold", out var f) ? f.GetDecimal() : 5000m;
                return (tax, ship, free);
            }
            catch { }
        }
        return (18m, 250m, 5000m);
    }
}

public class WishlistService : IWishlistService
{
    private readonly AppDbContext _db;

    public WishlistService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<WishlistItemDto>> GetWishlistAsync(Guid userId)
    {
        var wishlist = await GetOrCreateWishlistAsync(userId);
        return await _db.WishlistItems
            .Where(wi => wi.WishlistId == wishlist.Id)
            .Include(wi => wi.Product).ThenInclude(p => p.Brand)
            .Include(wi => wi.Product).ThenInclude(p => p.Images)
            .Include(wi => wi.Product).ThenInclude(p => p.Inventory)
            .OrderByDescending(wi => wi.CreatedAt)
            .Select(wi => new WishlistItemDto(
                wi.Id,
                wi.ProductId,
                wi.Product.Name,
                wi.Product.Slug,
                wi.Product.Brand.Name,
                wi.Product.Price,
                wi.Product.OriginalPrice,
                wi.Product.DiscountPercentage,
                wi.Product.Images.OrderByDescending(im => im.IsPrimary).ThenBy(im => im.DisplayOrder).Select(im => im.ImageUrl).FirstOrDefault(),
                wi.Product.Inventory != null && (wi.Product.Inventory.StockQuantity - wi.Product.Inventory.ReservedQuantity) > 0
            ))
            .ToListAsync();
    }

    public async Task<List<WishlistItemDto>> ToggleWishlistAsync(Guid userId, Guid productId)
    {
        var wishlist = await GetOrCreateWishlistAsync(userId);
        var existing = await _db.WishlistItems.FirstOrDefaultAsync(wi => wi.WishlistId == wishlist.Id && wi.ProductId == productId);

        if (existing != null)
        {
            _db.WishlistItems.Remove(existing);
        }
        else
        {
            if (!await _db.Products.AnyAsync(p => p.Id == productId && p.IsActive))
                throw new AppException("Product not found.", 404);

            _db.WishlistItems.Add(new WishlistItem { WishlistId = wishlist.Id, ProductId = productId });
        }

        await _db.SaveChangesAsync();
        return await GetWishlistAsync(userId);
    }

    private async Task<Wishlist> GetOrCreateWishlistAsync(Guid userId)
    {
        var customer = await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        if (customer == null)
        {
            customer = new Customer { UserId = userId, IsActive = true };
            _db.Customers.Add(customer);
            await _db.SaveChangesAsync();
        }

        var wishlist = await _db.Wishlists.FirstOrDefaultAsync(w => w.CustomerId == customer.Id);
        if (wishlist == null)
        {
            wishlist = new Wishlist { CustomerId = customer.Id };
            _db.Wishlists.Add(wishlist);
            await _db.SaveChangesAsync();
        }
        return wishlist;
    }
}
