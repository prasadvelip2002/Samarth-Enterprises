using SamarthEnterprises.Domain.Enums;

namespace SamarthEnterprises.Application.DTOs;

public record CategoryDto(
    Guid Id,
    string Name,
    string Slug,
    string Description,
    string? ImageUrl,
    Guid? ParentCategoryId,
    int DisplayOrder,
    bool IsActive,
    bool ShowOnHomepage,
    int ProductCount
);

public record SaveCategoryRequest(
    string Name,
    string? Slug,
    string Description,
    string? ImageUrl,
    Guid? ParentCategoryId,
    int DisplayOrder,
    bool IsActive,
    bool ShowOnHomepage
);

public record BrandDto(
    Guid Id,
    string Name,
    string Slug,
    string Description,
    string? LogoUrl,
    string? WebsiteUrl,
    int DisplayOrder,
    bool IsActive,
    int ProductCount
);

public record SaveBrandRequest(
    string Name,
    string? Slug,
    string Description,
    string? LogoUrl,
    string? WebsiteUrl,
    int DisplayOrder,
    bool IsActive
);

public record ProductImageDto(Guid Id, string ImageUrl, string? AltText, bool IsPrimary, int DisplayOrder);

public record ProductSpecDto(Guid Id, string SpecKey, string SpecValue, int DisplayOrder);

public record ReviewDto(
    Guid Id,
    Guid ProductId,
    string ProductName,
    string ReviewerName,
    int Rating,
    string Title,
    string Comment,
    bool IsVerifiedPurchase,
    bool IsApproved,
    DateTime CreatedAt
);

public record CreateReviewRequest(int Rating, string Title, string Comment, string? ReviewerName);

public record ProductSummaryDto(
    Guid Id,
    string Name,
    string Slug,
    string Sku,
    string ShortDescription,
    decimal Price,
    decimal? OriginalPrice,
    decimal DiscountPercentage,
    ProductType ProductType,
    Guid CategoryId,
    string CategoryName,
    string CategorySlug,
    Guid BrandId,
    string BrandName,
    string BrandSlug,
    string? PrimaryImageUrl,
    int StockQuantity,
    bool InStock,
    bool IsActive,
    bool IsFeatured,
    bool IsDemoSample,
    double? AverageRating,
    int ReviewCount
);

public record ProductDetailDto(
    Guid Id,
    string Name,
    string Slug,
    string Sku,
    string ShortDescription,
    string Description,
    string Features,
    decimal Price,
    decimal? OriginalPrice,
    decimal DiscountPercentage,
    ProductType ProductType,
    Guid CategoryId,
    string CategoryName,
    string CategorySlug,
    Guid BrandId,
    string BrandName,
    string BrandSlug,
    int StockQuantity,
    int LowStockThreshold,
    bool InStock,
    bool IsActive,
    bool IsFeatured,
    bool IsPopular,
    bool IsDemoSample,
    string? MetaTitle,
    string? MetaDescription,
    string? MetaKeywords,
    double? AverageRating,
    int ReviewCount,
    List<ProductImageDto> Images,
    List<ProductSpecDto> Specifications,
    List<ReviewDto> Reviews
);

public record SaveProductImageInput(string ImageUrl, string? AltText, bool IsPrimary, int DisplayOrder);
public record SaveProductSpecInput(string SpecKey, string SpecValue, int DisplayOrder);

public record SaveProductRequest(
    string Name,
    string? Slug,
    string Sku,
    string ShortDescription,
    string Description,
    string Features,
    decimal Price,
    decimal? OriginalPrice,
    decimal DiscountPercentage,
    ProductType ProductType,
    Guid CategoryId,
    Guid BrandId,
    int StockQuantity,
    int LowStockThreshold,
    string? WarehouseLocation,
    bool IsActive,
    bool IsFeatured,
    bool IsPopular,
    bool IsDemoSample,
    string? MetaTitle,
    string? MetaDescription,
    string? MetaKeywords,
    List<SaveProductImageInput> Images,
    List<SaveProductSpecInput> Specifications
);

public record ProductQueryParams(
    string? Search = null,
    string? CategorySlug = null,
    string? BrandSlug = null,
    ProductType? ProductType = null,
    decimal? MinPrice = null,
    decimal? MaxPrice = null,
    bool? InStock = null,
    bool? Featured = null,
    bool IncludeInactive = false,
    string SortBy = "latest",
    int Page = 1,
    int PageSize = 12
);

public record InventoryDto(
    Guid Id,
    Guid ProductId,
    string ProductName,
    string ProductSku,
    string CategoryName,
    int StockQuantity,
    int ReservedQuantity,
    int AvailableQuantity,
    int LowStockThreshold,
    bool IsLowStock,
    string WarehouseLocation,
    DateTime UpdatedAt
);

public record UpdateInventoryRequest(
    int QuantityChange,
    InventoryTransactionType TransactionType,
    string? Notes,
    int? LowStockThreshold
);

public record InventoryTransactionDto(
    Guid Id,
    Guid ProductId,
    string ProductName,
    InventoryTransactionType TransactionType,
    int QuantityChange,
    int PreviousQuantity,
    int NewQuantity,
    string? ReferenceNumber,
    string? Notes,
    DateTime CreatedAt
);
