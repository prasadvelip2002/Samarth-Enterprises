using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SamarthEnterprises.Application.Common;
using SamarthEnterprises.Application.DTOs;
using SamarthEnterprises.Application.Interfaces;
using SamarthEnterprises.Domain.Enums;

namespace SamarthEnterprises.API.Controllers;

[Route("api/rentals")]
public class RentalsController : BaseApiController
{
    private readonly IRentalService _rentals;
    private readonly IValidator<CreateRentalRequestDto> _validator;

    public RentalsController(IRentalService rentals, IValidator<CreateRentalRequestDto> validator)
    {
        _rentals = rentals;
        _validator = validator;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<RentalDto>>>> GetAll([FromQuery] bool includeUnavailable = false)
        => OkResponse(await _rentals.GetRentalsAsync(includeUnavailable && IsStaffOrAdmin));

    [Authorize(Roles = "SuperAdmin,Admin,SalesManager")]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<RentalDto>>> Create([FromBody] SaveRentalRequest request)
        => OkResponse(await _rentals.SaveRentalAsync(null, request), "Rental machine added.");

    [Authorize(Roles = "SuperAdmin,Admin,SalesManager")]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<RentalDto>>> Update(Guid id, [FromBody] SaveRentalRequest request)
        => OkResponse(await _rentals.SaveRentalAsync(id, request), "Rental machine updated.");

    [Authorize(Roles = "SuperAdmin,Admin,SalesManager")]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> Delete(Guid id)
    {
        await _rentals.DeleteRentalAsync(id);
        return OkResponse("Rental deleted.");
    }

    [HttpPost("requests")]
    public async Task<ActionResult<ApiResponse<RentalRequestDto>>> SubmitRequest([FromBody] CreateRentalRequestDto request)
    {
        await _validator.ValidateAndThrowAsync(request);
        return OkResponse(await _rentals.SubmitRentalRequestAsync(CurrentUserId, request), "Rental enquiry submitted.");
    }

    [Authorize]
    [HttpGet("requests")]
    public async Task<ActionResult<ApiResponse<List<RentalRequestDto>>>> GetRequests([FromQuery] bool adminView = false)
        => OkResponse(await _rentals.GetRentalRequestsAsync(CurrentUserId, adminView && IsStaffOrAdmin));

    [Authorize(Roles = "SuperAdmin,Admin,SalesManager")]
    [HttpPut("requests/{id:guid}/status")]
    public async Task<ActionResult<ApiResponse<RentalRequestDto>>> UpdateRequestStatus(Guid id, [FromBody] UpdateRentalRequestStatusDto request)
        => OkResponse(await _rentals.UpdateRentalRequestStatusAsync(id, request), "Rental request updated.");
}

[Route("api/services")]
public class ServicesController : BaseApiController
{
    private readonly IServiceModuleService _serviceModule;
    private readonly IValidator<CreateServiceRequestDto> _validator;

    public ServicesController(IServiceModuleService serviceModule, IValidator<CreateServiceRequestDto> validator)
    {
        _serviceModule = serviceModule;
        _validator = validator;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<ServiceDto>>>> GetAll([FromQuery] bool includeInactive = false)
        => OkResponse(await _serviceModule.GetServicesAsync(includeInactive && IsStaffOrAdmin));

    [HttpPost("requests")]
    public async Task<ActionResult<ApiResponse<ServiceRequestDto>>> SubmitRequest([FromBody] CreateServiceRequestDto request)
    {
        await _validator.ValidateAndThrowAsync(request);
        return OkResponse(await _serviceModule.SubmitServiceRequestAsync(CurrentUserId, request), "Service request submitted.");
    }

    [Authorize]
    [HttpGet("requests")]
    public async Task<ActionResult<ApiResponse<List<ServiceRequestDto>>>> GetRequests([FromQuery] bool adminView = false)
        => OkResponse(await _serviceModule.GetServiceRequestsAsync(CurrentUserId, adminView && IsStaffOrAdmin));

    [Authorize(Roles = "SuperAdmin,Admin,ServiceManager")]
    [HttpPut("requests/{id:guid}/status")]
    public async Task<ActionResult<ApiResponse<ServiceRequestDto>>> UpdateStatus(Guid id, [FromBody] UpdateServiceRequestStatusDto request)
        => OkResponse(await _serviceModule.UpdateServiceRequestStatusAsync(id, request), "Service request updated.");
}

[Authorize]
[Route("api/amc")]
public class AmcController : BaseApiController
{
    private readonly IServiceModuleService _serviceModule;
    public AmcController(IServiceModuleService serviceModule) => _serviceModule = serviceModule;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<AMCContractDto>>>> GetAll([FromQuery] bool adminView = false)
        => OkResponse(await _serviceModule.GetAMCContractsAsync(CurrentUserId, adminView && IsStaffOrAdmin));

