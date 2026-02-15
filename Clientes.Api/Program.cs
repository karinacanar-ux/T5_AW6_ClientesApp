using Clientes.Api.Data;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Controllers
builder.Services.AddControllers();

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// DbContext
builder.Services.AddDbContext<ClienteDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Identity (cookies)
builder.Services
    .AddIdentity<IdentityUser, IdentityRole>(options =>
    {
        options.Password.RequireNonAlphanumeric = false;
        options.Password.RequireUppercase = false;
        options.Password.RequireLowercase = false;
        options.Password.RequireDigit = true;
        options.Password.RequiredLength = 6;

        options.Lockout.MaxFailedAccessAttempts = 5;
        options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
    })
    .AddEntityFrameworkStores<ClienteDbContext>()
    .AddDefaultTokenProviders();

// Cookie de Identity (sesión)
builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.Name = "ClientesAppAuth";
    options.Cookie.HttpOnly = true;

    // Para SPA (Angular) 
    options.Cookie.SameSite = SameSiteMode.None;

    // DEV: SameAsRequest 
    options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;

    options.Events.OnRedirectToLogin = ctx =>
    {
        ctx.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return Task.CompletedTask;
    };
    options.Events.OnRedirectToAccessDenied = ctx =>
    {
        ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    };
});

// Antiforgery (XSRF)
builder.Services.AddAntiforgery(o =>
{
    o.Cookie.Name = "XSRF-TOKEN";
    o.Cookie.HttpOnly = false; // Angular debe poder leerla
    o.Cookie.SameSite = SameSiteMode.None;
    o.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
    o.HeaderName = "X-XSRF-TOKEN";
});

// CORS para Angular + Cookies
builder.Services.AddCors(options =>
{
    options.AddPolicy("ng", p => p
        .WithOrigins("http://localhost:4200")
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials());
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseRouting();

app.UseCors("ng");

app.UseAuthentication();
app.UseAuthorization();

// Emitir cookie XSRF-TOKEN 
app.Use(async (ctx, next) =>
{
    if (ctx.Request.Path.StartsWithSegments("/api") &&
        !ctx.Request.Path.StartsWithSegments("/api/auth"))
    {
        var antiforgery = ctx.RequestServices.GetRequiredService<IAntiforgery>();
        antiforgery.GetAndStoreTokens(ctx);
    }

    await next();
});

app.MapControllers();

app.Run();
