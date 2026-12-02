using Microsoft.EntityFrameworkCore;
using SamarthEnterprises.Application.Common;
using SamarthEnterprises.Application.DTOs;
using SamarthEnterprises.Application.Interfaces;
using SamarthEnterprises.Domain.Entities;
using SamarthEnterprises.Domain.Enums;
using SamarthEnterprises.Infrastructure.Data;
using SamarthEnterprises.Infrastructure.Helpers;

namespace SamarthEnterprises.Infrastructure.Services;

public class RentalService : IRentalService
{
    private readonly AppDbContext _db;
    private readonly IEmailNotificationService _emailService;

    public RentalService(AppDbContext db, IEmailNotificationService emailService)
    {
        _db = db;
        _emailService = emailService;
    }

    public async Task<List<RentalDto>> GetRentalsAsync(bool includeUnavailable = false)
    {
        var query = _db.Rentals.Include(r => r.Brand).AsQueryable();
        if (!includeUnavailable) query = query.Where(r => r.IsAvailable);

        return await query
            .OrderBy(r => r.DisplayOrder)
            .ThenBy(r => r.MachineName)
            .Select(r => new RentalDto(
                r.Id, r.MachineName, r.Slug, r.BrandId, r.Brand != null ? r.Brand.Name : null,
                r.CategoryName, r.ImageUrl, r.Description, r.Features,
                r.DailyRate, r.WeeklyRate, r.MonthlyRate, r.CustomDurationNotes,
                r.SecurityDeposit, r.IsAvailable, r.AvailableUnits, r.DisplayOrder
            ))
            .ToListAsync();
    }

    public async Task<RentalDto> SaveRentalAsync(Guid? id, SaveRentalRequest request)
    {
        var slug = string.IsNullOrWhiteSpace(request.Slug) ? SlugHelper.GenerateSlug(request.MachineName) : SlugHelper.GenerateSlug(request.Slug);
        Rental rental;
        if (id.HasValue)
        {
            rental = await _db.Rentals.FirstOrDefaultAsync(r => r.Id == id.Value)
                ?? throw new AppException("Rental machine not found.", 404);
        }
        else
        {
            rental = new Rental();
            _db.Rentals.Add(rental);
        }

        if (await _db.Rentals.AnyAsync(r => r.Slug == slug && r.Id != rental.Id))
            slug = $"{slug}-{Guid.NewGuid().ToString("N")[..4]}";

        rental.MachineName = request.MachineName.Trim();
        rental.Slug = slug;
        rental.BrandId = request.BrandId;
        rental.CategoryName = request.CategoryName.Trim();
        rental.ImageUrl = request.ImageUrl?.Trim();
        rental.Description = request.Description.Trim();
        rental.Features = request.Features.Trim();
        rental.DailyRate = request.DailyRate;
        rental.WeeklyRate = request.WeeklyRate;
        rental.MonthlyRate = request.MonthlyRate;
        rental.CustomDurationNotes = request.CustomDurationNotes?.Trim();
        rental.SecurityDeposit = request.SecurityDeposit;
        rental.IsAvailable = request.IsAvailable;
        rental.AvailableUnits = request.AvailableUnits;
        rental.DisplayOrder = request.DisplayOrder;

        await _db.SaveChangesAsync();
        var brandName = rental.BrandId.HasValue ? (await _db.Brands.FindAsync(rental.BrandId.Value))?.Name : null;
        return new RentalDto(rental.Id, rental.MachineName, rental.Slug, rental.BrandId, brandName, rental.CategoryName, rental.ImageUrl, rental.Description, rental.Features, rental.DailyRate, rental.WeeklyRate, rental.MonthlyRate, rental.CustomDurationNotes, rental.SecurityDeposit, rental.IsAvailable, rental.AvailableUnits, rental.DisplayOrder);
    }

    public async Task DeleteRentalAsync(Guid id)
    {
        var rental = await _db.Rentals.FirstOrDefaultAsync(r => r.Id == id)
            ?? throw new AppException("Rental machine not found.", 404);
        rental.IsDeleted = true;
        await _db.SaveChangesAsync();
    }

    public async Task<RentalRequestDto> SubmitRentalRequestAsync(Guid? userId, CreateRentalRequestDto request)
    {
        Customer? customer = userId.HasValue ? await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId.Value) : null;
        Rental? rental = request.RentalId.HasValue ? await _db.Rentals.FirstOrDefaultAsync(r => r.Id == request.RentalId.Value) : null;

