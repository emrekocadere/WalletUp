using MediatR;
using Microsoft.EntityFrameworkCore;
using WalletUp.Application.Abstractions;
using WalletUp.Application.Common;
using WalletUp.Application.Common.Services;
using WalletUp.Domain.Common;

namespace WalletUp.Application.RecurringTransaction.Commands.DeleteRecurringTransaction;

public class DeleteRecurringTransactionCommandHandler(
    IApplicationDbContext dbContext,
    IUserContext userContext)
    : IRequestHandler<DeleteRecurringTransactionCommand, Result>
{
    public async Task<Result> Handle(DeleteRecurringTransactionCommand request, CancellationToken cancellationToken)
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

        dbContext.RecurringTransactions.Remove(recurringTransaction);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
