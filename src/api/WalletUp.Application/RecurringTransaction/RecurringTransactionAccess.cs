using Microsoft.EntityFrameworkCore;
using WalletUp.Application.Abstractions;
using WalletUp.Application.Common;

namespace WalletUp.Application.RecurringTransaction;

public static class RecurringTransactionAccess
{
    // The account owner may change every rule, an editor only the rules they added. Account must be loaded.
    public static async Task<bool> CanModifyAsync(this IApplicationDbContext dbContext,
        Domain.Entities.RecurringTransaction recurring, Guid userId, CancellationToken cancellationToken) =>
        recurring.Account!.UserId == userId
        || (recurring.CreatedByUserId == userId
            && await dbContext.Accounts.EditableBy(userId).AnyAsync(x => x.Id == recurring.AccountId, cancellationToken));
}
