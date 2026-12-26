using AutoMapper;
using WalletUp.Application.Abstractions;
using WalletUp.Domain.Common;
using MediatR;
using Microsoft.EntityFrameworkCore;
using WalletUp.Application.Common;
using WalletUp.Application.Common.Services;

namespace WalletUp.Application.Transaction.Commands.CreateTransaction;

public class CreateTransactionCommandHandler(
    IApplicationDbContext dbContext,
      IMapper mapper,
        IUserContext userContext)
     : IRequestHandler<CreateTransactionCommand, Result>
{
    public async Task<Result> Handle(CreateTransactionCommand request, CancellationToken cancellationToken)
    {
        var userId = userContext.UserId;
        if (!await dbContext.Accounts.VisibleTo(userId).AnyAsync(x => x.Id == request.AccountId, cancellationToken))
            return Errors.NotFound("Account");
        if (!await dbContext.Accounts.EditableBy(userId).AnyAsync(x => x.Id == request.AccountId, cancellationToken))
            return Errors.Forbidden;

        var transaction = mapper.Map<WalletUp.Domain.Entities.Transaction>(request);
        transaction.Date = transaction.Date.ToUniversalTime();
        transaction.CreatedByUserId = userId;
        dbContext.Transactions.Add(transaction);
        await dbContext.SaveChangesAsync(cancellationToken);
       return  Result.Success();
    }
}

