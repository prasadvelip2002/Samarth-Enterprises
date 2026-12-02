using System.Text.RegularExpressions;

namespace SamarthEnterprises.Infrastructure.Helpers;

public static class SlugHelper
{
    public static string GenerateSlug(string input)
    {
        if (string.IsNullOrWhiteSpace(input)) return Guid.NewGuid().ToString("N")[..8];
        var str = input.ToLowerInvariant().Trim();
        str = Regex.Replace(str, @"[^a-z0-9\s-]", "");
        str = Regex.Replace(str, @"\s+", "-");
        str = Regex.Replace(str, @"-+", "-");
        return str.Trim('-');
    }

    public static string GenerateCode(string prefix)
    {
        var datePart = DateTime.UtcNow.ToString("yyyyMMdd");
        var randPart = Guid.NewGuid().ToString("N")[..5].ToUpperInvariant();
        return $"{prefix}-{datePart}-{randPart}";
    }
}
