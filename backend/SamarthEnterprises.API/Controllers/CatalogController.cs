using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SamarthEnterprises.Application.Common;
using SamarthEnterprises.Application.DTOs;
using SamarthEnterprises.Application.Interfaces;
using SamarthEnterprises.Domain.Enums;

namespace SamarthEnterprises.API.Controllers;

[Route("api/categories")]
public class CategoriesController : BaseApiController
{
    private readonly ICatalogService _catalog;
    public CategoriesController(ICatalogService catalog) => _catalog = catalog;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<CategoryDto>>>> GetAll([FromQuery] bool includeInactive = false)
        => OkResponse(await _catalog.GetCategoriesAsync(includeInactive && IsStaffOrAdmin));

    [Authorize(Roles = "SuperAdmin,Admin,InventoryManager")]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<CategoryDto>>> Create([FromBody] SaveCategoryRequest request)
        => OkResponse(await _catalog.SaveCategoryAsync(null, request), "Category created.");

    [Authorize(Roles = "SuperAdmin,Admin,InventoryManager")]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<CategoryDto>>> Update(Guid id, [FromBody] SaveCategoryRequest request)
        => OkResponse(await _catalog.SaveCategoryAsync(id, request), "Category updated.");

    [Authorize(Roles = "SuperAdmin,Admin,InventoryManager")]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> Delete(Guid id)
    {
        await _catalog.DeleteCategoryAsync(id);
        return OkResponse("Category deleted.");
    }
}

[Route("api/brands")]
public class BrandsController : BaseApiController
{
    private readonly ICatalogService _catalog;
    public BrandsController(ICatalogService catalog) => _catalog = catalog;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<BrandDto>>>> GetAll([FromQuery] bool includeInactive = false)
        => OkResponse(await _catalog.GetBrandsAsync(includeInactive && IsStaffOrAdmin));

    [Authorize(Roles = "SuperAdmin,Admin,InventoryManager")]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<BrandDto>>> Create([FromBody] SaveBrandRequest request)
        => OkResponse(await _catalog.SaveBrandAsync(null, request), "Brand created.");

    [Authorize(Roles = "SuperAdmin,Admin,InventoryManager")]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<BrandDto>>> Update(Guid id, [FromBody] SaveBrandRequest request)
        => OkResponse(await _catalog.SaveBrandAsync(id, request), "Brand updated.");

    [Authorize(Roles = "SuperAdmin,Admin,InventoryManager")]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> Delete(Guid id)
    {
        await _catalog.DeleteBrandAsync(id);
        return OkResponse("Brand deleted.");
    }
}

[Route("api/products")]
public class ProductsController : BaseApiController
{
    private readonly ICatalogService _catalog;
    private readonly IValidator<SaveProductRequest> _validator;

    public ProductsController(ICatalogService catalog, IValidator<SaveProductRequest> validator)
    {
        _catalog = catalog;
        _validator = validator;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<ProductSummaryDto>>>> GetProducts(
        [FromQuery] string? search,
        [FromQuery] string? categorySlug,
        [FromQuery] string? brandSlug,
        [FromQuery] ProductType? productType,
        [FromQuery] decimal? minPrice,
        [FromQuery] decimal? maxPrice,
        [FromQuery] bool? inStock,
        [FromQuery] bool? featured,
        [FromQuery] bool includeInactive = false,
        [FromQuery] string sortBy = "latest",
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 12)
    {
        var q = new ProductQueryParams(search, categorySlug, brandSlug, productType, minPrice, maxPrice, inStock, featured, includeInactive && IsStaffOrAdmin, sortBy, page, pageSize);
        return OkResponse(await _catalog.GetProductsAsync(q));
    }

    [HttpGet("{slugOrId}")]
    public async Task<ActionResult<ApiResponse<ProductDetailDto>>> GetBySlugOrId(string slugOrId, [FromQuery] bool includeInactive = false)
        => OkResponse(await _catalog.GetProductBySlugOrIdAsync(slugOrId, includeInactive && IsStaffOrAdmin));

    [HttpGet("{id:guid}/related")]
    public async Task<ActionResult<ApiResponse<List<ProductSummaryDto>>>> GetRelated(Guid id, [FromQuery] int count = 4)
        => OkResponse(await _catalog.GetRelatedProductsAsync(id, count));

    [Authorize(Roles = "SuperAdmin,Admin,InventoryManager")]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<ProductDetailDto>>> Create([FromBody] SaveProductRequest request)
    {
        await _validator.ValidateAndThrowAsync(request);
        return OkResponse(await _catalog.SaveProductAsync(null, request), "Product created.");
    }

    [Authorize(Roles = "SuperAdmin,Admin,InventoryManager")]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<ProductDetailDto>>> Update(Guid id, [FromBody] SaveProductRequest request)
    {
        await _validator.ValidateAndThrowAsync(request);
        return OkResponse(await _catalog.SaveProductAsync(id, request), "Product updated.");
    }

    [Authorize(Roles = "SuperAdmin,Admin,InventoryManager")]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> Delete(Guid id)
    {
        await _catalog.DeleteProductAsync(id);
        return OkResponse("Product deleted.");
    }

    [Authorize]
    [HttpPost("{id:guid}/reviews")]
    public async Task<ActionResult<ApiResponse<ReviewDto>>> AddReview(Guid id, [FromBody] CreateReviewRequest request)
        => OkResponse(await _catalog.AddReviewAsync(id, CurrentUserId, request), "Review submitted.");
}

[Route("api/reviews")]
public class ReviewsController : BaseApiController
{
    private readonly ICatalogService _catalog;
    public ReviewsController(ICatalogService catalog) => _catalog = catalog;

    [Authorize(Roles = "SuperAdmin,Admin")]
    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<ReviewDto>>>> GetAll()
        => OkResponse(await _catalog.GetAllReviewsAsync());

    [Authorize(Roles = "SuperAdmin,Admin")]
    [HttpPatch("{id:guid}/approval")]
    public async Task<ActionResult<ApiResponse<string>>> ToggleApproval(Guid id, [FromQuery] bool isApproved)
    {
        await _catalog.ToggleReviewApprovalAsync(id, isApproved);
        return OkResponse("Review approval updated.");
    }
}
