using Microsoft.EntityFrameworkCore;
using SamarthEnterprises.Application.Common;
using SamarthEnterprises.Application.DTOs;
using SamarthEnterprises.Application.Interfaces;
using SamarthEnterprises.Domain.Entities;
using SamarthEnterprises.Infrastructure.Data;
using SamarthEnterprises.Infrastructure.Helpers;

namespace SamarthEnterprises.Infrastructure.Services;

public class CatalogService : ICatalogService
{
    private readonly AppDbContext _db;

    public CatalogService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<CategoryDto>> GetCategoriesAsync(bool includeInactive = false)
    {
        var query = _db.Categories.AsQueryable();
        if (!includeInactive) query = query.Where(c => c.IsActive);

        return await query
            .OrderBy(c => c.DisplayOrder)
            .ThenBy(c => c.Name)
            .Select(c => new CategoryDto(
                c.Id,
                c.Name,
                c.Slug,
                c.Description,
                c.ImageUrl,
                c.ParentCategoryId,
                c.DisplayOrder,
                c.IsActive,
                c.ShowOnHomepage,
                c.Products.Count(p => !p.IsDeleted && p.IsActive)
            ))
            .ToListAsync();
    }

    public async Task<CategoryDto> SaveCategoryAsync(Guid? id, SaveCategoryRequest request)
    {
        var slug = string.IsNullOrWhiteSpace(request.Slug) ? SlugHelper.GenerateSlug(request.Name) : SlugHelper.GenerateSlug(request.Slug);
        Category category;

        if (id.HasValue)
        {
            category = await _db.Categories.FirstOrDefaultAsync(c => c.Id == id.Value)
                ?? throw new AppException("Category not found.", 404);
        }
        else
        {
            category = new Category();
            _db.Categories.Add(category);
        }

        if (await _db.Categories.AnyAsync(c => c.Slug == slug && c.Id != category.Id))
        {
            slug = $"{slug}-{Guid.NewGuid().ToString("N")[..4]}";
        }

        category.Name = request.Name.Trim();
        category.Slug = slug;
        category.Description = request.Description.Trim();
        category.ImageUrl = request.ImageUrl?.Trim();
        category.ParentCategoryId = request.ParentCategoryId;
        category.DisplayOrder = request.DisplayOrder;
        category.IsActive = request.IsActive;
        category.ShowOnHomepage = request.ShowOnHomepage;

        await _db.SaveChangesAsync();

        var count = await _db.Products.CountAsync(p => p.CategoryId == category.Id && p.IsActive);
        return new CategoryDto(category.Id, category.Name, category.Slug, category.Description, category.ImageUrl, category.ParentCategoryId, category.DisplayOrder, category.IsActive, category.ShowOnHomepage, count);
    }

    public async Task DeleteCategoryAsync(Guid id)
    {
        var category = await _db.Categories.FirstOrDefaultAsync(c => c.Id == id)
            ?? throw new AppException("Category not found.", 404);
        if (await _db.Products.AnyAsync(p => p.CategoryId == id))
        {
            throw new AppException("Cannot delete category with existing products.", 400);
        }
        category.IsDeleted = true;
        await _db.SaveChangesAsync();
    }

    public async Task<List<BrandDto>> GetBrandsAsync(bool includeInactive = false)
    {
        var query = _db.Brands.AsQueryable();
        if (!includeInactive) query = query.Where(b => b.IsActive);

        return await query
            .OrderBy(b => b.DisplayOrder)
            .ThenBy(b => b.Name)
            .Select(b => new BrandDto(
                b.Id,
                b.Name,
                b.Slug,
                b.Description,
                b.LogoUrl,
                b.WebsiteUrl,
                b.DisplayOrder,
                b.IsActive,
                b.Products.Count(p => !p.IsDeleted && p.IsActive)
            ))
            .ToListAsync();
    }

