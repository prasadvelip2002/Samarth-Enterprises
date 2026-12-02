namespace SamarthEnterprises.Application.DTOs;

public record RegisterRequest(
    string FullName,
    string Email,
    string Phone,
    string Password,
    string? CompanyName = null
);

public record LoginRequest(string Email, string Password);

public record RefreshTokenRequest(string AccessToken, string RefreshToken);

public record ForgotPasswordRequest(string Email);

public record ResetPasswordRequest(string Email, string Token, string NewPassword);

public record AuthResponse(
    string AccessToken,
    string RefreshToken,
    DateTime ExpiresAt,
    UserProfileDto User
);

public record UserProfileDto(
    Guid Id,
    Guid? CustomerId,
    string FullName,
    string Email,
    string Phone,
    string? CompanyName,
    string? GstNumber,
    List<string> Roles,
    bool IsActive,
    DateTime CreatedAt
);

public record UpdateProfileRequest(
    string FullName,
    string Phone,
    string? CompanyName,
    string? GstNumber
);

public record ChangePasswordRequest(string CurrentPassword, string NewPassword);

public record AddressDto(
    Guid Id,
    string Label,
    string FullName,
    string Phone,
    string AddressLine1,
    string? AddressLine2,
    string City,
    string State,
    string Pincode,
    bool IsDefault
);

public record SaveAddressRequest(
    string Label,
    string FullName,
    string Phone,
    string AddressLine1,
    string? AddressLine2,
    string City,
    string State,
    string Pincode,
    bool IsDefault
);
