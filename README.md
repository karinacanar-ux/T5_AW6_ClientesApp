# ClientesApp (Angular + ASP.NET Core + Identity Cookies + XSRF)

Mini sistema de Clientes con autenticación basada en cookies (ASP.NET Identity) y protección XSRF para operaciones de escritura.

## Requisitos
- .NET 8 SDK
- SQL Server
- Node.js + pnpm

## Estructura
- `Clientes.Api/` -> Backend ASP.NET Core Web API + Identity + EF Core
- `clientes-ui/` -> Frontend Angular

## Backend (Clientes.Api)
### 1) Configurar connection string
En `Clientes.Api/appsettings.json`:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=.;Database=ClientesDb;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}
