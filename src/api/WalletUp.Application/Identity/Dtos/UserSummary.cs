namespace WalletUp.Application.Identity.Dtos;

public record UserSummary(Guid Id, string Name, string Surname, string Email)
{
    public string FullName => $"{Name} {Surname}".Trim();
}
