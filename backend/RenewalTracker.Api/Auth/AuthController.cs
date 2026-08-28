using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RenewalTracker.Infrastructure.Data;
using RenewalTracker.Infrastructure.Identity;

namespace RenewalTracker.Api.Auth;

[ApiController]
[Route("api/auth")]
public class AuthController(UserManager<ApplicationUser> userManager, AppDbContext db, JwtTokenService tokenService) : ControllerBase
{
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request)
    {
        var user = await userManager.FindByEmailAsync(request.Email);
        if (user is null || !await userManager.CheckPasswordAsync(user, request.Password))
        {
            return Unauthorized(new { message = "Invalid email or password" });
        }

        var tenant = await db.Tenants.FirstAsync(t => t.Id == user.TenantId);
        var token = tokenService.CreateToken(user);

        return Ok(new LoginResponse(token, user.Email!, user.Role.ToString(), user.TenantId, tenant.Name));
    }
}
