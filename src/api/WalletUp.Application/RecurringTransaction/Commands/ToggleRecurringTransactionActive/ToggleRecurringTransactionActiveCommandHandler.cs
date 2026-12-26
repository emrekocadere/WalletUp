using MediatR;
using Microsoft.EntityFrameworkCore;
using WalletUp.Application.Abstractions;
using WalletUp.Application.Common;
using WalletUp.Application.Common.Services;
using WalletUp.Application.RecurringTransaction.Services;
using WalletUp.Domain.Common;

namespace WalletUp.Application.RecurringTransaction.Commands.ToggleRecurringTransactionActive;

public class ToggleRecurringTransactionActiveCommandHandler(
    IApplicationDbContext dbContext,
    IRecurringTransactionProcessor recurringTransactionProcessor,
    IUserContext userContext)
    : IRequestHandler<ToggleRecurringTransactionActiveCommand, Result>
{
    public async Task<Result> Handle(ToggleRecurringTransactionActiveCommand request, CancellationToken cancellationToken)
    {
        var visible = dbContext.Accounts.VisibleTo(userContext.UserId).Ids();
        var recurringTransaction = await dbContext.RecurringTransactions
            .Include(x => x.Account)
            .FirstOrDefaultAsync(x => x.Id == request.Id && visible.Contains(x.AccountId), cancellationToken);
        if (recurringTransaction is null)
        {
            return Errors.NotFound("Recurring transaction");
        }

        if (!await dbContext.CanModifyAsync(recurringTransaction, userContext.UserId, cancellationToken))
        {
            return Errors.Forbidden;
        }

        recurringTransaction.IsActive = !recurringTransaction.IsActive;

        // An owner who (re)activates a rule takes it over, so it no longer depends on another member's access.
        if (recurringTransaction.IsActive && recurringTransaction.Account!.UserId == userContext.UserId)
        {
            recurringTransaction.CreatedByUserId = userContext.UserId;
        }

        var today = DateTime.UtcNow.Date;
        if (recurringTransaction.IsActive && recurringTransaction.NextOccurrence < today)
        {
            recurringTransaction.NextOccurrence = today;
        }

        await dbContext.SaveChangesAsync(cancellationToken);

        if (recurringTransaction.IsActive)
        {
            await recurringTransactionProcessor.ProcessRecurringTransactionAsync(recurringTransaction.Id, cancellationToken);
        }

        return Result.Success();
    }
}
