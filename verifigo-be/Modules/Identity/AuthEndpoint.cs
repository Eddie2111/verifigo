using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using verifigo_be.Data;
using verifigo_be.Models.Identity;

namespace verifigo_be.Modules.Identity
{
    public static class AuthEndpoints
    {
        private const string RefreshCookieName = "verifigo_refresh";
        private static readonly Guid DemoTenantId = Guid.Parse("11111111-1111-1111-1111-111111111111");
        private static readonly Guid SecondaryTenantId = Guid.Parse("22222222-2222-2222-2222-222222222222");

        public static IEndpointRouteBuilder MapAuthEndpoints(this IEndpointRouteBuilder app)
        {
            var auth = app.MapGroup("/api/auth").WithTags("Auth");

            auth.MapPost("/register", static async (
                [FromBody] RegisterDemoRequest? req,
                HttpResponse res,
                AppDbContext db,
                IPasswordHasher<User> passwordHasher,
                ITokenService tokenService,
                CancellationToken ct) =>
            {
                if (string.IsNullOrWhiteSpace(req?.Email) || string.IsNullOrWhiteSpace(req?.Password))
                    return Results.BadRequest(new { Error = "Email and password are required." });

                var now = DateTimeOffset.UtcNow;
                var expiresAt = now.AddMinutes(15);
                var email = req.Email.Trim().ToLowerInvariant();
                var createOrg = req.CreateOrganization != false;
                var user = new User
                {
                    Id = Guid.NewGuid(),
                    Email = req.Email.Trim().ToLowerInvariant(),
                    IsVerified = false,
                    Status = "PENDING_VERIFICATION",
                    CreatedAt = now
                };

                // DB execution: check if a User with this normalized email already exists; return 409 Conflict if found.
                var exists = await db.Users.AnyAsync(u => u.Email == email, ct);
                if (exists)
                    return Results.Conflict(new { Error = "An account with this email already exists." });

                // DB execution: hash req.Password (ASP.NET Core Identity PasswordHasher<User>) and persist User (IsVerified = false, Status = "PENDING_VERIFICATION").
                user.PasswordHash = passwordHasher.HashPassword(user, req.Password);
                Guid? activeTenantId = null;
                string? role = null;
                string? membershipStatus = null;
                string[] permissions = [];
                MembershipSummaryDemo[] memberships = [];

                if (createOrg)
                {
                    var tenantId = Guid.NewGuid();
                    var tenantName = string.IsNullOrWhiteSpace(req.OrganizationName)
                        ? "New NZ Entity Ltd"
                        : req.OrganizationName.Trim();
                    var country = string.IsNullOrWhiteSpace(req.Country)
                        ? "NZ"
                        : req.Country.Trim().ToUpperInvariant();

                    // DB execution: insert Tenant (Status = "ACTIVE") and TenantMembership (UserId = userId, TenantId = tenantId, Role = "OWNER", Status = "ACTIVE").
                    // DB execution: resolve effective permission codes for OWNER from role_permissions instead of static arrays.

                    activeTenantId = tenantId;
                    role = "OWNER";
                    membershipStatus = "ACTIVE";
                    permissions = OwnerPermissions;
                    memberships =
                    [
                        new MembershipSummaryDemo(
                            TenantId: tenantId,
                            TenantName: tenantName,
                            Country: country,
                            TenantStatus: "ACTIVE",
                            Role: "OWNER",
                            MembershipStatus: "ACTIVE"
                        )
                    ];
                }

                // DB execution: generate cryptographic email verification token, store its SHA-256 hash in EmailVerificationTokens, and dispatch email.
                var refreshToken = Convert.ToBase64String(System.Security.Cryptography.RandomNumberGenerator.GetBytes(64));
                var accessToken = tokenService.CreateAccessToken(user, activeTenantId, role, expiresAt);
                var refreshFamilyId = Guid.NewGuid();
                // DB execution: store SHA-256 hash of refreshToken + refreshFamilyId + ActiveTenantId in RefreshTokens / UserSessions; record SecurityEvent.
                db.Users.Add(user);
                await db.SaveChangesAsync(ct);
                SetRefreshCookie(res, refreshToken, now.AddDays(14));

                return Results.Created("/api/auth/register", new AuthSessionDemoResponse(
                    AccessToken: accessToken,
                    RefreshToken: refreshToken,
                    ExpiresAt: expiresAt,
                    User: new UserSummaryDemo(
                        Id: user.Id,
                        Email: email,
                        IsVerified: false,
                        Status: "PENDING_VERIFICATION"
                    ),
                    ActiveTenantId: activeTenantId,
                    Role: role,
                    MembershipStatus: membershipStatus,
                    Permissions: permissions,
                    Memberships: memberships
                ));
            });

            auth.MapPost("/login", static async (
                [FromBody] LoginDemoRequest? req,
                HttpResponse res,
                AppDbContext db,
                IPasswordHasher<User> passwordHasher,
                ITokenService tokenService,
                CancellationToken ct) =>
            {
                if (string.IsNullOrWhiteSpace(req?.Email) || string.IsNullOrWhiteSpace(req?.Password))
                    return Results.BadRequest(new { Error = "Email and password are required." });

                var email = req.Email.Trim().ToLowerInvariant();
                var user = await db.Users.SingleOrDefaultAsync(u => u.Email == email, ct);
                if (user is null)
                    return Results.Unauthorized();

                var verifyResult = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, req.Password);
                if (verifyResult == PasswordVerificationResult.Failed)
                    return Results.Unauthorized();

                if (verifyResult == PasswordVerificationResult.SuccessRehashNeeded)
                {
                    user.PasswordHash = passwordHasher.HashPassword(user, req.Password);
                    await db.SaveChangesAsync(ct);
                }

                var now = DateTimeOffset.UtcNow;
                var expiresAt = now.AddMinutes(15);
                var activeTenantId = req.TenantId ?? DemoTenantId;
                var isSecondary = activeTenantId == SecondaryTenantId;
                var role = isSecondary ? "ACCOUNTANT" : "OWNER";
                var permissions = isSecondary ? AccountantPermissions : OwnerPermissions;
                var accessToken = tokenService.CreateAccessToken(user, activeTenantId, role, expiresAt);
                var refreshToken = Convert.ToBase64String(System.Security.Cryptography.RandomNumberGenerator.GetBytes(64));

                SetRefreshCookie(res, refreshToken, now.AddDays(14));

                return Results.Ok(new AuthSessionDemoResponse(
                    AccessToken: accessToken,
                    RefreshToken: refreshToken,
                    ExpiresAt: expiresAt,
                    User: new UserSummaryDemo(
                        Id: user.Id,
                        Email: user.Email,
                        IsVerified: user.IsVerified,
                        Status: user.Status
                    ),
                    ActiveTenantId: activeTenantId,
                    Role: role,
                    MembershipStatus: "ACTIVE",
                    Permissions: permissions,
                    Memberships:
                    [
                        new MembershipSummaryDemo(DemoTenantId, "Demo NZ Accounting Ltd", "NZ", "ACTIVE", "OWNER", "ACTIVE"),
            new MembershipSummaryDemo(SecondaryTenantId, "Otahuhu Retail Group", "NZ", "ACTIVE", "ACCOUNTANT", "ACTIVE")
                    ]
                ));
            });

