using AutoMapper;
using Microsoft.EntityFrameworkCore;
using WalletUp.Application.Abstractions;
using WalletUp.Application.Common;
using WalletUp.Application.Common.Services;
using WalletUp.Application.Identity;
using WalletUp.Domain.Entities;
using WalletUp.Domain.Common;
using MediatR;
using WalletUp.Application.Account.Dtos;

namespace WalletUp.Application.Account.Queries.GetAccount;

public class GetAccountQueryHandler(
    IMapper mapper,
    IApplicationDbContext dbContext,
    IUserContext userContext,
    IIdentityService identityService)
    : IRequestHandler<GetAccountQuery, ResultT<AccountDto>>
{
    public async Task<ResultT<AccountDto>> Handle(GetAccountQuery request, CancellationToken cancellationToken)
    {
        var account = await dbContext.Accounts
            .VisibleTo(userContext.UserId)
            .Include(x => x.AccountType)
            .Include(x => x.Currency)
            .Include(x => x.Members)
            .FirstOrDefaultAsync(x => x.Id == request.AccountId, cancellationToken);

        if (account is null)
            return Errors.NotFound("Account");

        var accountDto = mapper.Map<AccountDto>(account);

        var netAmount = await dbContext.Transactions
            .AsNoTracking()
            .Include(x => x.TransactionType)
            .Where(x => x.AccountId == account.Id)
            .SumAsync(x => x.TransactionType!.Name == "income" ? x.Amount : -x.Amount, cancellationToken);

        accountDto.Balance = account.InitialBalance + netAmount;

        var accepted = account.Members!.Where(m => m.Status == AccountMemberStatus.Accepted).ToList();
        accountDto.IsShared = accepted.Count > 0;
        accountDto.Role = account.UserId == userContext.UserId
            ? "Owner"
            : accepted.First(m => m.UserId == userContext.UserId).Role.ToString();
        if (account.UserId != userContext.UserId)
        {
            var owners = await identityService.GetUsers(new[] { account.UserId });
            accountDto.OwnerName = owners.TryGetValue(account.UserId, out var owner) ? owner.FullName : null;
        }
        return accountDto;
    }
}