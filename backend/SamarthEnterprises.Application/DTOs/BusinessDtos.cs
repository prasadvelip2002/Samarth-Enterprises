using SamarthEnterprises.Domain.Enums;

namespace SamarthEnterprises.Application.DTOs;

public record RentalDto(
    Guid Id,
    string MachineName,
    string Slug,
    Guid? BrandId,
    string? BrandName,
    string CategoryName,
    string? ImageUrl,
    string Description,
    string Features,
    decimal DailyRate,
    decimal WeeklyRate,
    decimal MonthlyRate,
    string? CustomDurationNotes,
    decimal SecurityDeposit,
    bool IsAvailable,
    int AvailableUnits,
    int DisplayOrder
);

public record SaveRentalRequest(
    string MachineName,
    string? Slug,
    Guid? BrandId,
    string CategoryName,
    string? ImageUrl,
    string Description,
    string Features,
    decimal DailyRate,
    decimal WeeklyRate,
    decimal MonthlyRate,
    string? CustomDurationNotes,
    decimal SecurityDeposit,
    bool IsAvailable,
    int AvailableUnits,
    int DisplayOrder
);

public record CreateRentalRequestDto(
    Guid? RentalId,
    string CustomerName,
    string BusinessName,
    string MobileNumber,
    string Email,
    RentalDurationType RentalDurationType,
    int DurationCount,
    DateTime? StartDate,
    string InstallationLocation,
    string City,
    string? Notes
);

public record RentalRequestDto(
    Guid Id,
    string RequestNumber,
    Guid? RentalId,
    string? MachineName,
    string CustomerName,
    string BusinessName,
    string MobileNumber,
    string Email,
    RentalDurationType RentalDurationType,
    int DurationCount,
    DateTime? StartDate,
    string InstallationLocation,
    string City,
    string? Notes,
    decimal EstimatedAmount,
    RentalRequestStatus Status,
    string? InternalNotes,
    Guid? AssignedToUserId,
    DateTime CreatedAt
);

public record UpdateRentalRequestStatusDto(
    RentalRequestStatus Status,
    string? InternalNotes,
    Guid? AssignedToUserId
);

public record ServiceDto(
    Guid Id,
    string Name,
    string Slug,
    ServiceType ServiceType,
    string ShortDescription,
    string Description,
    decimal? StartingPrice,
    string? DurationEstimate,
    bool IsActive,
    int DisplayOrder
);

public record CreateServiceRequestDto(
    string CustomerName,
    string MobileNumber,
    string Email,
    string MachineBrand,
    string MachineModel,
    string? SerialNumber,
    ServiceType ServiceType,
    string IssueDescription,
    string Address,
    string City,
    DateTime? PreferredServiceDate
);

public record ServiceRequestDto(
    Guid Id,
    string TicketNumber,
    string CustomerName,
    string MobileNumber,
    string Email,
    string MachineBrand,
    string MachineModel,
    string? SerialNumber,
    ServiceType ServiceType,
    string IssueDescription,
    string Address,
    string City,
    DateTime? PreferredServiceDate,
    ServiceRequestStatus Status,
    Guid? AssignedToUserId,
    string? InternalNotes,
    DateTime CreatedAt
);

public record UpdateServiceRequestStatusDto(
    ServiceRequestStatus Status,
    string? InternalNotes,
    Guid? AssignedToUserId
);

public record AMCContractDto(
    Guid Id,
    string ContractNumber,
    string CustomerName,
    string? BusinessName,
    string ContactPhone,
    string Email,
    string MachineBrand,
    string MachineModel,
    string? SerialNumber,
    string PlanName,
    DateTime StartDate,
    DateTime EndDate,
    decimal ContractAmount,
    int VisitsIncluded,
    int VisitsCompleted,
    AMCStatus Status,
    string? Notes,
    DateTime CreatedAt
);

public record SaveAMCContractRequest(
    string CustomerName,
    string? BusinessName,
    string ContactPhone,
    string Email,
    string MachineBrand,
    string MachineModel,
    string? SerialNumber,
    string PlanName,
    DateTime StartDate,
    DateTime EndDate,
    decimal ContractAmount,
    int VisitsIncluded,
    int VisitsCompleted,
    AMCStatus Status,
    string? Notes
);

public record CreateEnquiryRequest(
    EnquiryType EnquiryType,
    Guid? ProductId,
    string Name,
    string? CompanyName,
    string Email,
    string Phone,
    string? City,
    string Subject,
    string Message
);

public record EnquiryDto(
    Guid Id,
    string EnquiryNumber,
    EnquiryType EnquiryType,
    Guid? ProductId,
    string Name,
    string? CompanyName,
    string Email,
    string Phone,
    string? City,
    string Subject,
    string Message,
    EnquiryStatus Status,
    string? InternalNotes,
    Guid? AssignedToUserId,
    DateTime CreatedAt
);

public record UpdateEnquiryStatusRequest(
    EnquiryStatus Status,
    string? InternalNotes,
    Guid? AssignedToUserId
);

public record CreateWhiteLabelRequest(
    string CompanyName,
    string ContactPerson,
    string MobileNumber,
    string Email,
    string ProductType,
    string ExpectedQuantity,
    string PackagingRequirements,
    string? AdditionalInformation
);

public record WhiteLabelRequestDto(
    Guid Id,
    string RequestNumber,
    string CompanyName,
    string ContactPerson,
    string MobileNumber,
    string Email,
    string ProductType,
    string ExpectedQuantity,
    string PackagingRequirements,
    string? AdditionalInformation,
    EnquiryStatus Status,
    string? InternalNotes,
    Guid? AssignedToUserId,
    DateTime CreatedAt
);
