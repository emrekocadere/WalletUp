using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using WalletUp.Domain.Entities;
using WalletUp.Infstructre.Identity.Models;

namespace CashCat.Infstructre.Persistence.Seeders;

public class DatabaseSeeder(CashCatDbContext db)
{
    public async Task SeedAsync()
    {
            await SeedCurrenciesAsync();
            await SeedCategoriesAsync();
            await SeedCountriesAsync();
            await SeedAccountTypesAsync();
            await SeedTransactionTypesAsync();
            await SeedTransferCategoryAsync();
            await SeedRolesAsync();
    }

    private async Task SeedCurrenciesAsync()
    {
        if (await db.Currencies.AnyAsync())
        {
            return;
        }

        db.Currencies.AddRange(
            new Currency { ISO4217Code = "GBP" },
            new Currency { ISO4217Code = "EUR" },
            new Currency { ISO4217Code = "CHF" },
            new Currency { ISO4217Code = "NOK" },
            new Currency { ISO4217Code = "SEK" },
            new Currency { ISO4217Code = "DKK" },
            new Currency { ISO4217Code = "CZK" }
        );

        await db.SaveChangesAsync();
    }

    private async Task SeedCategoriesAsync()
    {
        if (await db.Categories.AnyAsync())
        {
            return;
        }

        db.Categories.AddRange(
            new Category { Name = "Others" },
            new Category { Name = "Travel" },
            new Category { Name = "Bills" },
            new Category { Name = "Health" },
            new Category { Name = "Shopping" },
            new Category { Name = "Transportation" },
            new Category { Name = "Food & Drinks" }
        );

        await db.SaveChangesAsync();
    }

    private static readonly string[] CountryNames =
    [
        "Albania", "Andorra", "Austria", "Belarus", "Belgium", "Bosnia and Herzegovina",
        "Bulgaria", "Croatia", "Cyprus", "Czech Republic", "Denmark", "Estonia",
        "Finland", "France", "Germany", "Greece", "Hungary", "Iceland", "Ireland",
        "Italy", "Latvia", "Liechtenstein", "Lithuania", "Luxembourg", "Malta",
        "Moldova", "Monaco", "Montenegro", "Netherlands", "North Macedonia", "Norway",
        "Poland", "Portugal", "Romania", "Russia", "San Marino", "Serbia", "Slovakia",
        "Slovenia", "Spain", "Sweden", "Switzerland", "Turkey", "Ukraine",
        "United Kingdom", "Vatican City",
        "United States", "Canada"
    ];

    private async Task SeedCountriesAsync()
    {
        var existingNames = await db.Countries.Select(c => c.Name).ToListAsync();
        var missingNames = CountryNames.Except(existingNames);

        db.Countries.AddRange(missingNames.Select(name => new Country { Name = name }));

        await db.SaveChangesAsync();
    }
    
    private async Task SeedAccountTypesAsync()
    {
        if (await db.AccountTypes.AnyAsync())
        {
            return;
        }

        db.AccountTypes.AddRange(
            new AccountType() { Name = "Cash" },
            new AccountType { Name = "Credit Card" },
            new AccountType { Name = "Savings" },
            new AccountType { Name = "Bank Account" }
        );

        await db.SaveChangesAsync();
    }
    
    private async Task SeedTransactionTypesAsync()
    {
        if (await db.TransactionTypes.AnyAsync())
        {
            return;
        }

        db.TransactionTypes.AddRange(
            new TransactionType() { Name = "income" },
            new TransactionType { Name = "expense" }
        );

        await db.SaveChangesAsync();
    }
    private async Task SeedTransferCategoryAsync()
    {
        if (await db.Categories.AnyAsync(x => x.Name == "Transfer"))
        {
            return;
        }

        db.Categories.Add(new Category { Name = "Transfer" });

        await db.SaveChangesAsync();
    }

    private async Task SeedRolesAsync()
    {
        if (await db.Roles.AnyAsync())
        {
            return;
        }

        db.Roles.AddRange(
            new ApplicationRole { Name = "user",NormalizedName = "USER" },
            new ApplicationRole { Name = "admin",NormalizedName = "ADMIN" }
        );

        await db.SaveChangesAsync();
    }
}

