namespace WalletUp.Domain.Entities;

public class Category
{
    // Category of the two rows a transfer between own accounts creates. They move balances but are neither
    // income nor spending, so totals must leave them out.
    public const string TransferName = "Transfer";

    public Guid Id { get; set; }
    public string Name { get; set; }

    public ICollection<Transaction>? Transactions { get; set; }
}