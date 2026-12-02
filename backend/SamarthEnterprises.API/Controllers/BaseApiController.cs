using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using SamarthEnterprises.Application.Common;

namespace SamarthEnterprises.API.Controllers;

[ApiController]
public abstract class BaseApiController : ControllerBase
{
    protected Guid? CurrentUserId
    {
        get
        {
            var val = User.FindFirstValue(ClaimTypes.NameIdentifier);
            return Guid.TryParse(val, out var id) ? id : null;
        }
    }

    protected bool IsStaffOrAdmin =>
        User.IsInRole("SuperAdmin") ||
        User.IsInRole("Admin") ||
        User.IsInRole("SalesManager") ||
        User.IsInRole("InventoryManager") ||
        User.IsInRole("ServiceManager");

    protected ActionResult<ApiResponse<T>> OkResponse<T>(T data, string message = "Success")
        => Ok(ApiResponse<T>.Ok(data, message));
}