            auth.MapPost("/refresh", static ([FromBody] RefreshDemoRequest? req, HttpRequest httpReq, HttpResponse res) =>
            {
                var raw = httpReq.Cookies[RefreshCookieName] ?? req?.RefreshToken;
                if (string.IsNullOrWhiteSpace(raw))
                    return Results.Unauthorized();

                var now = DateTimeOffset.UtcNow;
                var expiresAt = now.AddMinutes(15);
                var rotatedRefresh = "demo-refresh-token-rotated";

                SetRefreshCookie(res, rotatedRefresh, now.AddDays(14));

                return Results.Ok(new AuthSessionDemoResponse(
                    AccessToken: "demo-access-token-refreshed",
                    RefreshToken: rotatedRefresh,
                    ExpiresAt: expiresAt,
                    User: new UserSummaryDemo(
                        Id: Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"),
                        Email: "demo@verifigo.co.nz",
                        IsVerified: true,
                        Status: "ACTIVE"
                    ),
                    ActiveTenantId: DemoTenantId,
                    Role: "OWNER",
                    MembershipStatus: "ACTIVE",
                    Permissions: OwnerPermissions,
                    Memberships:
                    [
                        new MembershipSummaryDemo(DemoTenantId, "Demo NZ Accounting Ltd", "NZ", "ACTIVE", "OWNER", "ACTIVE"),
                        new MembershipSummaryDemo(SecondaryTenantId, "Otahuhu Retail Group", "NZ", "ACTIVE", "ACCOUNTANT", "ACTIVE")
                    ]
                ));
            });

            auth.MapPost("/logout", static (HttpResponse res) =>
            {
                res.Cookies.Delete(RefreshCookieName, CookieOptionsForAuth());
                return Results.NoContent();
            });

            auth.MapPost("/verify-email", static ([FromBody] VerifyEmailDemoRequest? req) =>
                Results.Ok(new
                {
                    Verified = true,
                    Email = req?.Email ?? "demo@verifigo.co.nz",
                    Status = "ACTIVE"
                }));