    public async Task<BrandDto> SaveBrandAsync(Guid? id, SaveBrandRequest request)
    {
        var slug = string.IsNullOrWhiteSpace(request.Slug) ? SlugHelper.GenerateSlug(request.Name) : SlugHelper.GenerateSlug(request.Slug);
        Brand brand;

        if (id.HasValue)
        {
            brand = await _db.Brands.FirstOrDefaultAsync(b => b.Id == id.Value)
                ?? throw new AppException("Brand not found.", 404);
        }
        else
        {
            brand = new Brand();
            _db.Brands.Add(brand);
        }

        if (await _db.Brands.AnyAsync(b => b.Slug == slug && b.Id != brand.Id))
        {
            slug = $"{slug}-{Guid.NewGuid().ToString("N")[..4]}";
        }

        brand.Name = request.Name.Trim();
        brand.Slug = slug;
        brand.Description = request.Description.Trim();
        brand.LogoUrl = request.LogoUrl?.Trim();
        brand.WebsiteUrl = request.WebsiteUrl?.Trim();
        brand.DisplayOrder = request.DisplayOrder;
        brand.IsActive = request.IsActive;

        await _db.SaveChangesAsync();
        var count = await _db.Products.CountAsync(p => p.BrandId == brand.Id && p.IsActive);
        return new BrandDto(brand.Id, brand.Name, brand.Slug, brand.Description, brand.LogoUrl, brand.WebsiteUrl, brand.DisplayOrder, brand.IsActive, count);
    }

    public async Task DeleteBrandAsync(Guid id)
    {
        var brand = await _db.Brands.FirstOrDefaultAsync(b => b.Id == id)
            ?? throw new AppException("Brand not found.", 404);
        if (await _db.Products.AnyAsync(p => p.BrandId == id))
        {
            throw new AppException("Cannot delete brand with existing products.", 400);
        }
        brand.IsDeleted = true;
        await _db.SaveChangesAsync();
    }

    public async Task<PagedResult<ProductSummaryDto>> GetProductsAsync(ProductQueryParams q)
    {
        var query = _db.Products
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .Include(p => p.Images)
            .Include(p => p.Inventory)
            .Include(p => p.Reviews)
            .AsQueryable();

        if (!q.IncludeInactive)
        {
            query = query.Where(p => p.IsActive);
        }

        if (!string.IsNullOrWhiteSpace(q.Search))
        {
            var term = q.Search.Trim().ToLower();
            query = query.Where(p =>
                p.Name.ToLower().Contains(term) ||
                p.ShortDescription.ToLower().Contains(term) ||
                p.Sku.ToLower().Contains(term) ||
                p.Brand.Name.ToLower().Contains(term) ||
                p.Category.Name.ToLower().Contains(term));
        }

        if (!string.IsNullOrWhiteSpace(q.CategorySlug))
        {
            var catSlug = q.CategorySlug.Trim().ToLower();
            query = query.Where(p => p.Category.Slug.ToLower() == catSlug);
        }

        if (!string.IsNullOrWhiteSpace(q.BrandSlug))
        {
            var brandSlug = q.BrandSlug.Trim().ToLower();
            query = query.Where(p => p.Brand.Slug.ToLower() == brandSlug);
        }

        if (q.ProductType.HasValue)
        {
            query = query.Where(p => p.ProductType == q.ProductType.Value);
        }

        if (q.MinPrice.HasValue)
        {
            query = query.Where(p => p.Price >= q.MinPrice.Value);
        }

        if (q.MaxPrice.HasValue)
        {
            query = query.Where(p => p.Price <= q.MaxPrice.Value);
        }

        if (q.InStock == true)
        {
            query = query.Where(p => p.Inventory != null && (p.Inventory.StockQuantity - p.Inventory.ReservedQuantity) > 0);
        }
        else if (q.InStock == false)
        {
            query = query.Where(p => p.Inventory == null || (p.Inventory.StockQuantity - p.Inventory.ReservedQuantity) <= 0);
        }

        if (q.Featured.HasValue)
        {
            query = query.Where(p => p.IsFeatured == q.Featured.Value);
        }

        query = (q.SortBy?.ToLowerInvariant()) switch
        {
            "price_asc" => query.OrderBy(p => p.Price),
            "price_desc" => query.OrderByDescending(p => p.Price),
            "popularity" => query.OrderByDescending(p => p.IsPopular).ThenByDescending(p => p.SalesCount).ThenByDescending(p => p.CreatedAt),
            _ => query.OrderByDescending(p => p.IsFeatured).ThenByDescending(p => p.CreatedAt)
        };

        var totalCount = await query.CountAsync();
        var page = Math.Max(1, q.Page);
        var pageSize = Math.Clamp(q.PageSize, 1, 100);

        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedResult<ProductSummaryDto>
        {
            Items = items.Select(MapSummary).ToList(),
            Page = page,
            PageSize = pageSize,
            TotalCount = totalCount
        };
    }

