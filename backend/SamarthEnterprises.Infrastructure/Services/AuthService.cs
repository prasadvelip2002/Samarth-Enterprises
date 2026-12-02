using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using SamarthEnterprises.Application.Common;
using SamarthEnterprises.Application.DTOs;
using SamarthEnterprises.Application.Interfaces;
using SamarthEnterprises.Domain.Entities;
using SamarthEnterprises.Infrastructure.Data;

namespace SamarthEnterprises.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;
    private readonly IEmailNotificationService _emailService;

    public AuthService(AppDbContext db, IConfiguration config, IEmailNotificationService emailService)
    {
        _db = db;
        _config = config;
        _emailService = emailService;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        if (await _db.Users.AnyAsync(u => u.Email == email))
        {
            throw new AppException("An account with this email already exists.", 409);
        }

        var customerRole = await _db.Roles.FirstOrDefaultAsync(r => r.Name == "Customer")
            ?? throw new AppException("System roles are not initialized.", 500);

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Email = email,
            Phone = request.Phone.Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            IsActive = true,
            LastLoginAt = DateTime.UtcNow
        };

        var customer = new Customer
        {
            UserId = user.Id,
            CompanyName = request.CompanyName?.Trim(),
            IsActive = true
        };

        _db.Users.Add(user);
        _db.UserRoles.Add(new UserRole { UserId = user.Id, RoleId = customerRole.Id });
        _db.Customers.Add(customer);
        _db.Wishlists.Add(new Wishlist { CustomerId = customer.Id });

        var (accessToken, refreshToken, expiresAt) = GenerateTokens(user, new List<string> { "Customer" });
        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);

        await _db.SaveChangesAsync();

        await _emailService.SendEmailAsync(
            user.Email,
            "Welcome to Samarth Enterprises",
            $"<p>Hello {user.FullName},</p><p>Thank you for creating an account with Samarth Enterprises – Your Coffee Partner.</p>"
        );

        return new AuthResponse(accessToken, refreshToken, expiresAt, MapProfile(user, customer, new List<string> { "Customer" }));
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await _db.Users
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .Include(u => u.Customer)
            .FirstOrDefaultAsync(u => u.Email == email);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            throw new AppException("Invalid email or password.", 401);
        }

        if (!user.IsActive)
        {
            throw new AppException("Your account is deactivated. Please contact support.", 403);
        }

        var roles = user.UserRoles.Select(ur => ur.Role.Name).ToList();
        var (accessToken, refreshToken, expiresAt) = GenerateTokens(user, roles);

        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
        user.LastLoginAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        return new AuthResponse(accessToken, refreshToken, expiresAt, MapProfile(user, user.Customer, roles));
    }

    public async Task<AuthResponse> RefreshTokenAsync(RefreshTokenRequest request)
    {
        var principal = GetPrincipalFromExpiredToken(request.AccessToken);
        var userIdStr = principal?.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId))
        {
            throw new AppException("Invalid access token.", 401);
        }

        var user = await _db.Users
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .Include(u => u.Customer)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null || !user.IsActive || user.RefreshToken != request.RefreshToken || user.RefreshTokenExpiryTime <= DateTime.UtcNow)
        {
            throw new AppException("Invalid or expired refresh token.", 401);
        }

        var roles = user.UserRoles.Select(ur => ur.Role.Name).ToList();
        var (accessToken, newRefreshToken, expiresAt) = GenerateTokens(user, roles);

        // Refresh Token Rotation
        user.RefreshToken = newRefreshToken;
        user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7);
        await _db.SaveChangesAsync();

        return new AuthResponse(accessToken, newRefreshToken, expiresAt, MapProfile(user, user.Customer, roles));
    }

    public async Task ForgotPasswordAsync(ForgotPasswordRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user == null) return;

        var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(24));
        user.PasswordResetToken = token;
        user.PasswordResetTokenExpiry = DateTime.UtcNow.AddHours(1);
        await _db.SaveChangesAsync();

        await _emailService.SendEmailAsync(
            user.Email,
            "Reset Your Password – Samarth Enterprises",
            $"<p>Hello {user.FullName},</p><p>Use the following token to reset your password: <strong>{token}</strong></p><p>This token expires in 1 hour.</p>"
        );
    }

    public async Task ResetPasswordAsync(ResetPasswordRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user == null || user.PasswordResetToken != request.Token || user.PasswordResetTokenExpiry <= DateTime.UtcNow)
        {
            throw new AppException("Invalid or expired password reset token.", 400);
        }

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        user.PasswordResetToken = null;
        user.PasswordResetTokenExpiry = null;
        user.RefreshToken = null;
        await _db.SaveChangesAsync();
    }

    public async Task<UserProfileDto> GetProfileAsync(Guid userId)
    {
        var user = await _db.Users
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .Include(u => u.Customer)
            .FirstOrDefaultAsync(u => u.Id == userId)
            ?? throw new AppException("User not found.", 404);

        var roles = user.UserRoles.Select(ur => ur.Role.Name).ToList();
        return MapProfile(user, user.Customer, roles);
    }

    public async Task<UserProfileDto> UpdateProfileAsync(Guid userId, UpdateProfileRequest request)
    {
        var user = await _db.Users
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .Include(u => u.Customer)
            .FirstOrDefaultAsync(u => u.Id == userId)
            ?? throw new AppException("User not found.", 404);

        user.FullName = request.FullName.Trim();
        user.Phone = request.Phone.Trim();

        if (user.Customer != null)
        {
            user.Customer.CompanyName = request.CompanyName?.Trim();
            user.Customer.GstNumber = request.GstNumber?.Trim();
        }

        await _db.SaveChangesAsync();
        var roles = user.UserRoles.Select(ur => ur.Role.Name).ToList();
        return MapProfile(user, user.Customer, roles);
    }

    public async Task ChangePasswordAsync(Guid userId, ChangePasswordRequest request)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId)
            ?? throw new AppException("User not found.", 404);

        if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash))
        {
            throw new AppException("Current password is incorrect.", 400);
        }

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        await _db.SaveChangesAsync();
    }

    public async Task<List<AddressDto>> GetAddressesAsync(Guid userId)
    {
        var customer = await GetOrCreateCustomerAsync(userId);
        return await _db.Addresses
            .Where(a => a.CustomerId == customer.Id)
            .OrderByDescending(a => a.IsDefault)
            .ThenByDescending(a => a.CreatedAt)
            .Select(a => new AddressDto(a.Id, a.Label, a.FullName, a.Phone, a.AddressLine1, a.AddressLine2, a.City, a.State, a.Pincode, a.IsDefault))
            .ToListAsync();
    }

    public async Task<AddressDto> AddAddressAsync(Guid userId, SaveAddressRequest request)
    {
        var customer = await GetOrCreateCustomerAsync(userId);
        if (request.IsDefault)
        {
            var existing = await _db.Addresses.Where(a => a.CustomerId == customer.Id && a.IsDefault).ToListAsync();
            foreach (var addr in existing) addr.IsDefault = false;
        }

        var address = new Address
        {
            CustomerId = customer.Id,
            Label = request.Label.Trim(),
            FullName = request.FullName.Trim(),
            Phone = request.Phone.Trim(),
            AddressLine1 = request.AddressLine1.Trim(),
            AddressLine2 = request.AddressLine2?.Trim(),
            City = request.City.Trim(),
            State = request.State.Trim(),
            Pincode = request.Pincode.Trim(),
            IsDefault = request.IsDefault
        };

        _db.Addresses.Add(address);
        await _db.SaveChangesAsync();

        return new AddressDto(address.Id, address.Label, address.FullName, address.Phone, address.AddressLine1, address.AddressLine2, address.City, address.State, address.Pincode, address.IsDefault);
    }

    public async Task<AddressDto> UpdateAddressAsync(Guid userId, Guid addressId, SaveAddressRequest request)
    {
        var customer = await GetOrCreateCustomerAsync(userId);
        var address = await _db.Addresses.FirstOrDefaultAsync(a => a.Id == addressId && a.CustomerId == customer.Id)
            ?? throw new AppException("Address not found.", 404);

        if (request.IsDefault)
        {
            var existing = await _db.Addresses.Where(a => a.CustomerId == customer.Id && a.Id != addressId && a.IsDefault).ToListAsync();
            foreach (var addr in existing) addr.IsDefault = false;
        }

        address.Label = request.Label.Trim();
        address.FullName = request.FullName.Trim();
        address.Phone = request.Phone.Trim();
        address.AddressLine1 = request.AddressLine1.Trim();
        address.AddressLine2 = request.AddressLine2?.Trim();
        address.City = request.City.Trim();
        address.State = request.State.Trim();
        address.Pincode = request.Pincode.Trim();
        address.IsDefault = request.IsDefault;

        await _db.SaveChangesAsync();
        return new AddressDto(address.Id, address.Label, address.FullName, address.Phone, address.AddressLine1, address.AddressLine2, address.City, address.State, address.Pincode, address.IsDefault);
    }

    public async Task DeleteAddressAsync(Guid userId, Guid addressId)
    {
        var customer = await GetOrCreateCustomerAsync(userId);
        var address = await _db.Addresses.FirstOrDefaultAsync(a => a.Id == addressId && a.CustomerId == customer.Id)
            ?? throw new AppException("Address not found.", 404);
        address.IsDeleted = true;
        await _db.SaveChangesAsync();
    }

    private async Task<Customer> GetOrCreateCustomerAsync(Guid userId)
    {
        var customer = await _db.Customers.FirstOrDefaultAsync(c => c.UserId == userId);
        if (customer != null) return customer;

        customer = new Customer { UserId = userId, IsActive = true };
        _db.Customers.Add(customer);
        await _db.SaveChangesAsync();
        return customer;
    }

    private (string AccessToken, string RefreshToken, DateTime ExpiresAt) GenerateTokens(User user, List<string> roles)
    {
        var jwtKey = _config["Jwt:Key"] ?? throw new InvalidOperationException("JWT Key is not configured.");
        var issuer = _config["Jwt:Issuer"] ?? "SamarthEnterprisesAPI";
        var audience = _config["Jwt:Audience"] ?? "SamarthEnterprisesWeb";
        var expiryMinutes = int.TryParse(_config["Jwt:ExpiryMinutes"], out var m) ? m : 60;

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Email, user.Email),
            new(ClaimTypes.Name, user.FullName),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };
        foreach (var role in roles)
        {
            claims.Add(new Claim(ClaimTypes.Role, role));
        }

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expiresAt = DateTime.UtcNow.AddMinutes(expiryMinutes);

        var token = new JwtSecurityToken(issuer, audience, claims, expires: expiresAt, signingCredentials: creds);
        var accessToken = new JwtSecurityTokenHandler().WriteToken(token);
        var refreshToken = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));

        return (accessToken, refreshToken, expiresAt);
    }

    private ClaimsPrincipal? GetPrincipalFromExpiredToken(string token)
    {
        var jwtKey = _config["Jwt:Key"] ?? throw new InvalidOperationException("JWT Key is not configured.");
        var tokenValidationParameters = new TokenValidationParameters
        {
            ValidateAudience = false,
            ValidateIssuer = false,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateLifetime = false
        };

        try
        {
            var principal = new JwtSecurityTokenHandler().ValidateToken(token, tokenValidationParameters, out var securityToken);
            if (securityToken is not JwtSecurityToken jwt || !jwt.Header.Alg.Equals(SecurityAlgorithms.HmacSha256, StringComparison.InvariantCultureIgnoreCase))
            {
                return null;
            }
            return principal;
        }
        catch
        {
            return null;
        }
    }

    private static UserProfileDto MapProfile(User user, Customer? customer, List<string> roles) => new(
        user.Id,
        customer?.Id,
        user.FullName,
        user.Email,
        user.Phone,
        customer?.CompanyName,
        customer?.GstNumber,
        roles,
        user.IsActive,
        user.CreatedAt
    );
}
