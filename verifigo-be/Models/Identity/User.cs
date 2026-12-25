namespace verifigo_be.Models.Identity;

public sealed class User
{
    public Guid Id { get; set; }
    public string Email { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public bool IsVerified { get; set; }
    public string Status { get; set; } = "PENDING_VERIFICATION";
    public DateTimeOffset CreatedAt { get; set; }
}