    public async Task<ProductDetailDto> GetProductBySlugOrIdAsync(string slugOrId, bool includeInactive = false)
    {
        var query = _db.Products
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .Include(p => p.Images.OrderBy(i => i.DisplayOrder))
            .Include(p => p.Specifications.OrderBy(s => s.DisplayOrder))
            .Include(p => p.Inventory)
            .Include(p => p.Reviews.Where(r => r.IsApproved && !r.IsDeleted).OrderByDescending(r => r.CreatedAt))
            .AsQueryable();

        if (!includeInactive) query = query.Where(p => p.IsActive);

        Product? product;
        if (Guid.TryParse(slugOrId, out var id))
        {
            product = await query.FirstOrDefaultAsync(p => p.Id == id);
        }
        else
        {
            var slug = slugOrId.Trim().ToLowerInvariant();
            product = await query.FirstOrDefaultAsync(p => p.Slug.ToLower() == slug);
        }

        if (product == null) throw new AppException("Product not found.", 404);
        return MapDetail(product);
    }

    public async Task<List<ProductSummaryDto>> GetRelatedProductsAsync(Guid productId, int count = 4)
    {
        var product = await _db.Products.FirstOrDefaultAsync(p => p.Id == productId);
        if (product == null) return new List<ProductSummaryDto>();

        var related = await _db.Products
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .Include(p => p.Images)
            .Include(p => p.Inventory)
            .Include(p => p.Reviews)
            .Where(p => p.IsActive && p.Id != productId && (p.CategoryId == product.CategoryId || p.ProductType == product.ProductType))
            .OrderByDescending(p => p.CategoryId == product.CategoryId)
            .ThenByDescending(p => p.IsFeatured)
            .Take(count)
            .ToListAsync();

        return related.Select(MapSummary).ToList();
    }

