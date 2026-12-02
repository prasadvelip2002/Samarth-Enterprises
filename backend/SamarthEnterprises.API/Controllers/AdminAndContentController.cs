using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SamarthEnterprises.Application.Common;
using SamarthEnterprises.Application.DTOs;
using SamarthEnterprises.Application.Interfaces;
using SamarthEnterprises.Domain.Enums;

namespace SamarthEnterprises.API.Controllers;

[Route("api/banners")]
public class BannersController : BaseApiController
{
    private readonly IContentAndAdminService _service;
    public BannersController(IContentAndAdminService service) => _service = service;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<BannerDto>>>> GetAll([FromQuery] BannerPlacement? placement, [FromQuery] bool activeOnly = true)
        => OkResponse(await _service.GetBannersAsync(placement, activeOnly && !IsStaffOrAdmin));

    [Authorize(Roles = "SuperAdmin,Admin")]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<BannerDto>>> Create([FromBody] SaveBannerRequest request)
        => OkResponse(await _service.SaveBannerAsync(null, request), "Banner created.");

    [Authorize(Roles = "SuperAdmin,Admin")]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<BannerDto>>> Update(Guid id, [FromBody] SaveBannerRequest request)
        => OkResponse(await _service.SaveBannerAsync(id, request), "Banner updated.");

    [Authorize(Roles = "SuperAdmin,Admin")]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> Delete(Guid id)
    {
        await _service.DeleteBannerAsync(id);
        return OkResponse("Banner deleted.");
    }
}

[Route("api/content")]
public class ContentController : BaseApiController
{
    private readonly IContentAndAdminService _service;
    public ContentController(IContentAndAdminService service) => _service = service;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<WebsiteContentDto>>>> GetAll()
        => OkResponse(await _service.GetWebsiteContentsAsync());

    [Authorize(Roles = "SuperAdmin,Admin")]
    [HttpPut]
    public async Task<ActionResult<ApiResponse<WebsiteContentDto>>> Save([FromBody] SaveWebsiteContentRequest request)
        => OkResponse(await _service.SaveWebsiteContentAsync(CurrentUserId!.Value, request), "Website content saved.");
}

[Route("api/testimonials")]
public class TestimonialsController : BaseApiController
{
    private readonly IContentAndAdminService _service;
    public TestimonialsController(IContentAndAdminService service) => _service = service;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<TestimonialDto>>>> GetAll([FromQuery] bool activeOnly = true)
        => OkResponse(await _service.GetTestimonialsAsync(activeOnly && !IsStaffOrAdmin));

    [Authorize(Roles = "SuperAdmin,Admin")]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<TestimonialDto>>> Create([FromBody] SaveTestimonialRequest request)
        => OkResponse(await _service.SaveTestimonialAsync(null, request), "Testimonial added.");

    [Authorize(Roles = "SuperAdmin,Admin")]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<TestimonialDto>>> Update(Guid id, [FromBody] SaveTestimonialRequest request)
        => OkResponse(await _service.SaveTestimonialAsync(id, request), "Testimonial updated.");

    [Authorize(Roles = "SuperAdmin,Admin")]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> Delete(Guid id)
    {
        await _service.DeleteTestimonialAsync(id);
        return OkResponse("Testimonial deleted.");
    }
}

[Route("api/settings")]
public class SettingsController : BaseApiController
{
    private readonly IContentAndAdminService _service;
    public SettingsController(IContentAndAdminService service) => _service = service;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<SiteSettingsDto>>> Get()
        => OkResponse(await _service.GetSiteSettingsAsync());

    [Authorize(Roles = "SuperAdmin,Admin")]
    [HttpPut]
    public async Task<ActionResult<ApiResponse<SiteSettingsDto>>> Save([FromBody] SaveSiteSettingsRequest request)
        => OkResponse(await _service.SaveSiteSettingsAsync(CurrentUserId!.Value, request), "Settings updated.");
}

[Authorize(Roles = "SuperAdmin,Admin,InventoryManager")]
[Route("api/inventory")]
public class InventoryController : BaseApiController
{
    private readonly IInventoryService _inventory;
    public InventoryController(IInventoryService inventory) => _inventory = inventory;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<InventoryDto>>>> GetAll([FromQuery] bool lowStockOnly = false)
        => OkResponse(await _inventory.GetInventoryAsync(lowStockOnly));

    [HttpPut("{productId:guid}")]
    public async Task<ActionResult<ApiResponse<InventoryDto>>> Update(Guid productId, [FromBody] UpdateInventoryRequest request)
        => OkResponse(await _inventory.UpdateInventoryAsync(productId, CurrentUserId!.Value, request), "Inventory updated.");

    [HttpGet("transactions")]
    public async Task<ActionResult<ApiResponse<List<InventoryTransactionDto>>>> GetTransactions([FromQuery] Guid? productId)
        => OkResponse(await _inventory.GetInventoryTransactionsAsync(productId));
}

