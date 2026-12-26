using Microsoft.EntityFrameworkCore;
using WalletUp.Application.Abstractions;
using WalletUp.Application.Common;
using WalletUp.Application.Common.Services;
using WalletUp.Domain.Common;
using MediatR;

namespace WalletUp.Application.Transaction.Commands.DeleteTransaction;

public class DeleteTransactionCommandHandler(
    IApplicationDbContext dbContext,
    IUserContext userContext)
    :IRequestHandler<DeleteTransactionCommand,Result>
{
    public async Task<Result> Handle(DeleteTransactionCommand request, CancellationToken cancellationToken)
    {
        var userId = userContext.UserId;
        var visible = dbContext.Accounts.VisibleTo(userId).Ids();
        var transaction = await dbContext.Transactions
            .Include(x => x.Account)
            .FirstOrDefaultAsync(x => x.Id == request.TransactionId && visible.Contains(x.AccountId), cancellationToken);
        if (transaction is null)
            return Errors.NotFound("Transaction");

        // The owner may change every row, an editor only the rows they added.
        var canModify = transaction.Account!.UserId == userId
            || (transaction.CreatedByUserId == userId
                && await dbContext.Accounts.EditableBy(userId).AnyAsync(x => x.Id == transaction.AccountId, cancellationToken));
        if (!canModify)
            return Errors.Forbidden;

        dbContext.Transactions.Remove(transaction);
        await dbContext.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}