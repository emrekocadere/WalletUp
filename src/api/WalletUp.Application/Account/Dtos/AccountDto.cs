using WalletUp.Application.Transaction.Dtos;

namespace WalletUp.Application.Account.Dtos;

public class AccountDto
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public required AccountTypeDto AccountType { get; set; }
    // Computed as InitialBalance + net(income - expense) transactions; not AutoMapped, set explicitly by the handler.
    public double Balance { get; set; }
    public CurrencyDto Currency { get; set; }
    // Multiplies an amount in this account's currency into the preferred currency. Set by GetAccounts only.
    public double? RateToPreferred { get; set; }
    public DateTime CreatedAt { get; set; }
    // What the current user may do: "Owner", "Editor" or "Viewer".
    public string? Role { get; set; }
    // True when somebody other than the owner has access.
    public bool IsShared { get; set; }
    // Set only on accounts owned by somebody else.
    public string? OwnerName { get; set; }
    
}