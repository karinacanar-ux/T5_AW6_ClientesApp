using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Clientes.Api.Controllers
{
    [ApiController]
    [Route("api/auth")]
    [IgnoreAntiforgeryToken]
    public class AuthController : ControllerBase
    {
        private readonly SignInManager<IdentityUser> _signIn;
        private readonly UserManager<IdentityUser> _users;

        public AuthController(SignInManager<IdentityUser> signIn, UserManager<IdentityUser> users)
        {
            _signIn = signIn;
            _users = users;
        }

        public record LoginDto(string Email, string Password, bool RememberMe);

        [HttpPost("seed-user")]
        public async Task<IActionResult> SeedUser()
        {
            var email = "admin@demo.com";
            var pass = "Admin123!";

            var user = await _users.FindByEmailAsync(email);
            if (user != null)
                return Ok(new { message = "Ya existe", email, pass });

            user = new IdentityUser { UserName = email, Email = email };
            var result = await _users.CreateAsync(user, pass);

            if (!result.Succeeded)
                return BadRequest(new
                {
                    message = "No se pudo crear el usuario.",
                    errors = result.Errors.Select(e => e.Description).ToList()
                });

            return Ok(new { message = "Creado", email, pass });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            if (dto is null || string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
                return BadRequest(new { message = "Email y password son obligatorios." });

            // Limpia sesión previa
            await _signIn.SignOutAsync();

            // Usa username (en seed: UserName = email)
            var result = await _signIn.PasswordSignInAsync(
                dto.Email,
                dto.Password,
                dto.RememberMe,
                lockoutOnFailure: true
            );

            if (result.Succeeded)
                return Ok(new { message = "OK" });

            if (result.IsLockedOut)
                return Unauthorized(new { message = "Cuenta bloqueada. Intenta más tarde." });

            return Unauthorized(new { message = "Credenciales inválidas." });
        }

        [Authorize]
        [HttpPost("logout")]
        public async Task<IActionResult> Logout()
        {
            await _signIn.SignOutAsync();
            return Ok(new { message = "Logout OK" });
        }

        [Authorize]
        [HttpGet("me")]
        public IActionResult Me()
        {
            var name = User.Identity?.Name
                       ?? User.FindFirstValue(ClaimTypes.Name)
                       ?? User.FindFirstValue(ClaimTypes.Email);

            return Ok(new { user = name });
        }
    }
}
