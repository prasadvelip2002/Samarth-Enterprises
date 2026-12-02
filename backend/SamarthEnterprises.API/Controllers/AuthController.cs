using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SamarthEnterprises.Application.Common;
using SamarthEnterprises.Application.DTOs;
using SamarthEnterprises.Application.Interfaces;

namespace SamarthEnterprises.API.Controllers;

[Route("api/auth")]
public class AuthController : BaseApiController
{
    private readonly IAuthService _auth;
    private readonly IValidator<RegisterRequest> _registerValidator;
    private readonly IValidator<LoginRequest> _loginValidator;

    public AuthController(IAuthService auth, IValidator<RegisterRequest> registerValidator, IValidator<LoginRequest> loginValidator)
    {
        _auth = auth;
        _registerValidator = registerValidator;
        _loginValidator = loginValidator;
    }

    [HttpPost("register")]
    public async Task<ActionResult<ApiResponse<AuthResponse>>> Register([FromBody] RegisterRequest request)
    {
        await _registerValidator.ValidateAndThrowAsync(request);
        return OkResponse(await _auth.RegisterAsync(request), "Registration successful.");
    }

    [HttpPost("login")]
    public async Task<ActionResult<ApiResponse<AuthResponse>>> Login([FromBody] LoginRequest request)
    {
        await _loginValidator.ValidateAndThrowAsync(request);
        return OkResponse(await _auth.LoginAsync(request), "Login successful.");
    }

    [HttpPost("refresh")]
    public async Task<ActionResult<ApiResponse<AuthResponse>>> Refresh([FromBody] RefreshTokenRequest request)
        => OkResponse(await _auth.RefreshTokenAsync(request));

    [HttpPost("forgot-password")]
    public async Task<ActionResult<ApiResponse<string>>> ForgotPassword([FromBody] ForgotPasswordRequest request)
    {
        await _auth.ForgotPasswordAsync(request);
        return OkResponse("If an account exists for this email, reset instructions have been processed.", "Password reset initiated.");
    }

    [HttpPost("reset-password")]
    public async Task<ActionResult<ApiResponse<string>>> ResetPassword([FromBody] ResetPasswordRequest request)
    {
        await _auth.ResetPasswordAsync(request);
        return OkResponse("Password updated successfully.", "Password reset complete.");
    }

    [Authorize]
    [HttpGet("profile")]
    public async Task<ActionResult<ApiResponse<UserProfileDto>>> GetProfile()
        => OkResponse(await _auth.GetProfileAsync(CurrentUserId!.Value));

    [Authorize]
    [HttpPut("profile")]
    public async Task<ActionResult<ApiResponse<UserProfileDto>>> UpdateProfile([FromBody] UpdateProfileRequest request)
        => OkResponse(await _auth.UpdateProfileAsync(CurrentUserId!.Value, request), "Profile updated.");

    [Authorize]
    [HttpPost("change-password")]
    public async Task<ActionResult<ApiResponse<string>>> ChangePassword([FromBody] ChangePasswordRequest request)
    {
        await _auth.ChangePasswordAsync(CurrentUserId!.Value, request);
        return OkResponse("Password changed successfully.");
    }

    [Authorize]
    [HttpGet("addresses")]
    public async Task<ActionResult<ApiResponse<List<AddressDto>>>> GetAddresses()
        => OkResponse(await _auth.GetAddressesAsync(CurrentUserId!.Value));

    [Authorize]
    [HttpPost("addresses")]
    public async Task<ActionResult<ApiResponse<AddressDto>>> AddAddress([FromBody] SaveAddressRequest request)
        => OkResponse(await _auth.AddAddressAsync(CurrentUserId!.Value, request), "Address added.");

    [Authorize]
    [HttpPut("addresses/{id:guid}")]
    public async Task<ActionResult<ApiResponse<AddressDto>>> UpdateAddress(Guid id, [FromBody] SaveAddressRequest request)
        => OkResponse(await _auth.UpdateAddressAsync(CurrentUserId!.Value, id, request), "Address updated.");

    [Authorize]
    [HttpDelete("addresses/{id:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> DeleteAddress(Guid id)
    {
        await _auth.DeleteAddressAsync(CurrentUserId!.Value, id);
        return OkResponse("Address deleted.");
    }
}
