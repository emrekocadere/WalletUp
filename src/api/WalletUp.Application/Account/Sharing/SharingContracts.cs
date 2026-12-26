using MediatR;
using WalletUp.Domain.Common;
using WalletUp.Domain.Entities;

namespace WalletUp.Application.Account.Sharing;

public record InviteMemberCommand(Guid AccountId, string Email, AccountRole Role) : IRequest<Result>;
public record UpdateMemberRoleCommand(Guid AccountId, Guid UserId, AccountRole Role) : IRequest<Result>;
// Used by the owner to take access away, and by a member to leave or to decline an invitation.
public record RemoveMemberCommand(Guid AccountId, Guid UserId) : IRequest<Result>;
public record AcceptInvitationCommand(Guid AccountId) : IRequest<Result>;
public record GetMembersQuery(Guid AccountId) : IRequest<ResultT<ICollection<AccountMemberDto>>>;
public record GetInvitationsQuery : IRequest<ResultT<ICollection<InvitationDto>>>;

public record AccountMemberDto(Guid UserId, string Name, string Email, string Role, string Status);
public record InvitationDto(Guid AccountId, string AccountName, string OwnerName, string OwnerEmail, string Role);
