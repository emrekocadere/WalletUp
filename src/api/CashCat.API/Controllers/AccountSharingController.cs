using CashCat.API.Extensions;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WalletUp.Application.Account.Sharing;
using WalletUp.Application.Common.Services;
using WalletUp.Domain.Entities;

namespace CashCat.API.Controllers;

public record InviteMemberRequest(string Email, AccountRole Role);
public record UpdateMemberRoleRequest(AccountRole Role);

[ApiController]
[Route("api/Account")]
[Authorize]
public class AccountSharingController(IMediator mediator, IUserContext userContext) : ControllerBase
{
    [HttpGet("invitations")]
    public async Task<ActionResult> GetInvitations() =>
        this.ToActionResult(await mediator.Send(new GetInvitationsQuery()));

    [HttpPost("{accountId:guid}/invitation/accept")]
    public async Task<ActionResult> Accept(Guid accountId) =>
        this.ToActionResult(await mediator.Send(new AcceptInvitationCommand(accountId)));

    // Decline a pending invitation or leave a shared account.
    [HttpDelete("{accountId:guid}/membership")]
    public async Task<ActionResult> Leave(Guid accountId) =>
        this.ToActionResult(await mediator.Send(new RemoveMemberCommand(accountId, userContext.UserId)));

    [HttpGet("{accountId:guid}/members")]
    public async Task<ActionResult> GetMembers(Guid accountId) =>
        this.ToActionResult(await mediator.Send(new GetMembersQuery(accountId)));

    [HttpPost("{accountId:guid}/members")]
    public async Task<ActionResult> Invite(Guid accountId, InviteMemberRequest request) =>
        this.ToActionResult(await mediator.Send(new InviteMemberCommand(accountId, request.Email, request.Role)));

    [HttpPut("{accountId:guid}/members/{userId:guid}")]
    public async Task<ActionResult> UpdateRole(Guid accountId, Guid userId, UpdateMemberRoleRequest request) =>
        this.ToActionResult(await mediator.Send(new UpdateMemberRoleCommand(accountId, userId, request.Role)));

    [HttpDelete("{accountId:guid}/members/{userId:guid}")]
    public async Task<ActionResult> Remove(Guid accountId, Guid userId) =>
        this.ToActionResult(await mediator.Send(new RemoveMemberCommand(accountId, userId)));
}
