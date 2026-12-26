using System;
using AutoMapper;
using Microsoft.EntityFrameworkCore;
using WalletUp.Application.Abstractions;
using WalletUp.Domain.Common;
using MediatR;
using WalletUp.Application.Common;
using WalletUp.Application.Common.Services;
using WalletUp.Application.Identity;
using WalletUp.Application.Transaction.Dtos;

namespace WalletUp.Application.Transaction.Queries.GetTransactions;

public class GetTransactionsQueryHandler(
    IMapper mapper,
    IApplicationDbContext dbContext,
    IUserContext userContext,
    IIdentityService identityService
)
: IRequestHandler<GetTransactionsQuery, ResultT<PagedResult<TransactionDto>>>
{
    public async Task<ResultT<PagedResult<TransactionDto>>> Handle(GetTransactionsQuery request, CancellationToken cancellationToken)
    {
        var userId = userContext.UserId;
        var visible = dbContext.Accounts.VisibleTo(userId).Ids();
        var query = dbContext.Transactions
            .AsNoTracking()
            .Include(x => x.Account)
            .Where(x => visible.Contains(x.AccountId))
            .Include(x => x.TransactionType)
            .Include(x => x.Category)
            .AsQueryable();

        if (request.CategoryId.HasValue)
        {
            query = query.Where(x => x.CategoryId == request.CategoryId.Value);
        }

        if (request.TransactionTypeId.HasValue)
        {
            query = query.Where(x => x.TransactionTypeId == request.TransactionTypeId.Value);
        }

        if (request.AccountId.HasValue)
        {
            query = query.Where(x => x.AccountId == request.AccountId.Value);
        }

        if (request.StartDate.HasValue)
        {
            query = query.Where(x => x.Date >= request.StartDate.Value);
        }

        if (request.EndDate.HasValue)
        {
            query = query.Where(x => x.Date <= request.EndDate.Value);
        }

        var totalCount = await query.CountAsync(cancellationToken);

        var page = request.Page < 1 ? 1 : request.Page;
        var pageSize = request.PageSize < 1 ? 20 : request.PageSize;

        var transactions = await query
            .OrderByDescending(x => x.Date)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        var transactionDtos = mapper.Map<List<TransactionDto>>(transactions);

        var editable = (await dbContext.Accounts.EditableBy(userId).Ids().ToListAsync(cancellationToken)).ToHashSet();
        var creators = await identityService.GetUsers(
            transactions.Where(x => x.CreatedByUserId != null && x.CreatedByUserId != userId).Select(x => x.CreatedByUserId!.Value));
        foreach (var (entity, dto) in transactions.Zip(transactionDtos))
        {
            dto.CanModify = entity.Account!.UserId == userId
                || (entity.CreatedByUserId == userId && editable.Contains(entity.AccountId));
            // Only set for rows somebody else added.
            dto.CreatedByName = entity.CreatedByUserId is { } creator && creators.TryGetValue(creator, out var user) ? user.FullName : null;
        }

        return new PagedResult<TransactionDto>
        {
            Items = transactionDtos,
            Page = page,
            PageSize = pageSize,
            TotalCount = totalCount
        };
    }
}