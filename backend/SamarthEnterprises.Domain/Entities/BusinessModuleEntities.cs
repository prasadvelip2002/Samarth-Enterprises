using SamarthEnterprises.Domain.Common;
using SamarthEnterprises.Domain.Enums;

namespace SamarthEnterprises.Domain.Entities;

public class Rental : BaseEntity
{
    public string MachineName { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public Guid? BrandId { get; set; }
    public Brand? Brand { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public string Description { get; set; } = string.Empty;
    public string Features { get; set; } = string.Empty;
    public decimal DailyRate { get; set; }
    public decimal WeeklyRate { get; set; }
    public decimal MonthlyRate { get; set; }
    public string? CustomDurationNotes { get; set; }
    public decimal SecurityDeposit { get; set; }
    public bool IsAvailable { get; set; } = true;
    public int AvailableUnits { get; set; } = 3;
    public int DisplayOrder { get; set; } = 0;

    public ICollection<RentalRequest> RentalRequests { get; set; } = new List<RentalRequest>();
}

public class RentalRequest : BaseEntity
{
    public string RequestNumber { get; set; } = string.Empty;
    public Guid? RentalId { get; set; }
    public Rental? Rental { get; set; }
    public Guid? CustomerId { get; set; }
    public Customer? Customer { get; set; }

    public string CustomerName { get; set; } = string.Empty;
    public string BusinessName { get; set; } = string.Empty;
    public string MobileNumber { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public RentalDurationType RentalDurationType { get; set; } = RentalDurationType.Monthly;
    public int DurationCount { get; set; } = 1;
    public DateTime? StartDate { get; set; }
    public string InstallationLocation { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public decimal EstimatedAmount { get; set; }

    public RentalRequestStatus Status { get; set; } = RentalRequestStatus.New;
    public string? InternalNotes { get; set; }
    public Guid? AssignedToUserId { get; set; }
}

public class Service : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public ServiceType ServiceType { get; set; }
    public string ShortDescription { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal? StartingPrice { get; set; }
    public string? DurationEstimate { get; set; }
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; } = 0;
}

public class ServiceRequest : BaseEntity
{
    public string TicketNumber { get; set; } = string.Empty;
    public Guid? CustomerId { get; set; }
    public Customer? Customer { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string MobileNumber { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string MachineBrand { get; set; } = string.Empty;
    public string MachineModel { get; set; } = string.Empty;
    public string? SerialNumber { get; set; }
    public ServiceType ServiceType { get; set; }
    public string IssueDescription { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public DateTime? PreferredServiceDate { get; set; }

    public ServiceRequestStatus Status { get; set; } = ServiceRequestStatus.New;
    public Guid? AssignedToUserId { get; set; }
    public string? InternalNotes { get; set; }
}

public class AMCContract : BaseEntity
{
    public string ContractNumber { get; set; } = string.Empty;
    public Guid? CustomerId { get; set; }
    public Customer? Customer { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string? BusinessName { get; set; }
    public string ContactPhone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string MachineBrand { get; set; } = string.Empty;
    public string MachineModel { get; set; } = string.Empty;
    public string? SerialNumber { get; set; }
    public string PlanName { get; set; } = "Comprehensive Annual Maintenance";
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public decimal ContractAmount { get; set; }
    public int VisitsIncluded { get; set; } = 4;
    public int VisitsCompleted { get; set; } = 0;
    public AMCStatus Status { get; set; } = AMCStatus.Active;
    public string? Notes { get; set; }
}

public class Enquiry : BaseEntity
{
    public string EnquiryNumber { get; set; } = string.Empty;
    public Guid? CustomerId { get; set; }
    public EnquiryType EnquiryType { get; set; } = EnquiryType.General;
    public Guid? ProductId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? CompanyName { get; set; }
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? City { get; set; }
    public string Subject { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public EnquiryStatus Status { get; set; } = EnquiryStatus.New;
    public string? InternalNotes { get; set; }
    public Guid? AssignedToUserId { get; set; }
}

public class WhiteLabelRequest : BaseEntity
{
    public string RequestNumber { get; set; } = string.Empty;
    public Guid? CustomerId { get; set; }
    public string CompanyName { get; set; } = string.Empty;
    public string ContactPerson { get; set; } = string.Empty;
    public string MobileNumber { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string ProductType { get; set; } = string.Empty;
    public string ExpectedQuantity { get; set; } = string.Empty;
    public string PackagingRequirements { get; set; } = string.Empty;
    public string? AdditionalInformation { get; set; }
    public EnquiryStatus Status { get; set; } = EnquiryStatus.New;
    public string? InternalNotes { get; set; }
    public Guid? AssignedToUserId { get; set; }
}
