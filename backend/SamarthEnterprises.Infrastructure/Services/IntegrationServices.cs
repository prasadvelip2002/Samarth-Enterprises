using System.Net;
using System.Net.Http.Headers;
using System.Net.Mail;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using SamarthEnterprises.Application.DTOs;
using SamarthEnterprises.Application.Interfaces;

namespace SamarthEnterprises.Infrastructure.Services;

public class EmailNotificationService : IEmailNotificationService
{
    private readonly IConfiguration _config;
    private readonly ILogger<EmailNotificationService> _logger;

    public EmailNotificationService(IConfiguration config, ILogger<EmailNotificationService> logger)
    {
        _config = config;
        _logger = logger;
    }

    public async Task SendEmailAsync(string toEmail, string subject, string htmlBody)
    {
        var host = _config["Smtp:Host"];
        var portStr = _config["Smtp:Port"];
        var user = _config["Smtp:Username"];
        var pass = _config["Smtp:Password"];
        var from = _config["Smtp:FromEmail"] ?? "noreply@samarthenterprises.in";

        if (string.IsNullOrWhiteSpace(host) || string.IsNullOrWhiteSpace(user) || string.IsNullOrWhiteSpace(pass))
        {
            _logger.LogInformation("[Email Integration Ready] SMTP credentials not configured. Email queued log -> To: {ToEmail}, Subject: {Subject}", toEmail, subject);
            return;
        }

        try
        {
            var port = int.TryParse(portStr, out var parsed) ? parsed : 587;
            using var client = new SmtpClient(host, port)
            {
                EnableSsl = true,
                Credentials = new NetworkCredential(user, pass)
            };
            using var message = new MailMessage(from, toEmail, subject, htmlBody) { IsBodyHtml = true };
            await client.SendMailAsync(message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {ToEmail} with subject {Subject}", toEmail, subject);
        }
    }
}

public class RazorpayService : IRazorpayService
{
    private readonly IConfiguration _config;
    private readonly ILogger<RazorpayService> _logger;
    private readonly HttpClient _httpClient;

    public RazorpayService(IConfiguration config, ILogger<RazorpayService> logger, IHttpClientFactory httpClientFactory)
    {
        _config = config;
        _logger = logger;
        _httpClient = httpClientFactory.CreateClient("Razorpay");
    }

    public string KeyId => _config["Razorpay:KeyId"] ?? string.Empty;
    private string KeySecret => _config["Razorpay:KeySecret"] ?? string.Empty;
    public bool IsConfigured => !string.IsNullOrWhiteSpace(KeyId) && !string.IsNullOrWhiteSpace(KeySecret) && !KeyId.Contains("YOUR_");

    public async Task<RazorpayOrderInitDto> CreateOrderAsync(decimal amountInRupees, string receiptOrderNumber)
    {
        var amountInPaise = (long)Math.Round(amountInRupees * 100m, MidpointRounding.AwayFromZero);

        if (!IsConfigured)
        {
            _logger.LogInformation("Razorpay keys not configured; returning integration-ready unconfigured order metadata for {OrderNumber}", receiptOrderNumber);
            return new RazorpayOrderInitDto(
                RazorpayOrderId: $"order_pending_{receiptOrderNumber}",
                KeyId: string.Empty,
                AmountInPaise: amountInPaise,
                Currency: "INR",
                OrderNumber: receiptOrderNumber,
                IsConfigured: false
            );
        }

        var authBytes = Encoding.ASCII.GetBytes($"{KeyId}:{KeySecret}");
        using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.razorpay.com/v1/orders");
        request.Headers.Authorization = new AuthenticationHeaderValue("Basic", Convert.ToBase64String(authBytes));
        request.Content = new StringContent(JsonSerializer.Serialize(new
        {
            amount = amountInPaise,
            currency = "INR",
            receipt = receiptOrderNumber
        }), Encoding.UTF8, "application/json");

        var response = await _httpClient.SendAsync(request);
        var body = await response.Content.ReadAsStringAsync();
        if (!response.IsSuccessStatusCode)
        {
            _logger.LogError("Razorpay order creation failed: {Status} {Body}", response.StatusCode, body);
            throw new InvalidOperationException("Unable to initialize online payment gateway order.");
        }

        using var doc = JsonDocument.Parse(body);
        var rzpOrderId = doc.RootElement.GetProperty("id").GetString() ?? string.Empty;
        return new RazorpayOrderInitDto(rzpOrderId, KeyId, amountInPaise, "INR", receiptOrderNumber, true);
    }

    public bool VerifySignature(string razorpayOrderId, string razorpayPaymentId, string razorpaySignature)
    {
        if (!IsConfigured || string.IsNullOrWhiteSpace(razorpayOrderId) ||
            string.IsNullOrWhiteSpace(razorpayPaymentId) || string.IsNullOrWhiteSpace(razorpaySignature))
        {
            return false;
        }

        var payload = $"{razorpayOrderId}|{razorpayPaymentId}";
        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(KeySecret));
        var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(payload));
        var generatedSignature = BitConverter.ToString(hash).Replace("-", "").ToLowerInvariant();
        return CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(generatedSignature),
            Encoding.UTF8.GetBytes(razorpaySignature.Trim().ToLowerInvariant()));
    }
}