[Authorize(Roles = "SuperAdmin,Admin,SalesManager,InventoryManager,ServiceManager")]
[Route("api/admin/dashboard")]
public class AdminDashboardController : BaseApiController
{
    private readonly IContentAndAdminService _service;
    public AdminDashboardController(IContentAndAdminService service) => _service = service;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<DashboardOverviewDto>>> GetOverview()
        => OkResponse(await _service.GetDashboardOverviewAsync());

    [HttpGet("notifications")]
    public async Task<ActionResult<ApiResponse<List<NotificationDto>>>> GetNotifications([FromQuery] bool unreadOnly = false)
        => OkResponse(await _service.GetNotificationsAsync(unreadOnly));

    [HttpPost("notifications/{id:guid}/read")]
    public async Task<ActionResult<ApiResponse<string>>> MarkRead(Guid id)
    {
        await _service.MarkNotificationReadAsync(id);
        return OkResponse("Marked as read.");
    }
}

[Authorize(Roles = "SuperAdmin,Admin,SalesManager")]
[Route("api/reports")]
public class ReportsController : BaseApiController
{
    private readonly IContentAndAdminService _service;
    public ReportsController(IContentAndAdminService service) => _service = service;

    [HttpGet("summary")]
    public async Task<ActionResult<ApiResponse<ReportSummaryDto>>> GetSummary([FromQuery] DateTime? fromDate, [FromQuery] DateTime? toDate)
        => OkResponse(await _service.GetReportSummaryAsync(fromDate, toDate));
}

[Authorize(Roles = "SuperAdmin,Admin,SalesManager")]
[Route("api/customers")]
public class CustomersController : BaseApiController
{
    private readonly IContentAndAdminService _service;
    public CustomersController(IContentAndAdminService service) => _service = service;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<AdminCustomerSummaryDto>>>> GetAll([FromQuery] string? search)
        => OkResponse(await _service.GetCustomersAsync(search));

    [Authorize(Roles = "SuperAdmin,Admin")]
    [HttpPatch("{customerId:guid}/status")]
    public async Task<ActionResult<ApiResponse<string>>> ToggleStatus(Guid customerId, [FromQuery] bool isActive)
    {
        await _service.ToggleCustomerStatusAsync(customerId, isActive);
        return OkResponse("Customer status updated.");
    }
}

[Authorize(Roles = "SuperAdmin,Admin")]
[Route("api/users")]
public class UsersController : BaseApiController
{
    private readonly IContentAndAdminService _service;
    public UsersController(IContentAndAdminService service) => _service = service;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<AdminUserDto>>>> GetAll()
        => OkResponse(await _service.GetUsersAsync());

    [Authorize(Roles = "SuperAdmin")]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<AdminUserDto>>> CreateStaff([FromBody] CreateStaffUserRequest request)
        => OkResponse(await _service.CreateStaffUserAsync(request), "Staff user created.");

    [Authorize(Roles = "SuperAdmin")]
    [HttpPut("{userId:guid}/roles")]
    public async Task<ActionResult<ApiResponse<AdminUserDto>>> UpdateRoles(Guid userId, [FromBody] UpdateUserRolesRequest request)
        => OkResponse(await _service.UpdateUserRolesAsync(userId, request), "User roles updated.");
}

[Authorize(Roles = "SuperAdmin,Admin,InventoryManager")]
[Route("api/uploads")]
public class UploadsController : BaseApiController
{
    private readonly IWebHostEnvironment _env;
    private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase) { ".jpg", ".jpeg", ".png", ".webp" };

    public UploadsController(IWebHostEnvironment env) => _env = env;

    [HttpPost("image")]
    [RequestSizeLimit(5 * 1024 * 1024)]
    public async Task<ActionResult<ApiResponse<object>>> UploadImage(IFormFile file)
    {
        if (file == null || file.Length == 0)
            throw new AppException("No file uploaded.", 400);

        var ext = Path.GetExtension(file.FileName);
        if (!AllowedExtensions.Contains(ext))
            throw new AppException("Only .jpg, .jpeg, .png, and .webp images are allowed.", 400);

        if (file.Length > 5 * 1024 * 1024)
            throw new AppException("Maximum file size is 5 MB.", 400);

        var uploadsDir = Path.Combine(_env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot"), "uploads");
        Directory.CreateDirectory(uploadsDir);

        var safeFileName = $"{DateTime.UtcNow:yyyyMMddHHmmss}_{Guid.NewGuid():N}{ext.ToLowerInvariant()}";
        var fullPath = Path.Combine(uploadsDir, safeFileName);

        await using var stream = new FileStream(fullPath, FileMode.Create);
        await file.CopyToAsync(stream);

        var relativeUrl = $"/uploads/{safeFileName}";
        return OkResponse<object>(new { url = relativeUrl, fileName = safeFileName }, "Image uploaded.");
    }
}