    public async Task<ProductDetailDto> SaveProductAsync(Guid? id, SaveProductRequest request)
    {
        var slug = string.IsNullOrWhiteSpace(request.Slug) ? SlugHelper.GenerateSlug(request.Name) : SlugHelper.GenerateSlug(request.Slug);
        Product product;

        if (id.HasValue)
        {
            product = await _db.Products
                .Include(p => p.Images)
                .Include(p => p.Specifications)
                .Include(p => p.Inventory)
                .FirstOrDefaultAsync(p => p.Id == id.Value)
                ?? throw new AppException("Product not found.", 404);

            _db.ProductImages.RemoveRange(product.Images);
            _db.ProductSpecifications.RemoveRange(product.Specifications);
        }
        else
        {
            product = new Product();
            _db.Products.Add(product);
        }

        if (await _db.Products.AnyAsync(p => p.Slug == slug && p.Id != product.Id))
        {
            slug = $"{slug}-{Guid.NewGuid().ToString("N")[..4]}";
        }
        if (await _db.Products.AnyAsync(p => p.Sku == request.Sku.Trim() && p.Id != product.Id))
        {
            throw new AppException($"SKU '{request.Sku}' is already in use.", 409);
        }

        product.Name = request.Name.Trim();
        product.Slug = slug;
        product.Sku = request.Sku.Trim().ToUpperInvariant();
        product.ShortDescription = request.ShortDescription.Trim();
        product.Description = request.Description.Trim();
        product.Features = request.Features.Trim();
        product.Price = request.Price;
        product.OriginalPrice = request.OriginalPrice;
        product.DiscountPercentage = request.DiscountPercentage;
        product.ProductType = request.ProductType;
        product.CategoryId = request.CategoryId;
        product.BrandId = request.BrandId;
        product.IsActive = request.IsActive;
        product.IsFeatured = request.IsFeatured;
        product.IsPopular = request.IsPopular;
        product.IsDemoSample = request.IsDemoSample;
        product.MetaTitle = request.MetaTitle?.Trim();
        product.MetaDescription = request.MetaDescription?.Trim();
        product.MetaKeywords = request.MetaKeywords?.Trim();

        foreach (var img in request.Images)
        {
            _db.ProductImages.Add(new ProductImage
            {
                ProductId = product.Id,
                ImageUrl = img.ImageUrl.Trim(),
                AltText = img.AltText?.Trim(),
                IsPrimary = img.IsPrimary,
                DisplayOrder = img.DisplayOrder
            });
        }

        foreach (var spec in request.Specifications)
        {
            if (string.IsNullOrWhiteSpace(spec.SpecKey) || string.IsNullOrWhiteSpace(spec.SpecValue)) continue;
            _db.ProductSpecifications.Add(new ProductSpecification
            {
                ProductId = product.Id,
                SpecKey = spec.SpecKey.Trim(),
                SpecValue = spec.SpecValue.Trim(),
                DisplayOrder = spec.DisplayOrder
            });
        }

        if (product.Inventory == null)
        {
            var inv = new Inventory
            {
                ProductId = product.Id,
                StockQuantity = Math.Max(0, request.StockQuantity),
                LowStockThreshold = Math.Max(0, request.LowStockThreshold),
                WarehouseLocation = string.IsNullOrWhiteSpace(request.WarehouseLocation) ? "Mumbai Hub" : request.WarehouseLocation.Trim(),
                UpdatedAt = DateTime.UtcNow
            };
            _db.Inventories.Add(inv);
            _db.InventoryTransactions.Add(new InventoryTransaction
            {
                InventoryId = inv.Id,
                ProductId = product.Id,
                TransactionType = Domain.Enums.InventoryTransactionType.Restock,
                QuantityChange = inv.StockQuantity,
                PreviousQuantity = 0,
                NewQuantity = inv.StockQuantity,
                Notes = "Initial product stock"
            });
        }
        else
        {
            if (product.Inventory.StockQuantity != request.StockQuantity)
            {
                var prev = product.Inventory.StockQuantity;
                var delta = request.StockQuantity - prev;
                product.Inventory.StockQuantity = Math.Max(0, request.StockQuantity);
                _db.InventoryTransactions.Add(new InventoryTransaction
                {
                    InventoryId = product.Inventory.Id,
                    ProductId = product.Id,
                    TransactionType = Domain.Enums.InventoryTransactionType.Adjustment,
                    QuantityChange = delta,
                    PreviousQuantity = prev,
                    NewQuantity = product.Inventory.StockQuantity,
                    Notes = "Stock updated from product editor"
                });
            }
            product.Inventory.LowStockThreshold = Math.Max(0, request.LowStockThreshold);
            if (!string.IsNullOrWhiteSpace(request.WarehouseLocation))
                product.Inventory.WarehouseLocation = request.WarehouseLocation.Trim();
            product.Inventory.UpdatedAt = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync();
        return await GetProductBySlugOrIdAsync(product.Id.ToString(), includeInactive: true);
    }

    public async Task DeleteProductAsync(Guid id)
    {
        var product = await _db.Products.FirstOrDefaultAsync(p => p.Id == id)
            ?? throw new AppException("Product not found.", 404);
        product.IsDeleted = true;
        product.IsActive = false;
        await _db.SaveChangesAsync();
    }

    public async Task<ReviewDto> AddReviewAsync(Guid productId, Guid? userId, CreateReviewRequest request)
    {
        var product = await _db.Products.FirstOrDefaultAsync(p => p.Id == productId && p.IsActive)
            ?? throw new AppException("Product not found.", 404);

        if (request.Rating < 1 || request.Rating > 5)
            throw new AppException("Rating must be between 1 and 5.", 400);

        Customer? customer = null;
        string reviewerName = request.ReviewerName?.Trim() ?? "Customer";
        bool verifiedPurchase = false;

        if (userId.HasValue)
        {
            customer = await _db.Customers.Include(c => c.User).FirstOrDefaultAsync(c => c.UserId == userId.Value);
            if (customer != null)
            {
                reviewerName = customer.User.FullName;
                verifiedPurchase = await _db.Orders.AnyAsync(o =>
                    o.CustomerId == customer.Id &&
                    o.OrderStatus == Domain.Enums.OrderStatus.Delivered &&
                    o.Items.Any(i => i.ProductId == productId));
            }
        }

        var review = new Review
        {
            ProductId = productId,
            CustomerId = customer?.Id,
            ReviewerName = reviewerName,
            Rating = request.Rating,
            Title = request.Title.Trim(),
            Comment = request.Comment.Trim(),
            IsVerifiedPurchase = verifiedPurchase,
            IsApproved = true
        };

        _db.Reviews.Add(review);
        await _db.SaveChangesAsync();

        return new ReviewDto(review.Id, review.ProductId, product.Name, review.ReviewerName, review.Rating, review.Title, review.Comment, review.IsVerifiedPurchase, review.IsApproved, review.CreatedAt);
    }

    public async Task<List<ReviewDto>> GetAllReviewsAsync()
    {
        return await _db.Reviews
            .Include(r => r.Product)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new ReviewDto(r.Id, r.ProductId, r.Product.Name, r.ReviewerName, r.Rating, r.Title, r.Comment, r.IsVerifiedPurchase, r.IsApproved, r.CreatedAt))
            .ToListAsync();
    }

