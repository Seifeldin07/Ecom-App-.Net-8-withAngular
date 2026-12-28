# E-Commerce App (ASP.NET Core 8 + Angular 17)

A demo electronics store built as a learning project: product catalog, search and filters, a shopping basket and user accounts. The product data is fictional.

![Home page](docs/screenshots/01-home.png)

| Shop | Product |
| --- | --- |
| ![Shop page](docs/screenshots/02-shop.png) | ![Product page](docs/screenshots/03-product.png) |

| Basket | Mobile |
| --- | --- |
| ![Basket](docs/screenshots/04-basket.png) | <img src="docs/screenshots/07-mobile.png" alt="Shop on a phone" width="250"> |

## About

- **Backend:** ASP.NET Core 8 Web API, built while following a course.
- **Frontend:** Angular 17. I built the first version while following the course videos, then used AI (Claude Code) to fix bugs and redesign the UI.

## Features

- Products with multiple images, categories, search, sorting and pagination
- Shopping basket stored in Redis
- Register, email activation, login, logout, forgot and reset password (ASP.NET Core Identity)
- JWT stored in an HttpOnly cookie
- Global exception middleware with a simple rate limit
- Responsive UI with dark mode

## Architecture

The backend follows the Onion / Clean Architecture dependency direction:

```
Ecom.API            controllers, middleware, AutoMapper profiles
   |
Ecom.infrastructure EF Core, repositories, Redis, email, images, JWT
   |
Ecom.core           entities, DTOs, interfaces (no project references)
```

Patterns used: Repository (generic and specific), Unit of Work, DTOs, Dependency Injection.

## Run it locally

You need the .NET 8 SDK, SQL Server, a Redis server (on Windows, for example Memurai) and Node.js.

1. Set your own connection strings, token secret and email settings. Do not commit real secrets; `dotnet user-secrets` keeps them outside the repository:

```bash
cd Ecom.API
dotnet user-secrets init
dotnet user-secrets set "Token:Secret" "<a long random value>"
dotnet user-secrets set "EmailSetting:From" "<your email>"
dotnet user-secrets set "EmailSetting:Username" "<your email>"
dotnet user-secrets set "EmailSetting:Password" "<your app password>"
```

2. Create the database (from the repository root, needs `dotnet-ef`):

```bash
dotnet ef database update --project Ecom.infrastructure --startup-project Ecom.API
```

3. Run the API on `https://localhost:44350` (the IIS Express profile in Visual Studio).
4. Run the client:

```bash
cd client
npm install
npm start      # http://localhost:4200
```

5. Optional demo products (Windows PowerShell, API running): `.\demo-data\add-demo-data.ps1`

## Not done yet

- Authorization: product and category endpoints are not protected yet
- Orders and payment
- Admin dashboard
- Input validation and tests
