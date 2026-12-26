using MediatR;
using Microsoft.EntityFrameworkCore;
using WalletUp.Application.Abstractions;
using WalletUp.Application.Common;
using WalletUp.Application.Common.Services;
using WalletUp.Domain.Common;

namespace WalletUp.Application.Transaction.Commands.UpdateTransaction;

public class UpdateTransactionCommandHandler(
    IApplicationDbContext dbContext,
    IUserContext userContext)
    :IRequestHandler<UpdateTransactionCommand,Result>
{
    public async Task<Result> Handle(UpdateTransactionCommand request, CancellationToken cancellationToken)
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

        if (request.Title != null)
        {
            transaction.Title = request.Title;
        }
        if(request.Description!= null)
        {
            transaction.Description = request.Description;
        }

        if (request.Amount != null)
        {
            if (request.Amount <= 0)
                return Errors.InvalidTransaction;
            transaction.Amount = request.Amount.Value;
        }

        if (request.CategoryId != null)
        {
            transaction.CategoryId= request.CategoryId.Value;
        }
        
        if (request.Date != null)
        {
            transaction.Date= request.Date.Value;
        }

        
        if (request.TransactionTypeId != null)
        {
            transaction.TransactionTypeId= request.TransactionTypeId.Value;
        }

        

        await dbContext.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}