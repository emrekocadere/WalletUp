using WalletUp.Domain.Entities;

namespace WalletUp.Application.Common;

// The single definition of who may see and who may change what on an account.
public static class AccountAccess
{
    // Owner, or a member who accepted the invitation.
    public static IQueryable<Domain.Entities.Account> VisibleTo(this IQueryable<Domain.Entities.Account> accounts, Guid userId) =>
        accounts.Where(a => a.UserId == userId
            || a.Members!.Any(m => m.UserId == userId && m.Status == AccountMemberStatus.Accepted));

    // Owner, or an accepted editor: may add transactions.
    public static IQueryable<Domain.Entities.Account> EditableBy(this IQueryable<Domain.Entities.Account> accounts, Guid userId) =>
        accounts.Where(a => a.UserId == userId
            || a.Members!.Any(m => m.UserId == userId && m.Status == AccountMemberStatus.Accepted && m.Role == AccountRole.Editor));

    public static IQueryable<Guid> Ids(this IQueryable<Domain.Entities.Account> accounts) => accounts.Select(a => a.Id);
}