            auth.MapPost("/forgot-password", static ([FromBody] ForgotPasswordDemoRequest? req) =>
                Results.Accepted("/api/auth/forgot-password", new
                {
                    Accepted = true,
                    Email = req?.Email ?? "demo@verifigo.co.nz"
                }));

            auth.MapPost("/reset-password", static ([FromBody] ResetPasswordDemoRequest? req) =>
                Results.Ok(new
                {
                    Reset = true,
                    TokenPresent = !string.IsNullOrWhiteSpace(req?.Token)
                }));

            auth.MapGet("/me", static async (
                ClaimsPrincipal principal,
                AppDbContext db,
                CancellationToken ct) =>
            {
                var subClaim = principal.FindFirstValue(JwtRegisteredClaimNames.Sub)
                    ?? principal.FindFirstValue(ClaimTypes.NameIdentifier);

                if (!Guid.TryParse(subClaim, out var userId))
                    return Results.Unauthorized();

                var user = await db.Users
                    .AsNoTracking()
                    .SingleOrDefaultAsync(u => u.Id == userId, ct);

                if (user is null)
                    return Results.Unauthorized();

                var tidClaim = principal.FindFirstValue("tid");
                Guid? activeTenantId = Guid.TryParse(tidClaim, out var parsedTid) ? parsedTid : null;

                var isSecondary = activeTenantId == SecondaryTenantId;
                var role = principal.FindFirstValue(ClaimTypes.Role)
                    ?? (activeTenantId is null ? null : (isSecondary ? "ACCOUNTANT" : "OWNER"));
                var permissions = activeTenantId is null
                    ? []
                    : (isSecondary ? AccountantPermissions : OwnerPermissions);

                return Results.Ok(new AuthSessionDemoResponse(
                    AccessToken: string.Empty,
                    RefreshToken: string.Empty,
                    ExpiresAt: DateTimeOffset.UtcNow,
                    User: new UserSummaryDemo(
                        Id: user.Id,
                        Email: user.Email,
                        IsVerified: user.IsVerified,
                        Status: user.Status
                    ),
                    ActiveTenantId: activeTenantId,
                    Role: role,
                    MembershipStatus: activeTenantId is null ? null : "ACTIVE",
                    Permissions: permissions,
                    Memberships:
                    [
                        new MembershipSummaryDemo(DemoTenantId, "Demo NZ Accounting Ltd", "NZ", "ACTIVE", "OWNER", "ACTIVE"),
            new MembershipSummaryDemo(SecondaryTenantId, "Otahuhu Retail Group", "NZ", "ACTIVE", "ACCOUNTANT", "ACTIVE")
                    ]
                ));
            })
            .RequireAuthorization();

            var tenants = app.MapGroup("/api/tenants").WithTags("Tenants");

            tenants.MapGet("/", static () => Results.Ok(new[]
            {
                new MembershipSummaryDemo(DemoTenantId, "Demo NZ Accounting Ltd", "NZ", "ACTIVE", "OWNER", "ACTIVE"),
                new MembershipSummaryDemo(SecondaryTenantId, "Otahuhu Retail Group", "NZ", "ACTIVE", "ACCOUNTANT", "ACTIVE")
            }));

            tenants.MapPost("/", static ([FromBody] CreateTenantDemoRequest? req) =>
            {
                var id = Guid.NewGuid();
                return Results.Created($"/api/tenants/{id}", new MembershipSummaryDemo(
                    TenantId: id,
                    TenantName: req?.Name ?? "New NZ Entity Ltd",
                    Country: req?.Country ?? "NZ",
                    TenantStatus: "ACTIVE",
                    Role: "OWNER",
                    MembershipStatus: "ACTIVE"
                ));
            });

            tenants.MapPost("/{id:guid}/switch", static (Guid id) =>
            {
                var isSecondary = id == SecondaryTenantId;
                return Results.Ok(new SwitchTenantDemoResponse(
                    ActiveTenantId: id,
                    Role: isSecondary ? "ACCOUNTANT" : "OWNER",
                    MembershipStatus: "ACTIVE",
                    Permissions: isSecondary ? AccountantPermissions : OwnerPermissions
                ));
            });