    [Authorize(Roles = "SuperAdmin,Admin,ServiceManager")]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<AMCContractDto>>> Create([FromBody] SaveAMCContractRequest request)
        => OkResponse(await _serviceModule.SaveAMCContractAsync(null, request), "AMC contract created.");

    [Authorize(Roles = "SuperAdmin,Admin,ServiceManager")]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<AMCContractDto>>> Update(Guid id, [FromBody] SaveAMCContractRequest request)
        => OkResponse(await _serviceModule.SaveAMCContractAsync(id, request), "AMC contract updated.");

    [Authorize(Roles = "SuperAdmin,Admin,ServiceManager")]
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> Delete(Guid id)
    {
        await _serviceModule.DeleteAMCContractAsync(id);
        return OkResponse("AMC contract deleted.");
    }
}

[Route("api/enquiries")]
public class EnquiriesController : BaseApiController
{
    private readonly IEnquiryService _enquiries;
    public EnquiriesController(IEnquiryService enquiries) => _enquiries = enquiries;

    [HttpPost]
    public async Task<ActionResult<ApiResponse<EnquiryDto>>> Submit([FromBody] CreateEnquiryRequest request)
        => OkResponse(await _enquiries.SubmitEnquiryAsync(CurrentUserId, request), "Enquiry submitted successfully.");

    [Authorize(Roles = "SuperAdmin,Admin,SalesManager")]
    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<EnquiryDto>>>> GetAll([FromQuery] EnquiryType? type)
        => OkResponse(await _enquiries.GetEnquiriesAsync(type));

    [Authorize(Roles = "SuperAdmin,Admin,SalesManager")]
    [HttpPut("{id:guid}/status")]
    public async Task<ActionResult<ApiResponse<EnquiryDto>>> UpdateStatus(Guid id, [FromBody] UpdateEnquiryStatusRequest request)
        => OkResponse(await _enquiries.UpdateEnquiryStatusAsync(id, request), "Enquiry updated.");
}

[Route("api/white-label")]
public class WhiteLabelController : BaseApiController
{
    private readonly IEnquiryService _enquiries;
    private readonly IValidator<CreateWhiteLabelRequest> _validator;

    public WhiteLabelController(IEnquiryService enquiries, IValidator<CreateWhiteLabelRequest> validator)
    {
        _enquiries = enquiries;
        _validator = validator;
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<WhiteLabelRequestDto>>> Submit([FromBody] CreateWhiteLabelRequest request)
    {
        await _validator.ValidateAndThrowAsync(request);
        return OkResponse(await _enquiries.SubmitWhiteLabelRequestAsync(CurrentUserId, request), "White label quote request submitted.");
    }

    [Authorize(Roles = "SuperAdmin,Admin,SalesManager")]
    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<WhiteLabelRequestDto>>>> GetAll()
        => OkResponse(await _enquiries.GetWhiteLabelRequestsAsync());

    [Authorize(Roles = "SuperAdmin,Admin,SalesManager")]
    [HttpPut("{id:guid}/status")]
    public async Task<ActionResult<ApiResponse<WhiteLabelRequestDto>>> UpdateStatus(Guid id, [FromBody] UpdateEnquiryStatusRequest request)
        => OkResponse(await _enquiries.UpdateWhiteLabelStatusAsync(id, request), "White label request updated.");
}
