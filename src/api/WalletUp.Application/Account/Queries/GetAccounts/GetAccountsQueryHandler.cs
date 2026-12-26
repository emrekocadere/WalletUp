using AutoMapper;
using Microsoft.EntityFrameworkCore;
using WalletUp.Domain.Common;
using MediatR;
using WalletUp.Application.Abstractions;
using WalletUp.Application.Account.Dtos;
using WalletUp.Application.Common;
using WalletUp.Application.Common.Services;
using WalletUp.Application.Identity;
using WalletUp.Domain.Entities;

namespace WalletUp.Application.Account.Queries.GetAccounts;

public class GetAccountsQueryHandler(
    IMapper mapper,
    IApplicationDbContext dbContext,
    IUserContext userContext,
    IExchangeRateService exchangeRateService,
    IIdentityService identityService)
    :IRequestHandler<GetAccountsQuery,ResultT<GetAccountsResponse>>
{
    public async Task<ResultT<GetAccountsResponse>> Handle(GetAccountsQuery request, CancellationToken cancellationToken)
    {
        var userId = userContext.UserId;
        var accounts = await dbContext.Accounts
            .VisibleTo(userId)
            .Include(x => x.AccountType)
            .Include(x => x.Currency)
            .Include(x => x.Members)
            .ToListAsync(cancellationToken);

        var visible = dbContext.Accounts.VisibleTo(userId).Ids();
        var netAmountsByAccountId = await dbContext.Transactions
            .AsNoTracking()
            .Include(x => x.Account)
            .Include(x => x.TransactionType)
            .Where(x => visible.Contains(x.AccountId))
            .GroupBy(x => x.AccountId)
            .Select(g => new
            {
                AccountId = g.Key,
                Net = g.Sum(x => x.TransactionType!.Name == "income" ? x.Amount : -x.Amount)
            })
            .ToDictionaryAsync(x => x.AccountId, x => x.Net, cancellationToken);

        var accountDtos = mapper.Map<List<AccountDto>>(accounts);
        foreach (var accountDto in accountDtos)
        {
            accountDto.Balance = accounts.First(a => a.Id == accountDto.Id).InitialBalance
                + netAmountsByAccountId.GetValueOrDefault(accountDto.Id);
        }

        var owners = await identityService.GetUsers(accounts.Where(x => x.UserId != userId).Select(x => x.UserId));
        foreach (var accountDto in accountDtos)
        {
            var account = accounts.First(a => a.Id == accountDto.Id);
            var accepted = account.Members!.Where(m => m.Status == AccountMemberStatus.Accepted).ToList();
            accountDto.Role = account.UserId == userId ? "Owner" : accepted.First(m => m.UserId == userId).Role.ToString();
            accountDto.IsShared = accepted.Count > 0;
            accountDto.OwnerName = owners.TryGetValue(account.UserId, out var owner) ? owner.FullName : null;
        }

        var preferredCurrency = await dbContext.Preferences
            .AsNoTracking()
            .Where(x => x.UserId == userId)
            .Select(x => x.Currency.ISO4217Code)
            .FirstOrDefaultAsync(cancellationToken);

        double totalBalanceBasedOnPreferredCurrency = 0;
        foreach (var accountDto in accountDtos)
        {
            // The exchange API rejects amount < 1, so fetch the conversion factor with a fixed
            // amount of 1 and apply it locally instead of passing the (possibly 0/negative/<1) balance.
            var rate = accountDto.Currency.Iso4217Code == preferredCurrency
                ? 1d
                : (await exchangeRateService.GetRatesAsync($"{accountDto.Currency.Iso4217Code}{preferredCurrency}", 1)).Value;

            accountDto.RateToPreferred = rate > 0 ? rate : null;
            totalBalanceBasedOnPreferredCurrency += accountDto.Balance * rate;
        }

        return new GetAccountsResponse
        {
            Accounts = accountDtos,
            TotalBalanceBasedOnPreferredCurrency = totalBalanceBasedOnPreferredCurrency,
            AccountCount = accountDtos.Count,
            PreferredCurrency = preferredCurrency
        };
    }
}