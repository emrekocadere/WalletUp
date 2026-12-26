namespace WalletUp.Domain.Entities;

public enum AccountRole
{
    Viewer,
    Editor
}

public enum AccountMemberStatus
{
    Pending,
    Accepted
}

// A user other than the owner who was given access to an account. The owner is Account.UserId and has no row here.
public class AccountMember
{
    public Guid AccountId { get; set; }
    public Guid UserId { get; set; }
    public AccountRole Role { get; set; }
    public AccountMemberStatus Status { get; set; } = AccountMemberStatus.Pending;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Account? Account { get; set; }
}
