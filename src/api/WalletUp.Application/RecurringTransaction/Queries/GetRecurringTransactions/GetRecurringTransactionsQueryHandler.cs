using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using WalletUp.Application.Abstractions;
using WalletUp.Application.Common;
using WalletUp.Application.Common.Services;
using WalletUp.Application.RecurringTransaction.Dtos;
using WalletUp.Domain.Common;

namespace WalletUp.Application.RecurringTransaction.Queries.GetRecurringTransactions;

public class GetRecurringTransactionsQueryHandler(
    IMapper mapper,
    IApplicationDbContext dbContext,
    IUserContext userContext)
    : IRequestHandler<GetRecurringTransactionsQuery, ResultT<ICollection<RecurringTransactionDto>>>
{
    public async Task<ResultT<ICollection<RecurringTransactionDto>>> Handle(GetRecurringTransactionsQuery request, CancellationToken cancellationToken)
    {
        var userId = userContext.UserId;
        var visible = dbContext.Accounts.VisibleTo(userId).Ids();
        var recurringTransactions = await dbContext.RecurringTransactions
            .AsNoTracking()
            .Include(x => x.Account)
            .Include(x => x.Category)
            .Include(x => x.TransactionType)
            .Where(x => visible.Contains(x.AccountId))
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync(cancellationToken);
        var dtos = mapper.Map<List<RecurringTransactionDto>>(recurringTransactions);
        var editable = (await dbContext.Accounts.EditableBy(userId).Ids().ToListAsync(cancellationToken)).ToHashSet();
        foreach (var (entity, dto) in recurringTransactions.Zip(dtos))
        {
            dto.CanModify = entity.Account!.UserId == userId
                || (entity.CreatedByUserId == userId && editable.Contains(entity.AccountId));
        }

        return dtos;
    }
}