        decimal estimated = 0m;
        if (rental != null)
        {
            estimated = request.RentalDurationType switch
            {
                RentalDurationType.Daily => rental.DailyRate * request.DurationCount,
                RentalDurationType.Weekly => rental.WeeklyRate * request.DurationCount,
                RentalDurationType.Monthly => rental.MonthlyRate * request.DurationCount,
                _ => rental.MonthlyRate * request.DurationCount
            };
        }

        var reqNumber = SlugHelper.GenerateCode("SE-RNT");
        var entity = new RentalRequest
        {
            RequestNumber = reqNumber,
            RentalId = rental?.Id,
            CustomerId = customer?.Id,
            CustomerName = request.CustomerName.Trim(),
            BusinessName = request.BusinessName.Trim(),
            MobileNumber = request.MobileNumber.Trim(),
            Email = request.Email.Trim(),
            RentalDurationType = request.RentalDurationType,
            DurationCount = request.DurationCount,
            StartDate = request.StartDate?.ToUniversalTime(),
            InstallationLocation = request.InstallationLocation.Trim(),
            City = request.City.Trim(),
            Notes = request.Notes?.Trim(),
            EstimatedAmount = estimated,
            Status = RentalRequestStatus.New
        };

        _db.RentalRequests.Add(entity);
        _db.Notifications.Add(new Notification
        {
            Title = $"New Rental Request {reqNumber}",
            Message = $"{entity.BusinessName} ({entity.CustomerName}) requested {rental?.MachineName ?? "a coffee machine"} for {entity.DurationCount} {entity.RentalDurationType}.",
            NotificationType = "Rental",
            ReferenceType = "RentalRequest",
            ReferenceId = entity.Id,
            TargetRole = "Admin"
        });

        await _db.SaveChangesAsync();

        await _emailService.SendEmailAsync(
            entity.Email,
            $"Rental Enquiry Received – {reqNumber} | Samarth Enterprises",
            $"<p>Hello {entity.CustomerName},</p><p>Thank you for your coffee machine rental enquiry ({reqNumber}) for {entity.BusinessName}. Our commercial solutions team will reach out shortly.</p>"
        );

        return new RentalRequestDto(entity.Id, entity.RequestNumber, entity.RentalId, rental?.MachineName, entity.CustomerName, entity.BusinessName, entity.MobileNumber, entity.Email, entity.RentalDurationType, entity.DurationCount, entity.StartDate, entity.InstallationLocation, entity.City, entity.Notes, entity.EstimatedAmount, entity.Status, entity.InternalNotes, entity.AssignedToUserId, entity.CreatedAt);
    }

    public async Task<List<RentalRequestDto>> GetRentalRequestsAsync(Guid? userId, bool isAdmin)
    {
        var query = _db.RentalRequests.Include(rr => rr.Rental).AsQueryable();
        if (!isAdmin)
        {
            if (!userId.HasValue) throw new AppException("Authentication required.", 401);
            var customer = await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId.Value);
            var userEmail = (await _db.Users.FindAsync(userId.Value))?.Email;
            query = query.Where(rr => (customer != null && rr.CustomerId == customer.Id) || (userEmail != null && rr.Email.ToLower() == userEmail.ToLower()));
        }

        return await query
            .OrderByDescending(rr => rr.CreatedAt)
            .Select(rr => new RentalRequestDto(
                rr.Id, rr.RequestNumber, rr.RentalId, rr.Rental != null ? rr.Rental.MachineName : null,
                rr.CustomerName, rr.BusinessName, rr.MobileNumber, rr.Email,
                rr.RentalDurationType, rr.DurationCount, rr.StartDate,
                rr.InstallationLocation, rr.City, rr.Notes, rr.EstimatedAmount,
                rr.Status, rr.InternalNotes, rr.AssignedToUserId, rr.CreatedAt
            ))
            .ToListAsync();
    }

    public async Task<RentalRequestDto> UpdateRentalRequestStatusAsync(Guid id, UpdateRentalRequestStatusDto request)
    {
        var entity = await _db.RentalRequests.Include(rr => rr.Rental).FirstOrDefaultAsync(rr => rr.Id == id)
            ?? throw new AppException("Rental request not found.", 404);

        entity.Status = request.Status;
        entity.InternalNotes = request.InternalNotes?.Trim();
        entity.AssignedToUserId = request.AssignedToUserId;
        await _db.SaveChangesAsync();

        return new RentalRequestDto(entity.Id, entity.RequestNumber, entity.RentalId, entity.Rental?.MachineName, entity.CustomerName, entity.BusinessName, entity.MobileNumber, entity.Email, entity.RentalDurationType, entity.DurationCount, entity.StartDate, entity.InstallationLocation, entity.City, entity.Notes, entity.EstimatedAmount, entity.Status, entity.InternalNotes, entity.AssignedToUserId, entity.CreatedAt);
    }
}