    public async Task ToggleReviewApprovalAsync(Guid reviewId, bool isApproved)
    {
        var review = await _db.Reviews.FirstOrDefaultAsync(r => r.Id == reviewId)
            ?? throw new AppException("Review not found.", 404);
        review.IsApproved = isApproved;
        await _db.SaveChangesAsync();
    }

    private static ProductSummaryDto MapSummary(Product p)
    {
        var approvedReviews = p.Reviews.Where(r => r.IsApproved && !r.IsDeleted).ToList();
        double? avgRating = approvedReviews.Count > 0 ? Math.Round(approvedReviews.Average(r => r.Rating), 1) : null;
        var availableStock = p.Inventory != null ? Math.Max(0, p.Inventory.StockQuantity - p.Inventory.ReservedQuantity) : 0;
        var primaryImage = p.Images.OrderByDescending(i => i.IsPrimary).ThenBy(i => i.DisplayOrder).FirstOrDefault()?.ImageUrl;

        return new ProductSummaryDto(
            p.Id, p.Name, p.Slug, p.Sku, p.ShortDescription,
            p.Price, p.OriginalPrice, p.DiscountPercentage, p.ProductType,
            p.CategoryId, p.Category.Name, p.Category.Slug,
            p.BrandId, p.Brand.Name, p.Brand.Slug,
            primaryImage, availableStock, availableStock > 0,
            p.IsActive, p.IsFeatured, p.IsDemoSample,
            avgRating, approvedReviews.Count
        );
    }

    private static ProductDetailDto MapDetail(Product p)
    {
        var approvedReviews = p.Reviews.Where(r => r.IsApproved && !r.IsDeleted).ToList();
        double? avgRating = approvedReviews.Count > 0 ? Math.Round(approvedReviews.Average(r => r.Rating), 1) : null;
        var availableStock = p.Inventory != null ? Math.Max(0, p.Inventory.StockQuantity - p.Inventory.ReservedQuantity) : 0;

        return new ProductDetailDto(
            p.Id, p.Name, p.Slug, p.Sku, p.ShortDescription, p.Description, p.Features,
            p.Price, p.OriginalPrice, p.DiscountPercentage, p.ProductType,
            p.CategoryId, p.Category.Name, p.Category.Slug,
            p.BrandId, p.Brand.Name, p.Brand.Slug,
            availableStock, p.Inventory?.LowStockThreshold ?? 5, availableStock > 0,
            p.IsActive, p.IsFeatured, p.IsPopular, p.IsDemoSample,
            p.MetaTitle, p.MetaDescription, p.MetaKeywords,
            avgRating, approvedReviews.Count,
            p.Images.OrderBy(i => i.DisplayOrder).Select(i => new ProductImageDto(i.Id, i.ImageUrl, i.AltText, i.IsPrimary, i.DisplayOrder)).ToList(),
            p.Specifications.OrderBy(s => s.DisplayOrder).Select(s => new ProductSpecDto(s.Id, s.SpecKey, s.SpecValue, s.DisplayOrder)).ToList(),
            approvedReviews.Select(r => new ReviewDto(r.Id, r.ProductId, p.Name, r.ReviewerName, r.Rating, r.Title, r.Comment, r.IsVerifiedPurchase, r.IsApproved, r.CreatedAt)).ToList()
        );
    }
}
