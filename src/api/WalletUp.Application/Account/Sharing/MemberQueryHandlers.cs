using MediatR;
using Microsoft.EntityFrameworkCore;
using WalletUp.Application.Abstractions;
using WalletUp.Application.Common.Services;
using WalletUp.Application.Identity;
using WalletUp.Domain.Common;
using WalletUp.Domain.Entities;

namespace WalletUp.Application.Account.Sharing;

public class GetMembersQueryHandler(IApplicationDbContext dbContext, IUserContext userContext, IIdentityService identityService)
    : IRequestHandler<GetMembersQuery, ResultT<ICollection<AccountMemberDto>>>
{
    public async Task<ResultT<ICollection<AccountMemberDto>>> Handle(GetMembersQuery request, CancellationToken cancellationToken)
    {
        if (!await dbContext.Accounts.AnyAsync(x => x.Id == request.AccountId && x.UserId == userContext.UserId, cancellationToken))
            return Errors.NotFound("Account");

        var members = await dbContext.AccountMembers.AsNoTracking()
            .Where(x => x.AccountId == request.AccountId)
            .OrderBy(x => x.CreatedAt)
            .ToListAsync(cancellationToken);
        var users = await identityService.GetUsers(members.Select(x => x.UserId));

        return members
            .Where(x => users.ContainsKey(x.UserId))
            .Select(x => new AccountMemberDto(x.UserId, users[x.UserId].FullName, users[x.UserId].Email, x.Role.ToString(), x.Status.ToString()))
            .ToList();
    }
}

public class GetInvitationsQueryHandler(IApplicationDbContext dbContext, IUserContext userContext, IIdentityService identityService)
    : IRequestHandler<GetInvitationsQuery, ResultT<ICollection<InvitationDto>>>
{
    public async Task<ResultT<ICollection<InvitationDto>>> Handle(GetInvitationsQuery request, CancellationToken cancellationToken)
    {
        var invitations = await dbContext.AccountMembers.AsNoTracking()
            .Include(x => x.Account)
            .Where(x => x.UserId == userContext.UserId && x.Status == AccountMemberStatus.Pending)
            .OrderBy(x => x.CreatedAt)
            .ToListAsync(cancellationToken);
        var owners = await identityService.GetUsers(invitations.Select(x => x.Account!.UserId));

        return invitations
            .Where(x => owners.ContainsKey(x.Account!.UserId))
            .Select(x => new InvitationDto(x.AccountId, x.Account!.Name,
                owners[x.Account.UserId].FullName, owners[x.Account.UserId].Email, x.Role.ToString()))
            .ToList();
    }
}
