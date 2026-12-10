using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PortfolioApi.Auth;
using PortfolioApi.Data;
using PortfolioApi.Data.Entities;
using PortfolioApi.Services;

var builder = WebApplication.CreateBuilder(args);

// ----  Services registreren
// CSRF (Les 11): het filter controleert bij POST, PUT en DELETE het antiforgery-token. GET blijft vrij.
// Het ingebouwde antiforgeryfilter van MVC heeft de services van AddControllersWithViews nodig (er zijn geen views).
builder.Services.AddControllersWithViews(options =>
    options.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()));
builder.Services.AddOpenApi();

// Swagger services 
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();


// Database (EF Core + SQL Server)
builder.Services.AddDbContext<PortfolioDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("PortfolioDb")));

// Identity (Les 7): gebruikers en rollen opgeslagen via EF Core.
// AddIdentityApiEndpoints zorgt dat de API 401/403 teruggeeft in plaats van door te sturen naar een loginpagina.
builder.Services.AddIdentityApiEndpoints<User>()
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<PortfolioDbContext>();

// Cookies: altijd HttpOnly. Buiten Development alleen via HTTPS (Secure).
var securePolicy = builder.Environment.IsDevelopment()
    ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.Name = "Portfolio.Session";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = securePolicy;
});
// Antiforgery: React stuurt het token mee in de header X-CSRF-TOKEN.
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.Name = "Portfolio.Antiforgery";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = securePolicy;
});

// Sleutels voor cookies en CSRF-tokens in de database (Les 11), zodat iedere API-container dezelfde gebruikt.
builder.Services.AddDataProtection()
    .SetApplicationName("Portfolio")
    .PersistKeysToDbContext<PortfolioDbContext>();

// Autorisatie: alleen Editor en Admin mogen schrijven. Admin staat er expliciet bij.
builder.Services.AddAuthorizationBuilder()
    .AddPolicy(Policies.KanBewerken, policy => policy.RequireRole(Rollen.Editor, Rollen.Admin));

// Services (applicatielogica)
builder.Services.AddScoped<IProjectService, ProjectService>();
builder.Services.AddScoped<IBlogpostService, BlogpostService>();

var app = builder.Build();

// Migraties toepassen en de rollen Gast, Editor en Admin aanmaken
await RolSeeder.SeedAsync(app.Services);

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
