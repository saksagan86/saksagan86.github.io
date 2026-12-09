using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.Mvc.Testing.Handlers;
using Microsoft.Extensions.DependencyInjection;
using PortfolioApi.Data;
using PortfolioApi.Data.Entities;

namespace PortfolioApi.Tests;

// Start de echte API in het geheugen, met de echte Identity-configuratie.
// De omgeving "Testing" gebruikt appsettings.Testing.json: een aparte database PortfolioDb_Test,
// zodat de tests de gewone database PortfolioDb nooit aanraken.
public class PortfolioApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
    }

    // Vóór alle tests: testdatabase leeggooien en opnieuw opbouwen (migraties + rollen).
    public async Task InitializeAsync()
    {
        using var scope = Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<PortfolioDbContext>();
        await context.Database.EnsureDeletedAsync();
        await RolSeeder.SeedAsync(Services);
    }

    Task IAsyncLifetime.DisposeAsync() => Task.CompletedTask;

    // Een client zonder aanmelding. De client bewaart cookies, net als een browser,
    // en stuurt bij POST, PUT en DELETE automatisch een CSRF-token mee, net als React.
    public HttpClient MaakClient(CsrfHandler? csrf = null)
    {
        return CreateDefaultClient(new Uri("https://localhost"), csrf ?? new CsrfHandler(), new CookieContainerHandler());
    }

    // Registreert een nieuwe gebruiker (krijgt Gast), geeft eventueel een extra rol en logt in.
    // Elke keer een nieuw e-mailadres en een willekeurig wachtwoord: er staan geen vaste wachtwoorden in de code.
    // Met metCsrf: false stuurt de client na het inloggen geen CSRF-token meer mee.
    public async Task<HttpClient> MaakIngelogdeClientAsync(string? extraRol = null, bool metCsrf = true)
    {
        var csrf = new CsrfHandler();
        var client = MaakClient(csrf);
        var email = $"{Guid.NewGuid():N}@test.nl";
        var wachtwoord = MaakWachtwoord();

        var register = await client.PostAsJsonAsync("/api/auth/register", new { email, wachtwoord });
        register.EnsureSuccessStatusCode();

        if (extraRol is not null)
        {
            using var scope = Services.CreateScope();
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<User>>();
            var user = await userManager.FindByEmailAsync(email);
            await userManager.AddToRoleAsync(user!, extraRol);
        }

        // Inloggen ná de roltoekenning, want de rollen worden in de cookie opgeslagen.
        var login = await client.PostAsJsonAsync("/api/auth/login", new { email, wachtwoord });
        login.EnsureSuccessStatusCode();

        csrf.Aan = metCsrf;
        return client;
    }

    // Voldoet aan de standaard wachtwoordregels van Identity (hoofdletter, kleine letter, cijfer, teken).
    public static string MaakWachtwoord() => $"Aa1!{Guid.NewGuid():N}";
}

// Haalt vóór elke schrijfactie een token op bij /api/security/csrf en zet het in de header X-CSRF-TOKEN.
public class CsrfHandler : DelegatingHandler
{
    public bool Aan { get; set; } = true;

    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        if (Aan && request.Method != HttpMethod.Get)
        {
            var csrfRequest = new HttpRequestMessage(HttpMethod.Get, new Uri(request.RequestUri!, "/api/security/csrf"));
            var csrfResponse = await base.SendAsync(csrfRequest, cancellationToken);
            var csrf = await csrfResponse.Content.ReadFromJsonAsync<CsrfDto>(cancellationToken);
            request.Headers.Add("X-CSRF-TOKEN", csrf!.Token);
        }
        return await base.SendAsync(request, cancellationToken);
    }

    private record CsrfDto(string Token);
}

// Alle testklassen delen één factory en draaien na elkaar (niet tegelijk op dezelfde testdatabase).
[CollectionDefinition("Api")]
public class ApiCollection : ICollectionFixture<PortfolioApiFactory>
{
}