            tenants.MapGet("/{id:guid}/members", static (Guid id) => Results.Ok(new[]
            {
                new TenantMemberDemo(Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"), "demo@verifigo.co.nz", "OWNER", "ACTIVE"),
                new TenantMemberDemo(Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"), "accountant@verifigo.co.nz", "ACCOUNTANT", "ACTIVE")
            }));

            tenants.MapPost("/{id:guid}/invitations", static (Guid id, [FromBody] InviteMemberDemoRequest? req) =>
                Results.Created($"/api/tenants/{id}/invitations", new InvitationDemoResponse(
                    InvitationId: Guid.NewGuid(),
                    TenantId: id,
                    Email: req?.Email ?? "invitee@verifigo.co.nz",
                    Role: req?.Role ?? "ACCOUNTANT",
                    Status: "INVITED",
                    ExpiresAt: DateTimeOffset.UtcNow.AddDays(7)
                )));

            tenants.MapPatch("/{id:guid}/members/{userId:guid}/role", static (Guid id, Guid userId, [FromBody] UpdateRoleDemoRequest? req) =>
                Results.Ok(new TenantMemberDemo(
                    UserId: userId,
                    Email: "member@verifigo.co.nz",
                    Role: req?.Role ?? "AUDITOR",
                    Status: "ACTIVE"
                )));

            tenants.MapDelete("/{id:guid}/members/{userId:guid}", static (Guid id, Guid userId) => Results.NoContent());

            tenants.MapGet("/{id:guid}/permissions", static (Guid id) =>
            {
                var isSecondary = id == SecondaryTenantId;
                return Results.Ok(new TenantPermissionsDemo(
                    TenantId: id,
                    Role: isSecondary ? "ACCOUNTANT" : "OWNER",
                    Permissions: isSecondary ? AccountantPermissions : OwnerPermissions
                ));
            });

            return app;
        }

        private static readonly string[] OwnerPermissions =
        [
            "organization.view", "organization.update", "organization.delete",
            "user.view", "user.invite", "user.manage", "role.assign",
            "document.upload", "document.view", "document.update", "document.archive",
            "invoice.approve", "compliance.view", "compliance.configure",
            "reconciliation.view", "reconciliation.manage",
            "audit.view", "audit.export", "billing.manage"
        ];

        private static readonly string[] AccountantPermissions =
        [
            "organization.view",
            "document.upload", "document.view", "document.update", "document.archive",
            "invoice.approve", "compliance.view",
            "reconciliation.view", "reconciliation.manage",
            "audit.view", "audit.export"
        ];

        private static void SetRefreshCookie(HttpResponse res, string token, DateTimeOffset expires)
        {
            var opts = CookieOptionsForAuth();
            opts.Expires = expires;
            res.Cookies.Append(RefreshCookieName, token, opts);
        }

        private static CookieOptions CookieOptionsForAuth() => new()
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.Strict,
            Path = "/api/auth"
        };
    }

    public sealed record RegisterDemoRequest(
        string? Email,
        string? Password,
        bool? CreateOrganization,
        string? OrganizationName,
        string? Country
    );

    public sealed record LoginDemoRequest(string? Email, string? Password, Guid? TenantId);
    public sealed record RefreshDemoRequest(string? RefreshToken);
    public sealed record VerifyEmailDemoRequest(string? Email, string? Token);
    public sealed record ForgotPasswordDemoRequest(string? Email);
    public sealed record ResetPasswordDemoRequest(string? Token, string? NewPassword);
    public sealed record CreateTenantDemoRequest(string? Name, string? Country);
    public sealed record InviteMemberDemoRequest(string? Email, string? Role);
    public sealed record UpdateRoleDemoRequest(string? Role);

    public sealed record UserSummaryDemo(Guid Id, string Email, bool IsVerified, string Status);

    public sealed record MembershipSummaryDemo(
        Guid TenantId,
        string TenantName,
        string Country,
        string TenantStatus,
        string Role,
        string MembershipStatus
    );

    public sealed record AuthSessionDemoResponse(
        string AccessToken,
        string RefreshToken,
        DateTimeOffset ExpiresAt,
        UserSummaryDemo User,
        Guid? ActiveTenantId,
        string? Role,
        string? MembershipStatus,
        string[] Permissions,
        MembershipSummaryDemo[] Memberships
    );

    public sealed record CurrentUserDemoResponse(
        UserSummaryDemo User,
        Guid ActiveTenantId,
        string Role,
        string MembershipStatus,
        string[] Permissions,
        MembershipSummaryDemo[] Memberships
    );

    public sealed record SwitchTenantDemoResponse(
        Guid ActiveTenantId,
        string Role,
        string MembershipStatus,
        string[] Permissions
    );

    public sealed record TenantMemberDemo(Guid UserId, string Email, string Role, string Status);

    public sealed record InvitationDemoResponse(
        Guid InvitationId,
        Guid TenantId,
        string Email,
        string Role,
        string Status,
        DateTimeOffset ExpiresAt
    );

    public sealed record TenantPermissionsDemo(Guid TenantId, string Role, string[] Permissions);
}
