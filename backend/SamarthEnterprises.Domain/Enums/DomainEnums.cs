namespace SamarthEnterprises.Domain.Enums;

public enum ProductType
{
    Machine = 1,
    Beans = 2,
    Premix = 3,
    Accessory = 4,
    WhiteLabel = 5
}

public enum OrderStatus
{
    Pending = 1,
    Confirmed = 2,
    Processing = 3,
    Shipped = 4,
    Delivered = 5,
    Cancelled = 6
}

public enum PaymentMethod
{
    COD = 1,
    Razorpay = 2,
    QuoteRequest = 3
}

public enum PaymentStatus
{
    Pending = 1,
    Paid = 2,
    Failed = 3,
    Refunded = 4,
    QuoteRequested = 5
}

public enum DiscountType
{
    Percentage = 1,
    Fixed = 2
}

public enum InventoryTransactionType
{
    Restock = 1,
    Sale = 2,
    Adjustment = 3,
    Return = 4,
    Reservation = 5,
    Release = 6
}

public enum RentalDurationType
{
    Daily = 1,
    Weekly = 2,
    Monthly = 3,
    Custom = 4
}

public enum RentalRequestStatus
{
    New = 1,
    Contacted = 2,
    Approved = 3,
    Active = 4,
    Completed = 5,
    Cancelled = 6
}

public enum ServiceType
{
    Installation = 1,
    Maintenance = 2,
    Repair = 3,
    PreventiveMaintenance = 4,
    AMC = 5,
    TechnicalSupport = 6
}

public enum ServiceRequestStatus
{
    New = 1,
    Assigned = 2,
    InProgress = 3,
    Completed = 4,
    Cancelled = 5
}

public enum AMCStatus
{
    Active = 1,
    ExpiringSoon = 2,
    Expired = 3,
    Cancelled = 4,
    PendingRenewal = 5
}

public enum EnquiryStatus
{
    New = 1,
    Contacted = 2,
    FollowUp = 3,
    Converted = 4,
    Closed = 5
}

public enum EnquiryType
{
    General = 1,
    Product = 2,
    Rental = 3,
    Quote = 4,
    Contact = 5
}

public enum BannerPlacement
{
    Hero = 1,
    Promo = 2,
    Showcase = 3,
    Category = 4
}
