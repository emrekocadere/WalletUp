using MediatR;
using Microsoft.EntityFrameworkCore;
using WalletUp.Application.Abstractions;
using WalletUp.Application.Common.Services;
using WalletUp.Application.Identity;
using WalletUp.Domain.Common;
using WalletUp.Domain.Entities;

namespace WalletUp.Application.Account.Sharing;

public class InviteMemberCommandHandler(IApplicationDbContext dbContext, IUserContext userContext, IIdentityService identityService)
    : IRequestHandler<InviteMemberCommand, Result>
{
    public async Task<Result> Handle(InviteMemberCommand request, CancellationToken cancellationToken)
    {
        if (!Enum.IsDefined(request.Role) || string.IsNullOrWhiteSpace(request.Email))
            return Errors.Validation("A valid e-mail and role are required.");

        // Only the owner manages access; to everybody else the account does not exist here.
        if (!await dbContext.Accounts.AnyAsync(x => x.Id == request.AccountId && x.UserId == userContext.UserId, cancellationToken))
            return Errors.NotFound("Account");

        var user = await identityService.FindUserByEmail(request.Email);
        if (user is null)
            return Errors.UserNotFound;
        if (user.Id == userContext.UserId)
            return Errors.CannotInviteOwner;
        if (await dbContext.AccountMembers.AnyAsync(x => x.AccountId == request.AccountId && x.UserId == user.Id, cancellationToken))
            return Errors.AlreadyMember;

        dbContext.AccountMembers.Add(new AccountMember { AccountId = request.AccountId, UserId = user.Id, Role = request.Role });
        await dbContext.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}

public class UpdateMemberRoleCommandHandler(IApplicationDbContext dbContext, IUserContext userContext)
    : IRequestHandler<UpdateMemberRoleCommand, Result>
{
    public async Task<Result> Handle(UpdateMemberRoleCommand request, CancellationToken cancellationToken)
    {
        if (!Enum.IsDefined(request.Role))
            return Errors.Validation("Unknown role.");

        var member = await dbContext.AccountMembers.FirstOrDefaultAsync(x => x.AccountId == request.AccountId
            && x.UserId == request.UserId && x.Account!.UserId == userContext.UserId, cancellationToken);
        if (member is null)
            return Errors.NotFound("Member");

        member.Role = request.Role;
        await dbContext.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}

public class RemoveMemberCommandHandler(IApplicationDbContext dbContext, IUserContext userContext)
    : IRequestHandler<RemoveMemberCommand, Result>
{
    public async Task<Result> Handle(RemoveMemberCommand request, CancellationToken cancellationToken)
    {
        var userId = userContext.UserId;
        var member = await dbContext.AccountMembers.FirstOrDefaultAsync(x => x.AccountId == request.AccountId
            && x.UserId == request.UserId && (x.UserId == userId || x.Account!.UserId == userId), cancellationToken);
        if (member is null)
            return Errors.NotFound("Member");

        dbContext.AccountMembers.Remove(member);
        await dbContext.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}

public class AcceptInvitationCommandHandler(IApplicationDbContext dbContext, IUserContext userContext)
    : IRequestHandler<AcceptInvitationCommand, Result>
{
    public async Task<Result> Handle(AcceptInvitationCommand request, CancellationToken cancellationToken)
    {
        var member = await dbContext.AccountMembers.FirstOrDefaultAsync(x => x.AccountId == request.AccountId
            && x.UserId == userContext.UserId && x.Status == AccountMemberStatus.Pending, cancellationToken);
        if (member is null)
            return Errors.NotFound("Invitation");

        member.Status = AccountMemberStatus.Accepted;
        await dbContext.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}
