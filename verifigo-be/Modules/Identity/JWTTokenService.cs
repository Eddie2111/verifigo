using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using verifigo_be.Models.Identity;

namespace verifigo_be.Modules.Identity;

public sealed class JwtOptions
{
    public string Issuer { get; init; } = "verifigo";
    public string Audience { get; init; } = "verifigo-api";
    public string SigningKey { get; init; } = string.Empty;
    public int AccessTokenMinutes { get; init; } = 15;
}

public interface ITokenService
{
    string CreateAccessToken(User user, Guid? activeTenantId, string? role, DateTimeOffset expiresAt);
}

public sealed class JwtTokenService(Microsoft.Extensions.Options.IOptions<JwtOptions> options) : ITokenService
{
    private readonly JwtOptions _options = options.Value;

    public string CreateAccessToken(User user, Guid? activeTenantId, string? role, DateTimeOffset expiresAt)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_options.SigningKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email)
        };

        if (activeTenantId is not null)
            claims.Add(new("tid", activeTenantId.Value.ToString()));

        if (!string.IsNullOrWhiteSpace(role))
            claims.Add(new(ClaimTypes.Role, role));

        var token = new JwtSecurityToken(
            issuer: _options.Issuer,
            audience: _options.Audience,
            claims: claims,
            notBefore: DateTime.UtcNow,
            expires: expiresAt.UtcDateTime,
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
