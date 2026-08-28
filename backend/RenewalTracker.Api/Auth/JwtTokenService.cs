using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using RenewalTracker.Api.Tenancy;
using RenewalTracker.Infrastructure.Identity;

namespace RenewalTracker.Api.Auth;

public class JwtTokenService(IConfiguration config)
{
    public string CreateToken(ApplicationUser user)
    {
        var jwtSection = config.GetSection("Jwt");
        var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSection["SigningKey"]!));
        var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),
            new(TenantClaims.TenantId, user.TenantId.ToString()),
            new(TenantClaims.Role, user.Role.ToString())
        };

        var expiryMinutes = double.Parse(jwtSection["ExpiryMinutes"] ?? "480");
        var token = new JwtSecurityToken(
            issuer: jwtSection["Issuer"],
            audience: jwtSection["Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(expiryMinutes),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