public class ServiceModuleService : IServiceModuleService
{
    private readonly AppDbContext _db;
    private readonly IEmailNotificationService _emailService;

    public ServiceModuleService(AppDbContext db, IEmailNotificationService emailService)
    {
        _db = db;
        _emailService = emailService;
    }

    public async Task<List<ServiceDto>> GetServicesAsync(bool includeInactive = false)
    {
        var query = _db.Services.AsQueryable();
        if (!includeInactive) query = query.Where(s => s.IsActive);

        return await query
            .OrderBy(s => s.DisplayOrder)
            .Select(s => new ServiceDto(s.Id, s.Name, s.Slug, s.ServiceType, s.ShortDescription, s.Description, s.StartingPrice, s.DurationEstimate, s.IsActive, s.DisplayOrder))
            .ToListAsync();
    }

    public async Task<ServiceRequestDto> SubmitServiceRequestAsync(Guid? userId, CreateServiceRequestDto request)
    {
        Customer? customer = userId.HasValue ? await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId.Value) : null;
        var ticket = SlugHelper.GenerateCode("SE-SRV");

        var entity = new ServiceRequest
        {
            TicketNumber = ticket,
            CustomerId = customer?.Id,
            CustomerName = request.CustomerName.Trim(),
            MobileNumber = request.MobileNumber.Trim(),
            Email = request.Email.Trim(),
            MachineBrand = request.MachineBrand.Trim(),
            MachineModel = request.MachineModel.Trim(),
            SerialNumber = request.SerialNumber?.Trim(),
            ServiceType = request.ServiceType,
            IssueDescription = request.IssueDescription.Trim(),
            Address = request.Address.Trim(),
            City = request.City.Trim(),
            PreferredServiceDate = request.PreferredServiceDate?.ToUniversalTime(),
            Status = ServiceRequestStatus.New
        };

        _db.ServiceRequests.Add(entity);
        _db.Notifications.Add(new Notification
        {
            Title = $"New Service Ticket {ticket}",
            Message = $"{entity.CustomerName} raised a {entity.ServiceType} request for {entity.MachineBrand} {entity.MachineModel}.",
            NotificationType = "Service",
            ReferenceType = "ServiceRequest",
            ReferenceId = entity.Id,
            TargetRole = "Admin"
        });

        await _db.SaveChangesAsync();

        await _emailService.SendEmailAsync(
            entity.Email,
            $"Service Ticket Created – {ticket} | Samarth Enterprises",
            $"<p>Hello {entity.CustomerName},</p><p>Your service request <strong>{ticket}</strong> for {entity.MachineBrand} {entity.MachineModel} has been registered.</p>"
        );

        return new ServiceRequestDto(entity.Id, entity.TicketNumber, entity.CustomerName, entity.MobileNumber, entity.Email, entity.MachineBrand, entity.MachineModel, entity.SerialNumber, entity.ServiceType, entity.IssueDescription, entity.Address, entity.City, entity.PreferredServiceDate, entity.Status, entity.AssignedToUserId, entity.InternalNotes, entity.CreatedAt);
    }

    public async Task<List<ServiceRequestDto>> GetServiceRequestsAsync(Guid? userId, bool isAdmin)
    {
        var query = _db.ServiceRequests.AsQueryable();
        if (!isAdmin)
        {
            if (!userId.HasValue) throw new AppException("Authentication required.", 401);
            var customer = await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId.Value);
            var userEmail = (await _db.Users.FindAsync(userId.Value))?.Email;
            query = query.Where(sr => (customer != null && sr.CustomerId == customer.Id) || (userEmail != null && sr.Email.ToLower() == userEmail.ToLower()));
        }

        return await query
            .OrderByDescending(sr => sr.CreatedAt)
            .Select(sr => new ServiceRequestDto(sr.Id, sr.TicketNumber, sr.CustomerName, sr.MobileNumber, sr.Email, sr.MachineBrand, sr.MachineModel, sr.SerialNumber, sr.ServiceType, sr.IssueDescription, sr.Address, sr.City, sr.PreferredServiceDate, sr.Status, sr.AssignedToUserId, sr.InternalNotes, sr.CreatedAt))
            .ToListAsync();
    }

    public async Task<ServiceRequestDto> UpdateServiceRequestStatusAsync(Guid id, UpdateServiceRequestStatusDto request)
    {
        var entity = await _db.ServiceRequests.FirstOrDefaultAsync(sr => sr.Id == id)
            ?? throw new AppException("Service request not found.", 404);

        entity.Status = request.Status;
        entity.InternalNotes = request.InternalNotes?.Trim();
        entity.AssignedToUserId = request.AssignedToUserId;
        await _db.SaveChangesAsync();

        return new ServiceRequestDto(entity.Id, entity.TicketNumber, entity.CustomerName, entity.MobileNumber, entity.Email, entity.MachineBrand, entity.MachineModel, entity.SerialNumber, entity.ServiceType, entity.IssueDescription, entity.Address, entity.City, entity.PreferredServiceDate, entity.Status, entity.AssignedToUserId, entity.InternalNotes, entity.CreatedAt);
    }

    public async Task<List<AMCContractDto>> GetAMCContractsAsync(Guid? userId, bool isAdmin)
    {
        var query = _db.AMCContracts.AsQueryable();
        if (!isAdmin)
        {
            if (!userId.HasValue) throw new AppException("Authentication required.", 401);
            var customer = await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId.Value);
            var userEmail = (await _db.Users.FindAsync(userId.Value))?.Email;
            query = query.Where(a => (customer != null && a.CustomerId == customer.Id) || (userEmail != null && a.Email.ToLower() == userEmail.ToLower()));
        }

        return await query
            .OrderByDescending(a => a.CreatedAt)
            .Select(a => new AMCContractDto(a.Id, a.ContractNumber, a.CustomerName, a.BusinessName, a.ContactPhone, a.Email, a.MachineBrand, a.MachineModel, a.SerialNumber, a.PlanName, a.StartDate, a.EndDate, a.ContractAmount, a.VisitsIncluded, a.VisitsCompleted, a.Status, a.Notes, a.CreatedAt))
            .ToListAsync();
    }

    public async Task<AMCContractDto> SaveAMCContractAsync(Guid? id, SaveAMCContractRequest request)
    {
        AMCContract contract;
        if (id.HasValue)
        {
            contract = await _db.AMCContracts.FirstOrDefaultAsync(a => a.Id == id.Value)
                ?? throw new AppException("AMC contract not found.", 404);
        }
        else
        {
            contract = new AMCContract { ContractNumber = SlugHelper.GenerateCode("SE-AMC") };
            _db.AMCContracts.Add(contract);
        }

        contract.CustomerName = request.CustomerName.Trim();
        contract.BusinessName = request.BusinessName?.Trim();
        contract.ContactPhone = request.ContactPhone.Trim();
        contract.Email = request.Email.Trim();
        contract.MachineBrand = request.MachineBrand.Trim();
        contract.MachineModel = request.MachineModel.Trim();
        contract.SerialNumber = request.SerialNumber?.Trim();
        contract.PlanName = request.PlanName.Trim();
        contract.StartDate = request.StartDate.ToUniversalTime();
        contract.EndDate = request.EndDate.ToUniversalTime();
        contract.ContractAmount = request.ContractAmount;
        contract.VisitsIncluded = request.VisitsIncluded;
        contract.VisitsCompleted = request.VisitsCompleted;
        contract.Status = request.Status;
        contract.Notes = request.Notes?.Trim();

        await _db.SaveChangesAsync();
        return new AMCContractDto(contract.Id, contract.ContractNumber, contract.CustomerName, contract.BusinessName, contract.ContactPhone, contract.Email, contract.MachineBrand, contract.MachineModel, contract.SerialNumber, contract.PlanName, contract.StartDate, contract.EndDate, contract.ContractAmount, contract.VisitsIncluded, contract.VisitsCompleted, contract.Status, contract.Notes, contract.CreatedAt);
    }

    public async Task DeleteAMCContractAsync(Guid id)
    {
        var contract = await _db.AMCContracts.FirstOrDefaultAsync(a => a.Id == id)
            ?? throw new AppException("AMC contract not found.", 404);
        contract.IsDeleted = true;
        await _db.SaveChangesAsync();
    }
}
